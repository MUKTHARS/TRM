'use client';

import React from 'react';
import Link from 'next/link';
import { 
  CheckCircle, 
  Shield, 
  Package,
  Phone,
  Mail,
  Target,
  Award,
  Clock,
  ArrowRight,
  BarChart3,
  Truck,
  Landmark,
  BadgeCheck,
  Coins,
  FileCheck
} from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CONTACT_INFO } from '@/lib/config';

export default function SellingBarsPage() {
  const barTypes = [
    {
      type: "Gold Bars",
      purities: ["999.9 Fine", "999 Fine", "995 Fine", "916 Fine (22ct)"],
      brands: ["PAMP", "Credit Suisse", "UBS", "Metalor", "Valcambi", "Perth Mint", "Royal Mint"],
      description: "We buy all major brands and sizes from 1g to 400oz Good Delivery bars"
    },
    {
      type: "Silver Bars",
      purities: ["999 Fine", "999.9 Fine"],
      brands: ["Johnson Matthey", "Engelhard", "Scottsdale", "PAMP", "Royal Mint", "UMICORE"],
      description: "Purchasing all sizes from 10g to 1000oz bars from leading refiners"
    },
    {
      type: "Platinum & Palladium Bars",
      purities: ["999.5 Fine Platinum", "999.5 Fine Palladium"],
      brands: ["Heraeus", "Johnson Matthey", "PAMP", "Valcambi", "Tanaka"],
      description: "Competitive prices for all major platinum and palladium bar brands"
    }
  ];

  const sellingProcess = [
    {
      step: "1. Contact Our Trading Desk",
      description: "Call or email with details of your bars including weight, purity, and brand",
      icon: <Phone className="w-8 h-8" />
    },
    {
      step: "2. Receive Competitive Quote",
      description: "We provide a firm quote based on current LBMA spot prices",
      icon: <BarChart3 className="w-8 h-8" />
    },
    {
      step: "3. Secure Delivery Options",
      description: "Arrange fully insured delivery or visit our facility in person",
      icon: <Truck className="w-8 h-8" />
    },
    {
      step: "4. Same-Day Payment",
      description: "Immediate bank transfer upon verification and acceptance",
      icon: <Landmark className="w-8 h-8" />
    }
  ];

  const advantages = [
    { icon: <Shield className="w-6 h-6" />, text: "Fully insured transactions" },
    { icon: <BadgeCheck className="w-6 h-6" />, text: "LBMA approved refiners" },
    { icon: <Target className="w-6 h-6" />, text: "Competitive live pricing" },
    { icon: <Clock className="w-6 h-6" />, text: "Same-day payments" },
  ];

  const acceptedBrands = [
    "PAMP", "Credit Suisse", "UBS", "Metalor", "Valcambi", "Perth Mint",
    "Royal Mint", "Johnson Matthey", "Engelhard", "Heraeus", "UMICORE",
    "Scottsdale", "Tanaka", "Argor-Heraeus", "Ohio Precious Metals"
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative text-white py-20 min-h-[500px] flex items-center">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/herosectionimages/goldbars.jpg)',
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
                Sell Your Gold, Silver & Platinum Bars
                <span className="block text-gold-300">Best Prices Guaranteed</span>
              </h1>
              
              <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
                BRM Metals is a leading buyer of investment bars from 1g to 400oz. 
                We offer competitive rates for all major brands with immediate settlement.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-8">
                  <Phone className="w-5 h-5 mr-2" />
                  Get a Quote
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bar Types Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">
              Bars We Purchase
            </h2>
            <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
              All major brands and sizes accepted - immediate quotes available
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {barTypes.map((bar, index) => (
              <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all duration-300 hover:shadow-xl">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-emerald-900 mb-4">{bar.type}</h3>
                  <p className="text-emerald-700 mb-6">{bar.description}</p>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-emerald-800 mb-2">Purities:</h4>
                      <div className="flex flex-wrap gap-2">
                        {bar.purities.map((purity, idx) => (
                          <span key={idx} className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                            {purity}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-emerald-800 mb-2">Popular Brands:</h4>
                      <div className="flex flex-wrap gap-2">
                        {bar.brands.slice(0, 4).map((brand, idx) => (
                          <span key={idx} className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                            {brand}
                          </span>
                        ))}
                        {bar.brands.length > 4 && (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                            +{bar.brands.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Process Section */}
          <div className="bg-emerald-50 rounded-2xl p-12">
            <h3 className="text-3xl font-bold text-emerald-900 mb-12 text-center">
              Simple Selling Process
            </h3>
            
            <div className="grid md:grid-cols-4 gap-8">
              {sellingProcess.map((step, index) => (
                <div key={index} className="text-center">
                  <div className="inline-block p-4 bg-white rounded-full mb-4 shadow-lg">
                    <div className="text-emerald-700">{step.icon}</div>
                  </div>
                  <h4 className="text-xl font-bold text-emerald-900 mb-2">{step.step}</h4>
                  <p className="text-emerald-700">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-emerald-900 mb-4">Why Sell to BRM Metals?</h2>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6">
            {advantages.map((adv, index) => (
              <div key={index} className="flex items-center p-4 bg-emerald-50 rounded-lg">
                <div className="text-emerald-600 mr-3">{adv.icon}</div>
                <span className="text-emerald-900 font-medium">{adv.text}</span>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-emerald-800 rounded-lg text-white">
            <div className="flex items-center">
              <FileCheck className="w-10 h-10 text-gold-300 mr-4" />
              <div>
                <h3 className="font-bold text-lg mb-1">Minimum Transaction: £1,000</h3>
                <p className="text-emerald-200">Larger quantities attract higher percentages of spot price</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-800 to-emerald-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Sell Your Bars?
          </h2>
          <p className="text-xl text-emerald-200 mb-10">
            Contact our trading desk today for a competitive quote
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Phone className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold mb-2">Call Our Trading Desk</h4>
              <p className="text-emerald-200">{CONTACT_INFO.phone}</p>
              <p className="text-emerald-300 text-sm mt-2">Mon-Fri: 9am - 5pm</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Mail className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold mb-2">Email Us</h4>
              <p className="text-emerald-200">trading@brmmetals.com</p>
              <p className="text-emerald-300 text-sm mt-2">24hr response guaranteed</p>
            </div>
          </div>
          
          <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-10 py-6 text-lg">
            <ArrowRight className="w-5 h-5 mr-2" />
            Get Your Quote Now
          </Button>
        </div>
      </section>
    </MainLayout>
  );
}