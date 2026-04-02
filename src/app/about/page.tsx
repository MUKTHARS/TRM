'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Users, Award, Shield, TrendingUp, CheckCircle, Globe, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function AboutPage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[55vh] flex items-center"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-800/15 via-transparent to-emerald-900/10"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">About</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                BRM Metal
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              A family-run precious metals business specialising in the buying and selling of gold, silver, platinum, and palladium.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href="/contact">
                  <Users className="mr-2 w-5 h-5" />
                  Contact Us
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              
              <Button size="xl" variant="professional" className="hover:bg-emerald-600/20 border border-amber-200/20 backdrop-blur-sm text-white" asChild>
                <Link href="/services">
                  <Shield className="mr-2 w-5 h-5" />
                  Our Services
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      {/* <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Our Mission
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              To provide secure, transparent, and professional precious metals trading services 
              that help our clients build and preserve wealth for generations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Security First',
                description: 'Bank-level security measures protect your investments and personal information at every step.'
              },
              {
                icon: Award,
                title: 'Expert Knowledge',
                description: 'Our certified precious metals experts bring decades of experience to guide your investment decisions.'
              },
              {
                icon: Globe,
                title: 'Global Reach',
                description: 'Serving clients worldwide with comprehensive precious metals trading and storage solutions.'
              }
            ].map((value, index) => (
              <div key={index} className="text-center group">
                <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <value.icon className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-900 mb-4">{value.title}</h3>
                <p className="text-emerald-800 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* About Intro Section */}
      <section className="py-20 bg-white border-b border-emerald-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-3">
              We Buy and Sell Gold &amp; Precious Metals
            </h2>
            <p className="text-amber-600 font-semibold text-lg">(GPS — Gold, Platinum, Silver)</p>
          </div>
          <div className="space-y-5">
            {[
              'Welcome to Titan Forge Metals, a trusted precious metals dealer based in Hatton Garden, London – the heart of the UK\'s gold and jewellery trade. We specialise in buying and selling gold, silver, platinum, and palladium, offering competitive market prices and professional service to both individuals and trade customers.',
              'Whether you are looking to sell scrap gold, unwanted jewellery, or invest in precious metals, Titan Forge Metals provides a reliable and transparent service. Our experienced team carefully tests and analyses every item to determine accurate purity and value, ensuring that our customers receive fair and competitive prices.',
              'At Titan Forge Metals, we buy scrap jewellery, broken gold items, gold coins, and other precious metals from customers, traders, jewellers, and businesses. We also supply gold coins, gold bars, and precious metal grains for investors and industry professionals at competitive market premiums.',
              'Located in Hatton Garden, London\'s famous jewellery district, we welcome customers who prefer to visit us in person. For those who are unable to visit, we also offer convenient options to discuss your requirements and arrange transactions securely.',
              'With nearly a decade of experience in the precious metals industry, Titan Forge Metals is committed to professionalism, transparency, and customer trust. Whether you are selling precious metals or looking to invest in GPS, our team is here to provide expert guidance and competitive prices.'
            ].map((text, i) => (
              <div key={i} className="flex gap-5">
                <div className="w-1 flex-shrink-0 rounded-full bg-gradient-to-b from-amber-400 to-amber-600"></div>
                <p className="text-lg text-emerald-800 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section — white bg, gold left-border paragraphs */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-10 text-center">
            Our Story
          </h2>
          <div className="space-y-6">
            {[
              'Titan Forge Metals is a family-run precious metals business specialising in the buying and selling of gold, silver, platinum, and palladium. With nearly a decade of experience in the precious metals industry, we have built a strong reputation for transparency, accurate metal analysis, and competitive pricing.',
              'Our core business involves purchasing scrap jewellery and precious metal items from individual customers, traders, and businesses. Using professional testing and analysis methods, our experienced team carefully evaluates the purity and value of each metal to ensure fair and accurate pricing for every transaction.',
              'With our combined experience in the gold industry, the team at Titan Forge Metals is committed to providing reliable and professional services. We pride ourselves on offering some of the best prices for customers who want to sell their gold and other precious metals.',
              'In addition to buying precious metals, we also offer investors the opportunity to purchase gold coins, gold bars, and gold grains. We also provide exchange services where scrap gold can be converted into investment-grade gold bars at competitive market premiums.',
              'At Titan Forge Metals, integrity, fair pricing, accurate purity analysis, and expert knowledge are at the heart of everything we do. Our goal is to provide a trusted marketplace where customers and investors can confidently buy and sell precious metals.'
            ].map((text, i) => (
              <div key={i} className="flex gap-5">
                <div className="w-1 flex-shrink-0 rounded-full bg-gradient-to-b from-amber-400 to-amber-600"></div>
                <p className="text-lg text-emerald-800 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What We Stand For Section — gradient bg, numbered cards */}
      <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-10 text-center">
            What We Stand For
          </h2>
          <div className="space-y-5">
            {[
              'At Titan Forge Metals, we operate on a foundation of integrity, transparency, and customer trust. Every transaction, whether buying or selling precious metals, is handled with accuracy, fairness, and professionalism.',
              'We pride ourselves on providing clear pricing, prompt payments, and accurate purity assessments for gold, silver, platinum, and palladium. There are no hidden fees, and our experienced team ensures every customer receives the best value for their precious metals.',
              'For investors and buyers, we offer a wide selection of gold coins, bars, and bullion at competitive market premiums. Our transparent processes make it easy for both first-time buyers and seasoned investors to confidently purchase or sell precious metals.',
              'From the trade to the public, our goal is to make every interaction simple, secure, and trustworthy. At Titan Forge Metals, we stand by quality, honesty, and exceptional customer service in everything we do.'
            ].map((text, i) => (
              <div key={i} className="flex gap-5 bg-white rounded-2xl p-6 shadow-sm border border-emerald-100">
                <span className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white text-sm font-bold flex items-center justify-center shadow">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="text-lg text-emerald-800 leading-relaxed self-center">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investing in Our Customers Section — dark emerald bg, white text */}
      <section
        className="py-24"
        style={{
          background: 'linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%)'
        }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-10 text-center">
            Investing in Our Customers
          </h2>
          <div className="space-y-6 text-lg text-emerald-100 leading-relaxed">
            <p>
              At Titan Forge Metals, we take great pride in the reputation we have built within the precious metals industry. As a family-run business, we understand the importance of trust, transparency, and excellent customer service. Our goal is to provide every customer with a professional and reliable experience when buying or selling precious metals.
            </p>
            <p>
              Our team has extensive knowledge and experience in the precious metals market. We carefully analyse and test gold, silver, platinum, and palladium to ensure accurate purity assessment and fair pricing for every transaction.
            </p>
            <p>
              We are always happy to assist customers with any enquiries about selling scrap gold, purchasing investment metals, or understanding the value of their precious metal items. Our friendly team is committed to providing honest advice and clear information so that customers can make confident decisions.
            </p>
            <p>
              At Titan Forge Metals, we strive to offer competitive prices when customers sell their precious metals. We also ensure that our gold coins, gold bars, and bullion products are available at competitive market premiums, giving investors excellent value when purchasing precious metals.
            </p>
            <p className="text-amber-300 font-semibold">
              Customer trust, fair pricing, and professional service are at the heart of everything we do at Titan Forge Metals.
            </p>
          </div>
        </div>
      </section>

      {/* Team Section */}
      {/* <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Leadership Team
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Meet the experienced professionals who guide BRM Metal's mission 
              to deliver exceptional precious metals investment services.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Rajesh Kumar',
                title: 'Founder & CEO',
                experience: '30+ years in precious metals',
                description: 'Pioneer in precious metals trading with extensive experience in market analysis and investment strategy.'
              },
              {
                name: 'Sarah Chen',
                title: 'Chief Investment Officer',
                experience: '20+ years in financial markets',
                description: 'Expert in portfolio management and precious metals market trends with a focus on risk management.'
              },
              {
                name: 'Michael Rodriguez',
                title: 'Head of Operations',
                experience: '15+ years in operations',
                description: 'Ensures seamless trading operations and maintains the highest standards of security and compliance.'
              }
            ].map((member, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100">
                <div className="w-24 h-24 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Users className="w-12 h-12 text-white" />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">{member.name}</h3>
                  <p className="text-amber-600 font-semibold mb-2">{member.title}</p>
                  <p className="text-sm text-emerald-700 mb-4">{member.experience}</p>
                  <p className="text-emerald-800 leading-relaxed">{member.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Values Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Our Values
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              The principles that guide everything we do at BRM Metal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                title: 'Integrity',
                description: 'Honest, transparent dealings in every transaction and relationship.'
              },
              {
                icon: Award,
                title: 'Excellence',
                description: 'Commitment to the highest standards of service and expertise.'
              },
              {
                icon: Users,
                title: 'Client Focus',
                description: 'Your success is our success. We put clients first in everything we do.'
              },
              {
                icon: TrendingUp,
                title: 'Innovation',
                description: 'Continuously improving our services with cutting-edge technology.'
              }
            ].map((value, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <value.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-emerald-900 mb-3">{value.title}</h3>
                <p className="text-emerald-800 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-32 relative text-white overflow-hidden"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Join thousands of satisfied clients who trust BRM Metal for their precious metals investments.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-amber-500 text-white hover:bg-amber-600 shadow-lg" asChild>
                <Link href="/auth/register">
                  <Users className="mr-2 w-5 h-5" />
                  Start Trading Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              
              <Button size="xl" variant="outline" className="border-amber-200 text-white hover:bg-emerald-700 hover:text-white" asChild>
                <Link href="/contact">
                  <Clock className="mr-2 w-5 h-5" />
                  Contact Our Team
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}