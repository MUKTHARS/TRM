'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Shield, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cart';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';

export default function CartPage() {
  const { isAuthenticated } = useAuthStore();
  const { items, localCartItems, itemCount, updateCartItem, removeFromCart, summary, clearCart, fetchCart, isLoading } = useCartStore();
  const [guestProducts, setGuestProducts] = useState<any[]>([]);
  const [guestProductsLoading, setGuestProductsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  const fetchGuestProducts = useCallback(async () => {
    try {
      const productPromises = localCartItems.map(async (item) => {
        try {
          const response = await apiClient.get(`/products/${item.productId}`);
          const raw = response.data?.data?.product ?? response.data?.product ?? response.data;
          const product = raw && typeof raw === 'object' ? raw : null;
          if (!product || !product.id) return null;
          return {
            id: item.productId,
            productId: item.productId,
            product,
            quantity: item.quantity
          };
        } catch (error) {
          console.error(`Failed to fetch product ${item.productId}:`, error);
          return null;
        }
      });

      const products = await Promise.all(productPromises);
      setGuestProducts(products.filter(Boolean));
    } catch (error) {
      console.error('Failed to fetch guest cart products:', error);
    }
  }, [localCartItems]);

  useEffect(() => {
    if (!isAuthenticated && localCartItems.length > 0) {
      setGuestProductsLoading(true);
      fetchGuestProducts().finally(() => setGuestProductsLoading(false));
    } else {
      setGuestProducts([]);
      setGuestProductsLoading(false);
    }
  }, [isAuthenticated, localCartItems, fetchGuestProducts]);

  const displayItems = isAuthenticated ? items : guestProducts.map(p => ({
    id: p.id,
    productId: p.productId ?? p.product?.id ?? p.id,
    product: p.product,
    quantity: p.quantity
  }));

  const totalItems = isAuthenticated ? (summary?.itemCount ?? 0) : itemCount;
  // Logged-in: use API summary (already includes tax + shipping). Guest: compute from display items.
  const subtotal = isAuthenticated
    ? (summary?.subtotal ?? 0)
    : displayItems.reduce((sum, i) => sum + (Number(i.product?.price) || 0) * i.quantity, 0);
  const shippingCost = isAuthenticated
    ? (summary?.estimatedShipping ?? 0)
    : subtotal > 1000 ? 0 : 19.68; // Free shipping over £1000 for guests
  const finalTotal = isAuthenticated
    ? (summary?.estimatedTotal ?? 0)
    : subtotal + shippingCost;

  const handleQuantityChange = (id: string, newQuantity: number) => {
  if (newQuantity < 1) {
    if (isAuthenticated) {
      removeFromCart(id);
    } else {
      // Find the local cart item by productId
      const localItem = localCartItems.find(item => item.productId === id);
      if (localItem) {
        // Use updateLocalCartItem for guests
        useCartStore.getState().updateLocalCartItem(id, 0);
      }
    }
    toast.success('Item removed from cart');
    return;
  }
  
  if (isAuthenticated) {
    updateCartItem(id, newQuantity);
  } else {
    // Update local cart for guests
    useCartStore.getState().updateLocalCartItem(id, newQuantity);
  }
};

const handleRemoveItem = (id: string, name: string) => {
  if (isAuthenticated) {
    removeFromCart(id);
  } else {
    // Remove from local cart for guests
    useCartStore.getState().removeFromLocalCart(id);
  }
  toast.success(`${name} removed from cart`);
};

const handleClearCart = () => {
  if (isAuthenticated) {
    clearCart();
  } else {
    // Clear local cart for guests
    useCartStore.getState().clearLocalCart();
  }
  toast.success('Cart cleared');
};

// When authenticated, only treat as empty after we've finished loading (avoids showing "empty" before fetchCart completes after login)
const hasItems = isAuthenticated
  ? (isLoading ? true : items.length > 0)
  : (localCartItems?.length || 0) > 0;
const showEmptyState = !hasItems;

if (showEmptyState) {
  // Show loading for authenticated users while cart is being fetched (e.g. right after login)
  if (isAuthenticated && isLoading) {
    return (
      <ErrorBoundary>
        <MainLayout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-2 border-emerald-500 border-t-transparent" />
              <p className="text-emerald-700">Loading your cart...</p>
            </div>
          </div>
        </MainLayout>
      </ErrorBoundary>
    );
  }
  return (
    <ErrorBoundary>
      <MainLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <ShoppingBag className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-emerald-900 mb-2">Your cart is empty</h1>
            <p className="text-emerald-700 mb-8">
              Looks like you haven't added any precious metals to your cart yet.
            </p>
            <Button variant="gold" style={{ background: '#d4af37', color: '#1a472a' }} className="hover:bg-amber-500 shadow-2xl transform hover:scale-105 transition-all duration-300" size="lg" asChild>
              <Link href="/products">
                Start Shopping
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </MainLayout>
    </ErrorBoundary>
  );
}

  // if (items.length === 0) {
  //   return (
  //     <ErrorBoundary>
  //       <MainLayout>
  //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
  //           <div className="text-center">
  //             <ShoppingBag className="w-16 h-16 text-amber-500 mx-auto mb-4" />
  //             <h1 className="text-2xl font-bold text-emerald-900 mb-2">Your cart is empty</h1>
  //             <p className="text-emerald-700 mb-8">
  //               Looks like you haven't added any precious metals to your cart yet.
  //             </p>
  //             <Button variant="gold" className="bg-amber-500 hover:bg-amber-600 text-white" size="lg" asChild>
  //               <Link href="/products">
  //                 Start Shopping
  //                 <ArrowRight className="ml-2 w-5 h-5" />
  //               </Link>
  //             </Button>
  //           </div>
  //         </div>
  //       </MainLayout>
  //     </ErrorBoundary>
  //   );
  // }

  return (
    <ErrorBoundary>
      <MainLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-emerald-900">Shopping Cart</h1>
              <p className="text-emerald-700 mt-1">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearCart}
              className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Cart
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-emerald-100">
                <div className="p-6">
                  <h2 className="text-lg font-semibold text-emerald-900 mb-4">Cart Items</h2>
                  <div className="space-y-6">
                    {!isAuthenticated && guestProductsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-10 w-10 border-2 border-emerald-500 border-t-transparent" />
                        <span className="ml-3 text-emerald-700">Loading cart...</span>
                      </div>
                    ) : (
                    displayItems.map((item) => (
                      <div key={item.id} className="flex items-center space-x-4 pb-6 border-b border-emerald-100 last:border-b-0 last:pb-0">
                        {/* Product Image (up to 5 stored per product; show first here) */}
                        <div className="w-20 h-20 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {item.product.images?.[0] ? (
                            <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-2xl">
                              {item.product.metalType === 'GOLD' ? '🥇' :
                                item.product.metalType === 'SILVER' ? '🥈' :
                                  item.product.metalType === 'PLATINUM' ? '🏅' : '⚪'}
                            </span>
                          )}
                        </div>
                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-medium text-emerald-900 truncate">
                            {item.product.name}
                          </h3>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              item.product.metalType === 'GOLD' ? 'bg-amber-100 text-amber-800' :
                              item.product.metalType === 'SILVER' ? 'bg-emerald-100 text-emerald-800' :
                              item.product.metalType === 'PLATINUM' ? 'bg-emerald-100 text-emerald-800' :
                              'bg-emerald-100 text-emerald-800'
                            }`}>
                              {item.product.metalType}
                            </span>
                            <span className="text-sm text-emerald-600">{item.product.weight} oz</span>
                          </div>
                          <div className="text-lg font-semibold text-emerald-900 mt-2">
                            {formatCurrency(item.product.price)}
                          </div>
                        </div>
                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center border border-emerald-200 rounded-lg">
                            <button
                              className="p-2 hover:bg-amber-50 text-emerald-700 hover:text-amber-600 disabled:opacity-50"
                              onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              title="Decrease quantity"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="px-4 py-2 font-medium text-emerald-900">{item.quantity}</span>
                            <button
                              className="p-2 hover:bg-amber-50 text-emerald-700 hover:text-amber-600"
                              onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                              title="Increase quantity"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          <button
                            className="p-2 text-emerald-600 hover:bg-emerald-50 hover:text-amber-600 rounded-lg"
                            onClick={() => handleRemoveItem(item.id, item.product.name)}
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {/* Item Total */}
                        <div className="text-right">
                          <div className="text-lg font-semibold text-emerald-900">
                            {formatCurrency(item.product.price * item.quantity)}
                          </div>
                        </div>
                      </div>
                    ))
                    )}
                  </div>
                </div>
              </div>
            </div>
            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 sticky top-8">
                <h2 className="text-lg font-semibold text-emerald-900 mb-4">Order Summary</h2>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-emerald-700">Subtotal ({totalItems} items)</span>
                    <span className="font-medium text-emerald-900">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-700">Shipping</span>
                    <span className="font-medium">
                      {shippingCost === 0 ? (
                        <span className="text-amber-600">Free</span>
                      ) : (
                        <span className="text-emerald-900">{formatCurrency(shippingCost)}</span>
                      )}
                    </span>
                  </div>
                  {shippingCost === 0 && (
                    <div className="flex items-center text-sm text-amber-600">
                      <Truck className="w-4 h-4 mr-1" />
                      Free shipping on orders over £1,000
                    </div>
                  )}
                  <div className="border-t border-emerald-200 pt-3">
                    <div className="flex justify-between text-lg font-semibold">
                      <span className="text-emerald-900">Total</span>
                      <span className="text-emerald-900">{formatCurrency(finalTotal)}</span>
                    </div>
                  </div>
                </div>
                <Button className="w-full mb-4 bg-amber-500 hover:bg-amber-600 text-white" size="lg" asChild>
                  <Link href="/checkout">
                    Proceed to Checkout
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                {!isAuthenticated && (
                  <p className="text-sm text-emerald-600 text-center mb-2">
                    You will sign in at checkout to complete your order.
                  </p>
                )}
                <Button className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" variant="outline" asChild>
                  <Link href="/products">
                    Continue Shopping
                  </Link>
                </Button>
                {/* Security Features */}
                <div className="mt-6 pt-6 border-t border-emerald-200">
                  <div className="flex items-center text-sm text-emerald-700 mb-2">
                    <Shield className="w-4 h-4 mr-2 text-amber-500" />
                    Secure SSL Encryption
                  </div>
                  <div className="flex items-center text-sm text-emerald-700">
                    <Truck className="w-4 h-4 mr-2 text-amber-500" />
                    Insured Shipping Available
                  </div>
                </div>
              </div>
            </div>
            {/* Recommendations */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-emerald-900 mb-6">You might also like</h2>
              <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
                <div className="text-center text-emerald-600">
                  <p>Product recommendations will appear here based on your cart items.</p>
                  <Button variant="outline" className="mt-4 border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                    <Link href="/products">Browse All Products</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    </ErrorBoundary>
  );
}


// 'use client';

// import React ,{useState, useEffect}from 'react';
// import Link from 'next/link';
// import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Shield, Truck } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import MainLayout from '@/components/layout/main-layout';
// import ErrorBoundary from '@/components/shared/ErrorBoundary';
// import { formatCurrency } from '@/lib/utils';
// import { useCartStore } from '@/store/cart';
// import { useAuthStore } from '@/store/auth';
// import { toast } from 'react-hot-toast';
// import apiClient from '@/lib/api';


// export default function CartPage() {
//   const { isAuthenticated, isLoading: isChecking } = useAuthStore();
//   const { items, updateCartItem, removeFromCart, summary, clearCart } = useCartStore();
//   const localCartItems = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('localCartItems') || '[]') : [];


//   if (isChecking) {
//     return (
//       <MainLayout>
//         <div className="flex items-center justify-center min-h-screen">
//           <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
//         </div>
//       </MainLayout>
//     );
//   }

//   const totalPrice = summary?.estimatedTotal || 0;
//   const totalItems = summary?.itemCount || 0;
//   const shippingCost = totalPrice > 1000 ? 0 : 19.68; // Free shipping over £1000 (£19.68 shipping fee)

//   const finalTotal = totalPrice + shippingCost;

// const handleQuantityChange = (id: string, newQuantity: number) => {
//   if (newQuantity < 1) {
//     if (isAuthenticated) {
//       removeFromCart(id);
//     } else {
//       // Find the local cart item by productId
//       const localItem = localCartItems.find((item: any) => item.productId === id);
//       if (localItem) {
//         // Use updateLocalCartItem for guests
//         useCartStore.getState().updateLocalCartItem(id, 0);
//       }
//     }
//     toast.success('Item removed from cart');
//     return;
//   }
  
//   if (isAuthenticated) {
//     updateCartItem(id, newQuantity);
//   } else {
//     // Update local cart for guests
//     useCartStore.getState().updateLocalCartItem(id, newQuantity);
//   }
// };

// const handleRemoveItem = (id: string, name: string) => {
//   if (isAuthenticated) {
//     removeFromCart(id);
//   } else {
//     // Remove from local cart for guests
//     useCartStore.getState().removeFromLocalCart(id);
//   }
//   toast.success(`${name} removed from cart`);
// };

// const handleClearCart = () => {
//   if (isAuthenticated) {
//     clearCart();
//   } else {
//     // Clear local cart for guests
//     useCartStore.getState().clearLocalCart();
//   }
//   toast.success('Cart cleared');
// };

// const [guestProducts, setGuestProducts] = useState<any[]>([]);

// const hasItems = isAuthenticated ? items.length > 0 : (localCartItems?.length || 0) > 0;
// const cartItems = isAuthenticated ? items : localCartItems || [];

// useEffect(() => {
//   if (!isAuthenticated && localCartItems.length > 0) {
//     fetchGuestProducts();
//   }
// }, [isAuthenticated, localCartItems]);

// const displayItems = isAuthenticated ? items : guestProducts.map(p => ({
//   id: p.product.id,
//   productId: p.product.id,
//   product: p.product,
//   quantity: p.quantity
// }));

// const fetchGuestProducts = async () => {
//   try {
//     const productPromises = localCartItems.map(async (item: any) => {
//       try {
//         const response = await apiClient.get(`/products/${item.productId}`);
//         return {
//           id: item.productId,
//           product: response.data?.data?.product || response.data?.product || response.data,
//           quantity: item.quantity
//         };
//       } catch (error) {
//         console.error(`Failed to fetch product ${item.productId}:`, error);
//         return null;
//       }
//     });

//     const products = await Promise.all(productPromises);
//     setGuestProducts(products.filter(Boolean));
//   } catch (error) {
//     console.error('Failed to fetch guest cart products:', error);
//   }
// };

// if (!hasItems) {
//   return (
//     <ErrorBoundary>
//       <MainLayout>
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
//           <div className="text-center">
//             <ShoppingBag className="w-16 h-16 text-amber-500 mx-auto mb-4" />
//             <h1 className="text-2xl font-bold text-emerald-900 mb-2">Your cart is empty</h1>
//             <p className="text-emerald-700 mb-8">
//               Looks like you haven't added any precious metals to your cart yet.
//             </p>
//             <Button variant="gold" className="bg-amber-500 hover:bg-amber-600 text-white" size="lg" asChild>
//               <Link href="/products">
//                 Start Shopping
//                 <ArrowRight className="ml-2 w-5 h-5" />
//               </Link>
//             </Button>
//           </div>
//         </div>
//       </MainLayout>
//     </ErrorBoundary>
//   );
// }

//   // if (items.length === 0) {
//   //   return (
//   //     <ErrorBoundary>
//   //       <MainLayout>
//   //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
//   //           <div className="text-center">
//   //             <ShoppingBag className="w-16 h-16 text-amber-500 mx-auto mb-4" />
//   //             <h1 className="text-2xl font-bold text-emerald-900 mb-2">Your cart is empty</h1>
//   //             <p className="text-emerald-700 mb-8">
//   //               Looks like you haven't added any precious metals to your cart yet.
//   //             </p>
//   //             <Button variant="gold" className="bg-amber-500 hover:bg-amber-600 text-white" size="lg" asChild>
//   //               <Link href="/products">
//   //                 Start Shopping
//   //                 <ArrowRight className="ml-2 w-5 h-5" />
//   //               </Link>
//   //             </Button>
//   //           </div>
//   //         </div>
//   //       </MainLayout>
//   //     </ErrorBoundary>
//   //   );
//   // }

//   return (
//     <ErrorBoundary>
//       <MainLayout>
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           {/* Header */}
//           <div className="flex items-center justify-between mb-8">
//             <div>
//               <h1 className="text-3xl font-bold text-emerald-900">Shopping Cart</h1>
//               <p className="text-emerald-700 mt-1">
//                 {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
//               </p>
//             </div>
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={handleClearCart}
//               className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900"
//             >
//               <Trash2 className="w-4 h-4 mr-2" />
//               Clear Cart
//             </Button>
//           </div>
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             {/* Cart Items */}
//             <div className="lg:col-span-2">
//               <div className="bg-white rounded-lg shadow-sm border border-emerald-100">
//                 <div className="p-6">
//                   <h2 className="text-lg font-semibold text-emerald-900 mb-4">Cart Items</h2>
//                   <div className="space-y-6">
//                     {displayItems.map((item) => (
//                       <div key={item.id} className="flex items-center space-x-4 pb-6 border-b border-emerald-100 last:border-b-0 last:pb-0">
//                         {/* Product Image */}
//                         <div className="w-20 h-20 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                           <span className="text-2xl">
//                             {item.product.metalType === 'GOLD' ? '🥇' :
//                               item.product.metalType === 'SILVER' ? '🥈' :
//                                 item.product.metalType === 'PLATINUM' ? '🏅' : '⚪'}
//                           </span>
//                         </div>
//                         {/* Product Details */}
//                         <div className="flex-1 min-w-0">
//                           <h3 className="text-lg font-medium text-emerald-900 truncate">
//                             {item.product.name}
//                           </h3>
//                           <div className="flex items-center space-x-4 mt-1">
//                             <span className={`px-2 py-1 text-xs font-medium rounded-full ${item.product.metalType === 'GOLD' ? 'bg-amber-100 text-amber-800' :
//                               item.product.metalType === 'SILVER' ? 'bg-emerald-100 text-emerald-800' :
//                                 item.product.metalType === 'PLATINUM' ? 'bg-emerald-100 text-emerald-800' :
//                                   'bg-emerald-100 text-emerald-800'
//                               }`}>
//                               {item.product.metalType}
//                             </span>
//                             <span className="text-sm text-emerald-600">{item.product.weight} oz</span>
//                           </div>
//                           <div className="text-lg font-semibold text-emerald-900 mt-2">
//                             {formatCurrency(item.product.price)}
//                           </div>
//                         </div>
//                         {/* Quantity Controls */}
//                         <div className="flex items-center space-x-3">
//                           <div className="flex items-center border border-emerald-200 rounded-lg">
//                             <button
//                               className="p-2 hover:bg-amber-50 text-emerald-700 hover:text-amber-600 disabled:opacity-50"
//                               onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
//                               disabled={item.quantity <= 1}
//                               title="Decrease quantity"
//                             >
//                               <Minus className="w-4 h-4" />
//                             </button>
//                             <span className="px-4 py-2 font-medium text-emerald-900">{item.quantity}</span>
//                             <button
//                               className="p-2 hover:bg-amber-50 text-emerald-700 hover:text-amber-600"
//                               onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
//                               title="Increase quantity"
//                             >
//                               <Plus className="w-4 h-4" />
//                             </button>
//                           </div>
//                           <button
//                             className="p-2 text-emerald-600 hover:bg-emerald-50 hover:text-amber-600 rounded-lg"
//                             onClick={() => handleRemoveItem(item.id, item.product.name)}
//                             title="Remove item"
//                           >
//                             <Trash2 className="w-4 h-4" />
//                           </button>
//                         </div>
//                         {/* Item Total */}
//                         <div className="text-right">
//                           <div className="text-lg font-semibold text-emerald-900">
//                             {formatCurrency(item.product.price * item.quantity)}
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//             {/* Order Summary */}
//             <div className="lg:col-span-1">
//               <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 sticky top-8">
//                 <h2 className="text-lg font-semibold text-emerald-900 mb-4">Order Summary</h2>
//                 <div className="space-y-3 mb-6">
//                   <div className="flex justify-between">
//                     <span className="text-emerald-700">Subtotal ({totalItems} items)</span>
//                     <span className="font-medium text-emerald-900">{formatCurrency(totalPrice)}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-emerald-700">Shipping</span>
//                     <span className="font-medium">
//                       {shippingCost === 0 ? (
//                         <span className="text-amber-600">Free</span>
//                       ) : (
//                         <span className="text-emerald-900">{formatCurrency(shippingCost)}</span>
//                       )}
//                     </span>
//                   </div>
//                   {shippingCost === 0 && (
//                     <div className="flex items-center text-sm text-amber-600">
//                       <Truck className="w-4 h-4 mr-1" />
//                       Free shipping on orders over £1,000
//                     </div>
//                   )}
//                   <div className="border-t border-emerald-200 pt-3">
//                     <div className="flex justify-between text-lg font-semibold">
//                       <span className="text-emerald-900">Total</span>
//                       <span className="text-emerald-900">{formatCurrency(finalTotal)}</span>
//                     </div>
//                   </div>
//                 </div>
//                 <Button className="w-full mb-4 bg-amber-500 hover:bg-amber-600 text-white" size="lg" asChild>
//                   <Link href="/checkout">
//                     Proceed to Checkout
//                     <ArrowRight className="ml-2 w-5 h-5" />
//                   </Link>
//                 </Button>
//                 <Button className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" variant="outline" asChild>
//                   <Link href="/products">
//                     Continue Shopping
//                   </Link>
//                 </Button>
//                 {/* Security Features */}
//                 <div className="mt-6 pt-6 border-t border-emerald-200">
//                   <div className="flex items-center text-sm text-emerald-700 mb-2">
//                     <Shield className="w-4 h-4 mr-2 text-amber-500" />
//                     Secure SSL Encryption
//                   </div>
//                   <div className="flex items-center text-sm text-emerald-700">
//                     <Truck className="w-4 h-4 mr-2 text-amber-500" />
//                     Insured Shipping Available
//                   </div>
//                 </div>
//               </div>
//             </div>
//             {/* Recommendations */}
//             <div className="mt-12">
//               <h2 className="text-2xl font-bold text-emerald-900 mb-6">You might also like</h2>
//               <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
//                 <div className="text-center text-emerald-600">
//                   <p>Product recommendations will appear here based on your cart items.</p>
//                   <Button variant="outline" className="mt-4 border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
//                     <Link href="/products">Browse All Products</Link>
//                   </Button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </MainLayout>
//     </ErrorBoundary>
//   );
// }