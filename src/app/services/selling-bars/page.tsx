'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  Gavel,
  Scale,
  Sparkles,
  Users,
  Building2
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
      icon: <FlaskConical className="w-12 h-12" />,
      image: "/sellbars/step1.png"
    },
    {
      step: "2. X-Ray Purity Analysis",
      description: "The collected sample is tested using an advanced X-Ray analysis machine. This identifies the exact metal composition, including:",
      icon: <Atom className="w-12 h-12" />,
      image: "/sellbars/step2.png"
    },
    {
      step: "3. Purity-Based Live Pricing",
      description: "Our offer depends entirely on your bar's purity.",
      example: "For example: If the analysis result shows Au 75.77%, this equals 18K gold. We will then offer the live 18K market price on the same day.",
      icon: <BarChart3 className="w-12 h-12" />,
      image: "/sellbars/step3.png"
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
      <section className="relative text-white py-24 min-h-[600px] flex items-center">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(/herosectionimages/goldbars.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Sophisticated gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-6xl">

            
            <h1 className="text-5xl lg:text-6xl font-light mb-6 leading-tight">
              Sell Your Gold, Silver & Platinum Bars
              <span className="block font-bold text-gold-300 mt-2">Best Prices Guaranteed</span>
            </h1>
            
            <p className="text-2xl text-white/90 mb-8 leading-relaxed max-w-2xl">
              BRM Metals is a leading buyer of investment bars from 1g to 400oz. 
              We offer competitive rates for all major brands with immediate settlement.
            </p>
            



          </div>
        </div>
      </section>

      {/* Scrap Bars Section - Redesigned with alternating image layout */}
      <section className="py-24 bg-gradient-to-b from-stone-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="max-w-3xl mx-auto text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-6">
              Sell Your Scrap Bars
              <span className="block font-bold text-gray-800 mt-2">We Make It Transparent</span>
            </h2>
            <p className="text-xl text-gray-600">
              At BRM Metals, we provide a transparent and professional service for traders who want to sell scrap gold bars.
              No guesswork, no hidden fees. Just precise scientific analysis and fair market pricing.
            </p>
          </div>

          {/* Alternating Process Steps - Large Format */}
          <div className="space-y-16 mb-24">
            {scrapProcessSteps.map((step, index) => (
              <div key={index} className="relative">
                {/* Step 1 and 3: Image Left, Content Right */}
                {index !== 1 ? (
                  <div className="grid md:grid-cols-2 gap-12 items-stretch">
                    {/* Image Column - Left */}
                    <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl bg-stone-200">
                      <Image 
                        src={step.image}
                        alt={step.step}
                        fill
                        className="object-cover"
                        priority={index === 0}
                      />
                      <div className="absolute inset-0 bg-gradient-to-br from-stone-800/30 to-transparent"></div>
                      {/* Step Number Badge */}
                      <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg">
                        <span className="text-2xl font-bold text-stone-800">Step {index + 1}</span>
                      </div>
                    </div>
                    
                    {/* Content Column - Right */}
                    <div className="bg-white rounded-3xl p-10 shadow-xl border border-stone-100 flex flex-col justify-center min-h-[500px]">
                      
                      
                      <h3 className="text-3xl font-bold text-gray-900 mb-4">{step.step}</h3>
                      <p className="text-xl text-gray-600 mb-6 leading-relaxed">{step.description}</p>
                      
                      {/* Metals list for step 2 (but step 2 is index 1, which is handled separately) */}
                      {index === 1 && (
                        <div className="mt-6 space-y-3">
                          <p className="text-lg font-medium text-gray-700">Elements detected:</p>
                          <div className="flex flex-wrap gap-3">
                            {metalsAnalyzed.map((metal, idx) => (
                              <span key={idx} className="inline-flex items-center px-4 py-2 bg-stone-100 text-stone-700 text-base rounded-full">
                                {metal}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Example for step 3 */}
                      {index === 2 && step.example && (
                        <div className="mt-6 p-6 bg-stone-50 rounded-xl border border-stone-200">
                          <p className="text-stone-800 text-lg italic leading-relaxed">
                            "{step.example}"
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Step 2: Image Right, Content Left */
                  <div className="grid md:grid-cols-2 gap-12 items-stretch">
                    {/* Content Column - Left */}
                    <div className="bg-white rounded-3xl p-10 shadow-xl border border-stone-100 flex flex-col justify-center min-h-[500px]">
                      
                      
                      <h3 className="text-3xl font-bold text-gray-900 mb-4">{step.step}</h3>
                      <p className="text-xl text-gray-600 mb-6 leading-relaxed">{step.description}</p>
                      
                      {/* Metals list for step 2 */}
                      <div className="mt-6 space-y-3">
                        <p className="text-lg font-medium text-gray-700">Elements detected:</p>
                        <div className="flex flex-wrap gap-3">
                          {metalsAnalyzed.map((metal, idx) => (
                            <span key={idx} className="inline-flex items-center px-4 py-2 bg-stone-100 text-stone-700 text-base rounded-full">
                              {metal}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    {/* Image Column - Right */}
                    <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl bg-stone-200">
                      <Image 
                        src={step.image}
                        alt={step.step}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-br from-stone-800/30 to-transparent"></div>
                      {/* Step Number Badge */}
                      <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg">
                        <span className="text-2xl font-bold text-stone-800">Step {index + 1}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Refined with all original content */}
      <section className="py-24 bg-gradient-to-br from-stone-900 to-stone-800 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400/5 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Sell Your Bars?
          </h2>
          <p className="text-xl text-emerald-200 mb-10">
            Contact our trading desk today for a competitive quote
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Phone className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-sm text-white font-bold mb-2">Call Our Trading Desk</h4>
              <p className="text-base text-emerald-200">{CONTACT_INFO.phone}</p>
              {/* <p className="text-emerald-300 text-base mt-2">Mon-Fri: 9am - 5pm</p> */}
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <Mail className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-sm text-white font-bold mb-2">Email Us</h4>
              <p className="text-base text-emerald-200">trading@brmmetals.com</p>
              {/* <p className="text-emerald-300 text-base mt-2">24hr response guaranteed</p> */}
            </div>
          </div>
          
           <Button 
                      size="lg" 
                      className="bg-gold-400 text-stone-900 hover:bg-gold-300 font-medium px-12 py-6 text-lg shadow-xl shadow-gold-400/20"
                      onClick={() => window.location.href = '/contact'}
                    >
                      <ArrowRight className="w-5 h-5 mr-2" />
                      Get Your Free Quote
                    </Button>
        </div>
      </section>
    </MainLayout>
  );
}