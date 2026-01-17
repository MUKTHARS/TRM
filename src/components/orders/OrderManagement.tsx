"use client";

import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api-url";
import {
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  Package,
  ShoppingCart,
  Calendar,
  CreditCard,
  XCircle,
  Truck,
  CheckCircle,
  Clock,
  X,
  AlertTriangle,
  User,
  MapPin,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown
} from "lucide-react";
import { toast } from "react-hot-toast";

interface Address {
  firstName: string;
  lastName: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phoneNumber?: string;
}

interface Product {
  name: string;
  sku: string;
}

interface OrderItemDetail {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: Product;
}

interface PaymentTransaction {
  id: string;
  status: string;
  paymentMethod: string;
  amount: number;
}

interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  totalAmount: number;
  subtotalAmount: number;
  taxAmount: number;
  shippingAmount: number;
  createdAt: string;
  notes?: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  orderItems: OrderItemDetail[];
  shippingAddress?: Address;
  billingAddress?: Address;
  paymentTransactions?: PaymentTransaction[];
}

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    fetchOrders();
  }, [search, status, pagination.page]);

  async function fetchOrders() {
    setLoading(true);
    try {
      const url = getApiUrl(`/orders?search=${encodeURIComponent(search)}&status=${status}&page=${pagination.page}&limit=${pagination.limit}`);
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data.orders || []);
      setPagination(prev => ({
        ...prev,
        total: data.pagination?.total || 0,
        totalPages: data.pagination?.totalPages || 0,
      }));
    } catch (error) {
      console.error("Failed to fetch orders", error);
      toast.error("Failed to load orders");
    }
    setLoading(false);
  }

  function openViewModal(order: Order) {
    setSelectedOrder(order);
    setViewModalOpen(true);
  }

  function openEditModal(order: Order) {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditModalOpen(true);
  }

  async function handleDelete() {
    if (!deleteId) return;
    setLoading(true);
    try {
      await fetch(getApiUrl(`/orders/${deleteId}`), { method: "DELETE" });
      setDeleteId(null);
      toast.success("Order deleted successfully");
      fetchOrders();
    } catch (error) {
      console.error("Failed to delete order", error);
      toast.error("Failed to delete order");
    }
    setLoading(false);
  }

  async function handleEditSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    setLoading(true);
    try {
      await fetch(getApiUrl(`/orders/${selectedOrder.id}/status`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus }),
      });
      setEditModalOpen(false);
      toast.success("Order status updated");
      fetchOrders();
    } catch (error) {
      console.error("Failed to update status", error);
      toast.error("Failed to update status");
    }
    setLoading(false);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CONFIRMED': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'PROCESSING': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'SHIPPED': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'DELIVERED': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-200';
      case 'REFUNDED': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-3.5 h-3.5" />;
      case 'CONFIRMED': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'PROCESSING': return <Package className="w-3.5 h-3.5" />;
      case 'SHIPPED': return <Truck className="w-3.5 h-3.5" />;
      case 'DELIVERED': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'CANCELLED': return <XCircle className="w-3.5 h-3.5" />;
      default: return <Clock className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Order Management</h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage customer orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/30 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search order #, customer, email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 rounded-xl w-full md:w-auto hover:bg-gray-50 transition-colors">
              <Filter className="w-4 h-4 text-emerald-600" />
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="bg-transparent text-sm text-gray-700 outline-none w-full md:w-32 cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PROCESSING">Processing</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Order Info</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {loading && orders.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">No orders found.</td></tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id} className="hover:bg-emerald-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600 flex-shrink-0">
                          <ShoppingCart className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 text-sm">#{order.orderNumber}</div>
                          <div className="text-xs text-gray-500">{order.orderItems?.length || 0} items</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{order.user?.firstName ? `${order.user.firstName} ${order.user.lastName}` : 'Guest User'}</div>
                        <div className="text-xs text-gray-500">{order.user?.email || order.userId}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">£{Number(order.totalAmount).toLocaleString('en-GB', { minimumFractionDigits: 2 })}</div>
                      <div className="text-xs text-gray-500">{order.paymentTransactions?.[0]?.paymentMethod || 'Unpaid'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5 ml-5">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openViewModal(order)} className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="View Details">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => openEditModal(order)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Update Status">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(order.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete Order">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Showing <span className="font-medium text-gray-900">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
              <span className="font-medium text-gray-900">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
              <span className="font-medium text-gray-900">{pagination.total}</span> orders
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page >= pagination.totalPages}
                className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Modal - Detailed */}
      {viewModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setViewModalOpen(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-5 flex items-center justify-between z-10">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                  Order #{selectedOrder.orderNumber}
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                </h2>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </div>
              </div>
              <button onClick={() => setViewModalOpen(false)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Left Column: Order Items */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                    <Package className="w-4 h-4 text-emerald-600" /> Order Items
                  </h3>
                  <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50/80 text-gray-500 border-b border-gray-100">
                        <tr>
                          <th className="px-4 py-3 font-medium">Product</th>
                          <th className="px-4 py-3 font-medium">Price</th>
                          <th className="px-4 py-3 font-medium">Qty</th>
                          <th className="px-4 py-3 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedOrder.orderItems?.map(item => (
                          <tr key={item.id}>
                            <td className="px-4 py-3">
                              <div className="font-medium text-gray-900">{item.product?.name || 'Unknown Product'}</div>
                              <div className="text-xs text-gray-500 font-mono mt-0.5">{item.product?.sku}</div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">£{Number(item.unitPrice).toFixed(2)}</td>
                            <td className="px-4 py-3 text-gray-600">{item.quantity}</td>
                            <td className="px-4 py-3 text-right font-medium text-gray-900">£{Number(item.totalPrice).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-gray-50/50 border-t border-gray-100">
                        <tr>
                          <td colSpan={3} className="px-4 py-2 text-right text-gray-500 text-xs uppercase font-medium">Subtotal</td>
                          <td className="px-4 py-2 text-right font-medium">£{Number(selectedOrder.subtotalAmount).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="px-4 py-2 text-right text-gray-500 text-xs uppercase font-medium">Shipping</td>
                          <td className="px-4 py-2 text-right font-medium">£{Number(selectedOrder.shippingAmount).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="px-4 py-3 text-right text-emerald-700 font-bold text-sm uppercase">Total</td>
                          <td className="px-4 py-3 text-right text-emerald-700 font-bold text-xl">£{Number(selectedOrder.totalAmount).toFixed(2)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                    <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wide mb-2 flex items-center gap-2">
                      <ClipboardList className="w-3.5 h-3.5" /> Order Notes
                    </h3>
                    <p className="text-sm text-amber-800">{selectedOrder.notes}</p>
                  </div>
                )}
              </div>

              {/* Right Column: Customer & Shipping */}
              <div className="space-y-6">

                {/* Customer Info */}
                <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-blue-600" /> Customer
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                        {(selectedOrder.user?.firstName?.[0] || 'G')}{(selectedOrder.user?.lastName?.[0] || 'U')}
                      </div>
                      <div>
                        <div className="font-medium text-sm text-gray-900">{selectedOrder.user?.firstName} {selectedOrder.user?.lastName}</div>
                        <div className="text-xs text-gray-500">{selectedOrder.user?.email || selectedOrder.userId}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                {selectedOrder.shippingAddress && (
                  <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-purple-600" /> Shipping Address
                    </h3>
                    <address className="not-italic text-sm text-gray-600 space-y-1.5 border-l-2 border-purple-100 pl-3">
                      <div className="font-medium text-gray-900">
                        {selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}
                      </div>
                      <div>{selectedOrder.shippingAddress.addressLine1}</div>
                      <div>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}</div>
                      <div>{selectedOrder.shippingAddress.postalCode}</div>
                      <div>{selectedOrder.shippingAddress.country}</div>
                      {selectedOrder.shippingAddress.phoneNumber && (
                        <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                          {selectedOrder.shippingAddress.phoneNumber}
                        </div>
                      )}
                    </address>
                  </div>
                )}

                {/* Payment Info */}
                <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-green-600" /> Payment
                  </h3>
                  <div className="space-y-3">
                    {selectedOrder.paymentTransactions?.map((tx, idx) => (
                      <div key={tx.id || idx} className="text-sm bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <div className="flex justify-between mb-1">
                          <span className="text-gray-500 text-xs">Method</span>
                          <span className="font-medium uppercase text-xs">{tx.paymentMethod}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 text-xs">Status</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${tx.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>{tx.status}</span>
                        </div>
                      </div>
                    )) || <p className="text-sm text-gray-500 italic">No payment info found</p>}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setEditModalOpen(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Update Status</h2>
              <button onClick={() => setEditModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Status</label>
                <div className="relative">
                  <select
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none appearance-none bg-white"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                  <ChevronLeft className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 -rotate-90 pointer-events-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setEditModalOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-medium shadow-sm">
                  Update Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setDeleteId(null)}></div>
          <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-in fade-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Order</h3>
              <p className="text-gray-500 mb-6 text-sm">Are you sure you want to delete this order? This action cannot be undone.</p>
              <div className="flex gap-3 w-full">
                <button type="button" onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                <button type="button" onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium shadow-sm">Delete Order</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
