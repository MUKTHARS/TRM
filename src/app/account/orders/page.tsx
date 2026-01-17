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
    ShoppingCart,
    Calendar,
    Eye,
    Package,
    Clock,
    CheckCircle,
    AlertCircle,
    TrendingUp,
    FileText,
} from 'lucide-react';

interface Order {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    items?: Array<{
        productName: string;
        quantity: number;
        price: number;
    }>;
}

interface SellOrder {
    id: string;
    orderNumber: string;
    status: string;
    finalPrice: number | null;
    createdAt: string;
}

interface RefiningOrder {
    id: string;
    orderNumber: string;
    status: string;
    finalNetValue: number | null;
    createdAt: string;
    metalType: string;
    estimatedWeight: number;
    weightUnit: string;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Package },
    CONFIRMED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
    DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
};

export default function OrdersPage() {
    const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
    const [activeTab, setActiveTab] = useState<'buy' | 'sell' | 'refining'>('buy');

    // --- Buy Orders State ---
    const [buyOrders, setBuyOrders] = useState<Order[]>([]);
    const [loadingBuy, setLoadingBuy] = useState(true);

    // --- Sell Orders State ---
    const [sellOrders, setSellOrders] = useState<SellOrder[]>([]);
    const [loadingSell, setLoadingSell] = useState(true);

    // --- Refining Orders State ---
    const [refiningOrders, setRefiningOrders] = useState<RefiningOrder[]>([]);
    const [loadingRefining, setLoadingRefining] = useState(true);

    useEffect(() => {
        if (user && !isChecking) {
            if (activeTab === 'buy') fetchBuyOrders();
            if (activeTab === 'sell') fetchSellOrders();
            if (activeTab === 'refining') fetchRefiningOrders();
        }
    }, [user, isChecking, activeTab]);

    const fetchBuyOrders = async () => {
        try {
            setLoadingBuy(true);
            const response = await apiClient.get('/orders');
            const ordersData = Array.isArray(response.data) ? response.data : (response.data?.data || []);
            setBuyOrders(ordersData);
        } catch (error: any) {
            toast.error('Failed to load buy orders');
        } finally {
            setLoadingBuy(false);
        }
    };

    const fetchSellOrders = async () => {
        try {
            setLoadingSell(true);
            const response = await apiClient.get('/sell-orders');
            const ordersData = Array.isArray(response.data) ? response.data : (response.data?.data || []);
            setSellOrders(ordersData);
        } catch (error: any) {
            toast.error('Failed to load sell orders');
        } finally {
            setLoadingSell(false);
        }
    };

    const fetchRefiningOrders = async () => {
        try {
            setLoadingRefining(true);
            const response = await apiClient.get('/refining/quotes');
            const ordersData = response.data?.data?.quotes ? response.data.data.quotes : (Array.isArray(response.data) ? response.data : []);
            setRefiningOrders(ordersData);
        } catch (error: any) {
            toast.error('Failed to load refining orders');
        } finally {
            setLoadingRefining(false);
        }
    };

    if (isChecking) {
        return (
            <AccountLayout>
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-emerald-200 rounded w-1/3"></div>
                </div>
            </AccountLayout>
        );
    }

    // --- Stats Calculation ---
    const getStats = () => {
        if (activeTab === 'buy') {
            return {
                count: buyOrders.length,
                total: buyOrders.reduce((sum, o) => sum + o.totalAmount, 0),
                label: 'Total Spent'
            };
        } else if (activeTab === 'sell') {
            return {
                count: sellOrders.length,
                total: sellOrders.reduce((sum, o) => sum + (o.finalPrice || 0), 0),
                label: 'Total Earned'
            };
        } else {
            return {
                count: refiningOrders.length,
                total: refiningOrders.reduce((sum, o) => sum + (o.finalNetValue || 0), 0),
                label: 'Total Refined Value'
            };
        }
    };

    const stats = getStats();

    // --- Tab Helper ---
    const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab, label: string, icon: any }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === id
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 scale-105'
                    : 'bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-100'
                }`}
        >
            <Icon className={`w-4 h-4 ${activeTab === id ? 'text-white' : 'text-emerald-500'}`} />
            {label}
        </button>
    );

    return (
        <AccountLayout>
            <div className="space-y-8">
                {/* Header Section with Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <h1 className="text-3xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
                            <span className="p-2 bg-emerald-100 rounded-lg">
                                <Package className="w-8 h-8 text-emerald-600" />
                            </span>
                            My Orders
                        </h1>
                        <p className="text-emerald-600">
                            Track and manage your {activeTab} history
                        </p>
                    </div>

                    {/* Dynamic Stats Card */}
                    <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white shadow-xl">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-emerald-100 text-sm font-medium">{stats.label}</span>
                            <TrendingUp className="w-5 h-5 text-emerald-200" />
                        </div>
                        <div className="text-3xl font-bold">
                            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(stats.total)}
                        </div>
                        <div className="mt-2 text-xs text-emerald-200 font-medium px-2 py-1 bg-white/10 rounded-lg inline-block">
                            {stats.count} {activeTab === 'refining' ? 'Quotes' : 'Orders'} Total
                        </div>
                    </div>
                </div>

                {/* Modern Pill Tabs */}
                <div className="flex p-1 bg-emerald-50/50 rounded-2xl gap-2 border border-emerald-100/50">
                    <TabButton id="buy" label="Buy Orders" icon={ShoppingCart} />
                    <TabButton id="sell" label="Sell Orders" icon={Package} />
                    <TabButton id="refining" label="Refining" icon={FileText} />
                </div>

                {/* Content Area */}
                <div className="min-h-[400px] transition-all duration-300 ease-in-out">
                    {activeTab === 'buy' && (
                        loadingBuy ? <OrdersSkeleton /> :
                            buyOrders.length === 0 ? <EmptyState type="buy" /> :
                                <div className="grid grid-cols-1 gap-4">
                                    {buyOrders.map(order => (
                                        <OrderCard key={order.id} data={order} type="buy" />
                                    ))}
                                </div>
                    )}

                    {activeTab === 'sell' && (
                        loadingSell ? <OrdersSkeleton /> :
                            sellOrders.length === 0 ? <EmptyState type="sell" /> :
                                <div className="grid grid-cols-1 gap-4">
                                    {sellOrders.map(order => (
                                        <OrderCard key={order.id} data={order} type="sell" />
                                    ))}
                                </div>
                    )}

                    {activeTab === 'refining' && (
                        loadingRefining ? <OrdersSkeleton /> :
                            refiningOrders.length === 0 ? <EmptyState type="refining" /> :
                                <div className="grid grid-cols-1 gap-4">
                                    {refiningOrders.map(order => (
                                        <OrderCard key={order.id} data={order} type="refining" />
                                    ))}
                                </div>
                    )}
                </div>
            </div>
        </AccountLayout>
    );
}

// Polished Sub-components
const OrdersSkeleton = () => (
    <div className="space-y-4">
        {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-gray-100 shadow-sm animate-pulse flex p-6 gap-6">
                <div className="w-16 h-16 bg-gray-100 rounded-xl" />
                <div className="flex-1 space-y-3">
                    <div className="h-4 bg-gray-100 rounded w-1/4" />
                    <div className="h-4 bg-gray-100 rounded w-1/2" />
                </div>
            </div>
        ))}
    </div>
);

const EmptyState = ({ type }: { type: 'buy' | 'sell' | 'refining' }) => {
    const config = {
        buy: { icon: ShoppingCart, title: 'No Buy Orders', desc: 'Start building your portfolio today.', action: 'Browse Products', href: '/products', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        sell: { icon: Package, title: 'No Sell Orders', desc: 'Turn your metals into cash instantly.', action: 'Start Selling', href: '/sell', color: 'text-purple-600', bg: 'bg-purple-50' },
        refining: { icon: FileText, title: 'No Refining Quotes', desc: 'Get professional refining services.', action: 'Get Quote', href: '/services/refining/quote', color: 'text-blue-600', bg: 'bg-blue-50' },
    }[type];
    const Icon = config.icon;

    return (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-dashed border-emerald-200">
            <div className={`w-20 h-20 mx-auto mb-6 ${config.bg} rounded-2xl flex items-center justify-center transform rotate-3 transition-transform hover:rotate-6`}>
                <Icon className={`w-10 h-10 ${config.color}`} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{config.title}</h3>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">{config.desc}</p>
            <Link href={config.href} className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-semibold transition-all hover:shadow-lg hover:-translate-y-0.5">
                {config.action}
            </Link>
        </div>
    );
};

const OrderCard = ({ data, type }: { data: any, type: 'buy' | 'sell' | 'refining' }) => {
    // Shared Status Logic
    const getStatusColor = (status: string) => {
        const s = status.toUpperCase();
        if (['COMPLETED', 'DELIVERED', 'PAID', 'CONFIRMED'].includes(s)) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        if (['PENDING', 'QUOTED'].includes(s)) return 'bg-amber-100 text-amber-800 border-amber-200';
        if (['CANCELLED', 'REJECTED'].includes(s)) return 'bg-red-100 text-red-800 border-red-200';
        return 'bg-blue-100 text-blue-800 border-blue-200'; // Processing/Default
    };

    const amount = type === 'buy' ? data.totalAmount : (type === 'sell' ? data.finalPrice : data.finalNetValue);
    const date = new Date(data.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    return (
        <div className="group bg-white rounded-2xl shadow-sm border border-emerald-100/50 p-6 hover:shadow-xl hover:border-emerald-200 transition-all duration-300 relative overflow-hidden">
            {/* Hover Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/0 via-emerald-50/0 to-emerald-50/30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
                <div className="flex items-start gap-4">
                    <div className={`p-4 rounded-xl ${type === 'buy' ? 'bg-emerald-50 text-emerald-600' :
                            type === 'sell' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'
                        }`}>
                        {type === 'buy' ? <ShoppingCart className="w-6 h-6" /> :
                            type === 'sell' ? <Package className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-bold text-gray-900 text-lg">#{data.orderNumber}</h3>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${getStatusColor(data.status)}`}>
                                {data.status.replace(/_/g, ' ')}
                            </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-gray-400" /> {date}
                            </span>
                            {type === 'refining' && (
                                <span className="flex items-center gap-1.5 text-gray-400">
                                    • {data.metalType} ({data.estimatedWeight}{data.weightUnit})
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 pl-[72px] md:pl-0">
                    <div className="text-right">
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-0.5">
                            {type === 'buy' ? 'Total Amount' : 'Value'}
                        </p>
                        <p className="text-xl font-bold text-gray-900">
                            {amount !== null ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount) :
                                <span className="text-gray-400 italic text-base">Pending</span>}
                        </p>
                    </div>
                    <Link
                        href={`/account/${type === 'buy' ? 'orders' : type === 'sell' ? 'sell-orders' : 'refining-orders'}/${data.id}`}
                        className="p-2.5 rounded-lg border border-gray-200 text-gray-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors"
                    >
                        <Eye className="w-5 h-5" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

