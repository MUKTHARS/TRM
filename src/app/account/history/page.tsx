'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { History, ShoppingCart, Package, FileText, Search, Filter } from 'lucide-react';
import AccountLayout from '@/components/layout/AccountLayout';
import { PageLoader } from '@/components/ui/page-loader';

interface OrderHistory {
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
}

export default function OrderHistoryPage() {
  const { user } = useAuthStore();
  const [history, setHistory] = useState<OrderHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'buy' | 'sell' | 'refining'>('buy');

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/dashboard/customer');
      setHistory(response.data.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load order history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PROCESSING: 'bg-blue-100 text-blue-800',
      SHIPPED: 'bg-purple-100 text-purple-800',
      DELIVERED: 'bg-green-100 text-green-800',
      COMPLETED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <AccountLayout>
        <PageLoader />
      </AccountLayout>
    );
  }

  return (
    <AccountLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">Order History</h1>
          <p className="text-emerald-700 mt-1">View all your past and current orders</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md border border-emerald-100">
          <div className="border-b border-emerald-100">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('buy')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'buy'
                  ? 'border-amber-500 text-amber-600'
                  : 'border-transparent text-emerald-700 hover:text-emerald-900 hover:border-emerald-300'
                  }`}
              >
                <ShoppingCart className="inline h-4 w-4 mr-2" />
                Buy Orders ({history?.buyOrders.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('sell')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'sell'
                  ? 'border-amber-500 text-amber-600'
                  : 'border-transparent text-emerald-700 hover:text-emerald-900 hover:border-emerald-300'
                  }`}
              >
                <Package className="inline h-4 w-4 mr-2" />
                Sell Orders ({history?.sellOrders.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('refining')}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'refining'
                  ? 'border-amber-500 text-amber-600'
                  : 'border-transparent text-emerald-700 hover:text-emerald-900 hover:border-emerald-300'
                  }`}
              >
                <FileText className="inline h-4 w-4 mr-2" />
                Refining Orders ({history?.refiningOrders.length || 0})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Buy Orders Tab */}
            {activeTab === 'buy' && (
              <div>
                {!history?.buyOrders || history.buyOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
                    <p className="text-emerald-700">No buy orders yet</p>
                    <Link
                      href="/products"
                      className="mt-4 inline-block text-amber-600 hover:text-amber-700 font-medium"
                    >
                      Browse Products →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.buyOrders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/account/orders/${order.id}`}
                        className="block p-4 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-emerald-900">{order.orderNumber}</p>
                            <p className="text-sm text-emerald-600">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-emerald-900">${order.totalAmount.toFixed(2)}</p>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sell Orders Tab */}
            {activeTab === 'sell' && (
              <div>
                {!history?.sellOrders || history.sellOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
                    <p className="text-emerald-700">No sell orders yet</p>
                    <Link
                      href="/sell/request"
                      className="mt-4 inline-block text-amber-600 hover:text-amber-700 font-medium"
                    >
                      Create Sell Order →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.sellOrders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/account/sell-orders/${order.id}`}
                        className="block p-4 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-emerald-900">{order.orderNumber}</p>
                            <p className="text-sm text-emerald-600">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            {order.finalPrice && (
                              <p className="font-semibold text-emerald-900">${order.finalPrice.toFixed(2)}</p>
                            )}
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                              {order.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Refining Orders Tab */}
            {activeTab === 'refining' && (
              <div>
                {!history?.refiningOrders || history.refiningOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
                    <p className="text-emerald-700">No refining orders yet</p>
                    <Link
                      href="/services/refining"
                      className="mt-4 inline-block text-amber-600 hover:text-amber-700 font-medium"
                    >
                      Request Refining Service →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.refiningOrders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/account/refining-orders/${order.id}`}
                        className="block p-4 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition-colors"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-emerald-900">{order.orderNumber}</p>
                            <p className="text-sm text-emerald-600">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                              {order.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AccountLayout>
  );
}



