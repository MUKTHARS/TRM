"use client";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import { apiClient } from "@/lib/api";
import { Inventory, Product, UserRole } from "@/types";
import { Button } from "@/components/ui/button";

const InventoryPage: React.FC = () => {
  const { user, isAuthenticated, isAdmin, hasRole } = useAuthStore();
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all"|"low"|"out">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [newInventory, setNewInventory] = useState<Partial<Inventory>>({});
  const [history, setHistory] = useState<any[]>([]);
  const [showHistoryId, setShowHistoryId] = useState<string|null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Inventory>>({});
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (!isAuthenticated) return;
    if (!(isAdmin() || hasRole(UserRole.STAFF))) {
      window.location.href = "/unauthorized";
      return;
    }
    setLoading(true);
    let url = `/inventory?page=${page}&limit=${pageSize}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (filter === "low") url += `&lowStock=true`;
    if (filter === "out") url += `&outOfStock=true`;
    apiClient
      .get<{ inventory: Inventory[], pagination?: { totalPages: number } }>(url)
      .then((res) => {
        setInventory(res.data?.inventory || []);
        setTotalPages(res.data?.pagination?.totalPages || 1);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load inventory");
        setLoading(false);
      });
  }, [isAuthenticated, isAdmin, hasRole, search, filter, page, pageSize]);

  if (!isAuthenticated) {
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    return null;
  }
  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }
  if (loading) {
    return <div className="p-8 text-center">Loading inventory...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Inventory Management</h1>
      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <input
          type="text"
          placeholder="Search by product ID..."
          title="Search by product ID"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="px-3 py-2 border rounded w-64"
        />
        <select value={filter} onChange={e => { setFilter(e.target.value as any); setPage(1); }} className="px-3 py-2 border rounded" title="Filter inventory">
          <option value="all">All</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <Button size="sm" onClick={() => setShowCreate(v => !v)}>
          {showCreate ? "Cancel" : "Add Inventory"}
        </Button>
      </div>
      {showCreate && (
        <div className="mb-4 p-4 border rounded bg-emerald-50 flex flex-wrap gap-2 items-center">
          <input type="text" placeholder="Product ID" title="Product ID" value={newInventory.productId || ""} onChange={e => setNewInventory(v => ({ ...v, productId: e.target.value }))} className="px-2 py-1 border rounded" />
          <input type="number" placeholder="Quantity" title="Quantity" value={newInventory.quantity || ""} onChange={e => setNewInventory(v => ({ ...v, quantity: Number(e.target.value) }))} className="px-2 py-1 border rounded w-24" />
          <input type="number" placeholder="Low Stock" title="Low Stock Threshold" value={newInventory.lowStockThreshold || ""} onChange={e => setNewInventory(v => ({ ...v, lowStockThreshold: Number(e.target.value) }))} className="px-2 py-1 border rounded w-24" />
          <Button size="sm" onClick={async () => {
            setSaving(true);
            try {
              await apiClient.post(`/inventory`, newInventory);
              setShowCreate(false);
              setNewInventory({});
              setPage(1);
            } catch (err: any) {
              setError(err.message || "Failed to add inventory");
            } finally {
              setSaving(false);
            }
          }} disabled={saving}>
            Save
          </Button>
        </div>
      )}
      <table className="w-full border rounded-lg overflow-hidden">
        <thead className="bg-emerald-100">
          <tr>
            <th className="p-2 text-left">Product ID</th>
            <th className="p-2 text-left">Quantity</th>
            <th className="p-2 text-left">Reserved</th>
            <th className="p-2 text-left">Low Stock</th>
            <th className="p-2 text-left">Last Restocked</th>
            <th className="p-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((inv) => (
            <tr key={inv.id} className="border-b">
              <td className="p-2">{inv.productId}</td>
              <td className="p-2">
                {editId === inv.id ? (
                  <input
                    type="number"
                    value={editValues.quantity ?? inv.quantity}
                    min={0}
                    placeholder="Quantity"
                    title="Edit Quantity"
                    onChange={e => setEditValues(v => ({ ...v, quantity: Number(e.target.value) }))}
                    className="w-20 px-2 py-1 border rounded"
                  />
                ) : (
                  inv.quantity
                )}
              </td>
              <td className="p-2">{inv.reservedQuantity}</td>
              <td className="p-2">
                {editId === inv.id ? (
                  <input
                    type="number"
                    value={editValues.lowStockThreshold ?? inv.lowStockThreshold}
                    min={0}
                    placeholder="Low Stock"
                    title="Edit Low Stock Threshold"
                    onChange={e => setEditValues(v => ({ ...v, lowStockThreshold: Number(e.target.value) }))}
                    className="w-20 px-2 py-1 border rounded"
                  />
                ) : (
                  inv.lowStockThreshold
                )}
              </td>
              <td className="p-2">
                {editId === inv.id ? (
                  <input
                    type="datetime-local"
                    value={editValues.lastRestocked ? new Date(editValues.lastRestocked).toISOString().slice(0,16) : (inv.lastRestocked ? new Date(inv.lastRestocked).toISOString().slice(0,16) : "")}
                    placeholder="Last Restocked"
                    title="Edit Last Restocked"
                    onChange={e => setEditValues(v => ({ ...v, lastRestocked: e.target.value ? new Date(e.target.value).toISOString() : undefined }))}
                    className="w-48 px-2 py-1 border rounded"
                  />
                ) : (
                  inv.lastRestocked ? new Date(inv.lastRestocked).toLocaleString() : "-"
                )}
              </td>
              <td className="p-2 flex gap-2 flex-wrap">
                {editId === inv.id ? (
                  <>
                    <Button size="sm" variant="outline" onClick={async () => {
                      setSaving(true);
                      try {
                        await apiClient.put(`/inventory/${inv.productId}`, {
                          quantity: editValues.quantity ?? inv.quantity,
                          lowStockThreshold: editValues.lowStockThreshold ?? inv.lowStockThreshold,
                          lastRestocked: editValues.lastRestocked ?? inv.lastRestocked,
                        });
                        setInventory(list => list.map(item => item.id === inv.id ? { ...item, ...editValues } : item));
                        setEditId(null);
                        setEditValues({});
                      } catch (err: any) {
                        setError(err.message || "Failed to update inventory");
                      } finally {
                        setSaving(false);
                      }
                    }} disabled={saving}>
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => { setEditId(null); setEditValues({}); }} disabled={saving}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => { setEditId(inv.id); setEditValues({}); }}>
                      Edit
                    </Button>
                    <Button size="sm" variant="destructive" onClick={async () => {
                      if (!window.confirm("Are you sure you want to delete this inventory record?")) return;
                      setSaving(true);
                      try {
                        await apiClient.delete(`/inventory/${inv.productId}`);
                        setInventory(list => list.filter(item => item.id !== inv.id));
                      } catch (err: any) {
                        setError(err.message || "Failed to delete inventory");
                      } finally {
                        setSaving(false);
                      }
                    }}>
                      Delete
                    </Button>
                    <Button size="sm" variant="ghost" onClick={async () => {
                      setShowHistoryId(inv.id);
                      setLoading(true);
                      try {
                        const res = await apiClient.get(`/inventory/${inv.productId}/history`);
                        setHistory(res.data?.history || []);
                      } catch (err: any) {
                        setError(err.message || "Failed to load history");
                      } finally {
                        setLoading(false);
                      }
                    }}>
                      History
                    </Button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Pagination */}
      <div className="flex gap-2 mt-4 items-center">
        <Button size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Prev</Button>
        <span>Page {page} of {totalPages}</span>
        <Button size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</Button>
        <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} className="px-2 py-1 border rounded ml-2" title="Page size">
          {[10, 20, 50].map(size => <option key={size} value={size}>{size} / page</option>)}
        </select>
      </div>
      {/* Adjustment History Modal */}
      {showHistoryId && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full relative">
            <h2 className="text-lg font-bold mb-4">Inventory Adjustment History</h2>
            <Button size="sm" variant="ghost" className="absolute top-2 right-2" onClick={() => setShowHistoryId(null)}>Close</Button>
            <div className="max-h-80 overflow-y-auto">
              {history.length === 0 ? (
                <div className="text-emerald-700">No adjustment history found.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="p-1 text-left">Date</th>
                      <th className="p-1 text-left">Change</th>
                      <th className="p-1 text-left">Reason</th>
                      <th className="p-1 text-left">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h, i) => (
                      <tr key={i}>
                        <td className="p-1">{h.date ? new Date(h.date).toLocaleString() : "-"}</td>
                        <td className="p-1">{h.quantityChange}</td>
                        <td className="p-1">{h.reason}</td>
                        <td className="p-1">{h.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
