"use client";

import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api-url";

interface OrderItem {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

export default function OrderManagement() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editStatus, setEditStatus] = useState("");

  useEffect(() => {
    fetchOrders();
  }, [search, status]);

  async function fetchOrders() {
    setLoading(true);
    const url = getApiUrl(`/orders?search=${encodeURIComponent(search)}&status=${status}`);
    const res = await fetch(url);
    const data = await res.json();
    setOrders(data.orders || []);
    setLoading(false);
  }

  function openViewModal(order: OrderItem) {
    setSelectedOrder(order);
    setModalOpen(true);
    setEditMode(false);
  }

  function openEditModal(order: OrderItem) {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setModalOpen(true);
    setEditMode(true);
  }

  async function handleDelete(orderId: string) {
    setLoading(true);
    await fetch(getApiUrl(`/orders/${orderId}`), { method: "DELETE" });
    setModalOpen(false);
    fetchOrders();
    setLoading(false);
  }

  async function handleEditSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    setLoading(true);
    await fetch(getApiUrl(`/orders/${selectedOrder.id}/status`), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: editStatus }),
    });
    setModalOpen(false);
    fetchOrders();
    setLoading(false);
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by order number..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border rounded px-3 py-2 w-64"
        />
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="border rounded px-3 py-2"
          title="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>
      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full">
          <thead>
            <tr className="bg-emerald-50">
              <th className="px-4 py-2 text-left">Order #</th>
              <th className="px-4 py-2 text-left">User</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Total</th>
              <th className="px-4 py-2 text-left">Created</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8">No orders found.</td></tr>
            ) : (
              orders.map(order => (
                <tr key={order.id} className="border-b">
                  <td className="px-4 py-2">{order.orderNumber}</td>
                  <td className="px-4 py-2">{order.userId}</td>
                  <td className="px-4 py-2">{order.status}</td>
                  <td className="px-4 py-2">£{order.totalAmount.toFixed(2)}</td>
                  <td className="px-4 py-2">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button className="text-blue-600 hover:underline" onClick={() => openViewModal(order)}>View</button>
                    <button className="text-green-600 hover:underline" onClick={() => openEditModal(order)}>Edit</button>
                    <button className="text-red-600 hover:underline" onClick={() => handleDelete(order.id)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* Modal for viewing order details */}
      {modalOpen && selectedOrder && !editMode && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg min-w-[320px]">
            <div className="text-lg font-bold mb-4">Order Details</div>
            <div className="mb-2">Order #: {selectedOrder.orderNumber}</div>
            <div className="mb-2">User ID: {selectedOrder.userId}</div>
            <div className="mb-2">Status: {selectedOrder.status}</div>
            <div className="mb-2">Total: £{selectedOrder.totalAmount.toFixed(2)}</div>
            <div className="mb-2">Created: {new Date(selectedOrder.createdAt).toLocaleString()}</div>
            <div className="flex gap-2 mt-4">
              <button className="bg-gray-300 px-4 py-2 rounded" onClick={() => setModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
      {/* Modal for editing order status */}
      {modalOpen && selectedOrder && editMode && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <form className="bg-white p-6 rounded shadow-lg min-w-[320px]" onSubmit={handleEditSave}>
            <div className="text-lg font-bold mb-4">Edit Order Status</div>
            <div className="mb-2">Order #: {selectedOrder.orderNumber}</div>
            <div className="mb-2">User ID: {selectedOrder.userId}</div>
            <div className="mb-2">Current Status: {selectedOrder.status}</div>
            <div className="mb-2">
              <label className="block mb-1">New Status</label>
              <select value={editStatus} onChange={e => setEditStatus(e.target.value)} className="border rounded px-3 py-2 w-full" required title="Select new order status">
                <option value="PENDING">Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">Save</button>
              <button type="button" className="bg-gray-300 px-4 py-2 rounded" onClick={() => setModalOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
