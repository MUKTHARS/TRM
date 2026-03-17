"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import {
  Users,
  ShoppingCart,
  FileText,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  PoundSterling,
  Briefcase,
  Clock
} from "lucide-react";

interface RecentActivityItem {
  id: string;
  type: string;
  message: string;
  amount: number;
  status: string;
  timestamp: string;
}

interface DashboardStats {
  totalCustomers: {
    active: number;
    inactive: number;
    total: number;
  };
  kycPending: number;
  totalOrders: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  totalSellOrders: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  totalRefiningOrders: {
    pending: number;
    processing: number;
    completed: number;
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
  financials?: {
    revenue: number;
    payouts: number;
    refiningFees: number;
  };
  recentActivity?: RecentActivityItem[];
}

export default function AdminAnalyticsDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const response = await apiClient.get<DashboardStats>('/dashboard/admin');
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard stats", error);
    } finally {
      setLoading(false);
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-lg"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-64 bg-gray-100 rounded-lg lg:col-span-2"></div>
          <div className="h-64 bg-gray-100 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8 text-center bg-red-50 rounded-xl border border-red-100 text-red-600">
        Failed to load dashboard statistics.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-sm text-gray-500 mt-1">Real-time platform performance metrics</p>
        </div>
        <div className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-md border border-gray-200">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 hover:border-emerald-300 transition-colors group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Revenue</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency(stats.financials?.revenue || 0)}
              </h3>
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-md group-hover:bg-emerald-100 transition-colors">
              <PoundSterling className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-xs">
            <span className="text-gray-500">Includes product sales & refining fees</span>
          </div>
        </div>

        {/* Total Payouts */}
        <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 hover:border-purple-300 transition-colors group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Payouts</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency(stats.financials?.payouts || 0)}
              </h3>
            </div>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-md group-hover:bg-purple-100 transition-colors">
              <ArrowDownRight className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-xs">
            <span className="text-gray-500">Capital deployed for buybacks</span>
          </div>
        </div>

        {/* Action Items (KYC) */}
        <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 hover:border-yellow-300 transition-colors group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">KYC Pending</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{stats.kycPending}</h3>
            </div>
            <div className="p-2 bg-yellow-50 text-yellow-600 rounded-md group-hover:bg-yellow-100 transition-colors">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${stats.kycPending > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
              {stats.kycPending > 0 ? 'Attention Required' : 'All Clear'}
            </span>
          </div>
        </div>

        {/* Active Customers */}
        <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 hover:border-blue-300 transition-colors group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Active Customers</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{stats.totalCustomers.active}</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-md group-hover:bg-blue-100 transition-colors">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-xs">
            <span className="text-gray-500">Total registered: {stats.totalCustomers.total}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Activity Feed */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Recent Transactions</h3>
            <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-medium">
                <tr>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Details</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recentActivity && stats.recentActivity.length > 0 ? stats.recentActivity.map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${activity.type === 'BUY_ORDER' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        activity.type === 'SELL_ORDER' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                          'bg-blue-50 text-blue-700 border-blue-100'
                        }`}>
                        {activity.type === 'BUY_ORDER' && <ShoppingCart className="w-3 h-3" />}
                        {activity.type === 'SELL_ORDER' && <TrendingUp className="w-3 h-3" />}
                        {activity.type === 'REFINING_ORDER' && <Activity className="w-3 h-3" />}
                        {activity.type.replace('_ORDER', '')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-medium truncate max-w-xs">{activity.message}</td>
                    <td className="px-6 py-4 font-mono text-gray-700">{formatCurrency(activity.amount)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${['COMPLETED', 'DELIVERED'].includes(activity.status) ? 'bg-green-100 text-green-800' :
                        ['PENDING'].includes(activity.status) ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                        {activity.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{formatDate(activity.timestamp)}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No recent activity found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operational Status (Right Column) */}
        <div className="space-y-6">
          {/* Order Status Breakdown */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-gray-400" />
              Operational Health
            </h3>

            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded border border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">Buy Orders</span>
                  <span className="text-xs text-gray-500">{stats.totalOrders.total} Total</span>
                </div>
                <div className="flex gap-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${(stats.totalOrders.completed / (stats.totalOrders.total || 1)) * 100}%` }}></div>
                  <div className="bg-yellow-400 h-full" style={{ width: `${(stats.totalOrders.pending / (stats.totalOrders.total || 1)) * 100}%` }}></div>
                </div>
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>{stats.totalOrders.completed} Completed</span>
                  <span>{stats.totalOrders.pending} Pending</span>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded border border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">Sell Orders</span>
                  <span className="text-xs text-gray-500">{stats.totalSellOrders.total} Total</span>
                </div>
                <div className="flex gap-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full" style={{ width: `${(stats.totalSellOrders.completed / (stats.totalSellOrders.total || 1)) * 100}%` }}></div>
                  <div className="bg-yellow-400 h-full" style={{ width: `${(stats.totalSellOrders.pending / (stats.totalSellOrders.total || 1)) * 100}%` }}></div>
                </div>
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>{stats.totalSellOrders.completed} Completed</span>
                  <span>{stats.totalSellOrders.pending} Pending</span>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded border border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">Refining</span>
                  <span className="text-xs text-gray-500">{stats.totalRefiningOrders.total} Total</span>
                </div>
                <div className="flex gap-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full" style={{ width: `${(stats.totalRefiningOrders.completed / (stats.totalRefiningOrders.total || 1)) * 100}%` }}></div>
                  <div className="bg-yellow-400 h-full" style={{ width: `${(stats.totalRefiningOrders.pending / (stats.totalRefiningOrders.total || 1)) * 100}%` }}></div>
                </div>
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>{stats.totalRefiningOrders.completed} Completed</span>
                  <span>{stats.totalRefiningOrders.pending} Pending</span>
                </div>
              </div>
            </div>
          </div>

          {/* User Stats Compact */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              User Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded bg-blue-50 text-blue-900">
                <div className="text-2xl font-bold">{stats.userRoles?.customer || 0}</div>
                <div className="text-xs font-medium uppercase opacity-70">Customers</div>
              </div>
              <div className="text-center p-3 rounded bg-gray-50 text-gray-900">
                <div className="text-2xl font-bold">{(stats.userRoles?.admin || 0) + (stats.userRoles?.staff || 0)}</div>
                <div className="text-xs font-medium uppercase opacity-70">Team</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

