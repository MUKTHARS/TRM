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
    PoundSterling,
} from 'lucide-react';

interface SellOrder {
    id: string;
    orderNumber: string;
    status: string;
    finalPrice: number | null;
    quotedPrice?: number | null;
    createdAt: string;
    items?: Array<{
        id: string;
        description: string;
        estimatedValue?: number;
        weight: number;
        notes?: string;
    }>;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    SHIPPED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Package },
    RECEIVED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: CheckCircle },
    ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Clock },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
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

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/sell-orders');
            console.log('Sell orders response:', response.data);
            
            // Handle different response structures
            let ordersList: any[] = [];
            
            if (Array.isArray(response.data)) {
                ordersList = response.data;
            } else if (response.data?.data) {
                ordersList = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
            } else if (response.data?.orders) {
                ordersList = response.data.orders;
            } else if (response.data?.data?.orders) {
                ordersList = response.data.data.orders;
            } else {
                ordersList = [];
            }
            
            console.log('Processed sell orders:', ordersList);
            
            // Transform orders with proper estimated values - USING SAME LOGIC AS DETAILS PAGE
            const transformedOrders: SellOrder[] = ordersList.map((order: any) => {
                // Calculate total estimated value from items - SAME AS DETAILS PAGE
                let totalEstimatedValue = 0;
                
              if (order.items && Array.isArray(order.items)) {
    totalEstimatedValue = order.items.reduce((sum: number, item: any) => {
        // SAME EXTRACTION LOGIC AS DETAILS PAGE
        let estimatedValue = 0;
        
        // First try to get estimatedValue from property (like details page does)
        if (item.estimatedValue) {
            estimatedValue = parseFloat(item.estimatedValue);
        } 
        // Then try to extract from notes (like details page does)
        else if (item.notes) {
            // Use the function directly, not via 'this'
            estimatedValue = extractEstimatedValueFromNotes(item.notes);
        }
        
        return sum + estimatedValue;
    }, 0);
}
                
                return {
                    id: order.id,
                    orderNumber: order.orderNumber,
                    status: order.status || 'PENDING',
                    finalPrice: order.finalPrice ? parseFloat(order.finalPrice) : null,
                    quotedPrice: order.quotedPrice ? parseFloat(order.quotedPrice) : null, // Keep quotedPrice but we won't use it
                    createdAt: order.createdAt,
                    items: (order.items || []).map((item: any) => ({
                        id: item.id,
                        description: item.description,
                        weight: parseFloat(item.weight) || 0,
                        notes: item.notes || null,
                        estimatedValue: item.estimatedValue ? parseFloat(item.estimatedValue) : 
                                      (item.notes ? extractEstimatedValueFromNotes(item.notes) : 0)
                    }))
                };
            });
            
            setOrders(transformedOrders);
        } catch (error: any) {
            console.error('Error fetching sell orders:', error);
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
        return new Date(date).toLocaleDateString('en-GB', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatCurrency = (amount: number | null) => {
        if (!amount && amount !== 0) return '£0.00';
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    // Helper to calculate display value for an order - USING SAME LOGIC AS DETAILS PAGE
    const getDisplayValue = (order: SellOrder) => {
        if (order.finalPrice !== null && order.finalPrice !== undefined) {
            return {
                value: order.finalPrice,
                formatted: formatCurrency(order.finalPrice),
                isFinal: true,
                label: 'Final Price'
            };
        } else {
            // Calculate estimated value from items - SAME AS DETAILS PAGE
            let totalEstimated = 0;
            if (order.items && Array.isArray(order.items)) {
                totalEstimated = order.items.reduce((sum, item) => {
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
                value: totalEstimated,
                formatted: totalEstimated > 0 ? formatCurrency(totalEstimated) : 'Pending evaluation',
                isFinal: false,
                label: 'Estimated Value'
            };
        }
    };

    // Helper to calculate total estimated value from items - SAME AS DETAILS PAGE
    const calculateEstimatedValue = (order: SellOrder) => {
        // Don't use quotedPrice since it's wrong
        
        // Calculate from items - SAME LOGIC AS DETAILS PAGE
        let totalEstimated = 0;
        if (order.items && Array.isArray(order.items)) {
            totalEstimated = order.items.reduce((sum, item) => {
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
            value: totalEstimated,
            formatted: totalEstimated > 0 ? formatCurrency(totalEstimated) : 'Pending evaluation',
            hasValue: totalEstimated > 0
        };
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
                        <PoundSterling className="w-4 h-4" />
                        Start Selling
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const displayInfo = getDisplayValue(order);
                        const estimatedInfo = calculateEstimatedValue(order);
                        
                        return (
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
                                        {/* Estimated Value Display - SAME AS DETAILS PAGE */}
                                        {!displayInfo.isFinal && estimatedInfo.hasValue && (
                                            <div className="mb-2">
                                                <p className="text-sm text-amber-700 mb-1">Estimated Value</p>
                                                <div className="flex items-center justify-end gap-1">
                                                    <PoundSterling className="w-4 h-4 text-amber-700" />
                                                    <p className="text-lg font-bold text-amber-800">
                                                        {typeof estimatedInfo.value === 'number' 
                                                            ? estimatedInfo.formatted.replace('£', '')
                                                            : estimatedInfo.formatted}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                        
                                        {/* Final Price Display */}
                                        {displayInfo.isFinal && (
                                            <div className="mb-2">
                                                <p className="text-sm text-emerald-700 mb-1">Final Price</p>
                                                <div className="flex items-center justify-end gap-1">
                                                    <PoundSterling className="w-4 h-4 text-emerald-700" />
                                                    <p className="text-lg font-bold text-emerald-900">
                                                        {typeof displayInfo.value === 'number' 
                                                            ? displayInfo.formatted.replace('£', '')
                                                            : displayInfo.formatted}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                        
                                        {/* Status Badge */}
                                        <div>{getStatusBadge(order.status)}</div>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center">
                                    <div className="text-sm text-emerald-600">
                                        {order.items && order.items.length > 0 && (
                                            <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/account/sell-orders/${order.id}`}
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </AccountLayout>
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
//     Package,
//     Calendar,
//     Eye,
//     Clock,
//     CheckCircle,
//     AlertCircle,
//     PoundSterling,
// } from 'lucide-react';

// interface SellOrder {
//     id: string;
//     orderNumber: string;
//     status: string;
//     finalPrice: number | null;
//     quotedPrice?: number | null;
//     createdAt: string;
//     items?: Array<{
//         id: string;
//         description: string;
//         estimatedValue?: number;
//         weight: number;
//     }>;
// }

// const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
//     PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
//     SHIPPED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Package },
//     RECEIVED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: CheckCircle },
//     ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Clock },
//     COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//     REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
//     PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
// };

// export default function SellOrdersPage() {
//     const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
//     const [orders, setOrders] = useState<SellOrder[]>([]);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         if (user && !isChecking) {
//             fetchOrders();
//         }
//     }, [user, isChecking]);

//     const fetchOrders = async () => {
//         try {
//             setLoading(true);
//             const response = await apiClient.get('/sell-orders');
//             console.log('Sell orders response:', response.data);
            
//             // Handle different response structures
//             let ordersList: any[] = [];
            
//             if (Array.isArray(response.data)) {
//                 ordersList = response.data;
//             } else if (response.data?.data) {
//                 ordersList = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
//             } else if (response.data?.orders) {
//                 ordersList = response.data.orders;
//             } else if (response.data?.data?.orders) {
//                 ordersList = response.data.data.orders;
//             } else {
//                 ordersList = [];
//             }
            
//             console.log('Processed sell orders:', ordersList);
            
//             // Transform orders with proper estimated values
//             const transformedOrders: SellOrder[] = ordersList.map((order: any) => {
//                 // Calculate total estimated value from items if not already present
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
//                     id: order.id,
//                     orderNumber: order.orderNumber,
//                     status: order.status || 'PENDING',
//                     finalPrice: order.finalPrice ? parseFloat(order.finalPrice) : null,
//                     quotedPrice: order.quotedPrice ? parseFloat(order.quotedPrice) : (totalEstimatedValue > 0 ? totalEstimatedValue : null),
//                     createdAt: order.createdAt,
//                     items: order.items || []
//                 };
//             });
            
//             setOrders(transformedOrders);
//         } catch (error: any) {
//             console.error('Error fetching sell orders:', error);
//             toast.error(error.response?.data?.message || 'Failed to load sell orders');
//             setOrders([]); // Set empty array on error
//         } finally {
//             setLoading(false);
//         }
//     };

//     const getStatusBadge = (status: string) => {
//         const config = (STATUS_CONFIG[status] || STATUS_CONFIG.PENDING)!;
//         const Icon = config.icon;
//         return (
//             <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
//                 <Icon className="w-3.5 h-3.5" />
//                 {status.replace('_', ' ')}
//             </span>
//         );
//     };

//     const formatDate = (date: string) => {
//         return new Date(date).toLocaleDateString('en-GB', {
//             year: 'numeric',
//             month: 'short',
//             day: 'numeric',
//         });
//     };

//     const formatCurrency = (amount: number | null) => {
//         if (!amount && amount !== 0) return '£0.00';
//         return new Intl.NumberFormat('en-GB', {
//             style: 'currency',
//             currency: 'GBP',
//             minimumFractionDigits: 2,
//             maximumFractionDigits: 2,
//         }).format(amount);
//     };

//     // Helper to calculate display value for an order
//     const getDisplayValue = (order: SellOrder) => {
//         if (order.finalPrice !== null && order.finalPrice !== undefined) {
//             return {
//                 value: order.finalPrice,
//                 formatted: formatCurrency(order.finalPrice),
//                 isFinal: true,
//                 label: 'Final Price'
//             };
//         } else if (order.quotedPrice !== null && order.quotedPrice !== undefined) {
//             return {
//                 value: order.quotedPrice,
//                 formatted: formatCurrency(order.quotedPrice),
//                 isFinal: false,
//                 label: 'Estimated Value'
//             };
//         } else {
//             // Try to calculate from items
//             let totalEstimated = 0;
//             if (order.items && Array.isArray(order.items)) {
//                 totalEstimated = order.items.reduce((sum, item) => {
//                     return sum + (item.estimatedValue || 0);
//                 }, 0);
//             }
            
//             return {
//                 value: totalEstimated,
//                 formatted: totalEstimated > 0 ? formatCurrency(totalEstimated) : 'Pending evaluation',
//                 isFinal: false,
//                 label: 'Estimated Value'
//             };
//         }
//     };

//     if (loading || isChecking) {
//         return (
//             <AccountLayout>
//                 <div className="animate-pulse space-y-6">
//                     <div className="h-8 bg-emerald-200 rounded w-1/3"></div>
//                     {[1, 2, 3].map((i) => (
//                         <div key={i} className="h-32 bg-white rounded-2xl shadow-lg"></div>
//                     ))}
//                 </div>
//             </AccountLayout>
//         );
//     }

//     return (
//         <AccountLayout>
//             {/* Header */}
//             <div className="mb-8">
//                 <h1 className="text-4xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
//                     <Package className="w-10 h-10 text-purple-600" />
//                     Sell Orders
//                 </h1>
//                 <p className="text-lg text-emerald-700">
//                     Track your precious metals selling orders
//                 </p>
//             </div>

//             {/* Orders List */}
//             {orders.length === 0 ? (
//                 <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-emerald-100">
//                     <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center">
//                         <Package className="w-12 h-12 text-purple-600" />
//                     </div>
//                     <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Sell Orders Yet</h3>
//                     <p className="text-emerald-700 mb-6 max-w-md mx-auto">
//                         Start selling your precious metals to see orders here
//                     </p>
//                     <Link
//                         href="/sell"
//                         className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg transition-all"
//                     >
//                         <PoundSterling className="w-4 h-4" />
//                         Start Selling
//                     </Link>
//                 </div>
//             ) : (
//                 <div className="space-y-4">
//                     {orders.map((order) => {
//                         const displayInfo = getDisplayValue(order);
                        
//                         return (
//                             <div
//                                 key={order.id}
//                                 className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6 hover:shadow-xl transition-shadow"
//                             >
//                                 <div className="flex items-center justify-between mb-4">
//                                     <div className="flex items-center gap-4">
//                                         <div className="p-3 bg-purple-50 rounded-xl">
//                                             <Package className="w-6 h-6 text-purple-600" />
//                                         </div>
//                                         <div>
//                                             <h3 className="text-xl font-bold text-emerald-900">{order.orderNumber}</h3>
//                                             <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
//                                                 <Calendar className="w-4 h-4" />
//                                                 {formatDate(order.createdAt)}
//                                             </p>
//                                         </div>
//                                     </div>
//                                     <div className="text-right">
//                                         {/* <p className="text-sm text-emerald-700 mb-2">{displayInfo.label}</p>
//                                         <div className="flex items-center justify-end gap-1">
//                                             <PoundSterling className="w-5 h-5 text-emerald-800" />
//                                             <p className={`text-2xl font-bold ${displayInfo.isFinal ? 'text-emerald-900' : 'text-amber-800'}`}>
//                                                 {typeof displayInfo.value === 'number' 
//                                                     ? displayInfo.formatted.replace('£', '')
//                                                     : displayInfo.formatted}
//                                             </p>
//                                         </div> */}
//                                         {!displayInfo.isFinal && displayInfo.value > 0 && (
//                                             <p className="text-xs text-amber-600 mt-1 italic">
//                                                 Awaiting final evaluation
//                                             </p>
//                                         )}
//                                         <div className="mt-2">{getStatusBadge(order.status)}</div>
//                                     </div>
//                                 </div>

//                                 <div className="flex justify-between items-center">
//                                     <div className="text-sm text-emerald-600">
//                                         {order.items && order.items.length > 0 && (
//                                             <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
//                                         )}
//                                     </div>
//                                     <div className="flex gap-2">
//                                         <Link
//                                             href={`/account/sell-orders/${order.id}`}
//                                             className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
//                                         >
//                                             <Eye className="w-4 h-4" />
//                                             View Details
//                                         </Link>
//                                     </div>
//                                 </div>
//                             </div>
//                         );
//                     })}
//                 </div>
//             )}
//         </AccountLayout>
//     );
// }