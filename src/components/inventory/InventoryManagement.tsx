"use client";

import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api-url";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Filter,
  Package,
  AlertTriangle,
  CheckCircle,
  Image as ImageIcon,
  XCircle,
  Archive,
  DollarSign,
  Scale
} from "lucide-react";
import { toast } from 'react-hot-toast';

interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  weight: number;
  purity: string;
  metalType: string;
  categoryId: string;
  images: string[];
}

interface InventoryItem {
  id: string; // Inventory ID
  productId: string;
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  lastRestocked: string | null;
  product?: Product;
}

interface Category {
  id: string;
  name: string;
}

export default function InventoryManagement() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(""); // "" | "lowStock" | "outOfStock"

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isCreatingNewProduct, setIsCreatingNewProduct] = useState(true);

  // Forms
  const [form, setForm] = useState({
    productId: "",
    productName: "", // For display in edit mode
    quantity: 0,
    reservedQuantity: 0,
    lowStockThreshold: 10,
    file: null as File | null
  });

  const [newProductForm, setNewProductForm] = useState({
    name: "",
    sku: "",
    categoryId: "",
    price: 0,
    weight: 0,
    purity: "24K",
    metalType: "GOLD",
    description: "",
    initialQuantity: 0,
    lowStockThreshold: 10,
    imageUrlInput: "",
    file: null as File | null
  });

  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchInventory();
    fetchCategories();
  }, [search, filter]);

  async function fetchInventory() {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.append('search', search);

      const res = await fetch(getApiUrl(`/inventory?${query.toString()}`));
      const data = await res.json();

      let fetchedItems: InventoryItem[] = data.data?.inventory || data.items || [];

      if (filter === 'outOfStock') {
        fetchedItems = fetchedItems.filter(i => i.quantity === 0);
      } else if (filter === 'lowStock') {
        fetchedItems = fetchedItems.filter(i => i.quantity <= i.lowStockThreshold && i.quantity > 0);
      }

      setItems(fetchedItems);
    } catch (err) {
      console.error("Failed to fetch inventory", err);
      toast.error("Failed to load inventory");
    }
    setLoading(false);
  }

  async function fetchCategories() {
    try {
      const res = await fetch(getApiUrl('/products/categories'));
      const data = await res.json();
      setCategories(data.data?.categories || []);
      if (!editMode && data.data?.categories.length > 0 && !newProductForm.categoryId) {
        setNewProductForm(f => ({ ...f, categoryId: data.data.categories[0].id }));
      }
    } catch (err) {
      console.error("Failed to fetch categories", err);
      toast.error("Failed to load categories");
    }
  }

  function openAddModal() {
    setEditMode(false);
    setIsCreatingNewProduct(true);
    setForm({ productId: "", productName: "", quantity: 0, reservedQuantity: 0, lowStockThreshold: 10, file: null });
    setNewProductForm({
      name: "", sku: "", categoryId: categories.length > 0 ? (categories[0]?.id || "") : "", price: 0, weight: 0,
      purity: "24K", metalType: "GOLD", description: "",
      initialQuantity: 0, lowStockThreshold: 10, imageUrlInput: "", file: null
    });
    setModalOpen(true);
  }

  function openEditModal(item: InventoryItem) {
    setEditMode(true);
    setIsCreatingNewProduct(false);
    setForm({
      productId: item.productId,
      productName: item.product?.name || "Unknown Product",
      quantity: item.quantity,
      reservedQuantity: item.reservedQuantity,
      lowStockThreshold: item.lowStockThreshold,
      file: null
    });
    setModalOpen(true);
  }

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(getApiUrl('/upload'), {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    return data.data.url;
  };

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode) {
        await fetch(getApiUrl(`/inventory/${form.productId}`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quantity: form.quantity,
            reservedQuantity: form.reservedQuantity,
            lowStockThreshold: form.lowStockThreshold
          }),
        });

        if (form.file) {
          const imageUrl = await uploadFile(form.file);
          await fetch(getApiUrl(`/products/${form.productId}`), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              images: [imageUrl]
            }),
          });
        }
        toast.success("Inventory updated successfully");
      } else if (isCreatingNewProduct) {
        let images: string[] = [];
        if (newProductForm.file) {
          const imageUrl = await uploadFile(newProductForm.file);
          images = [imageUrl];
        } else if (newProductForm.imageUrlInput && !newProductForm.file) {
          images = [newProductForm.imageUrlInput];
        }

        const payload = {
          ...newProductForm,
          images,
          file: undefined,
          imageUrlInput: undefined
        };

        const res = await fetch(getApiUrl('/products'), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error("Failed to create product");
        toast.success("Product created successfully");
      } else {
        await fetch(getApiUrl('/inventory'), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: form.productId,
            quantity: form.quantity,
            reservedQuantity: form.reservedQuantity,
            lowStockThreshold: form.lowStockThreshold
          }),
        });
        toast.success("Item added to inventory");
      }
      setModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      console.error("Failed to save", err);
      toast.error("Failed to save. Please check details.");
    }
    setLoading(false);
  }

  async function handleDelete() {
    if (!deleteId) return;
    setLoading(true);
    try {
      await fetch(getApiUrl(`/inventory/${deleteId}`), { method: "DELETE" });
      setDeleteId(null);
      toast.success("Item removed from inventory");
      fetchInventory();
    } catch (err) {
      console.error("Failed to delete", err);
      toast.error("Failed to delete item");
    }
    setLoading(false);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-gray-500 text-sm mt-1">Track stock levels, add new products, and manage alerts</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Item
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by product name, SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all text-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="flex-1 md:w-48 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 outline-none"
          >
            <option value="">All Items</option>
            <option value="lowStock">Low Stock Alerts</option>
            <option value="outOfStock">Out of Stock</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">SKU & Category</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Reserved</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Restocked</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && items.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">Loading inventory...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">No inventory items found.</td></tr>
              ) : (
                items.map(item => {
                  const isLowStock = item.quantity <= item.lowStockThreshold && item.quantity > 0;
                  const isOut = item.quantity === 0;

                  return (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden flex items-center justify-center">
                            {item.product?.images?.[0] ? (
                              <img src={item.product?.images[0]} alt={item.product?.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{item.product?.name || "Unknown Product"}</div>
                            <div className="text-xs text-gray-500 truncate max-w-[150px]">{item.product?.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-mono">{item.product?.sku}</div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 mt-1">
                          {item.product?.metalType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                              <XCircle className="w-3 h-3" /> Out of Stock ({item.quantity})
                            </span>
                          ) : isLowStock ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                              <AlertTriangle className="w-3 h-3" /> Low Stock ({item.quantity})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                              <CheckCircle className="w-3 h-3" /> In Stock ({item.quantity})
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 pl-1">Threshold: {item.lowStockThreshold}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.reservedQuantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.lastRestocked ? new Date(item.lastRestocked).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="text-gray-400 hover:text-emerald-600 transition-colors p-1"
                            title="Edit Inventory"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(item.productId)}
                            className="text-gray-400 hover:text-red-600 transition-colors p-1"
                            title="Delete Item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="text-lg font-semibold text-gray-900">{editMode ? "Edit Inventory" : "Add Inventory Item"}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-500"><XCircle className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6">
              {!editMode && (
                <div className="flex p-1 bg-gray-100 rounded-lg w-fit">
                  <button
                    type="button"
                    onClick={() => setIsCreatingNewProduct(true)}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${isCreatingNewProduct ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    New Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingNewProduct(false)}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${!isCreatingNewProduct ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    Existing Product
                  </button>
                </div>
              )}

              {isCreatingNewProduct ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-sm font-medium text-gray-700">Product Name</label>
                      <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                        value={newProductForm.name} onChange={e => setNewProductForm(f => ({ ...f, name: e.target.value }))} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">SKU</label>
                      <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                        value={newProductForm.sku} onChange={e => setNewProductForm(f => ({ ...f, sku: e.target.value }))} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Category</label>
                      <select className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                        value={newProductForm.categoryId} onChange={e => setNewProductForm(f => ({ ...f, categoryId: e.target.value }))} required>
                        <option value="">Select Category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><DollarSign className="w-3 h-3" /> Price</label>
                      <input type="number" step="0.01" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={newProductForm.price} onChange={e => setNewProductForm(f => ({ ...f, price: parseFloat(e.target.value) }))} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><Scale className="w-3 h-3" /> Weight (oz)</label>
                      <input type="number" step="0.0001" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={newProductForm.weight} onChange={e => setNewProductForm(f => ({ ...f, weight: parseFloat(e.target.value) }))} required />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Metal Type</label>
                      <select className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={newProductForm.metalType} onChange={e => setNewProductForm(f => ({ ...f, metalType: e.target.value }))}>
                        <option value="GOLD">Gold</option>
                        <option value="SILVER">Silver</option>
                        <option value="PLATINUM">Platinum</option>
                        <option value="PALLADIUM">Palladium</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Purity</label>
                      <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={newProductForm.purity} onChange={e => setNewProductForm(f => ({ ...f, purity: e.target.value }))} placeholder="e.g. 24K" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Description</label>
                    <textarea className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500 min-h-[80px]"
                      value={newProductForm.description} onChange={e => setNewProductForm(f => ({ ...f, description: e.target.value }))} />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Product Image</label>
                    <div className="flex items-start gap-4 p-4 border-2 border-dashed border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                      {newProductForm.imageUrlInput ? (
                        <div className="relative w-24 h-24 rounded-lg overflow-hidden border">
                          <img src={newProductForm.imageUrlInput} alt="Preview" className="w-full h-full object-cover" />
                          <button type="button" onClick={() => setNewProductForm(f => ({ ...f, imageUrlInput: "", file: null }))}
                            className="absolute top-1 right-1 bg-white p-0.5 rounded-full text-red-500 shadow-sm"><XCircle className="w-4 h-4" /></button>
                        </div>
                      ) : (
                        <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                          <ImageIcon className="w-8 h-8" />
                        </div>
                      )}
                      <div className="flex-1">
                        <input type="file" accept="image/*" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) setNewProductForm(f => ({ ...f, file, imageUrlInput: URL.createObjectURL(file) }));
                          }}
                        />
                        <p className="text-xs text-gray-500 mt-2">Recommended size: 800x800px. Max 5MB.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Initial Quantity</label>
                      <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={newProductForm.initialQuantity} onChange={e => setNewProductForm(f => ({ ...f, initialQuantity: parseInt(e.target.value) }))} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Low Stock Alert At</label>
                      <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={newProductForm.lowStockThreshold} onChange={e => setNewProductForm(f => ({ ...f, lowStockThreshold: parseInt(e.target.value) }))} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {editMode ? (
                    <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg flex items-center gap-3">
                      <div className="p-2 bg-white rounded-md shadow-sm">
                        <Package className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-emerald-900">{form.productName}</h3>
                        <p className="text-xs text-emerald-700 font-mono">{form.productId}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Product UUID</label>
                      <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))} required placeholder="Enter Product ID" />
                    </div>
                  )}

                  {editMode && (
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Update Product Image</label>
                      <div className="flex gap-4 items-center">
                        {form.file && <div className="text-xs text-green-600 font-medium">New image selected</div>}
                        <input type="file" accept="image/*" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) setForm(f => ({ ...f, file }));
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-100 pt-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Quantity</label>
                      <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Reserved</label>
                      <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={form.reservedQuantity} onChange={e => setForm(f => ({ ...f, reservedQuantity: Number(e.target.value) }))} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">Alert Threshold</label>
                      <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-emerald-500"
                        value={form.lowStockThreshold} onChange={e => setForm(f => ({ ...f, lowStockThreshold: Number(e.target.value) }))} />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-70">
                  {loading ? "Saving..." : (editMode ? "Update Details" : (isCreatingNewProduct ? "Create & Add" : "Add to Inventory"))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteId(null)}></div>
          <div className="relative bg-white rounded-xl shadow-xl p-6 max-w-sm w-full animate-in fade-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Item</h3>
              <p className="text-gray-500 mb-6">Are you sure you want to remove this item from inventory? This action cannot be undone.</p>
              <div className="flex gap-3 w-full">
                <button type="button" onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleDelete} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
