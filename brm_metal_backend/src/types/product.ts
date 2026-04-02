import { Product, Category, Inventory, MetalType } from '@prisma/client';

export interface ProductWithDetails extends Omit<Product, 'createdBy' | 'updatedBy' | 'deletedAt'> {
  category: Category;
  inventory?: Inventory;
  stockQuantity?: number;
  outOfStock?: boolean;
  inStock?: boolean;
  displayPrice?: number;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  shortDescription?: string;
  sku: string;
  price: number;
  weight?: number;
  weightUnit?: string; // g, oz, kg, ct - stored on inventory
  purity?: string;
  metalType: MetalType;
  categoryId: string;
  images?: string[];
  isActive?: boolean;
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  initialQuantity?: number;
  lowStockThreshold?: number;
  specifications?: Record<string, any>;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  shortDescription?: string;
  price?: number;
  weight?: number;
  purity?: string;
  metalType?: MetalType;
  categoryId?: string;
  images?: string[];
  isActive?: boolean;
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  specifications?: Record<string, any>;
}

export interface ProductListQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  metalType?: MetalType;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  sortBy?: 'name' | 'price' | 'createdAt' | 'weight';
  sortOrder?: 'asc' | 'desc';
}

export interface ProductListResponse {
  products: ProductWithDetails[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    categories: Category[];
    metalTypes: MetalType[];
    priceRange: {
      min: number;
      max: number;
    };
    weights: string[]; // from inventory, e.g. ["1 oz", "10 g", "1 kg"]
  };
}

export interface CategoryWithProducts extends Category {
  products?: Product[];
  children?: CategoryWithProducts[];
  parent?: Category;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  slug: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  slug?: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
}