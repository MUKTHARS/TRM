'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient, parseOrdersListResponse } from '@/lib/api';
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
    PoundSterling,
    Scale,
    XCircle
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
    metalType: string;
    totalWeight: number;
    weightUnit: string;
    quotedPrice: number;
    finalPrice: number | null;
    createdAt: string;
    items?: Array<{
        id: string;
        description: string;
        estimatedValue?: number;
        weight: number;
        notes?: string;
    }>;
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
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
    SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
    ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Clock },
    RECEIVED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
};

// Extract estimated value from item notes - SAME LOGIC AS DETAILS PAGE
const extractEstimatedValueFromNotes = (notes: string | null): number => {
    if (!notes) return 0;
    
    // Try to extract estimated value from item notes - SAME REGEX AS DETAILS PAGE
    const match = notes.match(/Estimated Value: £?(\d+(?:\.\d+)?)/i) || 
                  notes.match(/Estimated Value: \$?(\d+(?:\.\d+)?)/i);
    if (match && match[1]) {
        return parseFloat(match[1]);
    }
    return 0;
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

    // --- Cancel Confirmation State ---
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [cancelConfirmId, setCancelConfirmId] = useState<{ id: string; type: 'buy' | 'sell' } | null>(null);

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
            const { orders: ordersData } = parseOrdersListResponse(response);
            setBuyOrders(ordersData ?? []);
        } catch (error: any) {
            console.error('Error fetching buy orders:', error);
            toast.error('Failed to load buy orders');
        } finally {
            setLoadingBuy(false);
        }
    };

    const fetchSellOrders = async () => {
        try {
            setLoadingSell(true);
            const response = await apiClient.get('/sell-orders');
            const { orders: ordersData } = parseOrdersListResponse(response);
            const list = Array.isArray(ordersData) ? ordersData : [];
            // Process sell orders with EXACT SAME LOGIC as details page
            const processedOrders = list.map((order: any) => {
                // Calculate total estimated value from items - SAME AS DETAILS PAGE
                let totalEstimatedValue = 0;
                
                if (order.items && Array.isArray(order.items)) {
                    const itemsWithValues = order.items.map((item: any, index: number) => {
                        // SAME LOGIC AS DETAILS PAGE
                        let estimatedValue = 0;
                        
                        // Try to extract estimated value from item notes
                        if (item.notes) {
                            const match = item.notes.match(/Estimated Value: £?(\d+(?:\.\d+)?)/i) || 
                                          item.notes.match(/Estimated Value: \$?(\d+(?:\.\d+)?)/i);
                            if (match && match[1]) {
                                estimatedValue = parseFloat(match[1]);
                            }
                        }
                        
                        // If no estimated value found in notes, check item properties
                        if (!estimatedValue && item.estimatedValue) {
                            estimatedValue = parseFloat(item.estimatedValue);
                        }
                        
                        return {
                            ...item,
                            estimatedValue: estimatedValue
                        };
                    });
                    
                    // Calculate total estimated value - SAME AS DETAILS PAGE
                    totalEstimatedValue = itemsWithValues.reduce((sum: number, item: any) => {
                        return sum + (item.estimatedValue || 0);
                    }, 0);
                    
                    return {
                        ...order,
                        quotedPrice: totalEstimatedValue || parseFloat(order.quotedPrice) || 0,
                        items: itemsWithValues
                    };
                }
                
                return order;
            });
            
            setSellOrders(processedOrders);
        } catch (error: any) {
            console.error('Error fetching sell orders:', error);
            toast.error('Failed to load sell orders');
        } finally {
            setLoadingSell(false);
        }
    };

    const handleCancelRequest = (id: string) => setCancelConfirmId({ id, type: activeTab as 'buy' | 'sell' });

    const handleCancelConfirm = async () => {
        if (!cancelConfirmId) return;
        const { id, type } = cancelConfirmId;
        setCancellingId(id);
        setCancelConfirmId(null);
        try {
            const endpoint = type === 'sell' ? `/sell-orders/${id}` : `/orders/${id}`;
            await apiClient.delete(endpoint);
            toast.success('Order cancelled successfully');
            if (type === 'sell') {
                setSellOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'CANCELLED' } : o));
            } else {
                setBuyOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'CANCELLED' } : o));
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to cancel order');
        } finally {
            setCancellingId(null);
        }
    };

    const fetchRefiningOrders = async () => {
        try {
            setLoadingRefining(true);
            const response = await apiClient.get('/refining/quotes');
            console.log('Refining orders response:', response.data);
            
            let ordersData = [];
            if (response.data?.data?.quotes) {
                ordersData = response.data.data.quotes;
            } else if (Array.isArray(response.data)) {
                ordersData = response.data;
            } else if (response.data?.data) {
                ordersData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
            } else {
                ordersData = [];
            }
            
            setRefiningOrders(ordersData);
        } catch (error: any) {
            console.error('Error fetching refining orders:', error);
            toast.error('Failed to load refining orders');
        } finally {
            setLoadingRefining(false);
        }
    };

    // Calculate total sell order value - SAME LOGIC AS DETAILS PAGE
    const calculateSellOrderTotal = (sellOrders: SellOrder[]) => {
        return sellOrders.reduce((sum, order) => {
            if (order.finalPrice !== null && order.finalPrice !== undefined) {
                return sum + order.finalPrice;
            } else {
                // Use the same calculation as details page
                let totalEstimated = 0;
                if (order.items && Array.isArray(order.items)) {
                    totalEstimated = order.items.reduce((sum, item) => {
                        return sum + (item.estimatedValue || 0);
                    }, 0);
                }
                return sum + totalEstimated;
            }
        }, 0);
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
                total: buyOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
                label: 'Total Spent'
            };
        } else if (activeTab === 'sell') {
            // Use the same calculation as details page
            const totalSellValue = calculateSellOrderTotal(sellOrders);
            
            return {
                count: sellOrders.length,
                total: totalSellValue,
                label: sellOrders.some(order => order.finalPrice !== null && order.finalPrice !== undefined) 
                    ? 'Total Value' 
                    : 'Total Estimated Value'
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
                            Track and manage your {activeTab === 'buy' ? 'buy' : activeTab === 'sell' ? 'sell' : 'refining'} history
                        </p>
                    </div>

                    {/* Dynamic Stats Card */}
                    {/* <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white shadow-xl">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-emerald-100 text-sm font-medium">{stats.label}</span>
                            <TrendingUp className="w-5 h-5 text-emerald-200" />
                        </div>
                        <div className="text-3xl font-bold flex items-center">
                            <PoundSterling className="w-7 h-7 mr-1" />
                            {new Intl.NumberFormat('en-GB', { 
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2 
                            }).format(stats.total)}
                        </div>
                        <div className="mt-2 text-xs text-emerald-200 font-medium px-2 py-1 bg-white/10 rounded-lg inline-block">
                            {stats.count} {activeTab === 'refining' ? 'Quotes' : 'Orders'} Total
                        </div>
                    </div> */}
                </div>

                {/* Modern Pill Tabs */}
                <div className="flex p-1 bg-emerald-50/50 rounded-2xl gap-2 border border-emerald-100/50">
                    <TabButton id="buy" label="Buy Orders" icon={ShoppingCart} />
                    <TabButton id="sell" label="Sell Orders" icon={Package} />
                </div>

                {/* Content Area */}
                <div className="min-h-[400px] transition-all duration-300 ease-in-out">
                    {activeTab === 'buy' && (
                        loadingBuy ? <OrdersSkeleton /> :
                            buyOrders.length === 0 ? <EmptyState type="buy" /> :
                                <div className="grid grid-cols-1 gap-4">
                                    {buyOrders.map(order => (
                                        <OrderCard key={order.id} data={order} type="buy" onCancel={handleCancelRequest} />
                                    ))}
                                </div>
                    )}

                    {activeTab === 'sell' && (
                        loadingSell ? <OrdersSkeleton /> :
                            sellOrders.length === 0 ? <EmptyState type="sell" /> :
                                <div className="grid grid-cols-1 gap-4">
                                    {sellOrders.map(order => (
                                        <OrderCard key={order.id} data={order} type="sell" onCancel={handleCancelRequest} />
                                    ))}
                                </div>
                    )}

                </div>
            </div>

            {/* Cancel Confirmation Modal */}
            {cancelConfirmId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-red-100 rounded-xl">
                                <XCircle className="w-6 h-6 text-red-600" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">Cancel Order</h2>
                        </div>
                        <p className="text-sm text-gray-600 mb-6">
                            Are you sure you want to cancel this order? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setCancelConfirmId(null as any)}
                                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                            >
                                Keep Order
                            </button>
                            <button
                                onClick={handleCancelConfirm}
                                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition-colors"
                            >
                                Yes, Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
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

const CANCELLABLE_STATUSES = ['PENDING', 'QUOTE_ACCEPTED', 'SHIPPED'];

const OrderCard = ({ data, type, onCancel }: { data: any, type: 'buy' | 'sell' | 'refining', onCancel?: (id: string) => void }) => {
    // Extract estimated value from item notes - SAME LOGIC AS DETAILS PAGE
    const extractEstimatedValueFromNotes = (notes: string | null): number => {
        if (!notes) return 0;
        
        // Try to extract estimated value from item notes - SAME REGEX AS DETAILS PAGE
        const match = notes.match(/Estimated Value: £?(\d+(?:\.\d+)?)/i) || 
                      notes.match(/Estimated Value: \$?(\d+(?:\.\d+)?)/i);
        if (match && match[1]) {
            return parseFloat(match[1]);
        }
        return 0;
    };

    // Calculate sell order value - SAME LOGIC AS DETAILS PAGE
    const calculateSellOrderValue = (order: any) => {
        if (order.finalPrice !== null && order.finalPrice !== undefined) {
            return {
                amount: order.finalPrice,
                formatted: formatCurrency(order.finalPrice),
                isFinal: true,
                label: 'Final Price'
            };
        } else {
            // Calculate estimated value from items - SAME AS DETAILS PAGE
            let totalEstimated = 0;
            if (order.items && Array.isArray(order.items)) {
                totalEstimated = order.items.reduce((sum: number, item: any) => {
                    // SAME EXTRACTION LOGIC
                    let estimatedValue = 0;
                    
                    if (item.estimatedValue) {
                        estimatedValue = item.estimatedValue;
                    } else if (item.notes) {
                        estimatedValue = extractEstimatedValueFromNotes(item.notes);
                    }
                    
                    return sum + estimatedValue;
                }, 0);
            }
            
            return {
                amount: totalEstimated,
                formatted: totalEstimated > 0 ? formatCurrency(totalEstimated) : 'Pending evaluation',
                isFinal: false,
                label: 'Estimated Value'
            };
        }
    };

    // Shared Status Logic
    const getStatusColor = (status: string) => {
        if (!status) return 'bg-gray-100 text-gray-800 border-gray-200';
        
        const s = status.toUpperCase();
        if (['COMPLETED', 'DELIVERED', 'PAID', 'CONFIRMED'].includes(s)) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        if (['PENDING', 'QUOTED', 'PROCESSING', 'ASSAY_IN_PROGRESS', 'RECEIVED'].includes(s)) return 'bg-amber-100 text-amber-800 border-amber-200';
        if (['CANCELLED', 'REJECTED'].includes(s)) return 'bg-red-100 text-red-800 border-red-200';
        if (['SHIPPED'].includes(s)) return 'bg-purple-100 text-purple-800 border-purple-200';
        return 'bg-blue-100 text-blue-800 border-blue-200';
    };

    // Format currency in GBP
    const formatCurrency = (amount: number | null) => {
        if (!amount && amount !== 0) return '£0.00';
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    const formatCurrencyValue = (amount: number | null) => {
        if (!amount && amount !== 0) return '0.00';
        return new Intl.NumberFormat('en-GB', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount || 0);
    };

    const formatWeight = (weight: number = 0, unit: string = 'g') => {
        if (unit === 'g') {
            return `${weight.toFixed(2)}g`;
        } else if (unit === 'oz') {
            return `${weight.toFixed(2)} oz`;
        }
        return `${weight.toFixed(2)} ${unit}`;
    };

    const getSellOrderValue = (order: any) => {
        const valueInfo = calculateSellOrderValue(order);
        return valueInfo.formatted;
    };

    const getSellOrderAmount = (order: any) => {
        const valueInfo = calculateSellOrderValue(order);
        return valueInfo.amount;
    };

    const valueInfo = type === 'sell' ? calculateSellOrderValue(data) : null;
    const amount = type === 'buy' ? data.totalAmount : 
                   type === 'sell' ? getSellOrderAmount(data) : 
                   data.finalNetValue;
    
    const formattedAmount = type === 'buy' ? formatCurrency(data.totalAmount) : 
                           type === 'sell' ? getSellOrderValue(data) : 
                           data.finalNetValue ? formatCurrency(data.finalNetValue) : 'Pending';
    
    const date = new Date(data.createdAt).toLocaleDateString('en-GB', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
    });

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
                                {data.status?.replace(/_/g, ' ') || 'PENDING'}
                            </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-gray-400" /> {date}
                            </span>
                            {type === 'sell' && data.metalType && (
                                <span className="flex items-center gap-1.5 text-gray-400">
                                    • {data.metalType} {data.totalWeight && data.weightUnit && (
                                        <span className="flex items-center gap-1">
                                            (<Scale className="w-3 h-3" /> {formatWeight(data.totalWeight, data.weightUnit)})
                                        </span>
                                    )}
                                </span>
                            )}
                            {type === 'refining' && data.metalType && (
                                <span className="flex items-center gap-1.5 text-gray-400">
                                    • {data.metalType} {data.estimatedWeight && data.weightUnit && (
                                        <span className="flex items-center gap-1">
                                            (<Scale className="w-3 h-3" /> {formatWeight(data.estimatedWeight, data.weightUnit)})
                                        </span>
                                    )}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 pl-[72px] md:pl-0">
                    <div className="text-right">
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-0.5">
                            {type === 'buy' ? 'Total Amount' : 
                             type === 'sell' ? (valueInfo?.isFinal ? 'Final Price' : 'Estimated Value') : 'Net Value'}
                        </p>
                        <p className={`text-xl font-bold flex items-center justify-end gap-1 ${
                            type === 'sell' && !valueInfo?.isFinal ? 'text-amber-800' : 'text-gray-900'
                        }`}>
                            {type === 'sell' || type === 'refining' ? (
                                <>
                                    <PoundSterling className="w-5 h-5" />
                                    <span>{amount !== null && amount !== undefined && amount > 0 ? 
                                        formatCurrencyValue(amount) :
                                        <span className="text-gray-400 italic text-base">Pending</span>
                                    }</span>
                                </>
                            ) : (
                                <>
                                    <PoundSterling className="w-5 h-5" />
                                    <span>{data.totalAmount ? formatCurrencyValue(data.totalAmount) : '0.00'}</span>
                                </>
                            )}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {(type === 'sell' || type === 'buy') && CANCELLABLE_STATUSES.includes(data.status?.toUpperCase()) && onCancel && (
                            <button
                                onClick={() => onCancel(data.id)}
                                className="p-2.5 rounded-lg border border-red-200 text-red-400 hover:text-red-600 hover:border-red-400 hover:bg-red-50 transition-colors"
                                title="Cancel order"
                            >
                                <XCircle className="w-5 h-5" />
                            </button>
                        )}
                        <Link
                            href={`/account/${type === 'buy' ? 'orders' : type === 'sell' ? 'sell-orders' : 'refining-orders'}/${data.id}`}
                            className="p-2.5 rounded-lg border border-gray-200 text-gray-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors"
                        >
                            <Eye className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

// 'use client';

// import { useEffect, useState } from 'react';
// import { useAuthStore } from '@/store/auth';
// import { useAuthGuard } from '@/lib/useAuthGuard';
// import { UserRole } from '@/types';
// import { apiClient } from '@/lib/api';
// import { toast } from 'react-hot-toast';
// import Link from 'next/link';
// import AccountLayout from '@/components/layout/AccountLayout';
// import {
//     ShoppingCart,
//     Calendar,
//     Eye,
//     Package,
//     Clock,
//     CheckCircle,
//     AlertCircle,
//     TrendingUp,
//     FileText,
//     PoundSterling,
//     Scale
// } from 'lucide-react';

// interface Order {
//     id: string;
//     orderNumber: string;
//     status: string;
//     totalAmount: number;
//     createdAt: string;
//     items?: Array<{
//         productName: string;
//         quantity: number;
//         price: number;
//     }>;
// }

// interface SellOrder {
//     id: string;
//     orderNumber: string;
//     status: string;
//     metalType: string;
//     totalWeight: number;
//     weightUnit: string;
//     quotedPrice: number;
//     finalPrice: number | null;
//     createdAt: string;
//     items?: Array<{
//         id: string;
//         description: string;
//         estimatedValue?: number;
//         weight: number;
//     }>;
// }

// interface RefiningOrder {
//     id: string;
//     orderNumber: string;
//     status: string;
//     finalNetValue: number | null;
//     createdAt: string;
//     metalType: string;
//     estimatedWeight: number;
//     weightUnit: string;
// }

// const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
//     PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
//     PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
//     COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//     REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
//     SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
//     ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Clock },
//     RECEIVED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
// };

// export default function OrdersPage() {
//     const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
//     const [activeTab, setActiveTab] = useState<'buy' | 'sell' | 'refining'>('sell');

//     // --- Buy Orders State ---
//     const [buyOrders, setBuyOrders] = useState<Order[]>([]);
//     const [loadingBuy, setLoadingBuy] = useState(true);

//     // --- Sell Orders State ---
//     const [sellOrders, setSellOrders] = useState<SellOrder[]>([]);
//     const [loadingSell, setLoadingSell] = useState(true);

//     // --- Refining Orders State ---
//     const [refiningOrders, setRefiningOrders] = useState<RefiningOrder[]>([]);
//     const [loadingRefining, setLoadingRefining] = useState(true);

//     useEffect(() => {
//         if (user && !isChecking) {
//             if (activeTab === 'buy') fetchBuyOrders();
//             if (activeTab === 'sell') fetchSellOrders();
//             if (activeTab === 'refining') fetchRefiningOrders();
//         }
//     }, [user, isChecking, activeTab]);

//     const fetchBuyOrders = async () => {
//         try {
//             setLoadingBuy(true);
//             const response = await apiClient.get('/orders');
//             console.log('Buy orders response:', response.data);
            
//             // Handle different response structures
//             let ordersData = [];
//             if (Array.isArray(response.data)) {
//                 ordersData = response.data;
//             } else if (response.data?.data) {
//                 ordersData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
//             } else if (response.data?.orders) {
//                 ordersData = response.data.orders;
//             } else {
//                 ordersData = [];
//             }
            
//             setBuyOrders(ordersData);
//         } catch (error: any) {
//             console.error('Error fetching buy orders:', error);
//             toast.error('Failed to load buy orders');
//         } finally {
//             setLoadingBuy(false);
//         }
//     };

//     const fetchSellOrders = async () => {
//         try {
//             setLoadingSell(true);
//             const response = await apiClient.get('/sell-orders');
//             console.log('Sell orders response:', response.data);
            
//             // Handle different response structures
//             let ordersData = [];
//             if (Array.isArray(response.data)) {
//                 ordersData = response.data;
//             } else if (response.data?.data) {
//                 ordersData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
//             } else if (response.data?.orders) {
//                 ordersData = response.data.orders;
//             } else if (response.data?.data?.orders) {
//                 ordersData = response.data.data.orders;
//             } else {
//                 ordersData = [];
//             }
            
//             console.log('Processed sell orders:', ordersData);
            
//             // Ensure items have estimatedValue
//             const processedOrders = ordersData.map((order: any) => {
//                 // Calculate total estimated value from items
//                 let totalEstimatedValue = 0;
//                 if (order.items && Array.isArray(order.items)) {
//                     totalEstimatedValue = order.items.reduce((sum: number, item: any) => {
//                         // Try to extract estimated value from item notes or use default
//                         let estimatedValue = 0;
                        
//                         if (item.estimatedValue) {
//                             estimatedValue = parseFloat(item.estimatedValue);
//                         } else if (item.notes) {
//                             const match = item.notes.match(/Estimated Value: £?(\d+(?:\.\d+)?)/i);
//                             if (match && match[1]) {
//                                 estimatedValue = parseFloat(match[1]);
//                             }
//                         }
                        
//                         return sum + estimatedValue;
//                     }, 0);
//                 }
                
//                 return {
//                     ...order,
//                     quotedPrice: order.quotedPrice || totalEstimatedValue,
//                     items: order.items?.map((item: any) => ({
//                         ...item,
//                         estimatedValue: item.estimatedValue || 0
//                     })) || []
//                 };
//             });
            
//             setSellOrders(processedOrders);
//         } catch (error: any) {
//             console.error('Error fetching sell orders:', error);
//             toast.error('Failed to load sell orders');
//         } finally {
//             setLoadingSell(false);
//         }
//     };

//     const fetchRefiningOrders = async () => {
//         try {
//             setLoadingRefining(true);
//             const response = await apiClient.get('/refining/quotes');
//             console.log('Refining orders response:', response.data);
            
//             let ordersData = [];
//             if (response.data?.data?.quotes) {
//                 ordersData = response.data.data.quotes;
//             } else if (Array.isArray(response.data)) {
//                 ordersData = response.data;
//             } else if (response.data?.data) {
//                 ordersData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
//             } else {
//                 ordersData = [];
//             }
            
//             setRefiningOrders(ordersData);
//         } catch (error: any) {
//             console.error('Error fetching refining orders:', error);
//             toast.error('Failed to load refining orders');
//         } finally {
//             setLoadingRefining(false);
//         }
//     };

//     if (isChecking) {
//         return (
//             <AccountLayout>
//                 <div className="animate-pulse space-y-6">
//                     <div className="h-8 bg-emerald-200 rounded w-1/3"></div>
//                 </div>
//             </AccountLayout>
//         );
//     }

//     // --- Stats Calculation ---
//     const getStats = () => {
//         if (activeTab === 'buy') {
//             return {
//                 count: buyOrders.length,
//                 total: buyOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
//                 label: 'Total Spent'
//             };
//         } else if (activeTab === 'sell') {
//             const totalSellValue = sellOrders.reduce((sum, order) => {
//                 if (order.finalPrice !== null && order.finalPrice !== undefined) {
//                     return sum + order.finalPrice;
//                 } else {
//                     return sum + (order.quotedPrice || 0);
//                 }
//             }, 0);
            
//             return {
//                 count: sellOrders.length,
//                 total: totalSellValue,
//                 label: 'Total Estimated Value'
//             };
//         } else {
//             return {
//                 count: refiningOrders.length,
//                 total: refiningOrders.reduce((sum, o) => sum + (o.finalNetValue || 0), 0),
//                 label: 'Total Refined Value'
//             };
//         }
//     };

//     const stats = getStats();

//     // --- Tab Helper ---
//     const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab, label: string, icon: any }) => (
//         <button
//             onClick={() => setActiveTab(id)}
//             className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === id
//                     ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 scale-105'
//                     : 'bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-100'
//                 }`}
//         >
//             <Icon className={`w-4 h-4 ${activeTab === id ? 'text-white' : 'text-emerald-500'}`} />
//             {label}
//         </button>
//     );

//     return (
//         <AccountLayout>
//             <div className="space-y-8">
//                 {/* Header Section with Stats */}
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                     <div className="md:col-span-2">
//                         <h1 className="text-3xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
//                             <span className="p-2 bg-emerald-100 rounded-lg">
//                                 <Package className="w-8 h-8 text-emerald-600" />
//                             </span>
//                             My Orders
//                         </h1>
//                         <p className="text-emerald-600">
//                             Track and manage your {activeTab === 'buy' ? 'buy' : activeTab === 'sell' ? 'sell' : 'refining'} history
//                         </p>
//                     </div>

//                     {/* Dynamic Stats Card */}
//                     <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white shadow-xl">
//                         <div className="flex items-center justify-between mb-2">
//                             <span className="text-emerald-100 text-sm font-medium">{stats.label}</span>
//                             <TrendingUp className="w-5 h-5 text-emerald-200" />
//                         </div>
//                         <div className="text-3xl font-bold flex items-center">
//                             <PoundSterling className="w-7 h-7 mr-1" />
//                             {new Intl.NumberFormat('en-GB', { 
//                                 minimumFractionDigits: 2,
//                                 maximumFractionDigits: 2 
//                             }).format(stats.total)}
//                         </div>
//                         <div className="mt-2 text-xs text-emerald-200 font-medium px-2 py-1 bg-white/10 rounded-lg inline-block">
//                             {stats.count} {activeTab === 'refining' ? 'Quotes' : 'Orders'} Total
//                         </div>
//                     </div>
//                 </div>

//                 {/* Modern Pill Tabs */}
//                 <div className="flex p-1 bg-emerald-50/50 rounded-2xl gap-2 border border-emerald-100/50">
//                     <TabButton id="buy" label="Buy Orders" icon={ShoppingCart} />
//                     <TabButton id="sell" label="Sell Orders" icon={Package} />
//                     <TabButton id="refining" label="Refining" icon={FileText} />
//                 </div>

//                 {/* Content Area */}
//                 <div className="min-h-[400px] transition-all duration-300 ease-in-out">
//                     {activeTab === 'buy' && (
//                         loadingBuy ? <OrdersSkeleton /> :
//                             buyOrders.length === 0 ? <EmptyState type="buy" /> :
//                                 <div className="grid grid-cols-1 gap-4">
//                                     {buyOrders.map(order => (
//                                         <OrderCard key={order.id} data={order} type="buy" />
//                                     ))}
//                                 </div>
//                     )}

//                     {activeTab === 'sell' && (
//                         loadingSell ? <OrdersSkeleton /> :
//                             sellOrders.length === 0 ? <EmptyState type="sell" /> :
//                                 <div className="grid grid-cols-1 gap-4">
//                                     {sellOrders.map(order => (
//                                         <OrderCard key={order.id} data={order} type="sell" />
//                                     ))}
//                                 </div>
//                     )}

//                     {activeTab === 'refining' && (
//                         loadingRefining ? <OrdersSkeleton /> :
//                             refiningOrders.length === 0 ? <EmptyState type="refining" /> :
//                                 <div className="grid grid-cols-1 gap-4">
//                                     {refiningOrders.map(order => (
//                                         <OrderCard key={order.id} data={order} type="refining" />
//                                     ))}
//                                 </div>
//                     )}
//                 </div>
//             </div>
//         </AccountLayout>
//     );
// }

// // Polished Sub-components
// const OrdersSkeleton = () => (
//     <div className="space-y-4">
//         {[1, 2, 3].map(i => (
//             <div key={i} className="h-32 bg-white rounded-2xl border border-gray-100 shadow-sm animate-pulse flex p-6 gap-6">
//                 <div className="w-16 h-16 bg-gray-100 rounded-xl" />
//                 <div className="flex-1 space-y-3">
//                     <div className="h-4 bg-gray-100 rounded w-1/4" />
//                     <div className="h-4 bg-gray-100 rounded w-1/2" />
//                 </div>
//             </div>
//         ))}
//     </div>
// );

// const EmptyState = ({ type }: { type: 'buy' | 'sell' | 'refining' }) => {
//     const config = {
//         buy: { icon: ShoppingCart, title: 'No Buy Orders', desc: 'Start building your portfolio today.', action: 'Browse Products', href: '/products', color: 'text-emerald-600', bg: 'bg-emerald-50' },
//         sell: { icon: Package, title: 'No Sell Orders', desc: 'Turn your metals into cash instantly.', action: 'Start Selling', href: '/sell', color: 'text-purple-600', bg: 'bg-purple-50' },
//         refining: { icon: FileText, title: 'No Refining Quotes', desc: 'Get professional refining services.', action: 'Get Quote', href: '/services/refining/quote', color: 'text-blue-600', bg: 'bg-blue-50' },
//     }[type];
//     const Icon = config.icon;

//     return (
//         <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-dashed border-emerald-200">
//             <div className={`w-20 h-20 mx-auto mb-6 ${config.bg} rounded-2xl flex items-center justify-center transform rotate-3 transition-transform hover:rotate-6`}>
//                 <Icon className={`w-10 h-10 ${config.color}`} />
//             </div>
//             <h3 className="text-2xl font-bold text-gray-900 mb-2">{config.title}</h3>
//             <p className="text-gray-500 mb-8 max-w-sm mx-auto">{config.desc}</p>
//             <Link href={config.href} className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-semibold transition-all hover:shadow-lg hover:-translate-y-0.5">
//                 {config.action}
//             </Link>
//         </div>
//     );
// };

// const OrderCard = ({ data, type }: { data: any, type: 'buy' | 'sell' | 'refining' }) => {
//     // Shared Status Logic
//     const getStatusColor = (status: string) => {
//         if (!status) return 'bg-gray-100 text-gray-800 border-gray-200';
        
//         const s = status.toUpperCase();
//         if (['COMPLETED', 'DELIVERED', 'PAID', 'CONFIRMED'].includes(s)) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
//         if (['PENDING', 'QUOTED', 'PROCESSING', 'ASSAY_IN_PROGRESS', 'RECEIVED'].includes(s)) return 'bg-amber-100 text-amber-800 border-amber-200';
//         if (['CANCELLED', 'REJECTED'].includes(s)) return 'bg-red-100 text-red-800 border-red-200';
//         if (['SHIPPED'].includes(s)) return 'bg-purple-100 text-purple-800 border-purple-200';
//         return 'bg-blue-100 text-blue-800 border-blue-200';
//     };

//     // Format currency in GBP
//     const formatCurrency = (amount: number | null) => {
//         if (!amount && amount !== 0) return '£0.00';
//         return new Intl.NumberFormat('en-GB', {
//             style: 'currency',
//             currency: 'GBP',
//             minimumFractionDigits: 2,
//             maximumFractionDigits: 2,
//         }).format(amount || 0);
//     };

//     const formatCurrencyValue = (amount: number | null) => {
//         if (!amount && amount !== 0) return '0.00';
//         return new Intl.NumberFormat('en-GB', {
//             minimumFractionDigits: 2,
//             maximumFractionDigits: 2,
//         }).format(amount || 0);
//     };

//     const formatWeight = (weight: number = 0, unit: string = 'g') => {
//         if (unit === 'g') {
//             return `${weight.toFixed(2)}g`;
//         } else if (unit === 'oz') {
//             return `${weight.toFixed(2)} oz`;
//         }
//         return `${weight.toFixed(2)} ${unit}`;
//     };

//     const getSellOrderValue = (order: any) => {
//         if (order.finalPrice !== null && order.finalPrice !== undefined) {
//             return formatCurrency(order.finalPrice);
//         } else {
//             // Use quotedPrice or calculate from items
//             if (order.quotedPrice) {
//                 return formatCurrency(order.quotedPrice);
//             } else if (order.items && Array.isArray(order.items)) {
//                 const totalEstimated = order.items.reduce((sum: number, item: any) => {
//                     return sum + (item.estimatedValue || 0);
//                 }, 0);
//                 return formatCurrency(totalEstimated);
//             } else {
//                 return 'Pending Evaluation';
//             }
//         }
//     };

//     const getSellOrderAmount = (order: any) => {
//         if (order.finalPrice !== null && order.finalPrice !== undefined) {
//             return order.finalPrice;
//         } else if (order.quotedPrice) {
//             return order.quotedPrice;
//         } else if (order.items && Array.isArray(order.items)) {
//             return order.items.reduce((sum: number, item: any) => {
//                 return sum + (item.estimatedValue || 0);
//             }, 0);
//         }
//         return null;
//     };

//     const amount = type === 'buy' ? data.totalAmount : 
//                    type === 'sell' ? getSellOrderAmount(data) : 
//                    data.finalNetValue;
    
//     const formattedAmount = type === 'buy' ? formatCurrency(data.totalAmount) : 
//                            type === 'sell' ? getSellOrderValue(data) : 
//                            data.finalNetValue ? formatCurrency(data.finalNetValue) : 'Pending';
    
//     const date = new Date(data.createdAt).toLocaleDateString('en-GB', { 
//         month: 'short', 
//         day: 'numeric', 
//         year: 'numeric' 
//     });

//     return (
//         <div className="group bg-white rounded-2xl shadow-sm border border-emerald-100/50 p-6 hover:shadow-xl hover:border-emerald-200 transition-all duration-300 relative overflow-hidden">
//             {/* Hover Gradient Overlay */}
//             <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/0 via-emerald-50/0 to-emerald-50/30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

//             <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
//                 <div className="flex items-start gap-4">
//                     <div className={`p-4 rounded-xl ${type === 'buy' ? 'bg-emerald-50 text-emerald-600' :
//                             type === 'sell' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'
//                         }`}>
//                         {type === 'buy' ? <ShoppingCart className="w-6 h-6" /> :
//                             type === 'sell' ? <Package className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
//                     </div>
//                     <div>
//                         <div className="flex items-center gap-3 mb-1">
//                             <h3 className="font-bold text-gray-900 text-lg">#{data.orderNumber}</h3>
//                             <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${getStatusColor(data.status)}`}>
//                                 {data.status?.replace(/_/g, ' ') || 'PENDING'}
//                             </span>
//                         </div>
//                         <div className="flex items-center gap-4 text-sm text-gray-500">
//                             <span className="flex items-center gap-1.5">
//                                 <Calendar className="w-4 h-4 text-gray-400" /> {date}
//                             </span>
//                             {type === 'sell' && data.metalType && (
//                                 <span className="flex items-center gap-1.5 text-gray-400">
//                                     • {data.metalType} {data.totalWeight && data.weightUnit && (
//                                         <span className="flex items-center gap-1">
//                                             (<Scale className="w-3 h-3" /> {formatWeight(data.totalWeight, data.weightUnit)})
//                                         </span>
//                                     )}
//                                 </span>
//                             )}
//                             {type === 'refining' && data.metalType && (
//                                 <span className="flex items-center gap-1.5 text-gray-400">
//                                     • {data.metalType} {data.estimatedWeight && data.weightUnit && (
//                                         <span className="flex items-center gap-1">
//                                             (<Scale className="w-3 h-3" /> {formatWeight(data.estimatedWeight, data.weightUnit)})
//                                         </span>
//                                     )}
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 pl-[72px] md:pl-0">
//                     {/* <div className="text-right">
//                         <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-0.5">
//                             {type === 'buy' ? 'Total Amount' : 
//                              type === 'sell' ? 'Estimated Value' : 'Net Value'}
//                         </p>
//                         <p className="text-xl font-bold text-gray-900 flex items-center justify-end gap-1">
//                             {type === 'sell' || type === 'refining' ? (
//                                 <>
//                                     <PoundSterling className="w-5 h-5" />
//                                     <span>{amount !== null && amount !== undefined ? 
//                                         (typeof amount === 'number' ? formatCurrencyValue(amount) : amount) :
//                                         <span className="text-gray-400 italic text-base">Pending</span>
//                                     }</span>
//                                 </>
//                             ) : (
//                                 <>
//                                     <PoundSterling className="w-5 h-5" />
//                                     <span>{data.totalAmount ? formatCurrencyValue(data.totalAmount) : '0.00'}</span>
//                                 </>
//                             )}
//                         </p>
//                     </div> */}
//                     <Link
//                         href={`/account/${type === 'buy' ? 'orders' : type === 'sell' ? 'sell-orders' : 'refining-orders'}/${data.id}`}
//                         className="p-2.5 rounded-lg border border-gray-200 text-gray-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors"
//                     >
//                         <Eye className="w-5 h-5" />
//                     </Link>
//                 </div>
//             </div>
//         </div>
//     );
// }


// 'use client';

// import { useEffect, useState } from 'react';
// import { useAuthStore } from '@/store/auth';
// import { useAuthGuard } from '@/lib/useAuthGuard';
// import { UserRole } from '@/types';
// import { apiClient } from '@/lib/api';
// import { toast } from 'react-hot-toast';
// import Link from 'next/link';
// import AccountLayout from '@/components/layout/AccountLayout';
// import {
//     ShoppingCart,
//     Calendar,
//     Eye,
//     Package,
//     Clock,
//     CheckCircle,
//     AlertCircle,
//     TrendingUp,
//     FileText,
// } from 'lucide-react';

// interface Order {
//     id: string;
//     orderNumber: string;
//     status: string;
//     totalAmount: number;
//     createdAt: string;
//     items?: Array<{
//         productName: string;
//         quantity: number;
//         price: number;
//     }>;
// }

// interface SellOrder {
//     id: string;
//     orderNumber: string;
//     status: string;
//     finalPrice: number | null;
//     createdAt: string;
// }

// interface RefiningOrder {
//     id: string;
//     orderNumber: string;
//     status: string;
//     finalNetValue: number | null;
//     createdAt: string;
//     metalType: string;
//     estimatedWeight: number;
//     weightUnit: string;
// }

// const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
//     PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
//     PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Package },
//     CONFIRMED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//     SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
//     DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//     CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
// };

// export default function OrdersPage() {
//     const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
//     const [activeTab, setActiveTab] = useState<'buy' | 'sell' | 'refining'>('buy');

//     // --- Buy Orders State ---
//     const [buyOrders, setBuyOrders] = useState<Order[]>([]);
//     const [loadingBuy, setLoadingBuy] = useState(true);

//     // --- Sell Orders State ---
//     const [sellOrders, setSellOrders] = useState<SellOrder[]>([]);
//     const [loadingSell, setLoadingSell] = useState(true);

//     // --- Refining Orders State ---
//     const [refiningOrders, setRefiningOrders] = useState<RefiningOrder[]>([]);
//     const [loadingRefining, setLoadingRefining] = useState(true);

//     useEffect(() => {
//         if (user && !isChecking) {
//             if (activeTab === 'buy') fetchBuyOrders();
//             if (activeTab === 'sell') fetchSellOrders();
//             if (activeTab === 'refining') fetchRefiningOrders();
//         }
//     }, [user, isChecking, activeTab]);

//     const fetchBuyOrders = async () => {
//         try {
//             setLoadingBuy(true);
//             const response = await apiClient.get('/orders');
//             const ordersData = Array.isArray(response.data) ? response.data : (response.data?.data || []);
//             setBuyOrders(ordersData);
//         } catch (error: any) {
//             toast.error('Failed to load buy orders');
//         } finally {
//             setLoadingBuy(false);
//         }
//     };

//     const fetchSellOrders = async () => {
//         try {
//             setLoadingSell(true);
//             const response = await apiClient.get('/sell-orders');
//             const ordersData = Array.isArray(response.data) ? response.data : (response.data?.data || []);
//             setSellOrders(ordersData);
//         } catch (error: any) {
//             toast.error('Failed to load sell orders');
//         } finally {
//             setLoadingSell(false);
//         }
//     };

//     const fetchRefiningOrders = async () => {
//         try {
//             setLoadingRefining(true);
//             const response = await apiClient.get('/refining/quotes');
//             const ordersData = response.data?.data?.quotes ? response.data.data.quotes : (Array.isArray(response.data) ? response.data : []);
//             setRefiningOrders(ordersData);
//         } catch (error: any) {
//             toast.error('Failed to load refining orders');
//         } finally {
//             setLoadingRefining(false);
//         }
//     };

//     if (isChecking) {
//         return (
//             <AccountLayout>
//                 <div className="animate-pulse space-y-6">
//                     <div className="h-8 bg-emerald-200 rounded w-1/3"></div>
//                 </div>
//             </AccountLayout>
//         );
//     }

//     // --- Stats Calculation ---
//     const getStats = () => {
//         if (activeTab === 'buy') {
//             return {
//                 count: buyOrders.length,
//                 total: buyOrders.reduce((sum, o) => sum + o.totalAmount, 0),
//                 label: 'Total Spent'
//             };
//         } else if (activeTab === 'sell') {
//             return {
//                 count: sellOrders.length,
//                 total: sellOrders.reduce((sum, o) => sum + (o.finalPrice || 0), 0),
//                 label: 'Total Earned'
//             };
//         } else {
//             return {
//                 count: refiningOrders.length,
//                 total: refiningOrders.reduce((sum, o) => sum + (o.finalNetValue || 0), 0),
//                 label: 'Total Refined Value'
//             };
//         }
//     };

//     const stats = getStats();

//     // --- Tab Helper ---
//     const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab, label: string, icon: any }) => (
//         <button
//             onClick={() => setActiveTab(id)}
//             className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === id
//                     ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 scale-105'
//                     : 'bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-100'
//                 }`}
//         >
//             <Icon className={`w-4 h-4 ${activeTab === id ? 'text-white' : 'text-emerald-500'}`} />
//             {label}
//         </button>
//     );

//     return (
//         <AccountLayout>
//             <div className="space-y-8">
//                 {/* Header Section with Stats */}
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                     <div className="md:col-span-2">
//                         <h1 className="text-3xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
//                             <span className="p-2 bg-emerald-100 rounded-lg">
//                                 <Package className="w-8 h-8 text-emerald-600" />
//                             </span>
//                             My Orders
//                         </h1>
//                         <p className="text-emerald-600">
//                             Track and manage your {activeTab} history
//                         </p>
//                     </div>

//                     {/* Dynamic Stats Card */}
//                     <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white shadow-xl">
//                         <div className="flex items-center justify-between mb-2">
//                             <span className="text-emerald-100 text-sm font-medium">{stats.label}</span>
//                             <TrendingUp className="w-5 h-5 text-emerald-200" />
//                         </div>
//                         <div className="text-3xl font-bold">
//                             {new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(stats.total)}
//                         </div>
//                         <div className="mt-2 text-xs text-emerald-200 font-medium px-2 py-1 bg-white/10 rounded-lg inline-block">
//                             {stats.count} {activeTab === 'refining' ? 'Quotes' : 'Orders'} Total
//                         </div>
//                     </div>
//                 </div>

//                 {/* Modern Pill Tabs */}
//                 <div className="flex p-1 bg-emerald-50/50 rounded-2xl gap-2 border border-emerald-100/50">
//                     <TabButton id="buy" label="Buy Orders" icon={ShoppingCart} />
//                     <TabButton id="sell" label="Sell Orders" icon={Package} />
//                     <TabButton id="refining" label="Refining" icon={FileText} />
//                 </div>

//                 {/* Content Area */}
//                 <div className="min-h-[400px] transition-all duration-300 ease-in-out">
//                     {activeTab === 'buy' && (
//                         loadingBuy ? <OrdersSkeleton /> :
//                             buyOrders.length === 0 ? <EmptyState type="buy" /> :
//                                 <div className="grid grid-cols-1 gap-4">
//                                     {buyOrders.map(order => (
//                                         <OrderCard key={order.id} data={order} type="buy" />
//                                     ))}
//                                 </div>
//                     )}

//                     {activeTab === 'sell' && (
//                         loadingSell ? <OrdersSkeleton /> :
//                             sellOrders.length === 0 ? <EmptyState type="sell" /> :
//                                 <div className="grid grid-cols-1 gap-4">
//                                     {sellOrders.map(order => (
//                                         <OrderCard key={order.id} data={order} type="sell" />
//                                     ))}
//                                 </div>
//                     )}

//                     {activeTab === 'refining' && (
//                         loadingRefining ? <OrdersSkeleton /> :
//                             refiningOrders.length === 0 ? <EmptyState type="refining" /> :
//                                 <div className="grid grid-cols-1 gap-4">
//                                     {refiningOrders.map(order => (
//                                         <OrderCard key={order.id} data={order} type="refining" />
//                                     ))}
//                                 </div>
//                     )}
//                 </div>
//             </div>
//         </AccountLayout>
//     );
// }

// // Polished Sub-components
// const OrdersSkeleton = () => (
//     <div className="space-y-4">
//         {[1, 2, 3].map(i => (
//             <div key={i} className="h-32 bg-white rounded-2xl border border-gray-100 shadow-sm animate-pulse flex p-6 gap-6">
//                 <div className="w-16 h-16 bg-gray-100 rounded-xl" />
//                 <div className="flex-1 space-y-3">
//                     <div className="h-4 bg-gray-100 rounded w-1/4" />
//                     <div className="h-4 bg-gray-100 rounded w-1/2" />
//                 </div>
//             </div>
//         ))}
//     </div>
// );

// const EmptyState = ({ type }: { type: 'buy' | 'sell' | 'refining' }) => {
//     const config = {
//         buy: { icon: ShoppingCart, title: 'No Buy Orders', desc: 'Start building your portfolio today.', action: 'Browse Products', href: '/products', color: 'text-emerald-600', bg: 'bg-emerald-50' },
//         sell: { icon: Package, title: 'No Sell Orders', desc: 'Turn your metals into cash instantly.', action: 'Start Selling', href: '/sell', color: 'text-purple-600', bg: 'bg-purple-50' },
//         refining: { icon: FileText, title: 'No Refining Quotes', desc: 'Get professional refining services.', action: 'Get Quote', href: '/services/refining/quote', color: 'text-blue-600', bg: 'bg-blue-50' },
//     }[type];
//     const Icon = config.icon;

//     return (
//         <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-dashed border-emerald-200">
//             <div className={`w-20 h-20 mx-auto mb-6 ${config.bg} rounded-2xl flex items-center justify-center transform rotate-3 transition-transform hover:rotate-6`}>
//                 <Icon className={`w-10 h-10 ${config.color}`} />
//             </div>
//             <h3 className="text-2xl font-bold text-gray-900 mb-2">{config.title}</h3>
//             <p className="text-gray-500 mb-8 max-w-sm mx-auto">{config.desc}</p>
//             <Link href={config.href} className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-semibold transition-all hover:shadow-lg hover:-translate-y-0.5">
//                 {config.action}
//             </Link>
//         </div>
//     );
// };

// const OrderCard = ({ data, type }: { data: any, type: 'buy' | 'sell' | 'refining' }) => {
//     // Shared Status Logic
//     const getStatusColor = (status: string) => {
//         const s = status.toUpperCase();
//         if (['COMPLETED', 'DELIVERED', 'PAID', 'CONFIRMED'].includes(s)) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
//         if (['PENDING', 'QUOTED'].includes(s)) return 'bg-amber-100 text-amber-800 border-amber-200';
//         if (['CANCELLED', 'REJECTED'].includes(s)) return 'bg-red-100 text-red-800 border-red-200';
//         return 'bg-blue-100 text-blue-800 border-blue-200'; // Processing/Default
//     };

//     const amount = type === 'buy' ? data.totalAmount : (type === 'sell' ? data.finalPrice : data.finalNetValue);
//     const date = new Date(data.createdAt).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' });

//     return (
//         <div className="group bg-white rounded-2xl shadow-sm border border-emerald-100/50 p-6 hover:shadow-xl hover:border-emerald-200 transition-all duration-300 relative overflow-hidden">
//             {/* Hover Gradient Overlay */}
//             <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/0 via-emerald-50/0 to-emerald-50/30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

//             <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
//                 <div className="flex items-start gap-4">
//                     <div className={`p-4 rounded-xl ${type === 'buy' ? 'bg-emerald-50 text-emerald-600' :
//                             type === 'sell' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'
//                         }`}>
//                         {type === 'buy' ? <ShoppingCart className="w-6 h-6" /> :
//                             type === 'sell' ? <Package className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
//                     </div>
//                     <div>
//                         <div className="flex items-center gap-3 mb-1">
//                             <h3 className="font-bold text-gray-900 text-lg">#{data.orderNumber}</h3>
//                             <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${getStatusColor(data.status)}`}>
//                                 {data.status.replace(/_/g, ' ')}
//                             </span>
//                         </div>
//                         <div className="flex items-center gap-4 text-sm text-gray-500">
//                             <span className="flex items-center gap-1.5">
//                                 <Calendar className="w-4 h-4 text-gray-400" /> {date}
//                             </span>
//                             {type === 'refining' && (
//                                 <span className="flex items-center gap-1.5 text-gray-400">
//                                     • {data.metalType} ({data.estimatedWeight}{data.weightUnit})
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 pl-[72px] md:pl-0">
//                     <div className="text-right">
//                         <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-0.5">
//                             {type === 'buy' ? 'Total Amount' : 'Value'}
//                         </p>
//                         <p className="text-xl font-bold text-gray-900">
//                             {amount !== null ? new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount) :
//                                 <span className="text-gray-400 italic text-base">Pending</span>}
//                         </p>
//                     </div>
//                     <Link
//                         href={`/account/${type === 'buy' ? 'orders' : type === 'sell' ? 'sell-orders' : 'refining-orders'}/${data.id}`}
//                         className="p-2.5 rounded-lg border border-gray-200 text-gray-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors"
//                     >
//                         <Eye className="w-5 h-5" />
//                     </Link>
//                 </div>
//             </div>
//         </div>
//     );
// }

