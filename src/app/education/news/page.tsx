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
              <span className="text-white block mb-2 drop-shadow-lg">Market</span>
              <span className="block bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent font-serif">
                News & Updates
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-slate-200 leading-relaxed max-w-4xl mx-auto mb-8">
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
              
              <Button size="xl" variant="professional" className="hover:bg-white/20 border border-white/20 backdrop-blur-sm" asChild>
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
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Latest Market News
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Breaking news and analysis from the precious metals markets worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Featured Article */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
                <div className="flex items-center gap-4 mb-4">
                  <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                    Breaking News
                  </span>
                  <span className="text-gray-500 text-sm">2 hours ago</span>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">
                  Gold Reaches New Monthly High Amid Economic Uncertainty
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  Gold prices surged to $2,085 per ounce today, marking the highest level this month as investors 
                  seek safe-haven assets amid growing concerns about global economic stability. The precious metal 
                  has gained 3.2% this week alone, outperforming most traditional investments.
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-500">By Market Analysis Team</span>
                  </div>
                  <Button variant="outline" asChild>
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
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Today's Market Summary</h3>
                <div className="space-y-4">
                  {[
                    { metal: 'Gold', price: '$2,085.50', change: '+2.1%', trend: 'up' },
                    { metal: 'Silver', price: '$25.75', change: '+1.8%', trend: 'up' },
                    { metal: 'Platinum', price: '$1,045.25', change: '-0.5%', trend: 'down' },
                    { metal: 'Palladium', price: '$1,285.00', change: '+0.3%', trend: 'up' }
                  ].map((metal, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">{metal.metal}</p>
                        <p className="text-sm text-gray-600">{metal.price}</p>
                      </div>
                      <div className={`text-sm font-semibold ${metal.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                        {metal.change}
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="premium" className="w-full mt-4" asChild>
                  <Link href="/pricing">View Live Prices</Link>
                </Button>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Links</h3>
                <div className="space-y-3">
                  {[
                    { title: 'Price Charts', href: '/pricing/charts' },
                    { title: 'Market Analysis', href: '/education/analysis' },
                    { title: 'Investment Guide', href: '/education/investment-guide' },
                    { title: 'Calculator', href: '/calculator' }
                  ].map((link, index) => (
                    <Link key={index} href={link.href} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gold-50 transition-colors group">
                      <span className="text-gray-700 group-hover:text-gold-700">{link.title}</span>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gold-600" />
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
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Recent Articles</h2>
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
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group">
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 bg-gold-100 text-gold-800 rounded-full text-xs font-medium">
                    {article.category}
                  </span>
                  <span className="text-gray-500 text-sm">{article.readTime}</span>
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-gold-600 transition-colors">
                  {article.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-4">{article.excerpt}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-1" />
                    {article.date}
                  </div>
                  <Button variant="outline" size="sm" asChild>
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
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-xl border border-gray-100 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Newspaper className="w-10 h-10 text-white" />
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Stay Updated</h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Subscribe to our newsletter for daily market updates, expert analysis, and investment insights.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto mb-6">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gold-500 focus:border-transparent"
              />
              <Button variant="premium" className="px-8">
                Subscribe
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
            
            <p className="text-sm text-gray-500">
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
              Ready to Act on Market Insights?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Use the latest market intelligence to make informed precious metals investment decisions.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-white text-gold-600 hover:bg-gray-100 shadow-lg" asChild>
                <Link href="/auth/register">
                  <TrendingUp className="mr-2 w-5 h-5" />
                  Start Trading Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button size="xl" variant="outline" className="border-white text-white hover:bg-white hover:text-gold-600" asChild>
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
