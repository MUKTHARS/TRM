'use client';

import React, { useState } from 'react';
import { 
  Scale, 
  Calculator, 
  Truck, 
  ShieldCheck, 
  Package, 
  BarChart3,
  CreditCard,
  Clock,
  Award,
  Recycle,
  Zap,
  CheckCircle,
  Mail,
  Phone,
  ArrowRight
} from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CONTACT_INFO } from '@/lib/config';

export default function ScrapPage() {
  const [weight, setWeight] = useState<string>('100');
  const [purity, setPurity] = useState<string>('18');

  const calculateValue = () => {
    const weightNum = parseFloat(weight) || 0;
    const purityNum = parseInt(purity) || 0;
    const goldPrice = 1800; // Current gold price per ounce
    const purityDecimal = purityNum / 24;
    return ((weightNum / 31.1035) * goldPrice * purityDecimal).toFixed(2);
  };

  const scrapTypes = [
    {
      category: "Gold Scrap",
      items: [
        { name: "Gold Jewellery", price: "£35-£45/g", icon: "" },
        { name: "Dental Gold", price: "£30-£40/g", icon: "" },
        { name: "Gold Coins", price: "Spot + 2-5%", icon: "" },
        { name: "Gold Bars", price: "Spot + 1-3%", icon: "" },
        { name: "Gold Plated Items", price: "£5-£15/g", icon: "" },
        { name: "Industrial Gold", price: "£40-£50/g", icon: "" },
      ]
    },
    {
      category: "Silver Scrap",
      items: [
        { name: "Silverware", price: "£0.45-£0.65/g", icon: "" },
        { name: "Silver Jewellery", price: "£0.50-£0.70/g", icon: "" },
        { name: "Silver Coins", price: "Spot + 5-10%", icon: "" },
        { name: "Dental Silver", price: "£0.40-£0.60/g", icon: "" },
        { name: "Industrial Silver", price: "£0.60-£0.80/g", icon: "" },
        { name: "Silver Plated", price: "£0.10-£0.30/g", icon: "" },
      ]
    },
    {
      category: "Other Metals",
      items: [
        { name: "Platinum", price: "£20-£30/g", icon: "" },
        { name: "Palladium", price: "£25-£35/g", icon: "" },
        { name: "Catalytic Converters", price: "£50-£200/unit", icon: "" },
        { name: "Electronic Scrap", price: "Variable", icon: "" },
        { name: "Watch Movements", price: "£10-£50/unit", icon: "" },
        { name: "Mixed Sweeps", price: "Assay Required", icon: "" },
      ]
    }
  ];

  const processSteps = [
    {
      step: "1",
      title: "Evaluation",
      description: "Free assessment of your scrap materials",
      icon: <Scale className="w-8 h-8" />
    },
    {
      step: "2",
      title: "Weighing & Testing",
      description: "Precise measurement and purity analysis",
      icon: <Calculator className="w-8 h-8" />
    },
    {
      step: "3",
      title: "Instant Quote",
      description: "Immediate cash offer based on market rates",
      icon: <CreditCard className="w-8 h-8" />
    },
    {
      step: "4",
      title: "Secure Payment",
      description: "Same-day payment via preferred method",
      icon: <ShieldCheck className="w-8 h-8" />
    }
  ];

  const benefits = [
    "Highest prices paid in the UK",
    "Instant cash payments",
    "Free collection service",
    "No quantity too small",
    "Fully insured transit",
    "Certified & accredited",
    "Environmentally responsible",
    "Transparent pricing"
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 text-white py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-gold-400 text-emerald-900 hover:bg-gold-300">
                <Recycle className="w-4 h-4 mr-2" />
                Instant Cash For Scrap
              </Badge>
              
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                Top Prices for Your
                <span className="block text-gold-300">Precious Metal Scrap</span>
              </h1>
              
              <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
                Turn your unwanted gold, silver, and platinum items into instant cash. 
                We offer the highest prices in the UK with immediate payment and free collection service.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-8">
                  <Calculator className="w-5 h-5 mr-2" />
                  Get Instant Quote
                </Button>
                <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                  <Phone className="w-5 h-5 mr-2" />
                  {CONTACT_INFO.phone}
                </Button>
              </div>
            </div>
            
            {/* Calculator Card */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <div className="flex items-center mb-6">
                <Calculator className="w-8 h-8 text-gold-300 mr-3" />
                <h3 className="text-2xl font-bold text-white">Scrap Value Calculator</h3>
              </div>
              
              <div className="space-y-6">
                <div>
                  <Label htmlFor="weight" className="text-emerald-200 block mb-2">
                    Weight (grams)
                  </Label>
                  <Input
                    id="weight"
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="bg-white/20 border-white/30 text-white"
                    placeholder="Enter weight in grams"
                  />
                </div>
                
                <div>
                  <Label htmlFor="purity" className="text-emerald-200 block mb-2">
                    Karat Purity
                  </Label>
                  <div className="flex space-x-2">
                    {['9', '14', '18', '22', '24'].map((karat) => (
                      <Button
                        key={karat}
                        type="button"
                        variant={purity === karat ? "default" : "outline"}
                        className={purity === karat ? "bg-gold-400 text-emerald-900" : "border-white/30 text-white"}
                        onClick={() => setPurity(karat)}
                      >
                        {karat}K
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div className="pt-6 border-t border-white/20">
                  <div className="text-emerald-200 mb-2">Estimated Value</div>
                  <div className="text-4xl font-bold text-gold-300">
                    £{calculateValue()}
                  </div>
                  <div className="text-sm text-emerald-300 mt-2">
                    Based on current market rates
                  </div>
                </div>
                
                <Button className="w-full bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold py-6">
                  Get Exact Quote
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scrap Types Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">
              What We Buy
            </h2>
            <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
              We accept all types of precious metal scrap - from single items to bulk quantities
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {scrapTypes.map((type, index) => (
              <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all duration-300">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold text-emerald-900 mb-6 pb-4 border-b border-emerald-100">
                    {type.category}
                  </h3>
                  
                  <div className="space-y-4">
                    {type.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 hover:bg-emerald-50 rounded-lg transition-colors">
                        <div className="flex items-center">
                          <span className="text-2xl mr-3">{item.icon}</span>
                          <span className="font-medium text-emerald-800">{item.name}</span>
                        </div>
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
                          {item.price}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">
              Simple 4-Step Process
            </h2>
            <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
              Get paid quickly and securely for your precious metal scrap
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {processSteps.map((step, index) => (
              <div key={index} className="relative">
                <div className="bg-white rounded-2xl p-8 text-center border border-emerald-200 h-full">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-2xl font-bold mb-6">
                    {step.step}
                  </div>
                  <div className="inline-block p-3 bg-emerald-100 rounded-full mb-4">
                    <div className="text-emerald-700">{step.icon}</div>
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-emerald-600">
                    {step.description}
                  </p>
                </div>
                
                {index < 3 && (
                  <div className="hidden md:block absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2">
                    <ArrowRight className="w-8 h-8 text-emerald-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-emerald-900 mb-8">
                Why Choose BRM Metals for Scrap?
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center p-3 bg-emerald-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 flex-shrink-0" />
                    <span className="text-emerald-800">{benefit}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-10 bg-gradient-to-r from-emerald-100 to-emerald-50 rounded-xl p-6 border border-emerald-200">
                <div className="flex items-center mb-4">
                  <Award className="w-8 h-8 text-gold-400 mr-3" />
                  <h4 className="text-xl font-bold text-emerald-900">Price Match Guarantee</h4>
                </div>
                <p className="text-emerald-700">
                  Found a better price? We&apos;ll match it and beat it by 2%! Our transparent pricing ensures you always get the best value for your scrap metals.
                </p>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-6">Get Your Free Quote Today</h3>
              
              <div className="space-y-6">
                <div className="flex items-center">
                  <Truck className="w-6 h-6 text-gold-300 mr-3" />
                  <div>
                    <div className="font-bold">Free Collection Service</div>
                    <div className="text-emerald-200 text-sm">For scrap over £500 value</div>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Clock className="w-6 h-6 text-gold-300 mr-3" />
                  <div>
                    <div className="font-bold">Same-Day Payment</div>
                    <div className="text-emerald-200 text-sm">Instant bank transfer available</div>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <ShieldCheck className="w-6 h-6 text-gold-300 mr-3" />
                  <div>
                    <div className="font-bold">Fully Insured</div>
                    <div className="text-emerald-200 text-sm">£10 million coverage</div>
                  </div>
                </div>
                
                <div className="pt-6 border-t border-white/20">
                  <Button className="w-full bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold py-6">
                    <Mail className="w-5 h-5 mr-2" />
                    Request Collection
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-800 to-emerald-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Sell Your Scrap?
          </h2>
          <p className="text-xl text-emerald-200 mb-10 max-w-3xl mx-auto">
            Contact us today for a free, no-obligation quote on your precious metal scrap
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-10">
              <Phone className="w-5 h-5 mr-2" />
              Call Now: {CONTACT_INFO.phone}
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
              <Mail className="w-5 h-5 mr-2" />
              Email Photos for Quote
            </Button>
          </div>
        </div>
      </section>

      {/* Information Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-6">
                Frequently Asked Questions
              </h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">
                    How quickly will I get paid?
                  </h3>
                  <p className="text-emerald-700">
                    Payments are processed same-day upon acceptance of our offer. Bank transfers typically arrive within 2 hours.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">
                    Do you offer free collection?
                  </h3>
                  <p className="text-emerald-700">
                    Yes! We offer free collection for scrap valued over £500. For smaller amounts, we provide prepaid Royal Mail labels.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">
                    How do you determine the price?
                  </h3>
                  <p className="text-emerald-700">
                    Prices are based on current London Metal Exchange rates, adjusted for purity and weight. We provide transparent pricing with no hidden fees.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-emerald-50 rounded-xl p-8 border border-emerald-200">
              <h3 className="text-2xl font-bold text-emerald-900 mb-6">
                Get Started Today
              </h3>
              
              <div className="space-y-6">
                <div className="flex items-center">
                  <Zap className="w-6 h-6 text-emerald-600 mr-3" />
                  <div>
                    <h4 className="font-bold text-emerald-900">Instant Online Quotes</h4>
                    <p className="text-emerald-700 text-sm">Get a price estimate in seconds</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <ShieldCheck className="w-6 h-6 text-emerald-600 mr-3" />
                  <div>
                    <h4 className="font-bold text-emerald-900">Fully Insured Service</h4>
                    <p className="text-emerald-700 text-sm">£10 million insurance coverage</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <BarChart3 className="w-6 h-6 text-emerald-600 mr-3" />
                  <div>
                    <h4 className="font-bold text-emerald-900">Live Market Prices</h4>
                    <p className="text-emerald-700 text-sm">Always competitive rates</p>
                  </div>
                </div>
                
                <Button className="w-full bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold mt-6">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Start Selling Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}



// 'use client';

// import React, { useState } from 'react';
// import Link from 'next/link';
// import Image from 'next/image';
// import { 
//   Scale, 
//   Calculator, 
//   Truck, 
//   ShieldCheck, 
//   Package, 
//   BarChart3,
//   CreditCard,
//   Clock,
//   Award,
//   Recycle,
//   Zap,
//   CheckCircle,
//   Mail,
//   Phone
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { CONTACT_INFO } from '@/lib/config';

// export default function ScrapPage() {
//   const [weight, setWeight] = useState<string>('100');
//   const [purity, setPurity] = useState<string>('18');

//   const calculateValue = () => {
//     const weightNum = parseFloat(weight) || 0;
//     const purityNum = parseInt(purity) || 0;
//     const goldPrice = 1800; // Current gold price per ounce
//     const purityDecimal = purityNum / 24;
//     return ((weightNum / 31.1035) * goldPrice * purityDecimal).toFixed(2);
//   };

//   const scrapTypes = [
//     {
//       category: "Gold Scrap",
//       items: [
//         { name: "Gold Jewellery", price: "£35-£45/g", icon: "💍" },
//         { name: "Dental Gold", price: "£30-£40/g", icon: "🦷" },
//         { name: "Gold Coins", price: "Spot + 2-5%", icon: "🪙" },
//         { name: "Gold Bars", price: "Spot + 1-3%", icon: "⬛" },
//         { name: "Gold Plated Items", price: "£5-£15/g", icon: "✨" },
//         { name: "Industrial Gold", price: "£40-£50/g", icon: "🏭" },
//       ]
//     },
//     {
//       category: "Silver Scrap",
//       items: [
//         { name: "Silverware", price: "£0.45-£0.65/g", icon: "🍴" },
//         { name: "Silver Jewellery", price: "£0.50-£0.70/g", icon: "📿" },
//         { name: "Silver Coins", price: "Spot + 5-10%", icon: "💰" },
//         { name: "Dental Silver", price: "£0.40-£0.60/g", icon: "🦷" },
//         { name: "Industrial Silver", price: "£0.60-£0.80/g", icon: "🔌" },
//         { name: "Silver Plated", price: "£0.10-£0.30/g", icon: "🥄" },
//       ]
//     },
//     {
//       category: "Other Metals",
//       items: [
//         { name: "Platinum", price: "£20-£30/g", icon: "⚪" },
//         { name: "Palladium", price: "£25-£35/g", icon: "🔘" },
//         { name: "Catalytic Converters", price: "£50-£200/unit", icon: "🚗" },
//         { name: "Electronic Scrap", price: "Variable", icon: "💻" },
//         { name: "Watch Movements", price: "£10-£50/unit", icon: "⌚" },
//         { name: "Mixed Sweeps", price: "Assay Required", icon: "🧹" },
//       ]
//     }
//   ];

//   const processSteps = [
//     {
//       step: "1",
//       title: "Evaluation",
//       description: "Free assessment of your scrap materials",
//       icon: <Scale className="w-8 h-8" />
//     },
//     {
//       step: "2",
//       title: "Weighing & Testing",
//       description: "Precise measurement and purity analysis",
//       icon: <Calculator className="w-8 h-8" />
//     },
//     {
//       step: "3",
//       title: "Instant Quote",
//       description: "Immediate cash offer based on market rates",
//       icon: <CreditCard className="w-8 h-8" />
//     },
//     {
//       step: "4",
//       title: "Secure Payment",
//       description: "Same-day payment via preferred method",
//       icon: <ShieldCheck className="w-8 h-8" />
//     }
//   ];

//   const benefits = [
//     "Highest prices paid in the UK",
//     "Instant cash payments",
//     "Free collection service",
//     "No quantity too small",
//     "Fully insured transit",
//     "Certified & accredited",
//     "Environmentally responsible",
//     "Transparent pricing"
//   ];

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50">
//       {/* Hero Section */}
//       <section className="relative bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 text-white py-20 overflow-hidden">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid lg:grid-cols-2 gap-12 items-center">
//             <div>
//               <Badge className="mb-4 bg-gold-400 text-emerald-900 hover:bg-gold-300">
//                 <Recycle className="w-4 h-4 mr-2" />
//                 Instant Cash For Scrap
//               </Badge>
              
//               <h1 className="text-5xl font-bold mb-6 leading-tight">
//                 Top Prices for Your
//                 <span className="block text-gold-300">Precious Metal Scrap</span>
//               </h1>
              
//               <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
//                 Turn your unwanted gold, silver, and platinum items into instant cash. 
//                 We offer the highest prices in the UK with immediate payment and free collection service.
//               </p>
              
//               <div className="flex flex-wrap gap-4">
//                 <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-8">
//                   <Calculator className="w-5 h-5 mr-2" />
//                   Get Instant Quote
//                 </Button>
//                 <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
//                   <Phone className="w-5 h-5 mr-2" />
//                   {CONTACT_INFO.phone}
//                 </Button>
//               </div>
//             </div>
            
//             {/* Calculator Card */}
//             <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
//               <div className="flex items-center mb-6">
//                 <Calculator className="w-8 h-8 text-gold-300 mr-3" />
//                 <h3 className="text-2xl font-bold text-white">Scrap Value Calculator</h3>
//               </div>
              
//               <div className="space-y-6">
//                 <div>
//                   <Label htmlFor="weight" className="text-emerald-200 block mb-2">
//                     Weight (grams)
//                   </Label>
//                   <Input
//                     id="weight"
//                     type="number"
//                     value={weight}
//                     onChange={(e) => setWeight(e.target.value)}
//                     className="bg-white/20 border-white/30 text-white"
//                     placeholder="Enter weight in grams"
//                   />
//                 </div>
                
//                 <div>
//                   <Label htmlFor="purity" className="text-emerald-200 block mb-2">
//                     Karat Purity
//                   </Label>
//                   <div className="flex space-x-2">
//                     {['9', '14', '18', '22', '24'].map((karat) => (
//                       <Button
//                         key={karat}
//                         type="button"
//                         variant={purity === karat ? "default" : "outline"}
//                         className={purity === karat ? "bg-gold-400 text-emerald-900" : "border-white/30 text-white"}
//                         onClick={() => setPurity(karat)}
//                       >
//                         {karat}K
//                       </Button>
//                     ))}
//                   </div>
//                 </div>
                
//                 <div className="pt-6 border-t border-white/20">
//                   <div className="text-emerald-200 mb-2">Estimated Value</div>
//                   <div className="text-4xl font-bold text-gold-300">
//                     £{calculateValue()}
//                   </div>
//                   <div className="text-sm text-emerald-300 mt-2">
//                     Based on current market rates
//                   </div>
//                 </div>
                
//                 <Button className="w-full bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold py-6">
//                   Get Exact Quote
//                 </Button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Scrap Types Section */}
//       <section className="py-20">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center mb-16">
//             <h2 className="text-4xl font-bold text-emerald-900 mb-4">
//               What We Buy
//             </h2>
//             <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
//               We accept all types of precious metal scrap - from single items to bulk quantities
//             </p>
//           </div>

//           <div className="grid lg:grid-cols-3 gap-8">
//             {scrapTypes.map((type, index) => (
//               <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all duration-300">
//                 <CardContent className="p-6">
//                   <h3 className="text-2xl font-bold text-emerald-900 mb-6 pb-4 border-b border-emerald-100">
//                     {type.category}
//                   </h3>
                  
//                   <div className="space-y-4">
//                     {type.items.map((item, idx) => (
//                       <div key={idx} className="flex items-center justify-between p-3 hover:bg-emerald-50 rounded-lg transition-colors">
//                         <div className="flex items-center">
//                           <span className="text-2xl mr-3">{item.icon}</span>
//                           <span className="font-medium text-emerald-800">{item.name}</span>
//                         </div>
//                         <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
//                           {item.price}
//                         </Badge>
//                       </div>
//                     ))}
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Process Steps */}
//       <section className="py-20 bg-emerald-50">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center mb-16">
//             <h2 className="text-4xl font-bold text-emerald-900 mb-4">
//               Simple 4-Step Process
//             </h2>
//             <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
//               Get paid quickly and securely for your precious metal scrap
//             </p>
//           </div>

//           <div className="grid md:grid-cols-4 gap-8">
//             {processSteps.map((step, index) => (
//               <div key={index} className="relative">
//                 <div className="bg-white rounded-2xl p-8 text-center border border-emerald-200 h-full">
//                   <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-2xl font-bold mb-6">
//                     {step.step}
//                   </div>
//                   <div className="inline-block p-3 bg-emerald-100 rounded-full mb-4">
//                     <div className="text-emerald-700">{step.icon}</div>
//                   </div>
//                   <h3 className="text-xl font-bold text-emerald-900 mb-3">
//                     {step.title}
//                   </h3>
//                   <p className="text-emerald-600">
//                     {step.description}
//                   </p>
//                 </div>
                
//                 {index < 3 && (
//                   <div className="hidden md:block absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2">
//                     <ArrowRight className="w-8 h-8 text-emerald-300" />
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Benefits */}
//       <section className="py-20">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid lg:grid-cols-2 gap-12 items-center">
//             <div>
//               <h2 className="text-4xl font-bold text-emerald-900 mb-8">
//                 Why Choose BRM Metals for Scrap?
//               </h2>
              
//               <div className="grid grid-cols-2 gap-4">
//                 {benefits.map((benefit, index) => (
//                   <div key={index} className="flex items-center p-3 bg-emerald-50 rounded-lg">
//                     <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 flex-shrink-0" />
//                     <span className="text-emerald-800">{benefit}</span>
//                   </div>
//                 ))}
//               </div>
              
//               <div className="mt-10 bg-gradient-to-r from-emerald-100 to-emerald-50 rounded-xl p-6 border border-emerald-200">
//                 <div className="flex items-center mb-4">
//                   <Award className="w-8 h-8 text-gold-400 mr-3" />
//                   <h4 className="text-xl font-bold text-emerald-900">Price Match Guarantee</h4>
//                 </div>
//                 <p className="text-emerald-700">
//                   Found a better price? We&apos;ll match it and beat it by 2%! Our transparent pricing ensures you always get the best value for your scrap metals.
//                 </p>
//               </div>
//             </div>
            
//             <div className="bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-2xl p-8 text-white">
//               <h3 className="text-2xl font-bold mb-6">Get Your Free Quote Today</h3>
              
//               <div className="space-y-6">
//                 <div className="flex items-center">
//                   <Truck className="w-6 h-6 text-gold-300 mr-3" />
//                   <div>
//                     <div className="font-bold">Free Collection Service</div>
//                     <div className="text-emerald-200 text-sm">For scrap over £500 value</div>
//                   </div>
//                 </div>
                
//                 <div className="flex items-center">
//                   <Clock className="w-6 h-6 text-gold-300 mr-3" />
//                   <div>
//                     <div className="font-bold">Same-Day Payment</div>
//                     <div className="text-emerald-200 text-sm">Instant bank transfer available</div>
//                   </div>
//                 </div>
                
//                 <div className="flex items-center">
//                   <ShieldCheck className="w-6 h-6 text-gold-300 mr-3" />
//                   <div>
//                     <div className="font-bold">Fully Insured</div>
//                     <div className="text-emerald-200 text-sm">£10 million coverage</div>
//                   </div>
//                 </div>
                
//                 <div className="pt-6 border-t border-white/20">
//                   <Button className="w-full bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold py-6">
//                     <Mail className="w-5 h-5 mr-2" />
//                     Request Collection
//                   </Button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="py-20 bg-gradient-to-r from-emerald-800 to-emerald-900">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
//           <h2 className="text-4xl font-bold text-white mb-6">
//             Ready to Sell Your Scrap?
//           </h2>
//           <p className="text-xl text-emerald-200 mb-10 max-w-3xl mx-auto">
//             Contact us today for a free, no-obligation quote on your precious metal scrap
//           </p>
          
//           <div className="flex flex-col sm:flex-row gap-4 justify-center">
//             <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-10">
//               <Phone className="w-5 h-5 mr-2" />
//               Call Now: {CONTACT_INFO.phone}
//             </Button>
//             <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
//               <Mail className="w-5 h-5 mr-2" />
//               Email Photos for Quote
//             </Button>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }

// function ArrowRight(props: React.SVGProps<SVGSVGElement>) {
//   return (
//     <svg
//       xmlns="http://www.w3.org/2000/svg"
//       width="24"
//       height="24"
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       {...props}
//     >
//       <path d="M5 12h14" />
//       <path d="m12 5 7 7-7 7" />
//     </svg>
//   );
// }