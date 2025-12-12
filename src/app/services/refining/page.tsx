'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Award, Clock, CheckCircle, Recycle, Zap, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function RefiningPage() {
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
              <span className="text-white block mb-2 drop-shadow-lg">Professional</span>
              <span 
                className="block bg-gradient-to-r from-amber-200 via-amber-100 to-white bg-clip-text text-transparent font-serif"
                style={{ color: 'transparent' }}
              >
                Metals Refining
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-emerald-100 leading-relaxed max-w-4xl mx-auto mb-8">
              Transform your precious metals with our state-of-the-art refining services. 
              Get maximum value from your gold, silver, platinum, and palladium.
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
                  <Recycle className="mr-2 w-5 h-5" />
                  Get Quote Now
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

      {/* Services Section */}
      <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Our Refining Services
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Advanced refining technology combined with decades of expertise to deliver 
              the highest purity and maximum recovery rates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Recycle,
                title: 'Gold Refining',
                description: 'Professional gold refining services with up to 99.99% purity guarantee.',
                features: ['Fire Assay Testing', 'Chemical Analysis', 'Fast Processing']
              },
              {
                icon: Shield,
                title: 'Silver Recovery',
                description: 'Complete silver recovery from various sources including jewelry and electronics.',
                features: ['Electronic Scrap', 'Jewelry Recovery', 'Industrial Silver']
              },
              {
                icon: Award,
                title: 'Platinum Group',
                description: 'Specialized refining for platinum, palladium, and rhodium metals.',
                features: ['Catalytic Converters', 'Industrial Waste', 'Jewelry Refining']
              },
              {
                icon: Zap,
                title: 'Quick Processing',
                description: 'Fast turnaround times with transparent tracking throughout the process.',
                features: ['24-48 Hour Processing', 'Real-time Updates', 'Secure Handling']
              },
              {
                icon: Users,
                title: 'Expert Analysis',
                description: 'Professional assaying and analysis by certified precious metals experts.',
                features: ['Certified Testing', 'Detailed Reports', 'Quality Assurance']
              },
              {
                icon: Clock,
                title: 'Flexible Scheduling',
                description: 'Convenient pickup and drop-off services to fit your schedule.',
                features: ['Pickup Service', 'Flexible Hours', 'Secure Transport']
              }
            ].map((service, index) => (
              <div key={index} className="group">
                <div 
                  className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-100"
                  style={{ borderColor: '#d4eee1' }}
                >
                  <div 
                    className="w-16 h-16 bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300"
                  >
                    <service.icon className="w-8 h-8 text-amber-200" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-3 text-center">{service.title}</h3>
                  <p className="text-emerald-800 text-center leading-relaxed mb-4">{service.description}</p>
                  <ul className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm text-emerald-700">
                        <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Our Refining Process
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              A transparent, secure, and efficient process designed to maximize your returns.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Assessment',
                description: 'Professional evaluation and testing of your precious metals.'
              },
              {
                step: '02',
                title: 'Processing',
                description: 'Advanced refining using state-of-the-art equipment and techniques.'
              },
              {
                step: '03',
                title: 'Analysis',
                description: 'Detailed assay reports with certified purity measurements.'
              },
              {
                step: '04',
                title: 'Settlement',
                description: 'Fast payment or refined metal delivery based on your preference.'
              }
            ].map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl font-bold text-white">{step.step}</span>
                </div>
                <h3 className="text-xl font-bold text-emerald-900 mb-3">{step.title}</h3>
                <p className="text-emerald-800 leading-relaxed">{step.description}</p>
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
              Ready to Refine Your Metals?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Get a free quote today and discover the true value of your precious metals.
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
                  <Recycle className="mr-2 w-5 h-5" />
                  Get Free Quote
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