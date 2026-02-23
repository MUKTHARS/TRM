'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Landmark, Copy, CheckCircle, Shield, Clock, FileText, Download, Truck, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { AddressType } from '@/types';

export default function BankPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || localStorage.getItem('currentOrderId') || '';
  const totalAmount = searchParams.get('amount') || '0';
  const { user } = useAuthStore();
  const { clearCart } = useCartStore();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [orderSaveFailed, setOrderSaveFailed] = useState(false); // true when payment confirmed but order not saved (fallback)
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [deliveryDetails, setDeliveryDetails] = useState<any>(null);
  const [storeLocations, setStoreLocations] = useState<any[]>([
    {
      id: 'hatton-garden',
      name: 'BRM Metals - Hatton Garden',
      address: '88 Hatton Garden, London EC1N 8PN',
      hours: 'Mon-Fri: 9am-5:30pm, Sat: 10am-4pm',
      phone: '020 7405 1234'
    }
  ]);

useEffect(() => {
  const storedDeliveryDetails = localStorage.getItem('checkoutDeliveryDetails');
  if (storedDeliveryDetails) {
    try {
      const details = JSON.parse(storedDeliveryDetails);
      setDeliveryDetails(details);
      console.log('Retrieved delivery details from localStorage:', details);
    } catch (error) {
      console.error('Failed to parse delivery details:', error);
    }
  }
  
  // Get order ID from URL or localStorage
  const urlOrderId = searchParams.get('orderId');
  const storedOrderId = localStorage.getItem('currentOrderId');
  
  // If we have a fallback flag or no valid order ID from API, use localStorage
  const isFallback = searchParams.get('fallback') === 'true' || 
                     (urlOrderId && urlOrderId.startsWith('temp-'));
  
  if (isFallback) {
    console.log('Using fallback/localStorage order data');
  }
  
  // Cleanup function
  return () => {
    // Only clear if payment was confirmed
    if (hasConfirmed) {
      localStorage.removeItem('checkoutDeliveryDetails');
      localStorage.removeItem('currentOrderId');
      localStorage.removeItem('orderTotalAmount');
      localStorage.removeItem('orderItems');
    }
  };
}, [hasConfirmed, searchParams]);

  // BRM Metals Bank Details
  const bankDetails = {
    bankName: 'Lloyds Bank',
    accountName: 'BRM Metals Ltd',
    sortCode: '30-00-00',
    accountNumber: '12345678',
    reference: orderId ? `ORDER-${orderId.slice(0, 8).toUpperCase()}` : 'BRM-METAL-ORDER',
    iban: 'GB33BUKB20201512345678',
    swift: 'BUKBGB22'
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('File size must be less than 5MB');
        return;
      }
      setPaymentProof(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

const handleConfirmPayment = async () => {
  if (!orderId) {
    toast.error('Order ID is missing');
    return;
  }

  if (!transactionRef.trim()) {
    toast.error('Please enter your transaction reference');
    return;
  }

  setIsProcessing(true);
  try {
    // Get order details from localStorage
    const storedDeliveryDetails = localStorage.getItem('checkoutDeliveryDetails');
    const deliveryDetails = storedDeliveryDetails ? JSON.parse(storedDeliveryDetails) : null;
    
    // For temp/fallback orders: create the order in the backend now (after payment) so it's saved in DB
    if (orderId.startsWith('temp-')) {
      let finalOrderId = orderId;
      let useFallback = true;

      if (user?.id && deliveryDetails?.items?.length) {
        try {
          const storeData = storeLocations.find((s: any) => s.id === (deliveryDetails.selectedStore || 'hatton-garden'));
          const isStorePickup = deliveryDetails.deliveryMethod === 'store-pickup';
          const firstName = user?.firstName ?? 'Customer';
          const lastName = user?.lastName ?? 'User';
          const addressLine1 = isStorePickup
            ? (storeData?.address ?? '88 Hatton Garden, London EC1N 8PN')
            : `Delivery to ${deliveryDetails.userPostcode || 'saved address'}`;
          const postalCode = isStorePickup ? (storeData?.id === 'hatton-garden' ? 'EC1N 8PN' : '') : (deliveryDetails.userPostcode || '');
          const deliveryNotes = isStorePickup
            ? `Store Pickup - ${storeData?.name ?? 'BRM Metals'}`
            : `Delivery to postal code: ${deliveryDetails.userPostcode}`;

          const addressRes = await apiClient.post('/addresses', {
            type: AddressType.SHIPPING,
            firstName,
            lastName,
            addressLine1,
            city: 'London',
            state: 'Greater London',
            country: 'GB',
            postalCode: postalCode || 'EC1N 8PN',
            phoneNumber: (user as any)?.phoneNumber ?? undefined,
            isDefault: false,
          });
          const createdAddress = addressRes.data?.data ?? addressRes.data;
          const addressId = createdAddress?.id;
          if (addressId) {
            const orderPayload = {
              shippingAddressId: addressId,
              billingAddressId: addressId,
              orderItems: (deliveryDetails.items ?? []).map((item: any) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: Number(item?.price) || 0,
              })),
              notes: `Checkout from Web (payment confirmed). ${deliveryNotes}. Bank ref: ${transactionRef}`,
              deliveryMethod: isStorePickup ? 'store-pickup' : 'delivery',
              deliveryNotes,
            };
            const orderRes = await apiClient.post('/orders', orderPayload);
            const order = orderRes.data?.data ?? orderRes.data;
            if (order?.id) {
              finalOrderId = order.id;
              useFallback = false;
            }
          }
        } catch (err: any) {
          const msg = err?.response?.data?.message || err?.message || 'Order could not be saved';
          console.warn('Create order after payment failed:', err?.response?.data ?? err?.message);
          // Don't toast here when redirecting with fallback; we show one message below
          if (!useFallback) toast.error(msg);
        }
      }

      setOrderSaveFailed(useFallback);
      setHasConfirmed(true);
      clearCart();

      const paymentConfirmation = {
        orderId: finalOrderId,
        transactionRef,
        amount: totalAmount,
        timestamp: new Date().toISOString(),
        deliveryDetails,
        status: 'PENDING_VERIFICATION'
      };
      localStorage.setItem('paymentConfirmation', JSON.stringify(paymentConfirmation));
      localStorage.removeItem('checkoutDeliveryDetails');
      localStorage.removeItem('currentOrderId');
      localStorage.removeItem('orderTotalAmount');
      localStorage.removeItem('orderItems');

      setTimeout(() => {
        router.push(`/checkout/thank-you?orderId=${finalOrderId}&transactionRef=${transactionRef}${useFallback ? '&fallback=true' : ''}`);
      }, 2000);

      // Single message: success when order saved, clear warning when fallback (order not saved)
      if (useFallback) {
        toast('Payment recorded. We couldn’t save your order; our team will follow up. Redirecting…', { icon: '⚠️' });
      } else {
        toast.success('Order saved. Redirecting to confirmation...');
      }
      return;
    }
    
    // Original API code for non-fallback orders (keep this for when API works)
    let proofUrl = '';
    
    if (paymentProof) {
      const formData = new FormData();
      formData.append('file', paymentProof);
      
      try {
        const uploadResponse = await apiClient.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        proofUrl = uploadResponse.data.url;
      } catch (uploadErr) {
        console.error('Upload failed:', uploadErr);
        toast.error('Failed to upload payment proof. You can continue without it.');
      }
    }

    const paymentData = {
      orderId: orderId,
      paymentMethod: 'BANK_TRANSFER',
      amount: parseFloat(totalAmount),
      currency: 'GBP',
      transactionRefId: transactionRef,
      paymentProof: proofUrl,
      notes: `Bank transfer - Ref: ${transactionRef}`
    };

    const response = await apiClient.post('/payment/process', paymentData);

    if (response.success) {
      setHasConfirmed(true);
      clearCart();
      
      localStorage.removeItem('checkoutDeliveryDetails');
      localStorage.removeItem('currentOrderId');
      
      setTimeout(() => {
        router.push(`/checkout/thank-you?orderId=${orderId}&transactionRef=${transactionRef}`);
      }, 3000);
      
      toast.success('Payment confirmed! Redirecting to confirmation page...');
    } else {
      toast.error('Payment confirmation failed: ' + response.message);
    }
  } catch (error: any) {
    console.error('Payment error:', error);
    toast.error(error.response?.data?.message || 'Failed to confirm payment');
  } finally {
    setIsProcessing(false);
  }
};

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => router.push('/checkout')}
              className="text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Checkout
            </Button>
            
            <div className="text-center mb-6">
              <h1 className="text-3xl font-bold text-emerald-900 mb-2">
                Pay by Bank Transfer
              </h1>
              <p className="text-emerald-700">
                Complete your payment using the bank details below
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Bank Details */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 mb-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-amber-100 rounded-xl">
                    <Landmark className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-emerald-900">BRM Metals Bank Details</h2>
                    <p className="text-emerald-600">Use these details to complete your bank transfer</p>
                  </div>
                </div>

                {/* Delivery Details Display */}
                {deliveryDetails && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
                    <h4 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                      {deliveryDetails.deliveryMethod === 'store-pickup' ? (
                        <Home className="w-4 h-4" />
                      ) : (
                        <Truck className="w-4 h-4" />
                      )}
                      Delivery Details
                    </h4>
                    {deliveryDetails.deliveryMethod === 'store-pickup' ? (
                      <div>
                        <p className="text-sm text-emerald-800">
                          <span className="font-medium">Store Pickup:</span>{' '}
                          {storeLocations.find(s => s.id === deliveryDetails.selectedStore)?.name || 'BRM Metals - Hatton Garden'}
                        </p>
                        <p className="text-xs text-emerald-600 mt-1">
                          You'll be notified when your order is ready for collection
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-emerald-800">
                          <span className="font-medium">Delivery to:</span> {deliveryDetails.userPostcode || 'Your postal code'}
                        </p>
                        <p className="text-xs text-emerald-600 mt-1">
                          Delivery will be arranged after payment verification
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Bank Details Cards */}
                <div className="space-y-4 mb-8">
                  {[
                    { label: 'Bank Name', value: bankDetails.bankName },
                    { label: 'Account Name', value: bankDetails.accountName },
                    { label: 'Sort Code', value: bankDetails.sortCode },
                    { label: 'Account Number', value: bankDetails.accountNumber },
                    { label: 'Reference', value: bankDetails.reference, highlight: true },
                    { label: 'IBAN', value: bankDetails.iban },
                    { label: 'SWIFT/BIC', value: bankDetails.swift }
                  ].map((detail, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-100 hover:border-emerald-300 transition-colors">
                      <div>
                        <span className="text-sm text-emerald-600">{detail.label}</span>
                        <p className={`font-medium ${detail.highlight ? 'text-amber-600 text-lg' : 'text-emerald-900'}`}>
                          {detail.value}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(detail.value, detail.label)}
                        className="text-emerald-600 hover:text-emerald-900 hover:bg-emerald-100"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Important Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
                  <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Important Instructions
                  </h3>
                  <ul className="space-y-3 text-blue-800">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Use the <strong>exact reference</strong> provided above when making your payment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Payments are processed <strong>within 1-2 business days</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Your order will be prepared once payment is verified</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span>Keep your bank transfer receipt for reference</span>
                    </li>
                  </ul>
                </div>

                {/* Transaction Details Form */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-emerald-900">Payment Confirmation</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-emerald-900 mb-2">
                      Your Transaction Reference *
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      className="w-full px-4 py-3 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-emerald-900"
                      placeholder="Enter the reference number from your bank transfer"
                      required
                    />
                    <p className="text-sm text-emerald-600 mt-1">
                      This helps us match your payment to your order
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-900 mb-2">
                      Upload Payment Proof (Optional)
                    </label>
                    <div className="border-2 border-dashed border-emerald-300 rounded-xl p-6 text-center hover:border-emerald-400 transition-colors">
                      {previewUrl ? (
                        <div className="space-y-4">
                          <div className="relative mx-auto w-48 h-48 rounded-lg overflow-hidden border border-emerald-200">
                            <img src={previewUrl} alt="Payment proof" className="w-full h-full object-cover" />
                            <button
                              onClick={() => {
                                setPaymentProof(null);
                                setPreviewUrl('');
                              }}
                              className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600"
                            >
                              ×
                            </button>
                          </div>
                          <p className="text-sm text-emerald-600">Screenshot uploaded successfully</p>
                        </div>
                      ) : (
                        <>
                          <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                            <FileText className="w-8 h-8 text-emerald-600" />
                          </div>
                          <p className="text-emerald-700 mb-2">Drag & drop or click to upload</p>
                          <p className="text-sm text-emerald-600 mb-4">
                            Upload a screenshot of your bank transfer confirmation (Max 5MB)
                          </p>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleFileUpload}
                            className="block w-full text-sm text-slate-500
                              file:mr-4 file:py-2 file:px-4
                              file:rounded-lg file:border-0
                              file:text-sm file:font-semibold
                              file:bg-amber-500 file:text-white
                              hover:file:bg-amber-600
                              cursor-pointer
                            "
                          />
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Order Summary & Action */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-6">
                <h3 className="text-lg font-semibold text-emerald-900 mb-4">Order Summary</h3>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-emerald-700">Order Number:</span>
                    <span className="font-medium text-emerald-900">#{orderId?.slice(0, 8).toUpperCase() || 'PENDING'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-700">Payment Method:</span>
                    <span className="font-medium text-emerald-900">Bank Transfer</span>
                  </div>
                  {deliveryDetails && (
                    <div className="flex justify-between">
                      <span className="text-emerald-700">Delivery:</span>
                      <span className="font-medium text-emerald-900">
                        {deliveryDetails.deliveryMethod === 'store-pickup' ? 'Store Pickup' : 'Delivery'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-emerald-700">Total Amount:</span>
                    <span className="font-medium text-emerald-900">{formatCurrency(parseFloat(totalAmount))}</span>
                  </div>
                </div>

                {/* Payment Status */}
                {hasConfirmed ? (
                  orderSaveFailed ? (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-5 h-5 text-amber-600" />
                        <span className="font-semibold text-amber-900">Payment recorded</span>
                      </div>
                      <p className="text-sm text-amber-800">
                        We couldn&apos;t save your order; our team will follow up. Redirecting to confirmation...
                      </p>
                    </div>
                  ) : (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-green-900">Payment Confirmed!</span>
                      </div>
                      <p className="text-sm text-green-800">
                        Thank you! Your payment has been confirmed. Redirecting to confirmation...
                      </p>
                    </div>
                  )
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-5 h-5 text-amber-600" />
                      <span className="font-semibold text-amber-900">Awaiting Payment</span>
                    </div>
                    <p className="text-sm text-amber-800">
                      Complete your bank transfer using the details provided
                    </p>
                  </div>
                )}

                {/* Confirmation Button */}
                <Button
                  onClick={handleConfirmPayment}
                  disabled={isProcessing || hasConfirmed || !transactionRef.trim()}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                  size="lg"
                >
                  {isProcessing ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processing...
                    </div>
                  ) : hasConfirmed ? (
                    <div className="flex items-center justify-center">
                      {orderSaveFailed ? (
                        <>
                          <Clock className="w-5 h-5 mr-2" />
                          Redirecting…
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5 mr-2" />
                          Payment Confirmed
                        </>
                      )}
                    </div>
                  ) : (
                    'Confirm Payment'
                  )}
                </Button>

                {/* Help Section */}
                <div className="mt-6 pt-6 border-t border-emerald-200">
                  <h4 className="text-sm font-semibold text-emerald-900 mb-3">Need Help?</h4>
                  <div className="space-y-2 text-sm text-emerald-700">
                    <p>Email: payments@brmmetals.com</p>
                    <p>Phone: 020 7405 1234</p>
                    <p>Hours: Mon-Fri 9am-5pm</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

// 'use client';

// import React, { useState } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { ArrowLeft, Landmark, Copy, CheckCircle, Shield, Clock, FileText, Download } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import MainLayout from '@/components/layout/main-layout';
// import { toast } from 'react-hot-toast';
// import { apiClient } from '@/lib/api';
// import { formatCurrency } from '@/lib/utils';
// import { useAuthStore } from '@/store/auth';
// import { useCartStore } from '@/store/cart';

// export default function BankPaymentPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const orderId = searchParams.get('orderId');
//   const totalAmount = searchParams.get('amount') || '0';
//   const { user } = useAuthStore();
//   const { clearCart } = useCartStore();
  
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [hasConfirmed, setHasConfirmed] = useState(false);
//   const [paymentProof, setPaymentProof] = useState<File | null>(null);
//   const [transactionRef, setTransactionRef] = useState('');
//   const [previewUrl, setPreviewUrl] = useState<string>('');

//   // BRM Metals Bank Details
//   const bankDetails = {
//     bankName: 'Lloyds Bank',
//     accountName: 'BRM Metals Ltd',
//     sortCode: '30-00-00',
//     accountNumber: '12345678',
//     reference: orderId ? `ORDER-${orderId.slice(0, 8).toUpperCase()}` : 'BRM-METAL-ORDER',
//     iban: 'GB33BUKB20201512345678',
//     swift: 'BUKBGB22'
//   };

//   const copyToClipboard = (text: string, label: string) => {
//     navigator.clipboard.writeText(text);
//     toast.success(`${label} copied to clipboard`);
//   };

//   const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       if (file.size > 5 * 1024 * 1024) { // 5MB limit
//         toast.error('File size must be less than 5MB');
//         return;
//       }
//       setPaymentProof(file);
//       setPreviewUrl(URL.createObjectURL(file));
//     }
//   };

//   const handleConfirmPayment = async () => {
//     if (!orderId) {
//       toast.error('Order ID is missing');
//       return;
//     }

//     if (!transactionRef.trim()) {
//       toast.error('Please enter your transaction reference');
//       return;
//     }

//     setIsProcessing(true);
//     try {
//       let proofUrl = '';
      
//       // Upload payment proof if provided
//       if (paymentProof) {
//         const formData = new FormData();
//         formData.append('file', paymentProof);
        
//         try {
//           const uploadResponse = await apiClient.post('/upload', formData, {
//             headers: { 'Content-Type': 'multipart/form-data' }
//           });
//           proofUrl = uploadResponse.data.url;
//         } catch (uploadErr) {
//           console.error('Upload failed:', uploadErr);
//           toast.error('Failed to upload payment proof. You can continue without it.');
//         }
//       }

//       // Create payment transaction
//       const paymentData = {
//         orderId: orderId,
//         paymentMethod: 'BANK_TRANSFER',
//         amount: parseFloat(totalAmount),
//         currency: 'GBP',
//         transactionRefId: transactionRef,
//         paymentProof: proofUrl,
//         notes: `Bank transfer - Ref: ${transactionRef}`
//       };

//       const response = await apiClient.post('/payment/process', paymentData);

//       if (response.success) {
//         setHasConfirmed(true);
//         clearCart();
        
//         // Redirect to thank you page after 3 seconds
//         setTimeout(() => {
//           router.push(`/checkout/thank-you?orderId=${orderId}&transactionRef=${transactionRef}`);
//         }, 3000);
        
//         toast.success('Payment confirmed! Redirecting to confirmation page...');
//       } else {
//         toast.error('Payment confirmation failed: ' + response.message);
//       }
//     } catch (error: any) {
//       console.error('Payment error:', error);
//       toast.error(error.response?.data?.message || 'Failed to confirm payment');
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   return (
//     <MainLayout>
//       <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           {/* Header */}
//           <div className="mb-8">
//             <Button
//               variant="ghost"
//               onClick={() => router.push('/checkout')}
//               className="text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 mb-4"
//             >
//               <ArrowLeft className="w-4 h-4 mr-2" />
//               Back to Checkout
//             </Button>
            
//             <div className="text-center mb-6">
//               <h1 className="text-3xl font-bold text-emerald-900 mb-2">
//                 Pay by Bank Transfer
//               </h1>
//               <p className="text-emerald-700">
//                 Complete your payment using the bank details below
//               </p>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             {/* Left Column - Bank Details */}
//             <div className="lg:col-span-2">
//               <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 mb-6">
//                 <div className="flex items-center gap-3 mb-6">
//                   <div className="p-3 bg-amber-100 rounded-xl">
//                     <Landmark className="w-6 h-6 text-amber-600" />
//                   </div>
//                   <div>
//                     <h2 className="text-xl font-bold text-emerald-900">BRM Metals Bank Details</h2>
//                     <p className="text-emerald-600">Use these details to complete your bank transfer</p>
//                   </div>
//                 </div>

//                 {/* Bank Details Cards */}
//                 <div className="space-y-4 mb-8">
//                   {[
//                     { label: 'Bank Name', value: bankDetails.bankName },
//                     { label: 'Account Name', value: bankDetails.accountName },
//                     { label: 'Sort Code', value: bankDetails.sortCode },
//                     { label: 'Account Number', value: bankDetails.accountNumber },
//                     { label: 'Reference', value: bankDetails.reference, highlight: true },
//                     { label: 'IBAN', value: bankDetails.iban },
//                     { label: 'SWIFT/BIC', value: bankDetails.swift }
//                   ].map((detail, index) => (
//                     <div key={index} className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-100 hover:border-emerald-300 transition-colors">
//                       <div>
//                         <span className="text-sm text-emerald-600">{detail.label}</span>
//                         <p className={`font-medium ${detail.highlight ? 'text-amber-600 text-lg' : 'text-emerald-900'}`}>
//                           {detail.value}
//                         </p>
//                       </div>
//                       <Button
//                         variant="ghost"
//                         size="sm"
//                         onClick={() => copyToClipboard(detail.value, detail.label)}
//                         className="text-emerald-600 hover:text-emerald-900 hover:bg-emerald-100"
//                       >
//                         <Copy className="w-4 h-4" />
//                       </Button>
//                     </div>
//                   ))}
//                 </div>

//                 {/* Important Instructions */}
//                 <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
//                   <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
//                     <Shield className="w-5 h-5" />
//                     Important Instructions
//                   </h3>
//                   <ul className="space-y-3 text-blue-800">
//                     <li className="flex items-start gap-2">
//                       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
//                       <span>Use the <strong>exact reference</strong> provided above when making your payment</span>
//                     </li>
//                     <li className="flex items-start gap-2">
//                       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
//                       <span>Payments are processed <strong>within 1-2 business days</strong></span>
//                     </li>
//                     <li className="flex items-start gap-2">
//                       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
//                       <span>Your order will be prepared once payment is verified</span>
//                     </li>
//                     <li className="flex items-start gap-2">
//                       <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
//                       <span>Keep your bank transfer receipt for reference</span>
//                     </li>
//                   </ul>
//                 </div>

//                 {/* Transaction Details Form */}
//                 <div className="space-y-6">
//                   <h3 className="text-lg font-semibold text-emerald-900">Payment Confirmation</h3>
                  
//                   <div>
//                     <label className="block text-sm font-medium text-emerald-900 mb-2">
//                       Your Transaction Reference *
//                     </label>
//                     <input
//                       type="text"
//                       value={transactionRef}
//                       onChange={(e) => setTransactionRef(e.target.value)}
//                       className="w-full px-4 py-3 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-emerald-900"
//                       placeholder="Enter the reference number from your bank transfer"
//                       required
//                     />
//                     <p className="text-sm text-emerald-600 mt-1">
//                       This helps us match your payment to your order
//                     </p>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-emerald-900 mb-2">
//                       Upload Payment Proof (Optional)
//                     </label>
//                     <div className="border-2 border-dashed border-emerald-300 rounded-xl p-6 text-center hover:border-emerald-400 transition-colors">
//                       {previewUrl ? (
//                         <div className="space-y-4">
//                           <div className="relative mx-auto w-48 h-48 rounded-lg overflow-hidden border border-emerald-200">
//                             <img src={previewUrl} alt="Payment proof" className="w-full h-full object-cover" />
//                             <button
//                               onClick={() => {
//                                 setPaymentProof(null);
//                                 setPreviewUrl('');
//                               }}
//                               className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600"
//                             >
//                               ×
//                             </button>
//                           </div>
//                           <p className="text-sm text-emerald-600">Screenshot uploaded successfully</p>
//                         </div>
//                       ) : (
//                         <>
//                           <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
//                             <FileText className="w-8 h-8 text-emerald-600" />
//                           </div>
//                           <p className="text-emerald-700 mb-2">Drag & drop or click to upload</p>
//                           <p className="text-sm text-emerald-600 mb-4">
//                             Upload a screenshot of your bank transfer confirmation (Max 5MB)
//                           </p>
//                           <input
//                             type="file"
//                             accept="image/*,.pdf"
//                             onChange={handleFileUpload}
//                             className="block w-full text-sm text-slate-500
//                               file:mr-4 file:py-2 file:px-4
//                               file:rounded-lg file:border-0
//                               file:text-sm file:font-semibold
//                               file:bg-amber-500 file:text-white
//                               hover:file:bg-amber-600
//                               cursor-pointer
//                             "
//                           />
//                         </>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column - Order Summary & Action */}
//             <div className="lg:col-span-1">
//               <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-6">
//                 <h3 className="text-lg font-semibold text-emerald-900 mb-4">Order Summary</h3>
                
//                 <div className="space-y-3 mb-6">
//                   <div className="flex justify-between">
//                     <span className="text-emerald-700">Order Number:</span>
//                     <span className="font-medium text-emerald-900">#{orderId?.slice(0, 8).toUpperCase() || 'PENDING'}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-emerald-700">Payment Method:</span>
//                     <span className="font-medium text-emerald-900">Bank Transfer</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-emerald-700">Total Amount:</span>
//                     <span className="font-medium text-emerald-900">{formatCurrency(parseFloat(totalAmount))}</span>
//                   </div>
//                 </div>

//                 {/* Payment Status */}
//                 {hasConfirmed ? (
//                   <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
//                     <div className="flex items-center gap-2 mb-2">
//                       <CheckCircle className="w-5 h-5 text-green-600" />
//                       <span className="font-semibold text-green-900">Payment Confirmed!</span>
//                     </div>
//                     <p className="text-sm text-green-800">
//                       Thank you! Your payment has been confirmed. Redirecting to confirmation...
//                     </p>
//                   </div>
//                 ) : (
//                   <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
//                     <div className="flex items-center gap-2 mb-2">
//                       <Clock className="w-5 h-5 text-amber-600" />
//                       <span className="font-semibold text-amber-900">Awaiting Payment</span>
//                     </div>
//                     <p className="text-sm text-amber-800">
//                       Complete your bank transfer using the details provided
//                     </p>
//                   </div>
//                 )}

//                 {/* Confirmation Button */}
//                 <Button
//                   onClick={handleConfirmPayment}
//                   disabled={isProcessing || hasConfirmed || !transactionRef.trim()}
//                   className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
//                   size="lg"
//                 >
//                   {isProcessing ? (
//                     <div className="flex items-center justify-center">
//                       <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
//                       Processing...
//                     </div>
//                   ) : hasConfirmed ? (
//                     <div className="flex items-center justify-center">
//                       <CheckCircle className="w-5 h-5 mr-2" />
//                       Payment Confirmed
//                     </div>
//                   ) : (
//                     'Confirm Payment'
//                   )}
//                 </Button>

//                 {/* Help Section */}
//                 <div className="mt-6 pt-6 border-t border-emerald-200">
//                   <h4 className="text-sm font-semibold text-emerald-900 mb-3">Need Help?</h4>
//                   <div className="space-y-2 text-sm text-emerald-700">
//                     <p>Email: payments@brmmetals.com</p>
//                     <p>Phone: 020 7405 1234</p>
//                     <p>Hours: Mon-Fri 9am-5pm</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </MainLayout>
//   );
// }