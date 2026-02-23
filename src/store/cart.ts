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
  localCartItems: LocalCartItem[];
  getAllItems: () => any[];

  // Actions
  getLocalCartItems: () => LocalCartItem[];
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
      getAllItems: () => {
  const state = get();
  if (apiClient.isAuthenticated()) {
    return state.items;
  } else {
    // For guests, return local cart items formatted like regular items
    return state.localCartItems.map(item => ({
      id: item.productId, // Use productId as id for guests
      productId: item.productId,
      quantity: item.quantity,
      // Note: product details will need to be fetched separately
    }));
  }
},
      cart: null,
      localCartItems: [],
      items: [],
      summary: null,
      itemCount: 0,
      isLoading: false,
      error: null,
getLocalCartItems: () => {
  const state = get();
  return (state as any).localCartItems || [];
},
      // fetchCart: async () => {
      //   // if (!apiClient.isAuthenticated()) {
      //   //   return;
      //   // }

      //   set({ isLoading: true, error: null });
        
      //   try {
      //     const response = await apiClient.get('/cart');
      //     const { cart, items, summary } = response.data;
          
      //     set({
      //       cart,
      //       items,
      //       summary,
      //       itemCount: summary.itemCount,
      //       isLoading: false,
      //       error: null,
      //     });
      //   } catch (error: any) {
      //     set({
      //       isLoading: false,
      //       error: error.response?.data?.message || 'Failed to fetch cart',
      //     });
      //   }
      // },
fetchCart: async () => {
  // ✅ REMOVE the authentication check completely:
  // if (!apiClient.isAuthenticated()) {
  //   return;
  // }

  set({ isLoading: true, error: null });
  
  try {
    // For guest users, return empty cart data
    if (!apiClient.isAuthenticated()) {
      // ✅ Return empty cart structure for guests
      set({
        cart: null,
        items: [],
        summary: {
          itemCount: 0,
          subtotal: 0,
          estimatedTax: 0,
          estimatedShipping: 0,
          estimatedTotal: 0
        },
        itemCount: 0,
        isLoading: false,
        error: null,
      });
      return;
    }
    
    // ✅ Only make API call for authenticated users
    const response = await apiClient.get('/cart');
    const payload = response?.data ?? response;
    const inner = payload?.data ?? payload;
    const { cart, items, summary } = typeof inner === 'object' && inner !== null ? inner : {};
    const itemsList = Array.isArray(items) ? items : [];
    // Build summary from API or derive from items; never treat empty cart as error
    let resolvedSummary = summary && typeof summary.itemCount === 'number' ? summary : null;
    if (!resolvedSummary && itemsList.length > 0) {
      const subtotal = itemsList.reduce((s: number, i: any) => s + (Number(i?.product?.price) ?? 0) * (i?.quantity ?? 0), 0);
      resolvedSummary = {
        itemCount: itemsList.reduce((s: number, i: any) => s + (i?.quantity ?? 0), 0),
        subtotal,
        estimatedTax: subtotal * 0.08,
        estimatedShipping: subtotal >= 1000 ? 0 : 19.68,
        estimatedTotal: subtotal * 0.08 + (subtotal >= 1000 ? 0 : 19.68),
      };
      (resolvedSummary as any).estimatedTotal = resolvedSummary.subtotal + resolvedSummary.estimatedTax + resolvedSummary.estimatedShipping;
    }
    if (!resolvedSummary) {
      // Empty cart or unknown shape: set safe empty state so add-to-cart and UI keep working
      resolvedSummary = {
        itemCount: 0,
        subtotal: 0,
        estimatedTax: 0,
        estimatedShipping: 0,
        estimatedTotal: 0,
      };
    }
    set({
      cart: cart ?? null,
      items: itemsList,
      summary: resolvedSummary,
      itemCount: resolvedSummary.itemCount,
      isLoading: false,
      error: null,
    });
  } catch (error: any) {
    console.log('Fetch cart error:', error);
    
    // ✅ Handle 401 errors gracefully for guests
    if (error.response?.status === 401 && !apiClient.isAuthenticated()) {
      // This is a guest user, set empty cart
      set({
        cart: null,
        items: [],
        summary: {
          itemCount: 0,
          subtotal: 0,
          estimatedTax: 0,
          estimatedShipping: 0,
          estimatedTotal: 0
        },
        itemCount: 0,
        isLoading: false,
        error: null,
      });
      return;
    }
    
    set({
      isLoading: false,
      error: error.response?.data?.message || 'Failed to fetch cart',
    });
  }
},


      // addToCart: async (productId: string, quantity: number) => {
      //   if (!apiClient.isAuthenticated()) {
      //     get().addToLocalCart(productId, quantity);
      //     return;
      //   }

      //   set({ isLoading: true, error: null });
        
      //   try {
      //     const response = await apiClient.post('/cart/items', {
      //       productId,
      //       quantity,
      //     });
          
      //     const { cart } = response.data;
          
      //     // Refresh cart data
      //     await get().fetchCart();
          
      //     set({ isLoading: false });
      //   } catch (error: any) {
      //     set({
      //       isLoading: false,
      //       error: error.response?.data?.message || 'Failed to add item to cart',
      //     });
      //     throw error;
      //   }
      // },
addToCart: async (productId: string, quantity: number) => {
  // ✅ Always use local cart for guests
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
    const payload = response.data?.data ?? response.data;
    const { cart } = payload ?? {};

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
          get().updateLocalCartItem(cartItemId, quantity);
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
          get().removeFromLocalCart(cartItemId);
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

addToLocalCart: (productId: string, quantity: number) => {
  const state = get();
  const existingItems = state.localCartItems || [];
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
  });
},

updateLocalCartItem: (productId: string, quantity: number) => {
  const state = get();
  const existingItems = state.localCartItems || [];
  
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
  });
},

removeFromLocalCart: (productId: string) => {
  const state = get();
  const existingItems = state.localCartItems || [];
  const updatedItems = existingItems.filter(
    (item: LocalCartItem) => item.productId !== productId
  );

  const totalItems = updatedItems.reduce((sum: number, item: LocalCartItem) => sum + item.quantity, 0);

  set({
    localCartItems: updatedItems,
    itemCount: totalItems,
  });
},

clearLocalCart: () => {
  set({
    localCartItems: [],
    itemCount: 0,
  });
},

      // clearLocalCart: () => {
      //   set({
      //     localCartItems: [],
      //     itemCount: 0,
      //   } as any);
      // },

      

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
          // Refresh cart from server so UI shows merged items immediately
          await get().fetchCart();
        } catch (error) {
          console.error('Failed to merge local cart:', error);
        }
      },

      // Utility methods (consider both server items and local cart for guests)
      getItemQuantity: (productId: string) => {
        const state = get();
        if (apiClient.isAuthenticated()) {
          const item = state.items.find(item => item.productId === productId);
          return item?.quantity || 0;
        }
        const local = (state as any).localCartItems?.find((i: LocalCartItem) => i.productId === productId);
        return local?.quantity || 0;
      },

      isInCart: (productId: string) => {
        const state = get();
        if (apiClient.isAuthenticated()) {
          return state.items.some(item => item.productId === productId);
        }
        return (state as any).localCartItems?.some((i: LocalCartItem) => i.productId === productId) ?? false;
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({
  localCartItems: state.localCartItems, 
  itemCount: state.itemCount,
}),
      // partialize: (state) => ({
      //   localCartItems: (state as any).localCartItems,
      //   itemCount: state.itemCount,
      // }),
      skipHydration: true,
    }
  )
);