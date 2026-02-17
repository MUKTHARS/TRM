'use client';

import React from 'react';
import Link from 'next/link';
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
  FileCheck
} from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CONTACT_INFO } from '@/lib/config';

export default function ExchangePage() {
  const exchangeServices = [
    {
      icon: <ArrowLeftRight className="w-8 h-8" />,
      title: "Metal-to-Metal Exchange",
      description: "Exchange your precious metals for different forms to better suit your investment or industrial needs.",
      examples: [
        "Gold bars to silver bars",
        "Platinum to gold",
        "Palladium to platinum",
        "Any combination of precious metals"
      ]
    },
    {
      icon: <RefreshCw className="w-8 h-8" />,
      title: "Form Conversion",
      description: "Convert between different forms of precious metals while maintaining full value.",
      examples: [
        "Scrap gold to investment bars",
        "Jewellery to bullion",
        "Dental gold to refined bars",
        "Mixed lots to pure metal"
      ]
    },
    {
      icon: <Gem className="w-8 h-8" />,
      title: "Purity Upgrading",
      description: "Upgrade your metals to higher purities for better marketability and value.",
      examples: [
        "995 to 999.9 gold",
        "925 silver to 999 silver",
        "900 platinum to 999 platinum",
        "Refining service included"
      ]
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
      <section className="relative text-white py-20 min-h-[500px] flex items-center">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/herosectionimages/gold_exchange.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Light Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                Precious Metal Exchange Services
                <span className="block text-gold-300">Flexible Solutions for All Your Needs</span>
              </h1>
              
              <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
                Exchange your precious metals between different forms, purities, and types. 
                BRM Metals offers competitive exchange rates with full refining services included.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-8">
                  <Phone className="w-5 h-5 mr-2" />
                  Discuss Your Exchange
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exchange Services Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">
              Our Exchange Services
            </h2>
            <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
              Flexible solutions to convert your precious metals into the form you need
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {exchangeServices.map((service, index) => (
              <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all duration-300 hover:shadow-xl">
                <CardContent className="p-8">
                  <div className="inline-block p-4 bg-emerald-100 rounded-full mb-6">
                    <div className="text-emerald-700">{service.icon}</div>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-emerald-900 mb-4">
                    {service.title}
                  </h3>
                  
                  <p className="text-emerald-700 mb-6">
                    {service.description}
                  </p>
                  
                  <div className="space-y-2">
                    <h4 className="font-semibold text-emerald-800">Common exchanges:</h4>
                    {service.examples.map((example, idx) => (
                      <div key={idx} className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-1 flex-shrink-0" />
                        <span className="text-emerald-700 text-sm">{example}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Exchange Options Table */}
          <div className="bg-emerald-50 rounded-2xl p-8 mb-16">
            <h3 className="text-2xl font-bold text-emerald-900 mb-8 text-center">
              Popular Exchange Options & Turnaround Times
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exchangeOptions.map((option, index) => (
                <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-emerald-900">{option.from}</span>
                      <ArrowRight className="w-4 h-4 text-emerald-500 mx-2" />
                      <span className="font-semibold text-emerald-900">{option.to}</span>
                    </div>
                    <p className="text-sm text-emerald-600">Turnaround: {option.turnaround}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-emerald-800 rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-6 text-center">How Our Exchange Service Works</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-white/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-xl font-bold">1</div>
                <p className="text-emerald-200">Send or deliver your metals</p>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-xl font-bold">2</div>
                <p className="text-emerald-200">Professional assay & valuation</p>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-xl font-bold">3</div>
                <p className="text-emerald-200">Refining to required purity</p>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-xl font-bold">4</div>
                <p className="text-emerald-200">Delivery of exchanged metals</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-emerald-900 mb-4">Why Exchange with BRM Metals?</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center p-4 bg-emerald-50 rounded-lg">
                <div className="text-emerald-600 mr-3">{benefit.icon}</div>
                <span className="text-emerald-900 font-medium">{benefit.text}</span>
              </div>
            ))}
          </div>

          <div className="bg-emerald-800 rounded-xl p-8 text-white">
            <div className="flex items-start">
              <Landmark className="w-12 h-12 text-gold-300 mr-4 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">Integrated Refining & Exchange</h3>
                <p className="text-emerald-200">
                  With our own refinery on site, we can offer the most competitive exchange rates in the UK. 
                  No middlemen, no hidden fees - just transparent pricing and professional service.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-800 to-emerald-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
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
          
          <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-10 py-6 text-lg">
            <ArrowRight className="w-5 h-5 mr-2" />
            Start Your Exchange
          </Button>
        </div>
      </section>
    </MainLayout>
  );
}