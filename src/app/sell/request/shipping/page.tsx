'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle,
  Package,
  Truck,
  Building,
  Shield,
  Mail,
  Clock,
  Loader2,
  ArrowRight,
  Home,
  MapPin,
  AlertCircle,
  Phone,
  User,
  Lock,
  CreditCard,
  Banknote,
  DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

const SHIPPING_METHODS = [
  {
    id: 'royal_mail_special',
    name: 'Royal Mail Special Delivery',
    icon: Shield,
    description: 'Most Popular - Tracked & Insured',
    details: 'Guaranteed next day delivery with £2,500 insurance',
    price: '£12.50',
    recommended: true,
    features: [
      'Tracked & Signed For',
      '£2,500 Insurance',
      'Next Day Guarantee',
      'Free Packaging Kit'
    ]
  },
  {
    id: 'secure_postal',
    name: 'Secure Postal Service',
    icon: Mail,
    description: 'Standard tracked postal service',
    details: 'Tracked delivery with basic insurance coverage',
    price: '£8.50',
    recommended: false,
    features: [
      'Tracked Delivery',
      '£500 Insurance',
      '3-5 Business Days',
      'Email Updates'
    ]
  },
  {
    id: 'in_person',
    name: 'Visit Our Office',
    icon: Building,
    description: 'Bring items to our secure office',
    details: 'Professional valuation while you wait',
    price: 'Free',
    recommended: false,
    features: [
      'Immediate Valuation',
      'Cash Payment Available',
      'Professional Advice',
      'No Shipping Required'
    ]
  },
  {
    id: 'secure_collection',
    name: 'Secure Collection',
    icon: Truck,
    description: 'We collect from your location',
    details: 'Fully insured collection service',
    price: '£25.00',
    recommended: false,
    features: [
      'Door-to-Door Service',
      'Fully Insured',
      'Same Day Available',
      'Professional Handling'
    ]
  }
];

export default function ShippingMethodPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step1Data, setStep1Data] = useState<any>(null);
  const [selectedMethod, setSelectedMethod] = useState('royal_mail_special');
  const [collectionDetails, setCollectionDetails] = useState({
    sameAsContact: true,
    address: '',
    city: '',
    zipCode: '',
    preferredTime: 'anytime'
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    console.log('🔍 Session storage check:');
    console.log('sellRequestStep1:', sessionStorage.getItem('sellRequestStep1'));
    console.log('sellRequestData:', sessionStorage.getItem('sellRequestData'));
    
    const pending = sessionStorage.getItem('pendingSellRequest');
    console.log('pendingSellRequest:', pending);

    // Check authentication
    const isAuthenticated = apiClient.isAuthenticated();
    console.log('Is authenticated:', isAuthenticated);
    setIsLoggedIn(isAuthenticated);
    
    if (isAuthenticated) {
      // Try to load user profile
      const storedProfile = localStorage.getItem('userProfile');
      if (storedProfile) {
        try {
          setUserProfile(JSON.parse(storedProfile));
        } catch (e) {
          console.error('Error parsing user profile:', e);
        }
      }
    }

    // Load step 1 data from sessionStorage
    const stored = sessionStorage.getItem('sellRequestStep1');
    if (!stored) {
      toast.error('Please complete payment details first');
      router.push('/sell/request');
      return;
    }

    try {
      const data = JSON.parse(stored);
      console.log('Loaded step1Data:', data);
      setStep1Data(data);
      
      // Pre-fill collection address if available
      if (data.shippingAddress && data.shippingAddress.address) {
        setCollectionDetails(prev => ({
          ...prev,
          address: data.shippingAddress.address,
          city: data.shippingAddress.city,
          zipCode: data.shippingAddress.zipCode
        }));
      }
    } catch (e) {
      console.error('Error parsing session data:', e);
      toast.error('Invalid session data');
      router.push('/sell/request');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check authentication before submitting
    if (!apiClient.isAuthenticated()) {
      toast.error('Please login to submit your sell request');
      
      // Save all current data to sessionStorage
      const pendingData = {
        step1Data,
        selectedMethod,
        collectionDetails,
        timestamp: new Date().toISOString()
      };
      
      sessionStorage.setItem('pendingSellRequest', JSON.stringify(pendingData));
      
      // Redirect to login with return URL
      const returnUrl = encodeURIComponent('/sell/request/shipping');
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }

    if (!step1Data) {
      toast.error('No data found');
      return;
    }

    // Validate collection address if selected
    const selectedShipping = SHIPPING_METHODS.find(m => m.id === selectedMethod);
    if (selectedShipping?.id === 'secure_collection' && !collectionDetails.sameAsContact) {
      if (!collectionDetails.address || !collectionDetails.city || !collectionDetails.zipCode) {
        toast.error('Please fill in all collection address fields');
        return;
      }
    }

    setLoading(true);
    try {
      // Prepare the complete request data - MATCHING BACKEND EXPECTATIONS
      const payload: any = {
        // Items array
        items: step1Data.requestData.items.map((item: any) => ({
          metalType: item.metalType,
          form: item.form,
          condition: item.condition,
          weight: item.weight,
          purity: item.purity,
          estimatedValue: item.estimatedValue,
          description: `Sell Item: ${item.metalType} ${item.form} (est. ${item.purity})`
        })),
        // Contact info
        contactInfo: step1Data.contactInfo,
        // Shipping address (null for in_person)
        shippingAddress: selectedShipping?.id === 'in_person' ? null : step1Data.shippingAddress,
        // Shipping method
        shippingMethod: selectedMethod,
        // Other fields
        courierKitRequested: selectedShipping?.id === 'royal_mail_special',
        paymentMethod: step1Data.paymentMethod,
        notes: step1Data.notes || '',
        // Bank transfer details if they exist
        ...(step1Data.bankTransferDetails && {
          accountHolderName: step1Data.bankTransferDetails.accountHolderName,
          accountNumber: step1Data.bankTransferDetails.accountNumber,
          sortCode: step1Data.bankTransferDetails.sortCode,
          bankName: step1Data.bankTransferDetails.bankName,
          paymentReference: step1Data.bankTransferDetails.paymentReference || '',
          paymentDetailsEncrypted: true
        }),
        // Collection details if applicable
        ...(selectedShipping?.id === 'secure_collection' && !collectionDetails.sameAsContact && {
          collectionAddress: {
            address: collectionDetails.address,
            city: collectionDetails.city,
            state: '',
            zipCode: collectionDetails.zipCode,
            country: 'United Kingdom'
          },
          collectionTime: collectionDetails.preferredTime
        })
      };

      // Remove totalEstimatedValue if not needed by backend
      delete payload.totalEstimatedValue;

      console.log('📤 ========== SELL ORDER PAYLOAD ==========');
      console.log('URL:', '/sell-orders');
      console.log('Payload structure:', JSON.stringify(payload, null, 2));
      console.log('Has bankTransferDetails:', !!step1Data.bankTransferDetails);
      console.log('Bank details:', step1Data.bankTransferDetails);
      console.log('Is authenticated:', apiClient.isAuthenticated());
      console.log('Token exists:', !!apiClient.getAccessToken());
      console.log('==========================================');

      const response = await apiClient.post('/sell-orders', payload);

      console.log('✅ Response from server:', response);
      
      toast.success('Sell request submitted successfully!');
      
      // Clean up session storage
      sessionStorage.removeItem('sellRequestData');
      sessionStorage.removeItem('sellRequestStep1');
      sessionStorage.removeItem('pendingSellRequest');

      // Navigate to success page
      setTimeout(() => {
        router.push('/account/sell-orders');
      }, 2000);
    } catch (error: any) {
      console.error('❌ Submit error details:');
      console.error('Error message:', error.message);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error headers:', error.response?.headers);
      console.error('Full error:', error);
      
      // Check if it's an auth error
      if (error.response?.status === 401) {
        toast.error('Your session has expired. Please login again.');
        
        // Save data for restoration after login
        const pendingData = {
          step1Data,
          selectedMethod,
          collectionDetails,
          timestamp: new Date().toISOString()
        };
        
        sessionStorage.setItem('pendingSellRequest', JSON.stringify(pendingData));
        
        // Redirect to login
        const returnUrl = encodeURIComponent('/sell/request/shipping');
        setTimeout(() => {
          router.push(`/login?returnUrl=${returnUrl}`);
        }, 1500);
      } else {
        toast.error(error.response?.data?.message || 'Failed to submit request');
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedShipping = SHIPPING_METHODS.find(m => m.id === selectedMethod);

  if (!step1Data) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      </MainLayout>
    );
  }

  // Determine what contact/shipping info to show
  const hasContactInfo = step1Data.contactInfo && 
    (step1Data.contactInfo.fullName || step1Data.contactInfo.email || step1Data.contactInfo.phone);
  
  const hasShippingAddress = step1Data.shippingAddress && 
    (step1Data.shippingAddress.address || step1Data.shippingAddress.city || step1Data.shippingAddress.zipCode);

  return (
    <MainLayout>
      {/* Header with progress indicator */}
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/sell/request')}
            className="text-white hover:bg-white/10 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Payment Details
          </Button>
          <h1 className="text-3xl lg:text-4xl font-bold mb-2">
            How would you like to send your items? - Step 2 of 2
          </h1>
          <p className="text-emerald-100">
            Choose your preferred shipping method with BRM Metals
          </p>
          
          {/* Progress bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between max-w-md">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <span className="text-sm mt-2 text-emerald-200">Payment Details</span>
              </div>
              <div className="flex-1 h-1 bg-emerald-500 mx-4"></div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                  <span className="font-bold">2</span>
                </div>
                <span className="text-sm mt-2 text-emerald-200">Shipping Method</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-4">
                <h2 className="text-xl font-bold text-emerald-900 mb-4 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-emerald-600" />
                  Order Summary
                </h2>

                <div className="space-y-4">
                  {/* User info if logged in */}
                  {isLoggedIn && userProfile && (
                    <div className="pb-4 border-b border-emerald-200">
                      <h3 className="text-sm font-semibold text-emerald-900 mb-2 flex items-center">
                        <User className="w-4 h-4 mr-2" />
                        Your Account
                      </h3>
                      <div className="text-sm text-emerald-700 space-y-1">
                        <p className="font-medium">{userProfile.fullName}</p>
                        <p>{userProfile.email}</p>
                        {userProfile.phone && <p>{userProfile.phone}</p>}
                      </div>
                    </div>
                  )}

                  {/* Contact Info (only if we have it from form) */}
                  {hasContactInfo && (
                    <div className="pb-4 border-b border-emerald-200">
                      <h3 className="text-sm font-semibold text-emerald-900 mb-2">Contact Details</h3>
                      <div className="text-sm text-emerald-700 space-y-1">
                        {step1Data.contactInfo.fullName && <p>{step1Data.contactInfo.fullName}</p>}
                        {step1Data.contactInfo.email && <p>{step1Data.contactInfo.email}</p>}
                        {step1Data.contactInfo.phone && <p>{step1Data.contactInfo.phone}</p>}
                      </div>
                    </div>
                  )}

                  {/* Shipping Address (only if we have it) */}
                  {hasShippingAddress && (
                    <div className="pb-4 border-b border-emerald-200">
                      <h3 className="text-sm font-semibold text-emerald-900 mb-2">Shipping Address</h3>
                      <div className="text-sm text-emerald-700 space-y-1">
                        {step1Data.shippingAddress.address && <p>{step1Data.shippingAddress.address}</p>}
                        {(step1Data.shippingAddress.city || step1Data.shippingAddress.zipCode) && (
                          <p>{step1Data.shippingAddress.city}{step1Data.shippingAddress.zipCode ? `, ${step1Data.shippingAddress.zipCode}` : ''}</p>
                        )}
                        {step1Data.shippingAddress.country && <p>{step1Data.shippingAddress.country}</p>}
                      </div>
                    </div>
                  )}

                  {/* Payment Method */}
                  <div className="pb-4 border-b border-emerald-200">
                    <h3 className="text-sm font-semibold text-emerald-900 mb-2">Payment Method</h3>
                    <div className="text-sm text-emerald-700">
                      {step1Data.paymentMethod === 'bank_transfer' && (
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4" />
                          <span>Bank Transfer</span>
                        </div>
                      )}
                      {step1Data.paymentMethod === 'paypal' && (
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4" />
                          <span>PayPal</span>
                        </div>
                      )}
                      {step1Data.paymentMethod === 'check' && (
                        <div className="flex items-center gap-2">
                          <Banknote className="w-4 h-4" />
                          <span>Cheque by Post</span>
                        </div>
                      )}
                      {step1Data.paymentMethod === 'cash' && (
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          <span>Cash (In-person)</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bank Transfer Details if applicable */}
                  {step1Data.paymentMethod === 'bank_transfer' && step1Data.bankTransferDetails && (
                    <div className="pb-4 border-b border-emerald-200">
                      <h3 className="text-sm font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        Bank Details
                        <span className="text-xs font-normal text-emerald-500">(Encrypted)</span>
                      </h3>
                      <div className="text-xs text-emerald-700 space-y-1">
                        {step1Data.bankTransferDetails.accountHolderName && (
                          <p><span className="font-medium">Account:</span> {step1Data.bankTransferDetails.accountHolderName}</p>
                        )}
                        {step1Data.bankTransferDetails.bankName && (
                          <p><span className="font-medium">Bank:</span> {step1Data.bankTransferDetails.bankName}</p>
                        )}
                        {step1Data.bankTransferDetails.sortCode && (
                          <p><span className="font-medium">Sort Code:</span> {step1Data.bankTransferDetails.sortCode}</p>
                        )}
                        {step1Data.bankTransferDetails.accountNumber && (
                          <p><span className="font-medium">Account #:</span> ••••••{step1Data.bankTransferDetails.accountNumber.slice(-2)}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Items Summary */}
                  <div>
                    <h3 className="text-sm font-semibold text-emerald-900 mb-2">Items Value</h3>
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-700">Estimated Value:</span>
                      <span className="text-xl font-bold text-emerald-900">
                        {formatCurrency(step1Data.requestData.totalValue)}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-600 mt-2">
                      {step1Data.requestData.items.length} item(s)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Shipping Methods */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Shipping Method Selection */}
                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <Truck className="w-5 h-5 mr-2 text-emerald-600" />
                    Select Your Shipping Method
                  </h2>

                  <div className="space-y-4">
                    {SHIPPING_METHODS.map((method) => {
                      const Icon = method.icon;
                      const isSelected = selectedMethod === method.id;
                      return (
                        <div
                          key={method.id}
                          onClick={() => setSelectedMethod(method.id)}
                          className={`border-2 rounded-xl p-5 cursor-pointer transition-all duration-200 ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-50 shadow-md'
                              : 'border-gray-200 hover:border-emerald-300 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                              <div className={`p-3 rounded-lg ${
                                isSelected
                                  ? 'bg-emerald-100 text-emerald-600'
                                  : 'bg-gray-100 text-gray-600'
                              }`}>
                                <Icon className="w-6 h-6" />
                              </div>
                              <div>
                                <div className="flex items-center gap-3">
                                  <h3 className="font-bold text-lg text-emerald-900">
                                    {method.name}
                                  </h3>
                                  {method.recommended && (
                                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                                      RECOMMENDED
                                    </span>
                                  )}
                                </div>
                                <p className="text-emerald-700 font-medium mt-1">{method.description}</p>
                                <p className="text-gray-600 text-sm mt-1">{method.details}</p>
                                
                                {/* Features */}
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {method.features.map((feature, idx) => (
                                    <span
                                      key={idx}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                                    >
                                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                                      {feature}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            
                            {/* Price and Radio */}
                            <div className="flex flex-col items-end">
                              <div className={`text-lg font-bold mb-2 ${
                                isSelected ? 'text-emerald-600' : 'text-gray-700'
                              }`}>
                                {/* {method.price} */}
                              </div>
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                isSelected
                                  ? 'border-emerald-500 bg-emerald-500'
                                  : 'border-gray-300'
                              }`}>
                                {isSelected && (
                                  <div className="w-3 h-3 rounded-full bg-white"></div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Method Details */}
                  {selectedShipping && (
                    <div className="mt-6 p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <h3 className="font-bold text-emerald-900 mb-3 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                        {selectedShipping.name} Selected
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {selectedShipping.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-emerald-700">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Collection Details (only for secure collection) */}
                {selectedMethod === 'secure_collection' && (
                  <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                    <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                      <MapPin className="w-5 h-5 mr-2 text-emerald-600" />
                      Collection Details
                    </h2>

                    <div className="space-y-6">
                      {/* Same Address Toggle */}
                      <div className="flex items-start space-x-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <input
                          type="checkbox"
                          id="sameAddress"
                          checked={collectionDetails.sameAsContact}
                          onChange={(e) => setCollectionDetails({
                            ...collectionDetails,
                            sameAsContact: e.target.checked,
                            address: e.target.checked ? (step1Data.shippingAddress?.address || '') : '',
                            city: e.target.checked ? (step1Data.shippingAddress?.city || '') : '',
                            zipCode: e.target.checked ? (step1Data.shippingAddress?.zipCode || '') : ''
                          })}
                          className="mt-1 text-emerald-600 focus:ring-emerald-500 border-emerald-300"
                        />
                        <label htmlFor="sameAddress" className="flex-1">
                          <div className="font-bold text-emerald-900 mb-1">
                            Collect from shipping address
                          </div>
                          <div className="text-sm text-emerald-700">
                            Use the address provided in step 1 for collection
                          </div>
                        </label>
                      </div>

                      {/* Alternate Collection Address */}
                      {!collectionDetails.sameAsContact && (
                        <div className="space-y-4 pt-4 border-t border-emerald-200">
                          <h3 className="font-semibold text-emerald-900">Alternate Collection Address</h3>
                          
                          <div>
                            <label className="block text-sm font-medium text-emerald-900 mb-2">
                              Collection Address *
                            </label>
                            <input
                              type="text"
                              required
                              value={collectionDetails.address}
                              onChange={(e) => setCollectionDetails({
                                ...collectionDetails,
                                address: e.target.value
                              })}
                              className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                              placeholder="Enter collection address"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-emerald-900 mb-2">
                                Town/City *
                              </label>
                              <input
                                type="text"
                                required
                                value={collectionDetails.city}
                                onChange={(e) => setCollectionDetails({
                                  ...collectionDetails,
                                  city: e.target.value
                                })}
                                className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                                placeholder="Town or city"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-emerald-900 mb-2">
                                Postcode *
                              </label>
                              <input
                                type="text"
                                required
                                value={collectionDetails.zipCode}
                                onChange={(e) => setCollectionDetails({
                                  ...collectionDetails,
                                  zipCode: e.target.value
                                })}
                                className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                                placeholder="Postcode"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-emerald-900 mb-2">
                              Preferred Collection Time
                            </label>
                            <select
                              value={collectionDetails.preferredTime}
                              onChange={(e) => setCollectionDetails({
                                ...collectionDetails,
                                preferredTime: e.target.value
                              })}
                              className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                            >
                              <option value="anytime">Any Time (9am-5pm)</option>
                              <option value="morning">Morning (9am-12pm)</option>
                              <option value="afternoon">Afternoon (12pm-5pm)</option>
                              <option value="specific">Specific Time (We'll call to arrange)</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* In-Person Details (only for in-person) */}
                {selectedMethod === 'in_person' && (
                  <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                    <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                      <Building className="w-5 h-5 mr-2 text-emerald-600" />
                      Visit Our BRM Metals Office
                    </h2>

                    <div className="space-y-4">
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <h3 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-emerald-600" />
                          Office Address
                        </h3>
                        <div className="text-emerald-700">
                          <p className="font-medium">BRM Metals Ltd</p>
                          
                          <p>London </p>
                          <p className="mt-2">
                            <span className="font-medium">Opening Hours:</span> Mon-Fri 9am-5pm, Sat 10am-2pm
                          </p>
                        </div>
                      </div>

                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <h3 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-amber-600" />
                          What to Bring
                        </h3>
                        <ul className="text-amber-800 space-y-1 text-sm">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                            Your items for valuation
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                            Valid photo ID (Passport or Driving License)
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                            Proof of address (if different from provided)
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                            This reference number: BRM-{Date.now().toString().slice(-6)}
                          </li>
                        </ul>
                      </div>

                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                          <Phone className="w-5 h-5 text-blue-600" />
                          Need Assistance?
                        </h3>
                        <p className="text-blue-800 text-sm">
                          Call us at <span className="font-bold">020 7123 4567</span> to schedule an appointment or ask questions about your visit.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* BRM Metals Guarantee */}
                {/* <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 rounded-xl p-6 text-white">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Shield className="w-6 h-6 text-emerald-300" />
                    BRM Metals Guarantee
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-emerald-100">Fully Insured</h4>
                        <p className="text-sm text-emerald-200">Your items are insured from collection to payment</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-emerald-100">Professional Assay</h4>
                        <p className="text-sm text-emerald-200">Accurate valuation by certified professionals</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-emerald-100">No Obligation</h4>
                        <p className="text-sm text-emerald-200">Free returns if you're not satisfied</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-emerald-100">Fast Payment</h4>
                        <p className="text-sm text-emerald-200">Payment within 24 hours of acceptance</p>
                      </div>
                    </div>
                  </div>
                </div> */}

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    style={{
                      borderColor: '#d4af37',
                      color: '#1a472a'
                    }}
                    onClick={() => router.push('/sell/request')}
                    className="flex-1"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Payment Details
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
                        Submitting Request...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Submit
                      </>
                    )}
                  </Button>
                </div>

                {/* Final Notice */}
                <div className="text-center text-sm text-gray-600">
                  <p>By submitting, you agree to BRM Metals' <a href="/terms" className="text-emerald-600 hover:underline">Terms & Conditions</a> and confirm that you are the legal owner of these items.</p>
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
//   Truck,
//   Building,
//   Shield,
//   Mail,
//   Clock,
//   Loader2,
//   ArrowRight,
//   Home,
//   MapPin,
//   AlertCircle,
//   Phone,
//   User,
//   Lock,
//   CreditCard,
//   Banknote,
//   DollarSign
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import MainLayout from '@/components/layout/main-layout';
// import { formatCurrency } from '@/lib/utils';
// import { toast } from 'react-hot-toast';
// import { apiClient } from '@/lib/api';

// const SHIPPING_METHODS = [
//   {
//     id: 'royal_mail_special',
//     name: 'Royal Mail Special Delivery',
//     icon: Shield,
//     description: 'Most Popular - Tracked & Insured',
//     details: 'Guaranteed next day delivery with £2,500 insurance',
//     price: '£12.50',
//     recommended: true,
//     features: [
//       'Tracked & Signed For',
//       '£2,500 Insurance',
//       'Next Day Guarantee',
//       'Free Packaging Kit'
//     ]
//   },
//   {
//     id: 'secure_postal',
//     name: 'Secure Postal Service',
//     icon: Mail,
//     description: 'Standard tracked postal service',
//     details: 'Tracked delivery with basic insurance coverage',
//     price: '£8.50',
//     recommended: false,
//     features: [
//       'Tracked Delivery',
//       '£500 Insurance',
//       '3-5 Business Days',
//       'Email Updates'
//     ]
//   },
//   {
//     id: 'in_person',
//     name: 'Visit Our Office',
//     icon: Building,
//     description: 'Bring items to our secure office',
//     details: 'Professional valuation while you wait',
//     price: 'Free',
//     recommended: false,
//     features: [
//       'Immediate Valuation',
//       'Cash Payment Available',
//       'Professional Advice',
//       'No Shipping Required'
//     ]
//   },
//   {
//     id: 'secure_collection',
//     name: 'Secure Collection',
//     icon: Truck,
//     description: 'We collect from your location',
//     details: 'Fully insured collection service',
//     price: '£25.00',
//     recommended: false,
//     features: [
//       'Door-to-Door Service',
//       'Fully Insured',
//       'Same Day Available',
//       'Professional Handling'
//     ]
//   }
// ];

// export default function ShippingMethodPage() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
//   const [step1Data, setStep1Data] = useState<any>(null);
//   const [selectedMethod, setSelectedMethod] = useState('royal_mail_special');
//   const [collectionDetails, setCollectionDetails] = useState({
//     sameAsContact: true,
//     address: '',
//     city: '',
//     zipCode: '',
//     preferredTime: 'anytime'
//   });
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [userProfile, setUserProfile] = useState<any>(null);

//   useEffect(() => {
//     // Check authentication
//     const isAuthenticated = apiClient.isAuthenticated();
//     setIsLoggedIn(isAuthenticated);
    
//     if (isAuthenticated) {
//       // Try to load user profile
//       const storedProfile = localStorage.getItem('userProfile');
//       if (storedProfile) {
//         try {
//           setUserProfile(JSON.parse(storedProfile));
//         } catch (e) {
//           console.error('Error parsing user profile:', e);
//         }
//       }
//     }

//     // Load step 1 data from sessionStorage
//     const stored = sessionStorage.getItem('sellRequestStep1');
//     if (!stored) {
//       toast.error('Please complete payment details first');
//       router.push('/sell/request');
//       return;
//     }

//     try {
//       const data = JSON.parse(stored);
//       setStep1Data(data);
      
//       // Pre-fill collection address if available
//       if (data.shippingAddress && data.shippingAddress.address) {
//         setCollectionDetails(prev => ({
//           ...prev,
//           address: data.shippingAddress.address,
//           city: data.shippingAddress.city,
//           zipCode: data.shippingAddress.zipCode
//         }));
//       }
//     } catch (e) {
//       toast.error('Invalid session data');
//       router.push('/sell/request');
//     }
//   }, [router]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     // Check authentication before submitting
//     if (!apiClient.isAuthenticated()) {
//       toast.error('Please login to submit your sell request');
      
//       // Save all current data to sessionStorage
//       const pendingData = {
//         step1Data,
//         selectedMethod,
//         collectionDetails,
//         timestamp: new Date().toISOString()
//       };
      
//       sessionStorage.setItem('pendingSellRequest', JSON.stringify(pendingData));
      
//       // Redirect to login with return URL
//       const returnUrl = encodeURIComponent('/sell/request/shipping');
//       router.push(`/login?returnUrl=${returnUrl}`);
//       return;
//     }

//     if (!step1Data) {
//       toast.error('No data found');
//       return;
//     }

//     // Validate collection address if selected
//     const selectedShipping = SHIPPING_METHODS.find(m => m.id === selectedMethod);
//     if (selectedShipping?.id === 'secure_collection' && !collectionDetails.sameAsContact) {
//       if (!collectionDetails.address || !collectionDetails.city || !collectionDetails.zipCode) {
//         toast.error('Please fill in all collection address fields');
//         return;
//       }
//     }

//     setLoading(true);
//     try {
//       // Prepare the complete request data
//       const payload: any = {
//         items: step1Data.requestData.items.map((item: any) => ({
//           ...item,
//           description: `Sell Item: ${item.metalType} ${item.form} (est. ${item.purity})`
//         })),
//         totalEstimatedValue: step1Data.requestData.totalValue,
//         contactInfo: step1Data.contactInfo,
//         shippingAddress: selectedShipping?.id === 'in_person' ? null : step1Data.shippingAddress,
//         shippingMethod: selectedMethod,
//         courierKitRequested: selectedShipping?.id === 'royal_mail_special',
//         paymentMethod: step1Data.paymentMethod,
//         notes: step1Data.notes,
//         ...(step1Data.bankTransferDetails && {
//           accountHolderName: step1Data.bankTransferDetails.accountHolderName,
//           accountNumber: step1Data.bankTransferDetails.accountNumber,
//           sortCode: step1Data.bankTransferDetails.sortCode,
//           bankName: step1Data.bankTransferDetails.bankName,
//           paymentReference: step1Data.bankTransferDetails.paymentReference || '',
//           paymentDetailsEncrypted: true
//         }),
//         ...(selectedShipping?.id === 'secure_collection' && !collectionDetails.sameAsContact && {
//           collectionAddress: {
//             address: collectionDetails.address,
//             city: collectionDetails.city,
//             zipCode: collectionDetails.zipCode
//           },
//           collectionTime: collectionDetails.preferredTime
//         })
//       };

//       console.log('Submitting payload:', payload); // For debugging
//  console.log('📤 ========== SELL ORDER PAYLOAD ==========');
//     console.log('URL:', '/sell-orders');
//     console.log('Payload:', JSON.stringify(payload, null, 2));
//     console.log('Has bankTransferDetails:', !!step1Data.bankTransferDetails);
//     console.log('Bank details:', step1Data.bankTransferDetails);
//     console.log('Is authenticated:', apiClient.isAuthenticated());
//     console.log('Token:', apiClient.getAccessToken()?.substring(0, 20) + '...');
//     console.log('==========================================');

//       const response = await apiClient.post('/sell-orders', payload);

//       toast.success('Sell request submitted successfully!');
      
//       // Clean up session storage
//       sessionStorage.removeItem('sellRequestData');
//       sessionStorage.removeItem('sellRequestStep1');
//       sessionStorage.removeItem('pendingSellRequest');

//       // Navigate to success page
//       setTimeout(() => {
//         router.push('/account/sell-orders');
//       }, 2000);
//     } catch (error: any) {
//      console.error('❌ Submit error details:');
//     console.error('Error message:', error.message);
//     console.error('Error response:', error.response?.data);
//     console.error('Error status:', error.response?.status);
//     console.error('Error headers:', error.response?.headers);
//       // Check if it's an auth error
//       if (error.response?.status === 401) {
//         toast.error('Your session has expired. Please login again.');
        
//         // Save data for restoration after login
//         const pendingData = {
//           step1Data,
//           selectedMethod,
//           collectionDetails,
//           timestamp: new Date().toISOString()
//         };
        
//         sessionStorage.setItem('pendingSellRequest', JSON.stringify(pendingData));
        
//         // Redirect to login
//         const returnUrl = encodeURIComponent('/sell/request/shipping');
//         setTimeout(() => {
//           router.push(`/login?returnUrl=${returnUrl}`);
//         }, 1500);
//       } else {
//         toast.error(error.response?.data?.message || 'Failed to submit request');
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const selectedShipping = SHIPPING_METHODS.find(m => m.id === selectedMethod);

//   if (!step1Data) {
//     return (
//       <MainLayout>
//         <div className="min-h-screen flex items-center justify-center">
//           <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
//         </div>
//       </MainLayout>
//     );
//   }

//   // Determine what contact/shipping info to show
//   const hasContactInfo = step1Data.contactInfo && 
//     (step1Data.contactInfo.fullName || step1Data.contactInfo.email || step1Data.contactInfo.phone);
  
//   const hasShippingAddress = step1Data.shippingAddress && 
//     (step1Data.shippingAddress.address || step1Data.shippingAddress.city || step1Data.shippingAddress.zipCode);

//   return (
//     <MainLayout>
//       {/* Header with progress indicator */}
//       <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           <Button
//             variant="ghost"
//             onClick={() => router.push('/sell/request')}
//             className="text-white hover:bg-white/10 mb-6"
//           >
//             <ArrowLeft className="w-4 h-4 mr-2" />
//             Back to Payment Details
//           </Button>
//           <h1 className="text-3xl lg:text-4xl font-bold mb-2">
//             How would you like to send your items? - Step 2 of 2
//           </h1>
//           <p className="text-emerald-100">
//             Choose your preferred shipping method with BRM Metals
//           </p>
          
//           {/* Progress bar */}
//           <div className="mt-6">
//             <div className="flex items-center justify-between max-w-md">
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
//                   <CheckCircle className="w-6 h-6" />
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-200">Payment Details</span>
//               </div>
//               <div className="flex-1 h-1 bg-emerald-500 mx-4"></div>
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
//                   <span className="font-bold">2</span>
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-200">Shipping Method</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       <section className="py-12 bg-white">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             {/* Left Column - Order Summary */}
//             <div className="lg:col-span-1">
//               <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-4">
//                 <h2 className="text-xl font-bold text-emerald-900 mb-4 flex items-center">
//                   <Package className="w-5 h-5 mr-2 text-emerald-600" />
//                   Order Summary
//                 </h2>

//                 <div className="space-y-4">
//                   {/* User info if logged in */}
//                   {isLoggedIn && userProfile && (
//                     <div className="pb-4 border-b border-emerald-200">
//                       <h3 className="text-sm font-semibold text-emerald-900 mb-2 flex items-center">
//                         <User className="w-4 h-4 mr-2" />
//                         Your Account
//                       </h3>
//                       <div className="text-sm text-emerald-700 space-y-1">
//                         <p className="font-medium">{userProfile.fullName}</p>
//                         <p>{userProfile.email}</p>
//                         {userProfile.phone && <p>{userProfile.phone}</p>}
//                       </div>
//                     </div>
//                   )}

//                   {/* Contact Info (only if we have it from form) */}
//                   {hasContactInfo && (
//                     <div className="pb-4 border-b border-emerald-200">
//                       <h3 className="text-sm font-semibold text-emerald-900 mb-2">Contact Details</h3>
//                       <div className="text-sm text-emerald-700 space-y-1">
//                         {step1Data.contactInfo.fullName && <p>{step1Data.contactInfo.fullName}</p>}
//                         {step1Data.contactInfo.email && <p>{step1Data.contactInfo.email}</p>}
//                         {step1Data.contactInfo.phone && <p>{step1Data.contactInfo.phone}</p>}
//                       </div>
//                     </div>
//                   )}

//                   {/* Shipping Address (only if we have it) */}
//                   {hasShippingAddress && (
//                     <div className="pb-4 border-b border-emerald-200">
//                       <h3 className="text-sm font-semibold text-emerald-900 mb-2">Shipping Address</h3>
//                       <div className="text-sm text-emerald-700 space-y-1">
//                         {step1Data.shippingAddress.address && <p>{step1Data.shippingAddress.address}</p>}
//                         {(step1Data.shippingAddress.city || step1Data.shippingAddress.zipCode) && (
//                           <p>{step1Data.shippingAddress.city}{step1Data.shippingAddress.zipCode ? `, ${step1Data.shippingAddress.zipCode}` : ''}</p>
//                         )}
//                         {step1Data.shippingAddress.country && <p>{step1Data.shippingAddress.country}</p>}
//                       </div>
//                     </div>
//                   )}

//                   {/* Payment Method */}
//                   <div className="pb-4 border-b border-emerald-200">
//                     <h3 className="text-sm font-semibold text-emerald-900 mb-2">Payment Method</h3>
//                     <div className="text-sm text-emerald-700">
//                       {step1Data.paymentMethod === 'bank_transfer' && (
//                         <div className="flex items-center gap-2">
//                           <Building className="w-4 h-4" />
//                           <span>Bank Transfer</span>
//                         </div>
//                       )}
//                       {step1Data.paymentMethod === 'paypal' && (
//                         <div className="flex items-center gap-2">
//                           <CreditCard className="w-4 h-4" />
//                           <span>PayPal</span>
//                         </div>
//                       )}
//                       {step1Data.paymentMethod === 'check' && (
//                         <div className="flex items-center gap-2">
//                           <Banknote className="w-4 h-4" />
//                           <span>Cheque by Post</span>
//                         </div>
//                       )}
//                       {step1Data.paymentMethod === 'cash' && (
//                         <div className="flex items-center gap-2">
//                           <DollarSign className="w-4 h-4" />
//                           <span>Cash (In-person)</span>
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {/* Bank Transfer Details if applicable */}
//                   {step1Data.paymentMethod === 'bank_transfer' && step1Data.bankTransferDetails && (
//                     <div className="pb-4 border-b border-emerald-200">
//                       <h3 className="text-sm font-semibold text-emerald-900 mb-2 flex items-center gap-2">
//                         <Lock className="w-4 h-4" />
//                         Bank Details
//                         <span className="text-xs font-normal text-emerald-500">(Encrypted)</span>
//                       </h3>
//                       <div className="text-xs text-emerald-700 space-y-1">
//                         {step1Data.bankTransferDetails.accountHolderName && (
//                           <p><span className="font-medium">Account:</span> {step1Data.bankTransferDetails.accountHolderName}</p>
//                         )}
//                         {step1Data.bankTransferDetails.bankName && (
//                           <p><span className="font-medium">Bank:</span> {step1Data.bankTransferDetails.bankName}</p>
//                         )}
//                         {step1Data.bankTransferDetails.sortCode && (
//                           <p><span className="font-medium">Sort Code:</span> {step1Data.bankTransferDetails.sortCode}</p>
//                         )}
//                         {step1Data.bankTransferDetails.accountNumber && (
//                           <p><span className="font-medium">Account #:</span> ••••••{step1Data.bankTransferDetails.accountNumber.slice(-2)}</p>
//                         )}
//                       </div>
//                     </div>
//                   )}

//                   {/* Items Summary */}
//                   <div>
//                     <h3 className="text-sm font-semibold text-emerald-900 mb-2">Items Value</h3>
//                     <div className="flex justify-between items-center">
//                       <span className="text-emerald-700">Estimated Value:</span>
//                       <span className="text-xl font-bold text-emerald-900">
//                         {formatCurrency(step1Data.requestData.totalValue)}
//                       </span>
//                     </div>
//                     <p className="text-xs text-emerald-600 mt-2">
//                       {step1Data.requestData.items.length} item(s)
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Rest of the shipping page remains the same... */}
//             {/* (Keep all the shipping method selection code from your previous version) */}
//             <div className="lg:col-span-2">
//               <form onSubmit={handleSubmit} className="space-y-6">
//                 {/* Shipping Method Selection */}
//                 <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <Truck className="w-5 h-5 mr-2 text-emerald-600" />
//                     Select Your Shipping Method
//                   </h2>

//                   <div className="space-y-4">
//                     {SHIPPING_METHODS.map((method) => {
//                       const Icon = method.icon;
//                       const isSelected = selectedMethod === method.id;
//                       return (
//                         <div
//                           key={method.id}
//                           onClick={() => setSelectedMethod(method.id)}
//                           className={`border-2 rounded-xl p-5 cursor-pointer transition-all duration-200 ${
//                             isSelected
//                               ? 'border-emerald-500 bg-emerald-50 shadow-md'
//                               : 'border-gray-200 hover:border-emerald-300 hover:shadow-sm'
//                           }`}
//                         >
//                           <div className="flex items-start justify-between">
//                             <div className="flex items-start gap-4">
//                               <div className={`p-3 rounded-lg ${
//                                 isSelected
//                                   ? 'bg-emerald-100 text-emerald-600'
//                                   : 'bg-gray-100 text-gray-600'
//                               }`}>
//                                 <Icon className="w-6 h-6" />
//                               </div>
//                               <div>
//                                 <div className="flex items-center gap-3">
//                                   <h3 className="font-bold text-lg text-emerald-900">
//                                     {method.name}
//                                   </h3>
//                                   {method.recommended && (
//                                     <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
//                                       RECOMMENDED
//                                     </span>
//                                   )}
//                                 </div>
//                                 <p className="text-emerald-700 font-medium mt-1">{method.description}</p>
//                                 <p className="text-gray-600 text-sm mt-1">{method.details}</p>
                                
//                                 {/* Features */}
//                                 <div className="mt-3 flex flex-wrap gap-2">
//                                   {method.features.map((feature, idx) => (
//                                     <span
//                                       key={idx}
//                                       className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
//                                     >
//                                       <CheckCircle className="w-3 h-3 text-emerald-500" />
//                                       {feature}
//                                     </span>
//                                   ))}
//                                 </div>
//                               </div>
//                             </div>
                            
//                             {/* Price and Radio */}
//                             <div className="flex flex-col items-end">
//                               <div className={`text-lg font-bold mb-2 ${
//                                 isSelected ? 'text-emerald-600' : 'text-gray-700'
//                               }`}>
//                                 {method.price}
//                               </div>
//                               <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
//                                 isSelected
//                                   ? 'border-emerald-500 bg-emerald-500'
//                                   : 'border-gray-300'
//                               }`}>
//                                 {isSelected && (
//                                   <div className="w-3 h-3 rounded-full bg-white"></div>
//                                 )}
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>

//                   {/* Selected Method Details */}
//                   {selectedShipping && (
//                     <div className="mt-6 p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
//                       <h3 className="font-bold text-emerald-900 mb-3 flex items-center gap-2">
//                         <CheckCircle className="w-5 h-5 text-emerald-600" />
//                         {selectedShipping.name} Selected
//                       </h3>
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
//                         {selectedShipping.features.map((feature, idx) => (
//                           <div key={idx} className="flex items-center gap-2 text-emerald-700">
//                             <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
//                             {feature}
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Collection Details (only for secure collection) */}
//                 {selectedMethod === 'secure_collection' && (
//                   <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                     <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                       <MapPin className="w-5 h-5 mr-2 text-emerald-600" />
//                       Collection Details
//                     </h2>

//                     <div className="space-y-6">
//                       {/* Same Address Toggle */}
//                       <div className="flex items-start space-x-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
//                         <input
//                           type="checkbox"
//                           id="sameAddress"
//                           checked={collectionDetails.sameAsContact}
//                           onChange={(e) => setCollectionDetails({
//                             ...collectionDetails,
//                             sameAsContact: e.target.checked,
//                             address: e.target.checked ? (step1Data.shippingAddress?.address || '') : '',
//                             city: e.target.checked ? (step1Data.shippingAddress?.city || '') : '',
//                             zipCode: e.target.checked ? (step1Data.shippingAddress?.zipCode || '') : ''
//                           })}
//                           className="mt-1 text-emerald-600 focus:ring-emerald-500 border-emerald-300"
//                         />
//                         <label htmlFor="sameAddress" className="flex-1">
//                           <div className="font-bold text-emerald-900 mb-1">
//                             Collect from shipping address
//                           </div>
//                           <div className="text-sm text-emerald-700">
//                             Use the address provided in step 1 for collection
//                           </div>
//                         </label>
//                       </div>

//                       {/* Alternate Collection Address */}
//                       {!collectionDetails.sameAsContact && (
//                         <div className="space-y-4 pt-4 border-t border-emerald-200">
//                           <h3 className="font-semibold text-emerald-900">Alternate Collection Address</h3>
                          
//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Collection Address *
//                             </label>
//                             <input
//                               type="text"
//                               required
//                               value={collectionDetails.address}
//                               onChange={(e) => setCollectionDetails({
//                                 ...collectionDetails,
//                                 address: e.target.value
//                               })}
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                               placeholder="Enter collection address"
//                             />
//                           </div>

//                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                             <div>
//                               <label className="block text-sm font-medium text-emerald-900 mb-2">
//                                 Town/City *
//                               </label>
//                               <input
//                                 type="text"
//                                 required
//                                 value={collectionDetails.city}
//                                 onChange={(e) => setCollectionDetails({
//                                   ...collectionDetails,
//                                   city: e.target.value
//                                 })}
//                                 className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                                 placeholder="Town or city"
//                               />
//                             </div>

//                             <div>
//                               <label className="block text-sm font-medium text-emerald-900 mb-2">
//                                 Postcode *
//                               </label>
//                               <input
//                                 type="text"
//                                 required
//                                 value={collectionDetails.zipCode}
//                                 onChange={(e) => setCollectionDetails({
//                                   ...collectionDetails,
//                                   zipCode: e.target.value
//                                 })}
//                                 className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                                 placeholder="Postcode"
//                               />
//                             </div>
//                           </div>

//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Preferred Collection Time
//                             </label>
//                             <select
//                               value={collectionDetails.preferredTime}
//                               onChange={(e) => setCollectionDetails({
//                                 ...collectionDetails,
//                                 preferredTime: e.target.value
//                               })}
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                             >
//                               <option value="anytime">Any Time (9am-5pm)</option>
//                               <option value="morning">Morning (9am-12pm)</option>
//                               <option value="afternoon">Afternoon (12pm-5pm)</option>
//                               <option value="specific">Specific Time (We'll call to arrange)</option>
//                             </select>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}

//                 {/* In-Person Details (only for in-person) */}
//                 {selectedMethod === 'in_person' && (
//                   <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                     <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                       <Building className="w-5 h-5 mr-2 text-emerald-600" />
//                       Visit Our BRM Metals Office
//                     </h2>

//                     <div className="space-y-4">
//                       <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
//                         <h3 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
//                           <MapPin className="w-5 h-5 text-emerald-600" />
//                           Office Address
//                         </h3>
//                         <div className="text-emerald-700">
//                           <p className="font-medium">BRM Metals Ltd</p>
                          
//                           <p>London </p>
//                           <p className="mt-2">
//                             <span className="font-medium">Opening Hours:</span> Mon-Fri 9am-5pm, Sat 10am-2pm
//                           </p>
//                         </div>
//                       </div>

//                       <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
//                         <h3 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
//                           <AlertCircle className="w-5 h-5 text-amber-600" />
//                           What to Bring
//                         </h3>
//                         <ul className="text-amber-800 space-y-1 text-sm">
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             Your items for valuation
//                           </li>
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             Valid photo ID (Passport or Driving License)
//                           </li>
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             Proof of address (if different from provided)
//                           </li>
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             This reference number: BRM-{Date.now().toString().slice(-6)}
//                           </li>
//                         </ul>
//                       </div>

//                       <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
//                         <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
//                           <Phone className="w-5 h-5 text-blue-600" />
//                           Need Assistance?
//                         </h3>
//                         <p className="text-blue-800 text-sm">
//                           Call us at <span className="font-bold">020 7123 4567</span> to schedule an appointment or ask questions about your visit.
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* BRM Metals Guarantee */}
//                 <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 rounded-xl p-6 text-white">
//                   <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
//                     <Shield className="w-6 h-6 text-emerald-300" />
//                     BRM Metals Guarantee
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">Fully Insured</h4>
//                         <p className="text-sm text-emerald-200">Your items are insured from collection to payment</p>
//                       </div>
//                     </div>
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">Professional Assay</h4>
//                         <p className="text-sm text-emerald-200">Accurate valuation by certified professionals</p>
//                       </div>
//                     </div>
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">No Obligation</h4>
//                         <p className="text-sm text-emerald-200">Free returns if you're not satisfied</p>
//                       </div>
//                     </div>
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">Fast Payment</h4>
//                         <p className="text-sm text-emerald-200">Payment within 24 hours of acceptance</p>
//                       </div>
//                     </div>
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
//                     onClick={() => router.push('/sell/request')}
//                     className="flex-1"
//                   >
//                     <ArrowLeft className="w-4 h-4 mr-2" />
//                     Back to Payment Details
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
//                         Submitting Request...
//                       </>
//                     ) : (
//                       <>
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Submit Sell Request
//                       </>
//                     )}
//                   </Button>
//                 </div>

//                 {/* Final Notice */}
//                 <div className="text-center text-sm text-gray-600">
//                   <p>By submitting, you agree to BRM Metals' <a href="/terms" className="text-emerald-600 hover:underline">Terms & Conditions</a> and confirm that you are the legal owner of these items.</p>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </section>
//     </MainLayout>
//   );
// }

// 'use client';

// import React, { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import {
//   ArrowLeft,
//   CheckCircle,
//   Package,
//   Truck,
//   Building,
//   Shield,
//   Mail,
//   Clock,
//   Loader2,
//   ArrowRight,
//   Home,
//   MapPin,
//   AlertCircle,
//   Phone
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import MainLayout from '@/components/layout/main-layout';
// import { formatCurrency } from '@/lib/utils';
// import { toast } from 'react-hot-toast';
// import { apiClient } from '@/lib/api';

// const SHIPPING_METHODS = [
//   {
//     id: 'royal_mail_special',
//     name: 'Royal Mail Special Delivery',
//     icon: Shield,
//     description: 'Most Popular - Tracked & Insured',
//     details: 'Guaranteed next day delivery with £2,500 insurance',
//     price: '£12.50',
//     recommended: true,
//     features: [
//       'Tracked & Signed For',
//       '£2,500 Insurance',
//       'Next Day Guarantee',
//       'Free Packaging Kit'
//     ]
//   },
//   {
//     id: 'secure_postal',
//     name: 'Secure Postal Service',
//     icon: Mail,
//     description: 'Standard tracked postal service',
//     details: 'Tracked delivery with basic insurance coverage',
//     price: '£8.50',
//     recommended: false,
//     features: [
//       'Tracked Delivery',
//       '£500 Insurance',
//       '3-5 Business Days',
//       'Email Updates'
//     ]
//   },
//   {
//     id: 'in_person',
//     name: 'Visit Our Office',
//     icon: Building,
//     description: 'Bring items to our secure office',
//     details: 'Professional valuation while you wait',
//     price: 'Free',
//     recommended: false,
//     features: [
//       'Immediate Valuation',
//       'Cash Payment Available',
//       'Professional Advice',
//       'No Shipping Required'
//     ]
//   },
//   {
//     id: 'secure_collection',
//     name: 'Secure Collection',
//     icon: Truck,
//     description: 'We collect from your location',
//     details: 'Fully insured collection service',
//     price: '£25.00',
//     recommended: false,
//     features: [
//       'Door-to-Door Service',
//       'Fully Insured',
//       'Same Day Available',
//       'Professional Handling'
//     ]
//   }
// ];

// export default function ShippingMethodPage() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
//   const [step1Data, setStep1Data] = useState<any>(null);
//   const [selectedMethod, setSelectedMethod] = useState('royal_mail_special');
//   const [collectionDetails, setCollectionDetails] = useState({
//     sameAsContact: true,
//     address: '',
//     city: '',
//     zipCode: '',
//     preferredTime: 'anytime'
//   });
//   const [authChecked, setAuthChecked] = useState(false);

//   useEffect(() => {
//     // Load step 1 data from sessionStorage
//     const stored = sessionStorage.getItem('sellRequestStep1');
//     if (!stored) {
//       toast.error('Please complete contact details first');
//       router.push('/sell/request');
//       return;
//     }

//     try {
//       const data = JSON.parse(stored);
//       setStep1Data(data);
      
//       // Pre-fill collection address if available
//       if (data.shippingAddress) {
//         setCollectionDetails(prev => ({
//           ...prev,
//           address: data.shippingAddress.address,
//           city: data.shippingAddress.city,
//           zipCode: data.shippingAddress.zipCode
//         }));
//       }
//     } catch (e) {
//       toast.error('Invalid session data');
//       router.push('/sell/request');
//     }
//   }, [router]);

//   // Check for pending sell request after login
//   useEffect(() => {
//     const pendingRequest = sessionStorage.getItem('pendingSellRequest');
//     if (pendingRequest && apiClient.isAuthenticated()) {
//       const data = JSON.parse(pendingRequest);
//       sessionStorage.removeItem('pendingSellRequest');
//       toast.success('Welcome back! Please complete your sell request.');
//     }
//     setAuthChecked(true);
//   }, []);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!step1Data) {
//       toast.error('No data found');
//       return;
//     }

//     // Validate collection address if selected
//     const selectedShipping = SHIPPING_METHODS.find(m => m.id === selectedMethod);
//     if (selectedShipping?.id === 'secure_collection' && !collectionDetails.sameAsContact) {
//       if (!collectionDetails.address || !collectionDetails.city || !collectionDetails.zipCode) {
//         toast.error('Please fill in all collection address fields');
//         return;
//       }
//     }

//     // Check authentication before submitting
//     if (!apiClient.isAuthenticated()) {
//       toast.error('Please login to submit your sell request');
      
//       // Save all current data to sessionStorage
//       const pendingData = {
//         step1Data,
//         selectedMethod,
//         collectionDetails,
//         timestamp: new Date().toISOString()
//       };
      
//       sessionStorage.setItem('pendingSellRequest', JSON.stringify(pendingData));
      
//       // Redirect to login with return URL
//       const returnUrl = encodeURIComponent('/sell/request/shipping');
//       router.push(`/login?returnUrl=${returnUrl}`);
//       return;
//     }

//     setLoading(true);
//     try {
//       // Prepare the complete request data
// const payload = {
//   items: step1Data.requestData.items.map((item: any) => ({
//     ...item,
//     description: `Sell Item: ${item.metalType} ${item.form} (est. ${item.purity})`
//   })),
//   totalEstimatedValue: step1Data.requestData.totalValue,
//   contactInfo: step1Data.contactInfo,
//   shippingAddress: selectedShipping?.id === 'in_person' ? null : step1Data.shippingAddress,
//   shippingMethod: selectedMethod,
//   courierKitRequested: selectedShipping?.id === 'royal_mail_special',
//   paymentMethod: step1Data.paymentMethod,
//   notes: step1Data.notes,
//   ...(step1Data.bankTransferDetails && {
//     accountHolderName: step1Data.bankTransferDetails.accountHolderName,
//     accountNumber: step1Data.bankTransferDetails.accountNumber,
//     sortCode: step1Data.bankTransferDetails.sortCode,
//     bankName: step1Data.bankTransferDetails.bankName,
//     paymentReference: step1Data.bankTransferDetails.paymentReference || '',
//     paymentDetailsEncrypted: true
//   }),
//   ...(selectedShipping?.id === 'secure_collection' && !collectionDetails.sameAsContact && {
//     collectionAddress: {
//       address: collectionDetails.address,
//       city: collectionDetails.city,
//       zipCode: collectionDetails.zipCode
//     },
//     collectionTime: collectionDetails.preferredTime
//   })
// };

//       const response = await apiClient.post('/sell-orders', payload);

//       toast.success('Sell request submitted successfully!');
      
//       // Clean up session storage
//       sessionStorage.removeItem('sellRequestData');
//       sessionStorage.removeItem('sellRequestStep1');
//       sessionStorage.removeItem('pendingSellRequest');

//       // Navigate to success page
//       setTimeout(() => {
//         router.push('/account/sell-orders');
//       }, 2000);
//     } catch (error: any) {
//       console.error('Submit error:', error);
      
//       // Check if it's an auth error
//       if (error.response?.status === 401) {
//         toast.error('Your session has expired. Please login again.');
        
//         // Save data for restoration after login
//         const pendingData = {
//           step1Data,
//           selectedMethod,
//           collectionDetails,
//           timestamp: new Date().toISOString()
//         };
        
//         sessionStorage.setItem('pendingSellRequest', JSON.stringify(pendingData));
        
//         // Redirect to login
//         const returnUrl = encodeURIComponent('/sell/request/shipping');
//         setTimeout(() => {
//           router.push(`/login?returnUrl=${returnUrl}`);
//         }, 1500);
//       } else {
//         toast.error(error.response?.data?.message || 'Failed to submit request');
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const selectedShipping = SHIPPING_METHODS.find(m => m.id === selectedMethod);

//   if (!step1Data) {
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
//             onClick={() => router.push('/sell/request')}
//             className="text-white hover:bg-white/10 mb-6"
//           >
//             <ArrowLeft className="w-4 h-4 mr-2" />
//             Back to Contact Details
//           </Button>
//           <h1 className="text-3xl lg:text-4xl font-bold mb-2">
//             How would you like to send your items? - Step 2 of 2
//           </h1>
//           <p className="text-emerald-100">
//             Choose your preferred shipping method with BRM Metals
//           </p>
          
//           {/* Progress bar */}
//           <div className="mt-6">
//             <div className="flex items-center justify-between max-w-md">
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
//                   <CheckCircle className="w-6 h-6" />
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-200">Contact Details</span>
//               </div>
//               <div className="flex-1 h-1 bg-emerald-500 mx-4"></div>
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
//                   <span className="font-bold">2</span>
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-200">Shipping Method</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       <section className="py-12 bg-white">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             {/* Left Column - Order Summary */}
//             <div className="lg:col-span-1">
//               <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-4">
//                 <h2 className="text-xl font-bold text-emerald-900 mb-4 flex items-center">
//                   <Package className="w-5 h-5 mr-2 text-emerald-600" />
//                   Order Summary
//                 </h2>

//                 <div className="space-y-4">
//                   {/* Contact Info */}
//                   <div className="pb-4 border-b border-emerald-200">
//                     <h3 className="text-sm font-semibold text-emerald-900 mb-2">Contact Details</h3>
//                     <div className="text-sm text-emerald-700 space-y-1">
//                       <p>{step1Data.contactInfo.fullName}</p>
//                       <p>{step1Data.contactInfo.email}</p>
//                       <p>{step1Data.contactInfo.phone}</p>
//                     </div>
//                   </div>

//                   {/* Shipping Address */}
//                   <div className="pb-4 border-b border-emerald-200">
//                     <h3 className="text-sm font-semibold text-emerald-900 mb-2">Shipping Address</h3>
//                     <div className="text-sm text-emerald-700 space-y-1">
//                       <p>{step1Data.shippingAddress.address}</p>
//                       <p>{step1Data.shippingAddress.city}, {step1Data.shippingAddress.zipCode}</p>
//                       <p>{step1Data.shippingAddress.country}</p>
//                     </div>
//                   </div>

//                   {/* Items Summary */}
//                   <div>
//                     <h3 className="text-sm font-semibold text-emerald-900 mb-2">Items Value</h3>
//                     <div className="flex justify-between items-center">
//                       <span className="text-emerald-700">Estimated Value:</span>
//                       <span className="text-xl font-bold text-emerald-900">
//                         {formatCurrency(step1Data.requestData.totalValue)}
//                       </span>
//                     </div>
//                     <p className="text-xs text-emerald-600 mt-2">
//                       {step1Data.requestData.items.length} item(s)
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column - Shipping Methods */}
//             <div className="lg:col-span-2">
//               <form onSubmit={handleSubmit} className="space-y-6">
//                 {/* Shipping Method Selection */}
//                 <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <Truck className="w-5 h-5 mr-2 text-emerald-600" />
//                     Select Your Shipping Method
//                   </h2>

//                   <div className="space-y-4">
//                     {SHIPPING_METHODS.map((method) => {
//                       const Icon = method.icon;
//                       const isSelected = selectedMethod === method.id;
//                       return (
//                         <div
//                           key={method.id}
//                           onClick={() => setSelectedMethod(method.id)}
//                           className={`border-2 rounded-xl p-5 cursor-pointer transition-all duration-200 ${
//                             isSelected
//                               ? 'border-emerald-500 bg-emerald-50 shadow-md'
//                               : 'border-gray-200 hover:border-emerald-300 hover:shadow-sm'
//                           }`}
//                         >
//                           <div className="flex items-start justify-between">
//                             <div className="flex items-start gap-4">
//                               <div className={`p-3 rounded-lg ${
//                                 isSelected
//                                   ? 'bg-emerald-100 text-emerald-600'
//                                   : 'bg-gray-100 text-gray-600'
//                               }`}>
//                                 <Icon className="w-6 h-6" />
//                               </div>
//                               <div>
//                                 <div className="flex items-center gap-3">
//                                   <h3 className="font-bold text-lg text-emerald-900">
//                                     {method.name}
//                                   </h3>
//                                   {method.recommended && (
//                                     <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
//                                       RECOMMENDED
//                                     </span>
//                                   )}
//                                 </div>
//                                 <p className="text-emerald-700 font-medium mt-1">{method.description}</p>
//                                 <p className="text-gray-600 text-sm mt-1">{method.details}</p>
                                
//                                 {/* Features */}
//                                 <div className="mt-3 flex flex-wrap gap-2">
//                                   {method.features.map((feature, idx) => (
//                                     <span
//                                       key={idx}
//                                       className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
//                                     >
//                                       <CheckCircle className="w-3 h-3 text-emerald-500" />
//                                       {feature}
//                                     </span>
//                                   ))}
//                                 </div>
//                               </div>
//                             </div>
                            
//                             {/* Price and Radio */}
//                             <div className="flex flex-col items-end">
//                               <div className={`text-lg font-bold mb-2 ${
//                                 isSelected ? 'text-emerald-600' : 'text-gray-700'
//                               }`}>
//                                 {method.price}
//                               </div>
//                               <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
//                                 isSelected
//                                   ? 'border-emerald-500 bg-emerald-500'
//                                   : 'border-gray-300'
//                               }`}>
//                                 {isSelected && (
//                                   <div className="w-3 h-3 rounded-full bg-white"></div>
//                                 )}
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>

//                   {/* Selected Method Details */}
//                   {selectedShipping && (
//                     <div className="mt-6 p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
//                       <h3 className="font-bold text-emerald-900 mb-3 flex items-center gap-2">
//                         <CheckCircle className="w-5 h-5 text-emerald-600" />
//                         {selectedShipping.name} Selected
//                       </h3>
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
//                         {selectedShipping.features.map((feature, idx) => (
//                           <div key={idx} className="flex items-center gap-2 text-emerald-700">
//                             <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
//                             {feature}
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 {/* Collection Details (only for secure collection) */}
//                 {selectedMethod === 'secure_collection' && (
//                   <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                     <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                       <MapPin className="w-5 h-5 mr-2 text-emerald-600" />
//                       Collection Details
//                     </h2>

//                     <div className="space-y-6">
//                       {/* Same Address Toggle */}
//                       <div className="flex items-start space-x-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
//                         <input
//                           type="checkbox"
//                           id="sameAddress"
//                           checked={collectionDetails.sameAsContact}
//                           onChange={(e) => setCollectionDetails({
//                             ...collectionDetails,
//                             sameAsContact: e.target.checked,
//                             address: e.target.checked ? step1Data.shippingAddress.address : '',
//                             city: e.target.checked ? step1Data.shippingAddress.city : '',
//                             zipCode: e.target.checked ? step1Data.shippingAddress.zipCode : ''
//                           })}
//                           className="mt-1 text-emerald-600 focus:ring-emerald-500 border-emerald-300"
//                         />
//                         <label htmlFor="sameAddress" className="flex-1">
//                           <div className="font-bold text-emerald-900 mb-1">
//                             Collect from contact address
//                           </div>
//                           <div className="text-sm text-emerald-700">
//                             Use the address provided in step 1 for collection
//                           </div>
//                         </label>
//                       </div>

//                       {/* Alternate Collection Address */}
//                       {!collectionDetails.sameAsContact && (
//                         <div className="space-y-4 pt-4 border-t border-emerald-200">
//                           <h3 className="font-semibold text-emerald-900">Alternate Collection Address</h3>
                          
//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Collection Address *
//                             </label>
//                             <input
//                               type="text"
//                               required
//                               value={collectionDetails.address}
//                               onChange={(e) => setCollectionDetails({
//                                 ...collectionDetails,
//                                 address: e.target.value
//                               })}
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                               placeholder="Enter collection address"
//                             />
//                           </div>

//                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                             <div>
//                               <label className="block text-sm font-medium text-emerald-900 mb-2">
//                                 Town/City *
//                               </label>
//                               <input
//                                 type="text"
//                                 required
//                                 value={collectionDetails.city}
//                                 onChange={(e) => setCollectionDetails({
//                                   ...collectionDetails,
//                                   city: e.target.value
//                                 })}
//                                 className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                                 placeholder="Town or city"
//                               />
//                             </div>

//                             <div>
//                               <label className="block text-sm font-medium text-emerald-900 mb-2">
//                                 Postcode *
//                               </label>
//                               <input
//                                 type="text"
//                                 required
//                                 value={collectionDetails.zipCode}
//                                 onChange={(e) => setCollectionDetails({
//                                   ...collectionDetails,
//                                   zipCode: e.target.value
//                                 })}
//                                 className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                                 placeholder="Postcode"
//                               />
//                             </div>
//                           </div>

//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Preferred Collection Time
//                             </label>
//                             <select
//                               value={collectionDetails.preferredTime}
//                               onChange={(e) => setCollectionDetails({
//                                 ...collectionDetails,
//                                 preferredTime: e.target.value
//                               })}
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                             >
//                               <option value="anytime">Any Time (9am-5pm)</option>
//                               <option value="morning">Morning (9am-12pm)</option>
//                               <option value="afternoon">Afternoon (12pm-5pm)</option>
//                               <option value="specific">Specific Time (We'll call to arrange)</option>
//                             </select>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}

//                 {/* In-Person Details (only for in-person) */}
//                 {selectedMethod === 'in_person' && (
//                   <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                     <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                       <Building className="w-5 h-5 mr-2 text-emerald-600" />
//                       Visit Our BRM Metals Office
//                     </h2>

//                     <div className="space-y-4">
//                       <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
//                         <h3 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
//                           <MapPin className="w-5 h-5 text-emerald-600" />
//                           Office Address
//                         </h3>
//                         <div className="text-emerald-700">
//                           <p className="font-medium">BRM Metals Ltd</p>
                          
//                           <p>London </p>
//                           <p className="mt-2">
//                             <span className="font-medium">Opening Hours:</span> Mon-Fri 9am-5pm, Sat 10am-2pm
//                           </p>
//                         </div>
//                       </div>

//                       <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
//                         <h3 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
//                           <AlertCircle className="w-5 h-5 text-amber-600" />
//                           What to Bring
//                         </h3>
//                         <ul className="text-amber-800 space-y-1 text-sm">
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             Your items for valuation
//                           </li>
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             Valid photo ID (Passport or Driving License)
//                           </li>
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             Proof of address (if different from provided)
//                           </li>
//                           <li className="flex items-start gap-2">
//                             <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                             This reference number: BRM-{Date.now().toString().slice(-6)}
//                           </li>
//                         </ul>
//                       </div>

//                       <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
//                         <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
//                           <Phone className="w-5 h-5 text-blue-600" />
//                           Need Assistance?
//                         </h3>
//                         <p className="text-blue-800 text-sm">
//                           Call us at <span className="font-bold">020 7123 4567</span> to schedule an appointment or ask questions about your visit.
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {/* BRM Metals Guarantee */}
//                 <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 rounded-xl p-6 text-white">
//                   <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
//                     <Shield className="w-6 h-6 text-emerald-300" />
//                     BRM Metals Guarantee
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">Fully Insured</h4>
//                         <p className="text-sm text-emerald-200">Your items are insured from collection to payment</p>
//                       </div>
//                     </div>
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">Professional Assay</h4>
//                         <p className="text-sm text-emerald-200">Accurate valuation by certified professionals</p>
//                       </div>
//                     </div>
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">No Obligation</h4>
//                         <p className="text-sm text-emerald-200">Free returns if you're not satisfied</p>
//                       </div>
//                     </div>
//                     <div className="flex items-start gap-3">
//                       <CheckCircle className="w-5 h-5 text-emerald-300 flex-shrink-0 mt-0.5" />
//                       <div>
//                         <h4 className="font-bold text-emerald-100">Fast Payment</h4>
//                         <p className="text-sm text-emerald-200">Payment within 24 hours of acceptance</p>
//                       </div>
//                     </div>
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
//                     onClick={() => router.push('/sell/request')}
//                     className="flex-1"
//                   >
//                     <ArrowLeft className="w-4 h-4 mr-2" />
//                     Back to Contact Details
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
//                         Submitting Request...
//                       </>
//                     ) : (
//                       <>
//                         <CheckCircle className="w-4 h-4 mr-2" />
//                         Submit Sell Request
//                       </>
//                     )}
//                   </Button>
//                 </div>

//                 {/* Final Notice */}
//                 <div className="text-center text-sm text-gray-600">
//                   <p>By submitting, you agree to BRM Metals' <a href="/terms" className="text-emerald-600 hover:underline">Terms & Conditions</a> and confirm that you are the legal owner of these items.</p>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </section>
//     </MainLayout>
//   );
// }