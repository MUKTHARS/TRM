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
    FileText,
    Calendar,
    ArrowLeft,
    CheckCircle,
    Clock,
    AlertCircle,
    Activity,
    FlaskConical
} from 'lucide-react';

interface RefiningOrderDetail {
    id: string;
    orderNumber: string;
    status: string;
    finalNetValue: number | null;
    createdAt: string;
    notes?: string;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
};

export default function RefiningOrderDetailsPage() {
    const { isChecking } = useAuthGuard([UserRole.CUSTOMER]);
    const params = useParams();
    const router = useRouter();
    const [order, setOrder] = useState<RefiningOrderDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params?.id && !isChecking) {
            fetchOrderDetails(params.id as string);
        }
    }, [params?.id, isChecking]);

    const fetchOrderDetails = async (id: string) => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/refining/${id}`); // Assuming endpoint path
            const quoteData = response.data?.data?.quote || response.data;
            setOrder(quoteData);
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
                    <div className="h-8 bg-blue-200 rounded w-1/4"></div>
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
                        <FileText className="w-8 h-8 text-blue-600" />
                        Refining Order #{order.orderNumber}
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

            <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-lg font-bold text-emerald-900 mb-4">Summary</h3>
                        <div className="space-y-4">
                            {order.finalNetValue ? (
                                <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                                    <p className="text-sm text-green-700 mb-1">Net Value</p>
                                    <p className="text-3xl font-bold text-green-800">{formatCurrency(order.finalNetValue)}</p>
                                </div>
                            ) : (
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <p className="text-sm text-blue-700 mb-1">Status</p>
                                    <p className="text-xl font-bold text-blue-800">Pending Assay</p>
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

                    <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-xl border border-slate-200">
                        <FlaskConical className="w-16 h-16 text-slate-400 mb-4" />
                        <p className="text-slate-600 text-center">
                            Refining process details and composition analysis will appear here.
                        </p>
                    </div>
                </div>
            </div>
        </AccountLayout>
    );
}
