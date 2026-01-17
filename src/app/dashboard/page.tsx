'use client';

import { useEffect, useState, useRef } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient } from '@/lib/api';
import {
  Users,
  ShoppingCart,
  Package,
  FileText,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Clock,
  Activity,
  ArrowRight,
  Wallet,
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

interface DashboardStats {
  totalCustomers: {
    active: number;
    inactive: number;
    total: number;
  };
  userRoles?: {
    admin: number;
    staff: number;
    manager: number;
    customer: number;
    guest: number;
    total: number;
  };
  kycPending: number;
  totalOrders?: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  totalSellOrders?: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  totalRefiningOrders?: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  financials?: {
    revenue: number;
    payouts: number;
    refiningFees: number;
  };
  recentActivity?: Array<{
    id: string;
    type: string;
    message: string;
    amount?: number;
    status: string;
    timestamp: string;
  }>;
}

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  useAuthGuard([UserRole.ADMIN, UserRole.STAFF, UserRole.MANAGER]);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const isFetching = useRef(false);

  useEffect(() => {
    if (!isFetching.current) {
      isFetching.current = true;
      fetchStats();
    }
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/dashboard/admin');
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
      // Reset ref only if you want to allow re-fetching on remount, 
      // but strictly speaking for "once", we keep it or rely on component unmount.
      // However, since we are inside useEffect with [], the ref persists for the lifetime of component.
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mb-4"></div>
          <p className="text-emerald-600 font-medium animate-pulse">Loading dashboard insights...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!stats) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
          <div className="bg-emerald-50 p-4 rounded-full mb-4">
            <Activity className="h-8 w-8 text-emerald-500" />
          </div>
          <h3 className="text-xl font-semibold text-emerald-900">No Data Available</h3>
          <p className="text-emerald-600 mt-2">Could not retrieve dashboard statistics.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
            <p className="text-gray-500 mt-1">Real-time insights and platform performance.</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-100">
            <Clock className="w-4 h-4" />
            <span>Updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>

        {/* Financial Highlights */}
        {stats.financials && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white shadow-xl shadow-emerald-900/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <DollarSign className="w-24 h-24" />
              </div>
              <div className="relative z-10">
                <p className="text-emerald-100 font-medium mb-1">Total Revenue</p>
                <h3 className="text-3xl font-bold tracking-tight">{formatCurrency(stats.financials.revenue)}</h3>
                <div className="mt-4 flex items-center gap-2 text-emerald-100 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>+12.5% from last month</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg shadow-gray-200/50 relative overflow-hidden group hover:border-amber-200 transition-colors">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-gray-500 font-medium mb-1">Total Payouts</p>
                    <h3 className="text-3xl font-bold text-gray-900">{formatCurrency(stats.financials.payouts)}</h3>
                  </div>
                  <div className="bg-amber-100 p-2 rounded-lg">
                    <Wallet className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <span>Processed payments</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg shadow-gray-200/50 relative overflow-hidden group hover:border-indigo-200 transition-colors">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-gray-500 font-medium mb-1">Refining Fees</p>
                    <h3 className="text-3xl font-bold text-gray-900">{formatCurrency(stats.financials.refiningFees)}</h3>
                  </div>
                  <div className="bg-indigo-100 p-2 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <span>Service revenue</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/dashboard/users" className="group">
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  {stats.totalCustomers.active} Active
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.userRoles?.total || 0}</h3>
              <p className="text-sm text-gray-500">Total Users</p>
            </div>
          </Link>

          <Link href="/dashboard/kyc" className="group">
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full relative overflow-hidden">
              {stats.kycPending > 0 && (
                <div className="absolute top-0 right-0 w-2 h-2 bg-amber-500 rounded-bl-full" />
              )}
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-amber-50 rounded-lg group-hover:bg-amber-100 transition-colors">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                </div>
                {stats.kycPending > 0 && (
                  <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-full animate-pulse">
                    Action Needed
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.kycPending}</h3>
              <p className="text-sm text-gray-500">Pending KYC Approvals</p>
            </div>
          </Link>

          <Link href="/dashboard/orders" className="group">
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-emerald-50 rounded-lg group-hover:bg-emerald-100 transition-colors">
                  <ShoppingCart className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                  {stats.totalOrders?.pending} New
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalOrders?.total || 0}</h3>
              <p className="text-sm text-gray-500">Total Buy Orders</p>
            </div>
          </Link>

          <Link href="/dashboard/sell-orders" className="group">
            <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-purple-50 rounded-lg group-hover:bg-purple-100 transition-colors">
                  <Package className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-1 rounded-full">
                  {stats.totalSellOrders?.pending} New
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalSellOrders?.total || 0}</h3>
              <p className="text-sm text-gray-500">Total Sell Orders</p>
            </div>
          </Link>
        </div>

        {/* Content Split: Activity & Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Recent Activity Feed */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
              <Link href="/dashboard/audit" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                View All
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {stats.recentActivity && stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((activity, idx) => (
                  <div key={idx} className="p-4 hover:bg-gray-50 transition-colors flex items-start gap-4">
                    <div className={`p-2 rounded-full flex-shrink-0 mt-1 ${activity.type === 'BUY_ORDER' ? 'bg-emerald-100 text-emerald-600' :
                      activity.type === 'SELL_ORDER' ? 'bg-purple-100 text-purple-600' :
                        'bg-indigo-100 text-indigo-600'
                      }`}>
                      {activity.type === 'BUY_ORDER' ? <ShoppingCart className="w-4 h-4" /> :
                        activity.type === 'SELL_ORDER' ? <Package className="w-4 h-4" /> :
                          <FileText className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {activity.message}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>{formatDate(activity.timestamp)}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span className={`font-medium ${activity.status === 'COMPLETED' || activity.status === 'DELIVERED' ? 'text-emerald-600' :
                          activity.status === 'PENDING' ? 'text-amber-500' : 'text-gray-500'
                          }`}>
                          {activity.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                    {activity.amount && (
                      <div className="text-sm font-bold text-gray-900">
                        {formatCurrency(activity.amount)}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">No recent activity recorded.</div>
              )}
            </div>
          </div>

          {/* Quick Stats Column */}
          <div className="space-y-6">

            {/* User Roles Card */}
            {stats.userRoles && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">User Composition</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-sm text-gray-600">Customers</span>
                    </div>
                    <span className="font-semibold text-gray-900">{stats.userRoles.customer}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-sm text-gray-600">Staff</span>
                    </div>
                    <span className="font-semibold text-gray-900">{stats.userRoles.staff}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                      <span className="text-sm text-gray-600">Admin/Managers</span>
                    </div>
                    <span className="font-semibold text-gray-900">{stats.userRoles.admin + stats.userRoles.manager}</span>
                  </div>

                  <div className="pt-4 mt-2 border-t border-gray-100">
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden flex">
                      <div style={{ width: `${(stats.userRoles.customer / stats.userRoles.total) * 100}%` }} className="bg-emerald-500 h-full" />
                      <div style={{ width: `${(stats.userRoles.staff / stats.userRoles.total) * 100}%` }} className="bg-blue-500 h-full" />
                      <div style={{ width: `${((stats.userRoles.admin + stats.userRoles.manager) / stats.userRoles.total) * 100}%` }} className="bg-purple-500 h-full" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link href="/dashboard/products/new" className="flex items-center justify-between p-3 rounded-lg bg-white/10 hover:bg-white/20 transition-colors group">
                  <span className="text-sm font-medium">Add Product</span>
                  <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                </Link>
                <Link href="/dashboard/users/new" className="flex items-center justify-between p-3 rounded-lg bg-white/10 hover:bg-white/20 transition-colors group">
                  <span className="text-sm font-medium">Create User</span>
                  <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                </Link>
                <Link href="/dashboard/settings" className="flex items-center justify-between p-3 rounded-lg bg-white/10 hover:bg-white/20 transition-colors group">
                  <span className="text-sm font-medium">System Settings</span>
                  <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
