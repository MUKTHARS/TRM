import { Inventory, Product } from '@prisma/client';

export interface InventoryWithProduct extends Omit<Inventory, 'createdBy' | 'updatedBy' | 'deletedAt'> {
  product: Product;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
}

export interface UpdateInventoryRequest {
  quantity?: number;
  reservedQuantity?: number;
  lowStockThreshold?: number;
  weight?: number;
  unit?: string; // g, oz, kg, ct
  updatedBy?: string;
}

export interface InventoryAdjustmentRequest {
  productId: string;
  quantityChange: number;
  reason: string;
  notes?: string;
}

export interface InventoryReservationRequest {
  productId: string;
  quantity: number;
  reservationId: string;
  expiresAt?: Date;
}

export interface InventoryListQuery {
  page?: number;
  limit?: number;
  search?: string;
  lowStock?: boolean;
  outOfStock?: boolean;
  sortBy?: 'productName' | 'quantity' | 'reservedQuantity' | 'lastRestocked' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface InventoryListResponse {
  inventory: InventoryWithProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    totalProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalValue: number;
  };
}

export interface InventoryAdjustment {
  id: string;
  productId: string;
  quantityBefore: number;
  quantityAfter: number;
  quantityChange: number;
  reason: string;
  notes?: string;
  adjustedBy: string;
  adjustedAt: Date;
}

export interface InventoryReservation {
  id: string;
  productId: string;
  quantity: number;
  reservationId: string;
  expiresAt: Date;
  createdAt: Date;
  isActive: boolean;
}