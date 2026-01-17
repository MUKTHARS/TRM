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
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface DashboardStats {
  totalCustomers: {
    active: number;
    inactive: number;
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

export default function StaffDashboardPage() {
  useAuthGuard([UserRole.STAFF]);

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
      title: 'Total Customers',
      value: stats.totalCustomers.total,
      subtitle: `${stats.totalCustomers.active} active`,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      title: 'KYC Pending',
      value: stats.kycPending,
      subtitle: 'Requires review',
      icon: AlertCircle,
      color: 'bg-amber-500',
    },
    {
      title: 'Buy Orders',
      value: stats.totalOrders?.total || 0,
      subtitle: `${stats.totalOrders?.pending || 0} pending`,
      icon: ShoppingCart,
      color: 'bg-green-500',
    },
    {
      title: 'Sell Orders',
      value: stats.totalSellOrders?.total || 0,
      subtitle: `${stats.totalSellOrders?.pending || 0} pending`,
      icon: Package,
      color: 'bg-purple-500',
    },
    {
      title: 'Refining Orders',
      value: stats.totalRefiningOrders?.total || 0,
      subtitle: `${stats.totalRefiningOrders?.pending || 0} pending`,
      icon: FileText,
      color: 'bg-indigo-500',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">Staff Dashboard</h1>
          <p className="text-emerald-700 mt-1">Manage orders and customer requests</p>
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
              href="/dashboard/sell-orders"
              className="p-4 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-center"
            >
              <Package className="h-6 w-6 text-purple-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-900">Sell Orders</p>
            </a>
            <a
              href="/dashboard/quotes"
              className="p-4 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-center"
            >
              <FileText className="h-6 w-6 text-indigo-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-900">Quotes</p>
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}



