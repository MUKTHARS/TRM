'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Recycle, BarChart3, RefreshCw, FlaskConical, Package, MessageSquare } from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';

const services = [
  {
    title: 'Buying Scrap Gold & Silver',
    description: 'We buy scrap gold, broken jewellery, dental gold and all forms of precious metal at competitive live market rates.',
    href: '/services/buying-scrap',
    icon: Recycle,
  },
  {
    title: 'Selling Bars',
    description: 'Sell your gold, silver, platinum or palladium bars from all major refiners at transparent live prices.',
    href: '/services/selling-bars',
    icon: BarChart3,
  },
  {
    title: 'Exchange Services',
    description: 'Exchange one form of precious metal for another — coins to bars, silver to gold and more.',
    href: '/services/exchange',
    icon: RefreshCw,
  },
  {
    title: 'Refining',
    description: 'Professional precious metal refining with accurate assaying and fast turnaround for businesses and individuals.',
    href: '/services/refining',
    icon: FlaskConical,
  },
  {
    title: 'Storage',
    description: 'Secure vaulting solutions for your precious metals with full insurance and easy access.',
    href: '/services/storage',
    icon: Package,
  },
  {
    title: 'Consultation',
    description: 'Expert advice on buying, selling and investing in precious metals from our experienced trading team.',
    href: '/services/consultation',
    icon: MessageSquare,
  },
];

export default function ServicesPage() {
  return (
    <MainLayout>
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center space-x-2 text-sm">
          <Link href="/" className="text-emerald-700 hover:underline">Home</Link>
          <span className="text-gray-400">›</span>
          <span className="font-semibold text-gray-800">Services</span>
        </div>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">Our Services</h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Comprehensive precious metals services for private individuals and businesses. Transparent pricing, expert advice and fast execution.
          </p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Link
                key={service.href}
                href={service.href}
                className="group bg-white border border-gray-200 rounded-2xl p-8 hover:border-emerald-400 hover:shadow-lg transition-all duration-200"
              >
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-5 group-hover:bg-emerald-100 transition-colors">
                  <Icon className="w-6 h-6 text-emerald-700" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3">{service.title}</h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-5">{service.description}</p>
                <span className="inline-flex items-center text-emerald-700 font-medium text-sm group-hover:gap-2 transition-all">
                  Learn more <ArrowRight className="ml-1 w-4 h-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
}
