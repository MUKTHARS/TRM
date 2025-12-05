'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, TrendingUp, Shield, Award, Users, BarChart3, Coins, Star, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function HomePage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 text-white overflow-hidden min-h-screen flex items-center">
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/20 via-transparent to-emerald-900/20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                <Star className="w-4 h-4 mr-2 text-amber-300" />
                <span className="text-sm font-medium text-emerald-100">Trusted by 50,000+ Investors</span>
              </div>

              <h1 className="text-4xl lg:text-7xl font-bold leading-tight">
                Your Gateway to
                <span className="block">
                  <span className="text-white">Precious</span>
                  <span 
                    className="bg-gradient-to-r from-amber-300 via-amber-200 to-white bg-clip-text text-transparent ml-3"
                  >
                    Metals
                  </span>
                </span>
                Investment
              </h1>
              
              <p className="text-xl lg:text-2xl text-emerald-100 leading-relaxed max-w-2xl">
                Build wealth with confidence through our secure, professional-grade precious metals trading platform. 
                Real-time pricing, expert insights, and institutional-level security.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-6">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-amber-300" />
                  <span className="text-sm text-emerald-100">Bank-Level Security</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-amber-300" />
                  <span className="text-sm text-emerald-100">Real-Time Pricing</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-amber-300" />
                  <span className="text-sm text-emerald-100">Expert Support</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button 
                  size="xl" 
                  style={{ 
                    backgroundColor: '#d4af37', // Gold
                    color: '#1a472a' // Emerald Green text
                  }}
                  className="group shadow-2xl hover:bg-amber-500" 
                  asChild
                >
                  <Link href="/auth/register">
                    <Users className="mr-2 w-5 h-5" />
                    Start Trading Now
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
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
                  <Link href="/pricing">
                    <BarChart3 className="mr-2 w-5 h-5" />
                    View Live Prices
                  </Link>
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white">Live Market Prices</h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-sm text-emerald-100">Live</span>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-r from-amber-400 to-amber-500">
                        <span className="text-xl">🥇</span>
                      </div>
                      <div>
                        <div className="font-semibold text-white">Gold</div>
                        <div className="text-sm text-emerald-100">Per Troy Ounce</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-white">$2,050.25</div>
                      <div className="text-sm flex items-center text-emerald-300">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +0.75%
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-r from-slate-300 to-slate-400">
                        <span className="text-xl">🥈</span>
                      </div>
                      <div>
                        <div className="font-semibold text-white">Silver</div>
                        <div className="text-sm text-emerald-100">Per Troy Ounce</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-white">$25.45</div>
                      <div className="text-sm flex items-center text-red-300">
                        <TrendingUp className="w-3 h-3 mr-1 rotate-180" />
                        -3.23%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white/20">
                  <Button 
                    style={{ 
                      borderColor: 'white',
                      color: 'white',
                      backgroundColor: 'transparent'
                    }}
                    className="w-full hover:bg-white hover:text-emerald-900" 
                    asChild
                  >
                    <Link href="/pricing">
                      View Detailed Charts
                      <BarChart3 className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Built for Serious Investors
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Our platform combines cutting-edge technology with decades of precious metals expertise 
              to deliver an unparalleled investment experience.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                title: 'Secure Trading',
                description: 'Bank-level security with SSL encryption and secure payment processing.',
              },
              {
                icon: TrendingUp,
                title: 'Real-Time Pricing',
                description: 'Live market prices updated every second from major exchanges.',
              },
              {
                icon: Award,
                title: 'Certified Quality',
                description: 'All products are authenticated and certified by recognized authorities.',
              },
              {
                icon: Users,
                title: 'Expert Support',
                description: '24/7 customer support from precious metals investment experts.',
              },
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
                  <p className="text-emerald-800 text-center leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Start Building Your
              <span className="block">Precious Metals Portfolio</span>
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Join thousands of smart investors who trust our platform for their precious metals investments. 
              Get started today with as little as $100.
            </p>
          </div>
          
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
              <Link href="/auth/register">
                <Users className="mr-2 w-5 h-5" />
                Start Investing Now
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
              <Link href="/pricing">
                <BarChart3 className="mr-2 w-5 h-5" />
                View Live Prices
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}