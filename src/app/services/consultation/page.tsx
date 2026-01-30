'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Users, TrendingUp, Award, CheckCircle, MessageCircle, Calendar, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function ConsultationPage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[55vh] flex items-center"
        style={{ backgroundColor: '#1a472a' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/15 via-transparent to-emerald-900/10"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Expert Investment</span>
              <span 
                className="block bg-gradient-to-r from-amber-200 via-amber-100 to-white bg-clip-text text-transparent font-serif"
                style={{ color: 'transparent' }}
              >
                Consultation Services
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-emerald-100 leading-relaxed max-w-4xl mx-auto mb-8">
              Get personalized investment advice from our certified precious metals experts. 
              Make informed decisions with professional guidance tailored to your financial goals.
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
                  <Calendar className="mr-2 w-5 h-5" />
                  Book Consultation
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
                  <Phone className="mr-2 w-5 h-5" />
                  Call Now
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
              Consultation Services
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Comprehensive investment guidance from portfolio planning to market analysis, 
              designed to maximize your precious metals investments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingUp,
                title: 'Portfolio Analysis',
                description: 'Comprehensive review of your current precious metals portfolio.',
                features: ['Risk Assessment', 'Performance Review', 'Optimization Strategies']
              },
              {
                icon: Award,
                title: 'Investment Strategy',
                description: 'Customized investment strategies based on your financial goals.',
                features: ['Goal Setting', 'Timeline Planning', 'Risk Management']
              },
              {
                icon: MessageCircle,
                title: 'Market Insights',
                description: 'Expert analysis of precious metals markets and trends.',
                features: ['Market Analysis', 'Price Forecasting', 'Trend Identification']
              },
              {
                icon: Users,
                title: 'Personal Guidance',
                description: 'One-on-one consultation with certified precious metals experts.',
                features: ['Individual Sessions', 'Personalized Advice', 'Follow-up Support']
              },
              {
                icon: Calendar,
                title: 'Regular Reviews',
                description: 'Ongoing portfolio monitoring and periodic strategy adjustments.',
                features: ['Monthly Reviews', 'Quarterly Reports', 'Strategy Updates']
              },
              {
                icon: Phone,
                title: '24/7 Support',
                description: 'Round-the-clock access to our investment advisory team.',
                features: ['Emergency Support', 'Market Alerts', 'Priority Access']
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

      {/* Consultation Packages */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Consultation Packages
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Choose the consultation package that best fits your investment needs and goals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Basic Consultation',
                duration: '1 Hour Session',
                description: 'Perfect for new investors looking to get started.',
                features: ['Portfolio Review', 'Basic Strategy', 'Q&A Session', 'Follow-up Email'],
                price: '£150'
              },
              {
                title: 'Premium Package',
                duration: '3 Month Program',
                description: 'Comprehensive guidance for serious investors.',
                features: ['Monthly Sessions', 'Detailed Reports', 'Market Updates', 'Priority Support', 'Strategy Adjustments'],
                price: '£750',
                popular: true
              },
              {
                title: 'Elite Advisory',
                duration: 'Ongoing Partnership',
                description: 'Full-service advisory for high-net-worth individuals.',
                features: ['Unlimited Consultations', 'Dedicated Advisor', 'Real-time Alerts', 'Custom Strategies', 'VIP Support'],
                price: 'Custom'
              }
            ].map((package_, index) => (
              <div key={index} className={`relative ${package_.popular ? 'transform scale-105' : ''}`}>
                {package_.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span 
                      className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-4 py-1 rounded-full text-sm font-semibold"
                    >
                      Most Popular
                    </span>
                  </div>
                )}
                <div className={`bg-white rounded-2xl p-8 shadow-lg border-2 hover:shadow-2xl transition-all duration-300 ${
                  package_.popular 
                    ? 'border-amber-400' 
                    : 'border-emerald-100'
                }`}>
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">{package_.title}</h3>
                    <p className="text-emerald-800 font-semibold mb-2">{package_.duration}</p>
                    <p className="text-emerald-700 leading-relaxed">{package_.description}</p>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {package_.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-emerald-700">
                        <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="text-center">
                    <p className="text-3xl font-bold text-emerald-900 mb-4">{package_.price}</p>
                    <Button 
                      style={{ 
                        backgroundColor: package_.popular ? '#d4af37' : 'transparent',
                        color: package_.popular ? '#1a472a' : '#1a472a',
                        borderColor: '#d4af37'
                      }}
                      className={`w-full ${package_.popular ? 'hover:bg-amber-500' : 'hover:bg-emerald-50'}`}
                      asChild
                    >
                      <Link href="/contact">
                        Book Now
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
              Ready to Optimize Your Portfolio?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Schedule your consultation today and take the first step towards maximizing your precious metals investments.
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
                  <Calendar className="mr-2 w-5 h-5" />
                  Book Free Consultation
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
                  <Users className="mr-2 w-5 h-5" />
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