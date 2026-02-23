'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, ShoppingBag, Home, Package, Mail, Phone, FileText, Download, Share2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

export default function ThankYouPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const transactionRef = searchParams.get('transactionRef');
  const isFallback = searchParams.get('fallback') === 'true';
  
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloadUrl, setDownloadUrl] = useState('');

  useEffect(() => {
    if (!orderId) {
      toast.error('No order found');
      router.push('/');
      return;
    }

    const fetchOrderDetails = async () => {
      try {
        // Check if this is a fallback order (stored in localStorage)
        if (isFallback || orderId.startsWith('temp-')) {
          console.log('Loading fallback order details from localStorage');
          
          // Try to get payment confirmation from localStorage first
          const paymentConfirmation = localStorage.getItem('paymentConfirmation');
          let fallbackOrder = null;
          
          if (paymentConfirmation) {
            try {
              fallbackOrder = JSON.parse(paymentConfirmation);
              console.log('Found payment confirmation:', fallbackOrder);
            } catch (e) {
              console.error('Failed to parse payment confirmation:', e);
            }
          }
          
          // If no payment confirmation, try to get from stored delivery details and items
          const storedDeliveryDetails = localStorage.getItem('checkoutDeliveryDetails');
          const storedOrderItems = localStorage.getItem('orderItems');
          const storedTotalAmount = localStorage.getItem('orderTotalAmount');
          
          let deliveryDetails = null;
          let orderItems = [];
          let totalAmount = 0;
          
          if (storedDeliveryDetails) {
            try {
              deliveryDetails = JSON.parse(storedDeliveryDetails);
            } catch (e) {
              console.error('Failed to parse delivery details:', e);
            }
          }
          
          if (storedOrderItems) {
            try {
              orderItems = JSON.parse(storedOrderItems);
            } catch (e) {
              console.error('Failed to parse order items:', e);
            }
          }
          
          if (storedTotalAmount) {
            totalAmount = parseFloat(storedTotalAmount);
          }
          
          // Build order details from fallback data
          const fallbackOrderDetails = {
            id: orderId,
            orderNumber: `BRM-${orderId.slice(0, 8).toUpperCase()}`,
            date: new Date().toISOString(),
            totalAmount: fallbackOrder?.amount ? parseFloat(fallbackOrder.amount) : totalAmount,
            status: fallbackOrder?.status || 'PENDING_VERIFICATION',
            items: orderItems.map((item: any) => ({
              name: item.name || 'Product',
              quantity: item.quantity || 1,
              price: item.price || item.total || 0,
            })),
            deliveryMethod: deliveryDetails?.deliveryMethod === 'store-pickup' ? 'STORE_PICKUP' : 'DELIVERY',
            deliveryAddress: deliveryDetails?.deliveryMethod === 'store-pickup'
              ? `Store Pickup at ${deliveryDetails.selectedStore === 'hatton-garden' ? 'BRM Metals - Hatton Garden, 88 Hatton Garden, London EC1N 8PN' : 'BRM Metals'}`
              : `Delivery to ${deliveryDetails?.userPostcode || 'your address'}`,
            paymentMethod: 'BANK_TRANSFER',
            transactionReference: fallbackOrder?.transactionRef || transactionRef || 'Pending',
          };
          
          setOrderDetails(fallbackOrderDetails);
          setDownloadUrl('');
          setLoading(false);
          
          // Clean up localStorage after loading
          // Don't clear immediately to allow page refresh, but set a flag
          sessionStorage.setItem('thankYouPageLoaded', 'true');
          
          return;
        }
        
        // For non-fallback orders, try API
        try {
          const res = await apiClient.get(`/orders/${orderId}`);
          const order = res.data;
          
          if (!order) {
            toast.error('Order not found');
            setLoading(false);
            return;
          }
          
          setOrderDetails({
            id: order.id,
            orderNumber: order.orderNumber || `BRM-${orderId.slice(0, 8).toUpperCase()}`,
            date: order.createdAt,
            totalAmount: Number(order.totalAmount ?? 0),
            status: order.status,
            items: (order.orderItems || []).map((item: any) => ({
              name: item.product?.name || 'Product',
              quantity: item.quantity,
              price: Number(item.unitPrice ?? 0),
            })),
            deliveryMethod: order.deliveryMethod || 'STORE_PICKUP',
            deliveryAddress: order.shippingAddress
              ? [order.shippingAddress.addressLine1, order.shippingAddress.city, order.shippingAddress.postalCode].filter(Boolean).join(', ')
              : '—',
            paymentMethod: order.paymentMethod || 'BANK_TRANSFER',
            transactionReference: transactionRef || 'Pending',
          });
          
          setDownloadUrl(`${typeof window !== 'undefined' ? window.location.origin : ''}/api/orders/${orderId}/receipt`);
        } catch (apiError: any) {
          console.error('API error fetching order:', apiError);
          
          // If API fails, try localStorage as fallback
          if (apiError.response?.status === 404) {
            console.log('Order not found in API, trying localStorage fallback');
            
            const storedDeliveryDetails = localStorage.getItem('checkoutDeliveryDetails');
            const storedOrderItems = localStorage.getItem('orderItems');
            const storedTotalAmount = localStorage.getItem('orderTotalAmount');
            
            let deliveryDetails = null;
            let orderItems = [];
            let totalAmount = 0;
            
            if (storedDeliveryDetails) {
              try {
                deliveryDetails = JSON.parse(storedDeliveryDetails);
              } catch (e) {}
            }
            
            if (storedOrderItems) {
              try {
                orderItems = JSON.parse(storedOrderItems);
              } catch (e) {}
            }
            
            if (storedTotalAmount) {
              totalAmount = parseFloat(storedTotalAmount);
            }
            
            setOrderDetails({
              id: orderId,
              orderNumber: `BRM-${orderId.slice(0, 8).toUpperCase()}`,
              date: new Date().toISOString(),
              totalAmount: totalAmount,
              status: 'PENDING_VERIFICATION',
              items: orderItems,
              deliveryMethod: deliveryDetails?.deliveryMethod === 'store-pickup' ? 'STORE_PICKUP' : 'DELIVERY',
              deliveryAddress: deliveryDetails?.deliveryMethod === 'store-pickup'
                ? `Store Pickup at ${deliveryDetails.selectedStore === 'hatton-garden' ? 'BRM Metals - Hatton Garden' : 'BRM Metals'}`
                : `Delivery to ${deliveryDetails?.userPostcode || 'your address'}`,
              paymentMethod: 'BANK_TRANSFER',
              transactionReference: transactionRef || 'Pending',
            });
          } else {
            toast.error('Failed to load order details');
          }
        }
      } catch (error: any) {
        console.error('Error in fetchOrderDetails:', error);
        toast.error('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
    
    // Clean up localStorage after a delay to ensure data is loaded
    const cleanupTimer = setTimeout(() => {
      const hasLoaded = sessionStorage.getItem('thankYouPageLoaded');
      if (hasLoaded) {
        // Only clear if this is a fallback order and we've already loaded the page
        if (isFallback || orderId?.startsWith('temp-')) {
          // Don't clear immediately to allow refresh, but clear after 5 minutes
          // or when user navigates away
        }
      }
    }, 5000);
    
    return () => {
      clearTimeout(cleanupTimer);
    };
  }, [orderId, transactionRef, isFallback, router]);

  const handleDownloadReceipt = () => {
    // Create a simple receipt from order details
    if (orderDetails) {
      const receiptContent = `
BRM METALS - ORDER RECEIPT
==========================
Order Number: ${orderDetails.orderNumber}
Date: ${new Date(orderDetails.date).toLocaleDateString('en-GB')}
Status: ${orderDetails.status}

ITEMS:
${orderDetails.items?.map((item: any) => 
  `${item.name} x${item.quantity} - ${formatCurrency(item.price)}`
).join('\n')}

Total: ${formatCurrency(orderDetails.totalAmount)}

Payment Method: ${orderDetails.paymentMethod}
Transaction Ref: ${orderDetails.transactionReference}

Delivery: ${orderDetails.deliveryAddress}

Thank you for choosing BRM Metals!
      `;
      
      const blob = new Blob([receiptContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BRM-Receipt-${orderDetails.orderNumber}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Receipt downloaded successfully');
    } else {
      toast.error('No order data available');
    }
  };

  const handleShareOrder = async () => {
    if (navigator.share && orderDetails) {
      try {
        await navigator.share({
          title: `BRM Metals Order: ${orderDetails.orderNumber}`,
          text: `I just placed an order with BRM Metals! Order: ${orderDetails.orderNumber} for ${formatCurrency(orderDetails.totalAmount)}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Sharing cancelled or failed:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(
        `BRM Metals Order: ${orderDetails?.orderNumber}\n` +
        `Total: ${formatCurrency(orderDetails?.totalAmount || 0)}\n` +
        `View at: ${window.location.href}`
      );
      toast.success('Order details copied to clipboard');
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-emerald-700">Loading your order details...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!orderDetails) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center max-w-md mx-auto px-4">
            <Package className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-emerald-900 mb-2">Order Not Found</h1>
            <p className="text-emerald-700 mb-6">
              We couldn't find your order details. Please check your email for confirmation or contact support.
            </p>
            <Button
              className="bg-amber-500 hover:bg-amber-600 text-white"
              asChild
            >
              <Link href="/">Return to Home</Link>
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  const isFallbackOrder = isFallback || (orderId?.startsWith('temp-') ?? false);

  return (
    <MainLayout>
      {/* Show notice when payment was recorded but order was not saved to account */}
      {isFallbackOrder && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center">
          <p className="text-amber-800 text-sm font-medium">
            Your payment has been recorded. If this order does not appear in your account within a few minutes, please contact support with your transaction reference: <span className="font-semibold">{orderDetails?.transactionReference ?? transactionRef ?? '—'}</span>
          </p>
        </div>
      )}

      {/* Celebration / Payment-received Section */}
      <section className={`text-white py-16 ${isFallbackOrder ? 'bg-gradient-to-br from-amber-800 via-amber-700 to-amber-900' : 'bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-block p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 mb-8">
            <CheckCircle className="w-16 h-16 text-amber-300 mx-auto" />
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            {isFallbackOrder ? 'Payment received' : 'Thank You for Your Order!'}
          </h1>
          
          <p className="text-xl lg:text-2xl text-white/90 max-w-3xl mx-auto mb-8 leading-relaxed">
            {isFallbackOrder
              ? 'Your payment has been recorded. If this order does not appear in your account shortly, please contact support with your transaction reference below.'
              : "Your precious metals purchase is confirmed. We're preparing your order with care."}
          </p>
          
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20">
            <Package className="w-5 h-5 text-amber-300" />
            <span className="font-semibold">Order #{orderDetails.orderNumber}</span>
          </div>
        </div>
      </section>

      {/* Order Details Section */}
      <section className="py-16 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Summary */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8 mb-8">
                <h2 className="text-2xl font-bold text-emerald-900 mb-6">Order Summary</h2>
                
                <div className="space-y-6">
                  {/* Order Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-emerald-50 rounded-xl p-5">
                      <h3 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-emerald-600" />
                        Order Details
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-emerald-700">Order Number:</span>
                          <span className="font-bold text-emerald-900">{orderDetails.orderNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-emerald-700">Date:</span>
                          <span className="text-emerald-900">
                            {new Date(orderDetails.date).toLocaleDateString('en-GB', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-emerald-700">Status:</span>
                          <span className="font-semibold text-amber-600">
                            {orderDetails.status?.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-emerald-50 rounded-xl p-5">
                      <h3 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                        <Package className="w-5 h-5 text-emerald-600" />
                        Payment & Delivery
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-emerald-700">Payment Method:</span>
                          <span className="text-emerald-900">{orderDetails.paymentMethod?.replace(/_/g, ' ')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-emerald-700">Transaction Ref:</span>
                          <span className="font-medium text-emerald-900">{orderDetails.transactionReference}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-emerald-700">Delivery:</span>
                          <span className="text-emerald-900">{orderDetails.deliveryMethod?.replace(/_/g, ' ')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="border-t border-emerald-200 pt-6">
                    <h3 className="font-semibold text-emerald-900 mb-4">Items Ordered</h3>
                    <div className="space-y-4">
                      {orderDetails.items?.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-emerald-50 rounded-xl">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg flex items-center justify-center">
                              <span className="text-white font-bold text-lg">
                                {item.name?.includes('Gold') ? '🥇' : 
                                 item.name?.includes('Silver') ? '🥈' : 
                                 item.name?.includes('Platinum') ? '🏅' : '⚪'}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-medium text-emerald-900">{item.name}</h4>
                              <p className="text-sm text-emerald-600">Quantity: {item.quantity}</p>
                            </div>
                          </div>
                          <span className="font-bold text-emerald-900">
                            {formatCurrency(item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total Amount */}
                  <div className="bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-xl p-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-emerald-900 text-lg">Total Amount</h3>
                        <p className="text-emerald-600">Including VAT</p>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-emerald-900">
                          {formatCurrency(orderDetails.totalAmount || 0)}
                        </div>
                        <p className="text-sm text-emerald-600">Payment received via bank transfer</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8">
                <h2 className="text-2xl font-bold text-emerald-900 mb-6">Delivery Information</h2>
                <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-amber-100 rounded-lg">
                      <Package className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-emerald-900 mb-2">Collection/Delivery Details</h3>
                      <p className="text-emerald-900 mb-3">{orderDetails.deliveryAddress}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div className="bg-white rounded-lg p-4 border border-emerald-100">
                          <h4 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Processing Time
                          </h4>
                          <p className="text-sm text-emerald-700">
                            Orders are typically processed within 1-2 business days after payment verification.
                          </p>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-emerald-100">
                          <h4 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            Updates
                          </h4>
                          <p className="text-sm text-emerald-700">
                            You'll receive email updates at every stage of your order.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Actions & Help */}
            <div className="lg:col-span-1">
              <div className="sticky top-6 space-y-6">
                {/* Actions Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8">
                  <h3 className="text-xl font-bold text-emerald-900 mb-6">Order Actions</h3>
                  
                  <div className="space-y-4">
                    <Button
                      onClick={handleDownloadReceipt}
                      className="w-full justify-start bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200"
                      variant="outline"
                      size="lg"
                    >
                      <Download className="w-5 h-5 mr-3" />
                      Download Receipt
                    </Button>
                    
                    <Button
                      onClick={handleShareOrder}
                      className="w-full justify-start bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200"
                      variant="outline"
                      size="lg"
                    >
                      <Share2 className="w-5 h-5 mr-3" />
                      Share Order
                    </Button>
                    
                    <Button
                      className="w-full justify-start bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200"
                      variant="outline"
                      size="lg"
                      asChild
                    >
                      <Link href="/account/orders">
                        <FileText className="w-5 h-5 mr-3" />
                        View All Orders
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Help Card */}
                <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 text-white rounded-2xl p-8">
                  <h3 className="text-xl font-bold mb-6">Need Help?</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Email Support</p>
                        <p className="text-emerald-200 text-sm">orders@brmmetals.com</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Phone Support</p>
                        <p className="text-emerald-200 text-sm">020 7405 1234</p>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-emerald-700">
                      <p className="text-emerald-200 text-sm">
                        Our team is available Monday-Friday, 9am-5pm to assist you with your order.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Next Steps Card */}
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-2xl p-8">
                  <h3 className="text-xl font-bold text-emerald-900 mb-4">What Happens Next?</h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-xs">1</span>
                      </div>
                      <p className="text-emerald-900 text-sm">Payment verification (1-2 business days)</p>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-xs">2</span>
                      </div>
                      <p className="text-emerald-900 text-sm">Order preparation and quality check</p>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-xs">3</span>
                      </div>
                      <p className="text-emerald-900 text-sm">Ready for collection/delivery confirmation</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-12 text-center">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-8 py-6 rounded-xl text-lg font-semibold shadow-lg"
                size="lg"
                asChild
              >
                <Link href="/products">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Continue Shopping
                </Link>
              </Button>
              
              <Button
                className="bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 px-8 py-6 rounded-xl text-lg font-semibold"
                variant="outline"
                size="lg"
                asChild
              >
                <Link href="/">
                  <Home className="w-5 h-5 mr-2" />
                  Back to Home
                </Link>
              </Button>
            </div>
            
            <p className="text-emerald-600 mt-6">
              Thank you for choosing BRM Metals. We value your trust in us.
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}