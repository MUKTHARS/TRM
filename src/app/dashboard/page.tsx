'use client';

import { useEffect, useState } from 'react';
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
  Clock
} from 'lucide-react';
import { toast } from 'react-hot-toast';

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
}

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  useAuthGuard([UserRole.ADMIN, UserRole.STAFF, UserRole.MANAGER]);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/dashboard/admin');
      setStats(response.data.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!stats) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-emerald-700">No data available</p>
        </div>
      </DashboardLayout>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats.userRoles?.total || stats.totalCustomers.total,
      subtitle: `${stats.totalCustomers.active} active customers`,
      icon: Users,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
    },
    {
      title: 'KYC Pending',
      value: stats.kycPending,
      subtitle: 'Requires review',
      icon: AlertCircle,
      color: 'bg-amber-500',
      textColor: 'text-amber-600',
    },
    {
      title: 'Buy Orders',
      value: stats.totalOrders?.total || 0,
      subtitle: `${stats.totalOrders?.pending || 0} pending`,
      icon: ShoppingCart,
      color: 'bg-green-500',
      textColor: 'text-green-600',
    },
    {
      title: 'Sell Orders',
      value: stats.totalSellOrders?.total || 0,
      subtitle: `${stats.totalSellOrders?.pending || 0} pending`,
      icon: Package,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
    },
    {
      title: 'Refining Orders',
      value: stats.totalRefiningOrders?.total || 0,
      subtitle: `${stats.totalRefiningOrders?.pending || 0} pending`,
      icon: FileText,
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">Dashboard Overview</h1>
          <p className="text-emerald-700 mt-1">Welcome back! Here's what's happening today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md p-6 border border-emerald-100 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-emerald-700 mb-1">{card.title}</p>
                    <p className="text-3xl font-bold text-emerald-900">{card.value}</p>
                    <p className="text-xs text-emerald-600 mt-1">{card.subtitle}</p>
                  </div>
                  <div className={`${card.color} p-3 rounded-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* User Distribution */}
        {stats.userRoles && (
          <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
            <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center">
              <Users className="mr-2 h-5 w-5 text-blue-600" />
              User Distribution
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase font-semibold">Admin</p>
                <p className="text-2xl font-bold text-gray-800">{stats.userRoles.admin}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase font-semibold">Staff</p>
                <p className="text-2xl font-bold text-gray-800">{stats.userRoles.staff}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase font-semibold">Manager</p>
                <p className="text-2xl font-bold text-gray-800">{stats.userRoles.manager}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase font-semibold">Customer</p>
                <p className="text-2xl font-bold text-gray-800">{stats.userRoles.customer}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 uppercase font-semibold">Guest</p>
                <p className="text-2xl font-bold text-gray-800">{stats.userRoles.guest}</p>
              </div>
            </div>
          </div>
        )}

        {/* Order Status Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Buy Orders */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
            <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center">
              <ShoppingCart className="mr-2 h-5 w-5 text-green-600" />
              Buy Orders
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Pending</span>
                <span className="font-semibold text-emerald-900">{stats.totalOrders?.pending || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Processing</span>
                <span className="font-semibold text-emerald-900">{stats.totalOrders?.processing || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Completed</span>
                <span className="font-semibold text-emerald-900">{stats.totalOrders?.completed || 0}</span>
              </div>
            </div>
          </div>

          {/* Sell Orders */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
            <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center">
              <Package className="mr-2 h-5 w-5 text-purple-600" />
              Sell Orders
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Pending</span>
                <span className="font-semibold text-emerald-900">{stats.totalSellOrders?.pending || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Processing</span>
                <span className="font-semibold text-emerald-900">{stats.totalSellOrders?.processing || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Completed</span>
                <span className="font-semibold text-emerald-900">{stats.totalSellOrders?.completed || 0}</span>
              </div>
            </div>
          </div>

          {/* Refining Orders */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
            <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center">
              <FileText className="mr-2 h-5 w-5 text-indigo-600" />
              Refining Orders
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Pending</span>
                <span className="font-semibold text-emerald-900">{stats.totalRefiningOrders?.pending || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Processing</span>
                <span className="font-semibold text-emerald-900">{stats.totalRefiningOrders?.processing || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-emerald-700">Completed</span>
                <span className="font-semibold text-emerald-900">{stats.totalRefiningOrders?.completed || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
          <h3 className="text-lg font-semibold text-emerald-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a
              href="/dashboard/kyc"
              className="p-4 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-center"
            >
              <AlertCircle className="h-6 w-6 text-amber-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-900">Review KYC</p>
            </a>
            <a
              href="/dashboard/orders"
              className="p-4 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-center"
            >
              <ShoppingCart className="h-6 w-6 text-green-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-900">Manage Orders</p>
            </a>
            <a
              href="/dashboard/users"
              className="p-4 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-center"
            >
              <Users className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-900">Manage Users</p>
            </a>
            <a
              href="/dashboard/inventory"
              className="p-4 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-center"
            >
              <Package className="h-6 w-6 text-purple-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-900">Inventory</p>
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
