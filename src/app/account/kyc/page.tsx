'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Upload, FileText, CheckCircle, XCircle, Clock, AlertCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface KYCStatus {
  kycStatus: 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'NOT_APPLICABLE';
  kycVerifiedAt: string | null;
  kycVerifiedBy: string | null;
  kycRejectionReason: string | null;
  documents: Array<{
    id: string;
    documentType: string;
    fileName: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    uploadedAt: string;
    reviewedAt: string | null;
    rejectionReason: string | null;
  }>;
}

const DOCUMENT_TYPES = [
  { value: 'ID_PROOF', label: 'ID Proof (Passport/Driver License)' },
  { value: 'ADDRESS_PROOF', label: 'Address Proof (Utility Bill/Bank Statement)' },
  { value: 'BANK_STATEMENT', label: 'Bank Statement' },
  { value: 'TAX_DOCUMENT', label: 'Tax Document' },
  { value: 'OTHER', label: 'Other Document' },
];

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

export default function KYCPage() {
  const { user } = useAuthStore();
  const [kycStatus, setKycStatus] = useState<KYCStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (user) {
      loadKYCStatus();
    }
  }, [user]);

  const loadKYCStatus = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/kyc/status');
      setKycStatus(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load KYC status');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Invalid file type. Only PDF, JPG, and PNG files are allowed.');
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedType) {
      toast.error('Please select a document type and file');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('document', selectedFile);
      formData.append('documentType', selectedType);

      // Use apiClient's post method - axios will automatically set Content-Type for FormData
      // Don't set Content-Type manually - axios needs to set it with boundary
      const response = await apiClient.post('/kyc/documents', formData);

      toast.success('Document uploaded successfully');
      setSelectedFile(null);
      setSelectedType('');
      if (document.getElementById('file-input')) {
        (document.getElementById('file-input') as HTMLInputElement).value = '';
      }
      loadKYCStatus();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await apiClient.delete(`/kyc/documents/${documentId}`);
      toast.success('Document deleted successfully');
      loadKYCStatus();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete document');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'VERIFIED':
      case 'APPROVED':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'REJECTED':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'UNDER_REVIEW':
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user || user.roles?.[0] !== 'CUSTOMER') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600">KYC verification is only required for customer accounts.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">KYC Verification</h1>

        {/* KYC Status Card */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Verification Status</h2>
            {kycStatus && (
              <span
                className={`px-4 py-2 rounded-full border flex items-center gap-2 ${STATUS_COLORS[kycStatus.kycStatus]}`}
              >
                {getStatusIcon(kycStatus.kycStatus)}
                {kycStatus.kycStatus.replace('_', ' ')}
              </span>
            )}
          </div>

          {kycStatus?.kycRejectionReason && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm font-medium text-red-800">Rejection Reason:</p>
              <p className="text-sm text-red-700 mt-1">{kycStatus.kycRejectionReason}</p>
            </div>
          )}

          {kycStatus?.kycVerifiedAt && (
            <div className="mt-4 text-sm text-gray-600">
              Verified on: {new Date(kycStatus.kycVerifiedAt).toLocaleDateString()}
            </div>
          )}

          {kycStatus?.kycStatus === 'VERIFIED' && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                ✓ Your KYC verification is complete. You can now place orders and use all platform services.
              </p>
            </div>
          )}
        </div>

        {/* Upload Document Section */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Document</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Document Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">Select document type</option>
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Document File (PDF, JPG, PNG - Max 10MB)
              </label>
              <input
                id="file-input"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileSelect}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
              {selectedFile && (
                <p className="mt-2 text-sm text-gray-600">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>

            <Button
              onClick={handleUpload}
              disabled={!selectedFile || !selectedType || uploading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {uploading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span> Uploading...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Upload className="w-4 h-4" /> Upload Document
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Documents List */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Uploaded Documents</h2>

          {!kycStatus || kycStatus.documents.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No documents uploaded yet</p>
          ) : (
            <div className="space-y-4">
              {kycStatus.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <FileText className="w-8 h-8 text-gray-400" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{doc.fileName}</p>
                      <p className="text-sm text-gray-500">
                        {DOCUMENT_TYPES.find((t) => t.value === doc.documentType)?.label || doc.documentType}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>
                      {doc.rejectionReason && (
                        <p className="text-xs text-red-600 mt-1">Reason: {doc.rejectionReason}</p>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${DOCUMENT_STATUS_COLORS[doc.status]}`}
                    >
                      {getStatusIcon(doc.status)}
                      {doc.status}
                    </span>
                  </div>
                  {doc.status !== 'APPROVED' && (
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete document"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Information Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
          <h3 className="font-semibold text-blue-900 mb-2">About KYC Verification</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>KYC (Know Your Customer) verification is required to place orders and use platform services</li>
            <li>Please upload clear, readable copies of your documents</li>
            <li>Required documents: ID Proof and Address Proof</li>
            <li>Documents are reviewed within 1-3 business days</li>
            <li>You will be notified once your verification is complete</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

