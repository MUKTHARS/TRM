"use client";

import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api-url";

interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  lastRestocked?: string;
}

const initialForm = {
  productId: "",
  productName: "",
  quantity: 0,
  reservedQuantity: 0,
  lowStockThreshold: 10,
};

export default function InventoryManagement() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchInventory();
  }, [search, filter]);

  async function fetchInventory() {
    setLoading(true);
    const url = getApiUrl(`/inventory?search=${encodeURIComponent(search)}&filter=${filter}`);
    const res = await fetch(url);
    const data = await res.json();
    setItems(data.inventory || []);
    setLoading(false);
  }

  function openAddModal() {
    setEditMode(false);
    setForm(initialForm);
    setModalOpen(true);
  }

  function openEditModal(item: InventoryItem) {
    setEditMode(true);
    setForm({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      reservedQuantity: item.reservedQuantity,
      lowStockThreshold: item.lowStockThreshold,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    if (editMode) {
      await fetch(getApiUrl(`/inventory/${form.productId}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } else {
      await fetch(getApiUrl('/inventory'), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    }
    setModalOpen(false);
    fetchInventory();
    setLoading(false);
  }

  async function handleDelete() {
    if (!deleteId) return;
    setLoading(true);
    await fetch(getApiUrl(`/inventory/${deleteId}`), { method: "DELETE" });
    setDeleteId(null);
    fetchInventory();
    setLoading(false);
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by product name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border rounded px-3 py-2 w-64"
        />
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="border rounded px-3 py-2"
          title="Filter inventory"
        >
          <option value="">All</option>
          <option value="lowStock">Low Stock</option>
          <option value="outOfStock">Out of Stock</option>
        </select>
        <button className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700" onClick={openAddModal}>Add Item</button>
      </div>
      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full">
          <thead>
            <tr className="bg-emerald-50">
              <th className="px-4 py-2 text-left">Product</th>
              <th className="px-4 py-2 text-left">Quantity</th>
              <th className="px-4 py-2 text-left">Reserved</th>
              <th className="px-4 py-2 text-left">Low Stock Threshold</th>
              <th className="px-4 py-2 text-left">Last Restocked</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8">No inventory found.</td></tr>
            ) : (
              items.map(item => (
                <tr key={item.id} className="border-b">
                  <td className="px-4 py-2">{item.productName}</td>
                  <td className="px-4 py-2">{item.quantity}</td>
                  <td className="px-4 py-2">{item.reservedQuantity}</td>
                  <td className="px-4 py-2">{item.lowStockThreshold}</td>
                  <td className="px-4 py-2">{item.lastRestocked ? new Date(item.lastRestocked).toLocaleDateString() : "-"}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button className="text-blue-600 hover:underline" onClick={() => openEditModal(item)}>Edit</button>
                    <button className="text-red-600 hover:underline" onClick={() => setDeleteId(item.productId)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for Add/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <form className="bg-white p-6 rounded shadow-lg min-w-[320px]" onSubmit={handleSave}>
            <div className="text-lg font-bold mb-4">{editMode ? "Edit" : "Add"} Inventory Item</div>
            <div className="mb-2">
              <label className="block mb-1">Product ID</label>
              <input type="text" className="border rounded px-3 py-2 w-full" value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))} required={!editMode} disabled={editMode} title="Enter product ID" placeholder="Product ID" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Product Name</label>
              <input type="text" className="border rounded px-3 py-2 w-full" value={form.productName} onChange={e => setForm(f => ({ ...f, productName: e.target.value }))} required title="Enter product name" placeholder="Product Name" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Quantity</label>
              <input type="number" className="border rounded px-3 py-2 w-full" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} required title="Enter quantity" placeholder="Quantity" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Reserved Quantity</label>
              <input type="number" className="border rounded px-3 py-2 w-full" value={form.reservedQuantity} onChange={e => setForm(f => ({ ...f, reservedQuantity: Number(e.target.value) }))} title="Enter reserved quantity" placeholder="Reserved Quantity" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Low Stock Threshold</label>
              <input type="number" className="border rounded px-3 py-2 w-full" value={form.lowStockThreshold} onChange={e => setForm(f => ({ ...f, lowStockThreshold: Number(e.target.value) }))} title="Enter low stock threshold" placeholder="Low Stock Threshold" />
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">Save</button>
              <button type="button" className="bg-gray-300 px-4 py-2 rounded" onClick={() => setModalOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg min-w-[320px]">
            <div className="text-lg font-bold mb-4">Delete Inventory Item</div>
            <div className="mb-4">Are you sure you want to delete this item?</div>
            <div className="flex gap-2">
              <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700" onClick={handleDelete}>Delete</button>
              <button className="bg-gray-300 px-4 py-2 rounded" onClick={() => setDeleteId(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
