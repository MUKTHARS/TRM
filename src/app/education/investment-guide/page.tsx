'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, TrendingUp, Shield, Award, CheckCircle, Lightbulb, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function InvestmentGuidePage() {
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
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-transparent to-emerald-900/30"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-800/20 via-transparent to-emerald-900/15"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Precious Metals</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Investment Guide
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Learn everything you need to know about investing in precious metals. 
              From basics to advanced strategies, build your knowledge with expert insights.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href="/auth/register">
                  <Target className="mr-2 w-5 h-5" />
                  Start Investing
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button size="xl" variant="professional" className="hover:bg-emerald-600/20 border border-amber-200/20 backdrop-blur-sm text-white" asChild>
                <Link href="/services/consultation">
                  <BookOpen className="mr-2 w-5 h-5" />
                  Get Expert Advice
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Getting Started */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Getting Started
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              New to precious metals investing? Start here with the fundamentals 
              every investor should know.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Lightbulb,
                title: 'Why Precious Metals?',
                description: 'Understand the benefits of precious metals as an investment asset class.',
                points: ['Portfolio diversification', 'Inflation hedge', 'Store of value']
              },
              {
                icon: Award,
                title: 'Types of Metals',
                description: 'Learn about different precious metals and their investment characteristics.',
                points: ['Gold properties', 'Silver advantages', 'Platinum & Palladium']
              },
              {
                icon: Shield,
                title: 'Investment Forms',
                description: 'Explore various ways to invest in precious metals.',
                points: ['Physical metals', 'ETFs & Funds', 'Mining stocks']
              },
              {
                icon: TrendingUp,
                title: 'Market Basics',
                description: 'Understand how precious metals markets work and price factors.',
                points: ['Supply & demand', 'Economic factors', 'Market timing']
              }
            ].map((topic, index) => (
              <div key={index} className="group">
                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-100">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <topic.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-3 text-center">{topic.title}</h3>
                  <p className="text-emerald-700 text-center leading-relaxed mb-4">{topic.description}</p>
                  <ul className="space-y-2">
                    {topic.points.map((point, idx) => (
                      <li key={idx} className="flex items-center text-sm text-emerald-800">
                        <CheckCircle className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investment Strategies */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Investment Strategies
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Discover proven strategies for building and managing your precious metals portfolio.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {[
              {
                title: 'Conservative Approach',
                description: 'Low-risk strategy focused on wealth preservation and steady growth.',
                allocation: '5-10% of portfolio',
                metals: ['Gold (70%)', 'Silver (30%)'],
                timeframe: 'Long-term (5+ years)',
                riskLevel: 'Low',
                riskColor: 'text-emerald-600'
              },
              {
                title: 'Balanced Strategy',
                description: 'Moderate risk approach balancing growth potential with stability.',
                allocation: '10-20% of portfolio',
                metals: ['Gold (50%)', 'Silver (35%)', 'Platinum (15%)'],
                timeframe: 'Medium-term (3-5 years)',
                riskLevel: 'Medium',
                riskColor: 'text-amber-600',
                popular: true
              },
              {
                title: 'Aggressive Growth',
                description: 'Higher risk strategy targeting maximum growth potential.',
                allocation: '20-30% of portfolio',
                metals: ['Gold (40%)', 'Silver (30%)', 'Platinum (20%)', 'Palladium (10%)'],
                timeframe: 'Flexible (1-3 years)',
                riskLevel: 'High',
                riskColor: 'text-amber-700'
              }
            ].map((strategy, index) => (
              <div key={index} className={`relative ${strategy.popular ? 'transform scale-105' : ''}`}>
                {strategy.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className={`bg-white rounded-2xl p-8 shadow-lg border-2 ${strategy.popular ? 'border-amber-300' : 'border-emerald-100'} hover:shadow-2xl transition-all duration-300`}>
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">{strategy.title}</h3>
                    <p className="text-emerald-700 leading-relaxed">{strategy.description}</p>
                  </div>
                  
                  <div className="space-y-4 mb-6">
                    <div>
                      <h4 className="font-semibold text-emerald-900 mb-2">Portfolio Allocation</h4>
                      <p className="text-emerald-900 font-semibold">{strategy.allocation}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-emerald-900 mb-2">Metal Distribution</h4>
                      <ul className="space-y-1">
                        {strategy.metals.map((metal, idx) => (
                          <li key={idx} className="text-sm text-emerald-700">{metal}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-1">Timeframe</h4>
                        <p className="text-sm text-emerald-700">{strategy.timeframe}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-1">Risk Level</h4>
                        <p className={`text-sm font-semibold ${strategy.riskColor}`}>
                          {strategy.riskLevel}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    variant={strategy.popular ? "premium" : "outline"} 
                    className={`w-full ${strategy.popular ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900'}`} 
                    asChild
                  >
                    <Link href="/services/consultation">
                      Learn More
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Factors */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Key Investment Factors
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Important considerations that can impact your precious metals investment decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold text-emerald-900 mb-8">Market Influences</h3>
              <div className="space-y-6">
                {[
                  {
                    title: 'Economic Conditions',
                    description: 'Inflation, interest rates, and economic uncertainty drive precious metals demand.'
                  },
                  {
                    title: 'Currency Fluctuations',
                    description: 'Dollar strength/weakness inversely affects precious metals prices.'
                  },
                  {
                    title: 'Supply & Demand',
                    description: 'Mining production, industrial demand, and investor sentiment impact prices.'
                  },
                  {
                    title: 'Geopolitical Events',
                    description: 'Political instability and global tensions increase safe-haven demand.'
                  }
                ].map((factor, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="w-2 h-2 bg-amber-500 rounded-full mt-3 flex-shrink-0"></div>
                    <div>
                      <h4 className="font-semibold text-emerald-900 mb-2">{factor.title}</h4>
                      <p className="text-emerald-700 leading-relaxed">{factor.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-8 shadow-xl border border-emerald-100">
              <h3 className="text-2xl font-bold text-emerald-900 mb-6 text-center">Investment Checklist</h3>
              <div className="space-y-4">
                {[
                  'Define your investment goals',
                  'Determine risk tolerance',
                  'Choose allocation percentage',
                  'Select metal types',
                  'Decide on storage method',
                  'Plan entry and exit strategies',
                  'Monitor market conditions',
                  'Review and rebalance regularly'
                ].map((item, index) => (
                  <div key={index} className="flex items-center p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                    <CheckCircle className="w-5 h-5 text-amber-500 mr-3 flex-shrink-0" />
                    <span className="text-emerald-800">{item}</span>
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
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-transparent to-emerald-900/30"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Ready to Start Your Investment Journey?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Apply what you've learned and start building your precious metals portfolio today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-amber-500 text-white hover:bg-amber-600 shadow-lg" asChild>
                <Link href="/auth/register">
                  <Target className="mr-2 w-5 h-5" />
                  Start Investing Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button size="xl" variant="outline" className="border-amber-200 text-white hover:bg-emerald-700 hover:text-white" asChild>
                <Link href="/services/consultation">
                  <BookOpen className="mr-2 w-5 h-5" />
                  Get Expert Consultation
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}