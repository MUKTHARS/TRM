'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Bell, TrendingUp, Settings, CheckCircle, Smartphone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function PriceAlertsPage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="hero-section"
        style={{ backgroundColor: '#1a472a' }} // Dark Emerald Green background
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/15 via-transparent to-emerald-900/10"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Smart</span>
              <span 
                className="block bg-gradient-to-r from-amber-200 via-amber-100 to-white bg-clip-text text-transparent font-serif"
                style={{ color: 'transparent' }}
              >
                Price Alerts
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Never miss a trading opportunity. Set custom price alerts and get notified instantly 
              when precious metals reach your target prices.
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
                <Link href="/auth/register">
                  <Bell className="mr-2 w-5 h-5" />
                  Set Up Alerts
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
                  <TrendingUp className="mr-2 w-5 h-5" />
                  View Live Prices
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gradient-to-b from-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Alert Features
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Comprehensive price monitoring tools to help you make timely investment decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Bell,
                title: 'Custom Price Targets',
                description: 'Set specific price points for buy and sell alerts across all precious metals.',
                features: ['Multiple targets per metal', 'Percentage-based alerts', 'Historical price triggers']
              },
              {
                icon: Smartphone,
                title: 'Multi-Channel Notifications',
                description: 'Receive alerts via your preferred communication channels.',
                features: ['SMS notifications', 'Email alerts', 'Push notifications']
              },
              {
                icon: TrendingUp,
                title: 'Trend Analysis',
                description: 'Advanced alerts based on market trends and technical indicators.',
                features: ['Moving averages', 'Support/resistance levels', 'Volume indicators']
              },
              {
                icon: Settings,
                title: 'Customizable Settings',
                description: 'Fine-tune your alert preferences for optimal trading timing.',
                features: ['Frequency controls', 'Time zone settings', 'Alert priorities']
              },
              {
                icon: CheckCircle,
                title: 'Smart Filtering',
                description: 'Intelligent filtering to reduce noise and focus on important movements.',
                features: ['Minimum price changes', 'Time-based filters', 'Volatility thresholds']
              },
              {
                icon: Mail,
                title: 'Market Summaries',
                description: 'Daily and weekly market summary reports delivered to your inbox.',
                features: ['Daily summaries', 'Weekly reports', 'Monthly analysis']
              }
            ].map((feature, index) => (
              <div key={index} className="group">
                <div 
                  className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-50"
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

      {/* Alert Setup */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-6">Set Up Your First Alert</h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
              Get started with price alerts in just a few simple steps.
            </p>
          </div>

          <div 
            className="bg-gradient-to-br from-emerald-50 to-white rounded-3xl p-8 lg:p-12 shadow-xl"
            style={{ 
              border: '1px solid #d4eee1',
              backgroundColor: '#f0f9f5'
            }}
          >
            <form className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="metal" className="block text-sm font-semibold text-emerald-900 mb-2">
                    Select Metal
                  </label>
                  <select
                    id="metal"
                    name="metal"
                    className="w-full px-4 py-3 border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-900"
                    style={{ borderColor: '#10b981' }}
                  >
                    <option value="">Choose a metal</option>
                    <option value="gold">Gold</option>
                    <option value="silver">Silver</option>
                    <option value="platinum">Platinum</option>
                    <option value="palladium">Palladium</option>
                  </select>
                </div>
                
                <div>
                  <label htmlFor="alertType" className="block text-sm font-semibold text-emerald-900 mb-2">
                    Alert Type
                  </label>
                  <select
                    id="alertType"
                    name="alertType"
                    className="w-full px-4 py-3 border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-900"
                    style={{ borderColor: '#10b981' }}
                  >
                    <option value="">Select alert type</option>
                    <option value="above">Price Above</option>
                    <option value="below">Price Below</option>
                    <option value="change">Percentage Change</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="targetPrice" className="block text-sm font-semibold text-emerald-900 mb-2">
                    Target Price (£)
                  </label>
                  <input
                    type="number"
                    id="targetPrice"
                    name="targetPrice"
                    step="0.01"
                    className="w-full px-4 py-3 border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-900"
                    placeholder="Enter target price in EUR"
                    style={{ borderColor: '#10b981' }}
                  />
                </div>
                
                <div>
                  <label htmlFor="notification" className="block text-sm font-semibold text-emerald-900 mb-2">
                    Notification Method
                  </label>
                  <select
                    id="notification"
                    name="notification"
                    className="w-full px-4 py-3 border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-900"
                    style={{ borderColor: '#10b981' }}
                  >
                    <option value="">Select method</option>
                    <option value="email">Email</option>
                    <option value="sms">SMS</option>
                    <option value="push">Push Notification</option>
                    <option value="all">All Methods</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-semibold text-emerald-900 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  className="w-full px-4 py-3 border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-900"
                  placeholder="Add notes about this alert..."
                  style={{ borderColor: '#10b981' }}
                ></textarea>
              </div>

              <div className="text-center">
                <Button 
                  size="xl" 
                  style={{ 
                    backgroundColor: '#d4af37', // Gold
                    color: '#1a472a' // Emerald Green text
                  }}
                  className="group shadow-lg hover:bg-amber-500"
                >
                  <Bell className="mr-2 w-5 h-5" />
                  Create Alert
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-32 relative text-white overflow-hidden"
        style={{ backgroundColor: '#1a472a' }} // Dark Emerald Green
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Start Getting Price Alerts Today
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Don't miss out on market opportunities. Set up your price alerts and stay ahead of the market.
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
                <Link href="/auth/register">
                  <Bell className="mr-2 w-5 h-5" />
                  Create Free Account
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
                  <TrendingUp className="mr-2 w-5 h-5" />
                  View Current Prices
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}