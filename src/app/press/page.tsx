'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Newspaper, Calendar, Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import ErrorBoundary from '@/components/shared/ErrorBoundary';

export default function PressPage() {
  return (
    <ErrorBoundary>
      <MainLayout>
        {/* Hero Section */}
        <section
          className="relative text-white overflow-hidden min-h-[40vh] flex items-center"
          style={{
            background: `
              linear-gradient(135deg, #0f172a 0%, #1e293b 20%, #0c4a6e 40%, #1e40af 60%, #1e293b 80%, #0f172a 100%),
              radial-gradient(ellipse at top right, rgba(234, 179, 8, 0.25) 0%, transparent 50%),
              radial-gradient(ellipse at bottom left, rgba(59, 130, 246, 0.2) 0%, transparent 50%)
            `
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-blue-900/25"></div>
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                <span className="block bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent font-serif">
                  Press & Media
                </span>
              </h1>
              <p className="text-xl text-slate-200 leading-relaxed max-w-3xl mx-auto">
                Latest news, press releases, and media resources from BRM Metal.
              </p>
            </div>
          </div>
        </section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Press & Media</h1>
            <p className="text-gray-600">Latest news, press releases, and media coverage about our company.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Example press items */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-2">GoldWebApp Launches New Platform</h2>
              <p className="text-gray-600 mb-2">April 2024</p>
              <p className="text-gray-600">Our new platform offers enhanced features and improved user experience for buying and selling precious metals.</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-2">Partnership with Gold Refiners Inc.</h2>
              <p className="text-gray-600 mb-2">March 2024</p>
              <p className="text-gray-600">We are excited to announce our partnership with Gold Refiners Inc. to provide better pricing and faster delivery.</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-2">Awarded Best Startup 2024</h2>
              <p className="text-gray-600 mb-2">February 2024</p>
              <p className="text-gray-600">GoldWebApp was recognized as the Best Startup of 2024 in the fintech category.</p>
            </div>
          </div>
        </div>

        {/* Media Kit */}
        <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Media Kit</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Download our media kit for logos, company information, and press materials.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Company Logos',
                  description: 'High-resolution logos in various formats',
                  items: ['PNG', 'SVG', 'EPS']
                },
                {
                  title: 'Brand Guidelines',
                  description: 'Complete brand identity and usage guidelines',
                  items: ['Colors', 'Typography', 'Usage Rules']
                },
                {
                  title: 'Fact Sheet',
                  description: 'Key company information and statistics',
                  items: ['Company Stats', 'Leadership', 'Milestones']
                }
              ].map((kit, index) => (
                <div key={index} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-gold-400 to-gold-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Download className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{kit.title}</h3>
                  <p className="text-gray-600 mb-4">{kit.description}</p>
                  <ul className="text-sm text-gray-500 mb-6">
                    {kit.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Media Inquiries */}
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
              <h2 className="text-4xl lg:text-6xl font-bold mb-6">Media Inquiries</h2>
              <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">
                For press inquiries and media requests, contact our communications team.
              </p>
              
              <Button size="xl" variant="secondary" className="bg-white text-gold-600 hover:bg-gray-100 shadow-lg" asChild>
                <Link href="/contact">
                  <Newspaper className="mr-2 w-5 h-5" />
                  Contact Press Team
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </MainLayout>
    </ErrorBoundary>
  );
}
