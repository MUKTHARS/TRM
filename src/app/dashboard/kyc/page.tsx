'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { 
  Search, Filter, CheckCircle, XCircle, Clock, Eye, 
  FileText, User, AlertCircle 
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
    rejectionReason: string | null;
  }>;
  createdAt: string;
}

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  UNDER_REVIEW: 'bg-blue-100 text-blue-800 border-blue-300',
  VERIFIED: 'bg-green-100 text-green-800 border-green-300',
  REJECTED: 'bg-red-100 text-red-800 border-red-300',
  NOT_APPLICABLE: 'bg-gray-100 text-gray-800 border-gray-300',
};

const DOCUMENT_STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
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
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">KYC Management</h1>
          <p className="text-gray-600">Review and manage customer KYC documents</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPagination({ ...pagination, page: 1 });
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">KYC Status</label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPagination({ ...pagination, page: 1 });
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="all">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="VERIFIED">Verified</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Document Status</label>
              <select
                value={documentStatusFilter}
                onChange={(e) => {
                  setDocumentStatusFilter(e.target.value);
                  setPagination({ ...pagination, page: 1 });
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="all">All Documents</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={loadUsers}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Users List */}
        <div className="bg-white rounded-lg shadow">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No users found</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        KYC Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Documents
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                              <User className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 w-fit ${STATUS_COLORS[user.kycStatus]}`}
                          >
                            {getStatusIcon(user.kycStatus)}
                            {user.kycStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {user.documents.length} document(s)
                          </div>
                          <div className="text-xs text-gray-500">
                            {user.documents.filter(d => d.status === 'PENDING').length} pending
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Button
                            onClick={() => {
                              setSelectedUser(user);
                              loadUserDetails(user.id);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Review
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                    {pagination.total} results
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                      disabled={pagination.page === 1}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700"
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                      disabled={pagination.page >= pagination.totalPages}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* User Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </h2>
                    <p className="text-gray-600">{selectedUser.email}</p>
                  </div>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
                <div className="mt-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[selectedUser.kycStatus]}`}
                  >
                    {selectedUser.kycStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="p-6">
                {selectedUser.documents.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No documents uploaded</p>
                ) : (
                  <div className="space-y-4">
                    {selectedUser.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <FileText className="w-5 h-5 text-gray-400" />
                              <div>
                                <h3 className="font-medium text-gray-900">{doc.fileName}</h3>
                                <p className="text-sm text-gray-500">{doc.documentType.replace('_', ' ')}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                              <span>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</span>
                              {doc.reviewedAt && (
                                <span>Reviewed: {new Date(doc.reviewedAt).toLocaleDateString()}</span>
                              )}
                            </div>
                            {doc.rejectionReason && (
                              <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                                Rejection Reason: {doc.rejectionReason}
                              </div>
                            )}
                            <div className="mt-2">
                              <a
                                href={doc.documentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                              >
                                View Document →
                              </a>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${DOCUMENT_STATUS_COLORS[doc.status]}`}
                            >
                              {doc.status}
                            </span>
                            {doc.status === 'PENDING' && (
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleApprove(doc.id, selectedUser.id)}
                                  className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1"
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  onClick={() => setShowRejectModal({ documentId: doc.id, userId: selectedUser.id })}
                                  className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1"
                                >
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Reject Document</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason (required, min 10 characters)
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Please provide a detailed reason for rejection..."
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  onClick={() => {
                    setShowRejectModal(null);
                    setRejectionReason('');
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleReject}
                  disabled={rejecting !== null || !rejectionReason.trim() || rejectionReason.trim().length < 10}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  {rejecting ? 'Rejecting...' : 'Reject Document'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

