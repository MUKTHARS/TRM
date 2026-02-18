'use client';

import React from 'react';
import Link from 'next/link';
import { 
  CheckCircle, 
  Scale, 
  Shield, 
  Gem,
  Phone,
  Mail,
  Target,
  Award,
  Clock,
  ArrowRight,
  Search,
  Truck,
  Sparkles,
  Coins,
  FileCheck,
  Factory,
  BarChart3
} from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CONTACT_INFO } from '@/lib/config';

export default function BuyingScrapPage() {
  const services = [
    {
      icon: <Gem className="w-8 h-8" />,
      title: "Scrap Gold Purchasing",
      description: "We purchase all types of gold scrap including dental gold, bars, coins, filings, and jewellery of any karatage.",
      process: [
        "Free professional evaluation",
        "XRF analysis for purity",
        "Fire assay for complex items",
        "Immediate payment options"
      ]
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Scrap Silver Purchasing",
      description: "From sterling silver items to industrial silver scrap, we offer competitive prices based on current London Fix rates.",
      process: [
        "Sterling silver evaluation",
        "Industrial scrap assessment",
        "Bullion bar purchasing",
        "Large volume collections"
      ]
    },
    {
      icon: <Factory className="w-8 h-8" />,
      title: "Industrial Scrap",
      description: "Specialized purchasing of industrial precious metal scrap from manufacturing, electronics, and medical sectors.",
      process: [
        "Electronic scrap evaluation",
        "Medical waste processing",
        "Manufacturing by-products",
        "Catalyst recovery"
      ]
    }
  ];

  const whatWeBuy = [
    { item: "Gold Jewellery (All Karats)", condition: "9k, 14k, 18k, 22k, 24k" },
    { item: "Silver Items", condition: "Sterling, Britannia, Fine silver" },
    { item: "Dental Gold", condition: "Crowns, bridges, fillings, scrap" },
    { item: "Platinum & Palladium", condition: "All forms considered" },
    { item: "Gold Bars & Coins", condition: "All sizes and purities" },
    { item: "Silver Bars & Coins", condition: "Bullion and collectible" },
    { item: "Industrial Scrap", condition: "Electronic, medical, manufacturing" },
    { item: "Pocket Watches & Silverware", condition: "Working or not" },
  ];

  const paymentOptions = [
    "Bank Transfer (Same Day)",
    "CHAPS Payment",
    "Bankers Draft",
    "Company Cheque"
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative text-white py-20 min-h-[500px] flex items-center">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/herosectionimages/scrap_hero.jpg)',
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
                Professional Scrap Gold & Silver Buyers
                <span className="block text-gold-300">Competitive Prices Paid</span>
              </h1>
              
              <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
                BRM Metals offers a professional, confidential service for selling your precious metal scrap. 
                Our experienced team provides accurate valuations and immediate payment.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-8">
                  <Phone className="w-5 h-5 mr-2" />
                  Request Valuation
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Buy Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">
              What We Buy
            </h2>
            <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
              We purchase all forms of precious metals in any condition
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {whatWeBuy.map((item, index) => (
              <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all duration-300 hover:shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-emerald-900 mb-2">{item.item}</h3>
                  <p className="text-emerald-600 text-sm">{item.condition}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Services Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {services.map((service, index) => (
              <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all duration-300 hover:shadow-xl">
                <CardContent className="p-8">
                  <div className="inline-block p-4 bg-emerald-100 rounded-full mb-6">
                    <div className="text-emerald-700">{service.icon}</div>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-emerald-900 mb-4">
                    {service.title}
                  </h3>
                  
                  <p className="text-emerald-600 mb-6">
                    {service.description}
                  </p>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold text-emerald-800">Process:</h4>
                    {service.process.map((step, idx) => (
                      <div key={idx} className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-emerald-700">{step}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Payment Options */}
          <div className="bg-emerald-50 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-emerald-900 mb-6 text-center">
              Payment Options
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {paymentOptions.map((option, index) => (
                <div key={index} className="flex items-center justify-center p-4 bg-white rounded-lg border border-emerald-100">
                  <FileCheck className="w-5 h-5 text-emerald-600 mr-2" />
                  <span className="text-emerald-800 font-medium">{option}</span>
                </div>
              ))}
            </div>
            <p className="text-center text-emerald-600 mt-6">
              *Minimum purchase £100. Larger quantities attract higher percentage of spot price.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-emerald-900 mb-4">Why Sell to BRM Metals?</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Scale className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="font-bold text-emerald-900 mb-2">Accurate Weighing</h3>
              <p className="text-emerald-700">Certified scales calibrated daily for precise measurements</p>
            </div>
            
            <div className="text-center">
              <div className="bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="font-bold text-emerald-900 mb-2">Live Market Prices</h3>
              <p className="text-emerald-700">Rates based on current London Fix, updated in real-time</p>
            </div>
            
            <div className="text-center">
              <div className="bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="font-bold text-emerald-900 mb-2">Secure & Confidential</h3>
              <p className="text-emerald-700">All transactions handled with complete discretion</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-800 to-emerald-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Sell Your Precious Metals?
          </h2>
          <p className="text-xl text-emerald-200 mb-10">
            Contact us today for a free, no-obligation valuation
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
              <p className="text-emerald-200">sales@brmmetals.com</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Clock className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold mb-2">Opening Hours</h4>
              <p className="text-emerald-200">Mon-Fri: 9am - 5pm</p>
            </div>
          </div>
          
          <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-10 py-6 text-lg">
            <ArrowRight className="w-5 h-5 mr-2" />
            Get Your Free Quote
          </Button>
        </div>
      </section>
    </MainLayout>
  );
}