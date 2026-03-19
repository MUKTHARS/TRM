'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Filter,
  Grid,
  List,
  Star,
  ShoppingCart,
  Heart,
  X,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cart';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

// Types
interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  metal: string;
  metalType: string;
  weight: string;
  purity: string;
  year?: number;
  rating?: number;
  reviews?: number;
  inStock: boolean;
  outOfStock?: boolean;
  availableQuantity?: number;
  image?: string;
  images?: string[];
  description: string;
  category: string;
  categoryId?: string;
  featured: boolean;
  sku?: string;
}

interface FilterState {
  search: string;
  metal: string[];
  category: string[];
  priceRange: [number, number];
  weight: string[];
  purity: string[];
  inStock: boolean | null;
  featured: boolean | null;
  sortBy: string;
}

const sortOptions = [
  { value: 'featured', label: 'Featured First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name', label: 'Name A-Z' },
  { value: 'name-desc', label: 'Name Z-A' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest First' }
];

const ITEMS_PER_PAGE = 12;

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Filter Section Component
interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const FilterSection: React.FC<FilterSectionProps> = ({ title, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-emerald-200 pb-4 mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left mb-3"
      >
        <h3 className="font-semibold text-emerald-900">{title}</h3>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-emerald-600" />
        ) : (
          <ChevronDown className="w-4 h-4 text-emerald-600" />
        )}
      </button>
      {isOpen && <div className="space-y-2">{children}</div>}
    </div>
  );
};

// Checkbox Filter Component
interface CheckboxFilterProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  count?: number;
}

const CheckboxFilter: React.FC<CheckboxFilterProps> = ({ label, checked, onChange, count }) => {
  return (
    <label className="flex items-center space-x-2 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 text-emerald-600 border-emerald-300 rounded focus:ring-2 focus:ring-emerald-500 focus:ring-offset-0"
      />
      <span className="text-sm text-emerald-800 group-hover:text-emerald-900 transition-colors">
        {label}
      </span>
      {count !== undefined && (
        <span className="text-xs text-emerald-600 ml-auto">({count})</span>
      )}
    </label>
  );
};

// Product Card Component
interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
  onAddToCart: (product: Product, quantity?: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, viewMode, onAddToCart }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-emerald-100 hover:shadow-md transition-shadow overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="md:w-48 lg:w-64 flex-shrink-0">
            <div className="aspect-square bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center relative">
              {!imageError && product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="text-center p-4">
                  <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-full flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-amber-200" />
                  </div>
                  <p className="text-xs text-emerald-700">{product.metal}</p>
                </div>
              )}
              {product.featured && (
                <div className="absolute top-2 left-2 bg-gradient-to-r from-amber-400 to-amber-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Featured
                </div>
              )}
              {!product.inStock && (
                <div className="absolute top-2 right-2 bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                  Out of Stock
                </div>
              )}
              {product.inStock && (
                <div className="absolute bottom-2 right-2 bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium">
                  {`Available: ${product.availableQuantity ?? 0}`}
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${product.metal === 'Gold' ? 'bg-gradient-to-r from-amber-300 to-amber-400 text-emerald-900' :
                      product.metal === 'Silver' ? 'bg-gradient-to-r from-slate-300 to-slate-400 text-slate-800' :
                        product.metal === 'Platinum' ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800' :
                          'bg-gradient-to-r from-emerald-300 to-emerald-400 text-emerald-900'
                      }`}>
                      {product.metal}
                    </span>
                    {product.rating && (
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-amber-400 fill-current" />
                        <span className="text-sm text-emerald-700">
                          {product.rating.toFixed(1)} ({product.reviews})
                        </span>
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-semibold text-emerald-900 mb-2">
                    {product.name}
                  </h3>
                  <p className="text-sm text-emerald-700 mb-3 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-emerald-700 mb-4">
                    <span>{product.weight}</span>
                    <span>•</span>
                    <span>{product.purity}</span>
                    {product.year && (
                      <>
                        <span>•</span>
                        <span>{product.year}</span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className="p-2 hover:bg-emerald-50 rounded-full transition-colors ml-4"
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-emerald-600 text-emerald-600' : 'text-emerald-500'}`} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-emerald-200">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-emerald-900">
                    {formatCurrency(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <>
                      <span className="text-sm text-emerald-600 line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                      <span className="text-sm text-emerald-700 font-medium">
                        Save {formatCurrency(product.originalPrice - product.price)}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  style={{
                    borderColor: '#d4af37',
                    color: '#1a472a'
                  }}
                  asChild
                >
                  <Link href={`/products/${product.id}`}>
                    View Details
                  </Link>
                </Button>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min={1}
                    max={product.availableQuantity ?? 1}
                    value={selectedQuantity}
                    onChange={e => setSelectedQuantity(Math.max(1, Math.min(Number(e.target.value), product.availableQuantity ?? 1)))}
                    disabled={!product.inStock}
                    className="w-16 px-2 py-1 border border-emerald-300 rounded text-sm text-emerald-900"
                  />
                  <Button
                    size="sm"
                    style={{
                      backgroundColor: '#d4af37', // Gold
                      color: '#1a472a' // Emerald Green text
                    }}
                    className="hover:bg-amber-500"
                    onClick={() => onAddToCart(product, selectedQuantity)}
                    disabled={!product.inStock || selectedQuantity > (product.availableQuantity ?? 1)}
                  >
                    <ShoppingCart className="w-4 h-4 mr-1" />
                    {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="bg-white rounded-lg shadow-sm border border-emerald-100 hover:shadow-lg transition-all duration-300 overflow-hidden group">
      <div className="relative">
        <div className="aspect-square bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center relative overflow-hidden">
          {!imageError && product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="text-center p-4">
              <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-amber-200" />
              </div>
              <p className="text-xs text-emerald-700">{product.metal}</p>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col space-y-2">
            {product.featured && (
              <div className="bg-gradient-to-r from-amber-400 to-amber-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center">
                <Sparkles className="w-3 h-3 mr-1" />
                Featured
              </div>
            )}
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-2 py-1 rounded text-xs font-medium">
                Save {formatCurrency(product.originalPrice - product.price)}
              </div>
            )}
          </div>

          {!product.inStock && (
            <div className="absolute top-2 right-2 bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
              Out of Stock
            </div>
          )}
          {product.inStock && (
            <div className="absolute bottom-2 right-2 bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium">
              {`Available: ${product.availableQuantity ?? 0}`}
            </div>
          )}

          <button
            onClick={() => setIsWishlisted(!isWishlisted)}
            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-emerald-50 opacity-0 group-hover:opacity-100 transition-opacity border border-emerald-200"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-emerald-600 text-emerald-600' : 'text-emerald-500'}`} />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${product.metal === 'Gold' ? 'bg-gradient-to-r from-amber-300 to-amber-400 text-emerald-900' :
            product.metal === 'Silver' ? 'bg-gradient-to-r from-slate-300 to-slate-400 text-slate-800' :
              product.metal === 'Platinum' ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800' :
                'bg-gradient-to-r from-emerald-300 to-emerald-400 text-emerald-900'
            }`}>
            {product.metal}
          </span>
          {product.rating && (
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-amber-400 fill-current" />
              <span className="text-sm text-emerald-700">
                {product.rating.toFixed(1)} ({product.reviews})
              </span>
            </div>
          )}
        </div>

        <h3 className="text-lg font-semibold text-emerald-900 mb-2">
          {product.name}
        </h3>

        <div className="text-sm text-emerald-700 mb-3">
          <span>{product.weight} • {product.purity}</span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-2xl font-bold text-emerald-900">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-emerald-600 line-through ml-2">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            style={{
              borderColor: '#d4af37',
              color: '#1a472a'
            }}
            className="flex-1"
            asChild
          >
            <Link href={`/products/${product.id}`}>
              View
            </Link>
          </Button>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              min={1}
              max={product.availableQuantity ?? 1}
              value={selectedQuantity}
              onChange={e => setSelectedQuantity(Math.max(1, Math.min(Number(e.target.value), product.availableQuantity ?? 1)))}
              disabled={!product.inStock}
              className="w-16 px-2 py-1 border border-emerald-300 rounded text-sm text-emerald-900"
            />
            <Button
              size="sm"
              style={{
                backgroundColor: '#d4af37', // Gold
                color: '#1a472a' // Emerald Green text
              }}
              className="flex-1 hover:bg-amber-500"
              onClick={() => onAddToCart(product, selectedQuantity)}
              disabled={!product.inStock || selectedQuantity > (product.availableQuantity ?? 1)}
            >
              <ShoppingCart className="w-4 h-4 mr-1" />
              {product.inStock ? 'Add' : 'Out'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Pagination Component
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  const pages = useMemo(() => {
    const pageNumbers: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('ellipsis');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('ellipsis');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('ellipsis');
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center space-x-2 mt-8">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-2 border border-emerald-300 rounded-md text-sm font-medium text-emerald-900 bg-white hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>

      {pages.map((page, index) => {
        if (page === 'ellipsis') {
          return (
            <span key={`ellipsis-${index}`} className="px-3 py-2 text-emerald-600">
              ...
            </span>
          );
        }

        return (
          <button
            key={page}
            onClick={() => onPageChange(page as number)}
            className={`px-4 py-2 border rounded-md text-sm font-medium transition-colors ${currentPage === page
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'border-emerald-300 text-emerald-900 bg-white hover:bg-emerald-50'
              }`}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-2 border border-emerald-300 rounded-md text-sm font-medium text-emerald-900 bg-white hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  );
};

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    metal: [],
    category: [],
    priceRange: [0, 50000],
    weight: [],
    purity: [],
    inStock: null,
    featured: null,
    sortBy: 'featured'
  });

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [weights, setWeights] = useState<string[]>([]);
  const [dynamicMetals, setDynamicMetals] = useState<string[]>([]);
  const [dynamicCategories, setDynamicCategories] = useState<string[]>([]);
  const [dynamicPurities, setDynamicPurities] = useState<string[]>([]);

  const { addToCart } = useCartStore();

  // Build weight display from inventory when present, else product
  const productWeightLabel = (p: any) => {
    if (p.inventory?.weight != null && p.inventory?.unit) {
      return `${Number(p.inventory.weight)} ${p.inventory.unit}`;
    }
    if (p.weight != null) return `${p.weight} ${p.unit || 'oz'}`;
    return 'N/A';
  };

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await apiClient.get('/products?limit=500');
        const data = response.data ?? response;
        const productsData = data.products || data.data?.products || [];

        if (Array.isArray(productsData)) {
          const mappedProducts = productsData.map((p: any) => ({
            id: p.id,
            name: p.name,
            price: p.displayPrice !== undefined ? Number(p.displayPrice) : Number(p.price),
            originalPrice: undefined, // Backend doesn't have original price yet
            metal: p.metalType ? p.metalType.charAt(0) + p.metalType.slice(1).toLowerCase() : 'Unknown',
            metalType: p.metalType,
            weight: productWeightLabel(p),
            purity: p.purity || 'N/A',
            year: undefined,
            rating: 5, // Mock rating
            reviews: 0,
            inStock: (p.inventory?.quantity || 0) > 0,
            outOfStock: (p.inventory?.quantity || 0) === 0,
            availableQuantity: p.inventory?.quantity || 0,
            image: p.images?.[0] || '',
            images: p.images || [],
            description: p.description || '',
            category: p.category?.name || 'Uncategorized',
            categoryId: p.categoryId,
            featured: p.isFeatured || false,
            sku: p.sku
          }));
          setProducts(mappedProducts);

          // Derive unique filter values from actual products
          const uniqueMetals = Array.from(new Set(mappedProducts.map((p: Product) => p.metal).filter((m: string) => m && m !== 'Unknown'))).sort() as string[];
          const uniqueCategories = Array.from(new Set(mappedProducts.map((p: Product) => p.category).filter((c: string) => c && c !== 'Uncategorized'))).sort() as string[];
          const uniqueWeights = Array.from(new Set(mappedProducts.map((p: Product) => p.weight).filter((w: string) => w && w !== 'N/A'))).sort() as string[];
          const uniquePurities = Array.from(new Set(mappedProducts.map((p: Product) => p.purity).filter((p: string) => p && p !== 'N/A'))).sort() as string[];
          setDynamicMetals(uniqueMetals);
          setDynamicCategories(uniqueCategories);
          setWeights(uniqueWeights);
          setDynamicPurities(uniquePurities);
        }
      } catch (error) {
        console.error('Failed to fetch products:', error);
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Initialize from URL params
  useEffect(() => {
    const metalParam = searchParams.get('metalType');
    const searchParam = searchParams.get('search');

    if (metalParam) {
      // Normalize to title case to match product.metal format (e.g. GOLD → Gold)
      const normalised = metalParam.charAt(0).toUpperCase() + metalParam.slice(1).toLowerCase();
      setFilters(prev => ({ ...prev, metal: [normalised] }));
    }
    if (searchParam) {
      setSearchTerm(searchParam);
      setFilters(prev => ({ ...prev, search: searchParam }));
    }
  }, [searchParams]);

  // Calculate price range from products
  const priceRange = useMemo((): [number, number] => {
    if (products.length === 0) return [0, 1000];
    const prices = products.map(p => p.price);
    return [Math.floor(Math.min(...prices)), Math.ceil(Math.max(...prices))];
  }, [products]);

  // Update price range in filters
  useEffect(() => {
    setFilters(prev => ({ ...prev, priceRange }));
  }, [priceRange]);

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    // Search filter
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        product.description.toLowerCase().includes(searchLower) ||
        product.metal.toLowerCase().includes(searchLower) ||
        product.sku?.toLowerCase().includes(searchLower)
      );
    }

    // Metal filter
    if (filters.metal.length > 0) {
      filtered = filtered.filter(product => filters.metal.includes(product.metal));
    }

    // Category filter
    if (filters.category.length > 0) {
      filtered = filtered.filter(product =>
        filters.category.some(cat =>
          product.category.toLowerCase() === cat.toLowerCase()
        )
      );
    }

    // Price range filter
    filtered = filtered.filter(product =>
      product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1]
    );

    // Weight filter
    if (filters.weight.length > 0) {
      filtered = filtered.filter(product => filters.weight.includes(product.weight));
    }

    // Purity filter
    if (filters.purity.length > 0) {
      filtered = filtered.filter(product => filters.purity.includes(product.purity));
    }

    // Stock filter
    if (filters.inStock !== null) {
      filtered = filtered.filter(product => product.inStock === filters.inStock);
    }

    // Featured filter
    if (filters.featured !== null) {
      filtered = filtered.filter(product => product.featured === filters.featured);
    }

    // Sort
    switch (filters.sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        filtered.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
        break;
    }

    return filtered;
  }, [products, filters, debouncedSearch]);

  // Calculate active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.metal.length > 0) count += filters.metal.length;
    if (filters.category.length > 0) count += filters.category.length;
    if (filters.weight.length > 0) count += filters.weight.length;
    if (filters.purity.length > 0) count += filters.purity.length;
    if (filters.inStock !== null) count++;
    if (filters.featured !== null) count++;
    if (filters.priceRange[0] !== priceRange[0] || filters.priceRange[1] !== priceRange[1]) count++;
    if (debouncedSearch) count++;
    return count;
  }, [filters, debouncedSearch, priceRange]);

  // Update filter helper
  const updateFilter = useCallback((key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  // Toggle array filter helper
  const toggleArrayFilter = useCallback((key: 'metal' | 'category' | 'weight' | 'purity', value: string) => {
    setFilters(prev => {
      const currentArray = prev[key] as string[];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      return { ...prev, [key]: newArray };
    });
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({
      search: '',
      metal: [],
      category: [],
      priceRange: priceRange,
      weight: [],
      purity: [],
      inStock: null,
      featured: null,
      sortBy: 'featured'
    });
    setSearchTerm('');
  }, [priceRange]);

  // Pagination
  const itemsPerPage = 12;
  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedProducts, currentPage]);

  const handleAddToCart = useCallback((product: Product, quantity: number = 1) => {
    addToCart(product.id, quantity);
    toast.success(`${product.name} added to cart`);
  }, [addToCart]);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-emerald-900 mb-2">
            BRM Metal Products
          </h1>
          <p className="text-emerald-800">
            Discover our extensive collection of precious metals
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters */}
          <aside className={`lg:w-64 flex-shrink-0 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto">
              {/* Mobile filter header */}
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <h2 className="text-lg font-semibold text-emerald-900">Filters</h2>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-2 hover:bg-emerald-50 rounded-full"
                >
                  <X className="w-5 h-5 text-emerald-700" />
                </button>
              </div>

              {/* Clear filters */}
              {activeFilterCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="w-full mb-4 text-sm text-emerald-700 hover:text-emerald-900 font-medium"
                >
                  Clear all filters ({activeFilterCount})
                </button>
              )}

              {/* Search */}
              <FilterSection title="Search" defaultOpen={true}>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-emerald-500" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      updateFilter('search', e.target.value);
                    }}
                    className="w-full pl-10 pr-4 py-2 border border-emerald-300 rounded-md text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                  />
                </div>
              </FilterSection>

              {/* Metal Type */}
              {dynamicMetals.length > 0 && (
                <FilterSection title="Metal Type">
                  {dynamicMetals.map(metal => (
                    <CheckboxFilter
                      key={metal}
                      label={metal}
                      checked={filters.metal.includes(metal)}
                      onChange={() => toggleArrayFilter('metal', metal)}
                    />
                  ))}
                </FilterSection>
              )}

              {/* Category */}
              {dynamicCategories.length > 0 && (
                <FilterSection title="Category">
                  {dynamicCategories.map(category => (
                    <CheckboxFilter
                      key={category}
                      label={category}
                      checked={filters.category.some(c => c.toLowerCase() === category.toLowerCase())}
                      onChange={() => toggleArrayFilter('category', category)}
                    />
                  ))}
                </FilterSection>
              )}

              {/* Price Range */}
              <FilterSection title="Price Range">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      value={filters.priceRange[0]}
                      onChange={(e) => updateFilter('priceRange', [Number(e.target.value), filters.priceRange[1]])}
                      className="w-full px-3 py-2 border border-emerald-300 rounded-md text-sm text-emerald-900"
                      placeholder="Min"
                    />
                    <span className="text-emerald-600">-</span>
                    <input
                      type="number"
                      value={filters.priceRange[1]}
                      onChange={(e) => updateFilter('priceRange', [filters.priceRange[0], Number(e.target.value)])}
                      className="w-full px-3 py-2 border border-emerald-300 rounded-md text-sm text-emerald-900"
                      placeholder="Max"
                    />
                  </div>
                  <div className="text-xs text-emerald-600">
                    {formatCurrency(filters.priceRange[0])} - {formatCurrency(filters.priceRange[1])}
                  </div>
                </div>
              </FilterSection>

              {/* Weight (from inventory) */}
              {weights.length > 0 && (
                <FilterSection title="Weight">
                  {weights.map(weight => (
                    <CheckboxFilter
                      key={weight}
                      label={weight}
                      checked={filters.weight.includes(weight)}
                      onChange={() => toggleArrayFilter('weight', weight)}
                    />
                  ))}
                </FilterSection>
              )}

              {/* Purity */}
              {dynamicPurities.length > 0 && (
                <FilterSection title="Purity">
                  {dynamicPurities.map(purity => (
                    <CheckboxFilter
                      key={purity}
                      label={purity}
                      checked={filters.purity.includes(purity)}
                      onChange={() => toggleArrayFilter('purity', purity)}
                    />
                  ))}
                </FilterSection>
              )}

              {/* Availability */}
              <FilterSection title="Availability">
                <CheckboxFilter
                  label="In Stock Only"
                  checked={filters.inStock === true}
                  onChange={(checked) => updateFilter('inStock', checked ? true : null)}
                />
                <CheckboxFilter
                  label="Featured Products"
                  checked={filters.featured === true}
                  onChange={(checked) => updateFilter('featured', checked ? true : null)}
                />
              </FilterSection>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Top Bar */}
            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-4 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {/* Results count and mobile filter button */}
                <div className="flex items-center space-x-4 w-full sm:w-auto">
                  <button
                    onClick={() => setShowMobileFilters(true)}
                    className="lg:hidden flex items-center space-x-2 px-4 py-2 border border-emerald-300 rounded-md text-sm font-medium text-emerald-900 hover:bg-emerald-50"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="bg-emerald-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                  <p className="text-sm text-emerald-700">
                    Showing <span className="font-medium">{paginatedProducts.length}</span> of{' '}
                    <span className="font-medium">{filteredAndSortedProducts.length}</span> products
                  </p>
                </div>

                {/* Sort and View */}
                <div className="flex items-center space-x-4 w-full sm:w-auto">
                  <select
                    value={filters.sortBy}
                    onChange={(e) => updateFilter('sortBy', e.target.value)}
                    className="px-4 py-2 border border-emerald-300 rounded-md text-sm font-medium text-emerald-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex border border-emerald-300 rounded-md overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 ${viewMode === 'grid' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'}`}
                    >
                      <Grid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 ${viewMode === 'list' ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'}`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Products */}
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                <p className="mt-4 text-emerald-700">Loading products...</p>
              </div>
            ) : paginatedProducts.length > 0 ? (
              <>
                <div className={`grid gap-6 ${viewMode === 'grid'
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1'
                  }`}>
                  {paginatedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      viewMode={viewMode}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border border-emerald-100">
                <Search className="w-16 h-16 mx-auto text-emerald-400 mb-4" />
                <h3 className="text-lg font-medium text-emerald-900 mb-2">No products found</h3>
                <p className="text-emerald-700 mb-4">Try adjusting your search or filter criteria</p>
                {activeFilterCount > 0 && (
                  <Button
                    onClick={clearFilters}
                    variant="outline"
                    style={{
                      borderColor: '#d4af37',
                      color: '#1a472a'
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Overlay */}
      {showMobileFilters && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setShowMobileFilters(false)}
        />
      )}
    </MainLayout>
  );
}