'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle,
  Package,
  Mail,
  Phone,
  FileText,
  DollarSign,
  AlertCircle,
  Loader2,
  ArrowRight,
  Building,
  CreditCard,
  Shield,
  User,
  Hash,
  Banknote,
  MapPin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

interface SellItem {
  metalType: string;
  form: string;
  condition: string;
  weight: number;
  purity: string;
  estimatedValue: number;
}

interface SellRequestData {
  items: SellItem[];
  totalValue: number;
}

interface UserProfile {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export default function SellRequestPage() {
  const router = useRouter();
  const [requestData, setRequestData] = useState<SellRequestData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({
    // Contact info will be populated from user profile if logged in
    paymentMethod: 'bank_transfer',
    notes: '',
    // Bank transfer fields
    accountHolderName: '',
    accountNumber: '',
    sortCode: '',
    bankName: '',
    paymentReference: ''
  });

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = () => {
      const isAuthenticated = apiClient.isAuthenticated();
      setIsLoggedIn(isAuthenticated);
      
      if (isAuthenticated) {
        // Try to load user profile from localStorage or fetch from API
        const storedProfile = localStorage.getItem('userProfile');
        if (storedProfile) {
          try {
            const profile = JSON.parse(storedProfile);
            setUserProfile(profile);
            // Pre-fill form with user data
            setFormData(prev => ({
              ...prev,
              accountHolderName: profile.fullName || ''
            }));
          } catch (e) {
            console.error('Error parsing user profile:', e);
          }
        }
      }
    };

    checkAuth();

    // Load data from sessionStorage
    const stored = sessionStorage.getItem('sellRequestData');
    if (stored) {
      try {
        setRequestData(JSON.parse(stored));
      } catch (e) {
        toast.error('Invalid request data');
        router.push('/sell');
      }
    } else {
      toast.error('No items to submit');
      router.push('/sell');
    }
  }, [router]);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();

    if (!requestData) {
      toast.error('No items to submit');
      return;
    }

    // Validate required fields based on payment method
    if (formData.paymentMethod === 'bank_transfer') {
      if (!formData.accountHolderName || !formData.accountNumber || !formData.sortCode || !formData.bankName) {
        toast.error('Please fill in all required bank transfer details');
        return;
      }
      
      // Validate sort code format (UK format: XX-XX-XX)
      const sortCodeRegex = /^[0-9]{2}-[0-9]{2}-[0-9]{2}$/;
      if (!sortCodeRegex.test(formData.sortCode)) {
        toast.error('Please enter sort code in format XX-XX-XX (e.g., 12-34-56)');
        return;
      }
      
      // Validate account number (UK: 8 digits)
      const accountNumberRegex = /^[0-9]{8}$/;
      if (!accountNumberRegex.test(formData.accountNumber)) {
        toast.error('Please enter a valid 8-digit account number');
        return;
      }
    }

    // Prepare contact info - use user profile if logged in, otherwise show message
    const contactInfo = isLoggedIn && userProfile ? {
      fullName: userProfile.fullName || '',
      email: userProfile.email || '',
      phone: userProfile.phone || '',
      address: userProfile.address || '',
      city: userProfile.city || '',
      state: userProfile.state || '',
      zipCode: userProfile.zipCode || '',
      country: userProfile.country || 'United Kingdom'
    } : {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United Kingdom'
    };

    // Save step 1 data to session storage with bank details
    const step1Data = {
      requestData,
      contactInfo,
      shippingAddress: {
        address: contactInfo.address,
        city: contactInfo.city,
        state: contactInfo.state,
        zipCode: contactInfo.zipCode,
        country: contactInfo.country
      },
      paymentMethod: formData.paymentMethod,
      notes: formData.notes,
      // Include bank transfer details if selected
      ...(formData.paymentMethod === 'bank_transfer' && {
        bankTransferDetails: {
          accountHolderName: formData.accountHolderName,
          accountNumber: formData.accountNumber,
          sortCode: formData.sortCode,
          bankName: formData.bankName,
          paymentReference: formData.paymentReference
        }
      })
    };

    sessionStorage.setItem('sellRequestStep1', JSON.stringify(step1Data));
    
    // Navigate to shipping method selection
    router.push('/sell/request/shipping');
  };

  if (!requestData) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* Header with progress indicator */}
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/sell')}
            className="text-white hover:bg-white/10 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Calculator
          </Button>
          <h1 className="text-3xl lg:text-4xl font-bold mb-2">
            Sell Your Precious Metals - Step 1 of 2
          </h1>
          <p className="text-emerald-100">
            {isLoggedIn ? 'Review and complete payment details' : 'Complete your payment details'}
          </p>
          
          {/* Progress bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between max-w-md">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                  <span className="font-bold">1</span>
                </div>
                <span className="text-sm mt-2 text-emerald-200">Payment Details</span>
              </div>
              <div className="flex-1 h-1 bg-emerald-700 mx-4"></div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center">
                  <span className="font-bold text-emerald-300">2</span>
                </div>
                <span className="text-sm mt-2 text-emerald-300">Shipping Method</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Items Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-4">
                <h2 className="text-xl font-bold text-emerald-900 mb-4 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-emerald-600" />
                  Items Summary
                </h2>

                <div className="space-y-3 mb-6">
                  {requestData.items.map((item, index) => (
                    <div key={index} className="border-b border-emerald-200 pb-3 last:border-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-emerald-900">
                          Item {index + 1}
                        </span>
                        <span className="text-sm font-bold text-emerald-900">
                          {formatCurrency(item.estimatedValue)}
                        </span>
                      </div>
                      <div className="text-xs text-emerald-700 space-y-0.5">
                        <div>{item.metalType} {item.form}</div>
                        <div>{item.weight}g • {item.purity} • {item.condition}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-emerald-200">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-emerald-900">Total Value</span>
                    <span className="text-2xl font-bold text-emerald-900">
                      {formatCurrency(requestData.totalValue)}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-600 mt-2">
                    * Final value determined after professional evaluation
                  </p>
                </div>

                {/* User info if logged in */}
                {isLoggedIn && userProfile && (
                  <div className="mt-6 pt-6 border-t border-emerald-200">
                    <h3 className="text-sm font-semibold text-emerald-900 mb-2 flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      Your Information
                    </h3>
                    <div className="text-xs text-emerald-700 space-y-1">
                      <p className="font-medium">{userProfile.fullName}</p>
                      <p>{userProfile.email}</p>
                      {userProfile.phone && <p>{userProfile.phone}</p>}
                      {userProfile.address && (
                        <>
                          <p>{userProfile.address}</p>
                          <p>{userProfile.city}{userProfile.zipCode ? `, ${userProfile.zipCode}` : ''}</p>
                          {userProfile.country && <p>{userProfile.country}</p>}
                        </>
                      )}
                    </div>
                    <p className="text-xs text-emerald-500 mt-2">
                      This information will be used for shipping and contact purposes.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleNextStep} className="space-y-6">
                {/* Payment Options */}
                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
                    Payment Details
                  </h2>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Preferred Payment Method *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div
                          onClick={() => setFormData({ ...formData, paymentMethod: 'bank_transfer' })}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                            formData.paymentMethod === 'bank_transfer'
                              ? 'border-emerald-500 bg-emerald-50 shadow-md'
                              : 'border-gray-200 hover:border-emerald-300 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              formData.paymentMethod === 'bank_transfer'
                                ? 'bg-emerald-100 text-emerald-600'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <Building className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-emerald-900">Bank Transfer</h3>
                              <p className="text-sm text-gray-600">Secure direct bank payment</p>
                            </div>
                            <div className="ml-auto">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                formData.paymentMethod === 'bank_transfer'
                                  ? 'border-emerald-500 bg-emerald-500'
                                  : 'border-gray-300'
                              }`}>
                                {formData.paymentMethod === 'bank_transfer' && (
                                  <div className="w-2 h-2 rounded-full bg-white"></div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* <div
                          onClick={() => setFormData({ ...formData, paymentMethod: 'paypal' })}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                            formData.paymentMethod === 'paypal'
                              ? 'border-emerald-500 bg-emerald-50 shadow-md'
                              : 'border-gray-200 hover:border-emerald-300 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              formData.paymentMethod === 'paypal'
                                ? 'bg-emerald-100 text-emerald-600'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <CreditCard className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-emerald-900">PayPal</h3>
                              <p className="text-sm text-gray-600">Fast online payment</p>
                            </div>
                            <div className="ml-auto">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                formData.paymentMethod === 'paypal'
                                  ? 'border-emerald-500 bg-emerald-500'
                                  : 'border-gray-300'
                              }`}>
                                {formData.paymentMethod === 'paypal' && (
                                  <div className="w-2 h-2 rounded-full bg-white"></div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div> */}

                        {/* <div
                          onClick={() => setFormData({ ...formData, paymentMethod: 'check' })}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                            formData.paymentMethod === 'check'
                              ? 'border-emerald-500 bg-emerald-50 shadow-md'
                              : 'border-gray-200 hover:border-emerald-300 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              formData.paymentMethod === 'check'
                                ? 'bg-emerald-100 text-emerald-600'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <Banknote className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-emerald-900">Cheque by Post</h3>
                              <p className="text-sm text-gray-600">Traditional cheque payment</p>
                            </div>
                            <div className="ml-auto">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                formData.paymentMethod === 'check'
                                  ? 'border-emerald-500 bg-emerald-500'
                                  : 'border-gray-300'
                              }`}>
                                {formData.paymentMethod === 'check' && (
                                  <div className="w-2 h-2 rounded-full bg-white"></div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div> */}

                        <div
                          onClick={() => setFormData({ ...formData, paymentMethod: 'cash' })}
                          className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                            formData.paymentMethod === 'cash'
                              ? 'border-emerald-500 bg-emerald-50 shadow-md'
                              : 'border-gray-200 hover:border-emerald-300 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${
                              formData.paymentMethod === 'cash'
                                ? 'bg-emerald-100 text-emerald-600'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <DollarSign className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-emerald-900">Cash</h3>
                              <p className="text-sm text-gray-600">In-person collection only</p>
                            </div>
                            <div className="ml-auto">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                formData.paymentMethod === 'cash'
                                  ? 'border-emerald-500 bg-emerald-500'
                                  : 'border-gray-300'
                              }`}>
                                {formData.paymentMethod === 'cash' && (
                                  <div className="w-2 h-2 rounded-full bg-white"></div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bank Transfer Details */}
                    {formData.paymentMethod === 'bank_transfer' && (
                      <div className="space-y-4 pt-4 border-t border-emerald-200">
                        <h3 className="font-semibold text-emerald-900 flex items-center gap-2">
                          <Shield className="w-5 h-5 text-emerald-600" />
                          Bank Transfer Details
                          <span className="text-xs font-normal text-emerald-500">
                            (Securely encrypted and stored)
                          </span>
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-emerald-900 mb-2">
                              Account Holder Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.accountHolderName}
                              onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                              className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                              placeholder="John Smith"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-emerald-900 mb-2">
                              Account Number (8 digits) *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.accountNumber}
                              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value.replace(/\D/g, '') })}
                              maxLength={8}
                              className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                              placeholder="12345678"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-emerald-900 mb-2">
                              Sort Code (XX-XX-XX) *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.sortCode}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '');
                                let formatted = value;
                                if (value.length > 2) formatted = value.slice(0, 2) + '-' + value.slice(2);
                                if (value.length > 4) formatted = value.slice(0, 2) + '-' + value.slice(2, 4) + '-' + value.slice(4, 6);
                                setFormData({ ...formData, sortCode: formatted });
                              }}
                              maxLength={8}
                              className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                              placeholder="12-34-56"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-emerald-900 mb-2">
                              Bank Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.bankName}
                              onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                              className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                              placeholder="e.g., Barclays, HSBC, Lloyds"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-emerald-900 mb-2">
                              Payment Reference (Optional)
                            </label>
                            <input
                              type="text"
                              value={formData.paymentReference}
                              onChange={(e) => setFormData({ ...formData, paymentReference: e.target.value })}
                              className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                              placeholder="e.g., Your name or order number"
                              maxLength={50}
                            />
                            <p className="text-xs text-emerald-600 mt-1">
                              This will appear on your bank statement to identify the payment
                            </p>
                          </div>
                        </div>

                        {/* Security Notice */}
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                          <div className="flex items-start gap-3">
                            <Shield className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                            <div className="text-sm text-emerald-800">
                              <strong>Bank-Level Security:</strong> Your bank details are encrypted using industry-standard AES-256 encryption. They are only decrypted for payment processing and never stored in plain text.
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                 {/* Company Address Section */}
<div className="bg-gradient-to-br from-emerald-50 to-amber-50 border-2 border-emerald-300 rounded-xl p-8 shadow-md">
  <div className="space-y-6">
    <div className="text-emerald-900">
      <h3 className="text-2xl font-bold mb-2 text-emerald-900 flex items-center gap-3">
        <MapPin className="w-6 h-6 text-emerald-600" />
        Send Items To Our London Office
      </h3>
      <p className="text-lg font-semibold mb-3 text-amber-700">BRM Metals</p>
      <div className="space-y-2 text-lg">
        <p className="font-bold text-emerald-900">1st floor suite 8A, 34-35 Hatton Garden</p>
        <p className="font-bold text-emerald-900">London EC1N 8DX</p>
        <p className="font-bold text-emerald-900">United Kingdom</p>
      </div>
    </div>
    <div className="text-emerald-800 bg-white/50 p-4 rounded-lg">
      <p className="font-bold text-lg mb-3 text-emerald-900">Important:</p>
      <ul className="space-y-2 list-disc pl-6">
        <li className="font-medium">Use this address for sending your items via insured postal service</li>
        <li className="font-medium">Include your order reference/contact details inside the package</li>
        <li className="font-medium">We recommend using Royal Mail Special Delivery or other tracked services</li>
        <li className="font-medium">Items are securely stored upon arrival until processing</li>
      </ul>
    </div>
  </div>
</div>
                    {/* Notes Section */}
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Additional Notes (Optional)
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="Any special instructions or additional information..."
                      />
                    </div>
                  </div>
                </div>

                {/* Login Notice for non-logged in users */}
                {!isLoggedIn && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <strong>Want to save your details?</strong> Consider{' '}
                      <button
                        type="button"
                        onClick={() => {
                          const returnUrl = encodeURIComponent('/sell/request');
                          router.push(`/login?returnUrl=${returnUrl}`);
                        }}
                        className="text-blue-600 hover:text-blue-700 font-medium underline"
                      >
                        logging in
                      </button>{' '}
                      or{' '}
                      <button
                        type="button"
                        onClick={() => {
                          const returnUrl = encodeURIComponent('/sell/request');
                          router.push(`/register?returnUrl=${returnUrl}`);
                        }}
                        className="text-blue-600 hover:text-blue-700 font-medium underline"
                      >
                        creating an account
                      </button>{' '}
                      to save your payment preferences and track your orders.
                    </div>
                  </div>
                )}

                {/* Important Notice */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-amber-800">
                    <strong>BRM Metals Commitment:</strong> All valuations are estimates. Final payment is determined after professional assay. If you're not satisfied with our offer, we return your items at no cost with full insurance coverage.
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    style={{
                      borderColor: '#d4af37',
                      color: '#1a472a'
                    }}
                    onClick={() => router.push('/sell')}
                    className="flex-1"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Calculator
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    style={{
                      backgroundColor: '#d4af37',
                      color: '#1a472a'
                    }}
                    className="flex-1 hover:bg-amber-500"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Next: Choose Shipping Method
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

// 'use client';

// import React, { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import {
//   ArrowLeft,
//   CheckCircle,
//   Package,
//   Mail,
//   Phone,
//   FileText,
//   DollarSign,
//   AlertCircle,
//   Loader2,
//   ArrowRight
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import MainLayout from '@/components/layout/main-layout';
// import { formatCurrency } from '@/lib/utils';
// import { toast } from 'react-hot-toast';
// import { apiClient } from '@/lib/api';

// interface SellItem {
//   metalType: string;
//   form: string;
//   condition: string;
//   weight: number;
//   purity: string;
//   estimatedValue: number;
// }

// interface SellRequestData {
//   items: SellItem[];
//   totalValue: number;
// }

// export default function SellRequestPage() {
//   const router = useRouter();
//   const [requestData, setRequestData] = useState<SellRequestData | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [formData, setFormData] = useState({
//     fullName: '',
//     email: '',
//     phone: '',
//     address: '',
//     city: '',
//     state: '',
//     zipCode: '',
//     country: 'United Kingdom',
//     paymentMethod: 'bank_transfer',
//     notes: ''
//   });

//   useEffect(() => {
//     // Load data from sessionStorage
//     const stored = sessionStorage.getItem('sellRequestData');
//     if (stored) {
//       try {
//         setRequestData(JSON.parse(stored));
//       } catch (e) {
//         toast.error('Invalid request data');
//         router.push('/sell');
//       }
//     } else {
//       toast.error('No items to submit');
//       router.push('/sell');
//     }
//   }, [router]);

//   const handleNextStep = (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!requestData) {
//       toast.error('No items to submit');
//       return;
//     }

//     // Validate required fields
//     if (!formData.fullName || !formData.email || !formData.phone) {
//       toast.error('Please fill in all required contact information');
//       return;
//     }

//     if (!formData.address || !formData.city || !formData.zipCode || !formData.country) {
//       toast.error('Please fill in all required address fields');
//       return;
//     }

//     // Save step 1 data to session storage
//     const step1Data = {
//       requestData,
//       contactInfo: {
//         fullName: formData.fullName,
//         email: formData.email,
//         phone: formData.phone
//       },
//       shippingAddress: {
//         address: formData.address,
//         city: formData.city,
//         state: formData.state,
//         zipCode: formData.zipCode,
//         country: formData.country
//       },
//       paymentMethod: formData.paymentMethod,
//       notes: formData.notes
//     };

//     sessionStorage.setItem('sellRequestStep1', JSON.stringify(step1Data));
    
//     // Navigate to shipping method selection
//     router.push('/sell/request/shipping');
//   };

//   if (!requestData) {
//     return (
//       <MainLayout>
//         <div className="min-h-screen flex items-center justify-center">
//           <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
//         </div>
//       </MainLayout>
//     );
//   }

//   return (
//     <MainLayout>
//       {/* Header with progress indicator */}
//       <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           <Button
//             variant="ghost"
//             onClick={() => router.push('/sell')}
//             className="text-white hover:bg-white/10 mb-6"
//           >
//             <ArrowLeft className="w-4 h-4 mr-2" />
//             Back to Calculator
//           </Button>
//           <h1 className="text-3xl lg:text-4xl font-bold mb-2">
//             Sell Your Precious Metals - Step 1 of 2
//           </h1>
//           <p className="text-emerald-100">
//             Complete your contact and payment details
//           </p>
          
//           {/* Progress bar */}
//           <div className="mt-6">
//             <div className="flex items-center justify-between max-w-md">
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
//                   <span className="font-bold">1</span>
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-200">Contact Details</span>
//               </div>
//               <div className="flex-1 h-1 bg-emerald-700 mx-4"></div>
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center">
//                   <span className="font-bold text-emerald-300">2</span>
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-300">Shipping Method</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       <section className="py-12 bg-white">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             {/* Left Column - Items Summary */}
//             <div className="lg:col-span-1">
//               <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-4">
//                 <h2 className="text-xl font-bold text-emerald-900 mb-4 flex items-center">
//                   <Package className="w-5 h-5 mr-2 text-emerald-600" />
//                   Items Summary
//                 </h2>

//                 <div className="space-y-3 mb-6">
//                   {requestData.items.map((item, index) => (
//                     <div key={index} className="border-b border-emerald-200 pb-3 last:border-0">
//                       <div className="flex items-center justify-between mb-1">
//                         <span className="text-sm font-medium text-emerald-900">
//                           Item {index + 1}
//                         </span>
//                         <span className="text-sm font-bold text-emerald-900">
//                           {formatCurrency(item.estimatedValue)}
//                         </span>
//                       </div>
//                       <div className="text-xs text-emerald-700 space-y-0.5">
//                         <div>{item.metalType} {item.form}</div>
//                         <div>{item.weight}g • {item.purity} • {item.condition}</div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="pt-4 border-t border-emerald-200">
//                   <div className="flex items-center justify-between">
//                     <span className="text-lg font-semibold text-emerald-900">Total Value</span>
//                     <span className="text-2xl font-bold text-emerald-900">
//                       {formatCurrency(requestData.totalValue)}
//                     </span>
//                   </div>
//                   <p className="text-xs text-emerald-600 mt-2">
//                     * Final value determined after professional evaluation
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column - Form */}
//             <div className="lg:col-span-2">
//               <form onSubmit={handleNextStep} className="space-y-6">
//                 {/* Contact Information */}
//                 <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <FileText className="w-5 h-5 mr-2 text-emerald-600" />
//                     Your Contact Information
//                   </h2>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Full Name *
//                       </label>
//                       <input
//                         type="text"
//                         required
//                         value={formData.fullName}
//                         onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="John Smith"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Email *
//                       </label>
//                       <input
//                         type="email"
//                         required
//                         value={formData.email}
//                         onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="john@example.com"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Phone Number *
//                       </label>
//                       <input
//                         type="tel"
//                         required
//                         value={formData.phone}
//                         onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="+44 20 7123 4567"
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Address Section */}
//                 <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <Mail className="w-5 h-5 mr-2 text-emerald-600" />
//                     Your Address
//                   </h2>

//                   <div className="space-y-4">
//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Street Address *
//                       </label>
//                       <input
//                         type="text"
//                         required
//                         value={formData.address}
//                         onChange={(e) => setFormData({ ...formData, address: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="123 Main Street"
//                       />
//                     </div>

//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-emerald-900 mb-2">
//                           Town/City *
//                         </label>
//                         <input
//                           type="text"
//                           required
//                           value={formData.city}
//                           onChange={(e) => setFormData({ ...formData, city: e.target.value })}
//                           className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                           placeholder="London"
//                         />
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-emerald-900 mb-2">
//                           Postcode *
//                         </label>
//                         <input
//                           type="text"
//                           required
//                           value={formData.zipCode}
//                           onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
//                           className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                           placeholder="EC1N 8JT"
//                         />
//                       </div>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Country *
//                       </label>
//                       <select
//                         required
//                         value={formData.country}
//                         onChange={(e) => setFormData({ ...formData, country: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                       >
//                         <option value="United Kingdom">United Kingdom</option>
//                         <option value="England">England</option>
//                         <option value="Scotland">Scotland</option>
//                         <option value="Wales">Wales</option>
//                         <option value="Northern Ireland">Northern Ireland</option>
//                         <option value="Other">Other</option>
//                       </select>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Payment Options */}
//                 <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
//                     Payment Details
//                   </h2>

//                   <div className="space-y-4">
//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Preferred Payment Method *
//                       </label>
//                       <select
//                         required
//                         value={formData.paymentMethod}
//                         onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                       >
//                         <option value="bank_transfer">Bank Transfer</option>
//                         <option value="paypal">PayPal</option>
//                         <option value="check">Cheque by Post</option>
//                         <option value="cash">Cash (In-person only)</option>
//                       </select>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Additional Notes (Optional)
//                       </label>
//                       <textarea
//                         value={formData.notes}
//                         onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
//                         rows={3}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="Any special instructions or additional information..."
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Important Notice */}
//                 <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
//                   <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
//                   <div className="text-sm text-amber-800">
//                     <strong>BRM Metals Commitment:</strong> All valuations are estimates. Final payment is determined after professional assay. If you're not satisfied with our offer, we return your items at no cost with full insurance coverage.
//                   </div>
//                 </div>

//                 {/* Navigation Buttons */}
//                 <div className="flex flex-col sm:flex-row gap-4">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     style={{
//                       borderColor: '#d4af37',
//                       color: '#1a472a'
//                     }}
//                     onClick={() => router.push('/sell')}
//                     className="flex-1"
//                   >
//                     <ArrowLeft className="w-4 h-4 mr-2" />
//                     Back to Calculator
//                   </Button>
//                   <Button
//                     type="submit"
//                     disabled={loading}
//                     style={{
//                       backgroundColor: '#d4af37',
//                       color: '#1a472a'
//                     }}
//                     className="flex-1 hover:bg-amber-500"
//                   >
//                     {loading ? (
//                       <>
//                         <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                         Processing...
//                       </>
//                     ) : (
//                       <>
//                         Next: Choose Shipping Method
//                         <ArrowRight className="w-4 h-4 ml-2" />
//                       </>
//                     )}
//                   </Button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </section>
//     </MainLayout>
//   );
// }