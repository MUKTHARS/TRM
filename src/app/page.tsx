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
    PoundSterling,
    TrendingDown,
    Quote,
    ChevronRight,
    ArrowUpRight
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
import bannerImage2 from '@/assets/images/cover2.webp';
import { apiClient } from '@/lib/api';
import { formatPrice } from '@/lib/currency';
import goldShowcase from '@/assets/productsshowcase/gold.avif';
import silverShowcase from '@/assets/productsshowcase/silver.avif';
import platinumShowcase from '@/assets/productsshowcase/platinum.jpg';
import goldJewels from '@/assets/productsshowcase/goldjewels.png';
import silverJewels from '@/assets/productsshowcase/silverjewels.png';
import platinumJewels from '@/assets/productsshowcase/platinumjewels.png';
import scrapImage from '@/assets/productsshowcase/scrap_hero.jpg';
import barsImage from '@/assets/productsshowcase/grains.webp';
import exchangeImage from '@/assets/productsshowcase/goldbartop.webp';

/* ─────────────────────────────────────────────
   ANIMATED COUNTER
───────────────────────────────────────────── */
const AnimatedCounter = ({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) => {
    const [count, setCount] = useState(0);
    const [hasAnimated, setHasAnimated] = useState(false);
    const counterRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (hasAnimated) return;
        let startTime: number;
        const isDecimal = end % 1 !== 0;
        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const current = isDecimal
                ? Number((progress * end).toFixed(1))
                : Math.floor(progress * end);
            setCount(current);
            if (progress < 1) requestAnimationFrame(animate);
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
        if (counterRef.current) observer.observe(counterRef.current);
        return () => observer.disconnect();
    }, [end, duration, hasAnimated]);

    return <span ref={counterRef}>{count}{suffix}</span>;
};

/* ─────────────────────────────────────────────
   HORIZONTAL SCROLL CONTENT
───────────────────────────────────────────── */
const HorizontalScrollContent = ({ type }: { type: 'sell' | 'buy' }) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const scrollContentRef = useRef<HTMLDivElement>(null);

    const sellContent = [
        { title: "Get Top Prices for Your Gold", description: "We offer unbeatable prices for gold coins, bars, and scrap. Instant valuation and same-day payments.", icon: <PoundSterling className="w-5 h-5" /> },
        { title: "Bank Transfer Same Day", description: "Receive payment directly to your bank account on the same day we verify your gold.", icon: <TrendingUp className="w-5 h-5" /> },
        { title: "No Hidden Fees", description: "Transparent pricing with no hidden charges or commission fees.", icon: <CheckCircle className="w-5 h-5" /> }
    ];

    const buyContent = [
        { title: "Premium Gold Coins & Bars", description: "Browse our extensive collection of investment-grade gold coins and bars from trusted mints.", icon: <Coins className="w-5 h-5" /> },
        { title: "Real-Time Market Prices", description: "Live gold prices updated every second. Buy with confidence knowing you get fair market rates.", icon: <BarChart3 className="w-5 h-5" /> },
        { title: "Secure Insured Delivery", description: "Discreet and fully insured delivery to your doorstep.", icon: <Lock className="w-5 h-5" /> },
        { title: "VAT & CGT Free Options", description: "Benefit from VAT-free and Capital Gains Tax-free gold investment options.", icon: <Shield className="w-5 h-5" /> },
        { title: "Certified Authenticity", description: "All products come with certification guaranteeing purity and authenticity.", icon: <Star className="w-5 h-5" /> }
    ];

    const content = type === 'sell' ? sellContent : buyContent;

    useEffect(() => {
        const container = scrollContainerRef.current;
        const scrollContent = scrollContentRef.current;
        if (!container || !scrollContent) return;
        let animId: number;
        let position = 0;
        const animate = () => {
            const maxScroll = scrollContent.scrollWidth - container.clientWidth;
            position += 0.4;
            if (position >= maxScroll) position = 0;
            container.scrollLeft = position;
            animId = requestAnimationFrame(animate);
        };
        animId = requestAnimationFrame(animate);
        const pause = () => cancelAnimationFrame(animId);
        const resume = () => { animId = requestAnimationFrame(animate); };
        container.addEventListener('mouseenter', pause);
        container.addEventListener('mouseleave', resume);
        return () => {
            cancelAnimationFrame(animId);
            container.removeEventListener('mouseenter', pause);
            container.removeEventListener('mouseleave', resume);
        };
    }, []);

    return (
        <div ref={scrollContainerRef} className="overflow-x-hidden" style={{ WebkitOverflowScrolling: 'touch' }}>
            <div ref={scrollContentRef} className="flex gap-4 py-2 min-w-max">
                {[...content, ...content].map((item, index) => (
                    <div key={index} className="flex-shrink-0 w-64 bg-white/5 border border-white/10 p-5 hover:border-[#c0392b]/40 transition-all duration-300 group">
                        <div className="text-[#e05252] mb-3">{item.icon}</div>
                        <h3 className="font-semibold text-white text-sm mb-2 leading-tight">{item.title}</h3>
                        <p className="text-white/50 text-xs leading-relaxed">{item.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────────
   HERO CAROUSEL
───────────────────────────────────────────── */
const HeroCarousel = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const carouselRef = useRef<HTMLDivElement>(null);
    const slidesRef = useRef<HTMLDivElement>(null);
    const autoSlideRef = useRef<NodeJS.Timeout>();
    const interactionTimeoutRef = useRef<NodeJS.Timeout>();

    const slides = [
        {
            type: 'sell' as const,
            label: 'Gold Trading',
            title: "Sell Your Gold\nwith Confidence",
            subtitle: "Transparent valuations for coins, bars, and jewellery. Competitive pricing with immediate settlement.",
            ctaText: "Sell Gold Now",
            ctaLink: "/sell/sell-gold-calculator",
            trustItems: ["Complimentary Valuation", "Instant Settlement", "7-Day Price Lock"],
            bgImage: bannerImage,
        },
        {
            type: 'buy' as const,
            label: 'Investment Metals',
            title: "Investment-Grade\nPrecious Metals",
            subtitle: "Certified gold coins, bars, and jewellery. Guaranteed authenticity with fully insured delivery.",
            ctaText: "Browse Collection",
            ctaLink: "/products",
            trustItems: ["Certified Authenticity", "Insured Delivery", "Live Market Pricing"],
            bgImage: bannerImage2,
        },
        {
            type: 'scrap' as const,
            label: 'Refining Services',
            title: "Refining & Scrap\nMetal Services",
            subtitle: "Professional refining for gold, industrial scrap, and precious metal residues. Market-leading recovery rates.",
            ctaText: "Refining Services",
            ctaLink: "/services/refining",
            trustItems: ["Professional Assessment", "Competitive Recovery Rates", "Full Transparency"],
            bgImage: scrapImage,
        },
        {
            type: 'bars' as const,
            label: 'Bullion Bars',
            title: "LBMA-Approved\nBullion Bars",
            subtitle: "Investment-grade gold and silver bars from LBMA-approved refiners. Competitive premiums and secure storage.",
            ctaText: "View Bullion",
            ctaLink: "/services/selling-bars",
            trustItems: ["LBMA Approved", "Secure Storage Available", "Competitive Pricing"],
            bgImage: barsImage,
        },
        {
            type: 'exchange' as const,
            label: 'Exchange',
            title: "Precious Metals\nExchange Services",
            subtitle: "Convert between grain weights and bars at competitive rates. Professional execution guaranteed.",
            ctaText: "Exchange Services",
            ctaLink: "/services/exchange",
            trustItems: ["Flexible Conversion Options", "Competitive Rates", "Professional Execution"],
            bgImage: exchangeImage,
        }
    ];

    const goToSlide = (index: number) => {
        if (isTransitioning) return;
        setIsTransitioning(true);
        setCurrentSlide(index);
        setTimeout(() => setIsTransitioning(false), 700);
    };

    const startAutoSlide = () => {
        if (autoSlideRef.current) clearInterval(autoSlideRef.current);
        autoSlideRef.current = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 6000);
    };

    const stopAutoSlide = () => {
        if (autoSlideRef.current) {
            clearInterval(autoSlideRef.current);
            autoSlideRef.current = undefined;
        }
    };

    const handleUserInteraction = () => {
        stopAutoSlide();
        if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
        interactionTimeoutRef.current = setTimeout(() => {
            if (!autoSlideRef.current) startAutoSlide();
        }, 8000);
    };

    useEffect(() => {
        startAutoSlide();
        const carousel = carouselRef.current;
        if (carousel) {
            carousel.addEventListener('mouseenter', stopAutoSlide);
            carousel.addEventListener('mouseleave', startAutoSlide);
        }
        return () => {
            stopAutoSlide();
            if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
            if (carousel) {
                carousel.removeEventListener('mouseenter', stopAutoSlide);
                carousel.removeEventListener('mouseleave', startAutoSlide);
            }
        };
    }, []);

    return (
        <section className="relative overflow-hidden h-[88vh] min-h-[600px]" ref={carouselRef}>
            <div
                ref={slidesRef}
                className="flex w-full h-full"
                style={{
                    transform: `translateX(-${currentSlide * 100}%)`,
                    transition: 'transform 0.7s cubic-bezier(0.77,0,0.175,1)',
                    willChange: 'transform'
                }}
            >
                {slides.map((slide, index) => (
                    <div key={index} className="relative w-full h-full flex-shrink-0">
                        <Image
                            src={slide.bgImage}
                            alt={slide.title}
                            fill
                            className="object-cover"
                            priority={index === 0}
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/30 to-black/20" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute inset-0 bg-black/30" />
                        <div className="absolute left-0 top-0 h-full w-[4px] bg-gradient-to-b from-transparent via-[#e05252] to-transparent opacity-90" />
                        <div className="relative h-full flex items-center">
                            <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 w-full">
                                <div className="max-w-2xl">
                                    <div className="flex items-center gap-3 mb-8">
                                        <span className="h-px w-8 bg-[#c0392b]" />
                                        <span
                                            className="text-[#e05252] text-xs font-semibold tracking-[0.3em] uppercase"
                                            style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
                                        >
                                            {slide.label}
                                        </span>
                                    </div>

                                    <h1
                                        className="text-4xl md:text-5xl lg:text-6xl font-light text-white leading-[1.1] tracking-tight mb-6"
                                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                                    >
                                        {slide.title.split('\n').map((line, i) => (
                                            <span key={i} className="block">
                                                {i === 1
                                                    ? <em className="not-italic font-semibold text-[#e05252]">{line}</em>
                                                    : line}
                                            </span>
                                        ))}
                                    </h1>

                                    <p
                                        className="text-base md:text-lg text-white/62 leading-relaxed mb-10 max-w-xl font-light"
                                        style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
                                    >
                                        {slide.subtitle}
                                    </p>

                                    <div className="flex items-center gap-6">
                                        <Link href={slide.ctaLink}>
                                            <button
                                                className="group flex items-center gap-3 bg-[#c0392b] hover:bg-[#a93226] text-white font-semibold text-sm tracking-wide px-8 py-4 transition-all duration-300 hover:gap-4"
                                                style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
                                            >
                                                {slide.ctaText}
                                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                            </button>
                                        </Link>
                                    </div>

                                    <div className="flex flex-wrap gap-6 mt-12 pt-8 border-t border-white/10">
                                        {slide.trustItems.map((item, idx) => (
                                            <div key={idx} className="flex items-center gap-2">
                                                <div className="w-1 h-1 rounded-full bg-[#c0392b]" />
                                                <span
                                                    className="text-xs text-white/42 tracking-wide"
                                                    style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
                                                >
                                                    {item}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="absolute bottom-10 right-12 flex items-center gap-4 z-20">
                <span
                    className="text-[#e05252] text-sm font-semibold tabular-nums"
                    style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
                >
                    {String(currentSlide + 1).padStart(2, '0')}
                </span>
                <div className="h-px w-12 bg-white/15">
                    <div
                        className="h-px bg-[#c0392b] transition-all duration-700"
                        style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
                    />
                </div>
                <span
                    className="text-white/22 text-sm tabular-nums"
                    style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
                >
                    {String(slides.length).padStart(2, '0')}
                </span>
            </div>

            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => { goToSlide(index); handleUserInteraction(); }}
                        className={`h-[2px] transition-all duration-500 ${currentSlide === index ? 'w-8 bg-[#c0392b]' : 'w-4 bg-white/22 hover:bg-white/45'}`}
                        aria-label={`Slide ${index + 1}`}
                    />
                ))}
            </div>
        </section>
    );
};

/* ─────────────────────────────────────────────
   HOMEPAGE
───────────────────────────────────────────── */
export default function HomePage() {
    const [isVisible, setIsVisible] = useState(false);
    const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
    const [productsLoading, setProductsLoading] = useState(true);

    useEffect(() => { setIsVisible(true); }, []);

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const response = await apiClient.get('/products?limit=500');
                const data = response.data ?? response;
                const all: any[] = data.products || data.data?.products || [];
                const featured = all.filter((p: any) => p.isFeatured);
                const others = all.filter((p: any) => !p.isFeatured);
                setFeaturedProducts([...featured, ...others].slice(0, 8));
            } catch { /* silent */ } finally {
                setProductsLoading(false);
            }
        };
        fetchFeatured();
    }, []);

    /* Inline font-family shorthands */
    const serif = { fontFamily: "'Playfair Display', Georgia, serif" };
    const sans  = { fontFamily: "'Inter', system-ui, sans-serif" };

    return (
        <MainLayout>
            <>
                <style jsx global>{`
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Inter:wght@300;400;500;600&display=swap');

                    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                    .scrollbar-hide::-webkit-scrollbar { display: none; }

                    @keyframes fadeUp {
                        from { opacity: 0; transform: translateY(20px); }
                        to   { opacity: 1; transform: translateY(0); }
                    }
                    .brm-fade-up { animation: fadeUp 0.65s ease forwards; }
                `}</style>

                {/* ── HERO ── */}
                <HeroCarousel />

                {/* ── TRUST BAR ── */}
                <section className="bg-[#111111] border-b border-white/5">
                    <div className="max-w-7xl mx-auto px-8 py-5">
                        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
                            {[
                                { icon: <Star className="w-3.5 h-3.5 fill-current" />,   text: 'Five Star on Trustpilot' },
                                { icon: <PoundSterling className="w-3.5 h-3.5" />,        text: 'Same-Day Bank Transfer' },
                                { icon: <Lock className="w-3.5 h-3.5" />,                 text: 'Bank-Level Security' },
                                { icon: <Shield className="w-3.5 h-3.5" />,               text: 'Fully Insured Delivery' },
                                { icon: <CheckCircle className="w-3.5 h-3.5" />,          text: 'No Hidden Fees' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-2 text-[#c0392b]">
                                    {item.icon}
                                    <span className="text-xs text-white/42 tracking-wide" style={sans}>{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

{/* ── REDESIGNED WHY TRUST BRM SECTION ── */}
{/* A more authentic, human-centered trust section */}
<section className="py-24 bg-[#faf8f6] relative overflow-hidden">
    <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Left Column - Narrative */}
            <div>
                <div className="flex items-center gap-3 mb-6">
                    <span className="h-px w-8 bg-[#c0392b]" />
                    <span className="text-[#c0392b] text-xs font-semibold tracking-[0.3em] uppercase font-['Inter',system-ui,sans-serif]">
                        Real People, Real Trust
                    </span>
                </div>
                
                <h2 className="text-4xl md:text-5xl font-light text-[#111111] leading-[1.2] mb-6 font-['Playfair_Display',Georgia,serif]">
                    We don't just trade metals. 
                    <span className="block font-semibold text-[#c0392b] mt-2">We build relationships.</span>
                </h2>
                
                <p className="text-[#111111]/65 text-base leading-relaxed mb-8 font-['Inter',system-ui,sans-serif]">
                    Behind every transaction is a real person. Whether you're selling inherited jewellery, 
                    investing your savings, or a business refining scrap — we treat you like family, 
                    not a number on a spreadsheet.
                </p>

                {/* Human-centric trust signals */}
                <div className="space-y-5 mb-10">
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 mt-1">
                            <div className="w-5 h-5 rounded-full bg-[#c0392b]/10 flex items-center justify-center">
                                <CheckCircle className="w-3 h-3 text-[#c0392b]" />
                            </div>
                        </div>
                        <div>
                            <h4 className="font-medium text-[#111111] text-sm mb-1 font-['Inter',system-ui,sans-serif]">No robots, no automated responses</h4>
                            <p className="text-[#111111]/45 text-sm leading-relaxed font-['Inter',system-ui,sans-serif]">Speak directly with our precious metals specialists — real people who understand your needs.</p>
                        </div>
                    </div>
                    
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 mt-1">
                            <div className="w-5 h-5 rounded-full bg-[#c0392b]/10 flex items-center justify-center">
                                <CheckCircle className="w-3 h-3 text-[#c0392b]" />
                            </div>
                        </div>
                        <div>
                            <h4 className="font-medium text-[#111111] text-sm mb-1 font-['Inter',system-ui,sans-serif]">What you see is what you get</h4>
                            <p className="text-[#111111]/45 text-sm leading-relaxed font-['Inter',system-ui,sans-serif]">No hidden fees, no volume-based pricing tricks. Just honest, transparent valuations every time.</p>
                        </div>
                    </div>
                    
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 mt-1">
                            <div className="w-5 h-5 rounded-full bg-[#c0392b]/10 flex items-center justify-center">
                                <CheckCircle className="w-3 h-3 text-[#c0392b]" />
                            </div>
                        </div>
                        <div>
                            <h4 className="font-medium text-[#111111] text-sm mb-1 font-['Inter',system-ui,sans-serif]">We've been where you are</h4>
                            <p className="text-[#111111]/45 text-sm leading-relaxed font-['Inter',system-ui,sans-serif]">Founded by investors, for investors. We know the anxiety of selling gold — and we've built our process to put you at ease.</p>
                        </div>
                    </div>
                </div>

                {/* Live trust indicator */}
                <div className="inline-flex items-center gap-3 bg-white px-5 py-3 shadow-sm border border-[#e8e3dc]">
                    <div className="flex -space-x-2">
                        {[0, 1, 2].map((_, i) => (
                            <div key={i} className="w-7 h-7 rounded-full bg-[#c0392b]/20 border-2 border-white flex items-center justify-center">
                                <span className="text-[10px] font-bold text-[#c0392b]">✓</span>
                            </div>
                        ))}
                    </div>
                    <div>
                        <p className="text-xs text-[#111111]/60 font-['Inter',system-ui,sans-serif]">
                            <span className="font-semibold text-[#111111]">1,284+</span> verified sellers this month
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Column - Real Stories / Social Proof */}
            <div className="space-y-8">
                {/* Testimonial highlight */}
                <div className="bg-white p-8 border-l-4 border-[#c0392b] shadow-sm">
                    <div className="flex gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-[#c0392b] text-[#c0392b]" />
                        ))}
                    </div>
                    <p className="text-[#111111]/75 text-base leading-relaxed mb-5 italic font-['Playfair_Display',Georgia,serif]">
                        "I was nervous about selling my late mother's jewellery. The team at BRM walked me through everything, 
                        gave me a fair price, and I had the money the same day. Genuinely caring people."
                    </p>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#fdf0ed] flex items-center justify-center">
                            <span className="text-[#c0392b] font-semibold text-sm font-['Inter',system-ui,sans-serif]">MP</span>
                        </div>
                        <div>
                            <p className="font-medium text-[#111111] text-sm font-['Inter',system-ui,sans-serif]">Margaret P.</p>
                            <p className="text-[#111111]/40 text-xs font-['Inter',system-ui,sans-serif]">Verified Seller · Trustpilot</p>
                        </div>
                    </div>
                </div>

                {/* Key stats - presented as simple facts, not flashy cards */}
                <div className="grid grid-cols-2 gap-6">
                    <div className="border-b border-[#e8e3dc] pb-4">
                        <p className="text-3xl font-light text-[#c0392b] mb-1 font-['Playfair_Display',Georgia,serif]">28</p>
                        <p className="text-xs text-[#111111]/50 uppercase tracking-wide font-['Inter',system-ui,sans-serif]">Years in business</p>
                        <p className="text-xs text-[#111111]/35 mt-1 font-['Inter',system-ui,sans-serif]">Est. 1996</p>
                    </div>
                    <div className="border-b border-[#e8e3dc] pb-4">
                        <p className="text-3xl font-light text-[#c0392b] mb-1 font-['Playfair_Display',Georgia,serif]">50k+</p>
                        <p className="text-xs text-[#111111]/50 uppercase tracking-wide font-['Inter',system-ui,sans-serif]">Customers served</p>
                        <p className="text-xs text-[#111111]/35 mt-1 font-['Inter',system-ui,sans-serif]">And counting</p>
                    </div>
                    <div className="border-b border-[#e8e3dc] pb-4">
                        <p className="text-3xl font-light text-[#c0392b] mb-1 font-['Playfair_Display',Georgia,serif]">£2B+</p>
                        <p className="text-xs text-[#111111]/50 uppercase tracking-wide font-['Inter',system-ui,sans-serif]">Metals traded</p>
                        <p className="text-xs text-[#111111]/35 mt-1 font-['Inter',system-ui,sans-serif]">100% transparent</p>
                    </div>
                    <div className="border-b border-[#e8e3dc] pb-4">
                        <p className="text-3xl font-light text-[#c0392b] mb-1 font-['Playfair_Display',Georgia,serif]">5★</p>
                        <p className="text-xs text-[#111111]/50 uppercase tracking-wide font-['Inter',system-ui,sans-serif]">Trustpilot rating</p>
                        <p className="text-xs text-[#111111]/35 mt-1 font-['Inter',system-ui,sans-serif]">Verified reviews</p>
                    </div>
                </div>

                {/* Trust badge row */}
                <div className="flex flex-wrap gap-4 pt-4">
                    <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-[#c0392b]" />
                        <span className="text-xs text-[#111111]/55 font-['Inter',system-ui,sans-serif]">FCA registered</span>
                    </div>
                    <div className="w-px h-4 bg-[#e8e3dc]" />
                    <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#c0392b]" />
                        <span className="text-xs text-[#111111]/55 font-['Inter',system-ui,sans-serif]">SSL secure</span>
                    </div>
                    <div className="w-px h-4 bg-[#e8e3dc]" />
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#c0392b]" />
                        <span className="text-xs text-[#111111]/55 font-['Inter',system-ui,sans-serif]">Same-day payments</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

                {/* ── SERVICES ── */}
                <section className="py-28 bg-[#f4f1ee]">
                    <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16">
                        <div className="flex items-end justify-between mb-16">
                            <div>
                                <div className="flex items-center gap-3 mb-5">
                                    <span className="h-px w-8 bg-[#c0392b]" />
                                    <span className="text-[#c0392b] text-xs font-semibold tracking-[0.3em] uppercase" style={sans}>What We Offer</span>
                                </div>
                                <h2 className="text-5xl lg:text-6xl font-light text-[#111111] leading-[1.1]" style={serif}>
                                    Our <em className="not-italic font-semibold">Services</em>
                                </h2>
                            </div>
                            <Link href="/services" className="hidden md:flex items-center gap-2 text-sm text-[#111111]/40 hover:text-[#c0392b] transition-colors tracking-wide group" style={sans}>
                                View all services
                                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </Link>
                        </div>

                        <div className="grid md:grid-cols-3 gap-0 border border-[#e0dbd5]">
                            {[
                                {
                                    image: scrapImage, number: '01',
                                    title: 'Buying Scrap\nGold / Silver',
                                    desc: 'Top prices for scrap gold and silver in any form — jewellery, dental, industrial. Instant valuation, same-day bank transfer.',
                                    features: ['Best prices guaranteed', 'Free valuation service', 'Same-day bank transfer'],
                                    href: '/sell', cta: 'Sell Scrap Now'
                                },
                                {
                                    image: barsImage, number: '02',
                                    title: 'Selling\nBars',
                                    desc: 'Premium prices for gold, silver, and platinum bars of all sizes and brands. Certification welcomed. Professional, fast service.',
                                    features: ['All bar sizes accepted', 'LBMA-approved refineries', 'Immediate settlement'],
                                    href: '/sell', cta: 'Sell Your Bars'
                                },
                                {
                                    image: exchangeImage, number: '03',
                                    title: 'Exchange\nServices',
                                    desc: 'Convert grains to bars or bars to grains. Optimise your holdings with professional exchange at competitive rates.',
                                    features: ['Grains to bars conversion', 'Bars to grains exchange', 'Competitive rates'],
                                    href: '/services', cta: 'Learn About Exchange'
                                }
                            ].map((service, index) => (
                                <div key={index} className="group flex flex-col border-r border-[#e0dbd5] last:border-r-0 bg-white hover:bg-[#111111] transition-colors duration-500 overflow-hidden">
                                    <div className="relative h-52 overflow-hidden">
                                        <Image src={service.image} alt={service.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700 grayscale group-hover:grayscale-0" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-transparent group-hover:from-[#111111]/80 transition-colors duration-500" />
                                        <span className="absolute bottom-4 left-6 text-6xl font-light text-[#111111]/8 group-hover:text-white/8 transition-colors duration-500 leading-none select-none" style={serif}>
                                            {service.number}
                                        </span>
                                    </div>
                                    <div className="p-8 flex flex-col flex-1">
                                        <h3 className="text-3xl font-light text-[#111111] group-hover:text-white leading-tight mb-4 transition-colors duration-500 whitespace-pre-line" style={serif}>
                                            {service.title}
                                        </h3>
                                        <p className="text-[#111111]/52 group-hover:text-white/42 text-sm leading-relaxed mb-6 transition-colors duration-500" style={sans}>
                                            {service.desc}
                                        </p>
                                        <ul className="space-y-2 mb-8">
                                            {service.features.map((f, i) => (
                                                <li key={i} className="flex items-center gap-2 text-xs text-[#111111]/42 group-hover:text-white/32 transition-colors duration-500" style={sans}>
                                                    <span className="w-1 h-1 rounded-full bg-[#c0392b] flex-shrink-0" />
                                                    {f}
                                                </li>
                                            ))}
                                        </ul>
                                        <Link href={service.href} className="mt-auto">
                                            <button className="w-full border border-[#c0392b] text-[#c0392b] text-xs font-semibold tracking-widest uppercase py-4 hover:bg-[#c0392b] hover:text-white transition-all duration-300" style={sans}>
                                                {service.cta}
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

{/* ── PRODUCT SHOWCASE ── */}
<section className="py-28 bg-white">
    <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16">
        <div className="flex items-end justify-between mb-16">
            <div>
                <div className="flex items-center gap-3 mb-5">
                    <span className="h-px w-8 bg-[#c0392b]" />
                    <span className="text-[#c0392b] text-xs font-semibold tracking-[0.3em] uppercase" style={sans}>Investment Metals</span>
                </div>
                <h2 className="text-5xl lg:text-6xl font-light text-[#111111] leading-[1.1]" style={serif}>
                    Explore Our <em className="not-italic font-semibold">Products</em>
                </h2>
            </div>
            <Link href="/products" className="hidden md:flex items-center gap-2 text-sm text-[#111111]/38 hover:text-[#c0392b] transition-colors tracking-wide group" style={sans}>
                All products
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
            {[
                { name: 'Gold Bars',    description: 'Investment-grade gold bars in various sizes', image: goldShowcase,     tag: 'Most Popular' },
                { name: 'Silver Coins', description: 'Certified silver coins from trusted mints',   image: silverShowcase,   tag: 'VAT Free' },
                { name: 'Platinum',     description: 'Premium platinum products for collectors',    image: platinumShowcase, tag: 'Premium' }
            ].map((product, index) => (
                <Link key={index} href="/products" className="group relative block overflow-hidden h-[440px] rounded-sm">
                    {/* Image with subtle overlay shift */}
                    <Image src={product.image} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
                    
                    {/* Gradient overlay - refined opacity */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-500" />
                    
                    {/* Subtle border accent on hover */}
                    <div className="absolute inset-0 border border-white/0 group-hover:border-white/15 transition-all duration-500 pointer-events-none" />
                    
                    {/* Tag - refined styling */}
                    <div className="absolute top-5 left-5 z-10">
                        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase bg-[#c0392b] text-white px-3 py-1.5 shadow-md group-hover:bg-[#a93226] transition-colors duration-300" style={sans}>
                            {product.tag}
                        </span>
                    </div>
                    
                    {/* Content - refined positioning and spacing */}
                    <div className="absolute bottom-0 left-0 right-0 p-8 z-10 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                        <p className="text-[#e05252] text-xs tracking-[0.2em] uppercase mb-2 opacity-80 group-hover:opacity-100 transition-opacity duration-300" style={sans}>
                            {product.description}
                        </p>
                        <h3 className="text-3xl font-light text-white mb-5 leading-tight tracking-tight group-hover:tracking-normal transition-all duration-300" style={serif}>
                            {product.name}
                        </h3>
                        <div className="flex items-center gap-2 text-white/48 group-hover:text-[#e05252] transition-all duration-300 group-hover:gap-3" style={sans}>
                            <span className="text-xs tracking-wide">Explore Collection</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    </div>
</section>

             {/* ── BUY JEWELLERY ── */}
<section className="py-28 bg-[#f4f1ee]">
    <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16">
        <div className="flex items-end justify-between mb-16">
            <div>
                <div className="flex items-center gap-3 mb-5">
                    <span className="h-px w-8 bg-[#c0392b]" />
                    <span className="text-[#c0392b] text-xs font-semibold tracking-[0.3em] uppercase" style={sans}>Jewellery Collection</span>
                </div>
                <h2 className="text-5xl lg:text-6xl font-light text-[#111111] leading-[1.1]" style={serif}>
                    Buy <em className="not-italic font-semibold">Jewellery</em>
                </h2>
            </div>
            <Link href="/products" className="hidden md:flex items-center gap-2 text-sm text-[#111111]/38 hover:text-[#c0392b] transition-colors tracking-wide group" style={sans}>
                All jewellery
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
            {[
                { image: goldJewels,     name: 'Gold Jewellery',     description: 'Exquisite gold jewellery including engagement rings, wedding bands, and custom designs. Premium craftsmanship with timeless appeal.',    tag: 'Best Seller', href: '/products' },
                { image: silverJewels,   name: 'Silver Jewellery',   description: 'Elegant silver pieces in contemporary and classic styles. Perfect for everyday wear and special occasions.',                              tag: 'Everyday',    href: '/products' },
                { image: platinumJewels, name: 'Platinum Jewellery', description: 'Luxurious platinum pieces with brilliant white finish. Ideal for heirloom-quality engagement and wedding rings.',                        tag: 'Heirloom',    href: '/products' }
            ].map((product, index) => (
                <Link key={index} href={product.href} className="group relative block overflow-hidden h-[440px] rounded-sm">
                    {/* Image with subtle overlay shift */}
                    <Image src={product.image} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
                    
                    {/* Gradient overlay - refined opacity */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-500" />
                    
                    {/* Subtle border accent on hover */}
                    <div className="absolute inset-0 border border-white/0 group-hover:border-white/15 transition-all duration-500 pointer-events-none" />
                    
                    {/* Tag - refined styling */}
                    <div className="absolute top-5 left-5 z-10">
                        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase bg-[#c0392b] text-white px-3 py-1.5 shadow-md group-hover:bg-[#a93226] transition-colors duration-300" style={sans}>
                            {product.tag}
                        </span>
                    </div>
                    
                    {/* Content - refined positioning and spacing */}
                    <div className="absolute bottom-0 left-0 right-0 p-8 z-10 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                        <p className="text-[#e05252] text-xs tracking-[0.2em] uppercase mb-2 opacity-80 group-hover:opacity-100 transition-opacity duration-300" style={sans}>
                            {product.description}
                        </p>
                        <h3 className="text-3xl font-light text-white mb-5 leading-tight tracking-tight group-hover:tracking-normal transition-all duration-300" style={serif}>
                            {product.name}
                        </h3>
                        <div className="flex items-center gap-2 text-white/48 group-hover:text-[#e05252] transition-all duration-300 group-hover:gap-3" style={sans}>
                            <span className="text-xs tracking-wide">Explore Collection</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    </div>
</section>

                {/* ── BUY GOLD COINS & BARS ── */}
                <section className="py-28 bg-white">
                    <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16">
                        <div className="mb-16">
                            <div className="flex items-center gap-3 mb-5">
                                <span className="h-px w-8 bg-[#c0392b]" />
                                <span className="text-[#c0392b] text-xs font-semibold tracking-[0.3em] uppercase" style={sans}>Bullion</span>
                            </div>
                            <h2 className="text-5xl lg:text-6xl font-light text-[#111111] leading-[1.1]" style={serif}>
                                Gold Coins <em className="not-italic font-semibold">& Bars</em>
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0 border border-[#e8e3dc]">
                            {[
                                { image: goldCoin1, category: 'Special Offers' },
                                { image: goldCoin6, category: 'Gold Coins' },
                                { image: goldCoin2, category: 'Gold Bars' },
                                { image: goldCoin4, category: 'Silver Coins' },
                                { image: goldCoin3, category: 'Silver Bars' },
                                { image: goldCoin5, category: 'Platinum' }
                            ].map((product, index) => (
                                <Link key={index} href="/products"
                                    className="group border-r border-b border-[#e8e3dc] last:border-r-0 flex flex-col items-center p-6 hover:bg-[#111111] transition-colors duration-300 overflow-hidden">
                                    <div className="relative w-full aspect-square flex items-center justify-center mb-5">
                                        <Image
                                            src={product.image}
                                            alt={product.category}
                                            width={140}
                                            height={140}
                                            className="w-auto h-auto max-h-28 max-w-full object-contain group-hover:scale-110 transition-transform duration-500"
                                        />
                                    </div>
                                    <span className="text-[10px] font-semibold tracking-widest uppercase text-[#111111]/52 group-hover:text-[#e05252] transition-colors duration-300 text-center leading-tight" style={sans}>
                                        {product.category}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── POPULAR PRODUCTS ── */}
                {(productsLoading || featuredProducts.length > 0) && (
                    <section className="py-28 bg-[#0d0d0d]">
                        <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16">
                            <div className="flex items-end justify-between mb-16">
                                <div>
                                    <div className="flex items-center gap-3 mb-5">
                                        <span className="h-px w-8 bg-[#c0392b]" />
                                        <span className="text-[#e05252] text-xs font-semibold tracking-[0.3em] uppercase" style={sans}>Featured</span>
                                    </div>
                                    <h2 className="text-5xl lg:text-6xl font-light text-white leading-[1.1]" style={serif}>
                                        Popular <em className="not-italic font-semibold text-[#e05252]">Bullion</em>
                                    </h2>
                                </div>
                                <Link href="/products" className="hidden md:flex items-center gap-2 text-sm text-white/22 hover:text-[#e05252] transition-colors tracking-wide group" style={sans}>
                                    View all
                                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                </Link>
                            </div>

                            {productsLoading ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {Array.from({ length: 8 }).map((_, i) => (
                                        <div key={i} className="bg-white/4 border border-white/5 p-6 animate-pulse">
                                            <div className="w-full h-44 bg-white/5 mb-5" />
                                            <div className="h-3 bg-white/5 rounded mb-2 w-3/4" />
                                            <div className="h-5 bg-white/5 rounded mb-5 w-1/2" />
                                            <div className="h-10 bg-[#c0392b]/18 rounded" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {featuredProducts.map((product) => (
                                        <Link
                                            key={product.id}
                                            href={`/products/${product.id}`}
                                            className="group bg-white/3 border border-white/7 hover:border-[#c0392b]/38 p-6 flex flex-col transition-all duration-300 hover:bg-white/5"
                                        >
                                            {product.isFeatured && (
                                                <span className="inline-block text-[10px] font-semibold tracking-widest uppercase text-[#e05252] mb-4 border border-[#c0392b]/28 px-2 py-1 w-fit" style={sans}>
                                                    Featured
                                                </span>
                                            )}
                                            <div className="w-full h-40 flex items-center justify-center mb-5 bg-white/3">
                                                {product.images?.[0] ? (
                                                    <img src={product.images[0]} alt={product.name} className="w-auto h-auto max-h-36 max-w-full object-contain group-hover:scale-105 transition-transform duration-500" />
                                                ) : (
                                                    <span className="text-4xl opacity-18">◈</span>
                                                )}
                                            </div>
                                            <h3 className="font-medium text-white/72 text-xs leading-snug mb-4 flex-1 group-hover:text-white transition-colors" style={sans}>
                                                {product.name}
                                            </h3>
                                            <div className="mb-5">
                                                <p className="text-[10px] text-white/18 mb-1 tracking-wide" style={sans}>from</p>
                                                <p className="text-2xl text-[#e05252] font-light" style={serif}>
                                                    {formatPrice(Number(product.displayPrice ?? product.price))}
                                                </p>
                                            </div>
                                            <button className="w-full border border-[#c0392b]/32 text-[#e05252] text-[10px] font-semibold tracking-widest uppercase py-3 hover:bg-[#c0392b] hover:text-white transition-all duration-300" style={sans}>
                                                View Details
                                            </button>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* ── TESTIMONIALS ── */}
                <section className="py-28 bg-white" id="reviews">
                    <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16">
                        <div className="mb-16">
                            <div className="flex items-center gap-3 mb-5">
                                <span className="h-px w-8 bg-[#c0392b]" />
                                <span className="text-[#c0392b] text-xs font-semibold tracking-[0.3em] uppercase" style={sans}>Testimonials</span>
                            </div>
                            <h2 className="text-5xl lg:text-6xl font-light text-[#111111] leading-[1.1]" style={serif}>
                                What Our <em className="not-italic font-semibold">Clients Say</em>
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-3 gap-0 border border-[#e8e3dc]">
                            {[
                                { name: 'Sarah Johnson',   role: 'Investment Advisor', content: "BRM Metal has transformed how I manage my clients' precious metals portfolios. The platform is intuitive and the pricing is always competitive.", rating: 5 },
                                { name: 'Michael Chen',    role: 'Private Investor',   content: "I've been trading with BRM Metal for over 5 years. Their customer service is exceptional and I always get the best prices.",                  rating: 5 },
                                { name: 'Emily Rodriguez', role: 'Portfolio Manager',  content: "The real-time pricing and secure transactions make BRM Metal my go-to platform for all precious metals trading.",                             rating: 5 }
                            ].map((testimonial, index) => (
                                <div key={index} className="border-r border-[#e8e3dc] last:border-r-0 p-10 group hover:bg-[#111111] transition-colors duration-500">
                                    <div className="flex gap-0.5 mb-8">
                                        {[...Array(testimonial.rating)].map((_, i) => (
                                            <Star key={i} className="w-3.5 h-3.5 text-[#c0392b] fill-current" />
                                        ))}
                                    </div>
                                    <p className="text-xl font-light text-[#111111] group-hover:text-white/78 leading-relaxed mb-10 italic transition-colors duration-500" style={serif}>
                                        "{testimonial.content}"
                                    </p>
                                    <div className="flex items-center gap-4 pt-6 border-t border-[#e8e3dc] group-hover:border-white/10 transition-colors duration-500">
                                        <div className="w-8 h-8 bg-[#c0392b] flex items-center justify-center flex-shrink-0">
                                            <span className="text-white text-xs font-bold" style={sans}>{testimonial.name.charAt(0)}</span>
                                        </div>
                                        <div>
                                            <div className="font-semibold text-[#111111] group-hover:text-white text-sm transition-colors duration-500" style={sans}>{testimonial.name}</div>
                                            <div className="text-xs text-[#111111]/38 group-hover:text-white/28 transition-colors duration-500" style={sans}>{testimonial.role}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── FOOTER CTA ── */}
                <section className="py-28 bg-[#0d0d0d] relative overflow-hidden">
                    <div className="absolute inset-0 opacity-12" style={{
                        backgroundImage: 'radial-gradient(circle at 20% 50%, #c0392b 0%, transparent 52%), radial-gradient(circle at 80% 50%, #7b0d0d 0%, transparent 52%)'
                    }} />
                    <div className="max-w-4xl mx-auto px-8 text-center relative">
                        <div className="flex items-center justify-center gap-3 mb-8">
                            <span className="h-px w-12 bg-[#c0392b]/38" />
                            <span className="text-[#e05252] text-xs font-semibold tracking-[0.3em] uppercase" style={sans}>Get Started</span>
                            <span className="h-px w-12 bg-[#c0392b]/38" />
                        </div>
                        <h2 className="text-5xl lg:text-7xl font-light text-white leading-[1.05] mb-6" style={serif}>
                            Ready to Invest<br />
                            <em className="not-italic font-semibold text-[#e05252]">in Gold?</em>
                        </h2>
                        <p className="text-white/32 text-base leading-relaxed mb-12 max-w-xl mx-auto" style={sans}>
                            Join thousands of smart investors who trust BRM Metal for their precious metals needs. Get started with a free valuation today.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/sell/sell-gold-calculator">
                                <button className="group flex items-center gap-3 bg-[#c0392b] hover:bg-[#a93226] text-white font-semibold text-sm tracking-wide px-10 py-5 transition-all duration-300 hover:gap-4" style={sans}>
                                    Get Free Valuation
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                </button>
                            </Link>
                            <Link href="/products">
                                <button className="flex items-center gap-3 border border-white/18 hover:border-white/42 text-white/55 hover:text-white font-semibold text-sm tracking-wide px-10 py-5 transition-all duration-300" style={sans}>
                                    Browse Products
                                </button>
                            </Link>
                        </div>
                    </div>
                </section>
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
//     PoundSterling,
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
// import bannerImage2 from '@/assets/images/cover2.webp';
// import { apiClient } from '@/lib/api';
// import { formatPrice } from '@/lib/currency';
// import goldShowcase from '@/assets/productsshowcase/gold.avif';
// import silverShowcase from '@/assets/productsshowcase/silver.avif';
// import platinumShowcase from '@/assets/productsshowcase/platinum.jpg';
// import goldJewels from '@/assets/productsshowcase/goldjewels.png';
// import silverJewels from '@/assets/productsshowcase/silverjewels.png';
// import platinumJewels from '@/assets/productsshowcase/platinumjewels.png';
// // Import scrap, bars, and exchange images
// import scrapImage from '@/assets/productsshowcase/scrap_hero.jpg';
// import barsImage from '@/assets/productsshowcase/grains.webp';
// import exchangeImage from '@/assets/productsshowcase/goldbartop.webp';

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

// // Horizontal Scrolling Content Component
// const HorizontalScrollContent = ({ type }: { type: 'sell' | 'buy' }) => {
//     const scrollContainerRef = useRef<HTMLDivElement>(null);
//     const scrollContentRef = useRef<HTMLDivElement>(null);
    
//     // Different content for sell and buy sections
//     const sellContent = [
//         {
//             title: "Get Top Prices for Your Gold",
//             description: "We offer unbeatable prices for gold coins, bars, and scrap. Instant valuation and same-day payments.",
//             icon: <PoundSterling className="w-6 h-6" />
//         },
//         //{
//         //    title: "Free Gold Pack Included",
//         //    description: "Receive a secure gold pack with everything you need to safely send us your gold items.",
//         //    icon: <Award className="w-6 h-6" />
//         //},
//        // {
//        //     title: "7-Day Price Guarantee",
//        //     description: "Lock in your price for 7 days while you prepare and send your gold to us.",
//        //     icon: <Shield className="w-6 h-6" />
//        // },
//         {
//             title: "Bank Transfer Same Day",
//             description: "Receive payment directly to your bank account on the same day we verify your gold.",
//             icon: <TrendingUp className="w-6 h-6" />
//         },
//         {
//             title: "No Hidden Fees",
//             description: "Transparent pricing with no hidden charges or commission fees.",
//             icon: <CheckCircle className="w-6 h-6" />
//         }
//     ];

//     const buyContent = [
//         {
//             title: "Premium Gold Coins & Bars",
//             description: "Browse our extensive collection of investment-grade gold coins and bars from trusted mints.",
//             icon: <Coins className="w-6 h-6" />
//         },
//         {
//             title: "Real-Time Market Prices",
//             description: "Live gold prices updated every second. Buy with confidence knowing you get fair market rates.",
//             icon: <BarChart3 className="w-6 h-6" />
//         },
//         {
//             title: "Secure Insured Delivery",
//             description: "Discreet and fully insured delivery to your doorstep. Track your order every step of the way.",
//             icon: <Lock className="w-6 h-6" />
//         },
//         {
//             title: "VAT & CGT Free Options",
//             description: "Benefit from VAT-free and Capital Gains Tax-free gold investment options.",
//             icon: <Shield className="w-6 h-6" />
//         },
//         {
//             title: "Certified Authenticity",
//             description: "All products come with certification guaranteeing purity and authenticity.",
//             icon: <Star className="w-6 h-6" />
//         }
//     ];

//     const content = type === 'sell' ? sellContent : buyContent;

//     useEffect(() => {
//         const scrollContainer = scrollContainerRef.current;
//         const scrollContent = scrollContentRef.current;
        
//         if (!scrollContainer || !scrollContent) return;

//         let animationFrameId: number;
//         let speed = 0.5; // Adjust speed here (pixels per frame)
//         let position = 0;
//         const totalWidth = scrollContent.scrollWidth - scrollContainer.clientWidth;

//         const animate = () => {
//             position += speed;
            
//             if (position >= totalWidth) {
//                 position = 0;
//             }
            
//             scrollContainer.scrollLeft = position;
//             animationFrameId = requestAnimationFrame(animate);
//         };

//         // Start animation
//         animationFrameId = requestAnimationFrame(animate);

//         // Pause on hover
//         const handleMouseEnter = () => {
//             cancelAnimationFrame(animationFrameId);
//         };

//         const handleMouseLeave = () => {
//             animationFrameId = requestAnimationFrame(animate);
//         };

//         scrollContainer.addEventListener('mouseenter', handleMouseEnter);
//         scrollContainer.addEventListener('mouseleave', handleMouseLeave);

//         return () => {
//             cancelAnimationFrame(animationFrameId);
//             scrollContainer.removeEventListener('mouseenter', handleMouseEnter);
//             scrollContainer.removeEventListener('mouseleave', handleMouseLeave);
//         };
//     }, []);

//     return (
//         <div 
//             ref={scrollContainerRef}
//             className="overflow-x-hidden scrollbar-hide cursor-grab active:cursor-grabbing"
//             style={{ 
//                 scrollBehavior: 'smooth',
//                 WebkitOverflowScrolling: 'touch'
//             }}
//         >
//             <div 
//                 ref={scrollContentRef}
//                 className="flex space-x-6 py-4 min-w-max"
//             >
//                 {content.map((item, index) => (
//                     <div
//                         key={index}
//                         className="flex-shrink-0 w-72 bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group"
//                     >
//                         <div className="flex items-start space-x-4">
//                             <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
//                                 <div className="text-white">
//                                     {item.icon}
//                                 </div>
//                             </div>
//                             <div>
//                                 <h3 className="font-bold text-white text-lg mb-2">
//                                     {item.title}
//                                 </h3>
//                                 <p className="text-emerald-100/90 text-sm">
//                                     {item.description}
//                                 </p>
//                             </div>
//                         </div>
//                     </div>
//                 ))}
//                 {/* Duplicate content for seamless looping */}
//                 {content.map((item, index) => (
//                     <div
//                         key={`dup-${index}`}
//                         className="flex-shrink-0 w-72 bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group"
//                     >
//                         <div className="flex items-start space-x-4">
//                             <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
//                                 <div className="text-white">
//                                     {item.icon}
//                                 </div>
//                             </div>
//                             <div>
//                                 <h3 className="font-bold text-white text-lg mb-2">
//                                     {item.title}
//                                 </h3>
//                                 <p className="text-emerald-100/90 text-sm">
//                                     {item.description}
//                                 </p>
//                             </div>
//                         </div>
//                     </div>
//                 ))}
//             </div>
//         </div>
//     );
// };

// // Hero Carousel Component
// const HeroCarousel = () => {
//     const [currentSlide, setCurrentSlide] = useState(0);
//     const [isTransitioning, setIsTransitioning] = useState(false);
//     const carouselRef = useRef<HTMLDivElement>(null);
//     const slidesRef = useRef<HTMLDivElement>(null);
//     const autoSlideRef = useRef<NodeJS.Timeout>();
//     const interactionTimeoutRef = useRef<NodeJS.Timeout>();

// const slides = [
//     {
//         type: 'sell' as const,
//         title: "Sell Your Gold with Confidence",
//         subtitle: "We offer competitive valuations for gold coins, bars, and jewellery. Transparent pricing with immediate settlement.",
//         ctaText: "Sell Gold Now",
//         ctaLink: "/sell/sell-gold-calculator",
//         trustItems: ["Complimentary Valuation", "Instant Settlement", "7-Day Price Lock"],
//         bgImage: bannerImage,
//         overlayColor: "bg-black/70"
//     },
//     {
//         type: 'buy' as const,
//         title: "Investment-Grade Precious Metals",
//         subtitle: "Acquire certified gold coins, bars, and jewellery with guaranteed authenticity and fully insured delivery.",
//         ctaText: "Browse Collection",
//         ctaLink: "/products",
//         trustItems: ["Certified Authenticity", "Insured Delivery", "Live Market Pricing"],
//         bgImage: bannerImage2,
//         overlayColor: "bg-black/70"
//     },
//     {
//         type: 'scrap' as const,
//         title: "Refining & Scrap Metal Services",
//         subtitle: "Professional refining services for gold, industrial scrap, and precious metal residues. Market-leading recovery rates.",
//         ctaText: "Refining Services",
//         ctaLink: "/services/refining",
//         trustItems: ["Professional Assessment", "Competitive Recovery Rates", "Full Transparency"],
//         bgImage: scrapImage,
//         overlayColor: "bg-black/70"
//     },
//     {
//         type: 'bars' as const,
//         title: "LBMA-Approved Bullion Bars",
//         subtitle: "Acquire investment-grade gold and silver bars from LBMA-approved refiners. Competitive premiums and secure storage options.",
//         ctaText: "View Bullion",
//         ctaLink: "/services/selling-bars",
//         trustItems: ["LBMA Approved", "Secure Storage Available", "Competitive Pricing"],
//         bgImage: barsImage,
//         overlayColor: "bg-black/70"
//     },
//     {
//         type: 'exchange' as const,
//         title: "Precious Metals Exchange Services",
//         subtitle: "Optimize your holdings with our professional exchange services. Convert between grain weights and bars at competitive rates.",
//         ctaText: "Exchange Services",
//         ctaLink: "/services/exchange",
//         trustItems: ["Flexible Conversion Options", "Competitive Rates", "Professional Execution"],
//         bgImage: exchangeImage,
//         overlayColor: "bg-black/70"
//     }
// ];

//     const goToSlide = (index: number) => {
//         if (isTransitioning) return;
        
//         setIsTransitioning(true);
//         setCurrentSlide(index);
        
//         setTimeout(() => {
//             setIsTransitioning(false);
//         }, 500); // Match transition duration
//     };

//     const nextSlide = () => {
//         const next = (currentSlide + 1) % slides.length;
//         goToSlide(next);
//     };

//     const prevSlide = () => {
//         const prev = (currentSlide - 1 + slides.length) % slides.length;
//         goToSlide(prev);
//     };

//     const startAutoSlide = () => {
//         // Clear any existing interval first
//         if (autoSlideRef.current) {
//             clearInterval(autoSlideRef.current);
//         }
        
//         autoSlideRef.current = setInterval(() => {
//             setCurrentSlide((prev) => (prev + 1) % slides.length);
//         }, 5000); // Change slide every 5 seconds
//     };

//     const stopAutoSlide = () => {
//         if (autoSlideRef.current) {
//             clearInterval(autoSlideRef.current);
//             autoSlideRef.current = undefined;
//         }
//     };

//     // Handle user interaction - pause auto-slide temporarily
//     const handleUserInteraction = () => {
//         // Stop auto-slide
//         stopAutoSlide();
        
//         // Clear any existing interaction timeout
//         if (interactionTimeoutRef.current) {
//             clearTimeout(interactionTimeoutRef.current);
//         }
        
//         // Restart after 8 seconds of inactivity
//         interactionTimeoutRef.current = setTimeout(() => {
//             if (!autoSlideRef.current) {
//                 startAutoSlide();
//             }
//         }, 8000);
//     };

//     useEffect(() => {
//         startAutoSlide();
        
//         // Add event listeners for user interaction
//         const carousel = carouselRef.current;
//         if (carousel) {
//             carousel.addEventListener('mousedown', handleUserInteraction);
//             carousel.addEventListener('touchstart', handleUserInteraction);
//             carousel.addEventListener('mouseenter', stopAutoSlide);
//             carousel.addEventListener('mouseleave', startAutoSlide);
//         }
        
//         return () => {
//             stopAutoSlide();
//             if (interactionTimeoutRef.current) {
//                 clearTimeout(interactionTimeoutRef.current);
//             }
//             if (carousel) {
//                 carousel.removeEventListener('mousedown', handleUserInteraction);
//                 carousel.removeEventListener('touchstart', handleUserInteraction);
//                 carousel.removeEventListener('mouseenter', stopAutoSlide);
//                 carousel.removeEventListener('mouseleave', startAutoSlide);
//             }
//         };
//     }, []); // Empty dependency array - runs once on mount

//     return (
//         <section className="relative overflow-hidden h-[80vh] flex">
//             {/* Slides Container - This creates the horizontal layout */}
//             <div 
//                 ref={carouselRef}
//                 className="relative w-full h-full"
//             >
//                 {/* Slides Wrapper */}
//                 <div 
//                     ref={slidesRef}
//                     className="flex w-full h-full transition-transform duration-500 ease-in-out"
//                     style={{ 
//                         transform: `translateX(-${currentSlide * 100}%)`,
//                         willChange: 'transform'
//                     }}
//                 >
//                     {slides.map((slide, index) => (
//                         <div
//                             key={index}
//                             className="relative w-full h-full flex-shrink-0"
//                         >
//                             {/* Background Image */}
//                             <Image
//                                 src={slide.bgImage}
//                                 alt={slide.title}
//                                 fill
//                                 className="absolute inset-0 w-full h-full object-cover"
//                                 priority={index === 0}
//                             />

//                             {/* Overlay */}
//                             <div className={`absolute inset-0 ${slide.overlayColor}`}></div>

//                             {/* Content */}
//                             <div className="relative h-full flex items-center justify-center">
//                                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center">
//                                     <div className="space-y-8 animate-fade-in">
//                                         <div className="space-y-6">
//                                             <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold leading-tight">
//                                                 <span className="text-white block drop-shadow-lg">
//                                                     {slide.title}
//                                                 </span>
//                                             </h1>

//                                             {/* Subheading */}
//                                             <p className="text-base md:text-lg lg:text-xl text-emerald-100 max-w-2xl mx-auto leading-relaxed font-light">
//                                                 {slide.subtitle}
//                                             </p>
//                                         </div>

//                                         {/* CTA Button */}
//                                         <div className="flex flex-col sm:flex-row gap-4 justify-center">
//                                             <Button
//                                                 size="xl"
//                                                 style={{
//                                                     backgroundColor: '#d4af37',
//                                                     color: '#1a472a'
//                                                 }}
//                                                 className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300"
//                                                 asChild
//                                             >
//                                                 <Link href={slide.ctaLink}>
//                                                     {slide.ctaText}
//                                                     <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
//                                                 </Link>
//                                             </Button>
//                                         </div>

//                                         {/* Trust Indicators */}
//                                         <div className="flex flex-wrap items-center gap-6 pt-4 justify-center">
//                                             {slide.trustItems.map((item, idx) => (
//                                                 <div key={idx} className="flex items-center space-x-2">
//                                                     <CheckCircle className="w-5 h-5 text-amber-300" />
//                                                     <span className="text-sm text-emerald-100/80">{item}</span>
//                                                 </div>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </div>

//             {/* Navigation Dots */}
//             <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
//                 {slides.map((_, index) => (
//                     <button
//                         key={index}
//                         onClick={() => {
//                             goToSlide(index);
//                             handleUserInteraction();
//                         }}
//                         className={`w-3 h-3 rounded-full transition-all duration-300 ${
//                             currentSlide === index 
//                                 ? 'bg-amber-400 w-8' 
//                                 : 'bg-white/50 hover:bg-white/80'
//                         }`}
//                         aria-label={`Go to slide ${index + 1}`}
//                     />
//                 ))}
//             </div>
//         </section>
//     );
// };

// export default function HomePage() {
//     const [isVisible, setIsVisible] = useState(false);
//     const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
//     const [productsLoading, setProductsLoading] = useState(true);

//     useEffect(() => {
//         setIsVisible(true);
//     }, []);

//     useEffect(() => {
//         const fetchFeatured = async () => {
//             try {
//                 const response = await apiClient.get('/products?limit=500');
//                 const data = response.data ?? response;
//                 const all: any[] = data.products || data.data?.products || [];
//                 // Show featured first, fill up to 8 from the rest
//                 const featured = all.filter((p: any) => p.isFeatured);
//                 const others = all.filter((p: any) => !p.isFeatured);
//                 const top = [...featured, ...others].slice(0, 8);
//                 setFeaturedProducts(top);
//             } catch {
//                 // silently fail — section simply stays empty
//             } finally {
//                 setProductsLoading(false);
//             }
//         };
//         fetchFeatured();
//     }, []);

//     return (
//         <MainLayout>
//             <>
//                 {/* Hero Carousel Section */}
//                 <HeroCarousel />

//                 {/* Add CSS for hiding scrollbar */}
//                 <style jsx>{`
//                     .scrollbar-hide {
//                         -ms-overflow-style: none;
//                         scrollbar-width: none;
//                     }
//                     .scrollbar-hide::-webkit-scrollbar {
//                         display: none;
//                     }
//                 `}</style>

//                 {/* Gold Pack & Guaranteed Prices Section */}
//                 <section className="py-6 bg-gradient-to-b from-white to-white relative overflow-hidden">
//                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                             {/* Free Gold Pack Card - Commented out */}
//                             {/* <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 hover:border-amber-300 hover:shadow-xl transition-all duration-300">
//                                 <div className="flex flex-col items-start justify-between p-8 gap-6 h-full">
//                                     <div className="space-y-4 flex-1">
//                                         <div className="inline-flex items-center space-x-2 bg-amber-50 px-4 py-2 rounded-full">
//                                             <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
//                                             <span className="text-sm font-semibold text-amber-900">FREE OFFER</span>
//                                         </div>
//                                         <div>
//                                             <h3 className="text-2xl font-bold text-emerald-900 mb-2">FREE Gold Pack</h3>
//                                             <p className="text-base text-emerald-700">
//                                                 We'll send you a gold pack with everything you need to safely and securely sell your gold!
//                                             </p>
//                                         </div>
//                                     </div>

//                                     <Button
//                                         size="lg"
//                                         style={{
//                                             backgroundColor: '#d4af37',
//                                             color: '#1a472a'
//                                         }}
//                                         className="group shadow-lg hover:bg-amber-500 transform hover:scale-105 transition-all duration-300 w-full"
//                                         asChild
//                                     >
//                                         <Link href="/sell">
//                                             Order Your Free Gold Pack
//                                             <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
//                                         </Link>
//                                     </Button>
//                                 </div>
//                             </div> */}

//                             {/* Guaranteed Prices Card - Commented out */}
//                             {/* <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 hover:border-emerald-300 hover:shadow-xl transition-all duration-300">
//                                 <div className="p-8 space-y-4 h-full flex flex-col">
//                                     <div>
//                                         <div className="inline-flex items-center space-x-2 bg-emerald-50 px-4 py-2 rounded-full mb-3">
//                                             <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
//                                             <span className="text-sm font-semibold text-emerald-900">PRICES GUARANTEED FOR 7 DAYS</span>
//                                         </div>
//                                         <h3 className="text-2xl font-bold text-emerald-900">Guaranteed Prices</h3>
//                                     </div>

//                                     <div className="flex flex-wrap gap-2 flex-1">
//                                         {[
//                                             { carat: '9ct', price: '£31.86/G' },
//                                             { carat: '14ct', price: '£49.70/G' },
//                                             { carat: '18ct', price: '£63.72/G' },
//                                             { carat: '20ct', price: '£77.25/G' },
//                                             { carat: '21ct', price: '£80.64/G' },
//                                             { carat: '22ct', price: '£77.82/G' },
//                                             { carat: '24ct', price: '£84.96/G' }
//                                         ].map((item, index) => (
//                                             <div key={index} className="bg-gradient-to-br from-emerald-50 to-emerald-50/50 rounded-lg p-3 border border-emerald-200 hover:border-emerald-400 transition-all duration-300">
//                                                 <div className="text-xs font-semibold text-emerald-900">{item.carat}</div>
//                                                 <div className="text-sm font-bold text-amber-600">{item.price}</div>
//                                             </div>
//                                         ))}

//                                         {[
//                                             { name: 'Sovereign', price: '£717.13' },
//                                             { name: 'Krugerrand', price: '£3017.72' },
//                                             { name: 'Britannia', price: '£3051.13' }
//                                         ].map((coin, index) => (
//                                             <div key={index} className="bg-gradient-to-r from-amber-50 to-amber-50/50 rounded-lg p-3 border border-amber-200 hover:border-amber-400 transition-all duration-300">
//                                                 <div className="text-xs font-semibold text-emerald-900">{coin.name}</div>
//                                                 <div className="text-sm font-bold text-amber-600">{coin.price}</div>
//                                             </div>
//                                         ))}
//                                     </div>

//                                     <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
//                                         <p className="text-xs text-emerald-800">
//                                             We show the real price we pay for your gold — no hidden fees, no misleading headlines, no volume pricing!
//                                         </p>
//                                     </div>
//                                 </div>
//                             </div> */}
//                         </div>
//                     </div>
//                 </section>

//                 {/* Trust Features Section - Full Width */}
//                 <section className="py-16 bg-gradient-to-b from-white via-white to-white relative overflow-hidden">
//                     {/* Decorative background elements */}
//                     <div className="absolute inset-0 overflow-hidden pointer-events-none">
//                         <div className="absolute top-0 left-0 w-96 h-96 bg-white/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
//                         {/* <div className="absolute top-0 left-0 w-96 h-96 bg-white/30 rounded-full mix-blend-multiply filter blur-3xl"></div> */}
//                         <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-100/30 rounded-full mix-blend-multiply filter blur-3xl"></div>
//                     </div>

//                     <div className="w-full px-4 sm:px-6 lg:px-8 relative z-10">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="text-center mb-12">
//                                <h2 className="text-3xl lg:text-3xl font-bold text-gray-900 mb-4">
//     Why Trust BRM Metal
// </h2>
//                                 <p className="text-xl lg:text-2xl text-gray-900 max-w-3xl mx-auto">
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
//                                         <h3 className="font-bold text-gray-900 mb-3 text-xl lg:text-2xl group-hover:text-amber-600 transition-colors">FIVE STAR REVIEWS</h3>
//                                         <p className="text-lg text-gray-700 mb-4 leading-relaxed">On Trustpilot and Freeindex</p>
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
//                                             <PoundSterling className="w-6 h-6 text-white" />
//                                         </div>
//                                         <h3 className="font-bold text-gray-900 mb-3 text-xl lg:text-2xl group-hover:text-emerald-700 transition-colors">SAME-DAY PAYMENT</h3>
//                                         <p className="text-lg text-gray-700 mb-4 leading-relaxed">Gold sales paid same-day</p>
//                                         <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
//                                             <span>Sell gold online</span>
//                                             <ArrowRight className="ml-3 w-5 h-5" />
//                                         </div>
//                                     </div>
//                                 </Link>

//                                 {/* Secure Trading */}
//                                 <Link
//                                     href="/sell"
//                                     className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-1 overflow-hidden"
//                                 >
//                                     <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//                                     <div className="relative z-10">
//                                         <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
//                                             <Lock className="w-6 h-6 text-white" />
//                                         </div>

//                                         <h3 className="font-bold text-gray-900 mb-3 text-xl lg:text-2xl group-hover:text-emerald-700 transition-colors">
//                                             SECURE TRADING
//                                         </h3>

//                                         <p className="text-lg text-gray-700 mb-4 leading-relaxed">
//                                             Trade with confidence using bank-level security, encryption, and strict data protection at every step.
//                                         </p>

//                                         <div className="inline-flex items-center text-amber-600 font-medium text-lg group-hover:translate-x-2 transition-transform">
//                                             <span>Learn more</span>
//                                             <ArrowRight className="ml-3 w-5 h-5" />
//                                         </div>
//                                     </div>
//                                 </Link>
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Stats Section - Commented out */}
//                 {/* <section className="py-16 bg-gradient-to-b from-emerald-50 to-white border-y border-emerald-100">
//                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
//                             {[
//                                 { number: 28, suffix: '+', label: 'Years of Experience', icon: Clock, isDecimal: false },
//                                 { number: 50, suffix: 'K+', label: 'Satisfied Customers', icon: Users, isDecimal: false },
//                                 { number: 2, suffix: 'B+', label: 'Precious Metals Traded', icon: PoundSterling, isDecimal: false },
//                                 { number: 99.9, suffix: '%', label: 'Customer Satisfaction', icon: Star, isDecimal: true }
//                             ].map((stat, index) => (
//                                 <div
//                                     key={index}
//                                     className="text-center group hover:scale-105 transition-transform duration-300"
//                                 >
//                                     <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl mb-4 group-hover:shadow-lg group-hover:shadow-emerald-500/50 transition-all">
//                                         <stat.icon className="w-8 h-8 text-white" />
//                                     </div>
//                                     <div className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-2">
//                                         {stat.isDecimal ? (
//                                             <AnimatedCounter end={stat.number} suffix={stat.suffix} duration={2000} />
//                                         ) : (
//                                             <AnimatedCounter end={stat.number} suffix={stat.suffix} duration={2000} />
//                                         )}
//                                     </div>
//                                     <div className="text-emerald-700 font-medium">{stat.label}</div>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 </section> */}

//                 {/* Features Section - Commented out */}
//                 {/* <section className="py-24 bg-gradient-to-b from-emerald-50 to-white">
//                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="text-center mb-16">
//                             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-6">
//                                 Why Choose BRM Metal?
//                             </h2>
//                             <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
//                                 Your trusted partner for precious metals trading and investment
//                             </p>
//                         </div>

//                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
//                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
//                                     <Shield className="w-8 h-8 text-amber-200" />
//                                 </div>
//                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Secure Trading</h3>
//                                 <p className="text-emerald-800 leading-relaxed">
//                                     Bank-level security and encryption to protect your investments and personal information.
//                                 </p>
//                             </div>

//                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
//                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
//                                     <Zap className="w-8 h-8 text-amber-200" />
//                                 </div>
//                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Live Pricing</h3>
//                                 <p className="text-emerald-800 leading-relaxed">
//                                     Real-time market prices updated every second. Make informed decisions with accurate data.
//                                 </p>
//                             </div>

//                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
//                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
//                                     <Award className="w-8 h-8 text-amber-200" />
//                                 </div>
//                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Certified Quality</h3>
//                                 <p className="text-emerald-800 leading-relaxed">
//                                     All products are certified and authenticated. We guarantee the purity and authenticity of every item.
//                                 </p>
//                             </div>

//                             <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300 hover:-translate-y-2">
//                                 <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
//                                     <Users className="w-8 h-8 text-amber-200" />
//                                 </div>
//                                 <h3 className="text-xl font-bold text-emerald-900 mb-3 group-hover:text-emerald-950 transition-colors">Expert Support</h3>
//                                 <p className="text-emerald-800 leading-relaxed">
//                                     Our team of precious metals experts is available 24/7 to assist you with any questions.
//                                 </p>
//                             </div>
//                         </div>
//                     </div>
//                 </section> */}

//                 {/* Services Section - New section for scrap, bars, and exchange */}
//                 <section className="py-16 bg-gradient-to-b from-emerald-50/30 to-white">
//                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="text-center mb-12">
//                             <h2 className="text-4xl lg:text-4xl font-bold text-gray-900 mb-4">
//                                 Our Services
//                             </h2>
//                             <p className="text-xl lg:text-2xl text-gray-800 max-w-3xl mx-auto">
//                                 Comprehensive precious metals solutions tailored to your needs
//                             </p>
//                         </div>

//                         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                             {/* Buying Scrap Gold/Silver */}
//                             <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-2">
//                                 <div className="relative h-64 overflow-hidden">
//                                     <Image
//                                         src={scrapImage}
//                                         alt="Buying Scrap Gold & Silver"
//                                         fill
//                                         className="object-cover group-hover:scale-110 transition-transform duration-500"
//                                     />
//                                     <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
//                                     <div className="absolute bottom-4 left-4 right-4">
//                                         <h3 className="text-2xl font-bold text-white mb-2">Buying Scrap Gold/Silver</h3>
//                                     </div>
//                                 </div>
//                                 <div className="p-6">
//                                     <p className="text-gray-800 mb-6 leading-relaxed">
//                                         Get top prices for your scrap gold and silver. We accept all forms including jewelry, dental gold, industrial scrap, and more. Instant valuation and same-day payments.
//                                     </p>
//                                     <div className="space-y-3 mb-6">
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             Best prices guaranteed
//                                         </div>
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             Free valuation service
//                                         </div>
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             Same-day bank transfer
//                                         </div>
//                                     </div>
//                                     <Link href="/sell">
//                                         <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-gray-900 font-bold py-3 px-4 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg transform group-hover:scale-105">
//                                             Sell Your Scrap Now
//                                         </button>
//                                     </Link>
//                                 </div>
//                             </div>

//                             {/* Selling Bars */}
//                             <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-2">
//                                 <div className="relative h-64 overflow-hidden">
//                                     <Image
//                                         src={barsImage}
//                                         alt="Selling Bars"
//                                         fill
//                                         className="object-cover group-hover:scale-110 transition-transform duration-500"
//                                     />
//                                     <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
//                                     <div className="absolute bottom-4 left-4 right-4">
//                                         <h3 className="text-2xl font-bold text-white mb-2">Selling Bars</h3>
//                                     </div>
//                                 </div>
//                                 <div className="p-6">
//                                     <p className="text-gray-800 mb-6 leading-relaxed">
//                                         Premium prices for your gold, silver, and platinum bars. We buy all sizes and brands with certification. Competitive rates and professional service guaranteed.
//                                     </p>
//                                     <div className="space-y-3 mb-6">
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             All bar sizes accepted
//                                         </div>
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             LBMA-approved refineries
//                                         </div>
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             Immediate settlement
//                                         </div>
//                                     </div>
//                                     <Link href="/sell">
//                                         <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-gray-900 font-bold py-3 px-4 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg transform group-hover:scale-105">
//                                             Sell Your Bars
//                                         </button>
//                                     </Link>
//                                 </div>
//                             </div>

//                             {/* Exchange Services */}
//                             <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-2">
//                                 <div className="relative h-64 overflow-hidden">
//                                     <Image
//                                         src={exchangeImage}
//                                         alt="Exchange Services"
//                                         fill
//                                         className="object-cover group-hover:scale-110 transition-transform duration-500"
//                                     />
//                                     <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
//                                     <div className="absolute bottom-4 left-4 right-4">
//                                         <h3 className="text-2xl font-bold text-white mb-2">Exchange Services</h3>
//                                     </div>
//                                 </div>
//                                 <div className="p-6">
//                                     <p className="text-gray-800 mb-6 leading-relaxed">
//                                         Flexible exchange options: Convert grains to bars or bars to grains. Optimize your holdings with our professional exchange services at competitive rates.
//                                     </p>
//                                     <div className="space-y-3 mb-6">
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             Grains to bars conversion
//                                         </div>
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             Bars to grains exchange
//                                         </div>
//                                         <div className="flex items-center text-sm text-gray-700">
//                                             <CheckCircle className="w-4 h-4 text-gray-600 mr-2 flex-shrink-0" />
//                                             Competitive conversion rates
//                                         </div>
//                                     </div>
//                                     <Link href="/services">
//                                         <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-3 px-4 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg transform group-hover:scale-105">
//                                             Learn About Exchange
//                                         </button>
//                                     </Link>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* Product Showcase - Full Width */}
//                 <section className="py-16 bg-white">
//                     <div className="w-full px-4 sm:px-6 lg:px-8">
//                         <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//                             <div className="text-center mb-12">
//                                 <h2 className="text-4xl lg:text-4xl font-bold text-gray-900 mb-4">
//                                     Explore Our Products
//                                 </h2>
//                                 <p className="text-xl lg:text-2xl text-gray-800 max-w-3xl mx-auto">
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
//                                 <h2 className="text-4xl lg:text-4xl font-bold text-gray-900 mb-4">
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
//                                             <p className="text-lg text-gray-700 leading-relaxed mb-6">
//                                                 {product.description}
//                                             </p>
//                                         </div>
                                        
//                                         {/* Category Button with Link */}
//                                         <div className="mt-auto flex flex-col gap-4">
//                                             <Link
//                                                 href="/products"
//                                                 className="w-full"
//                                             >
//                                                 <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-gray-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-lg h-16 flex items-center justify-center">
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

//                 {/* Buy Gold Coins and Bars Section */}
//                 <section className="py-8 bg-white">
//                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="mb-8">
//                             <h2 className="text-3xl lg:text-3xl font-bold text-gray-900 mb-2">
//                                 Buy Gold Coins and Bars
//                             </h2>
//                         </div>

//                         {/* Products Image Grid */}
//                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
//                             {[
//                                 { image: goldCoin1, category: 'Special Offers' },
//                                 { image: goldCoin6, category: 'Gold Coins' },
//                                 { image: goldCoin2, category: 'Gold Bars' },
//                                 { image: goldCoin4, category: 'Silver Coins' },
//                                 { image: goldCoin3, category: 'Silver Bars' },
//                                 { image: goldCoin5, category: 'Platinum Bars & Coins' }
//                             ].map((product, index) => (
//                                 <div key={index} className="flex flex-col">
//                                     <div className="group relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white flex items-center justify-center mb-3 flex-shrink-0 h-80">
//                                         <Image
//                                             src={product.image}
//                                             alt={product.category}
//                                             width={300}
//                                             height={300}
//                                             className="w-auto h-auto max-h-full max-w-full group-hover:scale-110 transition-transform duration-300"
//                                         />
//                                     </div>
                                    
//                                     {/* Category Button */}
//                                     <Link
//                                         href="/products"
//                                         className="w-full mt-auto"
//                                     >
//                                         <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-gray-900 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-base h-14 flex items-center justify-center">
//                                             {product.category}
//                                         </button>
//                                     </Link>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 </section>

//                 {/* Popular Products Section — dynamic from backend */}
//                 {(productsLoading || featuredProducts.length > 0) && (
//                 <section className="py-8 bg-gradient-to-b from-white to-white">
//                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="mb-8">
//                             <h2 className="text-3xl font-bold text-gray-900 mb-2">
//                                 Popular Gold Coins and Bars
//                             </h2>
//                             <p className="text-xl text-gray-800 max-w-3xl">
//                                 Buy the most popular investment gold bars and coins with low premiums and insured delivery.
//                             </p>
//                         </div>

//                         {productsLoading ? (
//                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//                                 {Array.from({ length: 8 }).map((_, i) => (
//                                     <div key={i} className="bg-white rounded-2xl shadow-md border border-emerald-100 p-6 animate-pulse">
//                                         <div className="w-full h-48 bg-emerald-50 rounded-xl mb-4" />
//                                         <div className="h-4 bg-emerald-100 rounded mb-2 w-3/4" />
//                                         <div className="h-6 bg-emerald-100 rounded mb-4 w-1/2" />
//                                         <div className="h-10 bg-amber-100 rounded" />
//                                     </div>
//                                 ))}
//                             </div>
//                         ) : (
//                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//                                 {featuredProducts.map((product) => (
//                                     <Link
//                                         key={product.id}
//                                         href={`/products/${product.id}`}
//                                         className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-400 hover:-translate-y-2 flex flex-col"
//                                     >
//                                         <div className="p-6 flex flex-col h-full">
//                                             {/* Featured badge */}
//                                             {product.isFeatured && (
//                                                 <div className="mb-3">
//                                                     <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
//                                                         Featured
//                                                     </span>
//                                                 </div>
//                                             )}

//                                             {/* Product Image */}
//                                             <div className="w-full h-48 rounded-xl mb-4 overflow-hidden bg-emerald-50 flex items-center justify-center">
//                                                 {product.images?.[0] ? (
//                                                     <img
//                                                         src={product.images[0]}
//                                                         alt={product.name}
//                                                         className="w-auto h-auto max-h-48 max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
//                                                     />
//                                                 ) : (
//                                                     <div className="text-4xl">🥇</div>
//                                                 )}
//                                             </div>

//                                             {/* Product Name */}
//                                             <h3 className="font-bold text-gray-900 mb-3 text-sm leading-snug group-hover:text-emerald-800 flex-1">
//                                                 {product.name}
//                                             </h3>

//                                             {/* Price */}
//                                             <div className="mb-4">
//                                                 <p className="text-xs text-emerald-700 mb-0.5">from</p>
//                                                 <p className="text-2xl font-bold text-emerald-900">
//                                                     {formatPrice(Number(product.displayPrice ?? product.price))}
//                                                 </p>
//                                             </div>

//                                             {/* CTA Button */}
//                                             <button className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-emerald-900 font-bold py-3 rounded-lg transition-all duration-300 group-hover:shadow-lg mt-auto">
//                                                 View Details
//                                             </button>
//                                         </div>
//                                     </Link>
//                                 ))}
//                             </div>
//                         )}
//                     </div>
//                 </section>
//                 )}

//                 {/* Testimonials Section */}
//                 <section className="py-8 bg-gradient-to-b from-emerald-50 to-white">
//                     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="text-center mb-8">
//                             <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-3">
//                                 What Our Clients Say
//                             </h2>
//                             <p className="text-xl text-emerald-800 max-w-3xl mx-auto">
//                                 Trusted by thousands of investors worldwide
//                             </p>
//                         </div>

//                         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                             {[
//                                 {
//                                     name: 'Sarah Johnson',
//                                     role: 'Investment Advisor',
//                                     content: 'BRM Metal has transformed how I manage my clients\' precious metals portfolios. The platform is intuitive and the pricing is always competitive.',
//                                     rating: 5
//                                 },
//                                 {
//                                     name: 'Michael Chen',
//                                     role: 'Private Investor',
//                                     content: 'I\'ve been trading with BRM Metal for over 5 years. Their customer service is exceptional and I always get the best prices.',
//                                     rating: 5
//                                 },
//                                 {
//                                     name: 'Emily Rodriguez',
//                                     role: 'Portfolio Manager',
//                                     content: 'The real-time pricing and secure transactions make BRM Metal my go-to platform for all precious metals trading.',
//                                     rating: 5
//                                 }
//                             ].map((testimonial, index) => (
//                                 <div
//                                     key={index}
//                                     className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-emerald-100 hover:border-emerald-300"
//                                 >
//                                     <div className="flex items-center mb-4">
//                                         {[...Array(testimonial.rating)].map((_, i) => (
//                                             <Star key={i} className="w-5 h-5 text-amber-400 fill-current" />
//                                         ))}
//                                     </div>
//                                     <Quote className="w-8 h-8 text-emerald-600 mb-4" />
//                                     <p className="text-emerald-800 leading-relaxed mb-6 italic">
//                                         "{testimonial.content}"
//                                     </p>
//                                     <div>
//                                         <div className="font-semibold text-emerald-900">{testimonial.name}</div>
//                                         <div className="text-sm text-emerald-700">{testimonial.role}</div>
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 </section>

//                 {/* CTA Section - Commented out */}
//                 {/* <section
//                     className="py-32 relative text-white overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900"
//                     id="cta-portfolio"
//                 >
//                     <div className="absolute inset-0 overflow-hidden">
//                         <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-600/20 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
//                         <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-400/15 rounded-full mix-blend-overlay filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
//                     </div>

//                     <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-transparent to-emerald-900/30"></div>
//                     <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/20 via-transparent to-emerald-900/15"></div>

//                     <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                         <div className="text-center mb-12">
//                             <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
//                                 Start Building Your
//                                 <span className="block">
//                                     Precious Metals
//                                     <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-white bg-clip-text text-transparent ml-3">
//                                         Portfolio
//                                     </span>
//                                 </span>
//                             </h2>
//                             <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
//                                 Join thousands of smart investors who trust our platform for their precious metals investments.
//                                 Get started today with as little as £100.
//                             </p>
//                         </div>

//                         <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
//                             <Button
//                                 size="xl"
//                                 style={{
//                                     backgroundColor: '#d4af37',
//                                     color: '#1a472a'
//                                 }}
//                                 className="group shadow-2xl hover:bg-amber-500 transform hover:scale-105 transition-all duration-300"
//                                 asChild
//                             >
//                                 <Link href="/register">
//                                     <Users className="mr-2 w-5 h-5" />
//                                     Start Investing Now
//                                     <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
//                                 </Link>
//                             </Button>

//                             <Button
//                                 size="xl"
//                                 style={{
//                                     borderColor: 'white',
//                                     color: 'white',
//                                     backgroundColor: 'transparent'
//                                 }}
//                                 className="hover:bg-white/20 backdrop-blur-sm hover:border-white/50 transition-all duration-300"
//                                 asChild
//                             >
//                                 <Link href="/pricing">
//                                     <BarChart3 className="mr-2 w-5 h-5" />
//                                     View Live Prices
//                                 </Link>
//                             </Button>
//                         </div>

//                         <div className="flex flex-wrap justify-center items-center gap-8 mt-12 pt-8 border-t border-white/20">
//                             <div className="flex items-center space-x-2">
//                                 <Lock className="w-5 h-5 text-emerald-200" />
//                                 <span className="text-sm text-emerald-100/80">SSL Encrypted</span>
//                             </div>
//                             <div className="flex items-center space-x-2">
//                                 <Shield className="w-5 h-5 text-emerald-200" />
//                                 <span className="text-sm text-emerald-100/80">Insured Storage</span>
//                             </div>
//                             <div className="flex items-center space-x-2">
//                                 <Globe className="w-5 h-5 text-emerald-200" />
//                                 <span className="text-sm text-emerald-100/80">Global Delivery</span>
//                             </div>
//                             <div className="flex items-center space-x-2">
//                                 <Award className="w-5 h-5 text-emerald-200" />
//                                 <span className="text-sm text-emerald-100/80">Certified Authenticity</span>
//                             </div>
//                         </div>
//                     </div>
//                 </section> */}
//             </>
//         </MainLayout>
//     );
// }