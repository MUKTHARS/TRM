'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Shield, Truck, CheckCircle, Landmark, Upload, MapPin, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cart';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { AddressType, PaymentMethod, PaymentGateway } from '@/types';
import { useAuthStore } from '@/store/auth';

// Remove the auth guard import since we'll handle it differently
// import { useAuthGuard } from '@/lib/useAuthGuard';

// Shape matching cart display items (with product)
interface CheckoutDisplayItem {
  id: string;
  productId: string;
  product: { id: string; name: string; price: number; metalType?: string };
  quantity: number;
}

export default function CheckoutPage() {
  const { items, summary, clearCart, fetchCart, mergeLocalCart, localCartItems, isLoading: isCartLoading, error: cartError, itemCount } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const [mergeAttempted, setMergeAttempted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1); // 1: Delivery, 2: Payment, 3: Confirmation
  const [orderId, setOrderId] = useState<string | null>(null);
  const [finalOrder, setFinalOrder] = useState<any>(null);
  const [userPostcode, setUserPostcode] = useState<string>('');
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [guestCheckoutItems, setGuestCheckoutItems] = useState<CheckoutDisplayItem[]>([]);
  const [guestCheckoutLoading, setGuestCheckoutLoading] = useState(false);
  const router = useRouter();

  // Delivery State
  const [deliveryMethod, setDeliveryMethod] = useState<'store-pickup' | 'delivery'>('store-pickup');
  const [selectedStore, setSelectedStore] = useState('hatton-garden');

  // Payment Form State
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolder: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
  const [bankTransferData, setBankTransferData] = useState({
    transactionRefId: '',
    file: null as File | null,
    previewUrl: ''
  });

  // Unified display items: for logged-in use API cart items; for guests use fetched guest cart with product details
  const displayItems: CheckoutDisplayItem[] = isAuthenticated
    ? ((items ?? []).filter((i) => !!(i as any)?.product) as CheckoutDisplayItem[])
    : guestCheckoutItems;

  // Use API summary when logged in; compute from display items when guest
  const totalPrice = isAuthenticated
    ? (summary?.subtotal ?? 0)
    : displayItems.reduce((sum, i) => sum + (Number(i?.product?.price) || 0) * (i?.quantity || 0), 0);
  const totalItems = isAuthenticated ? (summary?.itemCount ?? 0) : displayItems.reduce((s, i) => s + (i?.quantity || 0), 0);
  const tax = isAuthenticated ? (summary?.estimatedTax ?? totalPrice * 0.08) : totalPrice * 0.08;
  const guestShipping = totalPrice >= 1000 ? 0 : 19.68;
  const shippingCost = deliveryMethod === 'store-pickup' ? 0 : (isAuthenticated ? (summary?.estimatedShipping ?? 0) : guestShipping);
  const finalTotal = isAuthenticated
    ? (summary?.estimatedTotal ?? totalPrice + tax + shippingCost)
    : totalPrice + tax + shippingCost;

  // Store locations data
  const storeLocations = [
    {
      id: 'hatton-garden',
      name: 'BRM Metals - Hatton Garden',
      address: '88 Hatton Garden, London EC1N 8PN',
      hours: 'Mon-Fri: 9am-5:30pm, Sat: 10am-4pm',
      phone: '020 7405 1234'
    }
  ];

  // When authenticated, fetch cart. Guests stay on page and use local cart.
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  // Safety: if user is logged in but cart items are empty and they have guest cart items, merge and refetch
  useEffect(() => {
    if (!isAuthenticated || mergeAttempted || !localCartItems?.length || (items?.length ?? 0) > 0) return;
    let cancelled = false;
    (async () => {
      setMergeAttempted(true);
      try {
        await mergeLocalCart();
        if (!cancelled) await fetchCart();
      } catch (e) {
        console.error('Checkout: merge guest cart failed', e);
      }
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated, mergeAttempted, localCartItems, items?.length, mergeLocalCart, fetchCart]);

  // Load guest cart product details when not authenticated (so we can show checkout with items)
  const fetchGuestCheckoutItems = useCallback(async () => {
    if (!localCartItems?.length) {
      setGuestCheckoutItems([]);
      return;
    }
    setGuestCheckoutLoading(true);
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
            product: {
              id: product.id,
              name: product.name ?? 'Product',
              price: Number(product.price) || 0,
              metalType: product.metalType,
            },
            quantity: item.quantity,
          } as CheckoutDisplayItem;
        } catch (error) {
          console.error(`Failed to fetch product ${item.productId}:`, error);
          return null;
        }
      });
      const list = (await Promise.all(productPromises)).filter(Boolean) as CheckoutDisplayItem[];
      setGuestCheckoutItems(list);
    } catch (error) {
      console.error('Failed to fetch guest checkout items:', error);
      setGuestCheckoutItems([]);
    } finally {
      setGuestCheckoutLoading(false);
    }
  }, [localCartItems]);

  useEffect(() => {
    if (!isAuthenticated && localCartItems?.length) {
      fetchGuestCheckoutItems();
    } else if (!isAuthenticated) {
      setGuestCheckoutItems([]);
    }
  }, [isAuthenticated, localCartItems, fetchGuestCheckoutItems]);

  // Load user data including postcode from database
  useEffect(() => {
    const loadUserData = async () => {
      if (!user || !isAuthenticated) return;
      
      setLoadingUserData(true);
      try {
        // First try to get from user object (might have address in metadata)
        if (user.metadata?.postalCode || user.metadata?.zipCode) {
          const postcode = user.metadata.postalCode || user.metadata.zipCode;
          setUserPostcode(postcode);
          localStorage.setItem('userPostcode', postcode);
          setLoadingUserData(false);
          return;
        }

        // Try to get from localStorage first (fast)
        const storedPostcode = localStorage.getItem('userPostcode');
        if (storedPostcode) {
          setUserPostcode(storedPostcode);
          setLoadingUserData(false);
          return;
        }

        // Fetch user addresses from API to get the saved postal code
        try {
          const response = await apiClient.get('/addresses');
          
          if (response.success && response.data) {
            // Find default shipping address or first address
            const addresses = Array.isArray(response.data) ? response.data : 
                             response.data.addresses || response.data.data || [];
            
            const defaultAddress = addresses.find((addr: any) => 
              addr.type === AddressType.SHIPPING || addr.isDefault
            ) || addresses[0];
            
            if (defaultAddress?.postalCode) {
              const postcode = defaultAddress.postalCode;
              setUserPostcode(postcode);
              localStorage.setItem('userPostcode', postcode);
              console.log('Found postal code from addresses API:', postcode);
            } else {
              console.log('No postal code found in addresses');
              
              // Try to get user profile directly
              const profileResponse = await apiClient.get('/auth/me');
              if (profileResponse.success && profileResponse.data?.user) {
                const userData = profileResponse.data.user;
                // Check if zip code is in user metadata
                if (userData.metadata?.postalCode || userData.metadata?.zipCode) {
                  const postcode = userData.metadata.postalCode || userData.metadata.zipCode;
                  setUserPostcode(postcode);
                  localStorage.setItem('userPostcode', postcode);
                }
              }
            }
          }
        } catch (error) {
          console.log('Could not fetch addresses:', error);
          
          // Last resort: try to get from user profile
          try {
            const profileResponse = await apiClient.get('/users/profile');
            if (profileResponse.success && profileResponse.data) {
              const userData = profileResponse.data;
              if (userData.zipCode || userData.postalCode) {
                const postcode = userData.zipCode || userData.postalCode;
                setUserPostcode(postcode);
                localStorage.setItem('userPostcode', postcode);
              }
            }
          } catch (profileError) {
            console.log('Could not fetch user profile:', profileError);
          }
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setLoadingUserData(false);
      }
    };

    if (isAuthenticated) {
      loadUserData();
    }
  }, [user, isAuthenticated]);

  // Guests can view checkout; they will be prompted to sign in when clicking Continue to Payment

// Step 1: Create Order with Delivery Details
// Step 1: Create Order with Delivery Details
// const handleContinueToPayment = async () => {
//   setIsProcessing(true);
//   try {
//     let addressData = null;
    
//     if (deliveryMethod === 'delivery') {
//       if (!userPostcode) {
//         toast.error('Please update your profile with a postal code for delivery');
//         setIsProcessing(false);
//         return;
//       }
      
//       // Get user's first and last name from auth store
//       const userName = user?.firstName || 'Customer';
//       const userLastName = user?.lastName || 'User';
      
//       // Create delivery address using user's stored postcode
//       const addressResponse = await apiClient.post('/addresses', {
//         type: AddressType.SHIPPING,
//         firstName: userName,
//         lastName: userLastName,
//         addressLine1: `Delivery to ${userPostcode}`,
//         city: 'London',
//         state: 'Greater London',
//         country: 'GB',
//         postalCode: userPostcode,
//         phoneNumber: user?.phoneNumber || '', // Add phone number if required
//         isDefault: true,
//         notes: `Delivery to saved postal code: ${userPostcode}`
//       });
      
//       addressData = addressResponse.data;
//     } else {
//       // Store pickup - use store address
//       const selectedStoreData = storeLocations.find(store => store.id === selectedStore);
//       const userName = user?.firstName || 'Customer';
//       const userLastName = user?.lastName || 'User';
      
//       const addressResponse = await apiClient.post('/addresses', {
//         type: AddressType.SHIPPING,
//         firstName: userName,
//         lastName: userLastName,
//         addressLine1: selectedStoreData?.address || '88 Hatton Garden',
//         city: 'London',
//         state: 'Greater London',
//         country: 'GB',
//         postalCode: selectedStoreData?.id === 'hatton-garden' ? 'EC1N 8PN' : '',
//         phoneNumber: user?.phoneNumber || '',
//         isDefault: true,
//         notes: `Store Pickup - ${selectedStoreData?.name}`
//       });
//       addressData = addressResponse.data;
//     }

//     // Ensure we have address data
//     if (!addressData || !addressData.id) {
//       throw new Error('Failed to create address');
//     }

//     // Create Order (which reserves inventory)
//     const orderData = {
//       shippingAddressId: addressData.id,
//       billingAddressId: addressData.id,
//       deliveryMethod: deliveryMethod,
//       deliveryNotes: deliveryMethod === 'store-pickup' 
//         ? `Store pickup at ${storeLocations.find(s => s.id === selectedStore)?.name}`
//         : `Delivery to postal code: ${userPostcode}`,
//       orderItems: items.map(item => ({
//         productId: item.productId,
//         quantity: item.quantity,
//         unitPrice: item.product.price
//       })),
//       notes: 'Checkout from Web'
//     };

//     const orderResponse = await apiClient.post('/orders', orderData);
    
//     const order = orderResponse.data;
    
//     if (!order?.id) {
//       throw new Error('No order ID returned from server');
//     }
    
//     setOrderId(order.id);
    
//     // Redirect to bank payment page
//     router.push(`/checkout/bank-payment?orderId=${order.id}&amount=${finalTotal}`);
    
//   } catch (error: any) {
//     console.error('Checkout error:', error);
//     toast.error(error.response?.data?.message || error.message || 'Failed to proceed to payment.');
//   } finally {
//     setIsProcessing(false);
//   }
// };


// Step 1: Create Order with Delivery Details (or redirect guest to login). Creates real order so it appears in View All Orders.
const handleContinueToPayment = async () => {
  if (!displayItems?.length) {
    toast.error('Your cart is empty. Add items before proceeding to payment.');
    return;
  }
  // Require login to proceed to payment
  if (!isAuthenticated) {
    toast.error('Please sign in to proceed to payment.');
    router.push('/login?returnUrl=' + encodeURIComponent('/checkout'));
    return;
  }
  setIsProcessing(true);
  try {
    const deliveryDetails = {
      deliveryMethod,
      selectedStore: deliveryMethod === 'store-pickup' ? selectedStore : null,
      userPostcode: deliveryMethod === 'delivery' ? userPostcode : null,
      timestamp: new Date().toISOString(),
      items: (displayItems ?? []).map(item => ({
        id: item.id,
        productId: item.productId,
        name: item?.product?.name ?? 'Item',
        quantity: item.quantity,
        price: item?.product?.price ?? 0,
        total: (item?.product?.price ?? 0) * item.quantity
      })),
      summary: { totalPrice, tax, finalTotal, totalItems }
    };
    localStorage.setItem('checkoutDeliveryDetails', JSON.stringify(deliveryDetails));
    localStorage.setItem('orderItems', JSON.stringify((displayItems ?? []).map(item => ({
      name: item?.product?.name ?? 'Item',
      quantity: item.quantity,
      price: item?.product?.price ?? 0,
      total: (item?.product?.price ?? 0) * item.quantity
    }))));

    const storeData = storeLocations.find(s => s.id === selectedStore);
    const firstName = user?.firstName ?? 'Customer';
    const lastName = user?.lastName ?? 'User';
    const addressLine1 = deliveryMethod === 'store-pickup'
      ? (storeData?.address ?? '88 Hatton Garden, London EC1N 8PN')
      : `Delivery to ${userPostcode || 'saved address'}`;
    const postalCode = deliveryMethod === 'store-pickup' ? (storeData?.id === 'hatton-garden' ? 'EC1N 8PN' : '') : (userPostcode || '');
    const deliveryNotes = deliveryMethod === 'store-pickup'
      ? `Store Pickup - ${storeData?.name ?? 'BRM Metals'}`
      : `Delivery to postal code: ${userPostcode}`;

    let orderIdToUse: string;
    let useFallback = true;

    try {
      // Create address for order (same address used for shipping and billing)
      const addressRes = await apiClient.post('/addresses', {
        type: AddressType.SHIPPING,
        firstName,
        lastName,
        addressLine1,
        city: 'London',
        state: 'Greater London',
        country: 'GB',
        postalCode: postalCode || 'EC1N 8PN',
        phoneNumber: user?.phoneNumber ?? undefined,
        isDefault: false,
      });
      const createdAddress = addressRes.data?.data ?? addressRes.data;
      const addressId = createdAddress?.id;
      if (!addressId) {
        throw new Error('No address ID returned');
      }

      // Create real order so it appears in Account > View All Orders
      const orderPayload = {
        shippingAddressId: addressId,
        billingAddressId: addressId,
        orderItems: (displayItems ?? []).map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: Number(item?.product?.price) || 0,
        })),
        notes: `Checkout from Web. ${deliveryNotes}`,
        deliveryMethod: deliveryMethod === 'store-pickup' ? 'store-pickup' : 'delivery',
        deliveryNotes,
      };
      const orderRes = await apiClient.post('/orders', orderPayload);
      const order = orderRes.data?.data ?? orderRes.data;
      if (order?.id) {
        orderIdToUse = order.id;
        useFallback = false;
      } else {
        throw new Error('No order ID returned');
      }
    } catch (apiErr: any) {
      console.warn('Create order failed, using temp order:', apiErr?.response?.data ?? apiErr?.message);
      toast.error(apiErr?.response?.data?.message || 'Order could not be created; you can still complete payment.');
      orderIdToUse = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    localStorage.setItem('currentOrderId', orderIdToUse);
    localStorage.setItem('orderTotalAmount', finalTotal.toString());
    router.push(`/checkout/bank-payment?orderId=${orderIdToUse}&amount=${finalTotal}${useFallback ? '&fallback=true' : ''}`);
    toast.success('Redirecting to payment page...');
  } catch (error: any) {
    console.error('Checkout error:', error);
    toast.error('Failed to proceed to payment. Please try again.');
  } finally {
    setIsProcessing(false);
  }
};


  // Step 2: Process Payment and Confirm Order
  const handlePlaceOrder = async () => {
    if (!orderId) {
      toast.error('Order ID is missing. Please restart checkout.');
      return;
    }

    setIsProcessing(true);
    try {
      let paymentPayload: any = {
        orderId: orderId,
        paymentMethod: paymentMethod,
        amount: finalTotal,
        currency: 'GBP'
      };

      // Bank Transfer Process
      if (paymentMethod === PaymentMethod.BANK_TRANSFER) {
        if (!bankTransferData.transactionRefId) {
          toast.error('Please provide transaction reference.');
          setIsProcessing(false);
          return;
        }

        // If file uploaded, process it
        let proofUrl = '';
        if (bankTransferData.file) {
          const formData = new FormData();
          formData.append('file', bankTransferData.file);

          try {
            const uploadResponse = await apiClient.post('/upload', formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
            proofUrl = uploadResponse.data.url;
          } catch (uploadErr) {
            console.error("Upload failed", uploadErr);
            toast.error("Failed to upload payment proof.");
            setIsProcessing(false);
            return;
          }
        }

        paymentPayload = {
          ...paymentPayload,
          paymentGateway: PaymentGateway.MANUAL,
          paymentProof: proofUrl,
          transactionRefId: bankTransferData.transactionRefId,
          notes: `Bank transfer - Ref: ${bankTransferData.transactionRefId}`
        };
      }

      const paymentResponse = await apiClient.post('/payment/process', paymentPayload);

      if (paymentResponse.success) {
        setFinalOrder(paymentResponse.data);
        setStep(3);
        clearCart();
        toast.success('Order placed successfully! Payment verification in progress.');
      } else {
        toast.error('Payment failed: ' + paymentResponse.message);
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.message || 'Payment processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Show loading when: loading cart, merging guest cart, or loading guest checkout items
  const isMergingGuestCart = isAuthenticated && (localCartItems?.length ?? 0) > 0 && (items?.length ?? 0) === 0;
  const hasNoDisplayItems = !displayItems?.length;
  const showLoading = (isAuthenticated && (isCartLoading || isMergingGuestCart)) || (!isAuthenticated && localCartItems?.length > 0 && guestCheckoutLoading);

  if (hasNoDisplayItems && step !== 3) {
    if (showLoading) {
      return (
        <MainLayout>
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
              <p className="text-emerald-700">
                {isMergingGuestCart ? 'Merging your cart...' : (!isAuthenticated ? 'Loading your cart...' : 'Loading your cart...')}
              </p>
            </div>
          </div>
        </MainLayout>
      );
    }
    return (
      <ErrorBoundary>
        <MainLayout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-emerald-900 mb-4">
              {cartError ? 'Unable to load your cart' : 'Your cart is empty'}
            </h1>
            <p className="text-emerald-700 mb-8">
              {cartError
                ? cartError + ' Please try again or refresh the page.'
                : 'Add some items to your cart before checking out.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              {cartError && isAuthenticated && (
                <Button
                  variant="outline"
                  className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  onClick={() => fetchCart()}
                >
                  Retry loading cart
                </Button>
              )}
              <Button variant="gold" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
              {!isAuthenticated && (
                <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50" asChild>
                  <Link href="/login?returnUrl=/checkout">Sign in</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
        </MainLayout>
      </ErrorBoundary>
    );
  }

  const OrderSummary = () => (
    <div className="bg-white rounded-lg border border-emerald-100 p-6">
      <h3 className="text-lg font-semibold text-emerald-900 mb-4">Order Summary</h3>

      <div className="space-y-4 mb-6">
        {(displayItems ?? []).map((item) => (
          <div key={item.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center">
                <span className="text-lg">
                  {item?.product?.metalType === 'GOLD' ? '🥇' :
                    item?.product?.metalType === 'SILVER' ? '🥈' :
                      item?.product?.metalType === 'PLATINUM' ? '🏅' : '⚪'}
                </span>
              </div>
              <div>
                <h4 className="font-medium text-emerald-900 text-sm">{item?.product?.name ?? 'Item'}</h4>
                <p className="text-sm text-emerald-600">Qty: {item.quantity}</p>
              </div>
            </div>
            <span className="font-medium text-emerald-900">{formatCurrency((item?.product?.price ?? 0) * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="space-y-2 border-t border-emerald-200 pt-4">
        <div className="flex justify-between">
          <span className="text-emerald-700">Subtotal</span>
          <span className="text-emerald-900">{formatCurrency(totalPrice)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-emerald-700">Delivery</span>
          <span className="text-emerald-900">
            {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-emerald-700">VAT</span>
          <span className="text-emerald-900">{formatCurrency(tax)}</span>
        </div>
        <div className="flex justify-between text-lg font-semibold border-t border-emerald-200 pt-2">
          <span className="text-emerald-900">Total</span>
          <span className="text-emerald-900">{formatCurrency(finalTotal)}</span>
        </div>
      </div>
    </div>
  );

  if (step === 3) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-emerald-900 mb-2">Purchase Complete!</h1>
            <p className="text-emerald-700 mb-8">
              Thank you for your purchase at BRM Metals. Your order has been received and is being processed.
            </p>

            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 mb-8">
              <h2 className="text-lg font-semibold text-emerald-900 mb-4">Order Details</h2>
              <div className="text-left space-y-3">
                <div className="flex justify-between py-2 border-b border-emerald-100">
                  <span className="text-emerald-700">Order Number:</span>
                  <span className="font-medium text-emerald-900">#{orderId ? orderId.slice(0, 8).toUpperCase() : 'PENDING'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-emerald-100">
                  <span className="text-emerald-700">Total Amount:</span>
                  <span className="font-medium text-emerald-900">{formatCurrency(finalTotal)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-emerald-100">
                  <span className="text-emerald-700">Items:</span>
                  <span className="font-medium text-emerald-900">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-emerald-100">
                  <span className="text-emerald-700">Delivery Method:</span>
                  <span className="font-medium text-emerald-900">
                    {deliveryMethod === 'store-pickup' 
                      ? `Store Pickup (${storeLocations.find(s => s.id === selectedStore)?.name})`
                      : `Delivery to ${userPostcode}`
                    }
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-emerald-700">Payment Method:</span>
                  <span className="font-medium text-emerald-900">Bank Transfer</span>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8 text-left">
              <h3 className="font-semibold text-amber-900 mb-2">What happens next?</h3>
              <ul className="text-amber-800 text-sm space-y-1">
                <li>• You'll receive an order confirmation email</li>
                <li>• Our team will verify your bank transfer</li>
                <li>• Once verified, we'll prepare your order</li>
                <li>• We'll contact you for collection or delivery</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                <Link href="/account/orders">View Orders</Link>
              </Button>
              <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Button variant="ghost" size="sm" className="text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50" asChild>
            <Link href="/cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Link>
          </Button>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${step >= 1 ? 'text-emerald-900' : 'text-emerald-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-amber-500 text-white' : 'bg-emerald-100 text-emerald-500'
                }`}>
                1
              </div>
              <span className="ml-2 font-medium">Delivery</span>
            </div>
            <div className={`w-16 h-0.5 ${step >= 2 ? 'bg-amber-500' : 'bg-emerald-200'}`}></div>
            <div className={`flex items-center ${step >= 2 ? 'text-emerald-900' : 'text-emerald-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-amber-500 text-white' : 'bg-emerald-100 text-emerald-500'
                }`}>
                2
              </div>
              <span className="ml-2 font-medium">Payment</span>
            </div>
            <div className={`w-16 h-0.5 ${step >= 3 ? 'bg-amber-500' : 'bg-emerald-200'}`}></div>
            <div className={`flex items-center ${step >= 3 ? 'text-emerald-900' : 'text-emerald-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-amber-500 text-white' : 'bg-emerald-100 text-emerald-500'
                }`}>
                3
              </div>
              <span className="ml-2 font-medium">Confirmation</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
                <h2 className="text-xl font-semibold text-emerald-900 mb-6">Delivery Options</h2>

                <div className="space-y-6">
                  {/* Store Pickup Option */}
                  <div className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${deliveryMethod === 'store-pickup' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300'}`}
                    onClick={() => setDeliveryMethod('store-pickup')}>
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-full ${deliveryMethod === 'store-pickup' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        <Home className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-emerald-900">Store Pickup</h3>
                          {/* <span className="text-amber-600 font-semibold">FREE</span> */}
                        </div>
                        <p className="text-sm text-emerald-700 mb-3">Collect from one of our BRM Metals stores</p>
                        
                        {deliveryMethod === 'store-pickup' && (
                          <div className="mt-3">
                            <label className="form-label text-emerald-800">Select Store</label>
                            <select
                              value={selectedStore}
                              onChange={(e) => setSelectedStore(e.target.value)}
                              className="form-select border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                            >
                              {storeLocations.map(store => (
                                <option key={store.id} value={store.id}>
                                  {store.name}
                                </option>
                              ))}
                            </select>
                            
                            {selectedStore && (
                              <div className="mt-3 bg-emerald-50 p-3 rounded-lg">
                                <p className="text-sm font-medium text-emerald-900">{storeLocations.find(s => s.id === selectedStore)?.name}</p>
                                <p className="text-sm text-emerald-700">{storeLocations.find(s => s.id === selectedStore)?.address}</p>
                                <p className="text-sm text-emerald-600">{storeLocations.find(s => s.id === selectedStore)?.hours}</p>
                                <p className="text-sm text-emerald-600">Tel: {storeLocations.find(s => s.id === selectedStore)?.phone}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Delivery Option */}
                  <div className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${deliveryMethod === 'delivery' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300'}`}
                    onClick={() => setDeliveryMethod('delivery')}>
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-full ${deliveryMethod === 'delivery' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        <Truck className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-emerald-900">UK Delivery</h3>
                          {/* <span className="text-amber-600 font-semibold">FREE</span> */}
                        </div>
                        <p className="text-sm text-emerald-700 mb-3">Secure delivery to your address</p>
                        
                        {deliveryMethod === 'delivery' && (
                          <div className="mt-3">
                            <label className="form-label text-emerald-800">Delivery Address</label>
                            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                              {loadingUserData ? (
                                <div className="flex items-center space-x-2">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600"></div>
                                  <span className="text-sm text-emerald-700">Loading your address...</span>
                                </div>
                              ) : userPostcode ? (
                                <div>
                                  <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                      <p className="text-sm font-medium text-emerald-900">
                                        Delivery to your saved postal code:
                                      </p>
                                      <p className="text-lg font-bold text-emerald-900 mt-1">
                                        {userPostcode}
                                      </p>
                                      <p className="text-xs text-emerald-600 mt-2">
                                        <button
                                          type="button"
                                          onClick={() => router.push('/account/settings')}
                                          className="text-amber-600 hover:text-amber-700 underline"
                                        >
                                          Update postal code in account settings
                                        </button>
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-2">
                                  <p className="text-sm text-emerald-700 mb-2">
                                    No postal code found in your profile
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => router.push('/account/settings')}
                                    className="text-sm text-amber-600 hover:text-amber-700 font-medium underline"
                                  >
                                    Add postal code to enable delivery
                                  </button>
                                </div>
                              )}
                            </div>
                            <p className="text-xs text-emerald-600 mt-1">
                              We'll deliver to the postal code saved in your profile
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-end gap-2">
                  {!isAuthenticated && (
                    <p className="text-sm text-emerald-700">
                      Sign in when you click below to complete your order.
                    </p>
                  )}
                  <Button
                    variant="gold"
                    style={{ background: '#d4af37', color: '#1a472a' }}
                    className="hover:bg-amber-500 shadow-2xl transform hover:scale-105 transition-all duration-300"
                    onClick={handleContinueToPayment}
                    loading={isProcessing}
                    disabled={(deliveryMethod === 'delivery' && isAuthenticated && !userPostcode) || !displayItems?.length}
                  >
                    {isAuthenticated ? 'Pay By Bank' : 'Sign in to continue'}
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
                <h2 className="text-xl font-semibold text-emerald-900 mb-6">Payment Information</h2>

                {/* Payment Method Selection */}
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-emerald-900 mb-3">Select Payment Method</h3>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div
                      className={`flex-1 border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === PaymentMethod.BANK_TRANSFER ? 'border-amber-500 bg-amber-50 ring-1 ring-amber-500' : 'border-gray-200 hover:border-amber-300'}`}
                      onClick={() => setPaymentMethod(PaymentMethod.BANK_TRANSFER)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${paymentMethod === PaymentMethod.BANK_TRANSFER ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                          <Landmark className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-900">Bank Transfer</span>
                          <p className="text-xs text-emerald-600">Pay via bank transfer</p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`flex-1 border rounded-xl p-4 cursor-pointer transition-all ${paymentMethod === PaymentMethod.CREDIT_CARD ? 'border-amber-500 bg-amber-50 ring-1 ring-amber-500' : 'border-gray-200 hover:border-amber-300'}`}
                      onClick={() => setPaymentMethod(PaymentMethod.CREDIT_CARD)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${paymentMethod === PaymentMethod.CREDIT_CARD ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-900">Credit/Debit Card</span>
                          <p className="text-xs text-emerald-600">Pay securely online</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bank Transfer Details */}
                {paymentMethod === PaymentMethod.BANK_TRANSFER ? (
                  <div className="space-y-6 animate-in fade-in">
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-6">
                      <h4 className="font-semibold text-blue-900 mb-3 text-lg">BRM Metals Bank Details</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-blue-800 font-medium">Bank Name:</span>
                          <span className="text-blue-900">Lloyds Bank</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-800 font-medium">Account Name:</span>
                          <span className="text-blue-900">BRM Metals Ltd</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-800 font-medium">Sort Code:</span>
                          <span className="text-blue-900">30-00-00</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-800 font-medium">Account Number:</span>
                          <span className="text-blue-900">12345678</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-800 font-medium">Reference:</span>
                          <span className="text-blue-900 font-semibold">{orderId?.slice(0, 8).toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="mt-4 p-3 bg-white rounded border border-blue-200">
                        <p className="text-sm text-blue-700">
                          <strong>Important:</strong> Please use the reference above when making your payment. 
                          Orders will be processed once payment is received and verified.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="form-label text-emerald-800">Transaction Reference ID *</label>
                      <input
                        type="text"
                        value={bankTransferData.transactionRefId}
                        onChange={(e) => setBankTransferData({ ...bankTransferData, transactionRefId: e.target.value })}
                        className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                        placeholder="Enter your bank transfer reference"
                        required
                      />
                      <p className="text-xs text-emerald-600 mt-1">
                        This is the reference number from your bank transfer
                      </p>
                    </div>

                    <div>
                      <label className="form-label text-emerald-800">Upload Payment Proof (Optional)</label>
                      <div className="flex items-center gap-4">
                        {bankTransferData.previewUrl ? (
                          <div className="relative h-20 w-20 rounded-lg overflow-hidden border border-emerald-200">
                            <img src={bankTransferData.previewUrl} alt="Preview" className="h-full w-full object-cover" />
                            <button
                              onClick={() => setBankTransferData({ ...bankTransferData, file: null, previewUrl: '' })}
                              className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl"
                            >
                              x
                            </button>
                          </div>
                        ) : (
                          <div className="h-20 w-20 rounded-lg bg-emerald-50 flex items-center justify-center border border-dashed border-emerald-300 text-emerald-400">
                            <Upload className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setBankTransferData({
                                  ...bankTransferData,
                                  file: file,
                                  previewUrl: URL.createObjectURL(file)
                                });
                              }
                            }}
                            className="block w-full text-sm text-slate-500
                              file:mr-4 file:py-2 file:px-4
                              file:rounded-full file:border-0
                              file:text-sm file:font-semibold
                              file:bg-emerald-50 file:text-emerald-700
                              hover:file:bg-emerald-100
                            "
                          />
                          <p className="text-xs text-emerald-600 mt-1">
                            Upload screenshot or receipt of your bank transfer (Max 5MB)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Credit Card Form */
                  <div className="space-y-6">
                    <div>
                      <label className="form-label text-emerald-800">Card Number</label>
                      <div className="relative">
                        <input
                          type="text"
                          name="cardNumber"
                          value={paymentData.cardNumber}
                          onChange={(e) => setPaymentData({ ...paymentData, cardNumber: e.target.value })}
                          className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                          placeholder="1234 5678 9012 3456"
                        />
                        <CreditCard className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="form-label text-emerald-800">Expiry Date</label>
                        <input
                          type="text"
                          name="expiryDate"
                          value={paymentData.expiryDate}
                          onChange={(e) => setPaymentData({ ...paymentData, expiryDate: e.target.value })}
                          className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                          placeholder="MM/YY"
                        />
                      </div>
                      <div>
                        <label className="form-label text-emerald-800">CVV</label>
                        <input
                          type="text"
                          name="cvv"
                          value={paymentData.cvv}
                          onChange={(e) => setPaymentData({ ...paymentData, cvv: e.target.value })}
                          className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                          placeholder="123"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label text-emerald-800">Cardholder Name</label>
                      <input
                        type="text"
                        name="cardHolder"
                        value={paymentData.cardHolder}
                        onChange={(e) => setPaymentData({ ...paymentData, cardHolder: e.target.value })}
                        className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                        placeholder="Enter cardholder name"
                      />
                    </div>
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between">
                  <Button
                    variant="outline"
                    className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
                    onClick={() => setStep(1)}
                  >
                    Back to Delivery
                  </Button>
                  <Button
                    variant="gold"
                    className="bg-amber-500 hover:bg-amber-600 text-white"
                    onClick={handlePlaceOrder}
                    loading={isProcessing}
                    disabled={paymentMethod === PaymentMethod.BANK_TRANSFER && !bankTransferData.transactionRefId}
                  >
                    {isProcessing ? 'Processing...' : `Place Order - ${formatCurrency(finalTotal)}`}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <OrderSummary />

            {/* Security Features */}
            <div className="mt-6 bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
              <h3 className="text-lg font-semibold text-emerald-900 mb-4">Why Choose BRM Metals?</h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-emerald-700">
                  <Shield className="w-4 h-4 mr-2 text-amber-500" />
                  Secure & Insured Storage
                </div>
                <div className="flex items-center text-sm text-emerald-700">
                  <CheckCircle className="w-4 h-4 mr-2 text-amber-500" />
                  Hallmarked & Certified
                </div>
                <div className="flex items-center text-sm text-emerald-700">
                  <Truck className="w-4 h-4 mr-2 text-amber-500" />
                  Secure Delivery Available
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}