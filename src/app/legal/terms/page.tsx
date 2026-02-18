'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileText, Scale, AlertTriangle, CheckCircle, ShoppingCart, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function TermsOfServicePage() {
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
                Terms of Service
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              Please read these terms carefully before using our precious metals trading platform.
            </p>
          </div>
        </div>
      </section>

      {/* Terms Content */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl p-8 mb-12 border border-emerald-100">
              <div className="flex items-center mb-4">
                <Scale className="w-8 h-8 text-amber-500 mr-3" />
                <h2 className="text-2xl font-bold text-emerald-900 m-0">Agreement Overview</h2>
              </div>
              <p className="text-emerald-800 leading-relaxed m-0">
                By accessing and using BRM Metal's services, you agree to be bound by these Terms of Service. 
                These terms govern your use of our platform and all related services.
              </p>
            </div>

            {/* Service Selection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              <Link href="/legal/terms/purchase" className="group">
                <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-8 border border-emerald-200 hover:border-amber-400 transition-all duration-300 hover:shadow-xl">
                  <div className="flex items-center mb-4">
                    <ShoppingCart className="w-10 h-10 text-amber-500 mr-3" />
                    <h3 className="text-2xl font-bold text-emerald-900">Purchase Terms</h3>
                  </div>
                  <p className="text-emerald-700 mb-6">
                    Terms and conditions for purchasing precious metals from BRM Metals. Including ordering, delivery, 
                    payment, and returns policies.
                  </p>
                  <div className="flex items-center text-amber-600 group-hover:text-amber-700 font-semibold">
                    View Purchase Terms
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>

              <Link href="/legal/terms/sell" className="group">
                <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-8 border border-emerald-200 hover:border-amber-400 transition-all duration-300 hover:shadow-xl">
                  <div className="flex items-center mb-4">
                    <DollarSign className="w-10 h-10 text-amber-500 mr-3" />
                    <h3 className="text-2xl font-bold text-emerald-900">Selling Terms</h3>
                  </div>
                  <p className="text-emerald-700 mb-6">
                    Terms and conditions for selling precious metals to BRM Metals. Including valuation, shipping,
                    payment, and processing policies.
                  </p>
                  <div className="flex items-center text-amber-600 group-hover:text-amber-700 font-semibold">
                    View Selling Terms
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </div>

            <div className="space-y-12">
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <FileText className="w-8 h-8 text-amber-500 mr-3" />
                  Service Description
                </h2>
                <div className="bg-white rounded-xl p-6 mb-6 border border-emerald-100">
                  <p className="text-emerald-800 leading-relaxed mb-4">
                    BRM Metal provides precious metals trading, storage, and consultation services through our digital platform. Our services include:
                  </p>
                  <ul className="space-y-2">
                    {[
                      'Online precious metals trading platform',
                      'Secure storage facilities for precious metals',
                      'Investment consultation and advisory services',
                      'Market analysis and pricing information',
                      'Refining and authentication services'
                    ].map((service, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-emerald-800">{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Account Registration</h2>
                <div className="space-y-4">
                  <p className="text-emerald-800 leading-relaxed">
                    To use our services, you must create an account and provide accurate, complete information. You are responsible for:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      'Maintaining account security',
                      'Providing accurate information',
                      'Complying with verification requirements',
                      'Notifying us of unauthorized access'
                    ].map((responsibility, index) => (
                      <div key={index} className="flex items-start p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                        <CheckCircle className="w-5 h-5 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-emerald-800">{responsibility}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Trading Terms</h2>
                <div className="bg-gradient-to-r from-amber-50 to-white rounded-xl p-6 border border-amber-100 mb-6">
                  <div className="flex items-center mb-4">
                    <AlertTriangle className="w-6 h-6 text-amber-600 mr-3" />
                    <h3 className="text-lg font-semibold text-emerald-900 m-0">Investment Risk Disclosure</h3>
                  </div>
                  <p className="text-emerald-800 leading-relaxed m-0">
                    Precious metals trading involves significant risk. Prices can fluctuate rapidly, and you may lose money. 
                    Past performance does not guarantee future results.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-emerald-900">Trading Rules</h3>
                  <ul className="space-y-3">
                    {[
                      'All trades are final once executed',
                      'Minimum order amounts may apply',
                      'Pricing is based on real-time market rates',
                      'Settlement times vary by transaction type',
                      'Storage fees apply to held metals'
                    ].map((rule, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-emerald-800">{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Prohibited Activities</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100">
                  <p className="text-emerald-800 leading-relaxed mb-4">
                    The following activities are strictly prohibited:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      'Money laundering or illegal activities',
                      'Providing false or misleading information',
                      'Attempting to manipulate markets',
                      'Unauthorized access to accounts',
                      'Violating applicable laws or regulations',
                      'Interfering with platform operations'
                    ].map((prohibition, index) => (
                      <div key={index} className="flex items-start">
                        <AlertTriangle className="w-5 h-5 text-amber-600 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-emerald-800">{prohibition}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Fees and Payments</h2>
                <div className="space-y-6">
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-lg font-semibold text-emerald-900 mb-4">Fee Structure</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { type: 'Trading Fees', description: 'Competitive spreads on all transactions' },
                        { type: 'Storage Fees', description: 'Monthly fees for secure storage' },
                        { type: 'Processing Fees', description: 'Fees for special services' }
                      ].map((fee, index) => (
                        <div key={index} className="text-center p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                          <h4 className="font-semibold text-emerald-900 mb-2">{fee.type}</h4>
                          <p className="text-sm text-emerald-700">{fee.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Limitation of Liability</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100">
                  <p className="text-emerald-800 leading-relaxed mb-4">
                    BRM Metal's liability is limited to the maximum extent permitted by law. We are not liable for:
                  </p>
                  <ul className="space-y-2">
                    {[
                      'Market fluctuations or investment losses',
                      'Technical issues or system downtime',
                      'Third-party actions or services',
                      'Force majeure events'
                    ].map((limitation, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-emerald-800">{limitation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Termination</h2>
                <div className="space-y-4">
                  <p className="text-emerald-800 leading-relaxed">
                    Either party may terminate this agreement with proper notice. Upon termination:
                  </p>
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <ul className="space-y-2">
                      {[
                        'Your account access will be suspended',
                        'Outstanding obligations must be fulfilled',
                        'Stored metals can be retrieved or sold',
                        'Final settlements will be processed'
                      ].map((term, index) => (
                        <li key={index} className="flex items-start">
                          <CheckCircle className="w-5 h-5 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{term}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Governing Law</h2>
                <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-6 border border-emerald-100">
                  <p className="text-emerald-800 leading-relaxed">
                    These terms are governed by the laws of England and Wales. Any disputes will be resolved through 
                    binding arbitration in London, UK. By using our services, you consent to this jurisdiction.
                  </p>
                </div>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 2024
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="premium" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                    <Link href="/contact">
                      Contact Legal Team
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                    <Link href="/legal/privacy">
                      View Privacy Policy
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