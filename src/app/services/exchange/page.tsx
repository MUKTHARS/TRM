'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  CheckCircle, 
  Repeat, 
  Shield, 
  ArrowLeftRight,
  Phone,
  Mail,
  Target,
  Award,
  Clock,
  ArrowRight,
  BarChart3,
  RefreshCw,
  Landmark,
  BadgeCheck,
  Gem,
  Coins,
  Scale,
  FileCheck,
  FlaskConical,
  Factory
} from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CONTACT_INFO } from '@/lib/config';

export default function ExchangePage() {
  const exchangeServices = [
    {
      icon: <ArrowLeftRight className="w-12 h-12" />,
      title: "Metal-to-Metal Exchange",
      description: "Exchange your precious metals for different forms to better suit your investment or industrial needs.",
      examples: [
        "Gold bars to silver bars",
        "Platinum to gold",
        "Palladium to platinum",
        "Any combination of precious metals"
      ],
      image: "/exchange/1.webp"
    },
    {
      icon: <RefreshCw className="w-12 h-12" />,
      title: "Form Conversion",
      description: "Convert between different forms of precious metals while maintaining full value.",
      examples: [
        "Scrap gold to investment bars",
        "Jewellery to bullion",
        "Dental gold to refined bars",
        "Mixed lots to pure metal"
      ],
      image: "/exchange/2.jpg"
    },
    {
      icon: <Gem className="w-12 h-12" />,
      title: "Purity Upgrading",
      description: "Upgrade your metals to higher purities for better marketability and value.",
      examples: [
        "995 to 999.9 gold",
        "925 silver to 999 silver",
        "900 platinum to 999 platinum",
        "Refining service included"
      ],
      image: "/exchange/3.webp"
    }
  ];

  const exchangeOptions = [
    { from: "Gold (any form)", to: "Gold Bars (999.9)", turnaround: "5-7 days" },
    { from: "Silver (any form)", to: "Silver Bars (999)", turnaround: "5-7 days" },
    { from: "Mixed Scrap", to: "Pure Metal Bars", turnaround: "7-10 days" },
    { from: "Platinum Scrap", to: "Platinum Bars", turnaround: "7-10 days" },
    { from: "Gold Jewellery", to: "Gold Bars", turnaround: "5-7 days" },
    { from: "Silver Coins", to: "Silver Bars", turnaround: "3-5 days" },
  ];

  const exchangeProcessSteps = [
    {
      step: "1. Consultation & Quotation",
      description: "Discuss your exchange requirements with our experts and receive a detailed quotation.",
      icon: <Phone className="w-12 h-12" />,
      image: "/exchange/consultation.png"
    },
    {
      step: "2. Assay & Valuation",
      description: "Your metals undergo professional assaying to determine exact purity and value.",
      icon: <FlaskConical className="w-12 h-12" />,
      image: "/exchange/assay.png"
    },
    {
      step: "3. Refining & Conversion",
      description: "State-of-the-art refining process converts your metals to the desired form and purity.",
      icon: <Factory className="w-12 h-12" />,
      image: "/exchange/refining.png"
    }
  ];

  const benefits = [
    { icon: <Shield className="w-6 h-6" />, text: "Fully insured throughout process" },
    { icon: <Target className="w-6 h-6" />, text: "Fair market valuations" },
    { icon: <Clock className="w-6 h-6" />, text: "Fast turnaround times" },
    { icon: <BadgeCheck className="w-6 h-6" />, text: "LBMA accredited processes" },
    { icon: <Scale className="w-6 h-6" />, text: "Accurate assaying" },
    { icon: <FileCheck className="w-6 h-6" />, text: "Full documentation" },
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative text-white py-24 min-h-[600px] flex items-center">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/herosectionimages/gold_exchange.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Sophisticated gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-5xl">
            <h1 className="text-5xl lg:text-6xl font-light mb-6 leading-tight">
              Precious Metal Exchange Services
              <span className="block font-bold text-gold-300 mt-2">Flexible Solutions for All Your Needs</span>
            </h1>
            
            <p className="text-2xl text-white/90 mb-8 leading-relaxed max-w-2xl">
              Exchange your precious metals between different forms, purities, and types. 
              BRM Metals offers competitive exchange rates with full refining services included.
            </p>
          </div>
        </div>
      </section>

      {/* Exchange Process Steps - Alternating Layout */}
      <section className="py-24 bg-gradient-to-b from-stone-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Our Exchange Services - Redesigned with Alternating Layout */}
          <div className="mb-20">
            <h3 className="text-3xl font-bold text-gray-900 mb-12 text-center">Our Exchange Services</h3>
            <div className="space-y-12">
              {exchangeServices.map((service, index) => (
                <div key={index} className="relative">
                  {/* Alternating layout: even indices (0,2) image left, odd index (1) image right */}
                  {index % 2 === 0 ? (
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                      {/* Image Column - Left */}
                      <div className="relative h-[400px] rounded-3xl overflow-hidden shadow-xl bg-stone-200">
                        <Image 
                          src={service.image}
                          alt={service.title}
                          fill
                          className="object-cover"
                          priority={index === 0}
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-stone-800/20 to-transparent"></div>
                      </div>
                      
                      {/* Content Column - Right */}
                      <div className="bg-white rounded-3xl p-8 shadow-lg border border-stone-100">
                        {/* <div className="w-16 h-16 bg-stone-50 rounded-xl flex items-center justify-center text-stone-700 mb-6">
                          {service.icon}
                        </div> */}
                        
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">
                          {service.title}
                        </h3>
                        
                        <p className="text-lg text-gray-600 mb-6">
                          {service.description}
                        </p>
                        
                        <div className="space-y-2">
                          <h4 className="text-base font-semibold text-stone-800">Common exchanges:</h4>
                          {service.examples.map((example, idx) => (
                            <div key={idx} className="flex items-start">
                              <CheckCircle className="w-5 h-5 text-stone-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span className="text-base text-gray-700">{example}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                      {/* Content Column - Left */}
                      <div className="bg-white rounded-3xl p-8 shadow-lg border border-stone-100">
                        {/* <div className="w-16 h-16 bg-stone-50 rounded-xl flex items-center justify-center text-stone-700 mb-6">
                          {service.icon}
                        </div> */}
                        
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">
                          {service.title}
                        </h3>
                        
                        <p className="text-lg text-gray-600 mb-6">
                          {service.description}
                        </p>
                        
                        <div className="space-y-2">
                          <h4 className="text-base font-semibold text-stone-800">Common exchanges:</h4>
                          {service.examples.map((example, idx) => (
                            <div key={idx} className="flex items-start">
                              <CheckCircle className="w-5 h-5 text-stone-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span className="text-base text-gray-700">{example}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Image Column - Right */}
                      <div className="relative h-[400px] rounded-3xl overflow-hidden shadow-xl bg-stone-200">
                        <Image 
                          src={service.image}
                          alt={service.title}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-stone-800/20 to-transparent"></div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Exchange Options Table */}
          <div className="bg-stone-50 rounded-3xl p-10 mb-20">
            <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              Popular Exchange Options & Turnaround Times
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exchangeOptions.map((option, index) => (
                <Card key={index} className="border-stone-200 hover:border-stone-300 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-stone-900 text-lg">{option.from}</span>
                      <ArrowRight className="w-5 h-5 text-stone-500 mx-2" />
                      <span className="font-semibold text-stone-900 text-lg">{option.to}</span>
                    </div>
                    <p className="text-base text-stone-600">Turnaround: {option.turnaround}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Benefits Section */}
          <div className="bg-white rounded-3xl p-10 shadow-xl border border-stone-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Why Exchange with BRM Metals?</h3>
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center p-4 bg-stone-50 rounded-xl">
                  <div className="text-stone-600 mr-3">{benefit.icon}</div>
                  <span className="text-base text-gray-900 font-medium">{benefit.text}</span>
                </div>
              ))}
            </div>

            <div className="bg-stone-800 rounded-xl p-8 text-white">
              <div className="flex items-start">
                <Landmark className="w-12 h-12 text-gold-300 mr-4 flex-shrink-0" />
                <div>
                  <h3 className="text-xl font-bold mb-2">Integrated Refining & Exchange</h3>
                  <p className="text-stone-200 text-lg">
                    With our own refinery on site, we can offer the most competitive exchange rates in the UK. 
                    No middlemen, no hidden fees - just transparent pricing and professional service.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-stone-900 to-stone-800 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400/5 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Exchange Your Metals?
          </h2>
          <p className="text-xl text-emerald-200 mb-10">
            Contact us today to discuss your exchange requirements
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Phone className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold mb-2">Call Us</h4>
              <p className="text-emerald-200">{CONTACT_INFO.phone}</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Mail className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold mb-2">Email</h4>
              <p className="text-emerald-200">exchange@brmmetals.com</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <BarChart3 className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold mb-2">Live Quote</h4>
              <p className="text-emerald-200">Get instant rates</p>
            </div>
          </div>
          
           <Button 
                      size="lg" 
                      className="bg-gold-400 text-stone-900 hover:bg-gold-300 font-medium px-12 py-6 text-lg shadow-xl shadow-gold-400/20"
                      onClick={() => window.location.href = '/contact'}
                    >
                      <ArrowRight className="w-5 h-5 mr-2" />
                      Start your Exchange 
                    </Button>
        </div>
      </section>
    </MainLayout>
  );
}