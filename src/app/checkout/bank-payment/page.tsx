'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Copy, CheckCircle, Clock, FileText, Truck, Home, Lock, Upload, Shield, Mail } from 'lucide-react';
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
  const [orderSaveFailed, setOrderSaveFailed] = useState(false);
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [deliveryDetails, setDeliveryDetails] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(2 * 60 * 60);
  const [orderNumber, setOrderNumber] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [storeLocations] = useState<any[]>([
    {
      id: 'hatton-garden',
      name: 'Titan Forge Metals - Hatton Garden',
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
      } catch (error) {
        console.error('Failed to parse delivery details:', error);
      }
    }
    const isFallback = searchParams.get('fallback') === 'true' ||
                       (searchParams.get('orderId') && searchParams.get('orderId')!.startsWith('temp-'));
    if (isFallback) console.log('Using fallback/localStorage order data');

    // Fetch actual orderNumber from API for non-temp orders
    if (orderId && !orderId.startsWith('temp-')) {
      apiClient.get(`/orders/${orderId}`)
        .then((res: any) => {
          const num = res.data?.orderNumber || res.data?.data?.orderNumber;
          if (num) setOrderNumber(num);
        })
        .catch(() => {}); // silently fall back to UUID-based reference
    }

    return () => {
      if (hasConfirmed) {
        localStorage.removeItem('checkoutDeliveryDetails');
        localStorage.removeItem('currentOrderId');
        localStorage.removeItem('orderTotalAmount');
        localStorage.removeItem('orderItems');
      }
    };
  }, [hasConfirmed, searchParams, orderId]);

  // Countdown timer
  useEffect(() => {
    if (hasConfirmed) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [hasConfirmed]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const bankDetails = {
    bankName: 'Lloyds Bank',
    accountName: 'TITAN FORGE METALS',
    sortCode: '30-99-50',
    accountNumber: '78440768',
    reference: orderNumber || (orderId ? `ORDER-${orderId.slice(0, 8).toUpperCase()}` : 'BRM-METAL-ORDER'),
    iban: 'GB33BUKB20201512345678',
    swift: 'BUKBGB22'
  };

  const shortOrderId = orderNumber || orderId?.slice(0, 8).toUpperCase() || 'PENDING';

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setPaymentProof(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleConfirmPayment = async () => {
    if (!orderId) { toast.error('Order ID is missing'); return; }
    if (!transactionRef.trim()) { toast.error('Please enter your transaction reference'); return; }
    setIsProcessing(true);
    try {
      const storedDeliveryDetails = localStorage.getItem('checkoutDeliveryDetails');
      const deliveryDetails = storedDeliveryDetails ? JSON.parse(storedDeliveryDetails) : null;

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
              ? `Store Pickup - ${storeData?.name ?? 'Titan Forge Metals'}`
              : `Delivery to postal code: ${deliveryDetails.userPostcode}`;
            const addressRes = await apiClient.post('/addresses', {
              type: AddressType.SHIPPING,
              firstName, lastName, addressLine1,
              city: 'London', state: 'Greater London', country: 'GB',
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
              if (order?.id) { finalOrderId = order.id; useFallback = false; }
            }
          } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || 'Order could not be saved';
            if (!useFallback) toast.error(msg);
          }
        }

        setOrderSaveFailed(useFallback);
        setHasConfirmed(true);
        clearCart();
        const paymentConfirmation = {
          orderId: finalOrderId, transactionRef, amount: totalAmount,
          timestamp: new Date().toISOString(), deliveryDetails, status: 'PENDING_VERIFICATION'
        };
        localStorage.setItem('paymentConfirmation', JSON.stringify(paymentConfirmation));
        localStorage.removeItem('checkoutDeliveryDetails');
        localStorage.removeItem('currentOrderId');
        localStorage.removeItem('orderTotalAmount');
        localStorage.removeItem('orderItems');
        setTimeout(() => {
          router.push(`/checkout/thank-you?orderId=${finalOrderId}&transactionRef=${transactionRef}${useFallback ? '&fallback=true' : ''}`);
        }, 2000);
        if (useFallback) {
          toast("Payment recorded. We couldn't save your order; our team will follow up. Redirecting…", { icon: '⚠️' });
        } else {
          toast.success('Order saved. Redirecting to confirmation...');
        }
        return;
      }

      let proofUrl = '';
      if (paymentProof) {
        const formData = new FormData();
        formData.append('file', paymentProof);
        try {
          const uploadResponse = await apiClient.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
          proofUrl = uploadResponse.data.url;
        } catch (uploadErr) {
          toast.error('Failed to upload payment proof. You can continue without it.');
        }
      }
      const paymentData = {
        orderId, paymentMethod: 'BANK_TRANSFER', amount: parseFloat(totalAmount),
        currency: 'GBP', transactionRefId: transactionRef, paymentProof: proofUrl,
        notes: `Bank transfer - Ref: ${transactionRef}`
      };
      const response = await apiClient.post('/payment/process', paymentData);
      if (response.success) {
        setHasConfirmed(true);
        clearCart();
        localStorage.removeItem('checkoutDeliveryDetails');
        localStorage.removeItem('currentOrderId');
        setTimeout(() => { router.push(`/checkout/thank-you?orderId=${orderId}&transactionRef=${transactionRef}`); }, 3000);
        toast.success('Payment confirmed! Redirecting to confirmation page...');
      } else {
        toast.error('Payment confirmation failed: ' + response.message);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to confirm payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const deliveryMethod = deliveryDetails?.deliveryMethod;
  const isStorePickup = deliveryMethod === 'store-pickup';
  const storeName = storeLocations.find(s => s.id === deliveryDetails?.selectedStore)?.name || 'Titan Forge Metals – Hatton Garden';

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Page Title */}
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-emerald-900 mb-2">Complete Your Bank Transfer</h1>
            <p className="text-gray-500">Send the payment using the details below to secure your order.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            {/* ── LEFT COLUMN ── */}
            <div className="lg:col-span-3 space-y-6">

              {/* Transfer amount heading */}
              <h2 className="text-xl font-semibold text-gray-800">
                Transfer <span className="text-emerald-700 font-bold">{formatCurrency(parseFloat(totalAmount))}</span> to complete your order
              </h2>

              {/* Reference Box */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
                      Reference <span className="text-red-500">(IMPORTANT)</span>
                    </p>
                    <p className="text-2xl font-bold text-gray-900 font-mono tracking-wide">
                      {bankDetails.reference}
                    </p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(bankDetails.reference, 'Reference')}
                    className="flex items-center gap-2 px-4 py-2 border border-emerald-600 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-50 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Reference
                  </button>
                </div>
              </div>

              {/* Bank Details */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {[
                  { label: 'Bank', value: bankDetails.bankName },
                  { label: 'Account Name', value: bankDetails.accountName },
                  { label: 'Sort Code', value: bankDetails.sortCode },
                  { label: 'Account Number', value: bankDetails.accountNumber },
                  { label: 'IBAN', value: bankDetails.iban },
                  { label: 'SWIFT / BIC', value: bankDetails.swift },
                ].map((detail, index, arr) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between px-5 py-4 ${index < arr.length - 1 ? 'border-b border-gray-100' : ''}`}
                  >
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">{detail.label}</p>
                      <p className="text-sm font-semibold text-gray-800">{detail.value}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(detail.value, detail.label)}
                      className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* I've Completed The Transfer */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
                <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                  <Lock className="w-5 h-5 text-emerald-600" />
                  I&apos;ve Completed The Transfer
                </h3>

                {/* Transaction Ref Input */}
                <input
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-800 placeholder-gray-400 text-sm"
                  placeholder="Enter your bank transaction reference"
                />

                {/* Checklist */}
                <ul className="space-y-2">
                  {[
                    'Use the exact reference above',
                    'Payments verified within 1–2 business days',
                    'You\'ll receive confirmation by email',
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>

                {/* File Upload */}
                <div
                  className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-emerald-300 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {previewUrl ? (
                    <div className="space-y-3">
                      <div className="relative mx-auto w-40 h-40 rounded-lg overflow-hidden border border-gray-200">
                        <img src={previewUrl} alt="Payment proof" className="w-full h-full object-cover" />
                        <button
                          onClick={(e) => { e.stopPropagation(); setPaymentProof(null); setPreviewUrl(''); }}
                          className="absolute top-1.5 right-1.5 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center hover:bg-red-600 text-xs"
                        >
                          ×
                        </button>
                      </div>
                      <p className="text-sm text-emerald-600 font-medium">{paymentProof?.name}</p>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-700 mb-1">Drag &amp; drop or click to upload</p>
                      <p className="text-xs text-gray-400 mb-3">
                        Upload a screenshot of your bank transfer confirmation. Max 5MB
                      </p>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                        className="px-4 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                      >
                        Browse...
                      </button>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleConfirmPayment}
                disabled={isProcessing || hasConfirmed || !transactionRef.trim()}
                className="w-full py-4 text-base font-semibold rounded-xl"
                style={{ background: '#1a472a', color: 'white' }}
                size="lg"
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Processing...
                  </span>
                ) : hasConfirmed ? (
                  <span className="flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    {orderSaveFailed ? 'Redirecting…' : 'Payment Confirmed'}
                  </span>
                ) : (
                  "I've Sent the Bank Transfer"
                )}
              </Button>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div className="lg:col-span-2 space-y-4 sticky top-6">
              {/* Order Summary Card */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <h3 className="text-base font-semibold text-gray-800 mb-4">Order Summary</h3>

                <div className="text-sm text-gray-500 mb-2">#{shortOrderId}</div>
                <div className="border-t border-gray-100 pt-3 pb-3">
                  <p className="text-xs text-gray-400 mb-0.5">Delivery</p>
                  {deliveryDetails ? (
                    isStorePickup ? (
                      <>
                        <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">
                          <Home className="w-3.5 h-3.5 text-gray-400" /> Store Pickup
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{storeName}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-gray-400" /> Home Delivery
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{deliveryDetails.userPostcode || 'Your address'}</p>
                      </>
                    )
                  ) : (
                    <p className="text-sm font-medium text-gray-800">—</p>
                  )}
                </div>
                <div className="border-t border-gray-100 pt-3 pb-3">
                  <p className="text-xs text-gray-400 mb-0.5">Payment</p>
                  <p className="text-sm font-medium text-gray-800">Bank Transfer</p>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-500 mb-1">Total</p>
                  <p className="text-3xl font-bold text-gray-900">{formatCurrency(parseFloat(totalAmount))}</p>
                </div>

                {/* Status Badge */}
                <div className="mt-4 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
                  <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
                  <span className="text-sm font-medium text-amber-800">
                    {hasConfirmed ? (orderSaveFailed ? 'Payment recorded' : 'Payment Confirmed') : 'Awaiting Bank Transfer'}
                  </span>
                </div>

                {/* Price Lock Countdown */}
                {!hasConfirmed && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-amber-700">
                    <Clock className="w-4 h-4 flex-shrink-0" />
                    <span>Price locked for <span className="font-mono font-semibold">{formatTime(timeLeft)}</span></span>
                  </div>
                )}
              </div>

              {/* Need Help Card */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Need Help?</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    admin@titanforgemetals.co.uk
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    Mon–Fri: 9am–3pm
                  </p>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3">
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">FCA Compliant</span>
                </div>
                <div className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3">
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Support Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
