'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Users, Globe, CheckCircle, Award, Target, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import ErrorBoundary from '@/components/shared/ErrorBoundary';

export default function PartnershipsPage() {

  const partnerships = [
    {
      icon: Globe,
      title: 'Distribution Partners',
      description: 'Expand our reach through your established distribution networks.',
      benefits: ['Revenue sharing', 'Marketing support', 'Training programs']
    },
    {
      icon: Award,
      title: 'Technology Partners',
      description: 'Integrate your technology solutions with our trading platform.',
      benefits: ['API access', 'Co-development', 'Joint marketing']
    },
    {
      icon: Users,
      title: 'Financial Advisors',
      description: 'Offer precious metals investments to your client portfolio.',
      benefits: ['Client resources', 'Training materials', 'Dedicated support']
    },
    {
      icon: UserPlus,
      title: 'Strategic Alliances',
      description: 'Long-term partnerships for market expansion and innovation.',
      benefits: ['Joint ventures', 'Shared resources', 'Market development']
    },
    {
      icon: CheckCircle,
      title: 'Certified Dealers',
      description: 'Become an authorized dealer of BRM Metal products.',
      benefits: ['Exclusive territories', 'Dealer pricing', 'Marketing materials']
    }
  ];

  const categories = [
    {
      category: 'Refineries',
      description: 'Leading precious metals refineries worldwide',
      count: '15+ Partners'
    },
    {
      category: 'Financial Institutions',
      description: 'Banks and financial service providers',
      count: '25+ Partners'
    },
    {
      category: 'Technology Providers',
      description: 'Cutting-edge fintech and security solutions',
      count: '10+ Partners'
    }
  ];

  const benefits = [
    {
      title: 'Industry Expertise',
      description: '28+ years of experience in precious metals trading and investment.'
    },
    {
      title: 'Proven Track Record',
      description: '$2B+ in precious metals traded with 99.9% customer satisfaction.'
    },
    {
      title: 'Technology Platform',
      description: 'State-of-the-art trading platform with robust API capabilities.'
    },
    {
      title: 'Global Reach',
      description: 'Established presence in major markets worldwide.'
    }
  ];

  const processSteps = [
    'Initial consultation and needs assessment',
    'Partnership proposal and terms discussion',
    'Due diligence and compliance review',
    'Agreement execution and onboarding',
    'Training and support implementation',
    'Ongoing relationship management'
  ];

  return (
    <ErrorBoundary>
      <MainLayout>
        {/* Hero Section */}
        <section
          className="relative text-white overflow-hidden min-h-[55vh] flex items-center"
          style={{
            background: `
              linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
              radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
              radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
            `
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-800/15 via-transparent to-emerald-900/10"></div>
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                <span className="text-white block mb-2 drop-shadow-lg">Strategic</span>
                <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                  Partnerships
                </span>
              </h1>
              <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
                Join forces with BRM Metal to expand your business opportunities in the precious metals industry. 
                Together, we can achieve more.
              </p>
            </div>
          </div>
        </section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-emerald-900 mb-2">Partnerships</h1>
            <p className="text-emerald-800">We collaborate with industry leaders to deliver the best value and service to our customers.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Example partners */}
            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 flex flex-col items-center">
              <img src="/images/partner1.png" alt="Partner 1" className="w-24 h-24 mb-4" />
              <h2 className="text-lg font-semibold text-emerald-900 mb-2">Gold Refiners Inc.</h2>
              <p className="text-emerald-700 text-center">Leading gold refinery with global operations and sustainable practices.</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 flex flex-col items-center">
              <img src="/images/partner2.png" alt="Partner 2" className="w-24 h-24 mb-4" />
              <h2 className="text-lg font-semibold text-emerald-900 mb-2">Silver Traders Ltd.</h2>
              <p className="text-emerald-700 text-center">Trusted silver trading partner with decades of experience.</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6 flex flex-col items-center">
              <img src="/images/partner3.png" alt="Partner 3" className="w-24 h-24 mb-4" />
              <h2 className="text-lg font-semibold text-emerald-900 mb-2">Platinum Vault</h2>
              <p className="text-emerald-700 text-center">Secure platinum storage and logistics solutions.</p>
            </div>
          </div>
        </div>
        {/* Partnership Types */}
        <section className="py-16 bg-gradient-to-b from-white to-emerald-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {partnerships.map((partnership, index) => (
                <div key={index} className="group">
                  <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-100">
                    <partnership.icon className="w-8 h-8 text-amber-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-emerald-900 mb-3 text-center">{partnership.title}</h3>
                    <p className="text-emerald-700 text-center leading-relaxed mb-4">{partnership.description}</p>
                    <ul className="space-y-2">
                      {partnership.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-center text-sm text-emerald-800 justify-center">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        {/* Categories */}
        <section className="py-16 bg-gradient-to-b from-white to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {categories.map((category, index) => (
                <div key={index} className="bg-gradient-to-br from-amber-50 to-white rounded-2xl p-8 shadow-lg border border-amber-100 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <UserPlus className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-emerald-900 mb-3">{category.category}</h3>
                  <p className="text-emerald-700 mb-4">{category.description}</p>
                  <p className="text-emerald-900 font-semibold">{category.count}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        {/* Benefits */}
        <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
                Partnership Benefits
              </h2>
              <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
                Why choose BRM Metal as your strategic partner in precious metals.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-3xl font-bold text-emerald-900 mb-8">What We Offer</h3>
                <div className="space-y-6">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start space-x-4">
                      <div className="w-2 h-2 bg-amber-500 rounded-full mt-3 flex-shrink-0"></div>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">{benefit.title}</h4>
                        <p className="text-emerald-700 leading-relaxed">{benefit.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-8 shadow-xl border border-emerald-100">
                <h3 className="text-2xl font-bold text-emerald-900 mb-6 text-center">Partnership Process</h3>
                <div className="space-y-4">
                  {processSteps.map((step, index) => (
                    <div key={index} className="flex items-center p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                      <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0 shadow-sm">
                        <span className="text-white font-semibold text-sm">{index + 1}</span>
                      </div>
                      <span className="text-emerald-800">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* CTA Section */}
        <section
          className="py-32 relative text-white overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
              radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
              radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
            `
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                Ready to Partner With Us?
              </h2>
              <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
                Let's explore how we can work together to create mutual success in the precious metals industry.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Button size="xl" variant="secondary" className="bg-amber-500 text-white hover:bg-amber-600 shadow-lg" asChild>
                  <Link href="/contact">
                    <UserPlus className="mr-2 w-5 h-5" />
                    Start Partnership Discussion
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button size="xl" variant="outline" className="border-amber-200 text-white hover:bg-emerald-700 hover:text-white" asChild>
                  <Link href="/about">
                    <Users className="mr-2 w-5 h-5" />
                    Learn More About Us
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </MainLayout>
    </ErrorBoundary>
  );
}