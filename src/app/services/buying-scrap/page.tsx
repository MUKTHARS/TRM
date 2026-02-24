'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  BarChart3,
  FlaskConical,
  Microscope,
  Atom
} from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CONTACT_INFO } from '@/lib/config';

export default function BuyingScrapPage() {
  const services = [
    {
      icon: <Gem className="w-12 h-12" />,
      title: "Scrap Gold Purchasing",
      description: "We purchase all types of gold scrap including dental gold, bars, coins, filings, and jewellery of any karatage.",
      process: [
        "Free professional evaluation",
        "XRF analysis for purity",
        "Fire assay for complex items",
        "Immediate payment options"
      ],
      image: "/buyingscrap/1.png"
    },
    {
      icon: <Sparkles className="w-12 h-12" />,
      title: "Scrap Silver Purchasing",
      description: "From sterling silver items to industrial silver scrap, we offer competitive prices based on current London Fix rates.",
      process: [
        "Sterling silver evaluation",
        "Industrial scrap assessment",
        "Bullion bar purchasing",
        "Large volume collections"
      ],
      image: "/buyingscrap/2.png"
    },
    {
      icon: <Factory className="w-12 h-12" />,
      title: "Industrial Scrap",
      description: "Specialized purchasing of industrial precious metal scrap from manufacturing, electronics, and medical sectors.",
      process: [
        "Electronic scrap evaluation",
        "Medical waste processing",
        "Manufacturing by-products",
        "Catalyst recovery"
      ],
      image: "/buyingscrap/3.png"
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

  const scrapProcessSteps = [
    {
      step: "1. Initial Assessment",
      description: "We begin with a thorough visual inspection and preliminary assessment of your scrap items.",
      icon: <Search className="w-12 h-12" />,
      image: "/buyingscrap/assessment.png"
    },
    {
      step: "2. XRF Analysis",
      description: "Advanced XRF technology provides instant, non-destructive purity analysis of your precious metals.",
      icon: <Atom className="w-12 h-12" />,
      image: "/buyingscrap/xrf.png"
    },
    {
      step: "3. Fire Assay (if required)",
      description: "For complex items, we offer traditional fire assay testing for ultimate accuracy.",
      icon: <FlaskConical className="w-12 h-12" />,
      image: "/buyingscrap/fire-assay.png"
    }
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative text-white py-24 min-h-[600px] flex items-center">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/herosectionimages/scrap_hero.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Sophisticated gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl lg:text-6xl font-light mb-6 leading-tight">
              Professional Scrap Gold & Silver Buyers
              <span className="block font-bold text-gold-300 mt-2">Competitive Prices Paid</span>
            </h1>
            
            <p className="text-xl text-white/90 mb-8 leading-relaxed max-w-2xl">
              BRM Metals offers a professional, confidential service for selling your precious metal scrap. 
              Our experienced team provides accurate valuations and immediate payment.
            </p>
          </div>
        </div>
      </section>

      {/* Process Steps Section - Alternating Layout */}
      <section className="py-24 bg-gradient-to-b from-stone-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* What We Buy Section */}
          <div className="mb-20">
            <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">What We Buy</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {whatWeBuy.map((item, index) => (
                <Card key={index} className="border-stone-200 hover:border-stone-300 transition-all duration-300 hover:shadow-xl">
                  <CardContent className="p-8">
                    <h4 className="text-xl font-bold text-gray-900 mb-3">{item.item}</h4>
                    <p className="text-lg text-stone-600">{item.condition}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Our Buying Services - Redesigned with Alternating Layout */}
          <div className="mb-20">
            <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Buying Services</h3>
            <div className="space-y-12">
              {services.map((service, index) => (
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
                        
                        <div className="space-y-3">
                          <h4 className="text-base font-semibold text-stone-800">Process:</h4>
                          {service.process.map((step, idx) => (
                            <div key={idx} className="flex items-start">
                              <CheckCircle className="w-5 h-5 text-stone-500 mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-base text-gray-700">{step}</span>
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
                        
                        <div className="space-y-3">
                          <h4 className="text-base font-semibold text-stone-800">Process:</h4>
                          {service.process.map((step, idx) => (
                            <div key={idx} className="flex items-start">
                              <CheckCircle className="w-5 h-5 text-stone-500 mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-base text-gray-700">{step}</span>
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

          {/* Payment Options */}
          <div className="bg-stone-50 rounded-3xl p-10">
            <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              Payment Options
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {paymentOptions.map((option, index) => (
                <div key={index} className="flex items-center justify-center p-4 bg-white rounded-xl border border-stone-200">
                  <FileCheck className="w-5 h-5 text-stone-600 mr-2" />
                  <span className="text-stone-800 font-medium">{option}</span>
                </div>
              ))}
            </div>
            <p className="text-center text-lg text-stone-600 mt-6">
              *Minimum purchase £100. Larger quantities attract higher percentage of spot price.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-light text-gray-900 mb-12 text-center">
            Why Sell to BRM Metals?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-stone-100 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <Scale className="w-12 h-12 text-stone-700" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Accurate Weighing</h3>
              <p className="text-lg text-gray-700">Certified scales calibrated daily for precise measurements</p>
            </div>
            
            <div className="text-center">
              <div className="bg-stone-100 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <BarChart3 className="w-12 h-12 text-stone-700" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Live Market Prices</h3>
              <p className="text-lg text-gray-700">Rates based on current London Fix, updated in real-time</p>
            </div>
            
            <div className="text-center">
              <div className="bg-stone-100 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <Shield className="w-12 h-12 text-stone-700" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Secure & Confidential</h3>
              <p className="text-lg text-gray-700">All transactions handled with complete discretion</p>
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
          
          <Button size="lg" className="bg-gold-400 text-stone-900 hover:bg-gold-300 font-medium px-12 py-6 text-lg shadow-xl shadow-gold-400/20">
            <ArrowRight className="w-5 h-5 mr-2" />
            Get Your Free Quote
          </Button>
        </div>
      </section>
    </MainLayout>
  );
}