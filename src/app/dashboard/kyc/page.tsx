'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import { toast } from 'react-hot-toast';

function getDocumentViewUrl(documentUrl: string): string {
  if (!documentUrl) return '#';
  if (documentUrl.startsWith('http')) return documentUrl;
  const serverOrigin = API_BASE_URL.replace(/\/api\/v\d+\/?$/, '');
  return `${serverOrigin}${documentUrl.startsWith('/') ? '' : '/'}${documentUrl}`;
}
import {
  Search, Filter, CheckCircle, XCircle, Clock, Eye,
  FileText, User, AlertCircle, X, ChevronLeft, ChevronRight,
  ShieldCheck, Download, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';

interface KYCUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  kycStatus: 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'NOT_APPLICABLE';
  kycVerifiedAt: string | null;
  kycVerifiedBy: string | null;
  kycRejectionReason: string | null;
  documents: Array<{
    id: string;
    documentType: string;
    fileName: string;
    documentUrl: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    createdAt: string;
    reviewedAt: string | null;
    reviewedBy: string | null;
    mimeType: string;
    rejectionReason: string | null;
  }>;
  createdAt: string;
}

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  UNDER_REVIEW: 'bg-blue-100 text-blue-800 border-blue-200',
  VERIFIED: 'bg-green-100 text-green-800 border-green-200',
  REJECTED: 'bg-red-100 text-red-800 border-red-200',
  NOT_APPLICABLE: 'bg-gray-100 text-gray-800 border-gray-200',
};

const DOCUMENT_STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  APPROVED: 'bg-green-100 text-green-800 border-green-200',
  REJECTED: 'bg-red-100 text-red-800 border-red-200',
};

export default function AdminKYCPage() {
  useAuthGuard([UserRole.ADMIN, UserRole.MANAGER]);
  const { user } = useAuthStore();

  const [users, setUsers] = useState<KYCUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<KYCUser | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [documentStatusFilter, setDocumentStatusFilter] = useState<string>('all');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState<{ documentId: string; userId: string } | null>(null);
  const [showStatusRejectModal, setShowStatusRejectModal] = useState<boolean>(false);
  const [statusRejectionReason, setStatusRejectionReason] = useState<string>('');
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [viewingDoc, setViewingDoc] = useState<{ url: string; type: string; name: string; mimeType: string } | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);

  const getAuthDocUrl = (docId: string) => {
    const token = apiClient.getAccessToken();
    return `${API_BASE_URL}/kyc/admin/documents/${docId}/view${token ? `?token=${token}` : ''}`;
  };

  useEffect(() => {
    loadUsers();
  }, [statusFilter, documentStatusFilter, pagination.page, searchTerm]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };

      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }

      if (documentStatusFilter !== 'all') {
        params.documentStatus = documentStatusFilter;
      }

      if (searchTerm) {
        params.search = searchTerm;
      }

      const response = await apiClient.get('/kyc/admin/users', { params });
      setUsers(response.data.users);
      setPagination(response.data.pagination);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load KYC users');
    } finally {
      setLoading(false);
    }
  };

  const loadUserDetails = async (userId: string) => {
    try {
      const response = await apiClient.get(`/kyc/admin/users/${userId}`);
      setSelectedUser(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load user details');
    }
  };

  const handleApprove = async (documentId: string, userId: string) => {
    if (!confirm('Are you sure you want to approve this document?')) {
      return;
    }

    try {
      await apiClient.post('/kyc/admin/approve', { documentId, userId });
      toast.success('Document approved successfully');
      if (selectedUser?.id === userId) {
        loadUserDetails(userId);
      }
      loadUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve document');
    }
  };

  const handleReject = async () => {
    if (!showRejectModal) return;

    if (!rejectionReason.trim() || rejectionReason.trim().length < 10) {
      toast.error('Please provide a rejection reason (at least 10 characters)');
      return;
    }

    try {
      setRejecting(showRejectModal.documentId);
      await apiClient.post('/kyc/admin/reject', {
        documentId: showRejectModal.documentId,
        userId: showRejectModal.userId,
        rejectionReason: rejectionReason.trim(),
      });
      toast.success('Document rejected successfully');
      setShowRejectModal(null);
      setRejectionReason('');
      if (selectedUser?.id === showRejectModal.userId) {
        loadUserDetails(showRejectModal.userId);
      }
      loadUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject document');
    } finally {
      setRejecting(null);
    }
  };

  const handleUpdateStatus = async (status: 'VERIFIED' | 'REJECTED') => {
    if (!selectedUser) return;

    if (status === 'VERIFIED') {
      if (!confirm('Are you sure you want to approve this user\'s KYC application? This will grant them full access.')) {
        return;
      }
    }

    if (status === 'REJECTED') {
      if (!statusRejectionReason.trim() || statusRejectionReason.trim().length < 5) {
        toast.error('Please provide a rejection reason (at least 5 characters)');
        return;
      }
    }

    try {
      setUpdatingStatus(true);
      await apiClient.post('/kyc/admin/status', {
        userId: selectedUser.id,
        status,
        rejectionReason: status === 'REJECTED' ? statusRejectionReason : undefined
      });
      toast.success(`User KYC Status updated to ${status}`);
      setShowStatusRejectModal(false);
      setStatusRejectionReason('');
      loadUserDetails(selectedUser.id);
      loadUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update user status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'VERIFIED':
      case 'APPROVED':
        return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4" />;
      case 'UNDER_REVIEW':
        return <Clock className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">KYC Management</h1>
            <p className="text-gray-500 text-sm mt-1">Review and manage customer identity verification</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search user name, email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPagination({ ...pagination, page: 1 });
                  }}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all text-sm"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPagination({ ...pagination, page: 1 });
                }}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 outline-none text-gray-600"
              >
                <option value="all">All KYC Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="VERIFIED">Verified</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={documentStatusFilter}
                onChange={(e) => {
                  setDocumentStatusFilter(e.target.value);
                  setPagination({ ...pagination, page: 1 });
                }}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 outline-none text-gray-600"
              >
                <option value="all">All Document Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button
                onClick={loadUsers}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </div>

        {/* Users List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto"></div>
              <p className="mt-4 text-gray-500 text-sm">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <ShieldCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p>No KYC records found matching criteria</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        User Info
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        KYC Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Documents
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                              <User className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-xs text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium border flex items-center gap-1.5 w-fit ${STATUS_COLORS[user.kycStatus]}`}
                          >
                            {getStatusIcon(user.kycStatus)}
                            {user.kycStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <div className="text-sm text-gray-900 flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-gray-400" />
                              {user.documents.length} Total
                            </div>
                            {user.documents.some(d => d.status === 'PENDING') && (
                              <span className="text-xs text-amber-600 font-medium">Attention Needed</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              loadUserDetails(user.id);
                            }}
                            className="text-emerald-600 hover:text-emerald-800 flex items-center gap-1 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                  <div className="text-sm text-gray-500">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                    {pagination.total} results
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                      disabled={pagination.page === 1}
                      className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                      disabled={pagination.page >= pagination.totalPages}
                      className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* User Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedUser(null)}></div>
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0 bg-white z-10">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                    {selectedUser.firstName[0]}{selectedUser.lastName[0]}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </h2>
                    <p className="text-sm text-gray-500">{selectedUser.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
                <div className="flex items-start justify-between gap-4 mb-8 bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-1">Application Decision</h3>
                    <p className="text-sm text-gray-500 max-w-md">
                      Review the documents below before making a final decision. Approving the application will grant the user verified status.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={() => setShowStatusRejectModal(true)}
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      disabled={selectedUser.kycStatus === 'REJECTED'}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject Application
                    </Button>
                    <Button
                      onClick={() => handleUpdateStatus('VERIFIED')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={selectedUser.kycStatus === 'VERIFIED'}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve Application
                    </Button>
                  </div>
                </div>
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">KYC Status</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 ${STATUS_COLORS[selectedUser.kycStatus]}`}
                  >
                    {getStatusIcon(selectedUser.kycStatus)}
                    {selectedUser.kycStatus.replace('_', ' ')}
                  </span>
                </div>

                {selectedUser.documents.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
                    <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">No documents uploaded yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedUser.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-start gap-4">
                              <div className="p-3 bg-blue-50 rounded-lg">
                                <FileText className="w-6 h-6 text-blue-600" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900">{doc.fileName}</h3>
                                <p className="text-xs font-medium text-gray-500 uppercase mt-1">{doc.documentType.replace('_', ' ')}</p>

                                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-gray-500">
                                  <span>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</span>
                                  {doc.reviewedAt && (
                                    <span>Reviewed: {new Date(doc.reviewedAt).toLocaleDateString()}</span>
                                  )}
                                </div>

                                {doc.rejectionReason && (
                                  <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-800 flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <div>
                                      <span className="font-semibold">Rejected:</span> {doc.rejectionReason}
                                    </div>
                                  </div>
                                )}



                                <div className="mt-4 flex items-center gap-3">
                                  <button
                                    onClick={() => {
                                      setImageLoadError(false);
                                      setViewingDoc({
                                        url: getAuthDocUrl(doc.id),
                                        type: doc.documentType,
                                        name: doc.fileName,
                                        mimeType: doc.mimeType || 'application/octet-stream' // Fallback
                                      });
                                    }}
                                    className="inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
                                  >
                                    View Document <Eye className="w-3.5 h-3.5 ml-1.5" />
                                  </button>
                                  <a
                                    href={getAuthDocUrl(doc.id)}
                                    download={doc.fileName || true}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-700 hover:underline"
                                  >
                                    Download
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* ... (existing status badge and action buttons) ... */}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Document Viewer Modal */}
        {viewingDoc && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => { setViewingDoc(null); setImageLoadError(false); }}></div>
            <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900 truncate max-w-md">{viewingDoc.name}</h3>
                <div className="flex items-center gap-2">
                  <a
                    href={viewingDoc.url}
                    download={viewingDoc.name}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Download"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                  <a
                    href={viewingDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Open in new tab"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                  <button
                    onClick={() => { setViewingDoc(null); setImageLoadError(false); }}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 bg-gray-100 flex items-center justify-center overflow-hidden p-4 relative">
                {viewingDoc.mimeType.startsWith('image/') ? (
                  imageLoadError ? (
                    <div className="text-center p-8 bg-white rounded-xl shadow-sm max-w-md">
                      <FileText className="w-16 h-16 text-amber-500 mx-auto mb-4" />
                      <p className="text-gray-900 font-medium mb-2">Image could not be displayed</p>
                      <p className="text-gray-500 text-sm mb-6">Open in a new tab or download the file to view it.</p>
                      <div className="flex flex-wrap justify-center gap-3">
                        <a
                          href={viewingDoc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Open in new tab
                        </a>
                        <a
                          href={viewingDoc.url}
                          download={viewingDoc.name}
                          className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </a>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={viewingDoc.url}
                      alt={viewingDoc.name}
                      className="max-w-full max-h-full object-contain shadow-lg"
                      onError={() => setImageLoadError(true)}
                    />
                  )
                ) : viewingDoc.mimeType === 'application/pdf' ? (
                  <div className="text-center p-8 bg-white rounded-xl shadow-sm max-w-md">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-900 font-medium mb-2">PDF cannot be shown here</p>
                    <p className="text-gray-500 text-sm mb-6">For security, this PDF must be opened in a new tab. Use the buttons below or the links in the header.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a
                        href={viewingDoc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open in new tab
                      </a>
                      <a
                        href={viewingDoc.url}
                        download={viewingDoc.name}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-8 bg-white rounded-xl shadow-sm">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-900 font-medium mb-2">Preview not available</p>
                    <p className="text-gray-500 text-sm mb-6">This file type cannot be previewed in the browser.</p>
                    <a
                      href={viewingDoc.url}
                      download={viewingDoc.name}
                      className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition-colors"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download File
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowRejectModal(null)}></div>
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full text-red-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Reject Document</h3>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all resize-none"
                  placeholder="Please explain why this document is being rejected (min 10 chars)..."
                />
                <p className="text-xs text-gray-500 mt-1 text-right">{rejectionReason.length} chars</p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowRejectModal(null);
                    setRejectionReason('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={rejecting !== null || !rejectionReason.trim() || rejectionReason.trim().length < 10}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {rejecting ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Reject Modal */}
        {showStatusRejectModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowStatusRejectModal(false)}></div>
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full text-red-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Reject Application</h3>
              </div>
              <p className="text-sm text-gray-600 mb-6"> This will mark the user's KYC application as rejected. They will need to resubmit documents to try again.</p>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={statusRejectionReason}
                  onChange={(e) => setStatusRejectionReason(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all resize-none"
                  placeholder="Please explain why the application is being rejected..."
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowStatusRejectModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateStatus('REJECTED')}
                  disabled={updatingStatus || !statusRejectionReason.trim()}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {updatingStatus ? 'Updating...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
