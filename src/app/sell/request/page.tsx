'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle,
  Package,
  Truck,
  Mail,
  Phone,
  FileText,
  DollarSign,
  AlertCircle,
  Loader2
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

export default function SellRequestPage() {
  const router = useRouter();
  const [requestData, setRequestData] = useState<SellRequestData | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    courierKitRequested: true,
    paymentMethod: 'bank_transfer',
    notes: ''
  });

  useEffect(() => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!requestData) {
      toast.error('No items to submit');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/sell-orders', {
        items: requestData.items.map(item => ({
          ...item,
          description: `Sell Item: ${item.metalType} ${item.form} (est. ${item.purity})`
        })),
        totalEstimatedValue: requestData.totalValue,
        contactInfo: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone
        },
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country
        },
        courierKitRequested: formData.courierKitRequested,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes
      });

      toast.success('Sell request submitted successfully!');
      sessionStorage.removeItem('sellRequestData');

      // Navigate to success page or dashboard
      setTimeout(() => {
        router.push('/account/sell-orders');
      }, 2000);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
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
      {/* Header */}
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
            Submit Your Sell Request
          </h1>
          <p className="text-emerald-100">
            Review your items and provide your contact information to proceed
          </p>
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
                    * Final value determined after evaluation
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-emerald-600" />
                    Contact Information
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="John Doe"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="john@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                </div>

                {/* <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <Truck className="w-5 h-5 mr-2 text-emerald-600" />
                    Shipping Address
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="123 Main Street"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-emerald-900 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                          placeholder="New York"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-emerald-900 mb-2">
                          State/Province *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                          placeholder="NY"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-emerald-900 mb-2">
                          ZIP Code *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.zipCode}
                          onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                          className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                          placeholder="10001"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Country *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="United States"
                      />
                    </div>
                  </div>
                </div> */}

                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
                    Payment & Shipping Options
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Preferred Payment Method *
                      </label>
                      <select
                        required
                        value={formData.paymentMethod}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                      >
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="paypal">PayPal</option>
                        <option value="check">Check by Mail</option>
                        <option value="cryptocurrency">Cryptocurrency</option>
                      </select>
                    </div>

                    <div className="flex items-start space-x-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <input
                        type="checkbox"
                        id="courierKit"
                        checked={formData.courierKitRequested}
                        onChange={(e) => setFormData({ ...formData, courierKitRequested: e.target.checked })}
                        className="mt-1 text-emerald-600 focus:ring-emerald-500 border-emerald-300"
                      />
                      <label htmlFor="courierKit" className="flex-1">
                        <div className="font-medium text-emerald-900 mb-1">
                          Request Free Courier Kit
                        </div>
                        <div className="text-sm text-emerald-700">
                          We'll send you a secure, insured shipping kit with prepaid labels. Free of charge!
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <label className="block text-sm font-medium text-emerald-900 mb-2">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                    placeholder="Any additional information about your items..."
                  />
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-amber-800">
                    <strong>Important:</strong> All values are estimates. Final payment will be determined after our professional evaluation. If you're not satisfied with our offer, we'll return your items at no cost.
                  </div>
                </div>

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
                      backgroundColor: '#d4af37', // Gold
                      color: '#1a472a' // Emerald Green text
                    }}
                    className="flex-1 hover:bg-amber-500"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Submit Request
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