'use client';

import { useEffect, useState } from 'react';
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
    Search,
    Filter,
    Activity,
    X as XIcon,
    RefreshCw
} from 'lucide-react';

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
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Sparkles },
    ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Activity },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
    CANCELLED: { bg: 'bg-gray-100', text: 'text-gray-800', icon: XIcon },
};

export default function RefiningOrdersPage() {
    const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
    const [orders, setOrders] = useState<RefiningOrder[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [metalTypeFilter, setMetalTypeFilter] = useState('');

    useEffect(() => {
        if (user && !isChecking) {
            fetchOrders();
        }
    }, [user, isChecking, statusFilter, metalTypeFilter]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (statusFilter) params.append('status', statusFilter);
            if (metalTypeFilter) params.append('metalType', metalTypeFilter);
            if (searchTerm) params.append('search', searchTerm);

            const response = await apiClient.get(`/refining/quotes?${params.toString()}`);
            const ordersData = response.data?.data?.quotes ? response.data.data.quotes : (Array.isArray(response.data) ? response.data : []);
            setOrders(ordersData);
        } catch (error: any) {
            console.error('Error fetching orders:', error);
            toast.error(error.response?.data?.message || 'Failed to load refining orders');
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchOrders();
    };

    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('');
        setMetalTypeFilter('');
        // fetchOrders will be triggered by useEffect when filters change, 
        // but for search term (which doesn't trigger effect automatically to avoid debounce complexity here), we might need to manually trigger if we want instant clear.
        // Actually, let's just let the effect handle status/metal, and we manually trigger for search reset if needed or include searchTerm in dependency if we debounce.
        // For simplicity, I'll allow the effect to handle status/metal and manual submit for search.
        // But to make "Clear" effective immediately for everything:
        setTimeout(fetchOrders, 0);
    };

    const getStatusBadge = (status: string) => {
        const config = STATUS_CONFIG[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: Clock };
        const Icon = config.icon;
        return (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
                <Icon className="w-3.5 h-3.5" />
                {status.replace(/_/g, ' ')}
            </span>
        );
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-GB', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
        }).format(amount);
    };

    if (loading && !orders.length && !searchTerm && !statusFilter) {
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
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-4xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
                            <FileText className="w-10 h-10 text-emerald-600" />
                            Refining Orders
                        </h1>
                        <p className="text-lg text-emerald-700">
                            Track and manage your precious metals refining quotes
                        </p>
                    </div>
                    <Link
                        href="/services/refining/quote"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg transition-all"
                    >
                        <Sparkles className="w-4 h-4" />
                        New Request
                    </Link>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-4 mb-6">
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-5">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Order #..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all text-sm"
                            />
                        </div>
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 outline-none text-gray-600"
                        >
                            <option value="">All Statuses</option>
                            <option value="PENDING">Pending</option>
                            <option value="QUOTED">Quoted</option>
                            <option value="IN_PROCESS">In Process</option>
                            <option value="COMPLETED">Completed</option>
                        </select>
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Metal</label>
                        <select
                            value={metalTypeFilter}
                            onChange={(e) => setMetalTypeFilter(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 outline-none text-gray-600"
                        >
                            <option value="">All Metals</option>
                            <option value="GOLD">Gold</option>
                            <option value="SILVER">Silver</option>
                            <option value="PLATINUM">Platinum</option>
                            <option value="PALLADIUM">Palladium</option>
                        </select>
                    </div>
                    <div className="md:col-span-1">
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors flex items-center justify-center"
                            title="Clear Filters"
                        >
                            <XIcon className="w-4 h-4" />
                        </button>
                    </div>
                </form>
            </div>

            {/* Orders List */}
            {loading ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-24 bg-gray-50 rounded-2xl animate-pulse"></div>
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-emerald-100">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
                        <FileText className="w-12 h-12 text-emerald-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Refining Orders Found</h3>
                    <p className="text-emerald-700 mb-6 max-w-md mx-auto">
                        {searchTerm || statusFilter ? 'Try adjusting your filters' : 'Submit your precious metals for refining to see orders here'}
                    </p>
                    {!searchTerm && !statusFilter && (
                        <Link
                            href="/services/refining/quote"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg transition-all"
                        >
                            <Sparkles className="w-4 h-4" />
                            Start Refining
                        </Link>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div
                            key={order.id}
                            className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6 hover:shadow-md transition-shadow"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-emerald-50 rounded-xl hidden sm:block">
                                        <FileText className="w-6 h-6 text-emerald-600" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-xl font-bold text-emerald-900">{order.orderNumber}</h3>
                                            {getStatusBadge(order.status)}
                                        </div>
                                        <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(order.createdAt)}
                                            <span className="text-gray-300">|</span>
                                            <span className="font-medium">{order.metalType}</span>
                                            <span className="text-gray-400">({order.estimatedWeight} {order.weightUnit})</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-0 pt-4 md:pt-0">
                                    <div className="md:text-right">
                                        {order.finalNetValue ? (
                                            <>
                                                <p className="text-xs text-emerald-600 uppercase font-bold tracking-wider">Net Value</p>
                                                <p className="text-2xl font-bold text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
                                            </>
                                        ) : (
                                            <p className="text-sm text-emerald-600 italic bg-emerald-50 px-3 py-1 rounded-lg">Est. Pending</p>
                                        )}
                                    </div>
                                    <Link
                                        href={`/account/refining-orders/${order.id}`}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-emerald-50 text-emerald-700 rounded-lg transition-colors font-medium"
                                    >
                                        <Eye className="w-4 h-4" />
                                        Details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AccountLayout>
    );
}
