'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import {
    FileText,
    Calendar,
    ArrowLeft,
    User,
    Phone,
    Mail,
    Scale,
    DollarSign,
    Clock,
    CheckCircle,
    AlertCircle,
    Image as ImageIcon,
    Send,
    Save,
    Activity
} from 'lucide-react';

interface RefiningQuoteItem {
    id: string;
    metalType: string;
    estimatedWeight: number;
    weightUnit: string;
    purity: string;
    description: string;
}

interface RefiningQuote {
    id: string;
    quoteNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    metalType: string;
    estimatedWeight: number;
    weightUnit: string;
    purity?: string;
    description: string;
    images: string[];
    preferredContactMethod: string;
    urgency: string;
    status: string;
    estimatedValue?: number;
    finalValue?: number;
    processingFee?: number;
    notes?: string;
    createdAt: string;
    expiresAt?: string;
    spotPrice?: number;
    items?: RefiningQuoteItem[];
}

const STATUS_OPTIONS = [
    'PENDING',
    'REVIEWED',
    'QUOTED',
    'ACCEPTED',
    'REJECTED',
    'IN_PROCESS',
    'COMPLETED',
    'CANCELLED'
];

export default function QuoteDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [quote, setQuote] = useState<RefiningQuote | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    // Status Update State
    const [newStatus, setNewStatus] = useState('');
    const [statusNotes, setStatusNotes] = useState('');

    // Estimate State
    const [estimatedValue, setEstimatedValue] = useState<number | ''>('');
    const [processingFee, setProcessingFee] = useState<number | ''>('');

    useEffect(() => {
        if (params?.id) {
            fetchQuote(params.id as string);
        }
    }, [params?.id]);

    const fetchQuote = async (id: string) => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/refining/quotes/${id}`);
            const quoteData = response.data?.data?.quote || response.data;
            setQuote(quoteData);
            setNewStatus(quoteData.status);
            setStatusNotes(quoteData.notes || '');
            setEstimatedValue(quoteData.estimatedValue || '');
            setProcessingFee(quoteData.processingFee || '');
        } catch (error: any) {
            toast.error('Failed to load quote details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async () => {
        if (!quote) return;
        try {
            setUpdating(true);
            await apiClient.put(`/refining/quotes/${quote.id}`, {
                status: newStatus,
                notes: statusNotes
            });
            toast.success('Status updated successfully');
            fetchQuote(quote.id);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    const handleProvideEstimate = async () => {
        if (!quote || !estimatedValue || !processingFee) {
            toast.error('Please enter estimated value and processing fee');
            return;
        }

        try {
            setUpdating(true);
            await apiClient.post(`/refining/quotes/${quote.id}/estimate`, {
                estimatedValue: Number(estimatedValue),
                processingFee: Number(processingFee),
                notes: statusNotes
            });
            toast.success('Estimate provided successfully');
            fetchQuote(quote.id);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to provide estimate');
        } finally {
            setUpdating(false);
        }
    };

    const formatCurrency = (amount: number | undefined) => {
        if (amount === undefined) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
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

    if (!quote) {
        return (
            <DashboardLayout>
                <div className="text-center py-12">
                    <h2 className="text-xl font-semibold text-gray-700">Quote not found</h2>
                    <Link href="/dashboard/refining-orders" className="text-emerald-600 hover:underline mt-2 inline-block">
                        Back to List
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/dashboard/refining-orders"
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-500" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                {quote.quoteNumber}
                                <span className={`text-sm px-3 py-1 rounded-full border ${quote.status === 'COMPLETED' ? 'bg-green-100 text-green-800 border-green-200' :
                                        quote.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                            'bg-gray-100 text-gray-800 border-gray-200'
                                    }`}>
                                    {quote.status}
                                </span>
                            </h1>
                            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                Created on {new Date(quote.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Customer & Metal Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-emerald-600" />
                                Request Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Customer Information</h3>
                                    <div className="space-y-2">
                                        <p className="text-gray-900 font-medium">{quote.customerName}</p>
                                        <p className="text-gray-600 flex items-center gap-2 text-sm">
                                            <Mail className="w-4 h-4" /> {quote.customerEmail}
                                        </p>
                                        {quote.customerPhone && (
                                            <p className="text-gray-600 flex items-center gap-2 text-sm">
                                                <Phone className="w-4 h-4" /> {quote.customerPhone}
                                            </p>
                                        )}
                                        <p className="text-gray-600 text-sm mt-1">
                                            Contact Preference: <span className="capitalize">{quote.preferredContactMethod}</span>
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Service Info</h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                            <span className="text-gray-600 text-sm">Urgency</span>
                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${quote.urgency === 'rush' ? 'bg-red-100 text-red-800' :
                                                    quote.urgency === 'expedited' ? 'bg-orange-100 text-orange-800' :
                                                        'bg-blue-100 text-blue-800'
                                                }`}>
                                                {quote.urgency.toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <h3 className="text-sm font-semibold text-gray-500 mb-4 flex items-center gap-2">
                                    <Scale className="w-4 h-4" />
                                    Items Details
                                </h3>
                                {quote.items && quote.items.length > 0 ? (
                                    <div className="space-y-4">
                                        {quote.items.map((item, idx) => (
                                            <div key={item.id || idx} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <span className="inline-block px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded uppercase mb-1">
                                                            {item.metalType}
                                                        </span>
                                                        <h4 className="font-medium text-gray-900 leading-tight">{item.description || 'No description'}</h4>
                                                        {item.purity && <p className="text-xs text-gray-500 mt-1">Purity: {item.purity}</p>}
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-gray-900">{item.estimatedWeight} <span className="text-xs font-normal text-gray-500">{item.weightUnit}</span></p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                            <span className="text-gray-600 text-sm">Metal Type</span>
                                            <span className="font-medium text-gray-900">{quote.metalType}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                            <span className="text-gray-600 text-sm">Weight</span>
                                            <span className="font-medium text-gray-900">{quote.estimatedWeight} {quote.weightUnit}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                            <span className="text-gray-600 text-sm">Est. Purity</span>
                                            <span className="font-medium text-gray-900">{quote.purity || 'Unknown'}</span>
                                        </div>
                                        <div className="mt-4">
                                            <h4 className="text-xs font-semibold text-gray-500 mb-1">Description</h4>
                                            <p className="text-sm text-gray-700">{quote.description}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {quote.images && quote.images.length > 0 && (
                                <div className="mt-6 pt-6 border-t border-gray-200">
                                    <h3 className="text-sm font-semibold text-gray-500 mb-4 flex items-center gap-2">
                                        <ImageIcon className="w-4 h-4" />
                                        Attached Images
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                        {quote.images.map((img, idx) => (
                                            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                                                <img src={img} alt={`Attachment ${idx + 1}`} className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="space-y-6">
                        {/* Financials */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-emerald-600" />
                                Financial Overview
                            </h2>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Spot Price (at quote)</span>
                                    <span className="font-medium">{formatCurrency(quote.spotPrice)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Gross Value</span>
                                    <span className="font-bold text-gray-900">{formatCurrency(quote.estimatedValue)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Processing Fee</span>
                                    <span className="text-red-600">-{formatCurrency(quote.processingFee)}</span>
                                </div>
                                <div className="pt-3 border-t border-gray-100 flex justify-between">
                                    <span className="font-semibold text-gray-900">Net Estimated Value</span>
                                    <span className="font-bold text-emerald-600 text-lg">
                                        {quote.estimatedValue && quote.processingFee
                                            ? formatCurrency(quote.estimatedValue - quote.processingFee)
                                            : '-'}
                                    </span>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <h3 className="font-semibold text-gray-900 text-sm mb-3">Provide Estimate</h3>
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Estimated Gross Value ($)</label>
                                        <input
                                            type="number"
                                            value={estimatedValue}
                                            onChange={(e) => setEstimatedValue(parseFloat(e.target.value))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-emerald-500"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Processing Fee ($)</label>
                                        <input
                                            type="number"
                                            value={processingFee}
                                            onChange={(e) => setProcessingFee(parseFloat(e.target.value))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-emerald-500"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <button
                                        onClick={handleProvideEstimate}
                                        disabled={updating || !estimatedValue}
                                        className="w-full mt-2 bg-emerald-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Send className="w-4 h-4" />
                                        Send Estimate
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Status Management */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Activity className="w-5 h-5 text-emerald-600" />
                                Status & Notes
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
                                    <select
                                        value={newStatus}
                                        onChange={(e) => setNewStatus(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500"
                                    >
                                        {STATUS_OPTIONS.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Internal Notes</label>
                                    <textarea
                                        value={statusNotes}
                                        onChange={(e) => setStatusNotes(e.target.value)}
                                        rows={4}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500"
                                        placeholder="Add notes about this order..."
                                    />
                                </div>

                                <button
                                    onClick={handleStatusUpdate}
                                    disabled={updating}
                                    className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    Update Status
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
