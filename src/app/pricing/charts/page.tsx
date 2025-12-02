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
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-blue-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-gold-900/15 via-transparent to-blue-900/10"></div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Interactive</span>
              <span className="block bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent font-serif">
                Price Charts
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-slate-200 leading-relaxed max-w-4xl mx-auto mb-8">
              Advanced charting tools with real-time data, technical indicators, and historical analysis 
              for informed trading decisions.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href="/auth/register">
                  <LineChart className="mr-2 w-5 h-5" />
                  Access Charts
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button size="xl" variant="professional" className="hover:bg-white/20 border border-white/20 backdrop-blur-sm" asChild>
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
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Professional Charting Tools
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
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

      {/* Chart Preview */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Chart Preview</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how our professional charting tools can enhance your trading decisions.
            </p>
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-8 shadow-xl border border-gray-100">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Gold Price Chart (1 Month)</h3>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">Live Data</span>
                </div>
              </div>
              
              {/* Simulated Chart Area */}
              <div className="h-64 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Interactive Chart Area</p>
                  <p className="text-sm text-gray-500">Login to access live charts</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <div className="flex space-x-4">
                  {['1D', '1W', '1M', '3M', '1Y', '5Y'].map((period) => (
                    <button key={period} className="px-3 py-1 text-sm bg-gray-100 hover:bg-gold-100 rounded transition-colors">
                      {period}
                    </button>
                  ))}
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/auth/register">
                    Access Full Charts
                  </Link>
                </Button>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-gray-600 mb-4">
                Unlock advanced charting features with a free account
              </p>
              <Button variant="premium" size="lg" asChild>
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
        className="py-32 relative text-white overflow-hidden cta-section-bg"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-blue-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Ready to Start Chart Analysis?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Access professional-grade charting tools and start making data-driven investment decisions.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-white text-gold-600 hover:bg-gray-100 shadow-lg" asChild>
                <Link href="/auth/register">
                  <LineChart className="mr-2 w-5 h-5" />
                  Access Charts Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button size="xl" variant="outline" className="border-white text-white hover:bg-white hover:text-gold-600" asChild>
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
