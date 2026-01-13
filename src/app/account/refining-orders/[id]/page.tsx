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

interface RefiningQuoteItem {
    id: string;
    metalType: string;
    estimatedWeight: number;
    weightUnit: string;
    purity: string;
    description: string;
}

interface RefiningOrderDetail {
    id: string;
    orderNumber: string;
    status: string;
    finalNetValue: number | null;
    createdAt: string;
    notes?: string;
    items?: RefiningQuoteItem[];
    // Legacy fields
    metalType: string;
    estimatedWeight: number;
    weightUnit: string;
    purity?: string;
    description?: string;
    estimatedValue?: number;
    processingFee?: number;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
    QUOTED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: FileText },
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
            const response = await apiClient.get(`/refining/quotes/${id}`);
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
                {status.replace(/_/g, ' ')}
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
                    href="/account/refining-orders"
                    className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-medium mb-4 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Orders
                </Link>
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-emerald-900 flex items-center gap-3">
                        <FileText className="w-8 h-8 text-emerald-600" />
                        Order #{order.orderNumber}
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Items List */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6">
                        <h2 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-emerald-600" />
                            Items Details
                        </h2>

                        {order.items && order.items.length > 0 ? (
                            <div className="space-y-4">
                                {order.items.map((item, idx) => (
                                    <div key={item.id || idx} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <span className="inline-block px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded uppercase mb-1">
                                                    {item.metalType}
                                                </span>
                                                <h4 className="font-medium text-gray-900 leading-tight">{item.description || 'No description'}</h4>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900">{item.estimatedWeight} <span className="text-xs font-normal text-gray-500">{item.weightUnit}</span></p>
                                                {item.purity && <p className="text-xs text-gray-500">{item.purity}</p>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            // Fallback for legacy data
                            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="inline-block px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded uppercase mb-1">
                                            {order.metalType}
                                        </span>
                                        <h4 className="font-medium text-gray-900 leading-tight">{order.description || 'No description'}</h4>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-900">{order.estimatedWeight} <span className="text-xs font-normal text-gray-500">{order.weightUnit}</span></p>
                                        {order.purity && <p className="text-xs text-gray-500">{order.purity}</p>}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar: Financials & Status */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6">
                        <h3 className="text-lg font-bold text-emerald-900 mb-4">Financial Overview</h3>
                        <div className="space-y-4">
                            {order.finalNetValue ? (
                                <div className="bg-green-50 p-4 rounded-xl border border-green-100 text-center">
                                    <p className="text-sm text-green-700 mb-1">Final Net Value</p>
                                    <p className="text-3xl font-bold text-green-800">{formatCurrency(order.finalNetValue)}</p>
                                </div>
                            ) : order.estimatedValue ? (
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Gross Estimate</span>
                                        <span className="font-medium">{formatCurrency(order.estimatedValue)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Est. Fees</span>
                                        <span className="text-red-500">-{formatCurrency(order.processingFee || 0)}</span>
                                    </div>
                                    <div className="pt-3 border-t border-gray-100">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-gray-700">Net Estimate</span>
                                            <span className="font-bold text-xl text-emerald-600">
                                                {formatCurrency((order.estimatedValue || 0) - (order.processingFee || 0))}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-2 text-center">
                                            *Final value determined after assay
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-center">
                                    <p className="text-sm text-blue-700 mb-1">Status</p>
                                    <p className="text-xl font-bold text-blue-800">Pending Estimate</p>
                                    <p className="text-xs text-blue-600 mt-1">We are reviewing your request</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {order.notes && (
                        <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">Notes</h3>
                            <p className="text-gray-600 text-sm italic">
                                "{order.notes}"
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AccountLayout>
    );
}
