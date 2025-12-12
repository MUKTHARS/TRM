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

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">About</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                BRM Metal
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Your trusted partner in precious metals trading since 1995. 
              Building wealth through expertise, integrity, and innovation.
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
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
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
      </section>

      {/* Story Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
                Our Story
              </h2>
              <div className="space-y-6 text-emerald-800 leading-relaxed">
                <p>
                  Founded in 1995 by precious metals expert Rajesh Kumar, BRM Metal began as a small 
                  family business with a simple mission: to provide honest, transparent precious metals 
                  trading services to individual investors.
                </p>
                <p>
                  Over nearly three decades, we've grown into a trusted platform serving thousands of 
                  clients worldwide, while maintaining our commitment to personal service and integrity. 
                  Our team combines traditional precious metals expertise with cutting-edge technology 
                  to deliver an unparalleled investment experience.
                </p>
                <p>
                  Today, BRM Metal stands as a leader in the precious metals industry, offering 
                  comprehensive services from trading and storage to consultation and market analysis. 
                  We're proud to have helped our clients preserve and grow their wealth through 
                  strategic precious metals investments.
                </p>
              </div>
            </div>
            
            {/* <div className="grid grid-cols-2 gap-6">
              {[
                { number: '28+', label: 'Years of Experience' },
                { number: '50K+', label: 'Satisfied Customers' },
                { number: '£2B+', label: 'Precious Metals Traded' },
                { number: '99.9%', label: 'Customer Satisfaction' }
              ].map((stat, index) => (
                <div key={index} className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-6 text-center border border-emerald-100 shadow-sm">
                  <div className="text-3xl lg:text-4xl font-bold text-amber-600 mb-2">{stat.number}</div>
                  <div className="text-emerald-900 font-medium">{stat.label}</div>
                </div>
              ))}
            </div> */}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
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
      </section>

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