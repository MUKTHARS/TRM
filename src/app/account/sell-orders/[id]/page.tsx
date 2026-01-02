'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import AccountLayout from '@/components/layout/AccountLayout';
import {
    Package,
    Calendar,
    ArrowLeft,
    CheckCircle,
    Clock,
    AlertCircle,
    Activity,
    DollarSign
} from 'lucide-react';

interface SellOrderDetail {
    id: string;
    orderNumber: string;
    status: string;
    finalPrice: number | null;
    createdAt: string;
    notes?: string;
    items?: Array<{
        id: string;
        description: string;
        weight: number;
        estimatedValue: number;
    }>;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
};

export default function SellOrderDetailsPage() {
    const { isChecking } = useAuthGuard([UserRole.CUSTOMER]);
    const params = useParams();
    const router = useRouter();
    const [order, setOrder] = useState<SellOrderDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params?.id && !isChecking) {
            fetchOrderDetails(params.id as string);
        }
    }, [params?.id, isChecking]);

    const fetchOrderDetails = async (id: string) => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/sell-orders/${id}`);
            const orderData = response.data?.data?.order || response.data;
            setOrder(orderData);
        } catch (error: any) {
            const status = error.response?.status;
            if (status === 403 || status === 401) {
                toast.error("You don't have permission to view this order");
                router.push('/account/dashboard');
            } else if (status === 404) {
                toast.error("Order not found");
                router.push('/account/dashboard');
            } else {
                toast.error('Failed to load order details');
            }
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const config = (STATUS_COLORS[status] || STATUS_COLORS.PENDING)!;
        const Icon = config.icon;
        return (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
                <Icon className="w-3.5 h-3.5" />
                {status.replace('_', ' ')}
            </span>
        );
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    if (loading || isChecking) {
        return (
            <AccountLayout>
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-purple-200 rounded w-1/4"></div>
                    <div className="h-64 bg-white rounded-2xl shadow-lg"></div>
                </div>
            </AccountLayout>
        );
    }

    if (!order) return null;

    return (
        <AccountLayout>
            <div className="mb-6">
                <Link
                    href="/account/dashboard"
                    className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-medium mb-4 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Dashboard
                </Link>
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-emerald-900 flex items-center gap-3">
                        <Package className="w-8 h-8 text-purple-600" />
                        Sell Order #{order.orderNumber}
                    </h1>
                    <div>
                        {getStatusBadge(order.status)}
                    </div>
                </div>
                <p className="text-emerald-700 mt-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Submitted on {formatDate(order.createdAt)}
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-purple-100 p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-lg font-bold text-emerald-900 mb-4">Order Summary</h3>
                        <div className="space-y-4">
                            {order.finalPrice ? (
                                <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                                    <p className="text-sm text-green-700 mb-1">Final Agreed Price</p>
                                    <p className="text-3xl font-bold text-green-800">{formatCurrency(order.finalPrice)}</p>
                                </div>
                            ) : (
                                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                                    <p className="text-sm text-amber-700 mb-1">Estimated Value</p>
                                    <p className="text-xl font-bold text-amber-800">Pending Evaluation</p>
                                </div>
                            )}

                            {order.notes && (
                                <div className="mt-4">
                                    <h4 className="font-semibold text-emerald-800 text-sm mb-1">Notes</h4>
                                    <p className="text-emerald-600 text-sm">{order.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        {/*  Placeholder for items if we had array structure */}
                        <div className="flex items-center justify-center h-full bg-slate-50 rounded-xl border-dashed border-2 border-slate-200 p-8 text-center text-slate-500">
                            <p>Item details view</p>
                        </div>
                    </div>
                </div>
            </div>
        </AccountLayout>
    );
}
