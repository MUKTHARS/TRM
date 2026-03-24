'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import {
    ShoppingCart,
    Calendar,
    ArrowLeft,
    User as UserIcon,
    MapPin,
    CreditCard,
    Package,
    ClipboardList,
    Eye,
    X,
    Printer,
    Download
} from 'lucide-react';
import { Order, User } from '@/types';

interface ExtendedOrder extends Order {
    user?: User;
}

function getStatusColor(status: string) {
    const colors: Record<string, string> = {
        PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
        PROCESSING: 'bg-purple-50 text-purple-700 border-purple-200',
        SHIPPED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        CANCELLED: 'bg-red-50 text-red-700 border-red-200',
        REFUNDED: 'bg-gray-50 text-gray-700 border-gray-200',
    };
    return colors[status] || 'bg-gray-50 text-gray-700 border-gray-200';
}

export default function BuyOrderDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [order, setOrder] = useState<ExtendedOrder | null>(null);
    const [loading, setLoading] = useState(true);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxImage, setLightboxImage] = useState<string | null>(null);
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
        if (params?.id) {
            fetchOrder(params.id as string);
        }
    }, [params?.id]);

    const fetchOrder = async (id: string) => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/orders/${id}`);
            // Handle different potential response structures
            const orderData = response.data?.data?.order || response.data?.data || response.data;
            setOrder(orderData);
        } catch (error: any) {
            toast.error('Failed to load order details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    function openLightbox(imageUrl: string) {
        setLightboxImage(imageUrl);
        setLightboxOpen(true);
    }

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
                </div>
            </DashboardLayout>
        );
    }

    if (!order) {
        return (
            <DashboardLayout>
                <div className="text-center py-12">
                    <h2 className="text-xl font-semibold text-gray-700">Order not found</h2>
                    <Link href="/dashboard/orders" className="text-emerald-600 hover:underline mt-2 inline-block">
                        Back to List
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/dashboard/orders"
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-500" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                                Order #{order.orderNumber}
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(order.status)}`}>
                                    {order.status}
                                </span>
                            </h1>
                            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                Placed on {new Date(order.createdAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 font-medium transition-colors text-sm">
                            <Printer className="w-4 h-4" />
                            Print
                        </button>
                        <button onClick={handleDownloadInvoice} disabled={downloadingInvoice} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 font-medium transition-colors text-sm disabled:opacity-50">
                            <Download className="w-4 h-4" />
                            {downloadingInvoice ? 'Downloading...' : 'Download Invoice'}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Order Items */}
                    <div className="lg:col-span-8 space-y-6">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                                <Package className="w-4 h-4 text-emerald-600" /> Order Items
                            </h3>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-50/80 text-gray-500 border-b border-gray-100">
                                        <tr>
                                            <th className="px-6 py-4 font-medium">Product</th>
                                            <th className="px-6 py-4 font-medium">Price</th>
                                            <th className="px-6 py-4 font-medium">Qty</th>
                                            <th className="px-6 py-4 font-medium text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {order.orderItems?.map((item: any) => (
                                            <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">{item.product?.name || 'Unknown Product'}</div>
                                                    <div className="text-xs text-gray-500 font-mono mt-0.5">{item.product?.sku}</div>
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">£{Number(item.unitPrice).toFixed(2)}</td>
                                                <td className="px-6 py-4 text-gray-600">{item.quantity}</td>
                                                <td className="px-6 py-4 text-right font-medium text-gray-900">£{Number(item.totalPrice).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50/50 border-t border-gray-100">
                                        <tr>
                                            <td colSpan={3} className="px-6 py-3 text-right text-gray-500 text-xs uppercase font-medium">Subtotal</td>
                                            <td className="px-6 py-3 text-right font-medium">£{Number(order.subtotalAmount).toFixed(2)}</td>
                                        </tr>
                                        <tr>
                                            <td colSpan={3} className="px-6 py-3 text-right text-gray-500 text-xs uppercase font-medium">Shipping</td>
                                            <td className="px-6 py-3 text-right font-medium">£{Number(order.shippingAmount).toFixed(2)}</td>
                                        </tr>
                                        <tr>
                                            <td colSpan={3} className="px-6 py-4 text-right text-emerald-700 font-bold text-sm uppercase">Total</td>
                                            <td className="px-6 py-4 text-right text-emerald-700 font-bold text-xl">£{Number(order.totalAmount).toFixed(2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        {/* Notes */}
                        {order.notes && (
                            <div className="bg-amber-50 border border-amber-100 rounded-xl p-6">
                                <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                                    <ClipboardList className="w-3.5 h-3.5" /> Order Notes
                                </h3>
                                <p className="text-sm text-amber-800 leading-relaxed">{order.notes}</p>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Customer & Shipping */}
                    <div className="lg:col-span-4 space-y-6">

                        {/* Customer Info */}
                        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                                <UserIcon className="w-3.5 h-3.5 text-blue-600" /> Customer
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                                        {(order.user?.firstName?.[0] || 'G')}{(order.user?.lastName?.[0] || 'U')}
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900">{order.user?.firstName} {order.user?.lastName}</div>
                                        <div className="text-sm text-gray-500">{order.user?.email || order.userId}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Shipping Address */}
                        {order.shippingAddress && (
                            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                                    <MapPin className="w-3.5 h-3.5 text-purple-600" /> Shipping Address
                                </h3>
                                <address className="not-italic text-sm text-gray-600 space-y-2 border-l-2 border-purple-100 pl-4">
                                    <div className="font-bold text-gray-900 text-base">
                                        {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                                    </div>
                                    <div className="leading-relaxed">
                                        {order.shippingAddress.addressLine1}<br />
                                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
                                        {order.shippingAddress.country}
                                    </div>
                                    {order.shippingAddress.phoneNumber && (
                                        <div className="mt-3 text-xs text-gray-500 flex items-center gap-1.5 pt-2 border-t border-purple-50">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                            {order.shippingAddress.phoneNumber}
                                        </div>
                                    )}
                                </address>
                            </div>
                        )}

                        {/* Payment Info */}
                        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                                <CreditCard className="w-3.5 h-3.5 text-green-600" /> Payment
                            </h3>
                            <div className="space-y-4">
                                {order.paymentTransactions?.map((tx: any, idx: number) => (
                                    <div key={tx.id || idx} className="text-sm bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Method</span>
                                                <span className="font-bold text-gray-900 uppercase text-sm tracking-wide">{tx.paymentMethod.replace(/_/g, ' ')}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="block text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Status</span>
                                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold tracking-wide uppercase ${tx.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                    tx.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {tx.status}
                                                </span>
                                            </div>
                                        </div>

                                        {tx.paymentMethod === 'BANK_TRANSFER' && (
                                            <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
                                                {tx.transactionId && (
                                                    <div>
                                                        <span className="text-gray-500 text-xs block mb-1.5 font-medium">Transaction Reference</span>
                                                        <span className="font-mono text-gray-900 bg-white px-3 py-2 rounded-lg border border-gray-200 text-xs block w-full truncate select-all">
                                                            {tx.transactionId}
                                                        </span>
                                                    </div>
                                                )}

                                                {tx.paymentProof && (
                                                    <div>
                                                        <span className="text-gray-500 text-xs block mb-2 font-medium">Payment Proof</span>
                                                        <div
                                                            className="relative group rounded-xl overflow-hidden border border-gray-200 bg-white cursor-pointer hover:shadow-md transition-all aspect-[4/3]"
                                                            onClick={() => openLightbox(tx.paymentProof)}
                                                        >
                                                            <img
                                                                src={tx.paymentProof}
                                                                alt="Payment Proof"
                                                                className="w-full h-full object-contain p-2 bg-gray-50"
                                                            />
                                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium backdrop-blur-[2px]">
                                                                <Eye className="w-5 h-5 mr-2" />
                                                                View Full Size
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )) || <p className="text-sm text-gray-500 italic p-4 text-center bg-gray-50 rounded-lg">No payment info found</p>}
                            </div>
                        </div>

                    </div>
                </div>

                {/* Lightbox for Payment Proof */}
                {lightboxOpen && lightboxImage && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm cursor-zoom-out animate-in fade-in duration-200" onClick={() => setLightboxOpen(false)}>
                        <div className="relative max-w-[95vw] max-h-[95vh]">
                            <button
                                onClick={() => setLightboxOpen(false)}
                                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors p-2"
                            >
                                <X className="w-8 h-8" />
                            </button>
                            <img
                                src={lightboxImage}
                                alt="Payment Proof Full"
                                className="max-w-full max-h-[95vh] object-contain rounded-lg shadow-2xl bg-black"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
