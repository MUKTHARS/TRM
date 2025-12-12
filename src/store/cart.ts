import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Cart, CartItem, CartSummary } from '@/types';
import { apiClient } from '@/lib/api';

interface CartState {
  cart: Cart | null;
  items: CartItem[];
  summary: CartSummary | null;
  itemCount: number;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateCartItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  validateCart: () => Promise<{ isValid: boolean; errors: string[] }>;
  
  // Local actions (for guest users)
  addToLocalCart: (productId: string, quantity: number) => void;
  updateLocalCartItem: (productId: string, quantity: number) => void;
  removeFromLocalCart: (productId: string) => void;
  clearLocalCart: () => void;
  mergeLocalCart: () => Promise<void>;
  
  // Utility methods
  getItemQuantity: (productId: string) => number;
  isInCart: (productId: string) => boolean;
  clearError: () => void;
}

interface LocalCartItem {
  productId: string;
  quantity: number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      items: [],
      summary: null,
      itemCount: 0,
      isLoading: false,
      error: null,

      fetchCart: async () => {
        if (!apiClient.isAuthenticated()) {
          return;
        }

        set({ isLoading: true, error: null });
        
        try {
          const response = await apiClient.get('/cart');
          const { cart, items, summary } = response.data;
          
          set({
            cart,
            items,
            summary,
            itemCount: summary.itemCount,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Failed to fetch cart',
          });
        }
      },

      addToCart: async (productId: string, quantity: number) => {
        if (!apiClient.isAuthenticated()) {
          get().addToLocalCart(productId, quantity);
          return;
        }

        set({ isLoading: true, error: null });
        
        try {
          const response = await apiClient.post('/cart/items', {
            productId,
            quantity,
          });
          
          const { cart } = response.data;
          
          // Refresh cart data
          await get().fetchCart();
          
          set({ isLoading: false });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Failed to add item to cart',
          });
          throw error;
        }
      },

      updateCartItem: async (cartItemId: string, quantity: number) => {
        if (!apiClient.isAuthenticated()) {
          return;
        }

        set({ isLoading: true, error: null });
        
        try {
          await apiClient.put(`/cart/items/${cartItemId}`, { quantity });
          
          // Refresh cart data
          await get().fetchCart();
          
          set({ isLoading: false });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Failed to update cart item',
          });
          throw error;
        }
      },

      removeFromCart: async (cartItemId: string) => {
        if (!apiClient.isAuthenticated()) {
          return;
        }

        set({ isLoading: true, error: null });
        
        try {
          await apiClient.delete(`/cart/items/${cartItemId}`);
          
          // Refresh cart data
          await get().fetchCart();
          
          set({ isLoading: false });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Failed to remove item from cart',
          });
          throw error;
        }
      },

      clearCart: async () => {
        if (!apiClient.isAuthenticated()) {
          get().clearLocalCart();
          return;
        }

        set({ isLoading: true, error: null });
        
        try {
          await apiClient.delete('/cart');
          
          set({
            cart: null,
            items: [],
            summary: null,
            itemCount: 0,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Failed to clear cart',
          });
          throw error;
        }
      },

      validateCart: async () => {
        if (!apiClient.isAuthenticated()) {
          return { isValid: true, errors: [] };
        }

        try {
          const response = await apiClient.get('/cart/validate');
          return response.data;
        } catch (error: any) {
          return {
            isValid: false,
            errors: [error.response?.data?.message || 'Cart validation failed'],
          };
        }
      },

      // Local cart methods (for guest users)
      addToLocalCart: (productId: string, quantity: number) => {
        const state = get();
        const existingItems = (state as any).localCartItems || [];
        const existingItemIndex = existingItems.findIndex(
          (item: LocalCartItem) => item.productId === productId
        );

        let updatedItems: LocalCartItem[];
        
        if (existingItemIndex >= 0) {
          updatedItems = existingItems.map((item: LocalCartItem, index: number) =>
            index === existingItemIndex
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          updatedItems = [...existingItems, { productId, quantity }];
        }

        const totalItems = updatedItems.reduce((sum: number, item: LocalCartItem) => sum + item.quantity, 0);

        set({
          localCartItems: updatedItems,
          itemCount: totalItems,
        } as any);
      },

      updateLocalCartItem: (productId: string, quantity: number) => {
        const state = get();
        const existingItems = (state as any).localCartItems || [];
        
        let updatedItems: LocalCartItem[];
        
        if (quantity <= 0) {
          updatedItems = existingItems.filter(
            (item: LocalCartItem) => item.productId !== productId
          );
        } else {
          updatedItems = existingItems.map((item: LocalCartItem) =>
            item.productId === productId ? { ...item, quantity } : item
          );
        }

        const totalItems = updatedItems.reduce((sum: number, item: LocalCartItem) => sum + item.quantity, 0);

        set({
          localCartItems: updatedItems,
          itemCount: totalItems,
        } as any);
      },

      removeFromLocalCart: (productId: string) => {
        const state = get();
        const existingItems = (state as any).localCartItems || [];
        const updatedItems = existingItems.filter(
          (item: LocalCartItem) => item.productId !== productId
        );

        const totalItems = updatedItems.reduce((sum: number, item: LocalCartItem) => sum + item.quantity, 0);

        set({
          localCartItems: updatedItems,
          itemCount: totalItems,
        } as any);
      },

      clearLocalCart: () => {
        set({
          localCartItems: [],
          itemCount: 0,
        } as any);
      },

      mergeLocalCart: async () => {
        const state = get();
        const localItems = (state as any).localCartItems || [];
        
        if (!apiClient.isAuthenticated() || localItems.length === 0) {
          return;
        }

        try {
          // Add each local cart item to the server cart
          for (const item of localItems) {
            await get().addToCart(item.productId, item.quantity);
          }
          
          // Clear local cart after successful merge
          get().clearLocalCart();
        } catch (error) {
          console.error('Failed to merge local cart:', error);
        }
      },

      // Utility methods
      getItemQuantity: (productId: string) => {
        const { items } = get();
        const item = items.find(item => item.productId === productId);
        return item?.quantity || 0;
      },

      isInCart: (productId: string) => {
        const { items } = get();
        return items.some(item => item.productId === productId);
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
        localCartItems: (state as any).localCartItems,
        itemCount: state.itemCount,
      }),
      skipHydration: true,
    }
  )
);