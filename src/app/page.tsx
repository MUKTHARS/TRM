'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  TrendingUp, 
  Shield, 
  Award, 
  Users, 
  BarChart3, 
  Coins, 
  Star, 
  CheckCircle,
  Zap,
  Globe,
  Lock,
  Clock,
  DollarSign,
  TrendingDown,
  Quote
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { PriceDisplay } from '@/components/shared/price-display';

// Animated Counter Component
const AnimatedCounter = ({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (hasAnimated) return;

    let startTime: number;
    const startValue = 0;
    const endValue = end;
    const isDecimal = end % 1 !== 0;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const current = isDecimal 
        ? Number((progress * (endValue - startValue) + startValue).toFixed(1))
        : Math.floor(progress * (endValue - startValue) + startValue);
      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            requestAnimationFrame(animate);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.5 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => observer.disconnect();
  }, [end, duration, hasAnimated]);

  return <span ref={counterRef}>{count}{suffix}</span>;
};

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <MainLayout>
      <>
        {/* Hero Section */}
         <section
           className="relative text-white overflow-hidden min-h-[55vh] flex items-center bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950"
         >
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-600/20 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-400/15 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-emerald-500/10 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>

          {/* Professional Background Overlays */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-transparent to-emerald-900/30"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/20 via-transparent to-emerald-900/15"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left Content */}
              <div className={`space-y-8 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
                <div className="space-y-4">
                  <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
                     <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                     <span className="text-sm font-medium text-emerald-100">Live Market Prices</span>
                   </div>
                  
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                    <span className="text-white block mb-3 drop-shadow-lg">Your Gateway to</span>
                    <span className="block">
                      <span className="text-white">Precious</span>
                      <span 
                        className="bg-gradient-to-r from-amber-300 via-amber-200 to-white bg-clip-text text-transparent ml-3"
                      >
                        Metals
                      </span>
                    </span>
                    <span className="block text-2xl md:text-3xl lg:text-4xl text-emerald-100 font-light mt-4 tracking-wide">
                      Investment Excellence
                    </span>
                  </h1>
                  
                  <p className="text-xl text-emerald-100/90 max-w-xl leading-relaxed">
                    Trade precious metals with confidence. Real-time pricing, secure transactions, and expert guidance for smart investors.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    size="xl" 
                    style={{ 
                      backgroundColor: '#d4af37', // Gold
                      color: '#1a472a' // Emerald Green text
                    }}
                    className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300" 
                    asChild
                  >
                    <Link href="/register">
                      <Users className="mr-2 w-5 h-5" />
                      Start Trading Now
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                  <Button 
                    size="xl" 
                    style={{ 
                      borderColor: 'white',
                      color: 'white',
                      backgroundColor: 'transparent'
                    }}
                    className="hover:bg-white/20 backdrop-blur-sm hover:border-white/50 transition-all duration-300" 
                    asChild
                  >
                    <Link href="/pricing">
                      <BarChart3 className="mr-2 w-5 h-5" />
                      View Live Prices
                    </Link>
                  </Button>
                </div>

                {/* Trust Indicators */}
                 <div className="flex flex-wrap items-center gap-6 pt-4">
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-5 h-5 text-amber-300" />
                     <span className="text-sm text-emerald-100/80">Bank-Level Security</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-5 h-5 text-amber-300" />
                     <span className="text-sm text-emerald-100/80">24/7 Support</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-5 h-5 text-amber-300" />
                     <span className="text-sm text-emerald-100/80">Certified Products</span>
                   </div>
                 </div>
              </div>

              {/* Right - Live Prices Card */}
              <div className={`hidden lg:block ${isVisible ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
                <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-2xl border border-white/20 hover:border-white/50 transition-all duration-300 hover:shadow-emerald-900/20">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-white">Live Market Prices</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                      <span className="text-sm text-emerald-100/80">Live</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Gold */}
                    <div className="bg-gradient-to-r from-amber-500/20 to-amber-500/10 rounded-xl p-4 border border-amber-500/30 hover:border-amber-500/50 transition-all duration-300 cursor-pointer group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <span className="text-2xl">🥇</span>
                          </div>
                          <div>
                            <div className="font-semibold text-white">Gold</div>
                            <div className="text-sm text-emerald-100/70">Per Troy Ounce</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">$2,545.50</div>
                          <div className="text-sm flex items-center text-emerald-300">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +2.34%
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Silver */}
                    <div className="bg-gradient-to-r from-emerald-600/20 to-emerald-600/10 rounded-xl p-4 border border-emerald-600/30 hover:border-emerald-600/50 transition-all duration-300 cursor-pointer group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-slate-300 to-slate-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <span className="text-2xl">🥈</span>
                          </div>
                          <div>
                            <div className="font-semibold text-white">Silver</div>
                            <div className="text-sm text-emerald-100/70">Per Troy Ounce</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">$28.75</div>
                          <div className="text-sm flex items-center text-emerald-300">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +1.12%
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Platinum */}
                    <div className="bg-gradient-to-r from-emerald-700/20 to-emerald-700/10 rounded-xl p-4 border border-emerald-700/30 hover:border-emerald-700/50 transition-all duration-300 cursor-pointer group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gray-300 to-gray-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <span className="text-2xl">🏅</span>
                          </div>
                          <div>
                            <div className="font-semibold text-white">Platinum</div>
                            <div className="text-sm text-emerald-100/70">Per Troy Ounce</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">$925.80</div>
                          <div className="text-sm flex items-center text-red-300">
                            <TrendingDown className="w-4 h-4 mr-1" />
                            -0.45%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button 
                    style={{ 
                      borderColor: 'white',
                      color: 'white',
                      backgroundColor: 'transparent'
                    }}
                    className="w-full mt-4 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-300" 
                    asChild
                  >
                    <Link href="/pricing" className="flex items-center justify-center space-x-2">
                      <span>View All Prices</span>
                      <BarChart3 className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Features Section */}
        <section className="py-24 bg-gradient-to-b from-white via-emerald-50/50 to-white relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-4">
                Why Trust BRM Metal
              </h2>
              <p className="text-lg text-emerald-700 max-w-2xl mx-auto">
                Industry-leading benefits and commitment to excellence
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {/* Five Star Reviews */}
              <Link 
                href="#reviews"
                className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-amber-300 hover:-translate-y-1 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                    <Star className="w-8 h-8 text-white fill-current" />
                  </div>
                  <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-amber-600 transition-colors">FIVE STAR REVIEWS</h3>
                  <p className="text-sm text-emerald-700 mb-4 leading-relaxed">On Trustpilot and Freeindex</p>
                  <div className="inline-flex items-center text-amber-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                    <span>See all reviews</span>
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </div>
              </Link>

              {/* Same-Day Payment */}
              <Link 
                href="/sell"
                className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                    <DollarSign className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">SAME-DAY PAYMENT</h3>
                  <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Gold sales paid same-day</p>
                  <div className="inline-flex items-center text-emerald-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                    <span>Sell gold online</span>
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </div>
              </Link>

              {/* Free Delivery */}
              <Link 
                href="/products"
                className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">FREE DELIVERY</h3>
                  <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Free delivery on all orders</p>
                  <div className="inline-flex items-center text-emerald-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                    <span>Buy gold online</span>
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </div>
              </Link>

              {/* Call Us */}
              <Link 
                href="/contact"
                className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                    <Globe className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">CALL US ON 0207 404 4000</h3>
                  <p className="text-sm text-emerald-700 mb-4 leading-relaxed">9am to 4pm, or visit us</p>
                  <div className="inline-flex items-center text-emerald-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                    <span>Buy gold in London</span>
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </div>
              </Link>

              {/* Free Consultation */}
              <Link 
                href="/contact"
                className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-amber-300 hover:-translate-y-1 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-amber-600 transition-colors">FREE CONSULTATION</h3>
                  <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Investing £2500 or more?</p>
                  <div className="inline-flex items-center text-amber-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                    <span>Book a call with our experts</span>
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-gradient-to-b from-emerald-50 to-white border-y border-emerald-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { number: 28, suffix: '+', label: 'Years of Experience', icon: Clock, isDecimal: false },
                { number: 50, suffix: 'K+', label: 'Satisfied Clients', icon: Users, isDecimal: false },
                { number: 2, suffix: 'B+', label: 'Assets Under Management', icon: DollarSign, isDecimal: false },
                { number: 99.9, suffix: '%', label: 'Client Satisfaction', icon: Star, isDecimal: true }
              ].map((stat, index) => (
                <div 
                  key={index} 
                  className="text-center group hover:scale-105 transition-transform duration-300"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl mb-4 group-hover:shadow-lg group-hover:shadow-emerald-500/50 transition-all">
                    <stat.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-2">
                    {stat.isDecimal ? (
                      <AnimatedCounter end={stat.number} suffix={stat.suffix} duration={2000} />
                    ) : (
                      <AnimatedCounter end={stat.number} suffix={stat.suffix} duration={2000} />
                    )}
                  </div>
                  <div className="text-emerald-700 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
                Why Choose BRM Metal?
              </h2>
              <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
                Your trusted partner for precious metals trading and investment
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Feature 1 */}
              <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <Shield className="w-8 h-8 text-amber-200" />
                </div>
                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Secure Trading</h3>
                <p className="text-emerald-800 leading-relaxed">
                  Bank-level security and encryption to protect your investments and personal information.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <Zap className="w-8 h-8 text-amber-200" />
                </div>
                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Live Pricing</h3>
                <p className="text-emerald-800 leading-relaxed">
                  Real-time market prices updated every second. Make informed decisions with accurate data.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <Award className="w-8 h-8 text-amber-200" />
                </div>
                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Certified Quality</h3>
                <p className="text-emerald-800 leading-relaxed">
                  All products are certified and authenticated. We guarantee the purity and authenticity of every item.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <Users className="w-8 h-8 text-amber-200" />
                </div>
                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Expert Support</h3>
                <p className="text-emerald-800 leading-relaxed">
                  Our team of precious metals experts is available 24/7 to assist you with any questions.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Product Showcase */}
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
                Explore Our Products
              </h2>
              <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
                Premium precious metals for every investor
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { name: 'Gold Bars', icon: Coins, color: 'from-amber-500 to-amber-600', description: 'Investment-grade gold bars in various sizes' },
                { name: 'Silver Coins', icon: Star, color: 'from-emerald-500 to-emerald-600', description: 'Certified silver coins from trusted mints' },
                { name: 'Platinum', icon: Award, color: 'from-emerald-600 to-emerald-700', description: 'Premium platinum products for collectors' }
              ].map((product, index) => (
                <Link 
                  key={index}
                  href="/products"
                  className="group block bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2"
                >
                  <div className={`w-20 h-20 bg-gradient-to-br ${product.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    <product.icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-emerald-800 leading-relaxed mb-4">
                    {product.description}
                  </p>
                  <div className="flex items-center text-emerald-700 font-medium group-hover:translate-x-2 transition-transform group-hover:text-emerald-900">
                    <span>Explore Products</span>
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
                What Our Clients Say
              </h2>
              <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
                Trusted by thousands of investors worldwide
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  name: 'Sarah Johnson',
                  role: 'Investment Advisor',
                  content: 'BRM Metal has transformed how I manage my clients\' precious metals portfolios. The platform is intuitive and the pricing is always competitive.',
                  rating: 5
                },
                {
                  name: 'Michael Chen',
                  role: 'Private Investor',
                  content: 'I\'ve been trading with BRM Metal for over 5 years. Their customer service is exceptional and I always get the best prices.',
                  rating: 5
                },
                {
                  name: 'Emily Rodriguez',
                  role: 'Portfolio Manager',
                  content: 'The real-time pricing and secure transactions make BRM Metal my go-to platform for all precious metals trading.',
                  rating: 5
                }
              ].map((testimonial, index) => (
                <div 
                  key={index}
                  className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300"
                  >
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-amber-400 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-8 h-8 text-emerald-600 mb-4" />
                  <p className="text-emerald-800 leading-relaxed mb-6 italic">
                    "{testimonial.content}"
                  </p>
                  <div>
                    <div className="font-semibold text-emerald-900">{testimonial.name}</div>
                    <div className="text-sm text-emerald-700">{testimonial.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section
          className="py-32 relative text-white overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900"
          id="cta-portfolio"
        >
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-600/20 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-400/15 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>

          {/* Professional Background Overlays */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-transparent to-emerald-900/30"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/20 via-transparent to-emerald-900/15"></div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                Start Building Your
                <span className="block">
                  Precious Metals
                  <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-white bg-clip-text text-transparent ml-3">
                    Portfolio
                  </span>
                </span>
              </h2>
              <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
                Join thousands of smart investors who trust our platform for their precious metals investments.
                Get started today with as little as $100.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button 
                size="xl" 
                style={{ 
                  backgroundColor: '#d4af37', // Gold
                  color: '#1a472a' // Emerald Green text
                }}
                className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300" 
                asChild
              >
                <Link href="/register">
                  <Users className="mr-2 w-5 h-5" />
                  Start Investing Now
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>

              <Button 
                size="xl" 
                style={{ 
                  borderColor: 'white',
                  color: 'white',
                  backgroundColor: 'transparent'
                }}
                className="hover:bg-white/20 backdrop-blur-sm hover:border-white/50 transition-all duration-300" 
                asChild
              >
                <Link href="/pricing">
                  <BarChart3 className="mr-2 w-5 h-5" />
                  View Live Prices
                </Link>
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center items-center gap-8 mt-12 pt-8 border-t border-white/20">
              <div className="flex items-center space-x-2">
                <Lock className="w-5 h-5 text-emerald-200" />
                <span className="text-sm text-emerald-100/80">SSL Encrypted</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-emerald-200" />
                <span className="text-sm text-emerald-100/80">Insured Storage</span>
              </div>
              <div className="flex items-center space-x-2">
                <Globe className="w-5 h-5 text-emerald-200" />
                <span className="text-sm text-emerald-100/80">Global Delivery</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-emerald-200" />
                <span className="text-sm text-emerald-100/80">Certified Authenticity</span>
              </div>
            </div>
          </div>
        </section>
      </>
    </MainLayout>
  );
}