'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Truck, Package, Shield, CheckCircle, Clock, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function ShippingPolicyPage() {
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
                Shipping Policy
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              Secure, insured shipping for all your precious metals purchases.
            </p>
          </div>
        </div>
      </section>

      {/* Shipping Policy Content */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl p-8 mb-12 border border-emerald-100">
              <div className="flex items-center mb-4">
                <Truck className="w-8 h-8 text-amber-500 mr-3" />
                <h2 className="text-2xl font-bold text-emerald-900 m-0">Secure Delivery</h2>
              </div>
              <p className="text-emerald-800 leading-relaxed m-0">
                All precious metals shipments are fully insured and tracked from our facility to your door. 
                We use only trusted carriers with specialized precious metals handling experience.
              </p>
            </div>

            <div className="space-y-12">
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <Package className="w-8 h-8 text-amber-500 mr-3" />
                  Shipping Options
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      method: 'Standard Shipping',
                      time: '5-7 Business Days',
                      cost: 'Free on orders £1,000+',
                      features: ['Fully insured', 'Tracking included', 'Signature required']
                    },
                    {
                      method: 'Express Shipping',
                      time: '2-3 Business Days',
                      cost: '£25 flat rate',
                      features: ['Priority handling', 'Enhanced tracking', 'Adult signature']
                    },
                    {
                      method: 'Overnight Delivery',
                      time: 'Next Business Day',
                      cost: '£75 flat rate',
                      features: ['Expedited processing', 'Real-time tracking', 'Direct delivery']
                    }
                  ].map((option, index) => (
                    <div key={index} className="bg-white rounded-xl p-6 border border-emerald-100">
                      <h3 className="text-lg font-semibold text-emerald-900 mb-2">{option.method}</h3>
                      <p className="text-emerald-800 font-semibold mb-2">{option.time}</p>
                      <p className="text-emerald-800 mb-4">{option.cost}</p>
                      <ul className="space-y-2">
                        {option.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center text-sm text-emerald-700">
                            <CheckCircle className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">International Shipping</h2>
                <div className="bg-amber-50 rounded-xl p-6 border border-amber-100 mb-6">
                  <div className="flex items-center mb-4">
                    <Globe className="w-6 h-6 text-amber-600 mr-3" />
                    <h3 className="text-lg font-semibold text-emerald-900 m-0">Global Delivery</h3>
                  </div>
                  <p className="text-emerald-800 leading-relaxed m-0">
                    We ship to most countries worldwide. International shipping times and costs vary by destination. 
                    Additional customs duties and taxes may apply.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xl font-semibold text-emerald-900 mb-4">Shipping Zones</h3>
                    <div className="space-y-3">
                      {[
                        { zone: 'Zone 1 (North America)', time: '3-5 days', cost: '£50' },
                        { zone: 'Zone 2 (Europe)', time: '5-7 days', cost: '£75' },
                        { zone: 'Zone 3 (Asia Pacific)', time: '7-10 days', cost: '£100' },
                        { zone: 'Zone 4 (Other)', time: '10-14 days', cost: '£125' }
                      ].map((zone, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                          <div>
                            <p className="font-medium text-emerald-900">{zone.zone}</p>
                            <p className="text-sm text-emerald-700">{zone.time}</p>
                          </div>
                          <p className="font-semibold text-emerald-900">{zone.cost}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-emerald-900 mb-4">Important Notes</h3>
                    <ul className="space-y-2">
                      {[
                        'Customs duties are buyer responsibility',
                        'Some countries have import restrictions',
                        'Delivery times may vary during peak seasons',
                        'Tracking available for all international shipments'
                      ].map((note, index) => (
                        <li key={index} className="flex items-start text-sm">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Security & Insurance</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100">
                  <div className="flex items-center mb-4">
                    <Shield className="w-6 h-6 text-amber-500 mr-3" />
                    <h3 className="text-lg font-semibold text-emerald-900 m-0">Full Protection</h3>
                  </div>
                  <p className="text-emerald-800 leading-relaxed mb-4">
                    Every shipment is fully insured for its declared value and handled with the highest security standards:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      'Full insurance coverage',
                      'Tamper-evident packaging',
                      'Chain of custody tracking',
                      'Signature confirmation required',
                      'Discreet packaging options',
                      'Real-time GPS tracking'
                    ].map((security, index) => (
                      <div key={index} className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-amber-500 mr-3 flex-shrink-0" />
                        <span className="text-emerald-800">{security}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Sending Items to Us</h2>
                <div className="bg-amber-50 rounded-xl border border-amber-200 p-6 space-y-4">
                  <p className="text-amber-800 leading-relaxed">
                    Due to the high value of precious metals such as gold, silver, and other valuable items, BRM Metals Ltd strongly recommends that customers buy or sell precious metals <strong>in person whenever possible</strong>.
                  </p>
                  <div>
                    <p className="text-amber-900 font-semibold mb-2">Meeting in person allows customers to:</p>
                    <ul className="space-y-1">
                      {[
                        'Understand the true value of their precious metals',
                        'Receive a transparent explanation of pricing',
                        'Watch live testing and analysis using professional equipment such as XRF X-ray testing machines',
                        'Discuss results of melting tests or other verification methods, if required'
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-amber-800">
                          <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-amber-800 leading-relaxed">
                    If the quoted value of an item appears lower than expected, our team will be able to clearly explain the reason in person, ensuring full transparency and trust in the valuation process.
                  </p>
                  <div className="bg-white border border-amber-300 rounded-xl p-4">
                    <p className="text-amber-900 leading-relaxed mb-2">
                      <strong>Sending items by post?</strong> We strongly recommend using <strong>Royal Mail Special Delivery</strong> or another fully insured service. This provides protection and claim eligibility in the event of loss, theft, or damage during transit.
                    </p>
                    <p className="text-red-700 font-semibold text-sm">
                      BRM Metals Ltd cannot accept responsibility for parcels sent without appropriate insurance or secure delivery services.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Delivery Issues</h2>
                <div className="space-y-6">
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-lg font-semibold text-emerald-900 mb-4">What if my package is delayed or lost?</h3>
                    <p className="text-emerald-800 leading-relaxed mb-4">
                      While rare, shipping delays or losses can occur. Here's how we handle these situations:
                    </p>
                    <ul className="space-y-2">
                      {[
                        'Immediate investigation with carrier',
                        'Full insurance claim processing',
                        'Replacement shipment if needed',
                        'Regular updates on resolution progress'
                      ].map((action, index) => (
                        <li key={index} className="flex items-start">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 1, 2024
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="default" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                    <Link href="/contact">
                      Contact Shipping Team
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                    <Link href="/legal/refunds">
                      View Refund Policy
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}