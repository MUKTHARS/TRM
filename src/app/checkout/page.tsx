
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Shield, Truck, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cart';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { AddressType, PaymentMethod, PaymentGateway } from '@/types';

export default function CheckoutPage() {
  // Only authenticated users can access
  require('@/lib/useAuthGuard').useAuthGuard();
  const { items, summary, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1); // 1: Details, 2: Payment, 3: Confirmation
  const [orderId, setOrderId] = useState<string | null>(null);
  const [finalOrder, setFinalOrder] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    addressLine1: '',
    city: '',
    state: '',
    postalCode: '',
    phoneNumber: '',
  });

  // Payment Form State
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolder: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPaymentData({ ...paymentData, [e.target.name]: e.target.value });
  };

  const totalPrice = summary?.estimatedTotal || 0;
  const totalItems = summary?.itemCount || 0;
  const shippingCost = totalPrice > 1000 ? 0 : 19.68; // Logic matches backend service
  const tax = totalPrice * 0.08;
  const finalTotal = totalPrice + shippingCost + tax;

  // Step 1: Create Addresses and Order (Reserves Inventory)
  const handleContinueToPayment = async () => {
    setIsProcessing(true);
    try {
      // 1. Create Shipping Address
      const addressResponse = await apiClient.post('/addresses', {
        type: AddressType.SHIPPING,
        firstName: formData.firstName,
        lastName: formData.lastName,
        addressLine1: formData.addressLine1,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
        country: 'US', // Defaulting for now
        phoneNumber: formData.phoneNumber,
        isDefault: true
      });

      const addressId = addressResponse.data.id;

      // 2. Create Order (which reserves inventory)
      const orderData = {
        shippingAddressId: addressId,
        billingAddressId: addressId, // Using same for now
        orderItems: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.product.price
        })),
        notes: 'Checkout from Web'
      };

      const orderResponse = await apiClient.post('/orders', orderData);
      setOrderId(orderResponse.data.id);

      setStep(2);
      toast.success('Shipping details saved & inventory reserved.');
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Failed to proceed to payment. Inventory might be insufficient.');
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
      // Mock payment processing via Backend
      const paymentPayload = {
        orderId: orderId,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        paymentGateway: PaymentGateway.STRIPE, // Or mocked
        amount: finalTotal,
        currency: 'USD'
      };

      const paymentResponse = await apiClient.post('/payment/process', paymentPayload);

      if (paymentResponse.data.success) {
        setFinalOrder(paymentResponse.data); // Actually store order details if response has them, or fetch order
        setStep(3);
        clearCart();
        toast.success('Order placed successfully!');
      } else {
        toast.error('Payment failed: ' + paymentResponse.data.status);
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.message || 'Payment processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0 && step !== 3) {
    return (
      <ErrorBoundary>
        <MainLayout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-emerald-900 mb-4">Your cart is empty</h1>
              <p className="text-emerald-700 mb-8">Add some items to your cart before checking out.</p>
              <Button variant="gold" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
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
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center">
                <span className="text-lg">
                  {item.product.metalType === 'GOLD' ? '🥇' :
                    item.product.metalType === 'SILVER' ? '🥈' :
                      item.product.metalType === 'PLATINUM' ? '🏅' : '⚪'}
                </span>
              </div>
              <div>
                <h4 className="font-medium text-emerald-900 text-sm">{item.product.name}</h4>
                <p className="text-sm text-emerald-600">Qty: {item.quantity}</p>
              </div>
            </div>
            <span className="font-medium text-emerald-900">{formatCurrency(item.product.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="space-y-2 border-t border-emerald-200 pt-4">
        <div className="flex justify-between">
          <span className="text-emerald-700">Subtotal</span>
          <span className="text-emerald-900">{formatCurrency(totalPrice)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-emerald-700">Shipping</span>
          <span className="text-emerald-900">{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-emerald-700">Tax</span>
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
            <h1 className="text-3xl font-bold text-emerald-900 mb-2">Order Confirmed!</h1>
            <p className="text-emerald-700 mb-8">
              Thank you for your purchase. Your order has been received and is being processed.
            </p>

            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 mb-8">
              <h2 className="text-lg font-semibold text-emerald-900 mb-4">Order Details</h2>
              <div className="text-left space-y-2">
                <div className="flex justify-between">
                  <span className="text-emerald-700">Order Number:</span>
                  <span className="font-medium text-emerald-900">#{orderId ? orderId.slice(0, 8).toUpperCase() : 'PENDING'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-700">Total Amount:</span>
                  <span className="font-medium text-emerald-900">{formatCurrency(finalTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-700">Items:</span>
                  <span className="font-medium text-emerald-900">{totalItems}</span>
                </div>
              </div>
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
              <span className="ml-2 font-medium">Shipping</span>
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
                <h2 className="text-xl font-semibold text-emerald-900 mb-6">Shipping Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label text-emerald-800">First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <label className="form-label text-emerald-800">Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter last name"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="form-label text-emerald-800">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter email address"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="form-label text-emerald-800">Address Line 1</label>
                    <input
                      type="text"
                      name="addressLine1"
                      value={formData.addressLine1}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter street address"
                    />
                  </div>
                  <div>
                    <label className="form-label text-emerald-800">City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter city"
                    />
                  </div>
                  <div>
                    <label className="form-label text-emerald-800">State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter state"
                    />
                  </div>
                  <div>
                    <label className="form-label text-emerald-800">ZIP Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter ZIP code"
                    />
                  </div>
                  <div>
                    <label className="form-label text-emerald-800">Phone Number</label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <Button
                    variant="gold"
                    className="bg-amber-500 hover:bg-amber-600 text-white"
                    onClick={handleContinueToPayment}
                    loading={isProcessing}
                    disabled={!formData.addressLine1 || !formData.city || !formData.firstName || !formData.lastName}
                  >
                    Continue to Payment
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
                <h2 className="text-xl font-semibold text-emerald-900 mb-6">Payment Information</h2>

                <div className="space-y-6">
                  <div>
                    <label className="form-label text-emerald-800">Card Number</label>
                    <div className="relative">
                      <input
                        type="text"
                        name="cardNumber"
                        value={paymentData.cardNumber}
                        onChange={handlePaymentChange}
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
                        onChange={handlePaymentChange}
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
                        onChange={handlePaymentChange}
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
                      onChange={handlePaymentChange}
                      className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                      placeholder="Enter cardholder name"
                    />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  {/* Warning: Moving back to step 1 creates a new order if not handled carefully, ideally backend handles draft orders. For now, we assume linear flow. */}
                  <Button
                    variant="outline"
                    className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900"
                    onClick={() => setStep(1)}
                  >
                    Back to Shipping
                  </Button>
                  <Button
                    variant="gold"
                    className="bg-amber-500 hover:bg-amber-600 text-white"
                    onClick={handlePlaceOrder}
                    loading={isProcessing}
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
              <h3 className="text-lg font-semibold text-emerald-900 mb-4">Secure Checkout</h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-emerald-700">
                  <Shield className="w-4 h-4 mr-2 text-amber-500" />
                  SSL Encrypted Transaction
                </div>
                <div className="flex items-center text-sm text-emerald-700">
                  <Truck className="w-4 h-4 mr-2 text-amber-500" />
                  Insured Shipping Available
                </div>
                <div className="flex items-center text-sm text-emerald-700">
                  <CheckCircle className="w-4 h-4 mr-2 text-amber-500" />
                  30-Day Return Policy
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}