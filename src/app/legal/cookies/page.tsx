'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Cookie, Settings, Shield, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function CookiePolicyPage() {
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
                Cookie Policy
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              Learn how we use cookies to enhance your experience on our platform.
            </p>
          </div>
        </div>
      </section>

      {/* Cookie Policy Content */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl p-8 mb-12 border border-emerald-100">
              <div className="flex items-center mb-4">
                <Cookie className="w-8 h-8 text-amber-500 mr-3" />
                <h2 className="text-2xl font-bold text-emerald-900 m-0">What Are Cookies?</h2>
              </div>
              <p className="text-emerald-800 leading-relaxed m-0">
                Cookies are small text files stored on your device when you visit our website. 
                They help us provide you with a better, faster, and safer experience.
              </p>
            </div>

            <div className="space-y-12">
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <Settings className="w-8 h-8 text-amber-500 mr-3" />
                  Types of Cookies We Use
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    {
                      title: 'Essential Cookies',
                      description: 'Required for basic website functionality',
                      examples: ['Login sessions', 'Security features', 'Shopping cart'],
                      required: true
                    },
                    {
                      title: 'Performance Cookies',
                      description: 'Help us understand how visitors use our site',
                      examples: ['Page views', 'Traffic sources', 'Error tracking'],
                      required: false
                    },
                    {
                      title: 'Functional Cookies',
                      description: 'Remember your preferences and settings',
                      examples: ['Language preferences', 'Display settings', 'Form data'],
                      required: false
                    },
                    {
                      title: 'Marketing Cookies',
                      description: 'Used to deliver relevant advertisements',
                      examples: ['Ad targeting', 'Campaign tracking', 'Social media'],
                      required: false
                    }
                  ].map((cookieType, index) => (
                    <div key={index} className={`rounded-xl p-6 border-2 ${cookieType.required ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-emerald-100'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-emerald-900">{cookieType.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          cookieType.required ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {cookieType.required ? 'Required' : 'Optional'}
                        </span>
                      </div>
                      <p className="text-emerald-800 mb-4">{cookieType.description}</p>
                      <div>
                        <h4 className="font-medium text-emerald-900 mb-2">Examples:</h4>
                        <ul className="space-y-1">
                          {cookieType.examples.map((example, idx) => (
                            <li key={idx} className="flex items-center text-sm text-emerald-700">
                              <CheckCircle className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
                              {example}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">How We Use Cookies</h2>
                <div className="space-y-6">
                  {[
                    {
                      purpose: 'Authentication & Security',
                      description: 'Keep you logged in securely and protect against fraud',
                      duration: 'Session or up to 30 days'
                    },
                    {
                      purpose: 'Site Performance',
                      description: 'Monitor site performance and identify technical issues',
                      duration: 'Up to 2 years'
                    },
                    {
                      purpose: 'User Experience',
                      description: 'Remember your preferences and customize your experience',
                      duration: 'Up to 1 year'
                    },
                    {
                      purpose: 'Analytics',
                      description: 'Understand how users interact with our platform',
                      duration: 'Up to 2 years'
                    }
                  ].map((usage, index) => (
                    <div key={index} className="bg-white rounded-xl p-6 border border-emerald-100">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                        <h3 className="text-lg font-semibold text-emerald-900">{usage.purpose}</h3>
                        <span className="text-sm text-emerald-600 mt-1 md:mt-0">{usage.duration}</span>
                      </div>
                      <p className="text-emerald-800">{usage.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Managing Your Cookie Preferences</h2>
                <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-8 border border-emerald-100">
                  <p className="text-emerald-800 leading-relaxed mb-6">
                    You have control over which cookies you accept. Here are your options:
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-emerald-900 mb-4">Browser Settings</h3>
                      <ul className="space-y-2">
                        {[
                          'Block all cookies',
                          'Block third-party cookies only',
                          'Delete cookies when browser closes',
                          'Manage cookies by website'
                        ].map((option, index) => (
                          <li key={index} className="flex items-start text-sm">
                            <CheckCircle className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                            <span className="text-emerald-800">{option}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-semibold text-emerald-900 mb-4">Our Cookie Banner</h3>
                      <ul className="space-y-2">
                        {[
                          'Accept all cookies',
                          'Accept only essential cookies',
                          'Customize cookie preferences',
                          'Change settings anytime'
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
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Third-Party Cookies</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 mb-6">
                  <p className="text-emerald-800 leading-relaxed">
                    Some cookies are set by third-party services that appear on our pages. We don't control these cookies, 
                    but they may be used for analytics, advertising, or social media features.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-emerald-900">Common Third-Party Services:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { service: 'Google Analytics', purpose: 'Website analytics' },
                      { service: 'Social Media', purpose: 'Social sharing buttons' },
                      { service: 'Payment Processors', purpose: 'Secure transactions' }
                    ].map((service, index) => (
                      <div key={index} className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 text-center">
                        <h4 className="font-semibold text-emerald-900 mb-2">{service.service}</h4>
                        <p className="text-sm text-emerald-700">{service.purpose}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">Updates to This Policy</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100">
                  <p className="text-emerald-800 leading-relaxed">
                    We may update this Cookie Policy from time to time to reflect changes in our practices or for legal reasons. 
                    We'll notify you of any significant changes by posting the updated policy on our website and updating the 
                    "Last Updated" date below.
                  </p>
                </div>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 1, 2024
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="premium" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                    <Link href="/contact">
                      Contact Us About Cookies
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