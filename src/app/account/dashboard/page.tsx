'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import AccountLayout from '@/components/layout/AccountLayout';
import { PageLoader } from '@/components/ui/page-loader';
import {
  ShoppingCart,
  Package,
  FileText,
  Shield,
  CheckCircle,
  Clock,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Eye,
  Calendar,
  Activity,
  PoundSterling,
} from 'lucide-react';

interface DashboardSellOrder {
  id: string;
  orderNumber: string;
  status: string;
  finalPrice: number | null;
  quotedPrice?: number | null;
  createdAt: string;
  items?: Array<{
    id: string;
    description: string;
    estimatedValue?: number;
    weight: number;
    notes?: string;
  }>;
}

interface CustomerDashboardStats {
  buyOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
  }>;
  sellOrders: DashboardSellOrder[];
  refiningOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    finalNetValue?: number | null;
    createdAt: string;
  }>;
  summary: {
    totalBuyOrders: number;
    totalSellOrders: number;
    totalRefiningOrders: number;
  };
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
  PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
  PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
  CONFIRMED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
  DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
  REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
  ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Activity },
  RECEIVED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
};

// Extract estimated value from item notes - SAME LOGIC AS DETAILS PAGE
const extractEstimatedValueFromNotes = (notes: string | null): number => {
  if (!notes) return 0;
  
  // Try to extract estimated value from item notes - SAME REGEX AS DETAILS PAGE
  const match = notes.match(/Estimated Value: £?(\d+(?:\.\d+)?)/i) || 
                notes.match(/Estimated Value: \$?(\d+(?:\.\d+)?)/i);
  if (match && match[1]) {
    return parseFloat(match[1]);
  }
  return 0;
};

export default function CustomerDashboardPage() {
  const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
  const [stats, setStats] = useState<CustomerDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'buy' | 'sell' | 'refine'>('overview');
  const [sellOrders, setSellOrders] = useState<DashboardSellOrder[]>([]);
  const [loadingSellOrders, setLoadingSellOrders] = useState(false);

  useEffect(() => {
    if (user && !isChecking) {
      fetchStats();
      fetchSellOrders();
    }
  }, [user, isChecking]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/dashboard/customer');
      const statsData = response.data?.data || response.data;
      setStats(statsData);
    } catch (error: any) {
      console.error('Error fetching dashboard stats:', error);
      toast.error(error.response?.data?.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchSellOrders = async () => {
    try {
      setLoadingSellOrders(true);
      const response = await apiClient.get('/sell-orders');
      console.log('Sell orders API response:', response.data);
      
      // Handle different response structures
      let ordersData: any[] = [];
      
      if (Array.isArray(response.data)) {
        ordersData = response.data;
      } else if (response.data?.data) {
        ordersData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
      } else if (response.data?.orders) {
        ordersData = response.data.orders;
      } else if (response.data?.data?.orders) {
        ordersData = response.data.data.orders;
      } else {
        ordersData = [];
      }
      
      console.log('Processed sell orders for dashboard:', ordersData);
      
      // Transform to DashboardSellOrder format WITH ITEM ESTIMATED VALUES
      const transformedOrders: DashboardSellOrder[] = ordersData.map((order: any) => {
        // Calculate total estimated value from items - SAME AS DETAILS PAGE
        let totalEstimatedValue = 0;
        
        if (order.items && Array.isArray(order.items)) {
          const itemsWithValues = order.items.map((item: any) => {
            // SAME LOGIC AS DETAILS PAGE
            let estimatedValue = 0;
            
            // Try to extract estimated value from item notes
            if (item.notes) {
              const match = item.notes.match(/Estimated Value: £?(\d+(?:\.\d+)?)/i) || 
                            item.notes.match(/Estimated Value: \$?(\d+(?:\.\d+)?)/i);
              if (match && match[1]) {
                estimatedValue = parseFloat(match[1]);
              }
            }
            
            // If no estimated value found in notes, check item properties
            if (!estimatedValue && item.estimatedValue) {
              estimatedValue = parseFloat(item.estimatedValue);
            }
            
            return {
              id: item.id,
              description: item.description,
              weight: parseFloat(item.weight) || 0,
              notes: item.notes || null,
              estimatedValue: estimatedValue
            };
          });
          
          // Calculate total estimated value - SAME AS DETAILS PAGE
          totalEstimatedValue = itemsWithValues.reduce((sum: number, item: any) => {
            return sum + (item.estimatedValue || 0);
          }, 0);
          
          return {
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            finalPrice: order.finalPrice ? parseFloat(order.finalPrice) : null,
            quotedPrice: totalEstimatedValue || parseFloat(order.quotedPrice) || 0, // Use calculated estimated value
            createdAt: order.createdAt,
            items: itemsWithValues
          };
        }
        
        return {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          finalPrice: order.finalPrice ? parseFloat(order.finalPrice) : null,
          quotedPrice: order.quotedPrice ? parseFloat(order.quotedPrice) : null,
          createdAt: order.createdAt
        };
      });
      
      setSellOrders(transformedOrders);
    } catch (error: any) {
      console.error('Error fetching sell orders for dashboard:', error);
      toast.error('Failed to load sell orders');
    } finally {
      setLoadingSellOrders(false);
    }
  };

  const getKYCStatusConfig = (status?: string) => {
    const configs = {
      VERIFIED: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: CheckCircle },
      UNDER_REVIEW: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: Clock },
      REJECTED: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: AlertCircle },
      PENDING: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', icon: Shield },
    };
    return configs[status as keyof typeof configs] || configs.PENDING;
  };

  const getStatusBadge = (status: string) => {
    const config = (STATUS_COLORS[status] || STATUS_COLORS.PENDING)!;
    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
        <Icon className="w-3.5 h-3.5" />
        {status.replace('_', ' ')}
      </span>
    );
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Calculate sell order display value - SAME LOGIC AS DETAILS PAGE
  const calculateSellOrderValue = (order: DashboardSellOrder) => {
    if (order.finalPrice !== null && order.finalPrice !== undefined) {
      return {
        amount: order.finalPrice,
        formatted: formatCurrency(order.finalPrice),
        isFinal: true,
        label: 'Final Price'
      };
    } else {
      // Calculate estimated value from items - SAME AS DETAILS PAGE
      let totalEstimated = 0;
      if (order.items && Array.isArray(order.items)) {
        totalEstimated = order.items.reduce((sum: number, item: any) => {
          // SAME EXTRACTION LOGIC
          let estimatedValue = 0;
          
          if (item.estimatedValue) {
            estimatedValue = item.estimatedValue;
          } else if (item.notes) {
            estimatedValue = extractEstimatedValueFromNotes(item.notes);
          }
          
          return sum + estimatedValue;
        }, 0);
      } else if (order.quotedPrice) {
        totalEstimated = order.quotedPrice;
      }
      
      return {
        amount: totalEstimated,
        formatted: totalEstimated > 0 ? formatCurrency(totalEstimated) : 'Pending evaluation',
        isFinal: false,
        label: 'Estimated Value'
      };
    }
  };

  // Format currency value without symbol
  const formatCurrencyValue = (amount: number) => {
    return new Intl.NumberFormat('en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  if (loading || isChecking) {
    return (
      <AccountLayout>
        <PageLoader />
      </AccountLayout>
    );
  }

  const kycConfig = getKYCStatusConfig(user?.kycStatus);
  const KYCIcon = kycConfig.icon;

  // Use sellOrders from separate fetch if stats doesn't have them
  const displaySellOrders = sellOrders.length > 0 ? sellOrders : (stats?.sellOrders || []);
  const sellOrdersCount = displaySellOrders.length;

  return (
    <AccountLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-emerald-900 mb-2">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-lg text-emerald-700">
          Here's an overview of your trading activity
        </p>
      </div>

      {/* KYC Status Banner */}
      {user?.kycStatus !== 'VERIFIED' && (
        <div className={`${kycConfig.bg} border-2 ${kycConfig.border} rounded-2xl p-6 mb-8`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${kycConfig.bg} border-2 ${kycConfig.border}`}>
                <KYCIcon className={`w-6 h-6 ${kycConfig.text}`} />
              </div>
              <div>
                <h3 className={`text-lg font-bold ${kycConfig.text} mb-1`}>
                  KYC Verification {user?.kycStatus === 'PENDING' ? 'Required' : user?.kycStatus?.replace('_', ' ')}
                </h3>
                <p className={`text-sm ${kycConfig.text}`}>
                  {user?.kycStatus === 'PENDING' && 'Complete your KYC verification to unlock all features'}
                  {user?.kycStatus === 'UNDER_REVIEW' && 'Your documents are being reviewed'}
                  {user?.kycStatus === 'REJECTED' && 'Please resubmit your documents'}
                </p>
              </div>
            </div>
            <Link
              href="/account/kyc"
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all flex items-center gap-2"
            >
              {user?.kycStatus === 'PENDING' ? 'Start Verification' : 'View Status'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <ShoppingCart className="w-6 h-6 text-green-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="text-sm font-semibold text-green-800 mb-1">Buy Orders</h3>
          <p className="text-3xl font-bold text-green-900 mb-2">{stats?.summary.totalBuyOrders || 0}</p>
          <Link href="#" onClick={() => setActiveTab('buy')} className="text-sm text-green-700 hover:text-green-800 font-medium flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="text-sm font-semibold text-purple-800 mb-1">Sell Orders</h3>
          <p className="text-3xl font-bold text-purple-900 mb-2">{sellOrdersCount}</p>
          <Link href="/account/sell-orders" onClick={() => setActiveTab('sell')} className="text-sm text-purple-700 hover:text-purple-800 font-medium flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="text-sm font-semibold text-blue-800 mb-1">Refining Orders</h3>
          <p className="text-3xl font-bold text-blue-900 mb-2">{stats?.summary.totalRefiningOrders || 0}</p>
          <Link href="#" onClick={() => setActiveTab('refine')} className="text-sm text-blue-700 hover:text-blue-800 font-medium flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 overflow-hidden">
        <div className="border-b border-emerald-100">
          <div className="flex gap-2 p-2">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'buy', label: 'Buy History', icon: ShoppingCart },
              { id: 'sell', label: 'Sell History', icon: Package },
              { id: 'refine', label: 'Refine History', icon: FileText },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
                  : 'text-emerald-700 hover:bg-emerald-50'
                  }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-8">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Recent Buy Orders */}
              {stats && stats.buyOrders.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-green-600" />
                    Recent Buy Orders
                  </h3>
                  <div className="space-y-3">
                    {stats.buyOrders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-green-300 transition-all">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="p-2 bg-green-50 rounded-lg">
                            <ShoppingCart className="w-5 h-5 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
                            <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-emerald-900">{formatCurrency(order.totalAmount)}</p>
                            {getStatusBadge(order.status)}
                          </div>
                        </div>
                        <Link
                          href={`/account/orders/${order.id}`}
                          className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-5 h-5" />
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Sell Orders */}
              {displaySellOrders.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-purple-600" />
                    Recent Sell Orders
                  </h3>
                  <div className="space-y-3">
                    {displaySellOrders.slice(0, 5).map((order) => {
                      const valueInfo = calculateSellOrderValue(order);
                      
                      return (
                        <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-purple-300 transition-all">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="p-2 bg-purple-50 rounded-lg">
                              <Package className="w-5 h-5 text-purple-600" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
                              <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                                <Calendar className="w-3 h-3" />
                                {formatDate(order.createdAt)}
                              </p>
                            </div>
                            <div className="text-right">
                              {/* Show value if available */}
                              {valueInfo.amount > 0 && (
                                <div className="mb-1">
                                  <p className={`font-bold ${valueInfo.isFinal ? 'text-emerald-900' : 'text-amber-800'} flex items-center justify-end gap-1`}>
                                    <PoundSterling className="w-4 h-4" />
                                    {formatCurrencyValue(valueInfo.amount)}
                                  </p>
                                  <p className="text-xs text-emerald-600">
                                    {valueInfo.isFinal ? 'Final Price' : 'Estimated Value'}
                                  </p>
                                </div>
                              )}
                              {getStatusBadge(order.status)}
                            </div>
                          </div>
                          <Link
                            href={`/account/sell-orders/${order.id}`}
                            className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <Eye className="w-5 h-5" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent Refining Orders */}
              {stats && stats.refiningOrders.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    Recent Refining Orders
                  </h3>
                  <div className="space-y-3">
                    {stats.refiningOrders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-blue-300 transition-all">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="p-2 bg-blue-50 rounded-lg">
                            <FileText className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
                            <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            {order.finalNetValue && (
                              <p className="font-bold text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
                            )}
                            {getStatusBadge(order.status)}
                          </div>
                        </div>
                        <Link
                          href={`/account/refining-orders/${order.id}`}
                          className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-5 h-5" />
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {(!stats || (stats.buyOrders.length === 0 && displaySellOrders.length === 0 && stats.refiningOrders.length === 0)) && (
                <div className="text-center py-16">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
                    <Activity className="w-12 h-12 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Activity Yet</h3>
                  <p className="text-emerald-700 mb-6 max-w-md mx-auto">
                    Start trading precious metals to see your activity here
                  </p>
                  <div className="flex flex-wrap gap-4 justify-center">
                    <Link
                      href="/products"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
                    >
                      Browse Products
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/sell"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg transition-all"
                    >
                      <Package className="w-4 h-4" />
                      Start Selling
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Buy History Tab */}
          {activeTab === 'buy' && (
            <div>
              <h3 className="text-2xl font-bold text-emerald-900 mb-6">Buy Order History</h3>
              {stats && stats.buyOrders.length > 0 ? (
                <div className="space-y-3">
                  {stats.buyOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-green-300 hover:shadow-md transition-all">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="p-3 bg-green-50 rounded-xl">
                          <ShoppingCart className="w-6 h-6 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
                          <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-right mr-4">
                          <p className="text-sm text-emerald-700 mb-1">Total Amount</p>
                          <p className="font-bold text-xl text-emerald-900">{formatCurrency(order.totalAmount)}</p>
                        </div>
                        <div>
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                      <Link
                        href={`/account/orders/${order.id}`}
                        className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <ShoppingCart className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
                  <p className="text-lg text-emerald-700">No buy orders yet</p>
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors mt-4"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Browse Products
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Sell History Tab */}
          {activeTab === 'sell' && (
            <div>
              <h3 className="text-2xl font-bold text-emerald-900 mb-6">Sell Order History</h3>
              {loadingSellOrders ? (
                <div className="text-center py-16">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                  <p className="text-emerald-700 mt-4">Loading sell orders...</p>
                </div>
              ) : displaySellOrders.length > 0 ? (
                <div className="space-y-3">
                  {displaySellOrders.map((order) => {
                    const valueInfo = calculateSellOrderValue(order);
                    
                    return (
                      <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-purple-300 hover:shadow-md transition-all">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="p-3 bg-purple-50 rounded-xl">
                            <Package className="w-6 h-6 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
                            <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="text-right mr-4">
                            {valueInfo.isFinal ? (
                              <>
                                <p className="text-sm text-emerald-700 mb-1">Final Price</p>
                                <p className="font-bold text-xl text-emerald-900 flex items-center justify-end gap-1">
                                  <PoundSterling className="w-5 h-5" />
                                  {formatCurrencyValue(valueInfo.amount)}
                                </p>
                              </>
                            ) : (
                              <>
                                <p className="text-sm text-amber-700 mb-1">Estimated Value</p>
                                <p className="font-bold text-xl text-amber-800 flex items-center justify-end gap-1">
                                  <PoundSterling className="w-5 h-5" />
                                  {formatCurrencyValue(valueInfo.amount)}
                                </p>
                              </>
                            )}
                          </div>
                          <div>
                            {getStatusBadge(order.status)}
                          </div>
                        </div>
                        <Link
                          href={`/account/sell-orders/${order.id}`}
                          className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Package className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Sell Orders Yet</h3>
                  <p className="text-emerald-700 mb-6 max-w-md mx-auto">
                    Start selling your precious metals to see your sell history here
                  </p>
                  <Link
                    href="/sell"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg transition-all"
                  >
                    <Package className="w-4 h-4" />
                    Start Selling
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Refine History Tab */}
          {activeTab === 'refine' && (
            <div>
              <h3 className="text-2xl font-bold text-emerald-900 mb-6">Refining Order History</h3>
              {stats && stats.refiningOrders.length > 0 ? (
                <div className="space-y-3">
                  {stats.refiningOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-blue-300 hover:shadow-md transition-all">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="p-3 bg-blue-50 rounded-xl">
                          <FileText className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
                          <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-right mr-4">
                          {order.finalNetValue ? (
                            <>
                              <p className="text-sm text-emerald-700 mb-1">Net Value</p>
                              <p className="font-bold text-xl text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
                            </>
                          ) : (
                            <p className="text-sm text-emerald-600">Pending assay</p>
                          )}
                        </div>
                        <div>
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                      <Link
                        href={`/account/refining-orders/${order.id}`}
                        className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <FileText className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
                  <p className="text-lg text-emerald-700">No refining orders yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AccountLayout>
  );
}



// 'use client';

// import { useEffect, useState } from 'react';
// import { useAuthStore } from '@/store/auth';
// import { useAuthGuard } from '@/lib/useAuthGuard';
// import { UserRole } from '@/types';
// import { apiClient } from '@/lib/api';
// import { toast } from 'react-hot-toast';
// import Link from 'next/link';
// import AccountLayout from '@/components/layout/AccountLayout';
// import { PageLoader } from '@/components/ui/page-loader';
// import {
//   ShoppingCart,
//   Package,
//   FileText,
//   Shield,
//   CheckCircle,
//   Clock,
//   AlertCircle,
//   TrendingUp,
//   ArrowRight,
//   Eye,
//   Calendar,
//   Activity,
//   PoundSterling,
// } from 'lucide-react';

// interface DashboardSellOrder {
//   id: string;
//   orderNumber: string;
//   status: string;
//   finalPrice: number | null;
//   quotedPrice?: number | null;
//   createdAt: string;
// }

// interface CustomerDashboardStats {
//   buyOrders: Array<{
//     id: string;
//     orderNumber: string;
//     status: string;
//     totalAmount: number;
//     createdAt: string;
//   }>;
//   sellOrders: DashboardSellOrder[];
//   refiningOrders: Array<{
//     id: string;
//     orderNumber: string;
//     status: string;
//     finalNetValue?: number | null;
//     createdAt: string;
//   }>;
//   summary: {
//     totalBuyOrders: number;
//     totalSellOrders: number;
//     totalRefiningOrders: number;
//   };
// }

// const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
//   PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
//   PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
//   CONFIRMED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//   SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
//   DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//   COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
//   CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
//   REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
//   ASSAY_IN_PROGRESS: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Activity },
//   RECEIVED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
// };

// export default function CustomerDashboardPage() {
//   const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
//   const [stats, setStats] = useState<CustomerDashboardStats | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [activeTab, setActiveTab] = useState<'overview' | 'buy' | 'sell' | 'refine'>('overview');
//   const [sellOrders, setSellOrders] = useState<DashboardSellOrder[]>([]);
//   const [loadingSellOrders, setLoadingSellOrders] = useState(false);

//   useEffect(() => {
//     if (user && !isChecking) {
//       fetchStats();
//       fetchSellOrders();
//     }
//   }, [user, isChecking]);

//   const fetchStats = async () => {
//     try {
//       setLoading(true);
//       const response = await apiClient.get('/dashboard/customer');
//       const statsData = response.data?.data || response.data;
//       setStats(statsData);
//     } catch (error: any) {
//       console.error('Error fetching dashboard stats:', error);
//       toast.error(error.response?.data?.message || 'Failed to load dashboard stats');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchSellOrders = async () => {
//     try {
//       setLoadingSellOrders(true);
//       const response = await apiClient.get('/sell-orders');
//       console.log('Sell orders API response:', response.data);
      
//       // Handle different response structures
//       let ordersData: any[] = [];
      
//       if (Array.isArray(response.data)) {
//         ordersData = response.data;
//       } else if (response.data?.data) {
//         ordersData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
//       } else if (response.data?.orders) {
//         ordersData = response.data.orders;
//       } else if (response.data?.data?.orders) {
//         ordersData = response.data.data.orders;
//       } else {
//         ordersData = [];
//       }
      
//       console.log('Processed sell orders for dashboard:', ordersData);
      
//       // Transform to DashboardSellOrder format
//       const transformedOrders: DashboardSellOrder[] = ordersData.map((order: any) => ({
//         id: order.id,
//         orderNumber: order.orderNumber,
//         status: order.status,
//         finalPrice: order.finalPrice ? parseFloat(order.finalPrice) : null,
//         quotedPrice: order.quotedPrice ? parseFloat(order.quotedPrice) : null,
//         createdAt: order.createdAt
//       }));
      
//       setSellOrders(transformedOrders);
//     } catch (error: any) {
//       console.error('Error fetching sell orders for dashboard:', error);
//       toast.error('Failed to load sell orders');
//     } finally {
//       setLoadingSellOrders(false);
//     }
//   };

//   const getKYCStatusConfig = (status?: string) => {
//     const configs = {
//       VERIFIED: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: CheckCircle },
//       UNDER_REVIEW: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: Clock },
//       REJECTED: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: AlertCircle },
//       PENDING: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', icon: Shield },
//     };
//     return configs[status as keyof typeof configs] || configs.PENDING;
//   };

//   const getStatusBadge = (status: string) => {
//     const config = (STATUS_COLORS[status] || STATUS_COLORS.PENDING)!;
//     const Icon = config.icon;
//     return (
//       <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
//         <Icon className="w-3.5 h-3.5" />
//         {status.replace('_', ' ')}
//       </span>
//     );
//   };

//   const formatDate = (date: string) => {
//     return new Date(date).toLocaleDateString('en-GB', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric',
//     });
//   };

//   const formatCurrency = (amount: number) => {
//     return new Intl.NumberFormat('en-GB', {
//       style: 'currency',
//       currency: 'GBP',
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     }).format(amount);
//   };

//   if (loading || isChecking) {
//     return (
//       <AccountLayout>
//         <PageLoader />
//       </AccountLayout>
//     );
//   }

//   const kycConfig = getKYCStatusConfig(user?.kycStatus);
//   const KYCIcon = kycConfig.icon;

//   // Use sellOrders from separate fetch if stats doesn't have them
//   const displaySellOrders = sellOrders.length > 0 ? sellOrders : (stats?.sellOrders || []);
//   const sellOrdersCount = displaySellOrders.length;

//   return (
//     <AccountLayout>
//       {/* Header */}
//       <div className="mb-8">
//         <h1 className="text-4xl font-bold text-emerald-900 mb-2">
//           Welcome back, {user?.firstName}!
//         </h1>
//         <p className="text-lg text-emerald-700">
//           Here's an overview of your trading activity
//         </p>
//       </div>

//       {/* KYC Status Banner */}
//       {user?.kycStatus !== 'VERIFIED' && (
//         <div className={`${kycConfig.bg} border-2 ${kycConfig.border} rounded-2xl p-6 mb-8`}>
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-4">
//               <div className={`p-3 rounded-xl ${kycConfig.bg} border-2 ${kycConfig.border}`}>
//                 <KYCIcon className={`w-6 h-6 ${kycConfig.text}`} />
//               </div>
//               <div>
//                 <h3 className={`text-lg font-bold ${kycConfig.text} mb-1`}>
//                   KYC Verification {user?.kycStatus === 'PENDING' ? 'Required' : user?.kycStatus?.replace('_', ' ')}
//                 </h3>
//                 <p className={`text-sm ${kycConfig.text}`}>
//                   {user?.kycStatus === 'PENDING' && 'Complete your KYC verification to unlock all features'}
//                   {user?.kycStatus === 'UNDER_REVIEW' && 'Your documents are being reviewed'}
//                   {user?.kycStatus === 'REJECTED' && 'Please resubmit your documents'}
//                 </p>
//               </div>
//             </div>
//             <Link
//               href="/account/kyc"
//               className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all flex items-center gap-2"
//             >
//               {user?.kycStatus === 'PENDING' ? 'Start Verification' : 'View Status'}
//               <ArrowRight className="w-4 h-4" />
//             </Link>
//           </div>
//         </div>
//       )}

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
//         <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
//           <div className="flex items-center justify-between mb-4">
//             <div className="p-3 bg-green-100 rounded-xl">
//               <ShoppingCart className="w-6 h-6 text-green-600" />
//             </div>
//             <TrendingUp className="w-5 h-5 text-green-600" />
//           </div>
//           <h3 className="text-sm font-semibold text-green-800 mb-1">Buy Orders</h3>
//           <p className="text-3xl font-bold text-green-900 mb-2">{stats?.summary.totalBuyOrders || 0}</p>
//           <Link href="#" onClick={() => setActiveTab('buy')} className="text-sm text-green-700 hover:text-green-800 font-medium flex items-center gap-1">
//             View all <ArrowRight className="w-3 h-3" />
//           </Link>
//         </div>

//         <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
//           <div className="flex items-center justify-between mb-4">
//             <div className="p-3 bg-purple-100 rounded-xl">
//               <Package className="w-6 h-6 text-purple-600" />
//             </div>
//             <TrendingUp className="w-5 h-5 text-purple-600" />
//           </div>
//           <h3 className="text-sm font-semibold text-purple-800 mb-1">Sell Orders</h3>
//           <p className="text-3xl font-bold text-purple-900 mb-2">{sellOrdersCount}</p>
//           <Link href="/account/sell-orders" onClick={() => setActiveTab('sell')} className="text-sm text-purple-700 hover:text-purple-800 font-medium flex items-center gap-1">
//             View all <ArrowRight className="w-3 h-3" />
//           </Link>
//         </div>

//         <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
//           <div className="flex items-center justify-between mb-4">
//             <div className="p-3 bg-blue-100 rounded-xl">
//               <FileText className="w-6 h-6 text-blue-600" />
//             </div>
//             <TrendingUp className="w-5 h-5 text-blue-600" />
//           </div>
//           <h3 className="text-sm font-semibold text-blue-800 mb-1">Refining Orders</h3>
//           <p className="text-3xl font-bold text-blue-900 mb-2">{stats?.summary.totalRefiningOrders || 0}</p>
//           <Link href="#" onClick={() => setActiveTab('refine')} className="text-sm text-blue-700 hover:text-blue-800 font-medium flex items-center gap-1">
//             View all <ArrowRight className="w-3 h-3" />
//           </Link>
//         </div>
//       </div>

//       {/* Tabs */}
//       <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 overflow-hidden">
//         <div className="border-b border-emerald-100">
//           <div className="flex gap-2 p-2">
//             {[
//               { id: 'overview', label: 'Overview', icon: Activity },
//               { id: 'buy', label: 'Buy History', icon: ShoppingCart },
//               { id: 'sell', label: 'Sell History', icon: Package },
//               { id: 'refine', label: 'Refine History', icon: FileText },
//             ].map((tab) => (
//               <button
//                 key={tab.id}
//                 onClick={() => setActiveTab(tab.id as any)}
//                 className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === tab.id
//                   ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
//                   : 'text-emerald-700 hover:bg-emerald-50'
//                   }`}
//               >
//                 <tab.icon className="w-4 h-4" />
//                 {tab.label}
//               </button>
//             ))}
//           </div>
//         </div>

//         <div className="p-8">
//           {/* Overview Tab */}
//           {activeTab === 'overview' && (
//             <div className="space-y-8">
//               {/* Recent Buy Orders */}
//               {stats && stats.buyOrders.length > 0 && (
//                 <div>
//                   <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
//                     <ShoppingCart className="w-5 h-5 text-green-600" />
//                     Recent Buy Orders
//                   </h3>
//                   <div className="space-y-3">
//                     {stats.buyOrders.slice(0, 5).map((order) => (
//                       <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-green-300 transition-all">
//                         <div className="flex items-center gap-4 flex-1">
//                           <div className="p-2 bg-green-50 rounded-lg">
//                             <ShoppingCart className="w-5 h-5 text-green-600" />
//                           </div>
//                           <div className="flex-1">
//                             <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
//                             <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
//                               <Calendar className="w-3 h-3" />
//                               {formatDate(order.createdAt)}
//                             </p>
//                           </div>
//                           <div className="text-right">
//                             <p className="font-bold text-emerald-900">{formatCurrency(order.totalAmount)}</p>
//                             {getStatusBadge(order.status)}
//                           </div>
//                         </div>
//                         <Link
//                           href={`/account/orders/${order.id}`}
//                           className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
//                         >
//                           <Eye className="w-5 h-5" />
//                         </Link>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* Recent Sell Orders */}
//               {displaySellOrders.length > 0 && (
//                 <div>
//                   <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
//                     <Package className="w-5 h-5 text-purple-600" />
//                     Recent Sell Orders
//                   </h3>
//                   <div className="space-y-3">
//                     {displaySellOrders.slice(0, 5).map((order) => {
//                       const displayPrice = order.finalPrice || order.quotedPrice || 0;
//                       return (
//                         <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-purple-300 transition-all">
//                           <div className="flex items-center gap-4 flex-1">
//                             <div className="p-2 bg-purple-50 rounded-lg">
//                               <Package className="w-5 h-5 text-purple-600" />
//                             </div>
//                             <div className="flex-1">
//                               <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
//                               <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
//                                 <Calendar className="w-3 h-3" />
//                                 {formatDate(order.createdAt)}
//                               </p>
//                             </div>
//                             <div className="text-right">
//                               {/* <p className="font-bold text-emerald-900">{formatCurrency(displayPrice)}</p> */}
//                               {getStatusBadge(order.status)}
//                             </div>
//                           </div>
//                           <Link
//                             href={`/account/sell-orders/${order.id}`}
//                             className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
//                           >
//                             <Eye className="w-5 h-5" />
//                           </Link>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>
//               )}

//               {/* Recent Refining Orders */}
//               {stats && stats.refiningOrders.length > 0 && (
//                 <div>
//                   <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
//                     <FileText className="w-5 h-5 text-blue-600" />
//                     Recent Refining Orders
//                   </h3>
//                   <div className="space-y-3">
//                     {stats.refiningOrders.slice(0, 5).map((order) => (
//                       <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-blue-300 transition-all">
//                         <div className="flex items-center gap-4 flex-1">
//                           <div className="p-2 bg-blue-50 rounded-lg">
//                             <FileText className="w-5 h-5 text-blue-600" />
//                           </div>
//                           <div className="flex-1">
//                             <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
//                             <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
//                               <Calendar className="w-3 h-3" />
//                               {formatDate(order.createdAt)}
//                             </p>
//                           </div>
//                           <div className="text-right">
//                             {order.finalNetValue && (
//                               <p className="font-bold text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
//                             )}
//                             {getStatusBadge(order.status)}
//                           </div>
//                         </div>
//                         <Link
//                           href={`/account/refining-orders/${order.id}`}
//                           className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
//                         >
//                           <Eye className="w-5 h-5" />
//                         </Link>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* Empty State */}
//               {(!stats || (stats.buyOrders.length === 0 && displaySellOrders.length === 0 && stats.refiningOrders.length === 0)) && (
//                 <div className="text-center py-16">
//                   <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
//                     <Activity className="w-12 h-12 text-emerald-600" />
//                   </div>
//                   <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Activity Yet</h3>
//                   <p className="text-emerald-700 mb-6 max-w-md mx-auto">
//                     Start trading precious metals to see your activity here
//                   </p>
//                   <div className="flex flex-wrap gap-4 justify-center">
//                     <Link
//                       href="/products"
//                       className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
//                     >
//                       Browse Products
//                       <ArrowRight className="w-4 h-4" />
//                     </Link>
//                     <Link
//                       href="/sell"
//                       className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg transition-all"
//                     >
//                       <Package className="w-4 h-4" />
//                       Start Selling
//                     </Link>
//                   </div>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Buy History Tab */}
//           {activeTab === 'buy' && (
//             <div>
//               <h3 className="text-2xl font-bold text-emerald-900 mb-6">Buy Order History</h3>
//               {stats && stats.buyOrders.length > 0 ? (
//                 <div className="space-y-3">
//                   {stats.buyOrders.map((order) => (
//                     <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-green-300 hover:shadow-md transition-all">
//                       <div className="flex items-center gap-4 flex-1">
//                         <div className="p-3 bg-green-50 rounded-xl">
//                           <ShoppingCart className="w-6 h-6 text-green-600" />
//                         </div>
//                         <div className="flex-1">
//                           <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
//                           <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
//                             <Calendar className="w-4 h-4" />
//                             {formatDate(order.createdAt)}
//                           </p>
//                         </div>
//                         <div className="text-right mr-4">
//                           <p className="text-sm text-emerald-700 mb-1">Total Amount</p>
//                           <p className="font-bold text-xl text-emerald-900">{formatCurrency(order.totalAmount)}</p>
//                         </div>
//                         <div>
//                           {getStatusBadge(order.status)}
//                         </div>
//                       </div>
//                       <Link
//                         href={`/account/orders/${order.id}`}
//                         className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
//                       >
//                         <Eye className="w-4 h-4" />
//                         View
//                       </Link>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-16">
//                   <ShoppingCart className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
//                   <p className="text-lg text-emerald-700">No buy orders yet</p>
//                   <Link
//                     href="/products"
//                     className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors mt-4"
//                   >
//                     <ShoppingCart className="w-4 h-4" />
//                     Browse Products
//                   </Link>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Sell History Tab */}
//           {activeTab === 'sell' && (
//             <div>
//               <h3 className="text-2xl font-bold text-emerald-900 mb-6">Sell Order History</h3>
//               {loadingSellOrders ? (
//                 <div className="text-center py-16">
//                   <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
//                   <p className="text-emerald-700 mt-4">Loading sell orders...</p>
//                 </div>
//               ) : displaySellOrders.length > 0 ? (
//                 <div className="space-y-3">
//                   {displaySellOrders.map((order) => {
//                     const displayPrice = order.finalPrice || order.quotedPrice || 0;
//                     const isEstimated = !order.finalPrice;
                    
//                     return (
//                       <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-purple-300 hover:shadow-md transition-all">
//                         <div className="flex items-center gap-4 flex-1">
//                           <div className="p-3 bg-purple-50 rounded-xl">
//                             <Package className="w-6 h-6 text-purple-600" />
//                           </div>
//                           <div className="flex-1">
//                             <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
//                             <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
//                               <Calendar className="w-4 h-4" />
//                               {formatDate(order.createdAt)}
//                             </p>
//                           </div>
//                           <div className="text-right mr-4">
//                             {isEstimated ? (
//                               <>
//                                 {/* <p className="text-sm text-amber-700 mb-1">Estimated Value</p>
//                                 <p className="font-bold text-xl text-amber-800 flex items-center justify-end gap-1">
//                                   <PoundSterling className="w-5 h-5" />
//                                   {formatCurrency(displayPrice).replace('£', '')}
//                                 </p> */}
//                               </>
//                             ) : (
//                               <>
//                                 <p className="text-sm text-emerald-700 mb-1">Final Price</p>
//                                 <p className="font-bold text-xl text-emerald-900 flex items-center justify-end gap-1">
//                                   <PoundSterling className="w-5 h-5" />
//                                   {formatCurrency(displayPrice).replace('£', '')}
//                                 </p>
//                               </>
//                             )}
//                           </div>
//                           <div>
//                             {getStatusBadge(order.status)}
//                           </div>
//                         </div>
//                         <Link
//                           href={`/account/sell-orders/${order.id}`}
//                           className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
//                         >
//                           <Eye className="w-4 h-4" />
//                           View Details
//                         </Link>
//                       </div>
//                     );
//                   })}
//                 </div>
//               ) : (
//                 <div className="text-center py-16">
//                   <Package className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
//                   <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Sell Orders Yet</h3>
//                   <p className="text-emerald-700 mb-6 max-w-md mx-auto">
//                     Start selling your precious metals to see your sell history here
//                   </p>
//                   <Link
//                     href="/sell"
//                     className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg transition-all"
//                   >
//                     <Package className="w-4 h-4" />
//                     Start Selling
//                   </Link>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Refine History Tab */}
//           {activeTab === 'refine' && (
//             <div>
//               <h3 className="text-2xl font-bold text-emerald-900 mb-6">Refining Order History</h3>
//               {stats && stats.refiningOrders.length > 0 ? (
//                 <div className="space-y-3">
//                   {stats.refiningOrders.map((order) => (
//                     <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-blue-300 hover:shadow-md transition-all">
//                       <div className="flex items-center gap-4 flex-1">
//                         <div className="p-3 bg-blue-50 rounded-xl">
//                           <FileText className="w-6 h-6 text-blue-600" />
//                         </div>
//                         <div className="flex-1">
//                           <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
//                           <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
//                             <Calendar className="w-4 h-4" />
//                             {formatDate(order.createdAt)}
//                           </p>
//                         </div>
//                         <div className="text-right mr-4">
//                           {order.finalNetValue ? (
//                             <>
//                               <p className="text-sm text-emerald-700 mb-1">Net Value</p>
//                               <p className="font-bold text-xl text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
//                             </>
//                           ) : (
//                             <p className="text-sm text-emerald-600">Pending assay</p>
//                           )}
//                         </div>
//                         <div>
//                           {getStatusBadge(order.status)}
//                         </div>
//                       </div>
//                       <Link
//                         href={`/account/refining-orders/${order.id}`}
//                         className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
//                       >
//                         <Eye className="w-4 h-4" />
//                         View
//                       </Link>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-16">
//                   <FileText className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
//                   <p className="text-lg text-emerald-700">No refining orders yet</p>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       </div>
//     </AccountLayout>
//   );
// }


// // 'use client';

// // import { useEffect, useState } from 'react';
// // import { useAuthStore } from '@/store/auth';
// // import { useAuthGuard } from '@/lib/useAuthGuard';
// // import { UserRole } from '@/types';
// // import { apiClient } from '@/lib/api';
// // import { toast } from 'react-hot-toast';
// // import Link from 'next/link';
// // import AccountLayout from '@/components/layout/AccountLayout';
// // import { PageLoader } from '@/components/ui/page-loader';
// // import {
// //   ShoppingCart,
// //   Package,
// //   FileText,
// //   Shield,
// //   CheckCircle,
// //   Clock,
// //   AlertCircle,
// //   TrendingUp,
// //   DollarSign,
// //   ArrowRight,
// //   Eye,
// //   Calendar,
// //   Activity,
// // } from 'lucide-react';

// // interface CustomerStats {
// //   buyOrders: Array<{
// //     id: string;
// //     orderNumber: string;
// //     status: string;
// //     totalAmount: number;
// //     createdAt: string;
// //   }>;
// //   sellOrders: Array<{
// //     id: string;
// //     orderNumber: string;
// //     status: string;
// //     finalPrice: number | null;
// //     createdAt: string;
// //   }>;
// //   refiningOrders: Array<{
// //     id: string;
// //     orderNumber: string;
// //     status: string;
// //     finalNetValue?: number | null;
// //     createdAt: string;
// //   }>;
// //   summary: {
// //     totalBuyOrders: number;
// //     totalSellOrders: number;
// //     totalRefiningOrders: number;
// //   };
// // }

// // const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
// //   PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock },
// //   PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Activity },
// //   CONFIRMED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
// //   SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
// //   DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
// //   COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
// //   CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
// //   REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
// // };

// // export default function CustomerDashboardPage() {
// //   const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);
// //   const [stats, setStats] = useState<CustomerStats | null>(null);
// //   const [loading, setLoading] = useState(true);
// //   const [activeTab, setActiveTab] = useState<'overview' | 'buy' | 'sell' | 'refine'>('overview');

// //   useEffect(() => {
// //     if (user && !isChecking) {
// //       fetchStats();
// //     }
// //   }, [user, isChecking]);

// //   const fetchStats = async () => {
// //     try {
// //       setLoading(true);
// //       const response = await apiClient.get('/dashboard/customer');
// //       // backend returns { success: true, data: stats }
// //       const statsData = response.data?.data || response.data;
// //       setStats(statsData);
// //     } catch (error: any) {
// //       toast.error(error.response?.data?.message || 'Failed to load dashboard stats');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const getKYCStatusConfig = (status?: string) => {
// //     const configs = {
// //       VERIFIED: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: CheckCircle },
// //       UNDER_REVIEW: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: Clock },
// //       REJECTED: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: AlertCircle },
// //       PENDING: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', icon: Shield },
// //     };
// //     return configs[status as keyof typeof configs] || configs.PENDING;
// //   };

// //   const getStatusBadge = (status: string) => {
// //     const config = (STATUS_COLORS[status] || STATUS_COLORS.PENDING)!;
// //     const Icon = config.icon;
// //     return (
// //       <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
// //         <Icon className="w-3.5 h-3.5" />
// //         {status.replace('_', ' ')}
// //       </span>
// //     );
// //   };

// //   const formatDate = (date: string) => {
// //     return new Date(date).toLocaleDateString('en-GB', {
// //       year: 'numeric',
// //       month: 'short',
// //       day: 'numeric',
// //     });
// //   };

// //   const formatCurrency = (amount: number) => {
// //     return new Intl.NumberFormat('en-GB', {
// //       style: 'currency',
// //       currency: 'GBP',
// //     }).format(amount);
// //   };

// //   if (loading || isChecking) {
// //     return (
// //       <AccountLayout>
// //         <PageLoader />
// //       </AccountLayout>
// //     );
// //   }

// //   const kycConfig = getKYCStatusConfig(user?.kycStatus);
// //   const KYCIcon = kycConfig.icon;

// //   return (
// //     <AccountLayout>
// //       {/* Header */}
// //       <div className="mb-8">
// //         <h1 className="text-4xl font-bold text-emerald-900 mb-2">
// //           Welcome back, {user?.firstName}!
// //         </h1>
// //         <p className="text-lg text-emerald-700">
// //           Here's an overview of your trading activity
// //         </p>
// //       </div>

// //       {/* KYC Status Banner */}
// //       {user?.kycStatus !== 'VERIFIED' && (
// //         <div className={`${kycConfig.bg} border-2 ${kycConfig.border} rounded-2xl p-6 mb-8`}>
// //           <div className="flex items-center justify-between">
// //             <div className="flex items-center gap-4">
// //               <div className={`p-3 rounded-xl ${kycConfig.bg} border-2 ${kycConfig.border}`}>
// //                 <KYCIcon className={`w-6 h-6 ${kycConfig.text}`} />
// //               </div>
// //               <div>
// //                 <h3 className={`text-lg font-bold ${kycConfig.text} mb-1`}>
// //                   KYC Verification {user?.kycStatus === 'PENDING' ? 'Required' : user?.kycStatus?.replace('_', ' ')}
// //                 </h3>
// //                 <p className={`text-sm ${kycConfig.text}`}>
// //                   {user?.kycStatus === 'PENDING' && 'Complete your KYC verification to unlock all features'}
// //                   {user?.kycStatus === 'UNDER_REVIEW' && 'Your documents are being reviewed'}
// //                   {user?.kycStatus === 'REJECTED' && 'Please resubmit your documents'}
// //                 </p>
// //               </div>
// //             </div>
// //             <Link
// //               href="/account/kyc"
// //               className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all flex items-center gap-2"
// //             >
// //               {user?.kycStatus === 'PENDING' ? 'Start Verification' : 'View Status'}
// //               <ArrowRight className="w-4 h-4" />
// //             </Link>
// //           </div>
// //         </div>
// //       )}

// //       {/* Stats Cards */}
// //       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
// //         <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
// //           <div className="flex items-center justify-between mb-4">
// //             <div className="p-3 bg-green-100 rounded-xl">
// //               <ShoppingCart className="w-6 h-6 text-green-600" />
// //             </div>
// //             <TrendingUp className="w-5 h-5 text-green-600" />
// //           </div>
// //           <h3 className="text-sm font-semibold text-green-800 mb-1">Buy Orders</h3>
// //           <p className="text-3xl font-bold text-green-900 mb-2">{stats?.summary.totalBuyOrders || 0}</p>
// //           <Link href="#" onClick={() => setActiveTab('buy')} className="text-sm text-green-700 hover:text-green-800 font-medium flex items-center gap-1">
// //             View all <ArrowRight className="w-3 h-3" />
// //           </Link>
// //         </div>

// //         <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
// //           <div className="flex items-center justify-between mb-4">
// //             <div className="p-3 bg-purple-100 rounded-xl">
// //               <Package className="w-6 h-6 text-purple-600" />
// //             </div>
// //             <DollarSign className="w-5 h-5 text-purple-600" />
// //           </div>
// //           <h3 className="text-sm font-semibold text-purple-800 mb-1">Sell Orders</h3>
// //           <p className="text-3xl font-bold text-purple-900 mb-2">{stats?.summary.totalSellOrders || 0}</p>
// //           <Link href="/account/sell-orders" onClick={() => setActiveTab('sell')} className="text-sm text-purple-700 hover:text-purple-800 font-medium flex items-center gap-1">
// //             View all <ArrowRight className="w-3 h-3" />
// //           </Link>
// //         </div>

// //         <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
// //           <div className="flex items-center justify-between mb-4">
// //             <div className="p-3 bg-blue-100 rounded-xl">
// //               <FileText className="w-6 h-6 text-blue-600" />
// //             </div>
// //             <Activity className="w-5 h-5 text-blue-600" />
// //           </div>
// //           <h3 className="text-sm font-semibold text-blue-800 mb-1">Refining Orders</h3>
// //           <p className="text-3xl font-bold text-blue-900 mb-2">{stats?.summary.totalRefiningOrders || 0}</p>
// //           <Link href="#" onClick={() => setActiveTab('refine')} className="text-sm text-blue-700 hover:text-blue-800 font-medium flex items-center gap-1">
// //             View all <ArrowRight className="w-3 h-3" />
// //           </Link>
// //         </div>
// //       </div>

// //       {/* Tabs */}
// //       <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 overflow-hidden">
// //         <div className="border-b border-emerald-100">
// //           <div className="flex gap-2 p-2">
// //             {[
// //               { id: 'overview', label: 'Overview', icon: Activity },
// //               { id: 'buy', label: 'Buy History', icon: ShoppingCart },
// //               { id: 'sell', label: 'Sell History', icon: Package },
// //               { id: 'refine', label: 'Refine History', icon: FileText },
// //             ].map((tab) => (
// //               <button
// //                 key={tab.id}
// //                 onClick={() => setActiveTab(tab.id as any)}
// //                 className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === tab.id
// //                   ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md'
// //                   : 'text-emerald-700 hover:bg-emerald-50'
// //                   }`}
// //               >
// //                 <tab.icon className="w-4 h-4" />
// //                 {tab.label}
// //               </button>
// //             ))}
// //           </div>
// //         </div>

// //         <div className="p-8">
// //           {/* Overview Tab */}
// //           {activeTab === 'overview' && (
// //             <div className="space-y-8">
// //               {/* Recent Buy Orders */}
// //               {stats && stats.buyOrders.length > 0 && (
// //                 <div>
// //                   <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
// //                     <ShoppingCart className="w-5 h-5 text-green-600" />
// //                     Recent Buy Orders
// //                   </h3>
// //                   <div className="space-y-3">
// //                     {stats.buyOrders.slice(0, 5).map((order) => (
// //                       <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-green-300 transition-all">
// //                         <div className="flex items-center gap-4 flex-1">
// //                           <div className="p-2 bg-green-50 rounded-lg">
// //                             <ShoppingCart className="w-5 h-5 text-green-600" />
// //                           </div>
// //                           <div className="flex-1">
// //                             <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
// //                             <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
// //                               <Calendar className="w-3 h-3" />
// //                               {formatDate(order.createdAt)}
// //                             </p>
// //                           </div>
// //                           <div className="text-right">
// //                             <p className="font-bold text-emerald-900">{formatCurrency(order.totalAmount)}</p>
// //                             {getStatusBadge(order.status)}
// //                           </div>
// //                         </div>
// //                         <Link
// //                           href={`/account/orders/${order.id}`}
// //                           className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
// //                         >
// //                           <Eye className="w-5 h-5" />
// //                         </Link>
// //                       </div>
// //                     ))}
// //                   </div>
// //                 </div>
// //               )}

// //               {/* Recent Sell Orders */}
// //               {stats && stats.sellOrders.length > 0 && (
// //                 <div>
// //                   <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
// //                     <Package className="w-5 h-5 text-purple-600" />
// //                     Recent Sell Orders
// //                   </h3>
// //                   <div className="space-y-3">
// //                     {stats.sellOrders.slice(0, 5).map((order) => (
// //                       <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-purple-300 transition-all">
// //                         <div className="flex items-center gap-4 flex-1">
// //                           <div className="p-2 bg-purple-50 rounded-lg">
// //                             <Package className="w-5 h-5 text-purple-600" />
// //                           </div>
// //                           <div className="flex-1">
// //                             <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
// //                             <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
// //                               <Calendar className="w-3 h-3" />
// //                               {formatDate(order.createdAt)}
// //                             </p>
// //                           </div>
// //                           <div className="text-right">
// //                             {order.finalPrice && (
// //                               <p className="font-bold text-emerald-900">{formatCurrency(order.finalPrice)}</p>
// //                             )}
// //                             {getStatusBadge(order.status)}
// //                           </div>
// //                         </div>
// //                         <Link
// //                           href={`/account/sell-orders/${order.id}`}
// //                           className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
// //                         >
// //                           <Eye className="w-5 h-5" />
// //                         </Link>
// //                       </div>
// //                     ))}
// //                   </div>
// //                 </div>
// //               )}

// //               {/* Recent Refining Orders */}
// //               {stats && stats.refiningOrders.length > 0 && (
// //                 <div>
// //                   <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
// //                     <FileText className="w-5 h-5 text-blue-600" />
// //                     Recent Refining Orders
// //                   </h3>
// //                   <div className="space-y-3">
// //                     {stats.refiningOrders.slice(0, 5).map((order) => (
// //                       <div key={order.id} className="flex items-center justify-between p-4 border-2 border-emerald-100 rounded-xl hover:border-blue-300 transition-all">
// //                         <div className="flex items-center gap-4 flex-1">
// //                           <div className="p-2 bg-blue-50 rounded-lg">
// //                             <FileText className="w-5 h-5 text-blue-600" />
// //                           </div>
// //                           <div className="flex-1">
// //                             <p className="font-semibold text-emerald-900">{order.orderNumber}</p>
// //                             <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
// //                               <Calendar className="w-3 h-3" />
// //                               {formatDate(order.createdAt)}
// //                             </p>
// //                           </div>
// //                           <div className="text-right">
// //                             {order.finalNetValue && (
// //                               <p className="font-bold text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
// //                             )}
// //                             {getStatusBadge(order.status)}
// //                           </div>
// //                         </div>
// //                         <Link
// //                           href={`/account/refining-orders/${order.id}`}
// //                           className="ml-4 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
// //                         >
// //                           <Eye className="w-5 h-5" />
// //                         </Link>
// //                       </div>
// //                     ))}
// //                   </div>
// //                 </div>
// //               )}

// //               {/* Empty State */}
// //               {stats && stats.buyOrders.length === 0 && stats.sellOrders.length === 0 && stats.refiningOrders.length === 0 && (
// //                 <div className="text-center py-16">
// //                   <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
// //                     <Activity className="w-12 h-12 text-emerald-600" />
// //                   </div>
// //                   <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Activity Yet</h3>
// //                   <p className="text-emerald-700 mb-6 max-w-md mx-auto">
// //                     Start trading precious metals to see your activity here
// //                   </p>
// //                   <Link
// //                     href="/products"
// //                     className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all"
// //                   >
// //                     Browse Products
// //                     <ArrowRight className="w-4 h-4" />
// //                   </Link>
// //                 </div>
// //               )}
// //             </div>
// //           )}

// //           {/* Buy History Tab */}
// //           {activeTab === 'buy' && (
// //             <div>
// //               <h3 className="text-2xl font-bold text-emerald-900 mb-6">Buy Order History</h3>
// //               {stats && stats.buyOrders.length > 0 ? (
// //                 <div className="space-y-3">
// //                   {stats.buyOrders.map((order) => (
// //                     <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-green-300 hover:shadow-md transition-all">
// //                       <div className="flex items-center gap-4 flex-1">
// //                         <div className="p-3 bg-green-50 rounded-xl">
// //                           <ShoppingCart className="w-6 h-6 text-green-600" />
// //                         </div>
// //                         <div className="flex-1">
// //                           <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
// //                           <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
// //                             <Calendar className="w-4 h-4" />
// //                             {formatDate(order.createdAt)}
// //                           </p>
// //                         </div>
// //                         <div className="text-right mr-4">
// //                           <p className="text-sm text-emerald-700 mb-1">Total Amount</p>
// //                           <p className="font-bold text-xl text-emerald-900">{formatCurrency(order.totalAmount)}</p>
// //                         </div>
// //                         <div>
// //                           {getStatusBadge(order.status)}
// //                         </div>
// //                       </div>
// //                       <Link
// //                         href={`/account/orders/${order.id}`}
// //                         className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
// //                       >
// //                         <Eye className="w-4 h-4" />
// //                         View
// //                       </Link>
// //                     </div>
// //                   ))}
// //                 </div>
// //               ) : (
// //                 <div className="text-center py-16">
// //                   <ShoppingCart className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
// //                   <p className="text-lg text-emerald-700">No buy orders yet</p>
// //                 </div>
// //               )}
// //             </div>
// //           )}

// //           {/* Sell History Tab */}
// //           {activeTab === 'sell' && (
// //             <div>
// //               <h3 className="text-2xl font-bold text-emerald-900 mb-6">Sell Order History</h3>
// //               {stats && stats.sellOrders.length > 0 ? (
// //                 <div className="space-y-3">
// //                   {stats.sellOrders.map((order) => (
// //                     <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-purple-300 hover:shadow-md transition-all">
// //                       <div className="flex items-center gap-4 flex-1">
// //                         <div className="p-3 bg-purple-50 rounded-xl">
// //                           <Package className="w-6 h-6 text-purple-600" />
// //                         </div>
// //                         <div className="flex-1">
// //                           <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
// //                           <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
// //                             <Calendar className="w-4 h-4" />
// //                             {formatDate(order.createdAt)}
// //                           </p>
// //                         </div>
// //                         <div className="text-right mr-4">
// //                           {order.finalPrice ? (
// //                             <>
// //                               <p className="text-sm text-emerald-700 mb-1">Final Price</p>
// //                               <p className="font-bold text-xl text-emerald-900">{formatCurrency(order.finalPrice)}</p>
// //                             </>
// //                           ) : (
// //                             <p className="text-sm text-emerald-600">Pending evaluation</p>
// //                           )}
// //                         </div>
// //                         <div>
// //                           {getStatusBadge(order.status)}
// //                         </div>
// //                       </div>
// //                       <Link
// //                         href={`/account/sell-orders/${order.id}`}
// //                         className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
// //                       >
// //                         <Eye className="w-4 h-4" />
// //                         View
// //                       </Link>
// //                     </div>
// //                   ))}
// //                 </div>
// //               ) : (
// //                 <div className="text-center py-16">
// //                   <Package className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
// //                   <p className="text-lg text-emerald-700">No sell orders yet</p>
// //                 </div>
// //               )}
// //             </div>
// //           )}

// //           {/* Refine History Tab */}
// //           {activeTab === 'refine' && (
// //             <div>
// //               <h3 className="text-2xl font-bold text-emerald-900 mb-6">Refining Order History</h3>
// //               {stats && stats.refiningOrders.length > 0 ? (
// //                 <div className="space-y-3">
// //                   {stats.refiningOrders.map((order) => (
// //                     <div key={order.id} className="flex items-center justify-between p-5 border-2 border-emerald-100 rounded-xl hover:border-blue-300 hover:shadow-md transition-all">
// //                       <div className="flex items-center gap-4 flex-1">
// //                         <div className="p-3 bg-blue-50 rounded-xl">
// //                           <FileText className="w-6 h-6 text-blue-600" />
// //                         </div>
// //                         <div className="flex-1">
// //                           <p className="font-bold text-lg text-emerald-900">{order.orderNumber}</p>
// //                           <p className="text-sm text-emerald-700 flex items-center gap-2 mt-1">
// //                             <Calendar className="w-4 h-4" />
// //                             {formatDate(order.createdAt)}
// //                           </p>
// //                         </div>
// //                         <div className="text-right mr-4">
// //                           {order.finalNetValue ? (
// //                             <>
// //                               <p className="text-sm text-emerald-700 mb-1">Net Value</p>
// //                               <p className="font-bold text-xl text-emerald-900">{formatCurrency(order.finalNetValue)}</p>
// //                             </>
// //                           ) : (
// //                             <p className="text-sm text-emerald-600">Pending assay</p>
// //                           )}
// //                         </div>
// //                         <div>
// //                           {getStatusBadge(order.status)}
// //                         </div>
// //                       </div>
// //                       <Link
// //                         href={`/account/refining-orders/${order.id}`}
// //                         className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-2"
// //                       >
// //                         <Eye className="w-4 h-4" />
// //                         View
// //                       </Link>
// //                     </div>
// //                   ))}
// //                 </div>
// //               ) : (
// //                 <div className="text-center py-16">
// //                   <FileText className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
// //                   <p className="text-lg text-emerald-700">No refining orders yet</p>
// //                 </div>
// //               )}
// //             </div>
// //           )}
// //         </div>
// //       </div>
// //     </AccountLayout >
// //   );
// // }

