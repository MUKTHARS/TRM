'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Shield, Truck, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cart';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
    // Only authenticated users can access
    require('@/lib/useAuthGuard').useAuthGuard();
  const { items, summary, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1); // 1: Details, 2: Payment, 3: Confirmation
  const router = useRouter();

  const totalPrice = summary?.estimatedTotal || 0;
  const totalItems = summary?.itemCount || 0;
  const shippingCost = totalPrice > 1000 ? 0 : 25;
  const tax = totalPrice * 0.08; // 8% tax
  const finalTotal = totalPrice + shippingCost + tax;

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    
    // Simulate order processing
    setTimeout(() => {
      setIsProcessing(false);
      setStep(3);
      clearCart();
      toast.success('Order placed successfully!');
    }, 2000);
  };

  if (items.length === 0 && step !== 3) {
    return (
      <ErrorBoundary>
        <MainLayout>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-slate-800 mb-4">Your cart is empty</h1>
              <p className="text-gray-600 mb-8">Add some items to your cart before checking out.</p>
              <Button variant="gold" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </MainLayout>
      </ErrorBoundary>
    );
  }

  const OrderSummary = () => (
    <div className="bg-gray-50 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Order Summary</h3>
      
      <div className="space-y-4 mb-6">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-lg">
                  {item.product.metalType === 'GOLD' ? '🥇' : 
                   item.product.metalType === 'SILVER' ? '🥈' : 
                   item.product.metalType === 'PLATINUM' ? '🏅' : '⚪'}
                </span>
              </div>
              <div>
                <h4 className="font-medium text-slate-800 text-sm">{item.product.name}</h4>
                <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
              </div>
            </div>
            <span className="font-medium">{formatCurrency(item.product.price * item.quantity)}</span>
          </div>
        ))}
      </div>
      
      <div className="space-y-2 border-t pt-4">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal</span>
          <span>{formatCurrency(totalPrice)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Shipping</span>
          <span>{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Tax</span>
          <span>{formatCurrency(tax)}</span>
        </div>
        <div className="flex justify-between text-lg font-semibold border-t pt-2">
          <span>Total</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
      </div>
    </div>
  );

  if (step === 3) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Order Confirmed!</h1>
            <p className="text-gray-600 mb-8">
              Thank you for your purchase. Your order has been received and is being processed.
            </p>
            
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Order Details</h2>
              <div className="text-left space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order Number:</span>
                  <span className="font-medium">#PM{Date.now().toString().slice(-6)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Amount:</span>
                  <span className="font-medium">{formatCurrency(finalTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Items:</span>
                  <span className="font-medium">{totalItems}</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" asChild>
                <Link href="/account/orders">View Orders</Link>
              </Button>
              <Button variant="outline" asChild>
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
          <Button variant="ghost" size="sm" asChild>
            <Link href="/cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Link>
          </Button>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${step >= 1 ? 'text-gold-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 1 ? 'bg-gold-600 text-white' : 'bg-gray-200'
              }`}>
                1
              </div>
              <span className="ml-2 font-medium">Shipping</span>
            </div>
            <div className={`w-16 h-0.5 ${step >= 2 ? 'bg-gold-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center ${step >= 2 ? 'text-gold-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 2 ? 'bg-gold-600 text-white' : 'bg-gray-200'
              }`}>
                2
              </div>
              <span className="ml-2 font-medium">Payment</span>
            </div>
            <div className={`w-16 h-0.5 ${step >= 3 ? 'bg-gold-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center ${step >= 3 ? 'text-gold-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step >= 3 ? 'bg-gold-600 text-white' : 'bg-gray-200'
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
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-semibold text-slate-800 mb-6">Shipping Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="form-label">First Name</label>
                    <input type="text" className="form-input" placeholder="Enter first name" />
                  </div>
                  <div>
                    <label className="form-label">Last Name</label>
                    <input type="text" className="form-input" placeholder="Enter last name" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="form-label">Email Address</label>
                    <input type="email" className="form-input" placeholder="Enter email address" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="form-label">Address</label>
                    <input type="text" className="form-input" placeholder="Enter street address" />
                  </div>
                  <div>
                    <label className="form-label">City</label>
                    <input type="text" className="form-input" placeholder="Enter city" />
                  </div>
                  <div>
                    <label className="form-label">State</label>
                    <input type="text" className="form-input" placeholder="Enter state" />
                  </div>
                  <div>
                    <label className="form-label">ZIP Code</label>
                    <input type="text" className="form-input" placeholder="Enter ZIP code" />
                  </div>
                  <div>
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-input" placeholder="Enter phone number" />
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <Button variant="gold" onClick={() => setStep(2)}>
                    Continue to Payment
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-semibold text-slate-800 mb-6">Payment Information</h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="form-label">Card Number</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        className="form-input pl-10" 
                        placeholder="1234 5678 9012 3456" 
                      />
                      <CreditCard className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Expiry Date</label>
                      <input type="text" className="form-input" placeholder="MM/YY" />
                    </div>
                    <div>
                      <label className="form-label">CVV</label>
                      <input type="text" className="form-input" placeholder="123" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="form-label">Cardholder Name</label>
                    <input type="text" className="form-input" placeholder="Enter cardholder name" />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Back to Shipping
                  </Button>
                  <Button 
                    variant="gold" 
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
            <div className="mt-6 bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Secure Checkout</h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Shield className="w-4 h-4 mr-2 text-green-500" />
                  SSL Encrypted Transaction
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Truck className="w-4 h-4 mr-2 text-blue-500" />
                  Insured Shipping Available
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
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