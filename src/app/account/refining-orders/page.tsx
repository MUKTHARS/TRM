'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import AccountLayout from '@/components/layout/AccountLayout';
import {
    FileText,
    Calendar,
    Eye,
    Clock,
    CheckCircle,
    AlertCircle,
    Sparkles,
} from 'lucide-react';

interface RefiningOrder {
    id: string;
    orderNumber: string;
    status: string;
    finalNetValue: number | null;
    createdAt: string;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Sparkles },
    ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Clock },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
};

export default function RefiningOrdersPage() {
    const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
    const [orders, setOrders] = useState<RefiningOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user && !isChecking) {
            fetchOrders();
        }
    }, [user, isChecking]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/refining-orders');
            // Handle both direct array and nested data structure
            const ordersData = Array.isArray(response.data) ? response.data : (response.data?.data || []);
            setOrders(ordersData);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to load refining orders');
            setOrders([]); // Set empty array on error
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const config = (STATUS_CONFIG[status] || STATUS_CONFIG.PENDING)!;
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
            month: 'short',
            day: 'numeric',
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
                    <div className="h-8 bg-emerald-200 rounded w-1/3"></div>
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 bg-white rounded-2xl shadow-lg"></div>
                    ))}
                </div>
            </AccountLayout>
        );
    }

    return (
        <AccountLayout>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
                    <FileText className="w-10 h-10 text-blue-600" />
                    Refining Orders
                </h1>
                <p className="text-lg text-emerald-700">
                    Track your precious metals refining orders
                </p>
            </div>

            {/* Orders List */}
            {orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-emerald-100">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                        <FileText className="w-12 h-12 text-blue-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Refining Orders Yet</h3>
                    <p className="text-emerald-700 mb-6 max-w-md mx-auto">
                        Submit your precious metals for refining to see orders here
                    </p>
                    <Link
                        href="/refining"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold shadow-lg transition-all"
                    >
                        <Sparkles className="w-4 h-4" />
                        Start Refining
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div
                            key={order.id}
                            className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6 hover:shadow-xl transition-shadow"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-50 rounded-xl">
                                        <FileText className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-emerald-900">{order.orderNumber}</h3>
                                        <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    {order.finalNetValue ? (
                                        <>
                                            <p className="text-sm text-emerald-700 mb-2">Net Value</p>
                                            <p className="text-2xl font-bold text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-emerald-600 italic">Pending assay</p>
                                    )}
                                    <div className="mt-2">{getStatusBadge(order.status)}</div>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Link
                                    href={`/account/refining-orders/${order.id}`}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                                >
                                    <Eye className="w-4 h-4" />
                                    View Details
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AccountLayout>
    );
}

