'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import {
  ShoppingCart,
  Package,
  FileText,
  Shield,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface CustomerStats {
  buyOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
  }>;
  sellOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    finalPrice: number | null;
    createdAt: string;
  }>;
  refiningOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    createdAt: string;
  }>;
  summary: {
    totalBuyOrders: number;
    totalSellOrders: number;
    totalRefiningOrders: number;
  };
}

export default function CustomerDashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/dashboard/customer');
      setStats(response.data.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const getKYCStatusColor = (status?: string) => {
    switch (status) {
      case 'VERIFIED':
        return 'text-green-600 bg-green-50';
      case 'UNDER_REVIEW':
        return 'text-amber-600 bg-amber-50';
      case 'REJECTED':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getKYCStatusIcon = (status?: string) => {
    switch (status) {
      case 'VERIFIED':
        return <CheckCircle className="h-5 w-5" />;
      case 'UNDER_REVIEW':
        return <Clock className="h-5 w-5" />;
      case 'REJECTED':
        return <AlertCircle className="h-5 w-5" />;
      default:
        return <Shield className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-emerald-900">My Dashboard</h1>
        <p className="text-emerald-700 mt-1">Welcome back, {user?.firstName}!</p>
      </div>

      {/* KYC Status Card */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-emerald-900 mb-2">KYC Verification Status</h2>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${getKYCStatusColor(user?.kycStatus)}`}>
              {getKYCStatusIcon(user?.kycStatus)}
              <span className="font-medium">
                {user?.kycStatus === 'VERIFIED' ? 'Verified' :
                 user?.kycStatus === 'UNDER_REVIEW' ? 'Under Review' :
                 user?.kycStatus === 'REJECTED' ? 'Rejected' :
                 'Pending'}
              </span>
            </div>
            {user?.kycStatus !== 'VERIFIED' && (
              <p className="text-sm text-emerald-700 mt-2">
                {user?.kycStatus === 'PENDING' && 'Please upload your KYC documents to start trading.'}
                {user?.kycStatus === 'UNDER_REVIEW' && 'Your documents are being reviewed. We\'ll notify you once verified.'}
                {user?.kycStatus === 'REJECTED' && 'Your KYC was rejected. Please review and resubmit your documents.'}
              </p>
            )}
          </div>
          <Link
            href="/account/kyc"
            className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
          >
            {user?.kycStatus === 'VERIFIED' ? 'View Documents' : 'Upload Documents'}
          </Link>
        </div>
      </div>

      {/* Stats Summary */}
      {stats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-700 mb-1">Buy Orders</p>
                  <p className="text-3xl font-bold text-emerald-900">{stats.summary.totalBuyOrders}</p>
                </div>
                <ShoppingCart className="h-8 w-8 text-green-600" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-700 mb-1">Sell Orders</p>
                  <p className="text-3xl font-bold text-emerald-900">{stats.summary.totalSellOrders}</p>
                </div>
                <Package className="h-8 w-8 text-purple-600" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-700 mb-1">Refining Orders</p>
                  <p className="text-3xl font-bold text-emerald-900">{stats.summary.totalRefiningOrders}</p>
                </div>
                <FileText className="h-8 w-8 text-indigo-600" />
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Recent Buy Orders */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
              <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center">
                <ShoppingCart className="mr-2 h-5 w-5 text-green-600" />
                Recent Buy Orders
              </h3>
              {stats.buyOrders.length > 0 ? (
                <div className="space-y-3">
                  {stats.buyOrders.slice(0, 5).map((order) => (
                    <Link
                      key={order.id}
                      href={`/account/orders/${order.id}`}
                      className="block p-3 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-emerald-900">{order.orderNumber}</span>
                        <span className="text-sm text-emerald-700">${order.totalAmount.toFixed(2)}</span>
                      </div>
                      <span className="text-xs text-emerald-600">{order.status}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-emerald-600">No buy orders yet</p>
              )}
              <Link
                href="/account/orders"
                className="mt-4 text-sm text-amber-600 hover:text-amber-700 font-medium"
              >
                View all →
              </Link>
            </div>

            {/* Recent Sell Orders */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
              <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center">
                <Package className="mr-2 h-5 w-5 text-purple-600" />
                Recent Sell Orders
              </h3>
              {stats.sellOrders.length > 0 ? (
                <div className="space-y-3">
                  {stats.sellOrders.slice(0, 5).map((order) => (
                    <Link
                      key={order.id}
                      href={`/account/sell-orders/${order.id}`}
                      className="block p-3 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-emerald-900">{order.orderNumber}</span>
                        {order.finalPrice && (
                          <span className="text-sm text-emerald-700">${order.finalPrice.toFixed(2)}</span>
                        )}
                      </div>
                      <span className="text-xs text-emerald-600">{order.status}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-emerald-600">No sell orders yet</p>
              )}
              <Link
                href="/account/sell-orders"
                className="mt-4 text-sm text-amber-600 hover:text-amber-700 font-medium"
              >
                View all →
              </Link>
            </div>

            {/* Recent Refining Orders */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
              <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center">
                <FileText className="mr-2 h-5 w-5 text-indigo-600" />
                Recent Refining Orders
              </h3>
              {stats.refiningOrders.length > 0 ? (
                <div className="space-y-3">
                  {stats.refiningOrders.slice(0, 5).map((order) => (
                    <Link
                      key={order.id}
                      href={`/account/refining-orders/${order.id}`}
                      className="block p-3 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-emerald-900">{order.orderNumber}</span>
                      </div>
                      <span className="text-xs text-emerald-600">{order.status}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-emerald-600">No refining orders yet</p>
              )}
              <Link
                href="/account/refining-orders"
                className="mt-4 text-sm text-amber-600 hover:text-amber-700 font-medium"
              >
                View all →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}



