'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, RefreshCw, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function RefundPolicyPage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[40vh] flex items-center"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Refund Policy
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              Understanding our refund and return policies for precious metals transactions.
            </p>
          </div>
        </div>
      </section>

      {/* Refund Policy Content */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl p-8 mb-12 border border-emerald-100">
              <div className="flex items-center mb-4">
                <RefreshCw className="w-8 h-8 text-amber-500 mr-3" />
                <h2 className="text-2xl font-bold text-emerald-900 m-0">Our Commitment</h2>
              </div>
              <p className="text-emerald-800 leading-relaxed m-0">
                BRM Metal is committed to customer satisfaction. This policy outlines our refund and return procedures 
                for various services and products.
              </p>
            </div>

            <div className="space-y-12">
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Physical Precious Metals</h2>
                <div className="bg-amber-50 rounded-xl p-6 border border-amber-100 mb-6">
                  <div className="flex items-center mb-4">
                    <AlertCircle className="w-6 h-6 text-amber-600 mr-3" />
                    <h3 className="text-lg font-semibold text-emerald-900 m-0">Important Notice</h3>
                  </div>
                  <p className="text-emerald-800 leading-relaxed m-0">
                    Due to the nature of precious metals as commodities with fluctuating market values, 
                    all sales are generally final. However, we do offer returns under specific circumstances.
                  </p>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold text-emerald-900 mb-4">Return Eligibility</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                        <h4 className="font-semibold text-emerald-900 mb-2">Eligible for Return</h4>
                        <ul className="space-y-1 text-sm">
                          {[
                            'Damaged or defective products',
                            'Incorrect items shipped',
                            'Products not as described',
                            'Unopened sealed products (within 7 days)'
                          ].map((item, index) => (
                            <li key={index} className="flex items-start">
                              <CheckCircle className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span className="text-emerald-800">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                        <h4 className="font-semibold text-emerald-900 mb-2">Not Eligible</h4>
                        <ul className="space-y-1 text-sm">
                          {[
                            'Market price fluctuations',
                            'Change of mind after 7 days',
                            'Opened or handled products',
                            'Custom or personalized items'
                          ].map((item, index) => (
                            <li key={index} className="flex items-start">
                              <AlertCircle className="w-4 h-4 text-amber-600 mr-2 mt-0.5 flex-shrink-0" />
                              <span className="text-emerald-800">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Service Refunds</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      service: 'Storage Services',
                      policy: 'Prorated refunds for unused storage time',
                      timeframe: '30-day notice required'
                    },
                    {
                      service: 'Consultation Services',
                      policy: 'Full refund if cancelled 24 hours before appointment',
                      timeframe: '24-hour cancellation policy'
                    },
                    {
                      service: 'Refining Services',
                      policy: 'Refund available before processing begins',
                      timeframe: 'Before processing starts'
                    }
                  ].map((service, index) => (
                    <div key={index} className="bg-white rounded-xl p-6 border border-emerald-100">
                      <h3 className="text-lg font-semibold text-emerald-900 mb-3">{service.service}</h3>
                      <p className="text-emerald-800 mb-3">{service.policy}</p>
                      <p className="text-sm text-emerald-600 font-medium">{service.timeframe}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Return Process</h2>
                <div className="space-y-6">
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-lg font-semibold text-emerald-900 mb-4">How to Request a Return</h3>
                    <div className="space-y-3">
                      {[
                        'Contact our customer service team within the eligible timeframe',
                        'Provide your order number and reason for return',
                        'Receive return authorization and shipping instructions',
                        'Package items securely and ship using provided label',
                        'Refund processed within 5-7 business days after receipt'
                      ].map((step, index) => (
                        <div key={index} className="flex items-start">
                          <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0 shadow-sm">
                            <span className="text-white font-semibold text-sm">{index + 1}</span>
                          </div>
                          <span className="text-emerald-800">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Refund Methods</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-lg font-semibold text-emerald-900 mb-4">Original Payment Method</h3>
                    <p className="text-emerald-800 mb-4">
                      Refunds are typically processed to your original payment method:
                    </p>
                    <ul className="space-y-2">
                      {[
                        'Credit/Debit Cards: 3-5 business days',
                        'Bank Transfer: 5-7 business days',
                        'Cryptocurrency: 1-2 business days',
                        'Check: 7-10 business days'
                      ].map((method, index) => (
                        <li key={index} className="flex items-start text-sm">
                          <Clock className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{method}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-lg font-semibold text-emerald-900 mb-4">Alternative Options</h3>
                    <p className="text-emerald-800 mb-4">
                      In some cases, we may offer alternative refund methods:
                    </p>
                    <ul className="space-y-2">
                      {[
                        'Store credit for future purchases',
                        'Exchange for different products',
                        'Account credit for services',
                        'Precious metals equivalent value'
                      ].map((option, index) => (
                        <li key={index} className="flex items-start text-sm">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{option}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Contact Information</h2>
                <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-8 border border-emerald-100">
                  <p className="text-emerald-800 leading-relaxed mb-4">
                    For refund requests or questions about our return policy, please contact our customer service team:
                  </p>
                  <div className="space-y-2 text-emerald-800">
                    <p><strong className="text-emerald-900">Email:</strong> admin@titanforgemetals.co.uk</p>
                    <p><strong className="text-emerald-900">Phone:</strong> +1 (800) RAJA-METAL</p>
                    <p><strong className="text-emerald-900">Hours:</strong> Monday - Friday, 8:00 AM - 8:00 PM EST</p>
                  </div>
                </div>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 1, 2024
                </p>
                <Button variant="default" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                  <Link href="/contact">
                    Contact Customer Service
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}