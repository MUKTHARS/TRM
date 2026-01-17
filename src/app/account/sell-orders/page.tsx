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
    Package,
    Calendar,
    Eye,
    Clock,
    CheckCircle,
    AlertCircle,
    DollarSign,
} from 'lucide-react';

interface SellOrder {
    id: string;
    orderNumber: string;
    status: string;
    finalPrice: number | null;
    createdAt: string;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    SHIPPED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Package },
    RECEIVED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: CheckCircle },
    ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Clock },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
};

export default function SellOrdersPage() {
    const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
    const [orders, setOrders] = useState<SellOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user && !isChecking) {
            fetchOrders();
        }
    }, [user, isChecking]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/sell-orders');
            // Handle pagination object { orders: [], pagination: {} } or direct array
            const responseData = response.data;
            const ordersList = Array.isArray(responseData)
                ? responseData
                : (responseData?.orders || responseData?.data || []);
            setOrders(ordersList);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to load sell orders');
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
                    <Package className="w-10 h-10 text-purple-600" />
                    Sell Orders
                </h1>
                <p className="text-lg text-emerald-700">
                    Track your precious metals selling orders
                </p>
            </div>

            {/* Orders List */}
            {orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-emerald-100">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-purple-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Sell Orders Yet</h3>
                    <p className="text-emerald-700 mb-6 max-w-md mx-auto">
                        Start selling your precious metals to see orders here
                    </p>
                    <Link
                        href="/sell"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg transition-all"
                    >
                        <DollarSign className="w-4 h-4" />
                        Start Selling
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
                                    <div className="p-3 bg-purple-50 rounded-xl">
                                        <Package className="w-6 h-6 text-purple-600" />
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
                                    {order.finalPrice ? (
                                        <>
                                            <p className="text-sm text-emerald-700 mb-2">Final Price</p>
                                            <p className="text-2xl font-bold text-emerald-900">{formatCurrency(order.finalPrice)}</p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-emerald-600 italic">Pending evaluation</p>
                                    )}
                                    <div className="mt-2">{getStatusBadge(order.status)}</div>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Link
                                    href={`/account/sell-orders/${order.id}`}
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

