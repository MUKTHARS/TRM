'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, TrendingUp, PieChart, CheckCircle, Calendar, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function MarketAnalysisPage() {
  return (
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
              <span className="text-white block mb-2 drop-shadow-lg">Expert</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Market Analysis
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Professional market analysis and insights to guide your precious metals investment decisions. 
              Data-driven research from our expert analysts.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href="/auth/register">
                  <BarChart3 className="mr-2 w-5 h-5" />
                  Access Analysis
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button size="xl" variant="professional" className="hover:bg-emerald-600/20 border border-amber-200/20 backdrop-blur-sm text-white" asChild>
                <Link href="/pricing/charts">
                  <TrendingUp className="mr-2 w-5 h-5" />
                  View Charts
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Analysis Types */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Analysis Services
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Comprehensive market analysis tools and reports to inform your investment strategy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingUp,
                title: 'Technical Analysis',
                description: 'Chart patterns, indicators, and technical signals for precise market timing.',
                features: ['Price charts', 'Technical indicators', 'Support/resistance levels']
              },
              {
                icon: PieChart,
                title: 'Fundamental Analysis',
                description: 'Economic factors, supply/demand dynamics, and market fundamentals.',
                features: ['Economic data', 'Supply reports', 'Demand forecasts']
              },
              {
                icon: BarChart3,
                title: 'Quantitative Models',
                description: 'Advanced mathematical models and statistical analysis for price prediction.',
                features: ['Price models', 'Risk metrics', 'Correlation analysis']
              },
              {
                icon: Calendar,
                title: 'Market Calendar',
                description: 'Important events, announcements, and dates that impact precious metals.',
                features: ['Economic releases', 'Fed meetings', 'Mining reports']
              },
              {
                icon: Target,
                title: 'Price Targets',
                description: 'Professional price targets and forecasts from our analyst team.',
                features: ['Short-term targets', 'Long-term forecasts', 'Scenario analysis']
              },
              {
                icon: CheckCircle,
                title: 'Research Reports',
                description: 'In-depth research reports on market trends and investment opportunities.',
                features: ['Weekly reports', 'Monthly outlooks', 'Special studies']
              }
            ].map((service, index) => (
              <div key={index} className="group">
                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-100">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <service.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-3 text-center">{service.title}</h3>
                  <p className="text-emerald-700 text-center leading-relaxed mb-4">{service.description}</p>
                  <ul className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm text-emerald-800">
                        <CheckCircle className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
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

      {/* Current Analysis */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-6">Current Market Analysis</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-amber-50 to-white rounded-2xl p-8 border border-amber-100">
              <h3 className="text-2xl font-bold text-emerald-900 mb-4">Gold Outlook</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800">Current Price:</span>
                  <span className="font-bold text-emerald-900">€1,925.50</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800">24h Change:</span>
                  <span className="font-bold text-emerald-900">+2.1%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800">Analyst Rating:</span>
                  <span className="font-bold text-amber-600">BUY</span>
                </div>
                <p className="text-emerald-700 text-sm mt-4">
                  Strong fundamentals support continued upward momentum. Economic uncertainty 
                  and inflation concerns drive safe-haven demand.
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-white rounded-2xl p-8 border border-amber-100">
              <h3 className="text-2xl font-bold text-emerald-900 mb-4">Silver Outlook</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800">Current Price:</span>
                  <span className="font-bold text-emerald-900">€23.75</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800">24h Change:</span>
                  <span className="font-bold text-emerald-900">+1.8%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800">Analyst Rating:</span>
                  <span className="font-bold text-amber-600">BUY</span>
                </div>
                <p className="text-emerald-700 text-sm mt-4">
                  Industrial demand remains strong while investment demand increases. 
                  Solar energy growth supports long-term bullish outlook.
                </p>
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
              Ready to Act on Expert Analysis?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Use professional market insights to make informed precious metals investment decisions.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-amber-500 text-white hover:bg-amber-600 shadow-lg" asChild>
                <Link href="/auth/register">
                  <Target className="mr-2 w-5 h-5" />
                  Start Trading Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button size="xl" variant="outline" className="border-amber-200 text-white hover:bg-emerald-700 hover:text-white" asChild>
                <Link href="/services/consultation">
                  <BarChart3 className="mr-2 w-5 h-5" />
                  Get Personal Analysis
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}