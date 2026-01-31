'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
import goldCoin1 from '@/assets/goldcoinsandbars/100.png';
import goldCoin2 from '@/assets/goldcoinsandbars/102.png';
import goldCoin3 from '@/assets/goldcoinsandbars/105.png';
import goldCoin4 from '@/assets/goldcoinsandbars/106.png';
import goldCoin5 from '@/assets/goldcoinsandbars/108.png';
import goldCoin6 from '@/assets/goldcoinsandbars/170.png';
import goldCoin7 from '@/assets/goldcoinsandbars/40.png';
import bannerImage from '@/assets/images/BRM H1.png';
import popularImg1Front from '@/assets/PopularGoldCoinsandBarsSection/best-value-1-oz-gold-krugerrand-1.jpg';
import popularImg1Back from '@/assets/PopularGoldCoinsandBarsSection/best-value-1-oz-gold-krugerrand-2.jpg';
import popularImg2Front from '@/assets/PopularGoldCoinsandBarsSection/the-memorial-sovereign-2022-gold-coin-1.jpg';
import popularImg2Back from '@/assets/PopularGoldCoinsandBarsSection/the-memorial-sovereign-2022-gold-coin-2.jpg';
import popularImg3Front from '@/assets/PopularGoldCoinsandBarsSection/metalor-singapore-50g-gold-cast-bar-1.jpg';
import popularImg3Back from '@/assets/PopularGoldCoinsandBarsSection/metalor-singapore-50g-gold-cast-bar-2.jpg';
import popularImg4Front from '@/assets/PopularGoldCoinsandBarsSection/vxhtslvibbeg.png';
import popularImg5Front from '@/assets/PopularGoldCoinsandBarsSection/ftdcrtdphhbf.png';
import popularImg6Front from '@/assets/PopularGoldCoinsandBarsSection/ggvolkssdffp.png';
import popularImg7Front from '@/assets/PopularGoldCoinsandBarsSection/gogdtqbvywjy.jpg';
import popularImg8Front from '@/assets/PopularGoldCoinsandBarsSection/best-value-gold-sovereign--25-coins-in-tube-1.png';
import popularImg9Front from '@/assets/PopularGoldCoinsandBarsSection/wvfebpnmrukm.png';
import popularImg10Front from '@/assets/PopularGoldCoinsandBarsSection/zxrecdflzpzg.jpg';
import popularImg11Front from '@/assets/PopularGoldCoinsandBarsSection/msmpccredeqg.png';
import goldShowcase from '@/assets/productsshowcase/gold.avif';
import silverShowcase from '@/assets/productsshowcase/silver.avif';
import platinumShowcase from '@/assets/productsshowcase/platinum.jpg';
import goldJewels from '@/assets/productsshowcase/goldjewels.png';
import silverJewels from '@/assets/productsshowcase/silverjewels.png';
import platinumJewels from '@/assets/productsshowcase/platinumjewels.png';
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
                    className="relative text-white overflow-hidden h-[70vh] flex items-center justify-center"
                    style={{
                        backgroundImage: `url(${bannerImage.src})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundAttachment: 'fixed'
                    }}
                >
                    {/* Background Image Overlay */}
                    <Image
                        src={bannerImage}
                        alt="BRM Metals Banner"
                        fill
                        className="absolute inset-0 w-full h-full object-cover"
                        priority
                    />

                    {/* Dark Overlay for Better Text Readability */}
                    <div className="absolute inset-0 bg-black/75"></div>

                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 w-full">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            {/* Left Content */}
                            <div className={`space-y-8 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
                                <div className="space-y-6">
                                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold leading-tight">
                                        <span className="text-white block drop-shadow-lg">
                                            Your Trusted Platform to Buy and Sell Gold at the Best Rates
                                        </span>
                                    </h1>

                                    {/* Subheading */}
                                    <p className="text-base md:text-lg lg:text-xl text-emerald-100 max-w-2xl leading-relaxed font-light">
                                        Your gold deserves the best price. Sell to a top-rated, trusted buyer, BRM Metals. Fast payouts, full transparency, and complete control. Get guaranteed value for your gold now.
                                    </p>
                                </div>

                                {/* CTA Buttons */}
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
                                        <Link href="/sell">
                                            {/* <DollarSign className="mr-2 w-5 h-5" /> */}
                                            Sell Gold
                                            {/* <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" /> */}
                                        </Link>
                                    </Button>
                                    <Button
                                        size="xl"
                                        style={{
                                            backgroundColor: '#d4af37',
                                            color: '#1a472a'
                                        }}
                                        className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300"
                                        asChild
                                    >
                                        <Link href="/products">
                                            {/* <Coins className="mr-2 w-5 h-5" /> */}
                                            Buy Gold
                                            {/* <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" /> */}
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
                                        <span className="text-sm text-emerald-100/80">Fast Payouts</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <CheckCircle className="w-5 h-5 text-amber-300" />
                                        <span className="text-sm text-emerald-100/80">Full Transparency</span>
                                    </div>
                                </div>
                            </div>


                        {/* Right - Sell & Buy Gold Cards */}
                            <div className={`hidden lg:flex flex-col gap-6 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
                                {/* Sell Gold Card */}
                                <Link href="/sell" className="group relative bg-gradient-to-br from-amber-400/20 to-amber-500/10 rounded-2xl shadow-xl border border-amber-400/40 hover:border-amber-300 hover:shadow-2xl transition-all duration-300 backdrop-blur-sm overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-br from-amber-300/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    <div className="p-6 relative z-10 space-y-3">
                                        {/* <div className="inline-flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full">
                                            <div className="w-2 h-2 bg-amber-300 rounded-full animate-pulse"></div>
                                            <span className="text-xs font-semibold text-amber-100">SELL GOLD</span>
                                        </div> */}
                                        <div>
                                            <h3 className="text-2xl font-bold text-white mb-3">Sell Gold</h3>
                                            <div className="space-y-2">
                                                <div className="flex items-start space-x-2">
                                                    <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <span className="text-white text-xs font-bold">✓</span>
                                                    </div>
                                                    <p className="text-sm text-white/90">Sell Gold Coins Bars & Scrap</p>
                                                </div>
                                                <div className="flex items-start space-x-2">
                                                    <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <span className="text-white text-xs font-bold">✓</span>
                                                    </div>
                                                    <p className="text-sm text-white/90">Unbeatable, top prices right from the start!</p>
                                                </div>
                                                <div className="flex items-start space-x-2">
                                                    <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <span className="text-white text-xs font-bold">✓</span>
                                                    </div>
                                                    <p className="text-sm text-white/90">Get instant cash in your account!</p>
                                                </div>
                                                {/* <div className="flex items-start space-x-2">
                                                    <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <span className="text-white text-xs font-bold">✓</span>
                                                    </div>
                                                    <p className="text-sm text-white/90">Prices guaranteed for a full 7 days</p>
                                                </div> */}
                                            </div>
                                        </div>
                                        <div className="inline-flex items-center text-amber-100 font-semibold text-sm group-hover:translate-x-1 transition-transform pt-2">
                                            <span>Start Selling</span>
                                            <ArrowRight className="ml-2 w-4 h-4" />
                                        </div>
                                    </div>
                                </Link>

                                {/* Buy Gold Card */}
                                <Link href="/products" className="group relative bg-gradient-to-br from-emerald-400/20 to-emerald-500/10 rounded-2xl shadow-xl border border-emerald-400/40 hover:border-emerald-300 hover:shadow-2xl transition-all duration-300 backdrop-blur-sm overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-300/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    <div className="p-6 relative z-10 space-y-3">
                                        {/* <div className="inline-flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full">
                                            <div className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse"></div>
                                            <span className="text-xs font-semibold text-emerald-100">BUY GOLD</span>
                                        </div> */}
                                        <div>
                                            <h3 className="text-2xl font-bold text-white mb-3">Buy Gold Coins & Bars</h3>
                                            <div className="space-y-2">
                                                <div className="flex items-start space-x-2">
                                                    <div className="w-4 h-4 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <span className="text-white text-xs font-bold">✓</span>
                                                    </div>
                                                    <p className="text-sm text-white/90">Real-Time Gold Prices</p>
                                                </div>
                                                <div className="flex items-start space-x-2">
                                                    <div className="w-4 h-4 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <span className="text-white text-xs font-bold">✓</span>
                                                    </div>
                                                    <p className="text-sm text-white/90">Buy your gold with Confidence</p>
                                                </div>
                                                <div className="flex items-start space-x-2">
                                                    <div className="w-4 h-4 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <span className="text-white text-xs font-bold">✓</span>
                                                    </div>
                                                    <p className="text-sm text-white/90">Discreet and Secure Gold Delivery</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="inline-flex items-center text-emerald-100 font-semibold text-sm group-hover:translate-x-1 transition-transform pt-2">
                                            <span>Start Buying</span>
                                            <ArrowRight className="ml-2 w-4 h-4" />
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Gold Pack & Guaranteed Prices Section */}
                <section className="py-6 bg-gradient-to-b from-white to-white relative overflow-hidden">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          
                            {/* <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 hover:border-amber-300 hover:shadow-xl transition-all duration-300">
                                <div className="flex flex-col items-start justify-between p-8 gap-6 h-full">
                                    <div className="space-y-4 flex-1">
                                        <div className="inline-flex items-center space-x-2 bg-amber-50 px-4 py-2 rounded-full">
                                            <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                                            <span className="text-sm font-semibold text-amber-900">FREE OFFER</span>
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold text-emerald-900 mb-2">FREE Gold Pack</h3>
                                            <p className="text-base text-emerald-700">
                                                We'll send you a gold pack with everything you need to safely and securely sell your gold!
                                            </p>
                                        </div>
                                    </div>

                                    <Button
                                        size="lg"
                                        style={{
                                            backgroundColor: '#d4af37',
                                            color: '#1a472a'
                                        }}
                                        className="group shadow-lg hover:bg-amber-500 transform hover:scale-105 transition-all duration-300 w-full"
                                        asChild
                                    >
                                        <Link href="/sell">
                                            Order Your Free Gold Pack
                                            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    </Button>
                                </div>
                            </div> */}

                          
                            {/* <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 hover:border-emerald-300 hover:shadow-xl transition-all duration-300">
                                <div className="p-8 space-y-4 h-full flex flex-col">
                                    <div>
                                        <div className="inline-flex items-center space-x-2 bg-emerald-50 px-4 py-2 rounded-full mb-3">
                                            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                                            <span className="text-sm font-semibold text-emerald-900">PRICES GUARANTEED FOR 7 DAYS</span>
                                        </div>
                                        <h3 className="text-2xl font-bold text-emerald-900">Guaranteed Prices</h3>
                                    </div>

                                
                                    <div className="flex flex-wrap gap-2 flex-1">
                                        
                                        {[
                                            { carat: '9ct', price: '£31.86/G' },
                                            { carat: '14ct', price: '£49.70/G' },
                                            { carat: '18ct', price: '£63.72/G' },
                                            { carat: '20ct', price: '£77.25/G' },
                                            { carat: '21ct', price: '£80.64/G' },
                                            { carat: '22ct', price: '£77.82/G' },
                                            { carat: '24ct', price: '£84.96/G' }
                                        ].map((item, index) => (
                                            <div key={index} className="bg-gradient-to-br from-emerald-50 to-emerald-50/50 rounded-lg p-3 border border-emerald-200 hover:border-emerald-400 transition-all duration-300">
                                                <div className="text-xs font-semibold text-emerald-900">{item.carat}</div>
                                                <div className="text-sm font-bold text-amber-600">{item.price}</div>
                                            </div>
                                        ))}

                                       
                                        {[
                                            { name: 'Sovereign', price: '£717.13' },
                                            { name: 'Krugerrand', price: '£3017.72' },
                                            { name: 'Britannia', price: '£3051.13' }
                                        ].map((coin, index) => (
                                            <div key={index} className="bg-gradient-to-r from-amber-50 to-amber-50/50 rounded-lg p-3 border border-amber-200 hover:border-amber-400 transition-all duration-300">
                                                <div className="text-xs font-semibold text-emerald-900">{coin.name}</div>
                                                <div className="text-sm font-bold text-amber-600">{coin.price}</div>
                                            </div>
                                        ))}
                                    </div>

                                 
                                    <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
                                        <p className="text-xs text-emerald-800">
                                            We show the real price we pay for your gold — no hidden fees, no misleading headlines, no volume pricing!
                                        </p>
                                    </div>
                                </div>
                            </div> */}
                        </div>
                    </div>
                </section>

               {/* Trust Features Section - Full Width */}
                <section className="py-16 bg-gradient-to-b from-white via-emerald-50/50 to-white relative overflow-hidden">
                    {/* Decorative background elements */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
                        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
                    </div>

                    <div className="w-full px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="text-center mb-12">
                                <h2 className="text-3xl lg:text-3xl font-bold text-emerald-900 mb-4">
                                    Why Trust BRM Metal
                                </h2>
                                <p className="text-xl lg:text-2xl text-emerald-700 max-w-3xl mx-auto">
                                    Industry-leading benefits and commitment to excellence
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {/* Five Star Reviews */}
                                <Link
                                    href="#reviews"
                                    className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-amber-300 hover:-translate-y-1 overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    <div className="relative z-10">
                                        <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                                            <Star className="w-6 h-6 text-white fill-current" />
                                        </div>
                                        <h3 className="font-bold text-emerald-900 mb-3 text-xl lg:text-2xl group-hover:text-amber-600 transition-colors">FIVE STAR REVIEWS</h3>
                                        <p className="text-lg text-emerald-700 mb-4 leading-relaxed">On Trustpilot and Freeindex</p>
                                        <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
                                            <span>See all reviews</span>
                                            <ArrowRight className="ml-3 w-5 h-5" />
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
                                        <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                                            <DollarSign className="w-6 h-6 text-white" />
                                        </div>
                                        <h3 className="font-bold text-emerald-900 mb-3 text-xl lg:text-2xl group-hover:text-emerald-700 transition-colors">SAME-DAY PAYMENT</h3>
                                        <p className="text-lg text-emerald-700 mb-4 leading-relaxed">Gold sales paid same-day</p>
                                        <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
                                            <span>Sell gold online</span>
                                            <ArrowRight className="ml-3 w-5 h-5" />
                                        </div>
                                    </div>
                                </Link>

                              {/* Secure Trading */}
<Link
  href="/sell"
  className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
>
  <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
  <div className="relative z-10">
    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
      <Lock className="w-6 h-6 text-white" />
    </div>

    <h3 className="font-bold text-emerald-900 mb-3 text-xl lg:text-2xl group-hover:text-emerald-700 transition-colors">
      SECURE TRADING
    </h3>

    <p className="text-lg text-emerald-700 mb-4 leading-relaxed">
      Trade with confidence using bank-level security, encryption, and strict data protection at every step.
    </p>

    <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
      <span>Learn more</span>
      <ArrowRight className="ml-3 w-5 h-5" />
    </div>
  </div>
</Link>

                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats Section */}
                {/* <section className="py-16 bg-gradient-to-b from-emerald-50 to-white border-y border-emerald-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            {[
                                { number: 28, suffix: '+', label: 'Years of Experience', icon: Clock, isDecimal: false },
                                { number: 50, suffix: 'K+', label: 'Satisfied Customers', icon: Users, isDecimal: false },
                                { number: 2, suffix: 'B+', label: 'Precious Metals Traded', icon: DollarSign, isDecimal: false },
                                { number: 99.9, suffix: '%', label: 'Customer Satisfaction', icon: Star, isDecimal: true }
                            ].map((stat, index) => (
                                <div
                                    key={index}
                                    className="text-center group hover:scale-105 transition-transform duration-300"
                                >
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl mb-4 group-hover:shadow-lg group-hover:shadow-emerald-500/50 transition-all">
                                        <stat.icon className="w-8 h-8 text-white" />
                                    </div>
                                    <div className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-2">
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
                </section> */}

                {/* Features Section */}
                {/* <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-6">
                                Why Choose BRM Metal?
                            </h2>
                            <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
                                Your trusted partner for precious metals trading and investment
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
                                <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <Shield className="w-8 h-8 text-amber-200" />
                                </div>
                                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Secure Trading</h3>
                                <p className="text-emerald-800 leading-relaxed">
                                    Bank-level security and encryption to protect your investments and personal information.
                                </p>
                            </div>

                            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
                                <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <Zap className="w-8 h-8 text-amber-200" />
                                </div>
                                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Live Pricing</h3>
                                <p className="text-emerald-800 leading-relaxed">
                                    Real-time market prices updated every second. Make informed decisions with accurate data.
                                </p>
                            </div>

                            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
                                <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                    <Award className="w-8 h-8 text-amber-200" />
                                </div>
                                <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Certified Quality</h3>
                                <p className="text-emerald-800 leading-relaxed">
                                    All products are certified and authenticated. We guarantee the purity and authenticity of every item.
                                </p>
                            </div>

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
                </section> */}

   {/* Product Showcase - Full Width */}
                <section className="py-16 bg-white">
                    <div className="w-full px-4 sm:px-6 lg:px-8">
                        <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="text-center mb-12">
                                <h2 className="text-4xl lg:text-4xl font-bold text-emerald-900 mb-4">
                                    Explore Our Products
                                </h2>
                                <p className="text-xl lg:text-2xl text-emerald-800 max-w-3xl mx-auto">
                                    Premium precious metals for every investor
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {[
                                    { 
                                        name: 'Gold Bars', 
                                        description: 'Investment-grade gold bars in various sizes',
                                        image: goldShowcase
                                    },
                                    { 
                                        name: 'Silver Coins', 
                                        description: 'Certified silver coins from trusted mints',
                                        image: silverShowcase
                                    },
                                    { 
                                        name: 'Platinum Products', 
                                        description: 'Premium platinum products for collectors',
                                        image: platinumShowcase
                                    }
                                ].map((product, index) => (
                                    <Link
                                        key={index}
                                        href="/products"
                                        className="group relative block rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 h-96"
                                    >
                                        {/* Background Image */}
                                        <Image
                                            src={product.image}
                                            alt={product.name}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        
                                        {/* Dark Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                                        
                                        {/* Content */}
                                        <div className="absolute inset-0 p-8 flex flex-col justify-end z-10">
                                            <h3 className="text-4xl font-bold text-white mb-4 group-hover:text-amber-200 transition-colors">
                                                {product.name}
                                            </h3>

                                            <p className="text-xl text-emerald-100 leading-relaxed mb-6">
                                                {product.description}
                                            </p>

                                            <div className="flex items-center text-xl text-amber-200 font-semibold group-hover:translate-x-2 transition-transform">
                                                <span>Explore Products</span>
                                                <ArrowRight className="ml-3 w-6 h-6" />
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

  {/* Buy Jewellery - Full Width */}
                <section className="py-16 bg-white">
                    <div className="w-full px-4 sm:px-6 lg:px-8">
                        <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="mb-12">
                                <h2 className="text-4xl lg:text-4xl font-bold text-emerald-900 mb-4">
                                    Buy Jewellery
                                </h2>
                            </div>

                            {/* Products Image Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 auto-rows-fr">
                                {[
                                    { 
                                        image: goldJewels, 
                                        category: 'Gold Jewellery',
                                        description: 'Exquisite gold jewellery pieces including engagement rings, wedding bands, and custom designs. Premium quality craftsmanship with timeless appeal.',
                                        linkText: 'All Gold Jewellery →'
                                    },
                                    { 
                                        image: silverJewels, 
                                        category: 'Silver Jewellery',
                                        description: 'Elegant silver jewellery featuring contemporary designs and classic styles. Perfect for everyday wear and special occasions.',
                                        linkText: 'All Silver Jewellery →'
                                    },
                                    { 
                                        image: platinumJewels, 
                                        category: 'Platinum Jewellery',
                                        description: 'Luxurious platinum jewellery known for its durability and brilliant white finish. Ideal for heirloom-quality engagement and wedding rings.',
                                        linkText: 'All Platinum Jewellery →'
                                    }
                                ].map((product, index) => (
                                    <div key={index} className="flex flex-col">
                                        <div className="group relative w-full h-96 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white mb-6 flex-shrink-0">
                                            <Image
                                                src={product.image}
                                                alt={product.category}
                                                fill
                                                className="object-cover group-hover:scale-110 transition-transform duration-300"
                                            />
                                        </div>
                                        
                                        {/* Category and Description */}
                                        <div className="mb-6">
                                            <p className="text-lg text-emerald-700 leading-relaxed mb-6">
                                                {product.description}
                                            </p>
                                        </div>
                                        
                                        {/* Category Button with Link */}
                                        <div className="mt-auto flex flex-col gap-4">
                                            <Link
                                                href="/products"
                                                className="w-full"
                                            >
                                                <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-lg h-16 flex items-center justify-center">
                                                    {product.category}
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
                {/* Buy Gold Coins and Bars Section */}
                <section className="py-8 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="mb-8">
                            <h2 className="text-3xl lg:text-3xl font-bold text-emerald-900 mb-2">
                                Buy Gold Coins and Bars
                            </h2>
                        </div>

                        {/* Products Image Grid */}
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
                            {[
                                { image: goldCoin1, category: 'Special Offers' },
                                { image: goldCoin6, category: 'Gold Coins' },
                                { image: goldCoin2, category: 'Gold Bars' },
                                { image: goldCoin4, category: 'Silver Coins' },
                                { image: goldCoin3, category: 'Silver Bars' },
                                { image: goldCoin5, category: 'Platinum Bars & Coins' }
                            ].map((product, index) => (
                                <div key={index} className="flex flex-col">
                                    <div className="group relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white flex items-center justify-center mb-3 flex-shrink-0 h-80">
                                        <Image
                                            src={product.image}
                                            alt={product.category}
                                            width={300}
                                            height={300}
                                            className="w-auto h-auto max-h-full max-w-full group-hover:scale-110 transition-transform duration-300"
                                        />
                                    </div>
                                    
                                    {/* Category Button */}
                                    <Link
                                        href="/products"
                                        className="w-full mt-auto"
                                    >
                                        <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-base h-14 flex items-center justify-center">
                                            {product.category}
                                        </button>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Popular Gold Coins and Bars Section */}
                <section className="py-8 bg-gradient-to-b from-emerald-50 to-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="mb-8">
                            <h2 className="text-3xl lg:text-3xl font-bold text-emerald-900 mb-2">
                                Popular Gold Coins and Bars
                            </h2>
                            <p className="text-xl text-emerald-800 max-w-3xl">
                                Buy the most popular investment gold bars and coins with low premiums and insured delivery.
                            </p>
                        </div>

                        {/* Products Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                {
                                    name: 'Gold Half Sovereign 2026',
                                    price: '£401.08',
                                    badges: ['VAT FREE', 'CGT FREE'],
                                    isMultibuy: false,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg7Front,
                                    imageBack: popularImg7Front
                                },
                                {
                                    name: 'Gold Sovereign - Mixed Years',
                                    price: '£772.44',
                                    badges: ['VAT FREE', 'CGT FREE'],
                                    bestValue: '4.0%',
                                    isMultibuy: false,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg6Front,
                                    imageBack: popularImg4Front
                                },
                                {
                                    name: 'The Memorial Sovereign 2022 Gold Coin',
                                    price: '£794.72',
                                    badges: ['VAT FREE', 'CGT FREE'],
                                    isMultibuy: false,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg1Front,
                                    imageBack: popularImg1Back
                                },
                                {
                                    name: 'Best Value 1 Oz Gold Krugerrand ( Random Year )',
                                    price: '£3175.38',
                                    originalPrice: '£3238.54',
                                    savePercentage: '2.0%',
                                    badges: ['VAT FREE'],
                                    isMultibuy: false,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg2Front,
                                    imageBack: popularImg2Back
                                },
                                {
                                    name: '2026 Gold Britannia 1 Oz',
                                    price: '£3254.86',
                                    badges: ['VAT FREE'],
                                    bestValue: '3.0%',
                                    isMultibuy: false,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg9Front,
                                    imageBack: popularImg10Front
                                },
                                {
                                    name: 'Metalor Singapore 50g Gold Cast Bar',
                                    price: '£5268.45',
                                    badges: ['VAT FREE'],
                                    bestValue: '3.7%',
                                    isMultibuy: false,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg3Front,
                                    imageBack: popularImg3Back
                                },
                                {
                                    name: '2026 Gold Britannia 1 Oz - 5 Coin - Pre Order',
                                    price: '£16400.68',
                                    badges: ['VAT FREE', 'CGT FREE'],
                                    isMultibuy: true,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg5Front,
                                    imageBack: popularImg11Front
                                    
                                },
                                {
                                    name: 'Gold Sovereign - 25 Coins - Mixed Years',
                                    price: '£19311.05',
                                    badges: ['VAT FREE', 'CGT FREE'],
                                    isMultibuy: true,
                                    features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
                                    imageFront: popularImg8Front,
                                    imageBack: popularImg6Front
                                }
                            ].map((product, index) => (
                                <Link
                                    key={index}
                                    href="/products"
                                    className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-2 flex flex-col"
                                >
                                    <div className="p-6 flex flex-col h-full">
                                        {/* Badges */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {product.isMultibuy && (
                                                <span className="inline-block bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                                                    Multibuy
                                                </span>
                                            )}
                                            {product.badges.map((badge, i) => (
                                                <span
                                                    key={i}
                                                    className="inline-block bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full"
                                                >
                                                    {badge}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Product Image */}
                                        <div className="relative w-full h-48 rounded-xl mb-6 overflow-hidden bg-white flex items-center justify-center" style={{ perspective: '1000px' }}>
                                            <div className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:[transform:rotateY(180deg)]" style={{ transformStyle: 'preserve-3d' }}>
                                                {/* Front Side */}
                                                <div className="absolute w-full h-full flex items-center justify-center" style={{ backfaceVisibility: 'hidden' }}>
                                                    <Image
                                                        src={product.imageFront}
                                                        alt={`${product.name} - Front`}
                                                        width={200}
                                                        height={200}
                                                        className="w-auto h-auto max-h-48 max-w-full"
                                                    />
                                                </div>
                                                
                                                {/* Back Side */}
                                                <div className="absolute w-full h-full flex items-center justify-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                                                    <Image
                                                        src={product.imageBack}
                                                        alt={`${product.name} - Back`}
                                                        width={200}
                                                        height={200}
                                                        className="w-auto h-auto max-h-48 max-w-full"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Product Name */}
                                        <h3 className="font-bold text-emerald-900 mb-4 text-sm leading-snug group-hover:text-emerald-950">
                                            {product.name}
                                        </h3>

                                        {/* Price Section */}
                                        <div className="mb-4">
                                             <div className="flex items-baseline space-x-2 mb-2">
                                                 <span className="text-2xl font-bold text-emerald-900">
                                                     from
                                                 </span>
                                             </div>
                                             <div className="flex items-center space-x-3">
                                                 <span className="text-3xl font-bold text-emerald-900">
                                                     {product.price}
                                                 </span>
                                                 {product.originalPrice && (
                                                     <span className="text-lg text-gray-400 line-through">
                                                         {product.originalPrice}
                                                     </span>
                                                 )}
                                             </div>
                                             {product.savePercentage && (
                                                 <div className="mt-2 text-emerald-600 font-semibold text-sm">
                                                     SAVE {product.savePercentage}
                                                 </div>
                                             )}
                                             {product.bestValue && (
                                                 <div className="mt-2 text-emerald-600 font-semibold text-sm">
                                                     Best Value: {product.bestValue}
                                                 </div>
                                             )}
                                         </div>

                                         {/* Features */}
                                          <div className="space-y-2 mb-6 border-t border-emerald-100 pt-4 flex-1">
                                              {product.features.map((feature, i) => (
                                                  <div key={i} className="flex items-center text-sm text-emerald-700">
                                                      <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                                                      {feature}
                                                  </div>
                                              ))}
                                          </div>

                                          {/* CTA Button */}
                                          <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-3 rounded-lg transition-all duration-300 group-hover:shadow-lg transform group-hover:scale-105 mt-auto">
                                              View Details
                                          </button>
                                        </div>
                                        </Link>
                                        ))}
                                        </div>
                                        </div>
                                        </section>

                                        {/* Testimonials Section */}
                <section className="py-8 bg-gradient-to-b from-emerald-50 to-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-3">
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
                {/* <section
                    className="py-32 relative text-white overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900"
                    id="cta-portfolio"
                >
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-600/20 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
                        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-400/15 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                    </div>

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
                                Get started today with as little as £100.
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
                </section> */}
            </>
        </MainLayout>
    );
}

// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import Link from 'next/link';
// import Image from 'next/image';
// import {
//     ArrowRight,
//     TrendingUp,
//     Shield,
//     Award,
//     Users,
//     BarChart3,
//     Coins,
//     Star,
//     CheckCircle,
//     Zap,
//     Globe,
//     Lock,
//     Clock,
//     DollarSign,
//     TrendingDown,
//     Quote
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import MainLayout from '@/components/layout/main-layout';
// import { PriceDisplay } from '@/components/shared/price-display';
// import goldCoin1 from '@/assets/goldcoinsandbars/100.png';
// import goldCoin2 from '@/assets/goldcoinsandbars/102.png';
// import goldCoin3 from '@/assets/goldcoinsandbars/105.png';
// import goldCoin4 from '@/assets/goldcoinsandbars/106.png';
// import goldCoin5 from '@/assets/goldcoinsandbars/108.png';
// import goldCoin6 from '@/assets/goldcoinsandbars/170.png';
// import goldCoin7 from '@/assets/goldcoinsandbars/40.png';
// import bannerImage from '@/assets/images/BRM H1.png';
// import popularImg1Front from '@/assets/PopularGoldCoinsandBarsSection/best-value-1-oz-gold-krugerrand-1.jpg';
// import popularImg1Back from '@/assets/PopularGoldCoinsandBarsSection/best-value-1-oz-gold-krugerrand-2.jpg';
// import popularImg2Front from '@/assets/PopularGoldCoinsandBarsSection/the-memorial-sovereign-2022-gold-coin-1.jpg';
// import popularImg2Back from '@/assets/PopularGoldCoinsandBarsSection/the-memorial-sovereign-2022-gold-coin-2.jpg';
// import popularImg3Front from '@/assets/PopularGoldCoinsandBarsSection/metalor-singapore-50g-gold-cast-bar-1.jpg';
// import popularImg3Back from '@/assets/PopularGoldCoinsandBarsSection/metalor-singapore-50g-gold-cast-bar-2.jpg';
// import popularImg4Front from '@/assets/PopularGoldCoinsandBarsSection/vxhtslvibbeg.png';
// import popularImg5Front from '@/assets/PopularGoldCoinsandBarsSection/ftdcrtdphhbf.png';
// import popularImg6Front from '@/assets/PopularGoldCoinsandBarsSection/ggvolkssdffp.png';
// import popularImg7Front from '@/assets/PopularGoldCoinsandBarsSection/gogdtqbvywjy.jpg';
// import popularImg8Front from '@/assets/PopularGoldCoinsandBarsSection/best-value-gold-sovereign--25-coins-in-tube-1.png';
// import popularImg9Front from '@/assets/PopularGoldCoinsandBarsSection/wvfebpnmrukm.png';
// import popularImg10Front from '@/assets/PopularGoldCoinsandBarsSection/zxrecdflzpzg.jpg';
// import popularImg11Front from '@/assets/PopularGoldCoinsandBarsSection/msmpccredeqg.png';
// import goldShowcase from '@/assets/productsshowcase/gold.avif';
// import silverShowcase from '@/assets/productsshowcase/silver.avif';
// import platinumShowcase from '@/assets/productsshowcase/platinum.jpg';
// import goldJewels from '@/assets/productsshowcase/goldjewels.png';
// import silverJewels from '@/assets/productsshowcase/silverjewels.png';
// import platinumJewels from '@/assets/productsshowcase/platinumjewels.png';

// // Animated Counter Component
// const AnimatedCounter = ({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) => {
//     const [count, setCount] = useState(0);
//     const [hasAnimated, setHasAnimated] = useState(false);
//     const counterRef = useRef<HTMLSpanElement>(null);

//     useEffect(() => {
//         if (hasAnimated) return;

//         let startTime: number;
//         const startValue = 0;
//         const endValue = end;
//         const isDecimal = end % 1 !== 0;

//         const animate = (currentTime: number) => {
//             if (!startTime) startTime = currentTime;
//             const progress = Math.min((currentTime - startTime) / duration, 1);
//             const current = isDecimal
//                 ? Number((progress * (endValue - startValue) + startValue).toFixed(1))
//                 : Math.floor(progress * (endValue - startValue) + startValue);
//             setCount(current);

//             if (progress < 1) {
//                 requestAnimationFrame(animate);
//             }
//         };

//         const observer = new IntersectionObserver(
//             (entries) => {
//                 entries.forEach((entry) => {
//                     if (entry.isIntersecting && !hasAnimated) {
//                         setHasAnimated(true);
//                         requestAnimationFrame(animate);
//                         observer.disconnect();
//                     }
//                 });
//             },
//             { threshold: 0.5 }
//         );

//         if (counterRef.current) {
//             observer.observe(counterRef.current);
//         }

//         return () => observer.disconnect();
//     }, [end, duration, hasAnimated]);

//     return <span ref={counterRef}>{count}{suffix}</span>;
// };

// export default function HomePage() {
//     const [isVisible, setIsVisible] = useState(false);

//     useEffect(() => {
//         setIsVisible(true);
//     }, []);

//     return (
//         <MainLayout>
//             <>
//                 {/* Hero Section - Full Width */}
//                 <section
//                     className="relative text-white overflow-hidden min-h-[70vh] flex items-center justify-center"
//                     style={{
//                         backgroundImage: `url(${bannerImage.src})`,
//                         backgroundSize: 'cover',
//                         backgroundPosition: 'center',
//                         backgroundAttachment: 'fixed'
//                     }}
//                 >
//                     {/* Background Image Overlay */}
//                     <Image
//                         src={bannerImage}
//                         alt="BRM Metals Banner"
//                         fill
//                         className="absolute inset-0 w-full h-full object-cover"
//                         priority
//                     />

//                     {/* Dark Overlay for Better Text Readability */}
//                     <div className="absolute inset-0 bg-black/75"></div>

//                     <div className="relative w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="grid lg:grid-cols-2 gap-12 items-center">
//                                 {/* Left Content */}
//                                 <div className={`space-y-8 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
//                                     <div className="space-y-6">
//                                        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold leading-tight">
//                                             <span className="text-white block drop-shadow-lg">
//                                                 Your Trusted Platform to Buy and Sell Gold at the Best Rates
//                                             </span>
//                                         </h1>

//                                         {/* Subheading */}
//                                         <p className="text-sm md:text-lg lg:text-lg text-emerald-100 max-w-2xl leading-relaxed font-light">
//                                             Your gold deserves the best price. Sell to a top-rated, trusted buyer, BRM Metals. Fast payouts, full transparency, and complete control. Get guaranteed value for your gold now.
//                                         </p>
//                                     </div>

//                                     {/* CTA Buttons */}
//                                     <div className="flex flex-col sm:flex-row gap-4">
//                                         <Button
//                                             size="xl"
//                                             style={{
//                                                 backgroundColor: '#d4af37',
//                                                 color: '#1a472a'
//                                             }}
//                                             className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300 text-base md:text-lg px-8 py-6"
//                                             asChild
//                                         >
//                                             <Link href="/sell">
//                                                 Sell Gold
//                                             </Link>
//                                         </Button>
//                                         <Button
//                                             size="xl"
//                                             style={{
//                                                 backgroundColor: '#d4af37',
//                                                 color: '#1a472a'
//                                             }}
//                                             className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300 text-base md:text-lg px-8 py-6"
//                                             asChild
//                                         >
//                                             <Link href="/products">
//                                                 Buy Gold
//                                             </Link>
//                                         </Button>
//                                     </div>

//                                     {/* Trust Indicators */}
//                                     <div className="flex flex-wrap items-center gap-6 pt-4">
//                                         <div className="flex items-center space-x-2">
//                                             <CheckCircle className="w-6 h-6 text-amber-300" />
//                                             <span className="text-base text-emerald-100/80">Bank-Level Security</span>
//                                         </div>
//                                         <div className="flex items-center space-x-2">
//                                             <CheckCircle className="w-6 h-6 text-amber-300" />
//                                             <span className="text-base text-emerald-100/80">Fast Payouts</span>
//                                         </div>
//                                         <div className="flex items-center space-x-2">
//                                             <CheckCircle className="w-6 h-6 text-amber-300" />
//                                             <span className="text-base text-emerald-100/80">Full Transparency</span>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Right - Sell & Buy Gold Cards */}
//                                 <div className={`hidden lg:flex flex-col gap-6 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
//                                     {/* Sell Gold Card */}
//                                     <Link href="/sell" className="group relative bg-gradient-to-br from-amber-400/20 to-amber-500/10 rounded-2xl shadow-xl border border-amber-400/40 hover:border-amber-300 hover:shadow-2xl transition-all duration-300 backdrop-blur-sm overflow-hidden">
//                                         <div className="absolute inset-0 bg-gradient-to-br from-amber-300/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                                         <div className="p-8 relative z-10 space-y-4">
//                                             <div>
//                                                 <h3 className="text-2xl font-bold text-white mb-4">Sell Gold</h3>
//                                                 <div className="space-y-3">
//                                                     <div className="flex items-start space-x-3">
//                                                         <div className="w-5 h-5 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
//                                                             <span className="text-white text-sm font-bold">✓</span>
//                                                         </div>
//                                                         <p className="text-base text-white/90">Sell Gold Coins Bars & Scrap</p>
//                                                     </div>
//                                                     <div className="flex items-start space-x-3">
//                                                         <div className="w-5 h-5 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
//                                                             <span className="text-white text-sm font-bold">✓</span>
//                                                         </div>
//                                                         <p className="text-base text-white/90">Unbeatable, top prices right from the start!</p>
//                                                     </div>
//                                                     <div className="flex items-start space-x-3">
//                                                         <div className="w-5 h-5 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
//                                                             <span className="text-white text-sm font-bold">✓</span>
//                                                         </div>
//                                                         <p className="text-base text-white/90">Get instant cash in your account!</p>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                             <div className="inline-flex items-center text-amber-100 font-semibold text-lg group-hover:translate-x-1 transition-transform pt-4">
//                                                 <span>Start Selling</span>
//                                                 <ArrowRight className="ml-3 w-5 h-5" />
//                                             </div>
//                                         </div>
//                                     </Link>

//                                     {/* Buy Gold Card */}
//                                     <Link href="/products" className="group relative bg-gradient-to-br from-emerald-400/20 to-emerald-500/10 rounded-2xl shadow-xl border border-emerald-400/40 hover:border-emerald-300 hover:shadow-2xl transition-all duration-300 backdrop-blur-sm overflow-hidden">
//                                         <div className="absolute inset-0 bg-gradient-to-br from-emerald-300/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                                         <div className="p-8 relative z-10 space-y-4">
//                                             <div>
//                                                 <h3 className="text-2xl font-bold text-white mb-4">Buy Gold Coins & Bars</h3>
//                                                 <div className="space-y-3">
//                                                     <div className="flex items-start space-x-3">
//                                                         <div className="w-5 h-5 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
//                                                             <span className="text-white text-sm font-bold">✓</span>
//                                                         </div>
//                                                         <p className="text-base text-white/90">Real-Time Gold Prices</p>
//                                                     </div>
//                                                     <div className="flex items-start space-x-3">
//                                                         <div className="w-5 h-5 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
//                                                             <span className="text-white text-sm font-bold">✓</span>
//                                                         </div>
//                                                         <p className="text-base text-white/90">Buy your gold with Confidence</p>
//                                                     </div>
//                                                     <div className="flex items-start space-x-3">
//                                                         <div className="w-5 h-5 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
//                                                             <span className="text-white text-sm font-bold">✓</span>
//                                                         </div>
//                                                         <p className="text-base text-white/90">Discreet and Secure Gold Delivery</p>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                             <div className="inline-flex items-center text-emerald-100 font-semibold text-lg group-hover:translate-x-1 transition-transform pt-4">
//                                                 <span>Start Buying</span>
//                                                 <ArrowRight className="ml-3 w-5 h-5" />
//                                             </div>
//                                         </div>
//                                     </Link>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Trust Features Section - Full Width */}
//                 <section className="py-16 bg-gradient-to-b from-white via-emerald-50/50 to-white relative overflow-hidden">
//                     {/* Decorative background elements */}
//                     <div className="absolute inset-0 overflow-hidden pointer-events-none">
//                         <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
//                         <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
//                     </div>

//                     <div className="w-full px-4 sm:px-6 lg:px-8 relative z-10">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="text-center mb-12">
//                                 <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-4">
//                                     Why Trust BRM Metal
//                                 </h2>
//                                 <p className="text-xl lg:text-2xl text-emerald-700 max-w-3xl mx-auto">
//                                     Industry-leading benefits and commitment to excellence
//                                 </p>
//                             </div>

//                             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                                 {/* Five Star Reviews */}
//                                 <Link
//                                     href="#reviews"
//                                     className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-amber-300 hover:-translate-y-1 overflow-hidden"
//                                 >
//                                     <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                                     <div className="relative z-10">
//                                         <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
//                                             <Star className="w-6 h-6 text-white fill-current" />
//                                         </div>
//                                         <h3 className="font-bold text-emerald-900 mb-3 text-xl lg:text-2xl group-hover:text-amber-600 transition-colors">FIVE STAR REVIEWS</h3>
//                                         <p className="text-lg text-emerald-700 mb-4 leading-relaxed">On Trustpilot and Freeindex</p>
//                                         <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
//                                             <span>See all reviews</span>
//                                             <ArrowRight className="ml-3 w-5 h-5" />
//                                         </div>
//                                     </div>
//                                 </Link>

//                                 {/* Same-Day Payment */}
//                                 <Link
//                                     href="/sell"
//                                     className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
//                                 >
//                                     <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                                     <div className="relative z-10">
//                                         <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
//                                             <DollarSign className="w-6 h-6 text-white" />
//                                         </div>
//                                         <h3 className="font-bold text-emerald-900 mb-3 text-xl lg:text-2xl group-hover:text-emerald-700 transition-colors">SAME-DAY PAYMENT</h3>
//                                         <p className="text-lg text-emerald-700 mb-4 leading-relaxed">Gold sales paid same-day</p>
//                                         <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
//                                             <span>Sell gold online</span>
//                                             <ArrowRight className="ml-3 w-5 h-5" />
//                                         </div>
//                                     </div>
//                                 </Link>

//                               {/* Secure Trading */}
// <Link
//   href="/sell"
//   className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
// >
//   <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//   <div className="relative z-10">
//     <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
//       <Lock className="w-6 h-6 text-white" />
//     </div>

//     <h3 className="font-bold text-emerald-900 mb-3 text-xl lg:text-2xl group-hover:text-emerald-700 transition-colors">
//       SECURE TRADING
//     </h3>

//     <p className="text-lg text-emerald-700 mb-4 leading-relaxed">
//       Trade with confidence using bank-level security, encryption, and strict data protection at every step.
//     </p>

//     <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
//       <span>Learn more</span>
//       <ArrowRight className="ml-3 w-5 h-5" />
//     </div>
//   </div>
// </Link>

//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Product Showcase - Full Width */}
//                 <section className="py-16 bg-white">
//                     <div className="w-full px-4 sm:px-6 lg:px-8">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="text-center mb-12">
//                                 <h2 className="text-4xl lg:text-4xl font-bold text-emerald-900 mb-4">
//                                     Explore Our Products
//                                 </h2>
//                                 <p className="text-xl lg:text-2xl text-emerald-800 max-w-3xl mx-auto">
//                                     Premium precious metals for every investor
//                                 </p>
//                             </div>

//                             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                                 {[
//                                     { 
//                                         name: 'Gold Bars', 
//                                         description: 'Investment-grade gold bars in various sizes',
//                                         image: goldShowcase
//                                     },
//                                     { 
//                                         name: 'Silver Coins', 
//                                         description: 'Certified silver coins from trusted mints',
//                                         image: silverShowcase
//                                     },
//                                     { 
//                                         name: 'Platinum Products', 
//                                         description: 'Premium platinum products for collectors',
//                                         image: platinumShowcase
//                                     }
//                                 ].map((product, index) => (
//                                     <Link
//                                         key={index}
//                                         href="/products"
//                                         className="group relative block rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 h-96"
//                                     >
//                                         {/* Background Image */}
//                                         <Image
//                                             src={product.image}
//                                             alt={product.name}
//                                             fill
//                                             className="object-cover group-hover:scale-105 transition-transform duration-500"
//                                         />
                                        
//                                         {/* Dark Overlay */}
//                                         <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                                        
//                                         {/* Content */}
//                                         <div className="absolute inset-0 p-8 flex flex-col justify-end z-10">
//                                             <h3 className="text-4xl font-bold text-white mb-4 group-hover:text-amber-200 transition-colors">
//                                                 {product.name}
//                                             </h3>

//                                             <p className="text-xl text-emerald-100 leading-relaxed mb-6">
//                                                 {product.description}
//                                             </p>

//                                             <div className="flex items-center text-xl text-amber-200 font-semibold group-hover:translate-x-2 transition-transform">
//                                                 <span>Explore Products</span>
//                                                 <ArrowRight className="ml-3 w-6 h-6" />
//                                             </div>
//                                         </div>
//                                     </Link>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Buy Jewellery - Full Width */}
//                 <section className="py-16 bg-white">
//                     <div className="w-full px-4 sm:px-6 lg:px-8">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="mb-12">
//                                 <h2 className="text-4xl lg:text-4xl font-bold text-emerald-900 mb-4">
//                                     Buy Jewellery
//                                 </h2>
//                             </div>

//                             {/* Products Image Grid */}
//                             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 auto-rows-fr">
//                                 {[
//                                     { 
//                                         image: goldJewels, 
//                                         category: 'Gold Jewellery',
//                                         description: 'Exquisite gold jewellery pieces including engagement rings, wedding bands, and custom designs. Premium quality craftsmanship with timeless appeal.',
//                                         linkText: 'All Gold Jewellery →'
//                                     },
//                                     { 
//                                         image: silverJewels, 
//                                         category: 'Silver Jewellery',
//                                         description: 'Elegant silver jewellery featuring contemporary designs and classic styles. Perfect for everyday wear and special occasions.',
//                                         linkText: 'All Silver Jewellery →'
//                                     },
//                                     { 
//                                         image: platinumJewels, 
//                                         category: 'Platinum Jewellery',
//                                         description: 'Luxurious platinum jewellery known for its durability and brilliant white finish. Ideal for heirloom-quality engagement and wedding rings.',
//                                         linkText: 'All Platinum Jewellery →'
//                                     }
//                                 ].map((product, index) => (
//                                     <div key={index} className="flex flex-col">
//                                         <div className="group relative w-full h-96 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white mb-6 flex-shrink-0">
//                                             <Image
//                                                 src={product.image}
//                                                 alt={product.category}
//                                                 fill
//                                                 className="object-cover group-hover:scale-110 transition-transform duration-300"
//                                             />
//                                         </div>
                                        
//                                         {/* Category and Description */}
//                                         <div className="mb-6">
//                                             <p className="text-lg text-emerald-700 leading-relaxed mb-6">
//                                                 {product.description}
//                                             </p>
//                                         </div>
                                        
//                                         {/* Category Button with Link */}
//                                         <div className="mt-auto flex flex-col gap-4">
//                                             <Link
//                                                 href="/products"
//                                                 className="w-full"
//                                             >
//                                                 <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-lg h-16 flex items-center justify-center">
//                                                     {product.category}
//                                                 </button>
//                                             </Link>
//                                         </div>
//                                     </div>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Buy Gold Coins and Bars Section - Full Width */}
//                 <section className="py-16 bg-white">
//                     <div className="w-full px-4 sm:px-6 lg:px-8">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="mb-12">
//                                 <h2 className="text-4xl lg:text-4xl font-bold text-emerald-900 mb-4">
//                                     Buy Gold Coins and Bars
//                                 </h2>
//                             </div>

//                             {/* Products Image Grid */}
//                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
//                                 {[
//                                     { image: goldCoin1, category: 'Special Offers' },
//                                     { image: goldCoin6, category: 'Gold Coins' },
//                                     { image: goldCoin2, category: 'Gold Bars' },
//                                     { image: goldCoin4, category: 'Silver Coins' },
//                                     { image: goldCoin3, category: 'Silver Bars' },
//                                     { image: goldCoin5, category: 'Platinum Bars & Coins' }
//                                 ].map((product, index) => (
//                                     <div key={index} className="flex flex-col">
//                                         <div className="group relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white flex items-center justify-center mb-6 flex-shrink-0 h-96">
//                                             <Image
//                                                 src={product.image}
//                                                 alt={product.category}
//                                                 width={400}
//                                                 height={400}
//                                                 className="w-auto h-auto max-h-full max-w-full group-hover:scale-110 transition-transform duration-300"
//                                             />
//                                         </div>
                                        
//                                         {/* Category Button */}
//                                         <Link
//                                             href="/products"
//                                             className="w-full mt-auto"
//                                         >
//                                             <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-lg h-16 flex items-center justify-center">
//                                                 {product.category}
//                                             </button>
//                                         </Link>
//                                     </div>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Popular Gold Coins and Bars Section - Full Width */}
//                 <section className="py-16 bg-gradient-to-b from-emerald-50 to-white">
//                     <div className="w-full px-4 sm:px-6 lg:px-8">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="mb-12">
//                                 <h2 className="text-4xl lg:text-4xl font-bold text-emerald-900 mb-4">
//                                     Popular Gold Coins and Bars
//                                 </h2>
//                                 <p className="text-xl lg:text-2xl text-emerald-800 max-w-4xl">
//                                     Buy the most popular investment gold bars and coins with low premiums and insured delivery.
//                                 </p>
//                             </div>

//                             {/* Products Grid */}
//                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//                                 {[
//                                     {
//                                         name: 'Gold Half Sovereign 2026',
//                                         price: '£401.08',
//                                         badges: ['VAT FREE', 'CGT FREE'],
//                                         isMultibuy: false,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg7Front,
//                                         imageBack: popularImg7Front
//                                     },
//                                     {
//                                         name: 'Gold Sovereign - Mixed Years',
//                                         price: '£772.44',
//                                         badges: ['VAT FREE', 'CGT FREE'],
//                                         bestValue: '4.0%',
//                                         isMultibuy: false,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg6Front,
//                                         imageBack: popularImg4Front
//                                     },
//                                     {
//                                         name: 'The Memorial Sovereign 2022 Gold Coin',
//                                         price: '£794.72',
//                                         badges: ['VAT FREE', 'CGT FREE'],
//                                         isMultibuy: false,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg1Front,
//                                         imageBack: popularImg1Back
//                                     },
//                                     {
//                                         name: 'Best Value 1 Oz Gold Krugerrand ( Random Year )',
//                                         price: '£3175.38',
//                                         originalPrice: '£3238.54',
//                                         savePercentage: '2.0%',
//                                         badges: ['VAT FREE'],
//                                         isMultibuy: false,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg2Front,
//                                         imageBack: popularImg2Back
//                                     },
//                                     {
//                                         name: '2026 Gold Britannia 1 Oz',
//                                         price: '£3254.86',
//                                         badges: ['VAT FREE'],
//                                         bestValue: '3.0%',
//                                         isMultibuy: false,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg9Front,
//                                         imageBack: popularImg10Front
//                                     },
//                                     {
//                                         name: 'Metalor Singapore 50g Gold Cast Bar',
//                                         price: '£5268.45',
//                                         badges: ['VAT FREE'],
//                                         bestValue: '3.7%',
//                                         isMultibuy: false,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg3Front,
//                                         imageBack: popularImg3Back
//                                     },
//                                     {
//                                         name: '2026 Gold Britannia 1 Oz - 5 Coin - Pre Order',
//                                         price: '£16400.68',
//                                         badges: ['VAT FREE', 'CGT FREE'],
//                                         isMultibuy: true,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg5Front,
//                                         imageBack: popularImg11Front
//                                     },
//                                     {
//                                         name: 'Gold Sovereign - 25 Coins - Mixed Years',
//                                         price: '£19311.05',
//                                         badges: ['VAT FREE', 'CGT FREE'],
//                                         isMultibuy: true,
//                                         features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
//                                         imageFront: popularImg8Front,
//                                         imageBack: popularImg6Front
//                                     }
//                                 ].map((product, index) => (
//                                     <Link
//                                         key={index}
//                                         href="/products"
//                                         className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-2 flex flex-col"
//                                     >
//                                         <div className="p-8 flex flex-col h-full">
//                                             {/* Badges */}
//                                             <div className="flex flex-wrap gap-2 mb-6">
//                                                 {product.isMultibuy && (
//                                                     <span className="inline-block bg-gradient-to-r from-amber-500 to-amber-600 text-white text-sm font-bold px-4 py-2 rounded-full">
//                                                         Multibuy
//                                                     </span>
//                                                 )}
//                                                 {product.badges.map((badge, i) => (
//                                                     <span
//                                                         key={i}
//                                                         className="inline-block bg-emerald-100 text-emerald-800 text-sm font-semibold px-4 py-2 rounded-full"
//                                                     >
//                                                         {badge}
//                                                     </span>
//                                                 ))}
//                                             </div>

//                                             {/* Product Image */}
//                                             <div className="relative w-full h-56 rounded-xl mb-8 overflow-hidden bg-white flex items-center justify-center" style={{ perspective: '1000px' }}>
//                                                 <div className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:[transform:rotateY(180deg)]" style={{ transformStyle: 'preserve-3d' }}>
//                                                     {/* Front Side */}
//                                                     <div className="absolute w-full h-full flex items-center justify-center" style={{ backfaceVisibility: 'hidden' }}>
//                                                         <Image
//                                                             src={product.imageFront}
//                                                             alt={`${product.name} - Front`}
//                                                             width={240}
//                                                             height={240}
//                                                             className="w-auto h-auto max-h-56 max-w-full"
//                                                         />
//                                                     </div>
                                                    
//                                                     {/* Back Side */}
//                                                     <div className="absolute w-full h-full flex items-center justify-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
//                                                         <Image
//                                                             src={product.imageBack}
//                                                             alt={`${product.name} - Back`}
//                                                             width={240}
//                                                             height={240}
//                                                             className="w-auto h-auto max-h-56 max-w-full"
//                                                         />
//                                                     </div>
//                                                 </div>
//                                             </div>

//                                             {/* Product Name */}
//                                             <h3 className="font-bold text-emerald-900 mb-6 text-lg leading-snug group-hover:text-emerald-950">
//                                                 {product.name}
//                                             </h3>

//                                             {/* Price Section */}
//                                             <div className="mb-6">
//                                                 <div className="flex items-baseline space-x-2 mb-3">
//                                                     <span className="text-2xl font-bold text-emerald-900">
//                                                         from
//                                                     </span>
//                                                 </div>
//                                                 <div className="flex items-center space-x-4">
//                                                     <span className="text-3xl font-bold text-emerald-900">
//                                                         {product.price}
//                                                     </span>
//                                                     {product.originalPrice && (
//                                                         <span className="text-xl text-gray-400 line-through">
//                                                             {product.originalPrice}
//                                                         </span>
//                                                     )}
//                                                 </div>
//                                                 {product.savePercentage && (
//                                                     <div className="mt-3 text-emerald-600 font-semibold text-base">
//                                                         SAVE {product.savePercentage}
//                                                     </div>
//                                                 )}
//                                                 {product.bestValue && (
//                                                     <div className="mt-3 text-emerald-600 font-semibold text-base">
//                                                         Best Value: {product.bestValue}
//                                                     </div>
//                                                 )}
//                                             </div>

//                                             {/* Features */}
//                                             <div className="space-y-3 mb-8 border-t border-emerald-100 pt-6 flex-1">
//                                                 {product.features.map((feature, i) => (
//                                                     <div key={i} className="flex items-center text-base text-emerald-700">
//                                                         <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 flex-shrink-0" />
//                                                         {feature}
//                                                     </div>
//                                                 ))}
//                                             </div>

//                                             {/* CTA Button */}
//                                             <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-4 rounded-lg transition-all duration-300 group-hover:shadow-lg transform group-hover:scale-105 mt-auto text-lg">
//                                                 View Details
//                                             </button>
//                                         </div>
//                                     </Link>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Testimonials Section - Full Width */}
//                 <section id="reviews" className="py-16 bg-gradient-to-b from-emerald-50 to-white">
//                     <div className="w-full px-4 sm:px-6 lg:px-8">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="text-center mb-12">
//                                 <h2 className="text-4xl lg:text-4xl font-bold text-emerald-900 mb-4">
//                                     What Our Clients Say
//                                 </h2>
//                                 <p className="text-xl lg:text-2xl text-emerald-800 max-w-3xl mx-auto">
//                                     Trusted by thousands of investors worldwide
//                                 </p>
//                             </div>

//                             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                                 {[
//                                     {
//                                         name: 'Sarah Johnson',
//                                         role: 'Investment Advisor',
//                                         content: 'BRM Metal has transformed how I manage my clients\' precious metals portfolios. The platform is intuitive and the pricing is always competitive.',
//                                         rating: 5
//                                     },
//                                     {
//                                         name: 'Michael Chen',
//                                         role: 'Private Investor',
//                                         content: 'I\'ve been trading with BRM Metal for over 5 years. Their customer service is exceptional and I always get the best prices.',
//                                         rating: 5
//                                     },
//                                     {
//                                         name: 'Emily Rodriguez',
//                                         role: 'Portfolio Manager',
//                                         content: 'The real-time pricing and secure transactions make BRM Metal my go-to platform for all precious metals trading.',
//                                         rating: 5
//                                     }
//                                 ].map((testimonial, index) => (
//                                     <div
//                                         key={index}
//                                         className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300"
//                                     >
//                                         <div className="flex items-center mb-6">
//                                             {[...Array(testimonial.rating)].map((_, i) => (
//                                                 <Star key={i} className="w-6 h-6 text-amber-400 fill-current" />
//                                             ))}
//                                         </div>
//                                         <Quote className="w-10 h-10 text-emerald-600 mb-6" />
//                                         <p className="text-lg text-emerald-800 leading-relaxed mb-8 italic">
//                                             "{testimonial.content}"
//                                         </p>
//                                         <div>
//                                             <div className="font-semibold text-emerald-900 text-xl">{testimonial.name}</div>
//                                             <div className="text-base text-emerald-700">{testimonial.role}</div>
//                                         </div>
//                                     </div>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 </section>
//             </>
//         </MainLayout>
//     );
// }


// // 'use client';

// // import React, { useState, useEffect, useRef } from 'react';
// // import Link from 'next/link';
// // import Image from 'next/image';
// // import {
// //     ArrowRight,
// //     TrendingUp,
// //     Shield,
// //     Award,
// //     Users,
// //     BarChart3,
// //     Coins,
// //     Star,
// //     CheckCircle,
// //     Zap,
// //     Globe,
// //     Lock,
// //     Clock,
// //     DollarSign,
// //     TrendingDown,
// //     Quote
// // } from 'lucide-react';
// // import { Button } from '@/components/ui/button';
// // import MainLayout from '@/components/layout/main-layout';
// // import { PriceDisplay } from '@/components/shared/price-display';
// // import goldCoin1 from '@/assets/goldcoinsandbars/100.png';
// // import goldCoin2 from '@/assets/goldcoinsandbars/102.png';
// // import goldCoin3 from '@/assets/goldcoinsandbars/105.png';
// // import goldCoin4 from '@/assets/goldcoinsandbars/106.png';
// // import goldCoin5 from '@/assets/goldcoinsandbars/108.png';
// // import goldCoin6 from '@/assets/goldcoinsandbars/170.png';
// // import goldCoin7 from '@/assets/goldcoinsandbars/40.png';
// // import bannerImage from '@/assets/images/BRM H1.png';
// // import popularImg1Front from '@/assets/PopularGoldCoinsandBarsSection/best-value-1-oz-gold-krugerrand-1.jpg';
// // import popularImg1Back from '@/assets/PopularGoldCoinsandBarsSection/best-value-1-oz-gold-krugerrand-2.jpg';
// // import popularImg2Front from '@/assets/PopularGoldCoinsandBarsSection/the-memorial-sovereign-2022-gold-coin-1.jpg';
// // import popularImg2Back from '@/assets/PopularGoldCoinsandBarsSection/the-memorial-sovereign-2022-gold-coin-2.jpg';
// // import popularImg3Front from '@/assets/PopularGoldCoinsandBarsSection/metalor-singapore-50g-gold-cast-bar-1.jpg';
// // import popularImg3Back from '@/assets/PopularGoldCoinsandBarsSection/metalor-singapore-50g-gold-cast-bar-2.jpg';
// // import popularImg4Front from '@/assets/PopularGoldCoinsandBarsSection/vxhtslvibbeg.png';
// // import popularImg5Front from '@/assets/PopularGoldCoinsandBarsSection/ftdcrtdphhbf.png';
// // import popularImg6Front from '@/assets/PopularGoldCoinsandBarsSection/ggvolkssdffp.png';
// // import popularImg7Front from '@/assets/PopularGoldCoinsandBarsSection/gogdtqbvywjy.jpg';
// // import popularImg8Front from '@/assets/PopularGoldCoinsandBarsSection/best-value-gold-sovereign--25-coins-in-tube-1.png';
// // import popularImg9Front from '@/assets/PopularGoldCoinsandBarsSection/wvfebpnmrukm.png';
// // import popularImg10Front from '@/assets/PopularGoldCoinsandBarsSection/zxrecdflzpzg.jpg';
// // import popularImg11Front from '@/assets/PopularGoldCoinsandBarsSection/msmpccredeqg.png';
// // import goldShowcase from '@/assets/productsshowcase/gold.avif';
// // import silverShowcase from '@/assets/productsshowcase/silver.avif';
// // import platinumShowcase from '@/assets/productsshowcase/platinum.jpg';
// // import goldJewels from '@/assets/productsshowcase/goldjewels.png';
// // import silverJewels from '@/assets/productsshowcase/silverjewels.png';
// // import platinumJewels from '@/assets/productsshowcase/platinumjewels.png';
// // // Animated Counter Component
// // const AnimatedCounter = ({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) => {
// //     const [count, setCount] = useState(0);
// //     const [hasAnimated, setHasAnimated] = useState(false);
// //     const counterRef = useRef<HTMLSpanElement>(null);

// //     useEffect(() => {
// //         if (hasAnimated) return;

// //         let startTime: number;
// //         const startValue = 0;
// //         const endValue = end;
// //         const isDecimal = end % 1 !== 0;

// //         const animate = (currentTime: number) => {
// //             if (!startTime) startTime = currentTime;
// //             const progress = Math.min((currentTime - startTime) / duration, 1);
// //             const current = isDecimal
// //                 ? Number((progress * (endValue - startValue) + startValue).toFixed(1))
// //                 : Math.floor(progress * (endValue - startValue) + startValue);
// //             setCount(current);

// //             if (progress < 1) {
// //                 requestAnimationFrame(animate);
// //             }
// //         };

// //         const observer = new IntersectionObserver(
// //             (entries) => {
// //                 entries.forEach((entry) => {
// //                     if (entry.isIntersecting && !hasAnimated) {
// //                         setHasAnimated(true);
// //                         requestAnimationFrame(animate);
// //                         observer.disconnect();
// //                     }
// //                 });
// //             },
// //             { threshold: 0.5 }
// //         );

// //         if (counterRef.current) {
// //             observer.observe(counterRef.current);
// //         }

// //         return () => observer.disconnect();
// //     }, [end, duration, hasAnimated]);

// //     return <span ref={counterRef}>{count}{suffix}</span>;
// // };

// // export default function HomePage() {
// //     const [isVisible, setIsVisible] = useState(false);

// //     useEffect(() => {
// //         setIsVisible(true);
// //     }, []);

// //     return (
// //         <MainLayout>
// //             <>
// //                 {/* Hero Section */}
// //                 <section
// //                     className="relative text-white overflow-hidden h-[70vh] flex items-center justify-center"
// //                     style={{
// //                         backgroundImage: `url(${bannerImage.src})`,
// //                         backgroundSize: 'cover',
// //                         backgroundPosition: 'center',
// //                         backgroundAttachment: 'fixed'
// //                     }}
// //                 >
// //                     {/* Background Image Overlay */}
// //                     <Image
// //                         src={bannerImage}
// //                         alt="BRM Metals Banner"
// //                         fill
// //                         className="absolute inset-0 w-full h-full object-cover"
// //                         priority
// //                     />

// //                     {/* Dark Overlay for Better Text Readability */}
// //                     <div className="absolute inset-0 bg-black/75"></div>

// //                     <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 w-full">
// //                         <div className="grid lg:grid-cols-2 gap-12 items-center">
// //                             {/* Left Content */}
// //                             <div className={`space-y-8 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`}>
// //                                 <div className="space-y-6">
// //                                     <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold leading-tight">
// //                                         <span className="text-white block drop-shadow-lg">
// //                                             Your Trusted Platform to Buy and Sell Gold at the Best Rates
// //                                         </span>
// //                                     </h1>

// //                                     {/* Subheading */}
// //                                     <p className="text-base md:text-lg lg:text-xl text-emerald-100 max-w-2xl leading-relaxed font-light">
// //                                         Your gold deserves the best price. Sell to a top-rated, trusted buyer, BRM Metals. Fast payouts, full transparency, and complete control. Get guaranteed value for your gold now.
// //                                     </p>
// //                                 </div>

// //                                 {/* CTA Buttons */}
// //                                 <div className="flex flex-col sm:flex-row gap-4">
// //                                     <Button
// //                                         size="xl"
// //                                         style={{
// //                                             backgroundColor: '#d4af37', // Gold
// //                                             color: '#1a472a' // Emerald Green text
// //                                         }}
// //                                         className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300"
// //                                         asChild
// //                                     >
// //                                         <Link href="/sell">
// //                                             {/* <DollarSign className="mr-2 w-5 h-5" /> */}
// //                                             Sell Gold
// //                                             {/* <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" /> */}
// //                                         </Link>
// //                                     </Button>
// //                                     <Button
// //                                         size="xl"
// //                                         style={{
// //                                             backgroundColor: '#d4af37',
// //                                             color: '#1a472a'
// //                                         }}
// //                                         className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300"
// //                                         asChild
// //                                     >
// //                                         <Link href="/products">
// //                                             {/* <Coins className="mr-2 w-5 h-5" /> */}
// //                                             Buy Gold
// //                                             {/* <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" /> */}
// //                                         </Link>
// //                                     </Button>
// //                                 </div>

// //                                 {/* Trust Indicators */}
// //                                 <div className="flex flex-wrap items-center gap-6 pt-4">
// //                                     <div className="flex items-center space-x-2">
// //                                         <CheckCircle className="w-5 h-5 text-amber-300" />
// //                                         <span className="text-sm text-emerald-100/80">Bank-Level Security</span>
// //                                     </div>
// //                                     <div className="flex items-center space-x-2">
// //                                         <CheckCircle className="w-5 h-5 text-amber-300" />
// //                                         <span className="text-sm text-emerald-100/80">Fast Payouts</span>
// //                                     </div>
// //                                     <div className="flex items-center space-x-2">
// //                                         <CheckCircle className="w-5 h-5 text-amber-300" />
// //                                         <span className="text-sm text-emerald-100/80">Full Transparency</span>
// //                                     </div>
// //                                 </div>
// //                             </div>


// //                         {/* Right - Sell & Buy Gold Cards */}
// //                             <div className={`hidden lg:flex flex-col gap-6 ${isVisible ? 'animate-fade-in' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
// //                                 {/* Sell Gold Card */}
// //                                 <Link href="/sell" className="group relative bg-gradient-to-br from-amber-400/20 to-amber-500/10 rounded-2xl shadow-xl border border-amber-400/40 hover:border-amber-300 hover:shadow-2xl transition-all duration-300 backdrop-blur-sm overflow-hidden">
// //                                     <div className="absolute inset-0 bg-gradient-to-br from-amber-300/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                     <div className="p-6 relative z-10 space-y-3">
// //                                         {/* <div className="inline-flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full">
// //                                             <div className="w-2 h-2 bg-amber-300 rounded-full animate-pulse"></div>
// //                                             <span className="text-xs font-semibold text-amber-100">SELL GOLD</span>
// //                                         </div> */}
// //                                         <div>
// //                                             <h3 className="text-2xl font-bold text-white mb-3">Sell Gold</h3>
// //                                             <div className="space-y-2">
// //                                                 <div className="flex items-start space-x-2">
// //                                                     <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
// //                                                         <span className="text-white text-xs font-bold">✓</span>
// //                                                     </div>
// //                                                     <p className="text-sm text-white/90">Sell Gold Coins Bars & Scrap</p>
// //                                                 </div>
// //                                                 <div className="flex items-start space-x-2">
// //                                                     <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
// //                                                         <span className="text-white text-xs font-bold">✓</span>
// //                                                     </div>
// //                                                     <p className="text-sm text-white/90">Unbeatable, top prices right from the start!</p>
// //                                                 </div>
// //                                                 <div className="flex items-start space-x-2">
// //                                                     <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
// //                                                         <span className="text-white text-xs font-bold">✓</span>
// //                                                     </div>
// //                                                     <p className="text-sm text-white/90">Get instant cash in your account!</p>
// //                                                 </div>
// //                                                 {/* <div className="flex items-start space-x-2">
// //                                                     <div className="w-4 h-4 rounded-full bg-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
// //                                                         <span className="text-white text-xs font-bold">✓</span>
// //                                                     </div>
// //                                                     <p className="text-sm text-white/90">Prices guaranteed for a full 7 days</p>
// //                                                 </div> */}
// //                                             </div>
// //                                         </div>
// //                                         <div className="inline-flex items-center text-amber-100 font-semibold text-sm group-hover:translate-x-1 transition-transform pt-2">
// //                                             <span>Start Selling</span>
// //                                             <ArrowRight className="ml-2 w-4 h-4" />
// //                                         </div>
// //                                     </div>
// //                                 </Link>

// //                                 {/* Buy Gold Card */}
// //                                 <Link href="/products" className="group relative bg-gradient-to-br from-emerald-400/20 to-emerald-500/10 rounded-2xl shadow-xl border border-emerald-400/40 hover:border-emerald-300 hover:shadow-2xl transition-all duration-300 backdrop-blur-sm overflow-hidden">
// //                                     <div className="absolute inset-0 bg-gradient-to-br from-emerald-300/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                     <div className="p-6 relative z-10 space-y-3">
// //                                         {/* <div className="inline-flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full">
// //                                             <div className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse"></div>
// //                                             <span className="text-xs font-semibold text-emerald-100">BUY GOLD</span>
// //                                         </div> */}
// //                                         <div>
// //                                             <h3 className="text-2xl font-bold text-white mb-3">Buy Gold Coins & Bars</h3>
// //                                             <div className="space-y-2">
// //                                                 <div className="flex items-start space-x-2">
// //                                                     <div className="w-4 h-4 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
// //                                                         <span className="text-white text-xs font-bold">✓</span>
// //                                                     </div>
// //                                                     <p className="text-sm text-white/90">Real-Time Gold Prices</p>
// //                                                 </div>
// //                                                 <div className="flex items-start space-x-2">
// //                                                     <div className="w-4 h-4 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
// //                                                         <span className="text-white text-xs font-bold">✓</span>
// //                                                     </div>
// //                                                     <p className="text-sm text-white/90">Buy your gold with Confidence</p>
// //                                                 </div>
// //                                                 <div className="flex items-start space-x-2">
// //                                                     <div className="w-4 h-4 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
// //                                                         <span className="text-white text-xs font-bold">✓</span>
// //                                                     </div>
// //                                                     <p className="text-sm text-white/90">Discreet and Secure Gold Delivery</p>
// //                                                 </div>
// //                                             </div>
// //                                         </div>
// //                                         <div className="inline-flex items-center text-emerald-100 font-semibold text-sm group-hover:translate-x-1 transition-transform pt-2">
// //                                             <span>Start Buying</span>
// //                                             <ArrowRight className="ml-2 w-4 h-4" />
// //                                         </div>
// //                                     </div>
// //                                 </Link>
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </section>

// //                 {/* Gold Pack & Guaranteed Prices Section */}
// //                 <section className="py-6 bg-gradient-to-b from-white to-white relative overflow-hidden">
// //                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          
// //                             {/* <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 hover:border-amber-300 hover:shadow-xl transition-all duration-300">
// //                                 <div className="flex flex-col items-start justify-between p-8 gap-6 h-full">
// //                                     <div className="space-y-4 flex-1">
// //                                         <div className="inline-flex items-center space-x-2 bg-amber-50 px-4 py-2 rounded-full">
// //                                             <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
// //                                             <span className="text-sm font-semibold text-amber-900">FREE OFFER</span>
// //                                         </div>
// //                                         <div>
// //                                             <h3 className="text-2xl font-bold text-emerald-900 mb-2">FREE Gold Pack</h3>
// //                                             <p className="text-base text-emerald-700">
// //                                                 We'll send you a gold pack with everything you need to safely and securely sell your gold!
// //                                             </p>
// //                                         </div>
// //                                     </div>

// //                                     <Button
// //                                         size="lg"
// //                                         style={{
// //                                             backgroundColor: '#d4af37',
// //                                             color: '#1a472a'
// //                                         }}
// //                                         className="group shadow-lg hover:bg-amber-500 transform hover:scale-105 transition-all duration-300 w-full"
// //                                         asChild
// //                                     >
// //                                         <Link href="/sell">
// //                                             Order Your Free Gold Pack
// //                                             <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
// //                                         </Link>
// //                                     </Button>
// //                                 </div>
// //                             </div> */}

                          
// //                             {/* <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 hover:border-emerald-300 hover:shadow-xl transition-all duration-300">
// //                                 <div className="p-8 space-y-4 h-full flex flex-col">
// //                                     <div>
// //                                         <div className="inline-flex items-center space-x-2 bg-emerald-50 px-4 py-2 rounded-full mb-3">
// //                                             <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
// //                                             <span className="text-sm font-semibold text-emerald-900">PRICES GUARANTEED FOR 7 DAYS</span>
// //                                         </div>
// //                                         <h3 className="text-2xl font-bold text-emerald-900">Guaranteed Prices</h3>
// //                                     </div>

                                
// //                                     <div className="flex flex-wrap gap-2 flex-1">
                                        
// //                                         {[
// //                                             { carat: '9ct', price: '£31.86/G' },
// //                                             { carat: '14ct', price: '£49.70/G' },
// //                                             { carat: '18ct', price: '£63.72/G' },
// //                                             { carat: '20ct', price: '£77.25/G' },
// //                                             { carat: '21ct', price: '£80.64/G' },
// //                                             { carat: '22ct', price: '£77.82/G' },
// //                                             { carat: '24ct', price: '£84.96/G' }
// //                                         ].map((item, index) => (
// //                                             <div key={index} className="bg-gradient-to-br from-emerald-50 to-emerald-50/50 rounded-lg p-3 border border-emerald-200 hover:border-emerald-400 transition-all duration-300">
// //                                                 <div className="text-xs font-semibold text-emerald-900">{item.carat}</div>
// //                                                 <div className="text-sm font-bold text-amber-600">{item.price}</div>
// //                                             </div>
// //                                         ))}

                                       
// //                                         {[
// //                                             { name: 'Sovereign', price: '£717.13' },
// //                                             { name: 'Krugerrand', price: '£3017.72' },
// //                                             { name: 'Britannia', price: '£3051.13' }
// //                                         ].map((coin, index) => (
// //                                             <div key={index} className="bg-gradient-to-r from-amber-50 to-amber-50/50 rounded-lg p-3 border border-amber-200 hover:border-amber-400 transition-all duration-300">
// //                                                 <div className="text-xs font-semibold text-emerald-900">{coin.name}</div>
// //                                                 <div className="text-sm font-bold text-amber-600">{coin.price}</div>
// //                                             </div>
// //                                         ))}
// //                                     </div>

                                 
// //                                     <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
// //                                         <p className="text-xs text-emerald-800">
// //                                             We show the real price we pay for your gold — no hidden fees, no misleading headlines, no volume pricing!
// //                                         </p>
// //                                     </div>
// //                                 </div>
// //                             </div> */}
// //                         </div>
// //                     </div>
// //                 </section>

// //                 {/* Trust Features Section */}
// //                 <section className="py-8 bg-gradient-to-b from-white via-emerald-50/50 to-white relative overflow-hidden">
// //                     {/* Decorative background elements */}
// //                     <div className="absolute inset-0 overflow-hidden pointer-events-none">
// //                         <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
// //                         <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
// //                     </div>

// //                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
// //                         <div className="text-center mb-8">
// //                             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-2">
// //                                 Why Trust BRM Metal
// //                             </h2>
// //                             <p className="text-lg text-emerald-700 max-w-2xl mx-auto">
// //                                 Industry-leading benefits and commitment to excellence
// //                             </p>
// //                         </div>

// //                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
// //                             {/* Five Star Reviews */}
// //                             <Link
// //                                 href="#reviews"
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-amber-300 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                         <Star className="w-5 h-5 text-white fill-current" />
// //                                     </div>
// //                                     <h3 className="font-bold text-emerald-900 mb-2 text-xl group-hover:text-amber-600 transition-colors">FIVE STAR REVIEWS</h3>
// //                                     <p className="text-lg text-emerald-700 mb-4 leading-relaxed">On Trustpilot and Freeindex</p>
// //                                     <div className="inline-flex items-center text-amber-600 font-medium text-base group-hover:translate-x-2 transition-transform">
// //                                         <span>See all reviews</span>
// //                                         <ArrowRight className="ml-2 w-4 h-4" />
// //                                     </div>
// //                                 </div>
// //                             </Link>

// //                             {/* Same-Day Payment */}
// //                             <Link
// //                                 href="/sell"
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                     {/* <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg"> */}
// //                                         <DollarSign className="w-5 h-5 text-white" />
// //                                     </div>
// //                                     <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">SAME-DAY PAYMENT</h3>
// //                                     <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Gold sales paid same-day</p>
// //                                     {/* <div className="inline-flex items-center text-emerald-600 font-medium text-sm group-hover:translate-x-2 transition-transform"> */}
// //                                          <div className="inline-flex items-center text-amber-600 font-medium text-sm group-hover:translate-x-2 transition-transform">

// //                                         <span>Sell gold online</span>
// //                                         <ArrowRight className="ml-2 w-4 h-4" />
// //                                     </div>
// //                                 </div>
// //                             </Link>

// //                             {/* Free Delivery */}
// //                             {/* <Link
// //                                 href="/products"
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                     {/* <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg"> 
// //                                         <Zap className="w-5 h-5 text-white" />
// //                                      </div>
// //                                      <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">FREE DELIVERY</h3>
// //                                     <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Free delivery on all orders</p>
// //                                     {/* <div className="inline-flex items-center text-emerald-600 font-medium text-sm group-hover:translate-x-2 transition-transform"> 
// //                                          <div className="inline-flex items-center text-amber-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
                       
// //                                         <span>Buy gold online</span>
// //                                         <ArrowRight className="ml-2 w-4 h-4" />
// //                                     </div>
// //                                 </div>
// //                             </Link> */}

// //                             {/* Secure Trading */}
// //                             <div
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                     {/* <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg"> */}
// //                                         <Lock className="w-5 h-5 text-white" />
// //                                      </div>
// //                                      <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">SECURE TRADING</h3>
// //                                     <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Bank-level security and encryption to protect your investments and personal information.</p>
// //                                 </div>
// //                             </div>

// //                             {/* Certified Quality */}
// //                             {/* <div
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                     {/* <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg"> 
// //                                         <Award className="w-5 h-5 text-white" />
// //                                      </div>
// //                                      <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">CERTIFIED QUALITY</h3>
// //                                     <p className="text-sm text-emerald-700 mb-4 leading-relaxed">All products are certified and authenticated. We guarantee the purity and authenticity of every item.</p>
// //                                 </div>
// //                             </div> */}

// //                             {/* Expert Support */}
// //                             {/* <div
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                     {/* <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg"> 
// //                                         <Users className="w-5 h-5 text-white" />
// //                                      </div>
// //                                      <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">EXPERT SUPPORT</h3>
// //                                     <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Our team of precious metals experts is available 24/7 to assist you with any questions.</p>
// //                                 </div>
// //                             </div> */}

// //                             {/* Call Us */}
// //                             {/* <Link
// //                                 href="/contact"
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                         <Globe className="w-8 h-8 text-white" />
// //                                     </div>
// //                                     <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-emerald-700 transition-colors">CALL US ON 0207 404 4000</h3>
// //                                     <p className="text-sm text-emerald-700 mb-4 leading-relaxed">9am to 4pm, or visit us</p>
// //                                     <div className="inline-flex items-center text-emerald-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
// //                                         <span>Buy gold in London</span>
// //                                         <ArrowRight className="ml-2 w-4 h-4" />
// //                                     </div>
// //                                 </div>
// //                             </Link> */}

// //                             {/* Free Consultation */}
// //                             {/* <Link
// //                                 href="/contact"
// //                                 className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-amber-300 hover:-translate-y-1 overflow-hidden"
// //                             >
// //                                 <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
// //                                 <div className="relative z-10">
// //                                     <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
// //                                         <Users className="w-8 h-8 text-white" />
// //                                     </div>
// //                                     <h3 className="font-bold text-emerald-900 mb-2 text-lg group-hover:text-amber-600 transition-colors">FREE CONSULTATION</h3>
// //                                     <p className="text-sm text-emerald-700 mb-4 leading-relaxed">Investing £2500 or more?</p>
// //                                     <div className="inline-flex items-center text-amber-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
// //                                         <span>Book a call with our experts</span>
// //                                         <ArrowRight className="ml-2 w-4 h-4" />
// //                                     </div>
// //                                 </div>
// //                             </Link> */}
// //                         </div>
// //                     </div>
// //                 </section>

// //                 {/* Stats Section */}
// //                 {/* <section className="py-16 bg-gradient-to-b from-emerald-50 to-white border-y border-emerald-100">
// //                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //                         <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
// //                             {[
// //                                 { number: 28, suffix: '+', label: 'Years of Experience', icon: Clock, isDecimal: false },
// //                                 { number: 50, suffix: 'K+', label: 'Satisfied Customers', icon: Users, isDecimal: false },
// //                                 { number: 2, suffix: 'B+', label: 'Precious Metals Traded', icon: DollarSign, isDecimal: false },
// //                                 { number: 99.9, suffix: '%', label: 'Customer Satisfaction', icon: Star, isDecimal: true }
// //                             ].map((stat, index) => (
// //                                 <div
// //                                     key={index}
// //                                     className="text-center group hover:scale-105 transition-transform duration-300"
// //                                 >
// //                                     <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl mb-4 group-hover:shadow-lg group-hover:shadow-emerald-500/50 transition-all">
// //                                         <stat.icon className="w-8 h-8 text-white" />
// //                                     </div>
// //                                     <div className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-2">
// //                                         {stat.isDecimal ? (
// //                                             <AnimatedCounter end={stat.number} suffix={stat.suffix} duration={2000} />
// //                                         ) : (
// //                                             <AnimatedCounter end={stat.number} suffix={stat.suffix} duration={2000} />
// //                                         )}
// //                                     </div>
// //                                     <div className="text-emerald-700 font-medium">{stat.label}</div>
// //                                 </div>
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </section> */}

// //                 {/* Features Section */}
// //                 {/* <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
// //                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //                         <div className="text-center mb-16">
// //                             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-6">
// //                                 Why Choose BRM Metal?
// //                             </h2>
// //                             <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
// //                                 Your trusted partner for precious metals trading and investment
// //                             </p>
// //                         </div>

// //                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
// //                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
// //                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
// //                                     <Shield className="w-8 h-8 text-amber-200" />
// //                                 </div>
// //                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Secure Trading</h3>
// //                                 <p className="text-emerald-800 leading-relaxed">
// //                                     Bank-level security and encryption to protect your investments and personal information.
// //                                 </p>
// //                             </div>

// //                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
// //                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
// //                                     <Zap className="w-8 h-8 text-amber-200" />
// //                                 </div>
// //                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Live Pricing</h3>
// //                                 <p className="text-emerald-800 leading-relaxed">
// //                                     Real-time market prices updated every second. Make informed decisions with accurate data.
// //                                 </p>
// //                             </div>

// //                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
// //                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
// //                                     <Award className="w-8 h-8 text-amber-200" />
// //                                 </div>
// //                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Certified Quality</h3>
// //                                 <p className="text-emerald-800 leading-relaxed">
// //                                     All products are certified and authenticated. We guarantee the purity and authenticity of every item.
// //                                 </p>
// //                             </div>

// //                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
// //                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
// //                                     <Users className="w-8 h-8 text-amber-200" />
// //                                 </div>
// //                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Expert Support</h3>
// //                                 <p className="text-emerald-800 leading-relaxed">
// //                                     Our team of precious metals experts is available 24/7 to assist you with any questions.
// //                                 </p>
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </section> */}

// //                 {/* Product Showcase */}
// // <section className="py-8 bg-white">
// //     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //         <div className="text-center mb-8">
// //             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-3">
// //                 Explore Our Products
// //             </h2>
// //             <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
// //                 Premium precious metals for every investor
// //             </p>
// //         </div>

// //         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
// //             {[
// //                 { 
// //                     name: 'Gold Bars', 
// //                     description: 'Investment-grade gold bars in various sizes',
// //                     image: goldShowcase
// //                 },
// //                 { 
// //                     name: 'Silver Coins', 
// //                     description: 'Certified silver coins from trusted mints',
// //                     image: silverShowcase
// //                 },
// //                 { 
// //                     name: 'Platinum Products', 
// //                     description: 'Premium platinum products for collectors',
// //                     image: platinumShowcase
// //                 }
// //             ].map((product, index) => (
// //                 <Link
// //                     key={index}
// //                     href="/products"
// //                     className="group relative block rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 h-80"
// //                 >
// //                     {/* Background Image */}
// //                     <Image
// //                         src={product.image}
// //                         alt={product.name}
// //                         fill
// //                         className="object-cover group-hover:scale-105 transition-transform duration-500"
// //                     />
                    
// //                     {/* Dark Overlay */}
// //                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                    
// // {/* Content */}
// // <div className="absolute inset-0 p-8 flex flex-col justify-end z-10">
// //     <h3 className="text-3xl font-bold text-white mb-4 group-hover:text-amber-200 transition-colors">
// //         {product.name}
// //     </h3>

// //     <p className="text-lg text-emerald-100 leading-relaxed mb-6">
// //         {product.description}
// //     </p>

// //     <div className="flex items-center text-lg text-amber-200 font-semibold group-hover:translate-x-2 transition-transform">
// //         <span>Explore Products</span>
// //         <ArrowRight className="ml-3 w-6 h-6" />
// //     </div>
// // </div>


// //                 </Link>
// //             ))}
// //         </div>
// //     </div>
// // </section>

// //          {/* Buy Jewellry */}
// // <section className="py-8 bg-white">
// //     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //         <div className="mb-8">
// //             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-2">
// //                 Buy Jewellery
// //             </h2>
// //         </div>

// //         {/* Products Image Grid */}
// //         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
// //             {[
// //                 { 
// //                     image: goldJewels, 
// //                     category: 'Gold Jewellery',
// //                     description: 'Exquisite gold jewellery pieces including engagement rings, wedding bands, and custom designs. Premium quality craftsmanship with timeless appeal.',
// //                     linkText: 'All Gold Jewellery →'
// //                 },
// //                 { 
// //                     image: silverJewels, 
// //                     category: 'Silver Jewellery',
// //                     description: 'Elegant silver jewellery featuring contemporary designs and classic styles. Perfect for everyday wear and special occasions.',
// //                     linkText: 'All Silver Jewellery →'
// //                 },
// //                 { 
// //                     image: platinumJewels, 
// //                     category: 'Platinum Jewellery',
// //                     description: 'Luxurious platinum jewellery known for its durability and brilliant white finish. Ideal for heirloom-quality engagement and wedding rings.',
// //                     linkText: 'All Platinum Jewellery →'
// //                 }
// //             ].map((product, index) => (
// //                 <div key={index} className="flex flex-col">
// //                     <div className="group relative w-full h-80 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white mb-3 flex-shrink-0">

// //                     {/* <div className="group relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white flex items-center justify-center mb-3 flex-shrink-0 h-80"> */}
// // <Image
// //     src={product.image}
// //     alt={product.category}
// //     fill
// //     className="object-cover group-hover:scale-110 transition-transform duration-300"
// // />

// // </div>
                    
// //                     {/* Category and Description */}
// //                     <div className="mb-4">
// //                         <h3 className="text-xl font-bold text-emerald-900 mb-3">
// //                             {/* {product.category} */}
// //                         </h3>
// //                         <p className="text-emerald-700 text-base leading-relaxed mb-4">

// //                             {product.description}
// //                         </p>
// //                     </div>
                    
// //                     {/* Category Button with Link */}
// //                     <div className="mt-auto flex flex-col gap-3">
// //                         <Link
// //                             href="/products"
// //                             className="w-full"
// //                         >
// //                             <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-base h-14 flex items-center justify-center">
// //                                 {product.category}
// //                             </button>
// //                         </Link>
                        
// //                         <Link
// //                             href="/products"
// //                             className="text-emerald-700 hover:text-emerald-900 font-medium text-sm flex items-center hover:underline"
// //                         >
// //                             {/* {product.linkText} */}
// //                         </Link>
// //                     </div>
// //                 </div>
// //             ))}
// //         </div>
// //     </div>
// // </section>
// //                 {/* Buy Gold Coins and Bars Section */}
// //                 <section className="py-8 bg-white">
// //                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //                         <div className="mb-8">
// //                             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-2">
// //                                 Buy Gold Coins and Bars
// //                             </h2>
// //                         </div>

// //                         {/* Products Image Grid */}
// //                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
// //                             {[
// //                                 { image: goldCoin1, category: 'Special Offers' },
// //                                 { image: goldCoin6, category: 'Gold Coins' },
// //                                 { image: goldCoin2, category: 'Gold Bars' },
// //                                 { image: goldCoin4, category: 'Silver Coins' },
// //                                 { image: goldCoin3, category: 'Silver Bars' },
// //                                 { image: goldCoin5, category: 'Platinum Bars & Coins' }
// //                             ].map((product, index) => (
// //                                 <div key={index} className="flex flex-col">
// //                                     <div className="group relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white flex items-center justify-center mb-3 flex-shrink-0 h-80">
// //                                         <Image
// //                                             src={product.image}
// //                                             alt={product.category}
// //                                             width={300}
// //                                             height={300}
// //                                             className="w-auto h-auto max-h-full max-w-full group-hover:scale-110 transition-transform duration-300"
// //                                         />
// //                                     </div>
                                    
// //                                     {/* Category Button */}
// //                                     <Link
// //                                         href="/products"
// //                                         className="w-full mt-auto"
// //                                     >
// //                                         <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-base h-14 flex items-center justify-center">
// //                                             {product.category}
// //                                         </button>
// //                                     </Link>
// //                                 </div>
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </section>

// //                 {/* Popular Gold Coins and Bars Section */}
// //                 <section className="py-8 bg-gradient-to-b from-emerald-50 to-white">
// //                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //                         <div className="mb-8">
// //                             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-2">
// //                                 Popular Gold Coins and Bars
// //                             </h2>
// //                             <p className="text-xl text-emerald-800 max-w-3xl">
// //                                 Buy the most popular investment gold bars and coins with low premiums and insured delivery.
// //                             </p>
// //                         </div>

// //                         {/* Products Grid */}
// //                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
// //                             {[
// //                                 {
// //                                     name: 'Gold Half Sovereign 2026',
// //                                     price: '£401.08',
// //                                     badges: ['VAT FREE', 'CGT FREE'],
// //                                     isMultibuy: false,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg7Front,
// //                                     imageBack: popularImg7Front
// //                                 },
// //                                 {
// //                                     name: 'Gold Sovereign - Mixed Years',
// //                                     price: '£772.44',
// //                                     badges: ['VAT FREE', 'CGT FREE'],
// //                                     bestValue: '4.0%',
// //                                     isMultibuy: false,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg6Front,
// //                                     imageBack: popularImg4Front
// //                                 },
// //                                 {
// //                                     name: 'The Memorial Sovereign 2022 Gold Coin',
// //                                     price: '£794.72',
// //                                     badges: ['VAT FREE', 'CGT FREE'],
// //                                     isMultibuy: false,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg1Front,
// //                                     imageBack: popularImg1Back
// //                                 },
// //                                 {
// //                                     name: 'Best Value 1 Oz Gold Krugerrand ( Random Year )',
// //                                     price: '£3175.38',
// //                                     originalPrice: '£3238.54',
// //                                     savePercentage: '2.0%',
// //                                     badges: ['VAT FREE'],
// //                                     isMultibuy: false,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg2Front,
// //                                     imageBack: popularImg2Back
// //                                 },
// //                                 {
// //                                     name: '2026 Gold Britannia 1 Oz',
// //                                     price: '£3254.86',
// //                                     badges: ['VAT FREE'],
// //                                     bestValue: '3.0%',
// //                                     isMultibuy: false,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg9Front,
// //                                     imageBack: popularImg10Front
// //                                 },
// //                                 {
// //                                     name: 'Metalor Singapore 50g Gold Cast Bar',
// //                                     price: '£5268.45',
// //                                     badges: ['VAT FREE'],
// //                                     bestValue: '3.7%',
// //                                     isMultibuy: false,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg3Front,
// //                                     imageBack: popularImg3Back
// //                                 },
// //                                 {
// //                                     name: '2026 Gold Britannia 1 Oz - 5 Coin - Pre Order',
// //                                     price: '£16400.68',
// //                                     badges: ['VAT FREE', 'CGT FREE'],
// //                                     isMultibuy: true,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg5Front,
// //                                     imageBack: popularImg11Front
                                    
// //                                 },
// //                                 {
// //                                     name: 'Gold Sovereign - 25 Coins - Mixed Years',
// //                                     price: '£19311.05',
// //                                     badges: ['VAT FREE', 'CGT FREE'],
// //                                     isMultibuy: true,
// //                                     features: ['WITH FREE STORAGE *', 'Collection or FREE Delivery *'],
// //                                     imageFront: popularImg8Front,
// //                                     imageBack: popularImg6Front
// //                                 }
// //                             ].map((product, index) => (
// //                                 <Link
// //                                     key={index}
// //                                     href="/products"
// //                                     className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-2 flex flex-col"
// //                                 >
// //                                     <div className="p-6 flex flex-col h-full">
// //                                         {/* Badges */}
// //                                         <div className="flex flex-wrap gap-2 mb-4">
// //                                             {product.isMultibuy && (
// //                                                 <span className="inline-block bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full">
// //                                                     Multibuy
// //                                                 </span>
// //                                             )}
// //                                             {product.badges.map((badge, i) => (
// //                                                 <span
// //                                                     key={i}
// //                                                     className="inline-block bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full"
// //                                                 >
// //                                                     {badge}
// //                                                 </span>
// //                                             ))}
// //                                         </div>

// //                                         {/* Product Image */}
// //                                         <div className="relative w-full h-48 rounded-xl mb-6 overflow-hidden bg-white flex items-center justify-center" style={{ perspective: '1000px' }}>
// //                                             <div className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:[transform:rotateY(180deg)]" style={{ transformStyle: 'preserve-3d' }}>
// //                                                 {/* Front Side */}
// //                                                 <div className="absolute w-full h-full flex items-center justify-center" style={{ backfaceVisibility: 'hidden' }}>
// //                                                     <Image
// //                                                         src={product.imageFront}
// //                                                         alt={`${product.name} - Front`}
// //                                                         width={200}
// //                                                         height={200}
// //                                                         className="w-auto h-auto max-h-48 max-w-full"
// //                                                     />
// //                                                 </div>
                                                
// //                                                 {/* Back Side */}
// //                                                 <div className="absolute w-full h-full flex items-center justify-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
// //                                                     <Image
// //                                                         src={product.imageBack}
// //                                                         alt={`${product.name} - Back`}
// //                                                         width={200}
// //                                                         height={200}
// //                                                         className="w-auto h-auto max-h-48 max-w-full"
// //                                                     />
// //                                                 </div>
// //                                             </div>
// //                                         </div>

// //                                         {/* Product Name */}
// //                                         <h3 className="font-bold text-emerald-900 mb-4 text-sm leading-snug group-hover:text-emerald-950">
// //                                             {product.name}
// //                                         </h3>

// //                                         {/* Price Section */}
// //                                         <div className="mb-4">
// //                                              <div className="flex items-baseline space-x-2 mb-2">
// //                                                  <span className="text-2xl font-bold text-emerald-900">
// //                                                      from
// //                                                  </span>
// //                                              </div>
// //                                              <div className="flex items-center space-x-3">
// //                                                  <span className="text-3xl font-bold text-emerald-900">
// //                                                      {product.price}
// //                                                  </span>
// //                                                  {product.originalPrice && (
// //                                                      <span className="text-lg text-gray-400 line-through">
// //                                                          {product.originalPrice}
// //                                                      </span>
// //                                                  )}
// //                                              </div>
// //                                              {product.savePercentage && (
// //                                                  <div className="mt-2 text-emerald-600 font-semibold text-sm">
// //                                                      SAVE {product.savePercentage}
// //                                                  </div>
// //                                              )}
// //                                              {product.bestValue && (
// //                                                  <div className="mt-2 text-emerald-600 font-semibold text-sm">
// //                                                      Best Value: {product.bestValue}
// //                                                  </div>
// //                                              )}
// //                                          </div>

// //                                          {/* Features */}
// //                                           <div className="space-y-2 mb-6 border-t border-emerald-100 pt-4 flex-1">
// //                                               {product.features.map((feature, i) => (
// //                                                   <div key={i} className="flex items-center text-sm text-emerald-700">
// //                                                       <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
// //                                                       {feature}
// //                                                   </div>
// //                                               ))}
// //                                           </div>

// //                                           {/* CTA Button */}
// //                                           <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-3 rounded-lg transition-all duration-300 group-hover:shadow-lg transform group-hover:scale-105 mt-auto">
// //                                               View Details
// //                                           </button>
// //                                         </div>
// //                                         </Link>
// //                                         ))}
// //                                         </div>
// //                                         </div>
// //                                         </section>

// //                                         {/* Testimonials Section */}
// //                 <section id="reviews"
// //  className="py-8 bg-gradient-to-b from-emerald-50 to-white">
// //                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //                         <div className="text-center mb-8">
// //                             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-3">
// //                                 What Our Clients Say
// //                             </h2>
// //                             <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
// //                                 Trusted by thousands of investors worldwide
// //                             </p>
// //                         </div>

// //                         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
// //                             {[
// //                                 {
// //                                     name: 'Sarah Johnson',
// //                                     role: 'Investment Advisor',
// //                                     content: 'BRM Metal has transformed how I manage my clients\' precious metals portfolios. The platform is intuitive and the pricing is always competitive.',
// //                                     rating: 5
// //                                 },
// //                                 {
// //                                     name: 'Michael Chen',
// //                                     role: 'Private Investor',
// //                                     content: 'I\'ve been trading with BRM Metal for over 5 years. Their customer service is exceptional and I always get the best prices.',
// //                                     rating: 5
// //                                 },
// //                                 {
// //                                     name: 'Emily Rodriguez',
// //                                     role: 'Portfolio Manager',
// //                                     content: 'The real-time pricing and secure transactions make BRM Metal my go-to platform for all precious metals trading.',
// //                                     rating: 5
// //                                 }
// //                             ].map((testimonial, index) => (
// //                                 <div
// //                                     key={index}
// //                                     className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300"
// //                                 >
// //                                     <div className="flex items-center mb-4">
// //                                         {[...Array(testimonial.rating)].map((_, i) => (
// //                                             <Star key={i} className="w-5 h-5 text-amber-400 fill-current" />
// //                                         ))}
// //                                     </div>
// //                                     <Quote className="w-8 h-8 text-emerald-600 mb-4" />
// //                                     <p className="text-emerald-800 leading-relaxed mb-6 italic">
// //                                         "{testimonial.content}"
// //                                     </p>
// //                                     <div>
// //                                         <div className="font-semibold text-emerald-900">{testimonial.name}</div>
// //                                         <div className="text-sm text-emerald-700">{testimonial.role}</div>
// //                                     </div>
// //                                 </div>
// //                             ))}
// //                         </div>
// //                     </div>
// //                 </section>

// //                 {/* CTA Section */}
// //                 {/* <section
// //                     className="py-32 relative text-white overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900"
// //                     id="cta-portfolio"
// //                 >
// //                     <div className="absolute inset-0 overflow-hidden">
// //                         <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-600/20 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
// //                         <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-400/15 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
// //                     </div>

// //                     <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-transparent to-emerald-900/30"></div>
// //                     <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/20 via-transparent to-emerald-900/15"></div>

// //                     <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //                         <div className="text-center mb-12">
// //                             <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
// //                                 Start Building Your
// //                                 <span className="block">
// //                                     Precious Metals
// //                                     <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-white bg-clip-text text-transparent ml-3">
// //                                         Portfolio
// //                                     </span>
// //                                 </span>
// //                             </h2>
// //                             <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
// //                                 Join thousands of smart investors who trust our platform for their precious metals investments.
// //                                 Get started today with as little as £100.
// //                             </p>
// //                         </div>

// //                         <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
// //                             <Button
// //                                 size="xl"
// //                                 style={{
// //                                     backgroundColor: '#d4af37', // Gold
// //                                     color: '#1a472a' // Emerald Green text
// //                                 }}
// //                                 className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300"
// //                                 asChild
// //                             >
// //                                 <Link href="/register">
// //                                     <Users className="mr-2 w-5 h-5" />
// //                                     Start Investing Now
// //                                     <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
// //                                 </Link>
// //                             </Button>

// //                             <Button
// //                                 size="xl"
// //                                 style={{
// //                                     borderColor: 'white',
// //                                     color: 'white',
// //                                     backgroundColor: 'transparent'
// //                                 }}
// //                                 className="hover:bg-white/20 backdrop-blur-sm hover:border-white/50 transition-all duration-300"
// //                                 asChild
// //                             >
// //                                 <Link href="/pricing">
// //                                     <BarChart3 className="mr-2 w-5 h-5" />
// //                                     View Live Prices
// //                                 </Link>
// //                             </Button>
// //                         </div>

// //                         <div className="flex flex-wrap justify-center items-center gap-8 mt-12 pt-8 border-t border-white/20">
// //                             <div className="flex items-center space-x-2">
// //                                 <Lock className="w-5 h-5 text-emerald-200" />
// //                                 <span className="text-sm text-emerald-100/80">SSL Encrypted</span>
// //                             </div>
// //                             <div className="flex items-center space-x-2">
// //                                 <Shield className="w-5 h-5 text-emerald-200" />
// //                                 <span className="text-sm text-emerald-100/80">Insured Storage</span>
// //                             </div>
// //                             <div className="flex items-center space-x-2">
// //                                 <Globe className="w-5 h-5 text-emerald-200" />
// //                                 <span className="text-sm text-emerald-100/80">Global Delivery</span>
// //                             </div>
// //                             <div className="flex items-center space-x-2">
// //                                 <Award className="w-5 h-5 text-emerald-200" />
// //                                 <span className="text-sm text-emerald-100/80">Certified Authenticity</span>
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </section> */}
// //             </>
// //         </MainLayout>
// //     );
// // }