'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Eye, Lock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function PrivacyPolicyPage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[40vh] flex items-center"
        style={{
          background: `
            linear-gradient(135deg, #0f172a 0%, #1e293b 20%, #0c4a6e 40%, #1e40af 60%, #1e293b 80%, #0f172a 100%),
            radial-gradient(ellipse at top right, rgba(234, 179, 8, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(59, 130, 246, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-blue-900/25"></div>
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="block bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent font-serif">
                Privacy Policy
              </span>
            </h1>
            <p className="text-xl text-slate-200 leading-relaxed max-w-3xl mx-auto">
              Your privacy is our priority. Learn how we protect and handle your personal information.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Policy Content */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="bg-gradient-to-r from-blue-50 to-gold-50 rounded-2xl p-8 mb-12 border border-gray-200">
              <div className="flex items-center mb-4">
                <Shield className="w-8 h-8 text-gold-600 mr-3" />
                <h2 className="text-2xl font-bold text-gray-900 m-0">Our Commitment to Privacy</h2>
              </div>
              <p className="text-gray-700 leading-relaxed m-0">
                BRM Metal is committed to protecting your privacy and ensuring the security of your personal information. 
                This Privacy Policy explains how we collect, use, and safeguard your data when you use our services.
              </p>
            </div>

            <div className="space-y-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center">
                  <Eye className="w-8 h-8 text-gold-600 mr-3" />
                  Information We Collect
                </h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">Personal Information</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span>Name, email address, phone number, and mailing address</span>
                      </li>
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span>Government-issued identification for account verification</span>
                      </li>
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span>Financial information for transactions and payments</span>
                      </li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">Usage Information</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span>Website usage data, including pages visited and time spent</span>
                      </li>
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span>Device information, IP address, and browser type</span>
                      </li>
                      <li className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span>Transaction history and trading preferences</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center">
                  <Lock className="w-8 h-8 text-gold-600 mr-3" />
                  How We Use Your Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    {
                      title: 'Account Management',
                      items: ['Account creation and verification', 'Customer support services', 'Security monitoring']
                    },
                    {
                      title: 'Transaction Processing',
                      items: ['Order fulfillment', 'Payment processing', 'Shipping and delivery']
                    },
                    {
                      title: 'Communication',
                      items: ['Service updates', 'Market insights', 'Promotional offers (with consent)']
                    },
                    {
                      title: 'Legal Compliance',
                      items: ['Regulatory requirements', 'Anti-money laundering', 'Tax reporting']
                    }
                  ].map((category, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">{category.title}</h3>
                      <ul className="space-y-2">
                        {category.items.map((item, idx) => (
                          <li key={idx} className="flex items-start text-sm">
                            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Data Security</h2>
                <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-8 border border-gray-200">
                  <p className="text-gray-700 leading-relaxed mb-6">
                    We implement industry-leading security measures to protect your personal information:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      {
                        title: 'Encryption',
                        description: 'All data is encrypted using AES-256 encryption standards'
                      },
                      {
                        title: 'Access Control',
                        description: 'Strict access controls and multi-factor authentication'
                      },
                      {
                        title: 'Monitoring',
                        description: '24/7 security monitoring and threat detection'
                      }
                    ].map((security, index) => (
                      <div key={index} className="text-center">
                        <div className="w-16 h-16 bg-gold-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Shield className="w-8 h-8 text-gold-600" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2">{security.title}</h3>
                        <p className="text-sm text-gray-600">{security.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Your Rights</h2>
                <div className="space-y-4">
                  {[
                    'Access: Request a copy of your personal data we hold',
                    'Correction: Request correction of inaccurate or incomplete data',
                    'Deletion: Request deletion of your personal data (subject to legal requirements)',
                    'Portability: Request transfer of your data to another service provider',
                    'Opt-out: Unsubscribe from marketing communications at any time'
                  ].map((right, index) => (
                    <div key={index} className="flex items-start p-4 bg-gray-50 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{right}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Contact Us</h2>
                <div className="bg-gradient-to-r from-gold-50 to-blue-50 rounded-xl p-8 border border-gray-200">
                  <p className="text-gray-700 leading-relaxed mb-4">
                    If you have questions about this Privacy Policy or wish to exercise your rights, please contact us:
                  </p>
                  <div className="space-y-2 text-gray-700">
                    <p><strong>Email:</strong> privacy@rajametal.com</p>
                    <p><strong>Phone:</strong> +1 (800) RAJA-METAL</p>
                    <p><strong>Mail:</strong> BRM Metal Privacy Officer, 123 Financial District, New York, NY 10004</p>
                  </div>
                </div>
              </div>

              <div className="text-center pt-8 border-t border-gray-200">
                <p className="text-gray-600 mb-6">
                  <strong>Last Updated:</strong> January 1, 2024
                </p>
                <Button variant="premium" asChild>
                  <Link href="/contact">
                    Contact Privacy Team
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
