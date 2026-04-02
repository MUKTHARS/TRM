import { ShoppingCart, CartItem, Product } from '@prisma/client';

export interface CartWithItems extends Omit<ShoppingCart, 'createdBy' | 'updatedBy' | 'deletedAt'> {
  items: (CartItem & {
    product: Product;
  })[];
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  estimatedTax: number;
  estimatedShipping: number;
  estimatedTotal: number;
}

export interface CartItemWithDetails extends CartItem {
  product: Product;
  subtotal: number;
  isAvailable: boolean;
  availableQuantity: number;
}