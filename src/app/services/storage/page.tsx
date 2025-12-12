'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Lock, Eye, CheckCircle, Archive, Camera, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function StoragePage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[55vh] flex items-center"
        style={{ backgroundColor: '#1a472a' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/15 via-transparent to-emerald-900/10"></div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Ultra-Secure</span>
              <span 
                className="block bg-gradient-to-r from-amber-200 via-amber-100 to-white bg-clip-text text-transparent font-serif"
                style={{ color: 'transparent' }}
              >
                Precious Metals Storage
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-emerald-100 leading-relaxed max-w-4xl mx-auto mb-8">
              Protect your precious metals investments with our state-of-the-art secure storage facilities. 
              Bank-level security with 24/7 monitoring and full insurance coverage.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="xl" 
                style={{ 
                  backgroundColor: '#d4af37', // Gold
                  color: '#1a472a' // Emerald Green text
                }}
                className="group shadow-2xl hover:bg-amber-500" 
                asChild
              >
                <Link href="/contact">
                  <Archive className="mr-2 w-5 h-5" />
                  Reserve Storage
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button 
                size="xl" 
                style={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white'
                }}
                className="hover:bg-white/20 border backdrop-blur-sm" 
                asChild
              >
                <Link href="/pricing">
                  <Shield className="mr-2 w-5 h-5" />
                  View Pricing
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Why Choose Our Storage?
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Industry-leading security measures and comprehensive insurance protection 
              for complete peace of mind.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Bank-Level Security',
                description: 'Multi-layered security systems with biometric access controls.',
                features: ['Biometric Access', 'Armed Guards', 'Motion Sensors']
              },
              {
                icon: Camera,
                title: '24/7 Monitoring',
                description: 'Round-the-clock surveillance with real-time alerts and monitoring.',
                features: ['Live Surveillance', 'Alert Systems', 'Remote Monitoring']
              },
              {
                icon: Lock,
                title: 'Private Archives',
                description: 'Individual secure vaults with personalized access codes.',
                features: ['Private Access', 'Custom Sizes', 'Personal Keys']
              },
              {
                icon: Eye,
                title: 'Full Transparency',
                description: 'Complete visibility into your stored assets with detailed reporting.',
                features: ['Asset Tracking', 'Regular Reports', 'Online Access']
              },
              {
                icon: Archive,
                title: 'Climate Controlled',
                description: 'Optimal storage conditions to preserve your precious metals.',
                features: ['Temperature Control', 'Humidity Control', 'Air Filtration']
              },
              {
                icon: Clock,
                title: 'Flexible Access',
                description: 'Convenient access hours with appointment scheduling available.',
                features: ['Extended Hours', 'Appointments', 'Quick Access']
              }
            ].map((feature, index) => (
              <div key={index} className="group">
                <div 
                  className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-100"
                  style={{ borderColor: '#d4eee1' }}
                >
                  <div 
                    className="w-16 h-16 bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300"
                  >
                    <feature.icon className="w-8 h-8 text-amber-200" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-3 text-center">{feature.title}</h3>
                  <p className="text-emerald-800 text-center leading-relaxed mb-4">{feature.description}</p>
                  <ul className="space-y-2">
                    {feature.features.map((item, idx) => (
                      <li key={idx} className="flex items-center text-sm text-emerald-700">
                        <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Storage Options */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Storage Options
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Choose from various storage solutions tailored to your investment needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Personal Archive',
                size: 'Small - Medium',
                description: 'Perfect for individual investors with moderate holdings.',
                features: ['Private Access', 'Individual Security', 'Flexible Terms'],
                price: 'Starting at £50/month'
              },
              {
                title: 'Premium Archive',
                size: 'Medium - Large',
                description: 'Ideal for serious investors with substantial portfolios.',
                features: ['Enhanced Security', 'Priority Access', 'Concierge Service'],
                price: 'Starting at £150/month',
                popular: true
              },
              {
                title: 'Institutional Archive',
                size: 'Large - Extra Large',
                description: 'Designed for institutions and high-net-worth individuals.',
                features: ['Maximum Security', 'Dedicated Support', 'Custom Solutions'],
                price: 'Custom Pricing'
              }
            ].map((option, index) => (
              <div key={index} className={`relative ${option.popular ? 'transform scale-105' : ''}`}>
                {option.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className={`bg-white rounded-2xl p-8 shadow-lg border-2 hover:shadow-2xl transition-all duration-300 ${
                  option.popular 
                    ? 'border-amber-400' 
                    : 'border-emerald-100'
                }`}>
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">{option.title}</h3>
                    <p className="text-emerald-800 font-semibold mb-2">{option.size}</p>
                    <p className="text-emerald-700 leading-relaxed">{option.description}</p>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {option.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-emerald-700">
                        <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="text-center">
                    <p className="text-2xl font-bold text-emerald-900 mb-4">{option.price}</p>
                    <Button 
                      style={{ 
                        backgroundColor: option.popular ? '#d4af37' : 'transparent',
                        color: option.popular ? '#1a472a' : '#1a472a',
                        borderColor: '#d4af37'
                      }}
                      className={`w-full ${option.popular ? 'hover:bg-amber-500' : 'hover:bg-emerald-50'}`}
                      asChild
                    >
                      <Link href="/contact">
                        Reserve Now
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-32 relative text-white overflow-hidden"
        style={{ backgroundColor: '#1a472a' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Secure Your Precious Metals Today
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Don't leave your valuable investments at risk. Reserve your secure storage space today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button 
                size="xl" 
                style={{ 
                  backgroundColor: '#d4af37', // Gold
                  color: '#1a472a' // Emerald Green text
                }}
                className="hover:bg-amber-500 shadow-lg" 
                asChild
              >
                <Link href="/contact">
                  <Archive className="mr-2 w-5 h-5" />
                  Reserve Storage Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button 
                size="xl" 
                style={{ 
                  borderColor: 'white',
                  color: 'white',
                  backgroundColor: 'transparent'
                }}
                className="hover:bg-white hover:text-emerald-900" 
                asChild
              >
                <Link href="/services">
                  <Shield className="mr-2 w-5 h-5" />
                  View All Services
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}