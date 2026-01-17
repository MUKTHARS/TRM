"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import {
    Search,
    MessageSquare,
    Clock,
    User,
    Filter,
    ChevronLeft,
    ChevronRight,
    Eye,
    RefreshCw,
    X,
    Smartphone,
    Mail,
    Bell,
    CheckCircle,
    XCircle,
    Clock3
} from "lucide-react";
import { toast } from 'react-hot-toast';

interface Communication {
    id: string;
    userId?: string;
    channel: 'EMAIL' | 'SMS' | 'PUSH';
    communicationType: string;
    recipientEmail?: string;
    recipientPhone?: string;
    subject?: string;
    message: string;
    status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'READ';
    createdAt: string;
    sentAt?: string;
}

interface PaginationState {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export default function CommunicationLogs() {
    const [logs, setLogs] = useState<Communication[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [channelFilter, setChannelFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    // Pagination
    const [pagination, setPagination] = useState<PaginationState>({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
    });

    // Modal
    const [selectedLog, setSelectedLog] = useState<Communication | null>(null);

    useEffect(() => {
        fetchLogs();
    }, [channelFilter, statusFilter, pagination.page]);

    async function fetchLogs() {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (channelFilter) params.append('channel', channelFilter);
            if (statusFilter) params.append('status', statusFilter);

            params.append('page', pagination.page.toString());
            params.append('limit', pagination.limit.toString());

            const response: any = await apiClient.get(`/communications?${params.toString()}`);
            const data = response.data || response; // Handle response variations

            setLogs(data.communications || []);
            if (data.pagination) {
                setPagination(prev => ({
                    ...prev,
                    total: data.pagination.total,
                    totalPages: data.pagination.totalPages,
                    page: data.pagination.page
                }));
            }
        } catch (error) {
            console.error("Failed to fetch communications", error);
            toast.error("Failed to load communication logs");
        } finally {
            setLoading(false);
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getChannelIcon = (channel: string) => {
        switch (channel) {
            case 'EMAIL': return <Mail className="w-4 h-4 text-blue-500" />;
            case 'SMS': return <Smartphone className="w-4 h-4 text-emerald-500" />;
            case 'PUSH': return <Bell className="w-4 h-4 text-amber-500" />;
            default: return <MessageSquare className="w-4 h-4 text-gray-400" />;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'SENT':
            case 'DELIVERED':
            case 'READ':
                return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700"><CheckCircle className="w-3 h-3" /> {status}</span>;
            case 'FAILED':
            case 'BOUNCED':
                return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700"><XCircle className="w-3 h-3" /> {status}</span>;
            default:
                return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700"><Clock3 className="w-3 h-3" /> {status}</span>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Communications</h1>
                    <p className="text-gray-500 text-sm mt-1">View history of Emails, SMS, and Push notifications sent to users.</p>
                </div>
                <button
                    onClick={fetchLogs}
                    className="p-2.5 text-gray-500 hover:text-emerald-600 bg-white border border-gray-200 hover:border-emerald-200 rounded-xl transition-all shadow-sm"
                    title="Refresh Logs"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Filters */}
                <div className="p-5 border-b border-gray-100 bg-white flex flex-col md:flex-row items-center gap-4">
                    <div className="relative w-full md:w-64">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <select
                            value={channelFilter}
                            onChange={e => setChannelFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-gray-50/50 focus:bg-white appearance-none cursor-pointer"
                        >
                            <option value="">All Channels</option>
                            <option value="EMAIL">Email</option>
                            <option value="SMS">SMS</option>
                            <option value="PUSH">Push Notification</option>
                        </select>
                    </div>
                    <div className="relative w-full md:w-64">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-gray-50/50 focus:bg-white appearance-none cursor-pointer"
                        >
                            <option value="">All Statuses</option>
                            <option value="SENT">Sent</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="FAILED">Failed</option>
                            <option value="PENDING">Pending</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Recipient</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject/Type</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Channel</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-50">
                            {loading && logs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-2"></div>
                                            <p>Loading records...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center opacity-60">
                                            <MessageSquare className="w-12 h-12 text-gray-300 mb-2" />
                                            <p className="text-gray-900 font-medium">No records found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                logs.map(log => (
                                    <tr key={log.id} className="hover:bg-gray-50 transition-colors group">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                {formatDate(log.createdAt)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col justify-center">
                                                <span className="text-sm font-medium text-gray-900">{log.recipientEmail || log.recipientPhone || 'N/A'}</span>
                                                <span className="text-xs text-gray-400">User ID: {log.userId?.slice(0, 8) || 'System'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="max-w-[200px] truncate text-sm text-gray-700 font-medium">
                                                {log.subject || log.communicationType || 'No Subject'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                                                {getChannelIcon(log.channel)}
                                                {log.channel}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(log.status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                            <button
                                                onClick={() => setSelectedLog(log)}
                                                className="text-emerald-600 hover:text-emerald-700 font-medium hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ml-auto"
                                            >
                                                <Eye className="w-3.5 h-3.5" /> View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                            Showing <span className="font-medium text-gray-900">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                            <span className="font-medium text-gray-900">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
                            <span className="font-medium text-gray-900">{pagination.total}</span> entries
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                disabled={pagination.page === 1}
                                className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm bg-white"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                disabled={pagination.page >= pagination.totalPages}
                                className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm bg-white"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selectedLog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedLog(null)}></div>
                    <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                            <div>
                                <h3 className="font-bold text-gray-900">Message Content</h3>
                                <p className="text-xs text-gray-500 uppercase tracking-wide mt-1 flex items-center gap-1.5">
                                    {getChannelIcon(selectedLog.channel)} {selectedLog.channel} • {selectedLog.status}
                                </p>
                            </div>
                            <button onClick={() => setSelectedLog(null)} className="p-1 hover:bg-gray-100 rounded-full transition-colors text-gray-500"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">

                            {selectedLog.subject && (
                                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <span className="text-xs font-semibold text-gray-400 uppercase block mb-1">Subject</span>
                                    <p className="font-bold text-gray-900">{selectedLog.subject}</p>
                                </div>
                            )}

                            <div>
                                <span className="text-xs font-semibold text-gray-400 uppercase block mb-1.5">Message Body</span>
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                                    {selectedLog.message}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-xs text-gray-500 pt-2 border-t border-gray-100">
                                <div>
                                    Sent: <span className="text-gray-900 font-medium">{selectedLog.sentAt ? formatDate(selectedLog.sentAt) : 'N/A'}</span>
                                </div>
                                <div className="text-right">
                                    Created: <span className="text-gray-900 font-medium">{formatDate(selectedLog.createdAt)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
