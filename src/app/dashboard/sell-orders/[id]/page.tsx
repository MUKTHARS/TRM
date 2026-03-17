'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import {
    Package,
    Calendar,
    ArrowLeft,
    User,
    Mail,
    Scale,
    PoundSterling,
    CheckCircle,
    Truck,
    Clock,
    XCircle,
    Printer
} from 'lucide-react';

interface SellOrder {
    id: string;
    orderNumber: string;
    status: string;
    metalType: string;
    totalWeight: number;
    weightUnit?: string;
    description?: string;
    quotedPrice: number;
    finalPrice: number | null;
    createdAt: string;
    updatedAt?: string;
    user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        phoneNumber?: string;
    };
    items?: Array<{
        metalType: string;
        weight: number;
        purity: string | number;
        description?: string;
    }>; // Assuming there might be items, if not we fall back to main props
}

function getStatusColor(status: string) {
    const colors: Record<string, string> = {
        PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        SHIPPED: 'bg-blue-50 text-blue-700 border-blue-200',
        RECEIVED: 'bg-purple-50 text-purple-700 border-purple-200',
        ASSAY_IN_PROGRESS: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        CANCELLED: 'bg-red-50 text-red-700 border-red-200',
    };
    return colors[status || 'PENDING'] || 'bg-gray-50 text-gray-700 border-gray-200';
}

export default function SellOrderDetailsPage() {
    const params = useParams();
    const [order, setOrder] = useState<SellOrder | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params?.id) {
            fetchOrder(params.id as string);
        }
    }, [params?.id]);

    const fetchOrder = async (id: string) => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/sell-orders/${id}`);
            const orderData = response.data?.data?.order || response.data?.data || response.data;
            setOrder(orderData);
        } catch (error: any) {
            toast.error('Failed to load order details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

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
                                Sell Order #{order.orderNumber}
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(order.status)}`}>
                                    {order.status?.replace(/_/g, ' ') || 'PENDING'}
                                </span>
                            </h1>
                            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                Created on {new Date(order.createdAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Metal Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Scale className="w-5 h-5 text-emerald-600" />
                                Metal Details
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Metal Type</h3>
                                        <p className="text-lg font-medium text-gray-900">{order.metalType}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Total Weight</h3>
                                        <p className="text-lg font-medium text-gray-900">{order.totalWeight} {order.weightUnit || 'oz'}</p>
                                    </div>
                                </div>

                                {order.description && (
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 md:col-span-2">
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                                        <p className="text-sm text-gray-700">{order.description}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Customer Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-blue-600" />
                                Customer Information
                            </h2>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                                    {(order.user?.firstName?.[0] || 'G')}{(order.user?.lastName?.[0] || 'U')}
                                </div>
                                <div className="space-y-1">
                                    <div className="font-bold text-gray-900">{order.user?.firstName} {order.user?.lastName}</div>
                                    <div className="text-sm text-gray-500 flex items-center gap-2">
                                        <Mail className="w-4 h-4" /> {order.user?.email}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="space-y-6">
                        {/* Financials */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <PoundSterling className="w-5 h-5 text-emerald-600" />
                                Pricing
                            </h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-600 text-sm font-medium">Quoted Price</span>
                                    <span className="font-bold text-gray-900 text-lg">${Number(order.quotedPrice).toFixed(2)}</span>
                                </div>

                                {order.finalPrice ? (
                                    <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                                        <span className="text-emerald-800 text-sm font-bold">Final Price</span>
                                        <span className="font-bold text-emerald-700 text-xl">${Number(order.finalPrice).toFixed(2)}</span>
                                    </div>
                                ) : (
                                    <div className="text-center py-3 text-sm text-gray-500 italic">
                                        Final price pending verification
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Timeline / Status */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4">Tracking</h2>
                            <div className="relative pl-4 border-l-2 border-gray-100 space-y-6">
                                <div className="relative">
                                    <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white ring-2 ring-emerald-50"></div>
                                    <h4 className="text-sm font-bold text-gray-900">Order Placed</h4>
                                    <p className="text-xs text-gray-500 mt-1">{new Date(order.createdAt).toLocaleString()}</p>
                                </div>
                                {order.status !== 'PENDING' && (
                                    <div className="relative">
                                        <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-blue-500 border-2 border-white ring-2 ring-blue-50"></div>
                                        <h4 className="text-sm font-bold text-gray-900">Current Status</h4>
                                        <p className="text-xs text-gray-500 mt-1 uppercase font-semibold">{order.status?.replace(/_/g, ' ') || 'PENDING'}</p>
                                        {order.updatedAt && <p className="text-xs text-gray-400 mt-0.5">{new Date(order.updatedAt).toLocaleDateString()}</p>}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
