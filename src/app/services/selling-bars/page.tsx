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
  FileCheck,
  FlaskConical,
  Atom,
  Microscope,
  Gavel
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

  const scrapProcessSteps = [
    {
      step: "1. Sampling by Drilling",
      description: "To determine accurate purity, we carefully take a small sample from your bar by drilling. This ensures a fair and precise evaluation.",
      icon: <FlaskConical className="w-8 h-8" />
    },
    {
      step: "2. X-Ray Purity Analysis",
      description: "The collected sample is tested using an advanced X-Ray analysis machine. This identifies the exact metal composition, including:",
      icon: <Atom className="w-8 h-8" />
    },
    {
      step: "3. Purity-Based Live Pricing",
      description: "Our offer depends entirely on your bar's purity.",
      example: "For example: If the analysis result shows Au 75.77%, this equals 18K gold. We will then offer the live 18K market price on the same day.",
      icon: <BarChart3 className="w-8 h-8" />
    }
  ];

  const metalsAnalyzed = [
    "Au (Gold)",
    "Ag (Silver)", 
    "Pt (Platinum)",
    "Pd (Palladium)",
    "Rh (Rhodium)",
    "and other trace elements"
  ];

  const scrapAdvantages = [
    { icon: <CheckCircle className="w-5 h-5" />, text: "Transparent and accurate testing" },
    { icon: <CheckCircle className="w-5 h-5" />, text: "Advanced X-Ray metal analysis" },
    { icon: <CheckCircle className="w-5 h-5" />, text: "Live market-based pricing" },
    { icon: <CheckCircle className="w-5 h-5" />, text: "Professional and secure transaction process" }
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
            backgroundImage: 'url(/herosectionimages/goldbars.png)',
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
                  <p className=" text-lg text-emerald-700 mb-6">{bar.description}</p>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className=" text-lg font-semibold text-emerald-800 mb-2">Purities:</h4>
                      <div className="flex flex-wrap gap-2">
                        {bar.purities.map((purity, idx) => (
                          <span key={idx} className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                            {purity}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    {/* <div>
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
                    </div> */}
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
                  <p className=" text-sm text-emerald-700">{step.description}</p>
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
                <span className="text-lg text-emerald-900 font-medium">{adv.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scrap Bars Section - New content added here */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">
              Sell Your Scrap Bars
            </h2>
            <p className="text-lg text-emerald-600 max-w-2xl mx-auto">
              At BRM Metals, we provide a transparent and professional service for traders who want to sell scrap gold bars.
            </p>
          </div>

          {/* Process Steps */}
          <div className="space-y-8 mb-12">
            {scrapProcessSteps.map((step, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-md">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-700">
                      {step.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-emerald-900 mb-2">{step.step}</h3>
                    <p className="text-sm text-emerald-700 mb-2">{step.description}</p>
                    
                    {/* Metals list for step 2 */}
                    {index === 1 && (
                      <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-2">
                        {metalsAnalyzed.map((metal, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-emerald-600">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                            <span className="text-sm">{metal}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Example for step 3 */}
                    {index === 2 && step.example && (
                      <div className="mt-3 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                        <p className="text-emerald-700 text-sm italic">
                          "{step.example}"
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Why Choose BRM Metals */}
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h3 className="text-2xl font-bold text-emerald-900 mb-6 text-center">
              Why Choose BRM Metals?
            </h3>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {scrapAdvantages.map((item, index) => (
                <div key={index} className="flex items-center gap-3 p-3">
                  <div className="text-emerald-600 flex-shrink-0">
                    {item.icon}
                  </div>
                  <span className="text-sm text-emerald-800">{item.text}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-emerald-100 text-center">
              <p className="text-sm text-emerald-700 mb-6">
                If you are a trader looking to sell your scrap bars, contact BRM Metals today for a reliable and competitive offer.
              </p>
              
              <div className="flex flex-wrap gap-4 justify-center">
                <Button className="bg-emerald-700 text-white hover:bg-emerald-800">
                  <Phone className="w-4 h-4 mr-2" />
                  Contact Us About Scrap
                </Button>
                <Button variant="outline" className="border-emerald-700 text-emerald-700 hover:bg-emerald-50">
                  <Mail className="w-4 h-4 mr-2" />
                  trading@brmmetals.com
                </Button>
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