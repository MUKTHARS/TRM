"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import {
    Search,
    FileText,
    Clock,
    User,
    Shield,
    Filter,
    ChevronLeft,
    ChevronRight,
    Eye,
    RefreshCw,
    X,
    Laptop
} from "lucide-react";
import { toast } from 'react-hot-toast';

interface AuditLog {
    id: string;
    userId?: string;
    action: string;
    resource: string;
    ip?: string;
    userAgent?: string;
    details: any;
    createdAt: string;
    user?: { // Optional populated user
        firstName: string;
        lastName: string;
        email: string;
    };
}

interface PaginationState {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export default function AuditLogs() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [actionFilter, setActionFilter] = useState("");
    const [resourceFilter, setResourceFilter] = useState("");

    // Pagination
    const [pagination, setPagination] = useState<PaginationState>({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
    });

    // Modal
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

    useEffect(() => {
        fetchLogs();
    }, [actionFilter, resourceFilter, pagination.page]);

    async function fetchLogs() {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (actionFilter) params.append('action', actionFilter);
            if (resourceFilter) params.append('resource', resourceFilter);

            params.append('page', pagination.page.toString());
            params.append('limit', pagination.limit.toString());

            const response: any = await apiClient.get(`/audit/logs?${params.toString()}`);
            const data = response.data || response;

            setLogs(data.logs || []);
            if (data.pagination) {
                setPagination(prev => ({
                    ...prev,
                    total: data.pagination.total,
                    totalPages: data.pagination.totalPages,
                    page: data.pagination.page
                }));
            }
        } catch (error) {
            console.error("Failed to fetch audit logs", error);
            toast.error("Failed to load audit logs");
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
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">System Audit Logs</h1>
                    <p className="text-gray-500 text-sm mt-1">Track comprehensive system activities and security events.</p>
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
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Filter by Action..."
                            value={actionFilter}
                            onChange={e => setActionFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-gray-50/50 focus:bg-white"
                        />
                    </div>
                    <div className="relative w-full md:w-64">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Filter by Resource..."
                            value={resourceFilter}
                            onChange={e => setResourceFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-gray-50/50 focus:bg-white"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action & Resource</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Source</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-50">
                            {loading && logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-2"></div>
                                            <p>Loading audit trail...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center opacity-60">
                                            <FileText className="w-12 h-12 text-gray-300 mb-2" />
                                            <p className="text-gray-900 font-medium">No audit logs found</p>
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
                                            <div className="flex flex-col">
                                                <span className="text-sm font-semibold text-gray-900">{log.action}</span>
                                                <span className="text-xs text-gray-500 bg-gray-100 w-fit px-1.5 py-0.5 rounded mt-0.5 font-mono">{log.resource}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2 text-sm text-gray-700">
                                                <div className="p-1 bg-gray-100 rounded-full">
                                                    <User className="w-3 h-3 text-gray-500" />
                                                </div>
                                                {log.userId ? (log.userId.substring(0, 8) + '...') : 'System / Anon'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                                            <div className="flex flex-col max-w-[150px] truncate">
                                                <div className="flex items-center gap-1.5"><Laptop className="w-3 h-3" /> {log.ip || 'Unknown IP'}</div>
                                                {log.userAgent && <span className="text-[10px] opacity-70 truncate mt-0.5" title={log.userAgent}>{log.userAgent}</span>}
                                            </div>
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
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white">
                            <h3 className="font-bold text-gray-900">Log Details</h3>
                            <button onClick={() => setSelectedLog(null)} className="p-1 hover:bg-gray-100 rounded-full transition-colors text-gray-500"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-gray-50 rounded-xl">
                                    <span className="text-xs font-semibold text-gray-500 uppercase">Action</span>
                                    <p className="text-gray-900 font-medium">{selectedLog.action}</p>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl">
                                    <span className="text-xs font-semibold text-gray-500 uppercase">Resource</span>
                                    <p className="text-gray-900 font-medium">{selectedLog.resource}</p>
                                </div>
                            </div>
                            <div>
                                <span className="text-xs font-semibold text-gray-500 uppercase block mb-1">Raw JSON Data</span>
                                <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-xs overflow-x-auto font-mono">
                                    {JSON.stringify(selectedLog.details, null, 2)}
                                </pre>
                            </div>
                            <div className="text-xs text-gray-400">
                                Logged at {formatDate(selectedLog.createdAt)}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
