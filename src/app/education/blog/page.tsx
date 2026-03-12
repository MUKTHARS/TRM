'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, User, TrendingUp, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function BlogPage() {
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
              <span className="text-white block mb-2 drop-shadow-lg">Investment</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Insights Blog
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Expert insights, market analysis, and investment strategies from the BRM Metal team. 
              Stay ahead with professional precious metals knowledge.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href="/auth/register">
                  <TrendingUp className="mr-2 w-5 h-5" />
                  Start Investing
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button size="xl" variant="professional" className="hover:bg-emerald-600/20 border border-amber-200/20 backdrop-blur-sm text-white" asChild>
                <Link href="/education/investment-guide">
                  <BookOpen className="mr-2 w-5 h-5" />
                  Investment Guide
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Article */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-6">Featured Article</h2>
          </div>

          <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-xl border border-emerald-100 mb-16">
            <div className="flex items-center gap-4 mb-6">
              <span className="px-4 py-2 bg-amber-500 text-white rounded-full text-sm font-medium">
                Featured
              </span>
              <span className="text-emerald-600 text-sm">January 22, 2024</span>
              <span className="text-emerald-600 text-sm">• 12 min read</span>
            </div>
            
            <h3 className="text-4xl font-bold text-emerald-900 mb-6">
              The Complete Guide to Precious Metals Portfolio Diversification in 2024
            </h3>
            
            <p className="text-xl text-emerald-800 leading-relaxed mb-8">
              As we navigate an increasingly complex economic landscape, precious metals continue to play a crucial role 
              in portfolio diversification. This comprehensive guide explores optimal allocation strategies, risk management 
              techniques, and the latest market trends that every serious investor should understand.
            </p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                <div>
                  <p className="font-semibold text-emerald-900">Rajesh Kumar</p>
                  <p className="text-sm text-emerald-700">Chief Investment Officer</p>
                </div>
              </div>
              <Button variant="default" size="lg" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                <Link href="/education/investment-guide">
                  Read Full Article
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Categories */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-6">Browse by Category</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Market Analysis',
                count: '25 Articles',
                description: 'Deep dives into market trends and price movements',
                color: 'bg-emerald-50'
              },
              {
                title: 'Investment Strategy',
                count: '18 Articles',
                description: 'Portfolio strategies and investment techniques',
                color: 'bg-amber-50'
              },
              {
                title: 'Industry News',
                count: '32 Articles',
                description: 'Latest developments in precious metals industry',
                color: 'bg-emerald-50'
              },
              {
                title: 'Educational',
                count: '15 Articles',
                description: 'Learn the fundamentals of precious metals investing',
                color: 'bg-amber-50'
              }
            ].map((category, index) => (
              <div key={index} className={`bg-gradient-to-br from-white to-${index % 2 === 0 ? 'emerald-50' : 'amber-50'} rounded-2xl p-6 shadow-lg border border-${index % 2 === 0 ? 'emerald-100' : 'amber-100'} hover:shadow-xl transition-all duration-300 group cursor-pointer`}>
                <div className={`w-16 h-16 bg-gradient-to-br from-${index % 2 === 0 ? 'emerald-500' : 'amber-500'} to-${index % 2 === 0 ? 'emerald-600' : 'amber-600'} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                    <BookOpen className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2 text-center">{category.title}</h3>
                  <p className="text-emerald-800 font-semibold text-center mb-3">{category.count}</p>
                <p className="text-emerald-700 text-center text-sm">{category.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Posts */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-6">Recent Posts</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: '5 Signs It\'s Time to Rebalance Your Precious Metals Portfolio',
                excerpt: 'Learn the key indicators that suggest it\'s time to adjust your precious metals allocation.',
                author: 'Sarah Chen',
                date: 'January 20, 2024',
                category: 'Investment Strategy',
                readTime: '6 min read'
              },
              {
                title: 'Understanding Gold vs Silver: Which is Right for You?',
                excerpt: 'A comprehensive comparison of gold and silver as investment vehicles.',
                author: 'Michael Rodriguez',
                date: 'January 18, 2024',
                category: 'Educational',
                readTime: '8 min read'
              },
              {
                title: 'The Role of Precious Metals During Economic Uncertainty',
                excerpt: 'How precious metals perform during various economic conditions and market cycles.',
                author: 'Rajesh Kumar',
                date: 'January 15, 2024',
                category: 'Market Analysis',
                readTime: '10 min read'
              },
              {
                title: 'Tax Implications of Precious Metals Investments',
                excerpt: 'Important tax considerations every precious metals investor should understand.',
                author: 'Tax Advisory Team',
                date: 'January 12, 2024',
                category: 'Educational',
                readTime: '7 min read'
              }
            ].map((post, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-emerald-100 group">
                <div className="flex items-center gap-4 mb-4">
                  <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-medium">
                    {post.category}
                  </span>
                  <span className="text-emerald-600 text-sm">{post.readTime}</span>
                </div>
                
                <h3 className="text-2xl font-bold text-emerald-900 mb-4 group-hover:text-emerald-800 transition-colors">
                  {post.title}
                </h3>
                <p className="text-emerald-700 leading-relaxed mb-6">{post.excerpt}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-emerald-900 text-sm">{post.author}</p>
                      <p className="text-xs text-emerald-600">{post.date}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                    <Link href="/education/investment-guide">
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
              Ready to Apply What You've Learned?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Turn insights into action. Start building your precious metals portfolio today.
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