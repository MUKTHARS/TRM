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
    Truck,
    CreditCard,
    Banknote,
    Building,
    Scale,
    FileText,
    Shield,
    Mail,
    Info,
    Loader2,
    PoundSterling
} from 'lucide-react';

interface SellOrderItem {
    id: string;
    description: string;
    weight: number;
    estimatedPurity: string | null;
    actualPurity: string | null;
    notes: string | null;
    estimatedValue?: number;
}

interface SellOrderDetail {
    id: string;
    orderNumber: string;
    status: string;
    metalType: string;
    totalWeight: number;
    weightUnit: string;
    quotedPrice: number;
    finalPrice: number | null;
    priceDifference: number | null;
    createdAt: string;
    notes?: string;
    
    // Shipping details
    shippingMethod?: string | null;
    courierKitRequested?: boolean | null;
    collectionTime?: string | null;
    
    // Payment details
    paymentMethod?: string | null;
    paymentStatus?: string | null;
    paymentAmount?: number | null;
    
    // Bank transfer details
    accountHolderName?: string | null;
    bankName?: string | null;
    sortCode?: string | null;
    paymentReference?: string | null;
    paymentDetailsEncrypted?: boolean | null;
    
    items?: SellOrderItem[];
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
    PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
    PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
    REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
    SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Truck },
    ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Activity },
    RECEIVED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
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
            console.log('Fetching order details for ID:', id);
            
            const response = await apiClient.get(`/sell-orders/${id}`);
            console.log('Full API response:', response);
            console.log('Response data:', response.data);
            console.log('Response data.data:', response.data?.data);
            console.log('Response data.order:', response.data?.order);
            
            // Extract order data from different possible response structures
            let orderData = null;
            
            if (response.data?.order) {
                orderData = response.data.order;
            } else if (response.data?.data?.order) {
                orderData = response.data.data.order;
            } else if (response.data?.data) {
                orderData = response.data.data;
            } else if (response.data) {
                orderData = response.data;
            }
            
            console.log('Extracted order data:', orderData);
            
            if (!orderData) {
                toast.error('No order data found in response');
                router.push('/account/dashboard');
                return;
            }
            
            // Parse items and extract estimated values from notes
            const items = orderData.items?.map((item: any, index: number) => {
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
                    id: item.id || `item-${index}`,
                    description: item.description || `Item ${index + 1}`,
                    weight: parseFloat(item.weight) || 0,
                    estimatedPurity: item.estimatedPurity || item.purity || null,
                    actualPurity: item.actualPurity || null,
                    notes: item.notes || null,
                    estimatedValue: estimatedValue
                };
            }) || [];
            
            // Calculate total estimated value from items
            const totalEstimatedValue = items.reduce((sum: number, item: any) => {
                return sum + (item.estimatedValue || 0);
            }, 0);
            
            const transformedOrder: SellOrderDetail = {
                id: orderData.id || id,
                orderNumber: orderData.orderNumber || `SO-${id.slice(0, 8)}`,
                status: orderData.status || 'PENDING',
                metalType: orderData.metalType || 'GOLD',
                totalWeight: parseFloat(orderData.totalWeight) || 0,
                weightUnit: orderData.weightUnit || 'g',
                quotedPrice: totalEstimatedValue || parseFloat(orderData.quotedPrice) || 0,
                finalPrice: orderData.finalPrice ? parseFloat(orderData.finalPrice) : null,
                priceDifference: orderData.priceDifference ? parseFloat(orderData.priceDifference) : null,
                createdAt: orderData.createdAt || new Date().toISOString(),
                notes: orderData.notes || '',
                
                // Shipping details
                shippingMethod: orderData.shippingMethod || null,
                courierKitRequested: orderData.courierKitRequested || false,
                collectionTime: orderData.collectionTime || null,
                
                // Payment details
                paymentMethod: orderData.paymentMethod || null,
                paymentStatus: orderData.paymentStatus || 'PENDING',
                paymentAmount: orderData.paymentAmount ? parseFloat(orderData.paymentAmount) : null,
                
                // Bank transfer details
                accountHolderName: orderData.accountHolderName || null,
                bankName: orderData.bankName || null,
                sortCode: orderData.sortCode || null,
                paymentReference: orderData.paymentReference || null,
                paymentDetailsEncrypted: orderData.paymentDetailsEncrypted || false,
                
                // Items with estimated values
                items: items
            };
            
            console.log('Transformed order:', transformedOrder);
            console.log('Total estimated value from items:', totalEstimatedValue);
            setOrder(transformedOrder);
            
        } catch (error: any) {
            console.error('Error fetching order details:', error);
            const status = error.response?.status;
            if (status === 403 || status === 401) {
                toast.error("You don't have permission to view this order");
                router.push('/account/dashboard');
            } else if (status === 404) {
                toast.error("Order not found");
                router.push('/account/dashboard');
            } else {
                toast.error(error.response?.data?.message || 'Failed to load order details');
            }
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string = 'PENDING') => {
        const config = STATUS_COLORS[status] || STATUS_COLORS.PENDING;
        const Icon = config?.icon || Clock;
         return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config?.bg || 'bg-amber-100'} ${config?.text || 'text-amber-800'}`}>
            <Icon className="w-3.5 h-3.5" />
            {status.replace('_', ' ')}
        </span>
    );
    };

    const formatDate = (date: string) => {
        try {
            const dateObj = new Date(date);
            if (isNaN(dateObj.getTime())) {
                return 'Date not available';
            }
            return dateObj.toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch (error) {
            return 'Invalid date format';
        }
    };

    const formatCurrency = (amount: number | null | undefined) => {
        if (!amount && amount !== 0) return '£0.00';
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    // Format currency without symbol for display with custom symbol
    const formatCurrencyValue = (amount: number | null | undefined) => {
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

    const getShippingMethodInfo = (method: string | null | undefined) => {
        if (!method) return { name: 'Not specified', icon: Info, description: 'Shipping method not specified' };
        
        const methodUpper = method.toUpperCase();
        const shippingMethods: Record<string, { name: string; icon: any; description: string }> = {
            ROYAL_MAIL_SPECIAL: { 
                name: 'Royal Mail Special Delivery', 
                icon: Shield, 
                description: 'Tracked & Insured - Guaranteed next day delivery with £2,500 insurance' 
            },
            SECURE_POSTAL: { 
                name: 'Secure Postal Service', 
                icon: Mail, 
                description: 'Tracked delivery with basic insurance coverage' 
            },
            IN_PERSON: { 
                name: 'In-Person Drop Off', 
                icon: Building, 
                description: 'Visit our London office for immediate valuation' 
            },
            SECURE_COLLECTION: { 
                name: 'Secure Collection', 
                icon: Truck, 
                description: 'We collect from your location' 
            },
            ROYAL_MAIL_SPECIAL_DELIVERY: { 
                name: 'Royal Mail Special Delivery', 
                icon: Shield, 
                description: 'Tracked & Insured delivery' 
            },
        };
        
        return shippingMethods[methodUpper] || { 
            name: method, 
            icon: Truck, 
            description: method 
        };
    };

    const getPaymentMethodInfo = (method: string | null | undefined) => {
        if (!method) return { name: 'Not specified', icon: Info, description: 'Payment method not specified' };
        
        const methodUpper = method.toUpperCase();
        const paymentMethods: Record<string, { name: string; icon: any; description: string }> = {
            BANK_TRANSFER: { 
                name: 'Bank Transfer', 
                icon: Banknote, 
                description: 'Direct bank transfer to your account' 
            },
            CASH: { 
                name: 'Cash', 
                icon: Banknote, 
                description: 'Cash payment in person' 
            },
            CREDIT_CARD: { 
                name: 'Credit Card', 
                icon: CreditCard, 
                description: 'Credit card payment' 
            },
            PAYPAL: { 
                name: 'PayPal', 
                icon: CreditCard, 
                description: 'PayPal online payment' 
            },
            BANK: { 
                name: 'Bank Transfer', 
                icon: Banknote, 
                description: 'Bank transfer payment' 
            },
        };
        
        return paymentMethods[methodUpper] || { 
            name: method, 
            icon: Banknote, 
            description: method 
        };
    };

    const getPaymentStatusBadge = (status: string | null | undefined) => {
        if (!status) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                Unknown
            </span>;
        }
        
        const statusUpper = status.toUpperCase();
        if (statusUpper === 'COMPLETED' || statusUpper === 'PAID') {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <CheckCircle className="w-3 h-3 mr-1" /> Paid
            </span>;
        } else if (statusUpper === 'PENDING') {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                <Clock className="w-3 h-3 mr-1" /> Pending
            </span>;
        } else if (statusUpper === 'FAILED') {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                <AlertCircle className="w-3 h-3 mr-1" /> Failed
            </span>;
        }
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
        </span>;
    };

    // Calculate total estimated value from all items
    const calculateTotalEstimatedValue = () => {
        if (!order?.items || order.items.length === 0) return 0;
        
        return order.items.reduce((total, item) => {
            return total + (item.estimatedValue || 0);
        }, 0);
    };

    if (loading) {
        return (
            <AccountLayout>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                    <span className="ml-2 text-emerald-700">Loading order details...</span>
                </div>
            </AccountLayout>
        );
    }

    if (isChecking) {
        return (
            <AccountLayout>
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-emerald-200 rounded w-1/4"></div>
                    <div className="h-64 bg-white rounded-2xl shadow-lg"></div>
                </div>
            </AccountLayout>
        );
    }

    if (!order) {
        return (
            <AccountLayout>
                <div className="text-center py-16">
                    <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-emerald-900 mb-2">Order Not Found</h2>
                    <p className="text-emerald-700 mb-6">The order you're looking for could not be found.</p>
                    <Link
                        href="/account/dashboard"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                </div>
            </AccountLayout>
        );
    }

    const shippingMethod = getShippingMethodInfo(order.shippingMethod);
    const ShippingIcon = shippingMethod.icon;
    
    const paymentMethod = getPaymentMethodInfo(order.paymentMethod);
    const PaymentIcon = paymentMethod.icon;
    
    const totalEstimatedValue = calculateTotalEstimatedValue();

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
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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

            <div className="space-y-6">
                {/* Order Summary Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                    <h3 className="text-lg font-bold text-emerald-900 mb-4">Order Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Weight & Metal Type */}
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-emerald-700 mb-1">Metal Type</p>
                                <p className="text-xl font-bold text-emerald-900 capitalize">
                                    {order.metalType?.toLowerCase() || 'Not specified'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-emerald-700 mb-1">Total Weight</p>
                                <p className="text-xl font-bold text-emerald-900 flex items-center gap-2">
                                    <Scale className="w-5 h-5" />
                                    {formatWeight(order.totalWeight, order.weightUnit)}
                                </p>
                            </div>
                        </div>

                        {/* Price Information */}
                        <div className="space-y-4">
                            {order.finalPrice ? (
                                <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                                    <p className="text-sm text-green-700 mb-1">Final Agreed Price</p>
                                    <div className="flex items-center">
                                        <PoundSterling className="w-6 h-6 mr-1 text-green-800" />
                                        <p className="text-3xl font-bold text-green-800">
                                            {formatCurrencyValue(order.finalPrice)}
                                        </p>
                                    </div>
                                    {order.priceDifference !== null && order.priceDifference !== undefined && (
                                        <p className="text-sm mt-1">
                                            {order.priceDifference > 0 ? (
                                                <span className="text-green-600 flex items-center">
                                                    <PoundSterling className="w-3 h-3 mr-0.5" />
                                                    +{formatCurrencyValue(order.priceDifference)} from estimate
                                                </span>
                                            ) : order.priceDifference < 0 ? (
                                                <span className="text-red-600 flex items-center">
                                                    <PoundSterling className="w-3 h-3 mr-0.5" />
                                                    {formatCurrencyValue(order.priceDifference)} from estimate
                                                </span>
                                            ) : (
                                                <span className="text-gray-600">Same as estimate</span>
                                            )}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                                    <p className="text-sm text-amber-700 mb-1">Total Estimated Value</p>
                                    <div className="flex items-center">
                                        <PoundSterling className="w-6 h-6 mr-1 text-amber-800" />
                                        <p className="text-3xl font-bold text-amber-800">
                                            {formatCurrencyValue(totalEstimatedValue)}
                                        </p>
                                    </div>
                                    <p className="text-xs text-amber-600 mt-1">
                                        Based on {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Payment Status */}
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-emerald-700 mb-1">Payment Status</p>
                                {getPaymentStatusBadge(order.paymentStatus)}
                            </div>
                            {order.paymentAmount && (
                                <div>
                                    <p className="text-sm text-emerald-700 mb-1">Payment Amount</p>
                                    <div className="flex items-center">
                                        <PoundSterling className="w-5 h-5 mr-1 text-emerald-800" />
                                        <p className="text-xl font-bold text-emerald-900">
                                            {formatCurrencyValue(order.paymentAmount)}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Shipping & Payment Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Shipping Details */}
                    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                        <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <ShippingIcon className="w-5 h-5 text-blue-600" />
                            Shipping Details
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-emerald-700 mb-1">Shipping Method</p>
                                <p className="font-medium text-emerald-900">{shippingMethod.name}</p>
                                <p className="text-sm text-emerald-600 mt-1">{shippingMethod.description}</p>
                            </div>
                            
                            {order.courierKitRequested && (
                                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                    <p className="text-sm font-medium text-blue-800 flex items-center gap-2">
                                        <Package className="w-4 h-4" />
                                        Courier Kit Requested
                                    </p>
                                    <p className="text-xs text-blue-600 mt-1">We will send you a prepaid shipping kit</p>
                                </div>
                            )}
                            
                            {order.collectionTime && (
                                <div>
                                    <p className="text-sm text-emerald-700 mb-1">Collection Time</p>
                                    <p className="font-medium text-emerald-900">{order.collectionTime}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Payment Details */}
                    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                        <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <PaymentIcon className="w-5 h-5 text-purple-600" />
                            Payment Details
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-emerald-700 mb-1">Payment Method</p>
                                <p className="font-medium text-emerald-900">{paymentMethod.name}</p>
                                <p className="text-sm text-emerald-600 mt-1">{paymentMethod.description}</p>
                            </div>
                            
                            {/* Bank Transfer Details */}
                            {(order.paymentMethod?.toUpperCase() === 'BANK_TRANSFER' || 
                              order.paymentMethod?.toUpperCase() === 'BANK') && 
                              order.accountHolderName && (
                                <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100 space-y-2">
                                    <p className="text-sm font-medium text-emerald-800">Bank Transfer Information</p>
                                    <div className="text-sm space-y-1">
                                        <p><span className="text-emerald-700">Account Holder:</span> {order.accountHolderName}</p>
                                        {order.bankName && <p><span className="text-emerald-700">Bank:</span> {order.bankName}</p>}
                                        {order.sortCode && <p><span className="text-emerald-700">Sort Code:</span> {order.sortCode}</p>}
                                        {order.paymentReference && <p><span className="text-emerald-700">Reference:</span> {order.paymentReference}</p>}
                                    </div>
                                    {order.paymentDetailsEncrypted && (
                                        <p className="text-xs text-emerald-500 mt-2">
                                            <Shield className="w-3 h-3 inline mr-1" />
                                            Bank details are securely encrypted
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Items Details */}
                <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                    <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                        <Package className="w-5 h-5 text-amber-600" />
                        Items ({order.items?.length || 0})
                    </h3>
                    
                    {order.items && order.items.length > 0 ? (
                        <div className="space-y-4">
                            {order.items.map((item, index) => (
                                <div key={item.id || index} className="border border-emerald-100 rounded-lg p-4 hover:bg-emerald-50 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-2">
                                                <p className="font-medium text-emerald-900">Item {index + 1}</p>
                                                <div className="flex items-center gap-4">
                                                    <p className="text-sm font-medium text-emerald-700">
                                                        {formatWeight(item.weight, order.weightUnit)}
                                                    </p>
                                                    {item.estimatedValue !== undefined && item.estimatedValue > 0 && (
                                                        <p className="text-sm font-bold text-amber-700 flex items-center">
                                                            <PoundSterling className="w-3 h-3 mr-0.5" />
                                                            {formatCurrencyValue(item.estimatedValue)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-sm text-emerald-900 mb-2">{item.description}</p>
                                            <div className="flex flex-wrap gap-4 text-sm">
                                                {item.estimatedPurity && (
                                                    <p className="text-emerald-700">
                                                        <span className="font-medium">Purity:</span> {item.estimatedPurity}
                                                    </p>
                                                )}
                                                {item.actualPurity && (
                                                    <p className="text-green-700">
                                                        <span className="font-medium">Actual Purity:</span> {item.actualPurity}
                                                    </p>
                                                )}
                                            </div>
                                            {item.notes && (
                                                <p className="text-sm text-emerald-600 mt-2">{item.notes}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 border-2 border-dashed border-emerald-200 rounded-lg">
                            <Package className="w-12 h-12 text-emerald-300 mx-auto mb-3" />
                            <p className="text-emerald-700">No items listed</p>
                        </div>
                    )}
                    
                    {/* Total Estimated Value Summary */}
                    {order.items && order.items.length > 0 && totalEstimatedValue > 0 && (
                        <div className="mt-6 pt-6 border-t border-emerald-200">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-sm font-medium text-emerald-700">Total Estimated Value:</p>
                                    <p className="text-xs text-emerald-600">
                                        Sum of all item estimated values
                                    </p>
                                </div>
                                <div className="flex items-center">
                                    <PoundSterling className="w-5 h-5 mr-2 text-amber-700" />
                                    <p className="text-xl font-bold text-amber-800">
                                        {formatCurrencyValue(totalEstimatedValue)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Notes Section */}
                {order.notes && (
                    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                        <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-emerald-600" />
                            Additional Notes
                        </h3>
                        <div className="bg-emerald-50 p-4 rounded-lg">
                            <p className="text-emerald-700 whitespace-pre-line">{order.notes}</p>
                        </div>
                    </div>
                )}
            </div>
        </AccountLayout>
    );
}
// 'use client';

// import { useEffect, useState } from 'react';
// import { useParams, useRouter } from 'next/navigation';
// import { useAuthGuard } from '@/lib/useAuthGuard';
// import { UserRole } from '@/types';
// import { apiClient } from '@/lib/api';
// import { toast } from 'react-hot-toast';
// import Link from 'next/link';
// import AccountLayout from '@/components/layout/AccountLayout';
// import {
//     Package,
//     Calendar,
//     ArrowLeft,
//     CheckCircle,
//     Clock,
//     AlertCircle,
//     Activity,
//     DollarSign
// } from 'lucide-react';

// interface SellOrderDetail {
//     id: string;
//     orderNumber: string;
//     status: string;
//     finalPrice: number | null;
//     createdAt: string;
//     notes?: string;
//     items?: Array<{
//         id: string;
//         description: string;
//         weight: number;
//         estimatedValue: number;
//     }>;
// }

// const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
//     PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
//     PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
//     COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//     REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
// };

// export default function SellOrderDetailsPage() {
//     const { isChecking } = useAuthGuard([UserRole.CUSTOMER]);
//     const params = useParams();
//     const router = useRouter();
//     const [order, setOrder] = useState<SellOrderDetail | null>(null);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         if (params?.id && !isChecking) {
//             fetchOrderDetails(params.id as string);
//         }
//     }, [params?.id, isChecking]);

//     const fetchOrderDetails = async (id: string) => {
//         try {
//             setLoading(true);
//             const response = await apiClient.get(`/sell-orders/${id}`);
//             const orderData = response.data?.data?.order || response.data;
//             setOrder(orderData);
//         } catch (error: any) {
//             const status = error.response?.status;
//             if (status === 403 || status === 401) {
//                 toast.error("You don't have permission to view this order");
//                 router.push('/account/dashboard');
//             } else if (status === 404) {
//                 toast.error("Order not found");
//                 router.push('/account/dashboard');
//             } else {
//                 toast.error('Failed to load order details');
//             }
//         } finally {
//             setLoading(false);
//         }
//     };

//     const getStatusBadge = (status: string) => {
//         const config = (STATUS_COLORS[status] || STATUS_COLORS.PENDING)!;
//         const Icon = config.icon;
//         return (
//             <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
//                 <Icon className="w-3.5 h-3.5" />
//                 {status.replace('_', ' ')}
//             </span>
//         );
//     };

//     const formatDate = (date: string) => {
//         return new Date(date).toLocaleDateString('en-US', {
//             year: 'numeric',
//             month: 'long',
//             day: 'numeric',
//             hour: '2-digit',
//             minute: '2-digit',
//         });
//     };

//     const formatCurrency = (amount: number) => {
//         return new Intl.NumberFormat('en-US', {
//             style: 'currency',
//             currency: 'USD',
//         }).format(amount);
//     };

//     if (loading || isChecking) {
//         return (
//             <AccountLayout>
//                 <div className="animate-pulse space-y-6">
//                     <div className="h-8 bg-purple-200 rounded w-1/4"></div>
//                     <div className="h-64 bg-white rounded-2xl shadow-lg"></div>
//                 </div>
//             </AccountLayout>
//         );
//     }

//     if (!order) return null;

//     return (
//         <AccountLayout>
//             <div className="mb-6">
//                 <Link
//                     href="/account/dashboard"
//                     className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-medium mb-4 transition-colors"
//                 >
//                     <ArrowLeft className="w-4 h-4 mr-2" />
//                     Back to Dashboard
//                 </Link>
//                 <div className="flex items-center justify-between">
//                     <h1 className="text-3xl font-bold text-emerald-900 flex items-center gap-3">
//                         <Package className="w-8 h-8 text-purple-600" />
//                         Sell Order #{order.orderNumber}
//                     </h1>
//                    <div>
//   {getStatusBadge(order?.status || 'PENDING')}
// </div>
//                 </div>
//                 <p className="text-emerald-700 mt-2 flex items-center gap-2">
//                     <Calendar className="w-4 h-4" />
//                     Submitted on {formatDate(order.createdAt)}
//                 </p>
//             </div>

//             <div className="bg-white rounded-2xl shadow-lg border border-purple-100 p-8">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                     <div>
//                         <h3 className="text-lg font-bold text-emerald-900 mb-4">Order Summary</h3>
//                         <div className="space-y-4">
//                             {order.finalPrice ? (
//                                 <div className="bg-green-50 p-4 rounded-xl border border-green-100">
//                                     <p className="text-sm text-green-700 mb-1">Final Agreed Price</p>
//                                     <p className="text-3xl font-bold text-green-800">{formatCurrency(order.finalPrice)}</p>
//                                 </div>
//                             ) : (
//                                 <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
//                                     <p className="text-sm text-amber-700 mb-1">Estimated Value</p>
//                                     <p className="text-xl font-bold text-amber-800">Pending Evaluation</p>
//                                 </div>
//                             )}

//                             {order.notes && (
//                                 <div className="mt-4">
//                                     <h4 className="font-semibold text-emerald-800 text-sm mb-1">Notes</h4>
//                                     <p className="text-emerald-600 text-sm">{order.notes}</p>
//                                 </div>
//                             )}
//                         </div>
//                     </div>

//                     <div>
//                         {/*  Placeholder for items if we had array structure */}
//                         <div className="flex items-center justify-center h-full bg-slate-50 rounded-xl border-dashed border-2 border-slate-200 p-8 text-center text-slate-500">
//                             <p>Item details view</p>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </AccountLayout>
//     );
// }
