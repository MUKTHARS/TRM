'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import { toast } from 'react-hot-toast';
import {
  Upload, FileText, CheckCircle, XCircle, Clock, AlertCircle,
  Trash2, Shield, Info, ArrowRight, Download, Eye, X, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountLayout from '@/components/layout/AccountLayout';
import { PageLoader } from '@/components/ui/page-loader';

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
    mimeType?: string;
  }>;
}

const DOCUMENT_TYPES = [
  { value: 'ID_PROOF', label: 'ID Proof', desc: 'Passport, Driver License, or National ID', icon: '🪪' },
  { value: 'ADDRESS_PROOF', label: 'Address Proof', desc: 'Utility Bill or Bank Statement', icon: '🏠' },
  { value: 'BANK_STATEMENT', label: 'Bank Statement', desc: 'Recent bank statement (last 3 months)', icon: '🏦' },
  { value: 'TAX_DOCUMENT', label: 'Tax Document', desc: 'Tax return or tax identification', icon: '📋' },
  { value: 'OTHER', label: 'Other Document', desc: 'Additional supporting documents', icon: '📄' },
];

const STATUS_CONFIG = {
  PENDING: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    icon: AlertCircle,
    iconColor: 'text-amber-600'
  },
  UNDER_REVIEW: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    icon: Clock,
    iconColor: 'text-blue-600'
  },
  VERIFIED: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    icon: CheckCircle,
    iconColor: 'text-green-600'
  },
  REJECTED: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    icon: XCircle,
    iconColor: 'text-red-600'
  },
  NOT_APPLICABLE: {
    bg: 'bg-gray-50',
    border: 'border-gray-200',
    text: 'text-gray-800',
    icon: Info,
    iconColor: 'text-gray-600'
  },
};

const DOCUMENT_STATUS_CONFIG = {
  PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
  APPROVED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
};

export default function KYCPage() {
  const { user } = useAuthStore();
  const [kycStatus, setKycStatus] = useState<KYCStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<{ url: string; type: string; name: string; mimeType: string } | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);

  const getDocViewUrl = (docId: string) => {
    const token = apiClient.getAccessToken();
    return `${API_BASE_URL}/kyc/documents/${docId}/view${token ? `?token=${token}` : ''}`;
  };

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
      validateAndSetFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Only PDF, JPG, and PNG files are allowed.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setSelectedFile(file);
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

    // Use axios directly with proper headers
    await apiClient.post('/kyc/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    toast.success('Document uploaded successfully');
    setSelectedFile(null);
    setSelectedType('');
    if (document.getElementById('file-input')) {
      (document.getElementById('file-input') as HTMLInputElement).value = '';
    }
    loadKYCStatus();
  } catch (error: any) {
    console.error('Upload error:', error);
    console.error('Error response:', error.response);
    
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else {
      toast.error('Failed to upload document');
    }
  } finally {
    setUploading(false);
  }
};
  // const handleUpload = async () => {
  //   if (!selectedFile || !selectedType) {
  //     toast.error('Please select a document type and file');
  //     return;
  //   }

  //   try {
  //     setUploading(true);
  //     const formData = new FormData();
  //     formData.append('document', selectedFile);
  //     formData.append('documentType', selectedType);

  //     await apiClient.post('/kyc/documents', formData);

  //     toast.success('Document uploaded successfully');
  //     setSelectedFile(null);
  //     setSelectedType('');
  //     if (document.getElementById('file-input')) {
  //       (document.getElementById('file-input') as HTMLInputElement).value = '';
  //     }
  //     loadKYCStatus();
  //   } catch (error: any) {
  //     toast.error(error.response?.data?.message || 'Failed to upload document');
  //   } finally {
  //     setUploading(false);
  //   }
  // };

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

  if (loading) {
    return (
      <AccountLayout>
        <PageLoader />
      </AccountLayout>
    );
  }

  if (!user || user.roles?.[0] !== 'CUSTOMER') {
    return (
      <AccountLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-8 text-center">
            <Shield className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
            <p className="text-lg text-emerald-800">KYC verification is only required for customer accounts.</p>
          </div>
        </div>
      </AccountLayout>
    );
  }

  const statusConfig = STATUS_CONFIG[kycStatus?.kycStatus || 'PENDING'];
  const StatusIcon = statusConfig.icon;

  return (
    <AccountLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
            <Shield className="w-10 h-10 text-amber-500" />
            KYC Verification
          </h1>
          <p className="text-lg text-emerald-700">
            Complete your identity verification to unlock all platform features
          </p>
        </div>

        {/* Status Banner */}
        <div className={`${statusConfig.bg} border-2 ${statusConfig.border} rounded-2xl shadow-lg p-8 mb-8`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4 flex-1">
              <div className={`p-3 rounded-xl ${statusConfig.bg} border-2 ${statusConfig.border}`}>
                <StatusIcon className={`w-8 h-8 ${statusConfig.iconColor}`} />
              </div>
              <div className="flex-1">
                <h2 className={`text-2xl font-bold ${statusConfig.text} mb-2`}>
                  Status: {kycStatus?.kycStatus.replace('_', ' ')}
                </h2>

                {kycStatus?.kycStatus === 'VERIFIED' && (
                  <p className={`${statusConfig.text} mb-3`}>
                    ✓ Your KYC verification is complete! You can now access all platform services.
                  </p>
                )}

                {kycStatus?.kycStatus === 'UNDER_REVIEW' && (
                  <p className={`${statusConfig.text} mb-3`}>
                    Your documents are being reviewed by our team. We'll notify you once the verification is complete.
                  </p>
                )}

                {kycStatus?.kycStatus === 'PENDING' && (
                  <p className={`${statusConfig.text} mb-3`}>
                    Please upload the required documents to start your verification process.
                  </p>
                )}

                {kycStatus?.kycStatus === 'REJECTED' && (
                  <p className={`${statusConfig.text} mb-3`}>
                    Your KYC verification was rejected. Please review the reason below and upload corrected documents to re-apply.
                  </p>
                )}

                {kycStatus?.kycRejectionReason && (
                  <div className="mt-4 p-4 bg-red-100 border-2 border-red-300 rounded-xl">
                    <p className="text-sm font-semibold text-red-900 mb-1">Rejection Reason:</p>
                    <p className="text-sm text-red-800">{kycStatus.kycRejectionReason}</p>
                  </div>
                )}

                {kycStatus?.kycVerifiedAt && (
                  <p className="text-sm text-emerald-700 mt-3">
                    Verified on: {new Date(kycStatus.kycVerifiedAt).toLocaleDateString('en-GB', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Document Type Selection */}
            <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
              <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
                <Upload className="w-6 h-6 text-amber-500" />
                Upload New Document
              </h3>

              <div className="space-y-6">
                {/* Document Type Cards */}
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-3">
                    Select Document Type
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DOCUMENT_TYPES.map((type) => (
                      <button
                        key={type.value}
                        onClick={() => setSelectedType(type.value)}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${selectedType === type.value
                          ? 'border-amber-500 bg-amber-50 shadow-md'
                          : 'border-emerald-100 hover:border-emerald-300 bg-white'
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{type.icon}</span>
                          <div className="flex-1">
                            <p className={`font-semibold mb-1 ${selectedType === type.value ? 'text-amber-900' : 'text-emerald-900'
                              }`}>
                              {type.label}
                            </p>
                            <p className="text-xs text-emerald-700">{type.desc}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* File Upload Area */}
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-3">
                    Upload File (PDF, JPG, PNG - Max 10MB)
                  </label>

                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragActive
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-emerald-300 hover:border-amber-400 bg-emerald-50'
                      }`}
                  >
                    <input
                      id="file-input"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileSelect}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />

                    <Upload className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-amber-500' : 'text-emerald-600'
                      }`} />

                    {selectedFile ? (
                      <div className="space-y-2">
                        <p className="text-lg font-semibold text-emerald-900">{selectedFile.name}</p>
                        <p className="text-sm text-emerald-700">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                            if (document.getElementById('file-input')) {
                              (document.getElementById('file-input') as HTMLInputElement).value = '';
                            }
                          }}
                          className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                          Remove file
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-lg font-semibold text-emerald-900 mb-2">
                          Drop your file here or click to browse
                        </p>
                        <p className="text-sm text-emerald-700">
                          Supported formats: PDF, JPG, PNG
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Upload Button */}
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || !selectedType || uploading}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed py-6 text-lg"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Uploading...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Upload className="w-5 h-5" />
                      Upload Document
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  )}
                </Button>
              </div>
            </div>

            {/* Uploaded Documents */}
            <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
              <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
                <FileText className="w-6 h-6 text-amber-500" />
                Your Documents
              </h3>

              {!kycStatus || kycStatus.documents.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                    <FileText className="w-10 h-10 text-emerald-600" />
                  </div>
                  <p className="text-emerald-700 text-lg">No documents uploaded yet</p>
                  <p className="text-sm text-emerald-600 mt-2">Upload your first document to start the verification process</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {kycStatus.documents.map((doc) => {
                    const docStatusConfig = DOCUMENT_STATUS_CONFIG[doc.status];
                    const DocStatusIcon = docStatusConfig.icon;

                    return (
                      <div
                        key={doc.id}
                        className="flex items-center gap-4 p-5 border-2 border-emerald-100 rounded-xl hover:border-emerald-300 transition-all"
                      >
                        <div className="p-3 bg-emerald-50 rounded-lg">
                          <FileText className="w-6 h-6 text-emerald-600" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-emerald-900 truncate">{doc.fileName}</p>
                          <p className="text-sm text-emerald-700">
                            {DOCUMENT_TYPES.find((t) => t.value === doc.documentType)?.label || doc.documentType}
                          </p>
                          <p className="text-xs text-emerald-600 mt-1">
                            Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                          {doc.rejectionReason && (
                            <p className="text-xs text-red-600 mt-1 font-medium">
                              Reason: {doc.rejectionReason}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              setImageLoadError(false);
                              setViewingDoc({
                                url: getDocViewUrl(doc.id),
                                type: doc.documentType,
                                name: doc.fileName,
                                mimeType: doc.mimeType || 'application/octet-stream',
                              });
                            }}
                            className="inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
                          >
                            View <Eye className="w-3.5 h-3.5 ml-1" />
                          </button>
                          <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${docStatusConfig.bg} ${docStatusConfig.text}`}>
                            <DocStatusIcon className="w-4 h-4" />
                            {doc.status}
                          </span>

                          {doc.status !== 'APPROVED' && (
                            <button
                              onClick={() => handleDelete(doc.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete document"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Info Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Requirements */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl shadow-lg p-6 sticky top-8">
              <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                Verification Requirements
              </h4>
              <ul className="space-y-3 text-sm text-blue-800">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Upload clear, readable documents</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Required: ID Proof + Address Proof</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Documents must be valid and not expired</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Review time: 1-3 business days</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>You'll be notified via email</span>
                </li>
              </ul>
            </div>

            {/* Help */}
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl shadow-lg p-6">
              <h4 className="font-bold text-emerald-900 mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-emerald-600" />
                Need Help?
              </h4>
              <p className="text-sm text-emerald-800 mb-4">
                If you have questions about the verification process, our support team is here to help.
              </p>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                Contact Support
              </Button>
            </div>
          </div>
        </div>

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
                  <iframe
                    src={viewingDoc.url}
                    title={viewingDoc.name}
                    className="w-full h-full min-h-[60vh] border-0 bg-white"
                  />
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
      </div>
    </AccountLayout>
  );
}
