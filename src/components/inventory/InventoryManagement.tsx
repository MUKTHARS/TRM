"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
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
  DollarSign,
  Scale,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  X,
  ArrowUpRight,
  RefreshCw
} from "lucide-react";
import { toast } from 'react-hot-toast';

// Interfaces matching Backend Types
interface Product {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  price: number;
  weight: number;
  purity: string;
  metalType: string;
  categoryId: string;
  images: string[];
  specifications?: Record<string, any>;
}

interface InventoryItem {
  id: string;
  productId: string;
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  weight?: number | null;
  unit?: string | null;
  lastRestocked: string | null;
  product: Product;
  updatedAt: string;
}

interface Category {
  id: string;
  name: string;
}

interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface InventorySummary {
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalValue: number;
}

export default function InventoryManagement() {
  // State
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<InventorySummary>({
    totalProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    totalValue: 0
  });

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "lowStock" | "outOfStock">("");

  // Pagination
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  // Default to creating new product since "Add Existing" by UUID is poor UX
  const [isCreatingNewProduct, setIsCreatingNewProduct] = useState(true);
  const [productIdToDelete, setProductIdToDelete] = useState<string | null>(null);

  // Forms
  const WEIGHT_UNITS = ['g', 'oz', 'kg', 'ct'] as const;

  const [form, setForm] = useState({
    productId: "",
    productName: "",
    quantity: 0,
    reservedQuantity: 0,
    lowStockThreshold: 10,
    weight: 0 as number,
    unit: "oz" as string,
    file: null as File | null
  });

  const [newProductForm, setNewProductForm] = useState({
    name: "",
    sku: "",
    categoryId: "",
    price: 0,
    weight: 0,
    weightUnit: "oz" as string,
    purity: "24K",
    metalType: "GOLD",
    description: "",
    initialQuantity: 0,
    lowStockThreshold: 10,
    imageUrls: [] as string[],
    files: [] as File[],
    specifications: [] as { key: string; value: string }[]
  });

  // Fetch Data
  useEffect(() => {
    fetchInventory();
  }, [search, statusFilter, pagination.page]);

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchInventory() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter === 'lowStock') params.append('lowStock', 'true');
      if (statusFilter === 'outOfStock') params.append('outOfStock', 'true');

      params.append('page', pagination.page.toString());
      params.append('limit', pagination.limit.toString());
      params.append('sortBy', 'updatedAt');
      params.append('sortOrder', 'desc');

      // The apiClient returns the response body directly
      const response: any = await apiClient.get(`/inventory?${params.toString()}`);

      // Handle various response structures (wrapped or unwrapped)
      // Controller returns { inventory: [], ... } directly, OR { data: { inventory... } } via interceptor logic
      const data = response.inventory ? response : (response.data || response);

      setItems(data.inventory || []);
      if (data.pagination) {
        setPagination(prev => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
          page: data.pagination.page
        }));
      }
      if (data.summary) {
        setSummary(data.summary);
      }

    } catch (error) {
      console.error("Failed to fetch inventory", error);
      toast.error("Failed to load inventory");
    }
    setLoading(false);
  }

  async function fetchCategories() {
    try {
      const response: any = await apiClient.get('/products/categories');
      // Helper to find array in response
      const cats = response.data?.categories || response.categories || response.data || [];
      setCategories(Array.isArray(cats) ? cats : []);

      if (Array.isArray(cats) && cats.length > 0 && !newProductForm.categoryId) {
        setNewProductForm(prev => ({ ...prev, categoryId: cats[0].id }));
      }
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  }

  // File Upload Helper
  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response: any = await apiClient.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000, // 60s for image uploads (default 10s can be too short)
    });
    const data = response.data?.data ?? response.data;
    return data?.url ?? response.data?.url ?? response.url;
  };

  // Modal Handlers
  function openAddModal() {
    setEditMode(false);
    setIsCreatingNewProduct(true); // Default to new product flow
    setForm({ productId: "", productName: "", quantity: 0, reservedQuantity: 0, lowStockThreshold: 10, weight: 0, unit: "oz", file: null });
    setNewProductForm({
      name: "", sku: "", categoryId: categories[0]?.id || "", price: 0, weight: 0, weightUnit: "oz",
      purity: "24K", metalType: "GOLD", description: "",
      initialQuantity: 0, lowStockThreshold: 10, imageUrls: [], files: [], specifications: [{ key: "Manufacturer", value: "" }]
    });
    setModalOpen(true);
  }

  function openEditModal(item: InventoryItem) {
    setEditMode(true);
    setIsCreatingNewProduct(false);

    const prod = item.product;
    const invWeight = item.weight != null ? Number(item.weight) : prod.weight;
    const invUnit = item.unit ?? "oz";
    setNewProductForm({
      name: prod.name,
      sku: prod.sku,
      categoryId: prod.categoryId,
      price: prod.price,
      weight: invWeight ?? 0,
      weightUnit: invUnit,
      purity: prod.purity,
      metalType: prod.metalType,
      description: prod.description || "",
      initialQuantity: item.quantity,
      lowStockThreshold: item.lowStockThreshold,
      imageUrls: prod.images || [],
      files: [],
      specifications: prod.specifications ? Object.entries(prod.specifications).map(([key, value]) => ({ key, value: String(value) })) : []
    });
    setForm({
      productId: item.productId,
      productName: prod.name,
      quantity: item.quantity,
      reservedQuantity: item.reservedQuantity,
      lowStockThreshold: item.lowStockThreshold,
      weight: invWeight ?? 0,
      unit: invUnit,
      file: null
    });
    setModalOpen(true);
  }

  // Specifications Helper
  function handleSpecChange(index: number, field: 'key' | 'value', value: string) {
    const specs = [...newProductForm.specifications];
    if (specs[index]) {
      specs[index][field] = value;
      setNewProductForm({ ...newProductForm, specifications: specs });
    }
  }

  function addSpec() {
    setNewProductForm({ ...newProductForm, specifications: [...newProductForm.specifications, { key: "", value: "" }] });
  }

  function removeSpec(index: number) {
    const specs = [...newProductForm.specifications];
    specs.splice(index, 1);
    setNewProductForm({ ...newProductForm, specifications: specs });
  }

  // Save Logic
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editMode) {
         // Update Inventory by ProductID
         await apiClient.put(`/inventory/${form.productId}`, {
           quantity: form.quantity,
           reservedQuantity: form.reservedQuantity,
           lowStockThreshold: form.lowStockThreshold,
           weight: newProductForm.weight,
           unit: newProductForm.weightUnit
         });

         // Update Product Images if changed (max 5)
         if (newProductForm.files.length > 0) {
           const uploadedUrls = await Promise.all(newProductForm.files.map(file => uploadFile(file)));
           // Keep only existing server URLs (not blob preview URLs), add new uploaded URLs, cap at 5
           const existingUrls = newProductForm.imageUrls.filter((u): u is string => typeof u === 'string' && !u.startsWith('blob:'));
           const allImages = [...existingUrls, ...uploadedUrls].slice(0, 5);
           await apiClient.put(`/products/${form.productId}`, {
             images: allImages
           });
         }

        // Update other product details
        const specsRecord: Record<string, string> = {};
        newProductForm.specifications.forEach(s => {
          if (s.key) specsRecord[s.key] = s.value;
        });

        await apiClient.put(`/products/${form.productId}`, {
          name: newProductForm.name,
          description: newProductForm.description,
          price: newProductForm.price,
          weight: newProductForm.weight,
          purity: newProductForm.purity,
          metalType: newProductForm.metalType,
          categoryId: newProductForm.categoryId,
          specifications: specsRecord
        });
        // Weight/unit are on inventory, already updated above

        toast.success("Inventory and Product updated successfully");
      } else if (isCreatingNewProduct) {
        // Create New Product flow
        let images: string[] = [];
        if (newProductForm.files.length > 0) {
            const uploadedUrls = await Promise.all(newProductForm.files.map(file => uploadFile(file)));
            images = uploadedUrls.slice(0, 5);
          } else if (newProductForm.imageUrls.length > 0) {
            images = newProductForm.imageUrls.slice(0, 5);
          }

        const productPayload = {
           ...newProductForm,
           weightUnit: newProductForm.weightUnit,
           images,
           files: undefined,
           imageUrls: undefined,
           specifications: newProductForm.specifications.reduce((acc, curr) => {
             if (curr.key) acc[curr.key] = curr.value;
             return acc;
           }, {} as Record<string, string>),
           initialQuantity: newProductForm.initialQuantity ?? 0,
           lowStockThreshold: newProductForm.lowStockThreshold ?? 10
         };

        // 1. Create Product (backend creates product + inventory in one transaction)
        const productRes: any = await apiClient.post('/products', productPayload);
        const newProduct = productRes.data?.product ?? productRes.data?.data?.product ?? productRes.product ?? productRes.data;

        if (!newProduct?.id) throw new Error("Failed to create product - no ID returned");

        // Backend createProduct already creates inventory; do NOT call POST /inventory again
        toast.success("Product and inventory created successfully");
      } else {
        // Fallback: Add existing product logic (using manually entered UUID)
        await apiClient.post('/inventory', {
          productId: form.productId,
          quantity: form.quantity,
          lowStockThreshold: form.lowStockThreshold,
          weight: form.weight,
          unit: form.unit
        });
        toast.success("Item added to inventory");
      }
      setModalOpen(false);
      fetchInventory();
    } catch (error: any) {
      console.error("Failed to save", error);
      toast.error(error.response?.data?.message || "Failed to save operation");
    }
    setLoading(false);
  }

  // Delete Logic
  async function handleDelete() {
    if (!productIdToDelete) return;
    setLoading(true);
    try {
      await apiClient.delete(`/inventory/${productIdToDelete}`);
      setProductIdToDelete(null);
      toast.success("Item removed from inventory");
      fetchInventory();
    } catch (error: any) {
      console.error("Failed to delete", error);
      toast.error("Failed to delete item");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">

      {/* Header Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Inventory Management</h1>
          <p className="text-gray-500 text-sm mt-1">Track stock levels, manage products, and monitor low stock alerts.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchInventory}
            className="p-2.5 text-gray-500 hover:text-emerald-600 bg-white border border-gray-200 hover:border-emerald-200 rounded-xl transition-all shadow-sm"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition-all shadow-sm hover:shadow-md font-medium"
          >
            <Plus className="w-4 h-4" />
            Add New Product
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group hover:border-emerald-200 transition-all">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">Total Products</p>
            <h3 className="text-2xl font-bold text-gray-900">{summary.totalProducts}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className={`bg-white p-5 rounded-2xl shadow-sm border flex items-center justify-between group transition-all cursor-pointer ${statusFilter === 'lowStock' ? 'border-amber-400 ring-2 ring-amber-100' : 'border-gray-100 hover:border-amber-200'}`} onClick={() => setStatusFilter(statusFilter === "lowStock" ? "" : "lowStock")}>
          <div>
            <p className="text-sm font-medium text-amber-600 mb-1">Low Stock Alerts</p>
            <h3 className="text-2xl font-bold text-gray-900">{summary.lowStockProducts}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className={`bg-white p-5 rounded-2xl shadow-sm border flex items-center justify-between group transition-all cursor-pointer ${statusFilter === 'outOfStock' ? 'border-red-400 ring-2 ring-red-100' : 'border-gray-100 hover:border-red-200'}`} onClick={() => setStatusFilter(statusFilter === "outOfStock" ? "" : "outOfStock")}>
          <div>
            <p className="text-sm font-medium text-red-600 mb-1">Out of Stock</p>
            <h3 className="text-2xl font-bold text-gray-900">{summary.outOfStockProducts}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
            <XCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Toolbar & Filter */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-white flex flex-col md:flex-row items-center gap-4 justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, SKU..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-gray-50/50 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={e => { setStatusFilter(e.target.value as any); setPagination(p => ({ ...p, page: 1 })); }}
                className="appearance-none pl-3 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 hover:bg-gray-50 transition-all cursor-pointer min-w-[160px]"
              >
                <option value="">All Stock Status</option>
                <option value="lowStock">Low Stock</option>
                <option value="outOfStock">Out of Stock</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <ChevronLeft className="w-3 h-3 -rotate-90" />
              </div>
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product Info</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category & SKU</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock Level</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Price/Weight</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {loading && items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-2"></div>
                      <p>Loading inventory...</p>
                    </div>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center opacity-60">
                      <Package className="w-12 h-12 text-gray-300 mb-2" />
                      <p className="text-gray-900 font-medium">No inventory items found</p>
                      <p className="text-sm">Try adding a new product or adjusting filters</p>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map(item => {
                  const isOut = item.quantity <= 0;
                  const isLow = item.quantity > 0 && item.quantity <= item.lowStockThreshold;

                  return (
                    <tr key={item.id} className="hover:bg-emerald-50/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-12 w-12 flex-shrink-0 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden flex items-center justify-center">
                            {item.product?.images?.[0] ? (
                              <img src={item.product?.images[0]} alt={item.product?.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-bold text-gray-900">{item.product?.name || "Unknown Product"}</div>
                            <div className="text-xs text-gray-500 truncate max-w-[200px] mt-0.5">{item.product?.description || "No description"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <div className="font-mono text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded w-fit">
                            {item.product?.sku}
                          </div>
                          <span className="text-xs text-emerald-700 font-medium capitalize">
                            {item.product?.metalType?.toLowerCase()} {item.product?.purity && `• ${item.product.purity}`}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            {isOut ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                                <XCircle className="w-3 h-3" /> Out of Stock ({item.quantity})
                              </span>
                            ) : isLow ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
                                <AlertTriangle className="w-3 h-3" /> Low Stock ({item.quantity})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200">
                                <CheckCircle className="w-3 h-3" /> In Stock ({item.quantity})
                              </span>
                            )}
                          </div>
                          <div className="flex text-xs text-gray-400 gap-3 px-1">
                            <span>Reserved: <span className="text-gray-600 font-medium">{item.reservedQuantity}</span></span>
                            <span>Threshold: <span className="text-gray-600 font-medium">{item.lowStockThreshold}</span></span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex flex-col items-end gap-0.5">
                          <span className="text-sm font-bold text-gray-900">${item.product?.price?.toLocaleString()}</span>
                          <span className="text-xs text-gray-500 font-medium">
                            {item.weight != null && item.unit ? `${Number(item.weight)} ${item.unit}` : item.product?.weight != null ? `${item.product.weight} oz` : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Edit Inventory"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setProductIdToDelete(item.productId)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Showing <span className="font-medium text-gray-900">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
              <span className="font-medium text-gray-900">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of{' '}
              <span className="font-medium text-gray-900">{pagination.total}</span> products
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm bg-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page >= pagination.totalPages}
                className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm bg-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setModalOpen(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{editMode ? "Edit Inventory Item" : "New Initial Product"}</h2>
                <p className="text-xs text-gray-500 mt-0.5">Manage stock details and product info.</p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6">

              {!editMode && (
                <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100/80 rounded-xl mb-4">
                  <button
                    type="button"
                    onClick={() => setIsCreatingNewProduct(true)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${isCreatingNewProduct ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                  >
                    Create New Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingNewProduct(false)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${!isCreatingNewProduct ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                  >
                    Manual Link (Advanced)
                  </button>
                </div>
              )}

              {isCreatingNewProduct ? (
                <div className="space-y-5 animate-in slide-in-from-left-2 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-semibold text-gray-700">Product Name <span className="text-red-500">*</span></label>
                      <input type="text" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        placeholder="e.g. 1oz Gold Bar Suisse"
                        value={newProductForm.name} onChange={e => setNewProductForm(f => ({ ...f, name: e.target.value }))} required />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">SKU Code <span className="text-red-500">*</span></label>
                      <input type="text" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        placeholder="GLD-BAR-001"
                        value={newProductForm.sku} onChange={e => setNewProductForm(f => ({ ...f, sku: e.target.value }))} required />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Category <span className="text-red-500">*</span></label>
                      <select className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm bg-white"
                        value={newProductForm.categoryId} onChange={e => setNewProductForm(f => ({ ...f, categoryId: e.target.value }))} required>
                        <option value="">Select Category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700 flex items-center gap-1"><DollarSign className="w-3 h-3" /> Price (GBP) <span className="text-red-500">*</span></label>
                      <input type="number" step="0.01" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        value={newProductForm.price} onChange={e => setNewProductForm(f => ({ ...f, price: parseFloat(e.target.value) }))} required />
                    </div>

                    <div className="space-y-1.5">

                      <label className="text-xs font-semibold text-gray-700 flex items-center gap-1"><Scale className="w-3 h-3" /> Weight (gms) <span className="text-red-500">*</span></label>
                      <input type="number" step="0.0001" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        value={newProductForm.weight} onChange={e => setNewProductForm(f => ({ ...f, weight: parseFloat(e.target.value) }))} required />

                      <label className="text-xs font-semibold text-gray-700 flex items-center gap-1"><Scale className="w-3 h-3" /> Weight <span className="text-red-500">*</span></label>
                      <div className="flex gap-2">
                        <input type="number" step="0.0001" min={0} className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                          value={newProductForm.weight || ""} onChange={e => setNewProductForm(f => ({ ...f, weight: parseFloat(e.target.value) || 0 }))} placeholder="e.g. 1" required />
                        <select className="w-24 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm bg-white"
                          value={newProductForm.weightUnit} onChange={e => setNewProductForm(f => ({ ...f, weightUnit: e.target.value }))}>
                          {WEIGHT_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </div>

                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Metal Type</label>
                      <select className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm bg-white"
                        value={newProductForm.metalType} onChange={e => setNewProductForm(f => ({ ...f, metalType: e.target.value }))}>
                        <option value="GOLD">Gold</option>
                        <option value="SILVER">Silver</option>
                        <option value="PLATINUM">Platinum</option>
                        <option value="PALLADIUM">Palladium</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Purity</label>
                      <input type="text" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        value={newProductForm.purity} onChange={e => setNewProductForm(f => ({ ...f, purity: e.target.value }))} placeholder="e.g. 24K" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700">Description</label>
                    <textarea className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm min-h-[80px]"
                      value={newProductForm.description} onChange={e => setNewProductForm(f => ({ ...f, description: e.target.value }))} placeholder="Product description..." />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700 flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Product Images (Up to 5)</label>
                    <div className="space-y-3">
                      {/* Image previews */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                        {newProductForm.imageUrls.map((url, idx) => (
                          <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 shadow-sm group">
                            <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setNewProductForm(f => ({ 
                              ...f, 
                              imageUrls: f.imageUrls.filter((_, i) => i !== idx),
                              files: f.files.filter((_, i) => i !== idx)
                            }))}
                              className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                              <XCircle className="w-5 h-5 text-white" />
                            </button>
                          </div>
                        ))}
                        {newProductForm.imageUrls.length < 5 && (
                          <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors group">
                            <div className="text-center">
                              <Plus className="w-6 h-6 text-gray-400 group-hover:text-emerald-600 mx-auto" />
                              <p className="text-xs text-gray-500 mt-1">Add</p>
                            </div>
                            <input type="file" accept="image/*" className="hidden"
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file && newProductForm.imageUrls.length < 5) {
                                  setNewProductForm(f => ({ 
                                    ...f, 
                                    files: [...f.files, file],
                                    imageUrls: [...f.imageUrls, URL.createObjectURL(file)]
                                  }));
                                }
                              }}
                            />
                          </label>
                        )}
                      </div>
                      <p className="text-xs text-gray-400">Recommended: Square images, 800x800px. Max 5MB per image, up to 5 images total.</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Initial Quantity</label>
                      <input type="number" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        value={newProductForm.initialQuantity} onChange={e => setNewProductForm(f => ({ ...f, initialQuantity: parseInt(e.target.value) }))} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700 text-amber-600">Low Stock Alert At</label>
                      <input type="number" className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all text-sm"
                        value={newProductForm.lowStockThreshold} onChange={e => setNewProductForm(f => ({ ...f, lowStockThreshold: parseInt(e.target.value) }))} />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 space-y-3">
                    <label className="text-xs font-semibold text-gray-700">Specifications</label>
                    {newProductForm.specifications.map((spec, index) => (
                      <div key={index} className="flex gap-2">
                        <input type="text" placeholder="Detail (e.g. Diameter)" className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                          value={spec.key} onChange={e => handleSpecChange(index, 'key', e.target.value)} />
                        <input type="text" placeholder="Value (e.g. 32mm)" className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                          value={spec.value} onChange={e => handleSpecChange(index, 'value', e.target.value)} />
                        <button type="button" onClick={() => removeSpec(index)} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                    <button type="button" onClick={addSpec} className="text-xs text-emerald-600 font-medium hover:text-emerald-700 flex items-center gap-1">
                      <Plus className="w-3 h-3" /> Add Specification
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5 animate-in slide-in-from-right-2 duration-300">
                  {editMode ? (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-4">
                        <div className="p-3 bg-white rounded-lg shadow-sm">
                          <Package className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{form.productName}</h3>
                          <p className="text-xs text-gray-500 font-mono mt-0.5">{form.productId}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-gray-700">Name</label>
                          <input type="text" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            value={newProductForm.name} onChange={e => setNewProductForm({ ...newProductForm, name: e.target.value })} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-gray-700">Price</label>
                          <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                            value={newProductForm.price} onChange={e => setNewProductForm({ ...newProductForm, price: parseFloat(e.target.value) })} />
                        </div>
                        <div className="space-y-1.5 col-span-2">
                          <label className="text-xs font-semibold text-gray-700">Description</label>
                          <textarea className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm min-h-[60px]"
                            value={newProductForm.description} onChange={e => setNewProductForm({ ...newProductForm, description: e.target.value })} />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-gray-100">
                        <label className="text-xs font-semibold text-gray-700 mb-2 block">Specifications</label>
                        {newProductForm.specifications.map((spec, index) => (
                          <div key={index} className="flex gap-2 mb-2">
                            <input type="text" className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                              value={spec.key} onChange={e => handleSpecChange(index, 'key', e.target.value)} />
                            <input type="text" className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                              value={spec.value} onChange={e => handleSpecChange(index, 'value', e.target.value)} />
                            <button type="button" onClick={() => removeSpec(index)} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        ))}
                        <button type="button" onClick={addSpec} className="text-xs text-emerald-600 font-medium hover:text-emerald-700 flex items-center gap-1">
                          <Plus className="w-3 h-3" /> Add Specification
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Product UUID <span className="text-red-500">*</span></label>
                      <input type="text" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm font-mono"
                        value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))} required placeholder="Enter existing Product ID" />
                      <p className="text-[10px] text-gray-400">Use this only if you want to link inventory to a product ID that already exists but isn't in the list.</p>
                    </div>
                  )}

                  {editMode && (
                    <div className="space-y-3">
                      <label className="text-xs font-semibold text-gray-700 flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Update Product Images</label>
                      <div className="space-y-3">
                        {/* Current images */}
                        {newProductForm.imageUrls.length > 0 && (
                          <div>
                            <p className="text-xs text-gray-600 mb-2">Current images:</p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                              {newProductForm.imageUrls.map((url, idx) => (
                                <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 shadow-sm group">
                                  <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                                  <button type="button" onClick={() => setNewProductForm(f => ({ 
                                    ...f, 
                                    imageUrls: f.imageUrls.filter((_, i) => i !== idx),
                                    files: f.files.filter((_, i) => i !== idx)
                                  }))}
                                    className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                                    <XCircle className="w-5 h-5 text-white" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {/* Add more images */}
                        {newProductForm.imageUrls.length < 5 && (
                          <div>
                            <p className="text-xs text-gray-600 mb-2">Add up to {5 - newProductForm.imageUrls.length} more image{5 - newProductForm.imageUrls.length !== 1 ? 's' : ''}:</p>
                            <input type="file" accept="image/*" multiple className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 transition-all cursor-pointer"
                              onChange={e => {
                                const files = Array.from(e.target.files || []);
                                const available = 5 - newProductForm.imageUrls.length;
                                const toAdd = files.slice(0, available);
                                
                                setNewProductForm(f => ({
                                  ...f,
                                  files: [...f.files, ...toAdd],
                                  imageUrls: [...f.imageUrls, ...toAdd.map(file => URL.createObjectURL(file))]
                                }));
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 border-t border-gray-100 pt-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Quantity</label>
                      <input type="number" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700 text-gray-500">Reserved</label>
                      <input type="number" className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 outline-none transition-all text-sm"
                        value={form.reservedQuantity} onChange={e => setForm(f => ({ ...f, reservedQuantity: Number(e.target.value) }))} disabled={!editMode} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700 text-amber-600">Low Stock Alert</label>
                      <input type="number" className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all text-sm"
                        value={form.lowStockThreshold} onChange={e => setForm(f => ({ ...f, lowStockThreshold: Number(e.target.value) }))} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700 flex items-center gap-1"><Scale className="w-3 h-3" /> Weight</label>
                      <input type="number" step="0.0001" min={0} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm"
                        value={editMode ? (newProductForm.weight || "") : (form.weight || "")} onChange={e => {
                          const v = parseFloat(e.target.value) || 0;
                          if (editMode) setNewProductForm(f => ({ ...f, weight: v })); else setForm(f => ({ ...f, weight: v }));
                        }} placeholder="e.g. 1" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Unit</label>
                      <select className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm bg-white"
                        value={editMode ? newProductForm.weightUnit : form.unit} onChange={e => {
                          if (editMode) setNewProductForm(f => ({ ...f, weightUnit: e.target.value })); else setForm(f => ({ ...f, unit: e.target.value }));
                        }}>
                        {WEIGHT_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-colors">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-medium transition-colors disabled:opacity-70 shadow-sm flex items-center justify-center gap-2">
                  {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  {loading ? "Saving..." : (editMode ? "Update Details" : (isCreatingNewProduct ? "Create & Add" : "Add to Inventory"))}
                </button>
              </div>
            </form>
          </div>
        </div >
      )
      }

      {/* Delete Confirmation */}
      {
        productIdToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setProductIdToDelete(null)}></div>
            <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-in fade-in zoom-in-95 duration-200">
              <div className="flex flex-col items-center text-center">
                <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Item</h3>
                <p className="text-gray-500 mb-6 text-sm">Are you sure you want to remove this item from inventory? This will soft-delete the inventory record.</p>
                <div className="flex gap-3 w-full">
                  <button type="button" onClick={() => setProductIdToDelete(null)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-colors">Cancel</button>
                  <button type="button" onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors shadow-sm">Delete</button>
                </div>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
