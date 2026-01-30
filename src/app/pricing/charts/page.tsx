'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, TrendingUp, LineChart, CheckCircle, Calendar, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function PriceChartsPage() {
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
              <span className="text-white block mb-2 drop-shadow-lg">Interactive</span>
              <span 
                className="block bg-gradient-to-r from-amber-200 via-amber-100 to-white bg-clip-text text-transparent font-serif"
                style={{ color: 'transparent' }}
              >
                Price Charts
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Advanced charting tools with real-time data, technical indicators, and historical analysis 
              for informed trading decisions.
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
                  <LineChart className="mr-2 w-5 h-5" />
                  Access Charts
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
                  <BarChart3 className="mr-2 w-5 h-5" />
                  Live Prices
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Chart Features */}
      <section className="py-24 bg-gradient-to-b from-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Professional Charting Tools
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Everything you need for technical analysis and market timing in precious metals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: LineChart,
                title: 'Real-Time Charts',
                description: 'Live price charts with minute-by-minute updates for all precious metals.',
                features: ['Live data feeds', 'Multiple timeframes', 'Zoom capabilities']
              },
              {
                icon: BarChart3,
                title: 'Technical Indicators',
                description: 'Comprehensive set of technical analysis tools and indicators.',
                features: ['Moving averages', 'RSI & MACD', 'Bollinger bands']
              },
              {
                icon: TrendingUp,
                title: 'Trend Analysis',
                description: 'Advanced trend identification and pattern recognition tools.',
                features: ['Trend lines', 'Chart patterns', 'Breakout alerts']
              },
              {
                icon: Calendar,
                title: 'Historical Data',
                description: 'Access decades of historical price data for backtesting strategies.',
                features: ['10+ years data', 'Export options', 'Custom periods']
              },
              {
                icon: Target,
                title: 'Price Overlays',
                description: 'Add custom overlays, annotations, and drawing tools to charts.',
                features: ['Drawing tools', 'Price levels', 'Custom annotations']
              },
              {
                icon: CheckCircle,
                title: 'Multi-Metal View',
                description: 'Compare multiple precious metals on a single chart interface.',
                features: ['Side-by-side comparison', 'Correlation analysis', 'Ratio charts']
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

      {/* Chart Preview */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-6">Chart Preview</h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
              See how our professional charting tools can enhance your trading decisions.
            </p>
          </div>

          <div 
            className="bg-gradient-to-br from-emerald-50 to-white rounded-3xl p-8 shadow-xl"
            style={{ 
              border: '1px solid #d4eee1',
              backgroundColor: '#f0f9f5'
            }}
          >
            <div 
              className="bg-white rounded-2xl p-6 border mb-6"
              style={{ borderColor: '#d4eee1' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-emerald-900">Gold Price Chart (1 Month)</h3>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse"></div>
                  <span className="text-sm text-emerald-700">Live Data</span>
                </div>
              </div>
              
              {/* Simulated Chart Area */}
              <div 
                className="h-64 bg-gradient-to-br from-emerald-50 to-white rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#f0f9f5' }}
              >
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
                  <p className="text-emerald-800">Interactive Chart Area</p>
                  <p className="text-sm text-emerald-600">Login to access live charts</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <div className="flex space-x-4">
                  {['1D', '1W', '1M', '3M', '1Y', '5Y'].map((period) => (
                    <button 
                      key={period} 
                      className="px-3 py-1 text-sm rounded transition-colors"
                      style={{ 
                        backgroundColor: '#f0f9f5',
                        color: '#1a472a'
                      }}
                    >
                      {period}
                    </button>
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  style={{ 
                    borderColor: '#d4af37',
                    color: '#1a472a'
                  }}
                  asChild
                >
                  <Link href="/auth/register">
                    Access Full Charts
                  </Link>
                </Button>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-emerald-800 mb-4">
                Unlock advanced charting features with a free account
              </p>
              <Button 
                style={{ 
                  backgroundColor: '#d4af37', // Gold
                  color: '#1a472a' // Emerald Green text
                }}
                size="lg" 
                className="hover:bg-amber-500"
                asChild
              >
                <Link href="/auth/register">
                  Create Free Account
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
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
              Ready to Start Chart Analysis?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Access professional-grade charting tools and start making data-driven investment decisions.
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
                  <LineChart className="mr-2 w-5 h-5" />
                  Access Charts Now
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
                <Link href="/education/analysis">
                  <BarChart3 className="mr-2 w-5 h-5" />
                  Learn Analysis
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}