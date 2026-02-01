'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Newspaper, Calendar, TrendingUp, CheckCircle, Clock, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function NewsPage() {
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

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Market</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                News & Updates
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Stay informed with the latest precious metals market news, analysis, and insights from our expert team.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href="/auth/register">
                  <TrendingUp className="mr-2 w-5 h-5" />
                  Start Trading
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button size="xl" variant="professional" className="hover:bg-emerald-600/20 border border-amber-200/20 backdrop-blur-sm text-white" asChild>
                <Link href="/pricing">
                  <Globe className="mr-2 w-5 h-5" />
                  Live Prices
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Latest Market News
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Breaking news and analysis from the precious metals markets worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Featured Article */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl p-8 shadow-xl border border-emerald-100">
                <div className="flex items-center gap-4 mb-4">
                  <span className="px-3 py-1 bg-amber-500 text-white rounded-full text-sm font-medium">
                    Breaking News
                  </span>
                  <span className="text-emerald-600 text-sm">2 hours ago</span>
                </div>
                <h3 className="text-3xl font-bold text-emerald-900 mb-4">
                  Gold Reaches New Monthly High Amid Economic Uncertainty
                </h3>
                <p className="text-emerald-700 leading-relaxed mb-6">
                  Gold prices surged to £2,085 per ounce today, marking the highest level this month as investors 
                  seek safe-haven assets amid growing concerns about global economic stability. The precious metal 
                  has gained 3.2% this week alone, outperforming most traditional investments.
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-emerald-600">By Market Analysis Team</span>
                  </div>
                  <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                    <Link href="/education/blog">
                      Read Full Article
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Market Summary */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
                <h3 className="text-xl font-bold text-emerald-900 mb-4">Today's Market Summary</h3>
                <div className="space-y-4">
                  {[
                    { metal: 'Gold', price: '£2,085.50', change: '+2.1%', trend: 'up' },
                    { metal: 'Silver', price: '£25.75', change: '+1.8%', trend: 'up' },
                    { metal: 'Platinum', price: '£1,045.25', change: '-0.5%', trend: 'down' },
                    { metal: 'Palladium', price: '£1,285.00', change: '+0.3%', trend: 'up' }
                  ].map((metal, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                      <div>
                        <p className="font-semibold text-emerald-900">{metal.metal}</p>
                        <p className="text-sm text-emerald-700">{metal.price}</p>
                      </div>
                      <div className={`text-sm font-semibold ${metal.trend === 'up' ? 'text-emerald-700' : 'text-amber-600'}`}>
                        {metal.change}
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="premium" className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-white" asChild>
                  <Link href="/pricing">View Live Prices</Link>
                </Button>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
                <h3 className="text-xl font-bold text-emerald-900 mb-4">Quick Links</h3>
                <div className="space-y-3">
                  {[
                    { title: 'Price Charts', href: '/pricing/charts' },
                    { title: 'Market Analysis', href: '/education/analysis' },
                    { title: 'Investment Guide', href: '/education/investment-guide' },
                    { title: 'Calculator', href: '/calculator' }
                  ].map((link, index) => (
                    <Link key={index} href={link.href} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100 hover:bg-amber-50 transition-colors group">
                      <span className="text-emerald-800 group-hover:text-emerald-900">{link.title}</span>
                      <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:text-amber-600" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Articles */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-6">Recent Articles</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: 'Silver Industrial Demand Reaches Record High',
                excerpt: 'Growing demand from solar and electronics industries drives silver prices higher.',
                date: 'January 20, 2024',
                category: 'Market Analysis',
                readTime: '5 min read'
              },
              {
                title: 'Central Bank Gold Purchases Continue Strong',
                excerpt: 'Global central banks maintain robust gold buying amid currency concerns.',
                date: 'January 18, 2024',
                category: 'Economic News',
                readTime: '4 min read'
              },
              {
                title: 'Platinum Supply Constraints Impact Pricing',
                excerpt: 'Mining disruptions in South Africa create supply challenges for platinum.',
                date: 'January 15, 2024',
                category: 'Supply & Demand',
                readTime: '6 min read'
              },
              {
                title: 'Investment Trends: Precious Metals in 2024',
                excerpt: 'Expert predictions and trends for precious metals investments this year.',
                date: 'January 12, 2024',
                category: 'Investment Strategy',
                readTime: '8 min read'
              },
              {
                title: 'Technology Driving Palladium Demand',
                excerpt: 'Automotive and technology sectors boost palladium consumption.',
                date: 'January 10, 2024',
                category: 'Industry News',
                readTime: '5 min read'
              },
              {
                title: 'Geopolitical Events and Safe-Haven Assets',
                excerpt: 'How global tensions influence precious metals as safe-haven investments.',
                date: 'January 8, 2024',
                category: 'Geopolitical',
                readTime: '7 min read'
              }
            ].map((article, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-emerald-100 group">
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-medium">
                    {article.category}
                  </span>
                  <span className="text-emerald-600 text-sm">{article.readTime}</span>
                </div>
                
                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-800 transition-colors">
                  {article.title}
                </h3>
                <p className="text-emerald-700 leading-relaxed mb-4">{article.excerpt}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-emerald-600">
                    <Calendar className="w-4 h-4 mr-1 text-emerald-600" />
                    {article.date}
                  </div>
                  <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                    <Link href="/education/blog">
                      Read More
                      <ArrowRight className="ml-1 w-3 h-3" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-xl border border-emerald-100 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Newspaper className="w-10 h-10 text-white" />
            </div>
            
            <h2 className="text-3xl font-bold text-emerald-900 mb-4">Stay Updated</h2>
            <p className="text-xl text-emerald-800 mb-8 max-w-2xl mx-auto">
              Subscribe to our newsletter for daily market updates, expert analysis, and investment insights.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto mb-6">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 border border-emerald-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-emerald-900"
              />
              <Button variant="premium" className="px-8 bg-amber-500 hover:bg-amber-600 text-white">
                Subscribe
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
            
            <p className="text-sm text-emerald-600">
              Unsubscribe anytime. We respect your privacy and never share your information.
            </p>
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
              Ready to Act on Market Insights?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Use the latest market intelligence to make informed precious metals investment decisions.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-amber-500 text-white hover:bg-amber-600 shadow-lg" asChild>
                <Link href="/auth/register">
                  <TrendingUp className="mr-2 w-5 h-5" />
                  Start Trading Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button size="xl" variant="outline" className="border-amber-200 text-white hover:bg-emerald-700 hover:text-white" asChild>
                <Link href="/services/consultation">
                  <Newspaper className="mr-2 w-5 h-5" />
                  Get Expert Analysis
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}