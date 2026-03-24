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
    ShoppingCart,
    Calendar,
    Package,
    MapPin,
    CreditCard,
    ArrowLeft,
    Download,
    Printer
} from 'lucide-react';

interface OrderDetail {
    id: string;
    orderNumber: string;
    status: string;
    subtotalAmount: number;
    taxAmount: number;
    shippingAmount: number;
    totalAmount: number;
    createdAt: string;
    orderItems: Array<{
        id: string;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
        product: {
            name: string;
            sku: string;
            images: string[];
        };
    }>;
    shippingAddress: {
        addressLine1: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
}

export default function OrderDetailsPage() {
    const { isChecking } = useAuthGuard([UserRole.CUSTOMER]);
    const params = useParams();
    const router = useRouter();
    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [downloadingInvoice, setDownloadingInvoice] = useState(false);

    const handleDownloadInvoice = async () => {
        if (!order) return;
        try {
            setDownloadingInvoice(true);
            const response = await apiClient.get(`/orders/${order.id}/invoice`, { responseType: 'blob' });
            // apiClient.get returns response.data directly; with responseType:'blob' that IS the Blob
            const url = window.URL.createObjectURL(new Blob([response as any], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Invoice-${order.orderNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
            toast.success('Invoice downloaded');
        } catch {
            toast.error('Failed to download invoice');
        } finally {
            setDownloadingInvoice(false);
        }
    };

    useEffect(() => {
        if (params?.id && !isChecking) {
            fetchOrderDetails(params.id as string);
        }
    }, [params?.id, isChecking]);

    const fetchOrderDetails = async (id: string) => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/orders/${id}`);
            setOrder(response.data);
        } catch (error: any) {
            const status = error.response?.status;
            if (status === 403 || status === 401) {
                toast.error("You don't have permission to view this order");
                router.push('/account/orders'); // Redirect to safe list
            } else if (status === 404) {
                toast.error("Order not found");
                router.push('/account/orders');
            } else {
                toast.error('Failed to load order details');
            }
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-GB', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
        }).format(amount);
    };

    if (loading || isChecking) {
        return (
            <AccountLayout>
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-emerald-200 rounded w-1/4"></div>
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
                    href="/account/orders"
                    className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-medium mb-4 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Orders
                </Link>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold text-emerald-900 flex items-center gap-3">
                            <ShoppingCart className="w-8 h-8 text-green-600" />
                            Order #{order.orderNumber}
                        </h1>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' :
                                order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                                    order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                                        'bg-amber-100 text-amber-700'
                            }`}>
                            {order.status}
                        </span>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handleDownloadInvoice}
                            disabled={downloadingInvoice}
                            className="px-4 py-2 border border-emerald-200 rounded-lg text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 transition-colors disabled:opacity-50"
                        >
                            <Download className="w-4 h-4" />
                            {downloadingInvoice ? 'Downloading...' : 'Invoice'}
                        </button>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-4 text-emerald-700">
                    <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Placed on {formatDate(order.createdAt)}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Order Items */}
                    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 overflow-hidden">
                        <div className="p-6 border-b border-emerald-100 bg-emerald-50/50">
                            <h2 className="text-lg font-bold text-emerald-900 flex items-center gap-2">
                                <Package className="w-5 h-5 text-emerald-600" />
                                Order Items
                            </h2>
                        </div>
                        <div className="divide-y divide-emerald-50">
                            {order.orderItems.map((item) => (
                                <div key={item.id} className="p-6 flex items-center gap-4">
                                    <div className="w-16 h-16 bg-emerald-50 rounded-lg flex items-center justify-center">
                                        {/* Placeholder since we don't have reliable images yet */}
                                        <Package className="w-8 h-8 text-emerald-300" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-emerald-900">{item.product.name}</h3>
                                        <p className="text-sm text-emerald-600">Qty: {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-emerald-900">{formatCurrency(item.totalPrice)}</p>
                                        <p className="text-xs text-emerald-500">{formatCurrency(item.unitPrice)} / unit</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Delivery Info */}
                    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                        <h2 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-emerald-600" />
                            Delivery Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="text-sm font-semibold text-emerald-700 mb-2">Shipping Address</h4>
                                {order.shippingAddress ? (
                                    <address className="not-italic text-emerald-900">
                                        {order.shippingAddress.addressLine1}<br />
                                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
                                        {order.shippingAddress.country}
                                    </address>
                                ) : (
                                    <p className="text-emerald-500 italic">No shipping address provided</p>
                                )}
                            </div>
                            {/* Add Billing address if available in data */}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Order Summary */}
                    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                        <h2 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-emerald-600" />
                            Payment Summary
                        </h2>
                        <div className="space-y-3">
                            <div className="flex justify-between text-emerald-700">
                                <span>Subtotal</span>
                                <span>{formatCurrency(order.subtotalAmount)}</span>
                            </div>
                            <div className="flex justify-between text-emerald-700">
                                <span>Tax</span>
                                <span>{formatCurrency(order.taxAmount)}</span>
                            </div>
                            <div className="flex justify-between text-emerald-700">
                                <span>Shipping</span>
                                <span>{formatCurrency(order.shippingAmount)}</span>
                            </div>
                            <div className="pt-3 border-t border-emerald-100 flex justify-between font-bold text-lg text-emerald-900">
                                <span>Total</span>
                                <span>{formatCurrency(order.totalAmount)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AccountLayout>
    );
}
