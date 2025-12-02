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
        style={{
          background: `
            linear-gradient(135deg, #0f172a 0%, #1e293b 20%, #0c4a6e 40%, #1e40af 60%, #1e293b 80%, #0f172a 100%),
            radial-gradient(ellipse at top right, rgba(234, 179, 8, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(59, 130, 246, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-blue-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-gold-900/15 via-transparent to-blue-900/10"></div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Ultra-Secure</span>
              <span className="block bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent font-serif">
                Precious Metals Storage
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-slate-200 leading-relaxed max-w-4xl mx-auto mb-8">
              Protect your precious metals investments with our state-of-the-art secure storage facilities. 
              Bank-level security with 24/7 monitoring and full insurance coverage.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href="/contact">
                  <Archive className="mr-2 w-5 h-5" />
                  Reserve Storage
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button size="xl" variant="professional" className="hover:bg-white/20 border border-white/20 backdrop-blur-sm" asChild>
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
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Why Choose Our Storage?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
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
                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-gray-100">
                  <div className="w-16 h-16 bg-gradient-to-br from-gold-400 to-gold-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">{feature.title}</h3>
                  <p className="text-gray-600 text-center leading-relaxed mb-4">{feature.description}</p>
                  <ul className="space-y-2">
                    {feature.features.map((item, idx) => (
                      <li key={idx} className="flex items-center text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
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
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Storage Options
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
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
                price: 'Starting at $50/month'
              },
              {
                title: 'Premium Archive',
                size: 'Medium - Large',
                description: 'Ideal for serious investors with substantial portfolios.',
                features: ['Enhanced Security', 'Priority Access', 'Concierge Service'],
                price: 'Starting at $150/month',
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
                    <span className="bg-gradient-to-r from-gold-400 to-gold-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className={`bg-white rounded-2xl p-8 shadow-lg border-2 ${option.popular ? 'border-gold-400' : 'border-gray-100'} hover:shadow-2xl transition-all duration-300`}>
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{option.title}</h3>
                    <p className="text-gold-600 font-semibold mb-2">{option.size}</p>
                    <p className="text-gray-600 leading-relaxed">{option.description}</p>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {option.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-gray-600">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900 mb-4">{option.price}</p>
                    <Button 
                      variant={option.popular ? "premium" : "outline"} 
                      className="w-full" 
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
        style={{
          background: `
            linear-gradient(135deg, #0f172a 0%, #1e293b 20%, #0c4a6e 40%, #1e40af 60%, #1e293b 80%, #0f172a 100%),
            radial-gradient(ellipse at top right, rgba(234, 179, 8, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(59, 130, 246, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-blue-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Secure Your Precious Metals Today
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Don't leave your valuable investments at risk. Reserve your secure storage space today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-white text-gold-600 hover:bg-gray-100 shadow-lg" asChild>
                <Link href="/contact">
                  <Archive className="mr-2 w-5 h-5" />
                  Reserve Storage Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button size="xl" variant="outline" className="border-white text-white hover:bg-white hover:text-gold-600" asChild>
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
