'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { FileText, Search, Eye } from 'lucide-react';

interface RefiningOrder {
  id: string;
  orderNumber: string;
  status: string;
  metalType: string;
  estimatedWeight: number;
  createdAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export default function RefiningOrdersPage() {
  useAuthGuard([UserRole.ADMIN, UserRole.STAFF, UserRole.MANAGER]);
  
  const [orders, setOrders] = useState<RefiningOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    metalType: '',
    search: '',
    page: 1,
    limit: 20,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    fetchOrders();
  }, [filters]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      // Note: This endpoint needs to be created in the backend
      // For now, we'll use the refining quotes endpoint
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.metalType) params.append('metalType', filters.metalType);
      if (filters.search) params.append('search', filters.search);
      params.append('page', filters.page.toString());
      params.append('limit', filters.limit.toString());

      const response = await apiClient.get(`/refining/quotes?${params.toString()}`);
      // Transform quotes to orders format (in production, use actual orders endpoint)
      const quotes = response.data.data.quotes || [];
      setOrders(quotes.map((quote: any) => ({
        id: quote.id,
        orderNumber: quote.quoteNumber,
        status: quote.status,
        metalType: quote.metalType,
        estimatedWeight: quote.estimatedWeight,
        createdAt: quote.createdAt,
        user: {
          id: '',
          email: quote.customerEmail,
          firstName: quote.customerName.split(' ')[0] || '',
          lastName: quote.customerName.split(' ').slice(1).join(' ') || '',
        },
      })));
      setPagination(response.data.data.pagination || pagination);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load refining orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      REVIEWED: 'bg-blue-100 text-blue-800',
      QUOTED: 'bg-purple-100 text-purple-800',
      ACCEPTED: 'bg-indigo-100 text-indigo-800',
      IN_PROCESS: 'bg-orange-100 text-orange-800',
      COMPLETED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      CANCELLED: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-emerald-900">Refining Orders</h1>
            <p className="text-emerald-700 mt-1">Manage refining service orders</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-emerald-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-emerald-400" />
                <input
                  type="text"
                  placeholder="Order number, customer..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                  className="pl-10 w-full border border-emerald-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-emerald-700 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
                className="w-full border border-emerald-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="REVIEWED">Reviewed</option>
                <option value="QUOTED">Quoted</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="IN_PROCESS">In Process</option>
                <option value="COMPLETED">Completed</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-emerald-700 mb-2">Metal Type</label>
              <select
                value={filters.metalType}
                onChange={(e) => setFilters({ ...filters, metalType: e.target.value, page: 1 })}
                className="w-full border border-emerald-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              >
                <option value="">All Metals</option>
                <option value="GOLD">Gold</option>
                <option value="SILVER">Silver</option>
                <option value="PLATINUM">Platinum</option>
                <option value="PALLADIUM">Palladium</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ ...filters, status: '', metalType: '', search: '', page: 1 })}
                className="w-full px-4 py-2 border border-emerald-200 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-lg shadow-md border border-emerald-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
              <p className="text-emerald-700">No refining orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-emerald-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">Order Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">Metal Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">Estimated Weight</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-emerald-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-emerald-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-emerald-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-emerald-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                        {order.user.firstName} {order.user.lastName}
                        <br />
                        <span className="text-xs text-emerald-600">{order.user.email}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                        {order.metalType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                        {order.estimatedWeight} oz
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Link
                          href={`/dashboard/quotes/${order.id}`}
                          className="text-amber-600 hover:text-amber-700 flex items-center"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="bg-emerald-50 px-6 py-4 flex items-center justify-between border-t border-emerald-100">
              <div className="text-sm text-emerald-700">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} orders
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                  disabled={filters.page === 1}
                  className="px-4 py-2 border border-emerald-200 rounded-lg text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                  disabled={filters.page >= pagination.totalPages}
                  className="px-4 py-2 border border-emerald-200 rounded-lg text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}



