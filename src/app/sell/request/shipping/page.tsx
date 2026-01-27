'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Truck,
  Shield,
  Clock,
  Package,
  AlertCircle,
  Loader2,
  CheckCircle,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

interface ShippingOption {
  id: string;
  name: string;
  description: string;
  estimatedDays: number;
  price: number;
  includes: string[];
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const shippingOptions: ShippingOption[] = [
  {
    id: 'SPECIAL_DELIVERY_24',
    name: 'Special Delivery Guaranteed by 9am',
    description: 'Next working day delivery with signature on delivery',
    estimatedDays: 1,
    price: 0,
    includes: [
      '✓ Free insured shipping up to £2,500',
      '✓ Signature on delivery required',
      '✓ Next working day delivery',
      '✓ Real-time tracking',
      '✓ Full compensation if lost or damaged',
    ],
    icon: Truck,
    badge: 'Recommended',
  },
  {
    id: 'SPECIAL_DELIVERY_48',
    name: 'Special Delivery Guaranteed by 9am (2-3 Days)',
    description: 'Guaranteed delivery within 2-3 working days',
    estimatedDays: 3,
    price: 0,
    includes: [
      '✓ Free insured shipping up to £2,500',
      '✓ Signature on delivery required',
      '✓ Guaranteed 2-3 day delivery',
      '✓ Real-time tracking',
      '✓ Full compensation if lost or damaged',
    ],
    icon: Package,
  },
  {
    id: 'TRACKED_24',
    name: 'Tracked 24® (1 working day)',
    description: 'Tracked delivery within 1 working day',
    estimatedDays: 1,
    price: 0,
    includes: [
      '✓ Free insured shipping up to £2,500',
      '✓ Next working day delivery',
      '✓ Online tracking',
      '✓ Proof of delivery',
    ],
    icon: Shield,
  },
];

interface StepData {
  requestData: any;
  contactInfo: any;
  shippingAddress: any;
  paymentMethod: any;
  bankDetails?: any;
  notes?: string;
}

export default function ShippingSelectionPage() {
  const router = useRouter();
  const [stepData, setStepData] = useState<StepData | null>(null);
  const [selectedShipping, setSelectedShipping] = useState<string>('SPECIAL_DELIVERY_24');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Load Step 1 data from sessionStorage
    const stored = sessionStorage.getItem('sellRequestStep1');
    if (stored) {
      try {
        setStepData(JSON.parse(stored));
      } catch (e) {
        toast.error('Invalid form data');
        router.push('/sell/request');
      }
    } else {
      toast.error('Please complete Step 1 first');
      router.push('/sell/request');
    }
  }, [router]);

  const handleContinue = async () => {
    if (!stepData) {
      toast.error('Form data missing');
      return;
    }

    setSubmitting(true);
    try {
      // Create sell order with complete data
      const sellOrderData = {
        metalType: stepData.requestData.items[0]?.metalType || 'GOLD',
        totalWeight: stepData.requestData.items[0]?.weight || 0,
        weightUnit: 'g',
        estimatedPurity: stepData.requestData.items[0]?.purity || '999',
        quotedPrice: stepData.requestData.totalValue,
        spotPriceAtQuote: stepData.requestData.items[0]?.estimatedValue || 0,
        shippingMethod: selectedShipping,
        // Additional fields would be mapped from stepData
      };

      // Post to create sell order
      const response = await apiClient.post('/sell-orders', {
        ...stepData.requestData,
        ...stepData.contactInfo,
        ...stepData.shippingAddress,
        shippingMethod: selectedShipping,
      });

      if (response.success) {
        const sellOrderId = response.data?.id;
        
        // Create shipment automatically after sell order is created
        if (sellOrderId) {
          await apiClient.post(`/shipments/sell-orders/${sellOrderId}`, {
            carrier: 'ROYAL_MAIL',
            serviceType: selectedShipping,
          });
        }

        toast.success('Shipment created successfully!');
        sessionStorage.removeItem('sellRequestStep1');
        router.push(`/account/sell-orders/${sellOrderId}`);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create shipment';
      toast.error(message);
      console.error('Shipment creation error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!stepData) {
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
      {/* Header */}
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/sell/request')}
            className="text-white hover:bg-white/10 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Step 1
          </Button>
          <h1 className="text-3xl lg:text-4xl font-bold mb-2">
            Choose Your Shipping Method - Step 2 of 3
          </h1>
          <p className="text-emerald-100">
            Select the best shipping option for your precious metals
          </p>

          {/* Progress bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between max-w-md">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold mb-2">
                  ✓
                </div>
                <span className="text-xs text-emerald-100">Contact Info</span>
              </div>
              <div className="flex-1 h-1 bg-emerald-500 mx-2"></div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-400 flex items-center justify-center text-emerald-900 font-bold mb-2">
                  2
                </div>
                <span className="text-xs text-emerald-100">Shipping</span>
              </div>
              <div className="flex-1 h-1 bg-emerald-700 mx-2"></div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center text-emerald-100 font-bold mb-2">
                  3
                </div>
                <span className="text-xs text-emerald-100">Summary</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Info Alert */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <strong>All shipments are fully insured</strong> up to £2,500 at no extra cost. We provide secure, tracked packaging and handle all shipping logistics. For items over £2,500, please contact support.
            </div>
          </div>

          {/* Shipping Options */}
          <div className="space-y-4 mb-8">
            {shippingOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedShipping === option.id;

              return (
                <div
                  key={option.id}
                  onClick={() => setSelectedShipping(option.id)}
                  className={`relative cursor-pointer rounded-xl border-2 p-6 transition-all duration-300 ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50 shadow-lg'
                      : 'border-emerald-200 bg-white hover:border-emerald-400 hover:shadow-md'
                  }`}
                >
                  {/* Badge */}
                  {option.badge && (
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-400 to-amber-500 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
                      {option.badge}
                    </div>
                  )}

                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className={`flex-shrink-0 p-3 rounded-lg ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-100 text-emerald-600'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-emerald-900">
                          {option.name}
                        </h3>
                        {isSelected && (
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        )}
                      </div>
                      <p className="text-sm text-emerald-700 mb-4">
                        {option.description}
                      </p>

                      {/* Features */}
                      <div className="space-y-2">
                        {option.includes.map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-emerald-800">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-600"></div>
                            {feature}
                          </div>
                        ))}
                      </div>

                      {/* Delivery time */}
                      <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-emerald-600">
                        <Clock className="w-4 h-4" />
                        {option.estimatedDays === 1
                          ? 'Next working day'
                          : `${option.estimatedDays} working days`}
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex-shrink-0 text-right">
                      <div className="text-2xl font-bold text-emerald-900">
                        {option.price === 0 ? 'FREE' : formatCurrency(option.price)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 mb-8">
            <h2 className="text-xl font-bold text-emerald-900 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-emerald-700">Items to ship:</span>
                <span className="font-semibold text-emerald-900">
                  {stepData.requestData.items.length} {stepData.requestData.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-700">Estimated value:</span>
                <span className="font-semibold text-emerald-900">
                  {formatCurrency(stepData.requestData.totalValue)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-700">Shipping method:</span>
                <span className="font-semibold text-emerald-900">
                  {shippingOptions.find((o) => o.id === selectedShipping)?.name}
                </span>
              </div>
              <div className="border-t border-emerald-200 pt-3 flex justify-between">
                <span className="text-emerald-700 font-semibold">Shipping cost:</span>
                <span className="text-xl font-bold text-emerald-900">
                  FREE (Fully Insured)
                </span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              type="button"
              variant="outline"
              style={{
                borderColor: '#d4af37',
                color: '#1a472a',
              }}
              onClick={() => router.push('/sell/request')}
              className="flex-1"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Step 1
            </Button>
            <Button
              type="button"
              disabled={submitting}
              style={{
                backgroundColor: '#d4af37',
                color: '#1a472a',
              }}
              className="flex-1 hover:bg-amber-500"
              onClick={handleContinue}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Shipment...
                </>
              ) : (
                <>
                  Continue to Summary
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-emerald-900 mb-6">Shipping FAQs</h2>
          <div className="space-y-4">
            <details className="group">
              <summary className="cursor-pointer font-semibold text-emerald-900 flex items-center gap-2">
                <span className="group-open:hidden">▶</span>
                <span className="hidden group-open:block">▼</span>
                How much does shipping cost?
              </summary>
              <p className="mt-2 text-emerald-800 ml-6">
                All shipping is completely free! We cover the full cost of insured shipping via Royal Mail Special Delivery.
              </p>
            </details>

            <details className="group">
              <summary className="cursor-pointer font-semibold text-emerald-900 flex items-center gap-2">
                <span className="group-open:hidden">▶</span>
                <span className="hidden group-open:block">▼</span>
                What's the insurance limit?
              </summary>
              <p className="mt-2 text-emerald-800 ml-6">
                Your shipment is automatically insured up to £50,000 at no extra cost. For higher values, please contact us.
              </p>
            </details>

            <details className="group">
              <summary className="cursor-pointer font-semibold text-emerald-900 flex items-center gap-2">
                <span className="group-open:hidden">▶</span>
                <span className="hidden group-open:block">▼</span>
                What if my package is lost or damaged?
              </summary>
              <p className="mt-2 text-emerald-800 ml-6">
                Every shipment is fully insured. If your package is lost or damaged, we'll file a claim and compensate you immediately.
              </p>
            </details>

            <details className="group">
              <summary className="cursor-pointer font-semibold text-emerald-900 flex items-center gap-2">
                <span className="group-open:hidden">▶</span>
                <span className="hidden group-open:block">▼</span>
                Can I track my shipment?
              </summary>
              <p className="mt-2 text-emerald-800 ml-6">
                Yes! You'll receive a tracking number and can follow your package in real-time through our portal or the Royal Mail website.
              </p>
            </details>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
