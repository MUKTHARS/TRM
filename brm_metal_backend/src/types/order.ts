import { Order, OrderItem, OrderStatus, Address, PaymentTransaction, Product } from '@prisma/client';

export interface OrderWithDetails extends Omit<Order, 'createdBy' | 'updatedBy' | 'deletedAt'> {
  orderItems: (OrderItem & {
    product: Product;
  })[];
  shippingAddress: Address;
  billingAddress: Address;
  paymentTransactions: PaymentTransaction[];
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
}

export interface CreateOrderRequest {
  userId: string;
  orderItems: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
  shippingAddressId: string;
  billingAddressId: string;
  notes?: string;
}

export interface UpdateOrderRequest {
  status?: OrderStatus;
  notes?: string;
  shippingAddressId?: string;
  billingAddressId?: string;
}

export interface OrderListQuery {
  page?: number;
  limit?: number;
  userId?: string;
  status?: OrderStatus;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  sortBy?: 'orderNumber' | 'totalAmount' | 'createdAt' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface OrderListResponse {
  orders: OrderWithDetails[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    totalOrders: number;
    totalAmount: number;
    statusCounts: Record<OrderStatus, number>;
  };
}

export interface OrderCalculation {
  subtotalAmount: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  totalAmount: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
  product?: Product;
}

export interface OrderSummary {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  itemCount: number;
  createdAt: Date;
}