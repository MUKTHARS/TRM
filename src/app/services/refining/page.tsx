'use client';

import React from 'react';
import Link from 'next/link';
import { 
  CheckCircle, 
  Droplets, 
  Factory, 
  Recycle, 
  Shield, 
  Zap,
  Phone,
  Mail,
  Target,
  Award,
  Users,
  Clock,
  ArrowRight
} from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CONTACT_INFO } from '@/lib/config';

export default function RefiningPage() {
  const services = [
    {
      icon: <Droplets className="w-8 h-8" />,
      title: "Gold Refining",
      description: "Using the Miller process, we introduce chlorine into the melt converting base metals to metal chlorides, upgrading scrap gold to over 95% purity.",
      process: [
        "Initial melt in induction furnaces",
        "Miller process for purification",
        "Aqua Regia chemical treatment",
        "Production of .9999 fine gold"
      ]
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Silver Refining",
      description: "Silver is refined using the Balbach Electrorefining process to a very high standard with full recovery of all other metals found in scrap bullion.",
      process: [
        "Balbach Electrorefining process",
        "Full metal recovery system",
        "Environmentally friendly electrolyte treatment",
        "High-purity silver production"
      ]
    },
    {
      icon: <Factory className="w-8 h-8" />,
      title: "Evaluation & Analysis",
      description: "Preparation and evaluation of low-grade materials such as sweeps or used crucibles under strictly supervised conditions.",
      process: [
        "ICP-OES and XRF analysis",
        "Cupellation/fire assay",
        "Titration methods",
        "Independent assessment available"
      ]
    }
  ];

  const capabilities = [
    { label: "Small melts (1-2kg)", value: "✓" },
    { label: "Industrial melts (up to 300kg)", value: "✓" },
    { label: "Homogeneous consistency", value: "✓" },
    { label: "Forward selling available", value: "✓" },
    { label: "Advance payments", value: "✓" },
    { label: "All major currencies", value: "✓" },
    { label: "Environmentally friendly", value: "✓" },
    { label: "Maximum efficiency", value: "✓" },
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-gold-400 text-emerald-900 hover:bg-gold-300">
                <Award className="w-4 h-4 mr-2" />
                Established London 1967
              </Badge>
              
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                UK&apos;s Premier
                <span className="block text-gold-300">Gold & Silver Refinery</span>
              </h1>
              
              <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
                BRM Metals operates one of the UK&apos;s largest and most technologically advanced precious metal refineries, 
                with an international reputation for integrity and professionalism.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-8">
                  <Phone className="w-5 h-5 mr-2" />
                  Request Quote
                </Button>
                <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                  Learn More
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { icon: <Target />, label: "Over 95% Purity", value: "Gold" },
                    { icon: <Shield />, label: "Secure Processing", value: "Guaranteed" },
                    { icon: <Users />, label: "Satisfied Clients", value: "1000+" },
                    { icon: <Clock />, label: "Fast Turnaround", value: "5-7 Days" },
                  ].map((stat, idx) => (
                    <div key={idx} className="text-center p-4 bg-white/5 rounded-xl">
                      <div className="inline-block p-3 bg-gold-400/20 rounded-full mb-3">
                        <div className="text-gold-300">{stat.icon}</div>
                      </div>
                      <div className="text-2xl font-bold text-gold-300">{stat.value}</div>
                      <div className="text-sm text-emerald-200 mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">
              Advanced Refining Processes
            </h2>
            <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
              Our state-of-the-art facility combines traditional expertise with cutting-edge technology
            </p>
          </div>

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
                    <h4 className="font-semibold text-emerald-800">Process Steps:</h4>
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

          {/* Capabilities Grid */}
          <div className="bg-emerald-50 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-emerald-900 mb-8 text-center">
              Our Refining Capabilities
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {capabilities.map((cap, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-lg border border-emerald-100">
                  <span className="text-emerald-800">{cap.label}</span>
                  <span className="text-emerald-600 font-semibold">{cap.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-800 to-emerald-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Refine Your Precious Metals?
          </h2>
          <p className="text-xl text-emerald-200 mb-10 max-w-3xl mx-auto">
            Contact our refining specialists today for a confidential consultation and quote
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <Phone className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold text-lg mb-2">Call Us Direct</h4>
              <p className="text-emerald-200">{CONTACT_INFO.phone}</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <Mail className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold text-lg mb-2">Email Inquiry</h4>
              <p className="text-emerald-200">refining@brmmetals.com</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <Recycle className="w-10 h-10 text-gold-300 mx-auto mb-4" />
              <h4 className="text-white font-bold text-lg mb-2">Submit Materials</h4>
              <p className="text-emerald-200">Schedule a secure drop-off</p>
            </div>
          </div>
          
          <div className="mt-12">
            <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-10 py-6 text-lg">
              Start Your Refining Project
            </Button>
          </div>
        </div>
      </section>

      {/* Information Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-8">
            Why Choose BRM Metals Refinery?
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start">
                <Shield className="w-6 h-6 text-emerald-600 mt-1 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">Secure & Insured</h3>
                  <p className="text-emerald-700">
                    All materials are processed under CCTV surveillance with £10 million insurance coverage.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Target className="w-6 h-6 text-emerald-600 mt-1 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">Maximum Recovery</h3>
                  <p className="text-emerald-700">
                    Our advanced processes ensure 99.9%+ recovery rates for all precious metals.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Clock className="w-6 h-6 text-emerald-600 mt-1 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">Fast Turnaround</h3>
                  <p className="text-emerald-700">
                    Standard refining completed in 5-7 business days with express service available.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
              <h3 className="text-xl font-bold text-emerald-900 mb-4">Ready to Get Started?</h3>
              <p className="text-emerald-700 mb-6">
                Contact our refining team today for a free consultation and competitive quote.
              </p>
              <Button className="w-full bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold">
                <ArrowRight className="w-4 h-4 mr-2" />
                Get Your Free Quote
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

// 'use client';

// import React from 'react';
// import Link from 'next/link';
// import Image from 'next/image';
// import { 
//   CheckCircle, 
//   Droplets, 
//   Factory, 
//   Recycle, 
//   Shield, 
//   Zap,
//   Phone,
//   Mail,
//   Target,
//   Award,
//   Users,
//   Clock
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge'
// import { CONTACT_INFO } from '@/lib/config';
// import { Header } from '@/components/layout/header';
// import { Footer } from '@/components/layout/footer';

// export default function RefiningPage() {
//   const services = [
//     {
//       icon: <Droplets className="w-8 h-8" />,
//       title: "Gold Refining",
//       description: "Using the Miller process, we introduce chlorine into the melt converting base metals to metal chlorides, upgrading scrap gold to over 95% purity.",
//       process: [
//         "Initial melt in induction furnaces",
//         "Miller process for purification",
//         "Aqua Regia chemical treatment",
//         "Production of .9999 fine gold"
//       ]
//     },
//     {
//       icon: <Zap className="w-8 h-8" />,
//       title: "Silver Refining",
//       description: "Silver is refined using the Balbach Electrorefining process to a very high standard with full recovery of all other metals found in scrap bullion.",
//       process: [
//         "Balbach Electrorefining process",
//         "Full metal recovery system",
//         "Environmentally friendly electrolyte treatment",
//         "High-purity silver production"
//       ]
//     },
//     {
//       icon: <Factory className="w-8 h-8" />,
//       title: "Evaluation & Analysis",
//       description: "Preparation and evaluation of low-grade materials such as sweeps or used crucibles under strictly supervised conditions.",
//       process: [
//         "ICP-OES and XRF analysis",
//         "Cupellation/fire assay",
//         "Titration methods",
//         "Independent assessment available"
//       ]
//     }
//   ];

//   const capabilities = [
//     { label: "Small melts (1-2kg)", value: "✓" },
//     { label: "Industrial melts (up to 300kg)", value: "✓" },
//     { label: "Homogeneous consistency", value: "✓" },
//     { label: "Forward selling available", value: "✓" },
//     { label: "Advance payments", value: "✓" },
//     { label: "All major currencies", value: "✓" },
//     { label: "Environmentally friendly", value: "✓" },
//     { label: "Maximum efficiency", value: "✓" },
//   ];

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50">
//       {/* Hero Section */}
//       <section className="relative bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 text-white py-20">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid lg:grid-cols-2 gap-12 items-center">
//             <div>
//               <Badge className="mb-4 bg-gold-400 text-emerald-900 hover:bg-gold-300">
//                 <Award className="w-4 h-4 mr-2" />
//                 Established London 1967
//               </Badge>
              
//               <h1 className="text-5xl font-bold mb-6 leading-tight">
//                 UK&apos;s Premier
//                 <span className="block text-gold-300">Gold & Silver Refinery</span>
//               </h1>
              
//               <p className="text-xl text-emerald-100 mb-8 leading-relaxed">
//                 BRM Metals operates one of the UK&apos;s largest and most technologically advanced precious metal refineries, 
//                 with an international reputation for integrity and professionalism.
//               </p>
              
//               <div className="flex flex-wrap gap-4">
//                 <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-8">
//                   <Phone className="w-5 h-5 mr-2" />
//                   Request Quote
//                 </Button>
//                 <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
//                   Learn More
//                 </Button>
//               </div>
//             </div>
            
//             <div className="relative">
//               <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
//                 <div className="grid grid-cols-2 gap-6">
//                   {[
//                     { icon: <Target />, label: "Over 95% Purity", value: "Gold" },
//                     { icon: <Shield />, label: "Secure Processing", value: "Guaranteed" },
//                     { icon: <Users />, label: "Satisfied Clients", value: "1000+" },
//                     { icon: <Clock />, label: "Fast Turnaround", value: "5-7 Days" },
//                   ].map((stat, idx) => (
//                     <div key={idx} className="text-center p-4 bg-white/5 rounded-xl">
//                       <div className="inline-block p-3 bg-gold-400/20 rounded-full mb-3">
//                         <div className="text-gold-300">{stat.icon}</div>
//                       </div>
//                       <div className="text-2xl font-bold text-gold-300">{stat.value}</div>
//                       <div className="text-sm text-emerald-200 mt-1">{stat.label}</div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Process Section */}
//       <section className="py-20">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center mb-16">
//             <h2 className="text-4xl font-bold text-emerald-900 mb-4">
//               Advanced Refining Processes
//             </h2>
//             <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
//               Our state-of-the-art facility combines traditional expertise with cutting-edge technology
//             </p>
//           </div>

//           <div className="grid md:grid-cols-3 gap-8 mb-16">
//             {services.map((service, index) => (
//               <Card key={index} className="border-emerald-200 hover:border-emerald-300 transition-all duration-300 hover:shadow-xl">
//                 <CardContent className="p-8">
//                   <div className="inline-block p-4 bg-emerald-100 rounded-full mb-6">
//                     <div className="text-emerald-700">{service.icon}</div>
//                   </div>
                  
//                   <h3 className="text-2xl font-bold text-emerald-900 mb-4">
//                     {service.title}
//                   </h3>
                  
//                   <p className="text-emerald-600 mb-6">
//                     {service.description}
//                   </p>
                  
//                   <div className="space-y-3">
//                     <h4 className="font-semibold text-emerald-800">Process Steps:</h4>
//                     {service.process.map((step, idx) => (
//                       <div key={idx} className="flex items-start">
//                         <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
//                         <span className="text-emerald-700">{step}</span>
//                       </div>
//                     ))}
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>

//           {/* Capabilities Grid */}
//           <div className="bg-emerald-50 rounded-2xl p-8">
//             <h3 className="text-2xl font-bold text-emerald-900 mb-8 text-center">
//               Our Refining Capabilities
//             </h3>
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//               {capabilities.map((cap, idx) => (
//                 <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-lg border border-emerald-100">
//                   <span className="text-emerald-800">{cap.label}</span>
//                   <span className="text-emerald-600 font-semibold">{cap.value}</span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="py-20 bg-gradient-to-r from-emerald-800 to-emerald-900">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
//           <h2 className="text-4xl font-bold text-white mb-6">
//             Ready to Refine Your Precious Metals?
//           </h2>
//           <p className="text-xl text-emerald-200 mb-10 max-w-3xl mx-auto">
//             Contact our refining specialists today for a confidential consultation and quote
//           </p>
          
//           <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
//               <Phone className="w-10 h-10 text-gold-300 mx-auto mb-4" />
//               <h4 className="text-white font-bold text-lg mb-2">Call Us Direct</h4>
//               <p className="text-emerald-200">{CONTACT_INFO.phone}</p>
//             </div>
            
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
//               <Mail className="w-10 h-10 text-gold-300 mx-auto mb-4" />
//               <h4 className="text-white font-bold text-lg mb-2">Email Inquiry</h4>
//               <p className="text-emerald-200">refining@brmmetals.com</p>
//             </div>
            
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
//               <Recycle className="w-10 h-10 text-gold-300 mx-auto mb-4" />
//               <h4 className="text-white font-bold text-lg mb-2">Submit Materials</h4>
//               <p className="text-emerald-200">Schedule a secure drop-off</p>
//             </div>
//           </div>
          
//           <div className="mt-12">
//             <Button size="lg" className="bg-gold-400 text-emerald-900 hover:bg-gold-300 font-semibold px-10 py-6 text-lg">
//               Start Your Refining Project
//             </Button>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }

// // 'use client';

// // import React from 'react';
// // import Link from 'next/link';
// // import { ArrowRight, Shield, Award, Clock, CheckCircle, Recycle, Zap, Users } from 'lucide-react';
// // import { Button } from '@/components/ui/button';
// // import MainLayout from '@/components/layout/main-layout';

// // export default function RefiningPage() {
// //   return (
// //     <MainLayout>
// //       {/* Hero Section */}
// //       <section
// //         className="relative text-white overflow-hidden min-h-[55vh] flex items-center"
// //         style={{ backgroundColor: '#1a472a' }}
// //       >
// //         <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
// //         <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/15 via-transparent to-emerald-900/10"></div>

// //         <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
// //           <div className="text-center">
// //             <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
// //               <span className="text-white block mb-2 drop-shadow-lg">Professional</span>
// //               <span
// //                 className="block bg-gradient-to-r from-amber-200 via-amber-100 to-white bg-clip-text text-transparent font-serif"
// //                 style={{ color: 'transparent' }}
// //               >
// //                 Metals Refining
// //               </span>
// //             </h1>

// //             <p className="text-xl lg:text-2xl text-emerald-100 leading-relaxed max-w-4xl mx-auto mb-8">
// //               Transform your precious metals with our state-of-the-art refining services.
// //               Get maximum value from your gold, silver, platinum, and palladium.
// //             </p>

// //             <div className="flex flex-col sm:flex-row gap-4 justify-center">
// //               <Button
// //                 size="xl"
// //                 style={{
// //                   backgroundColor: '#d4af37', // Gold
// //                   color: '#1a472a' // Emerald Green text
// //                 }}
// //                 className="group shadow-2xl hover:bg-amber-500"
// //                 asChild
// //               >
// //                 <Link href="/services/refining/quote">
// //                   <Recycle className="mr-2 w-5 h-5" />
// //                   Get Quote Now
// //                   <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
// //                 </Link>
// //               </Button>

// //               <Button
// //                 size="xl"
// //                 style={{
// //                   backgroundColor: 'rgba(255, 255, 255, 0.1)',
// //                   borderColor: 'rgba(255, 255, 255, 0.2)',
// //                   color: 'white'
// //                 }}
// //                 className="hover:bg-white/20 border backdrop-blur-sm"
// //                 asChild
// //               >
// //                 <Link href="/pricing">
// //                   <Shield className="mr-2 w-5 h-5" />
// //                   View Pricing
// //                 </Link>
// //               </Button>
// //             </div>
// //           </div>
// //         </div>
// //       </section>

// //       {/* Services Section */}
// //       <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //           <div className="text-center mb-20">
// //             <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
// //               Our Refining Services
// //             </h2>
// //             <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
// //               Advanced refining technology combined with decades of expertise to deliver
// //               the highest purity and maximum recovery rates.
// //             </p>
// //           </div>

// //           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
// //             {[
// //               {
// //                 icon: Recycle,
// //                 title: 'Gold Refining',
// //                 description: 'Professional gold refining services with up to 99.99% purity guarantee.',
// //                 features: ['Fire Assay Testing', 'Chemical Analysis', 'Fast Processing']
// //               },
// //               {
// //                 icon: Shield,
// //                 title: 'Silver Recovery',
// //                 description: 'Complete silver recovery from various sources including jewelry and electronics.',
// //                 features: ['Electronic Scrap', 'Jewelry Recovery', 'Industrial Silver']
// //               },
// //               {
// //                 icon: Award,
// //                 title: 'Platinum Group',
// //                 description: 'Specialized refining for platinum, palladium, and rhodium metals.',
// //                 features: ['Catalytic Converters', 'Industrial Waste', 'Jewelry Refining']
// //               },
// //               {
// //                 icon: Zap,
// //                 title: 'Quick Processing',
// //                 description: 'Fast turnaround times with transparent tracking throughout the process.',
// //                 features: ['24-48 Hour Processing', 'Real-time Updates', 'Secure Handling']
// //               },
// //               {
// //                 icon: Users,
// //                 title: 'Expert Analysis',
// //                 description: 'Professional assaying and analysis by certified precious metals experts.',
// //                 features: ['Certified Testing', 'Detailed Reports', 'Quality Assurance']
// //               },
// //               {
// //                 icon: Clock,
// //                 title: 'Flexible Scheduling',
// //                 description: 'Convenient pickup and drop-off services to fit your schedule.',
// //                 features: ['Pickup Service', 'Flexible Hours', 'Secure Transport']
// //               }
// //             ].map((service, index) => (
// //               <div key={index} className="group">
// //                 <div
// //                   className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-100"
// //                   style={{ borderColor: '#d4eee1' }}
// //                 >
// //                   <div
// //                     className="w-16 h-16 bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300"
// //                   >
// //                     <service.icon className="w-8 h-8 text-amber-200" />
// //                   </div>
// //                   <h3 className="text-xl font-bold text-emerald-900 mb-3 text-center">{service.title}</h3>
// //                   <p className="text-emerald-800 text-center leading-relaxed mb-4">{service.description}</p>
// //                   <ul className="space-y-2">
// //                     {service.features.map((feature, idx) => (
// //                       <li key={idx} className="flex items-center text-sm text-emerald-700">
// //                         <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
// //                         {feature}
// //                       </li>
// //                     ))}
// //                   </ul>
// //                 </div>
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </section>

// //       {/* Process Section */}
// //       <section className="py-24 bg-white">
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //           <div className="text-center mb-20">
// //             <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
// //               Our Refining Process
// //             </h2>
// //             <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
// //               A transparent, secure, and efficient process designed to maximize your returns.
// //             </p>
// //           </div>

// //           <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
// //             {[
// //               {
// //                 step: '01',
// //                 title: 'Assessment',
// //                 description: 'Professional evaluation and testing of your precious metals.'
// //               },
// //               {
// //                 step: '02',
// //                 title: 'Processing',
// //                 description: 'Advanced refining using state-of-the-art equipment and techniques.'
// //               },
// //               {
// //                 step: '03',
// //                 title: 'Analysis',
// //                 description: 'Detailed assay reports with certified purity measurements.'
// //               },
// //               {
// //                 step: '04',
// //                 title: 'Settlement',
// //                 description: 'Fast payment or refined metal delivery based on your preference.'
// //               }
// //             ].map((step, index) => (
// //               <div key={index} className="text-center">
// //                 <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-full flex items-center justify-center mx-auto mb-4">
// //                   <span className="text-2xl font-bold text-white">{step.step}</span>
// //                 </div>
// //                 <h3 className="text-xl font-bold text-emerald-900 mb-3">{step.title}</h3>
// //                 <p className="text-emerald-800 leading-relaxed">{step.description}</p>
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </section>

// //       {/* CTA Section */}
// //       <section
// //         className="py-32 relative text-white overflow-hidden"
// //         style={{ backgroundColor: '#1a472a' }}
// //       >
// //         <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>

// //         <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //           <div className="text-center">
// //             <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
// //               Ready to Refine Your Metals?
// //             </h2>
// //             <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
// //               Get a free quote today and discover the true value of your precious metals.
// //             </p>

// //             <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
// //               <Button
// //                 size="xl"
// //                 style={{
// //                   backgroundColor: '#d4af37', // Gold
// //                   color: '#1a472a' // Emerald Green text
// //                 }}
// //                 className="hover:bg-amber-500 shadow-lg"
// //                 asChild
// //               >
// //                 <Link href="/services/refining/quote">
// //                   <Recycle className="mr-2 w-5 h-5" />
// //                   Get Free Quote
// //                   <ArrowRight className="ml-2 w-5 h-5" />
// //                 </Link>
// //               </Button>

// //               <Button
// //                 size="xl"
// //                 style={{
// //                   borderColor: 'white',
// //                   color: 'white',
// //                   backgroundColor: 'transparent'
// //                 }}
// //                 className="hover:bg-white hover:text-emerald-900"
// //                 asChild
// //               >
// //                 <Link href="/services">
// //                   <Shield className="mr-2 w-5 h-5" />
// //                   View All Services
// //                 </Link>
// //               </Button>
// //             </div>
// //           </div>
// //         </div>
// //       </section>
// //     </MainLayout>
// //   );
// // }