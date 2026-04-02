'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight, FileText, Diamond, Gem, Crown, Heart } from 'lucide-react';
import { useCurrencyStore } from '@/store/currency';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface CalculatorRow {
    id: string;
    name: string;
    pricePerGram: number;
    weight?: string;
}

interface Section {
    id: string;
    title: string;
    rows: CalculatorRow[];
}

const jewellerySections: Section[] = [
    {
        id: 'gold-jewellery',
        title: 'Gold Jewellery',
        rows: [
            { id: 'g9ct', name: 'Gold 9ct Jewellery', pricePerGram: 32.75, weight: '' },
            { id: 'g10ct', name: 'Gold 10ct Jewellery', pricePerGram: 36.42, weight: '' },
            { id: 'g12ct', name: 'Gold 12ct Jewellery', pricePerGram: 43.67, weight: '' },
            { id: 'g14ct', name: 'Gold 14ct Jewellery', pricePerGram: 51.09, weight: '' },
            { id: 'g15ct', name: 'Gold 15ct Jewellery', pricePerGram: 54.59, weight: '' },
            { id: 'g18ct', name: 'Gold 18ct Jewellery', pricePerGram: 65.50, weight: '' },
            { id: 'g21ct', name: 'Gold 21ct Jewellery', pricePerGram: 76.42, weight: '' },
            { id: 'g22ct', name: 'Gold 22ct Jewellery', pricePerGram: 80.00, weight: '' },
            { id: 'g24ct', name: 'Gold 24ct Jewellery', pricePerGram: 87.34, weight: '' }
        ]
    },
    {
        id: 'jewellery-types',
        title: 'Jewellery Types',
        rows: [
            { id: 'necklaces', name: 'Gold Necklaces', pricePerGram: 65.50, weight: '' },
            { id: 'bracelets', name: 'Gold Bracelets', pricePerGram: 65.50, weight: '' },
            { id: 'rings', name: 'Gold Rings', pricePerGram: 65.50, weight: '' },
            { id: 'earrings', name: 'Gold Earrings', pricePerGram: 65.50, weight: '' },
            { id: 'chains', name: 'Gold Chains', pricePerGram: 65.50, weight: '' },
            { id: 'pendants', name: 'Gold Pendants', pricePerGram: 65.50, weight: '' },
            { id: 'brooches', name: 'Gold Brooches', pricePerGram: 65.50, weight: '' },
            { id: 'bangles', name: 'Gold Bangles', pricePerGram: 65.50, weight: '' }
        ]
    },
    {
        id: 'hallmarked-jewellery',
        title: 'Hallmarked Jewellery',
        rows: [
            { id: 'hallmark-9ct', name: 'Hallmarked 9ct Gold', pricePerGram: 33.00, weight: '' },
            { id: 'hallmark-14ct', name: 'Hallmarked 14ct Gold', pricePerGram: 51.50, weight: '' },
            { id: 'hallmark-18ct', name: 'Hallmarked 18ct Gold', pricePerGram: 66.00, weight: '' },
            { id: 'hallmark-22ct', name: 'Hallmarked 22ct Gold', pricePerGram: 80.50, weight: '' }
        ]
    }
];

export default function SellGoldJewellery() {
    const { formatPrice } = useCurrencyStore();
    const router = useRouter();
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['gold-jewellery']));
    const [rowValues, setRowValues] = useState<Record<string, string>>({});

    const calculateTotal = (rowId: string, value: string): number => {
        const numValue = parseFloat(value) || 0;
        if (numValue <= 0) return 0;

        const allRows = jewellerySections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id }))
        );
        const row = allRows.find(r => r.id === rowId);
        if (!row) return 0;

        return row.pricePerGram * numValue;
    };

    const toggleSection = (sectionId: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(sectionId)) {
            newExpanded.delete(sectionId);
        } else {
            newExpanded.add(sectionId);
        }
        setExpandedSections(newExpanded);
    };

    const updateValue = (rowId: string, value: string) => {
        setRowValues(prev => ({ ...prev, [rowId]: value }));
    };

    const totalPrice = useMemo(() => {
        let total = 0;
        Object.entries(rowValues).forEach(([rowId, value]) => {
            total += calculateTotal(rowId, value);
        });
        return total;
    }, [rowValues]);

    const handleProceed = () => {
        if (totalPrice === 0) {
            toast.error('Please add at least one item with weight');
            return;
        }

        const allRows = jewellerySections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id }))
        );

        const items = Object.entries(rowValues)
            .filter(([_, value]) => parseFloat(value) > 0)
            .map(([rowId, value]) => {
                const row = allRows.find(r => r.id === rowId);
                const numValue = parseFloat(value);
                const total = calculateTotal(rowId, value);

                return {
                    metalType: 'Gold',
                    form: 'Jewellery',
                    condition: 'Used',
                    weight: numValue,
                    purity: row?.name.includes('9ct') ? '375' : 
                           row?.name.includes('14ct') ? '585' :
                           row?.name.includes('18ct') ? '750' :
                           row?.name.includes('22ct') ? '916' : '999',
                    quantity: 1,
                    estimatedValue: total,
                    description: row?.name
                };
            });

        sessionStorage.setItem('sellRequestData', JSON.stringify({
            totalValue: totalPrice,
            items,
            itemType: 'gold-jewellery'
        }));

        router.push('/sell/request');
    };

    return (
        <MainLayout>
            {/* Hero Banner */}
            <section className="relative w-full min-h-[500px] bg-cover bg-center flex items-center"
               style={{
    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/sell_gold_jewellry.avif)',
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundAttachment: 'fixed'
}}
            ><div className="absolute inset-0 bg-black/45"></div>   
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl md:text-5xl lg:text-5xl font-bold mb-6 text-white">
                            Sell Your Scrap Jewellery in the UK – Online or Visit Our London Shop
                        </h1>
                        <p className="text-xl text-white mb-8 leading-relaxed">
                            Sell your gold online or in person at our London shop with Titan Forge Metals. Our process is simple, transparent, and designed to give you the best possible value for your gold and precious metals.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            {/* <Button
                                size="lg"
                                style={{
                                    backgroundColor: '#d4af37',
                                    color: '#1a472a'
                                }}
                                className="hover:bg-amber-500 shadow-lg px-8"
                                onClick={() => document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })}
                            >
                                Get Instant Quote
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                            <Button
                                variant="outline"
                                className="border-white text-white hover:bg-white/10 px-8"
                                onClick={() => router.push('/sell/process')}
                            >
                                <FileText className="w-4 h-4 mr-2" />
                                How It Works
                            </Button> */}
                        </div>
                    </div>
                </div>
            </section>

            {/* Intro Overview */}
            <section className="py-14 bg-white border-b border-emerald-100">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <p className="text-2xl text-emerald-800 leading-relaxed">
                        Simply enter the weight and carat of your items into our online gold calculator to receive a guaranteed gold price based on live market rates.
                    </p>
                    <p className="text-xl text-emerald-700">
                        Sell your gold for cash with one of the UK's most trusted gold buyers.
                    </p>
                    <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
                        <h3 className="text-2xl font-bold text-emerald-900 mb-6">We buy all items containing precious metals, including:</h3>
                        <ul className="space-y-4">
                            {[
                                'Gold jewellery (necklaces, rings, bracelets)',
                                'Gold coins and gold bars',
                                'Silver, platinum, and palladium',
                            ].map((item, i) => (
                                <li key={i} className="flex items-start gap-3 text-xl text-emerald-800">
                                    <span className="text-amber-500 font-bold text-2xl mt-0.5">✓</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Why Sell Jewellery to Us */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Why Sell Gold Jewellery to Titan Forge Metals?
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Diamond className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Best Prices for Jewellery
                            </h3>
                            <p className="text-lg text-emerald-700">
                                We pay top prices for all gold jewellery regardless of style, age, or condition.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Gem className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Gemstone Removal
                            </h3>
                            <p className="text-lg text-emerald-700">
                                We carefully remove gemstones and return them to you if requested.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Crown className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                All Jewellery Accepted
                            </h3>
                            <p className="text-lg text-emerald-700">
                                Broken, damaged, or out-of-style jewellery accepted. We pay for the gold content.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Guaranteed Gold Prices */}
            <section className="py-16 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900">
                        Guaranteed Gold Prices Based on Live Market Rates
                    </h2>
                    <p className="text-2xl text-emerald-700">
                        We are one of the few companies in the UK that can guarantee your gold price.
                    </p>
                    {[
                        { title: 'Live Market Rates', desc: 'Our prices are based on live market rates displayed on our website.' },
                        { title: 'No Hidden Deductions', desc: 'What you see is what you get — no hidden deductions.' },
                        { title: 'Best Available Price', desc: 'Whether selling a single item or a large quantity, you\'ll always receive our best available price.' },
                    ].map((item, i) => (
                        <div key={i} className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">{item.title}</h3>
                            <p className="text-xl text-emerald-700">{item.desc}</p>
                        </div>
                    ))}
                    <div className="bg-amber-50 border-l-4 border-amber-400 rounded-2xl p-8">
                        <p className="text-xl font-bold text-amber-900 mb-2">Important:</p>
                        <p className="text-xl text-amber-800">
                            The spot price is the global raw gold rate — but what truly matters is the actual payout you receive. At Titan Forge Metals, we clearly display your real payout price, not just market estimates.
                        </p>
                    </div>
                </div>
            </section>

            {/* Calculator Section */}
            <section id="calculator" className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-4">
                            Gold Jewellery Calculator
                        </h2>
                        <p className="text-xl text-emerald-700 max-w-3xl mx-auto">
                            Enter the weight of your gold jewellery to get an instant guaranteed price quote. Prices are per gram based on carat purity.
                        </p>
                    </div>

                    <div className="space-y-6 mb-12">
                        {jewellerySections.map((section) => (
                            <div key={section.id} className="bg-white rounded-lg shadow-lg border border-emerald-100">
                                <button
                                    type="button"
                                    onClick={() => toggleSection(section.id)}
                                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    <h3 className="text-2xl font-semibold text-emerald-900">
                                        {section.title}
                                    </h3>
                                    <ChevronDown
                                        className={`w-5 h-5 text-emerald-600 transition-transform ${
                                            expandedSections.has(section.id) ? 'rotate-180' : ''
                                        }`}
                                    />
                                </button>

                                {expandedSections.has(section.id) && (
                                    <div className="border-t border-emerald-100 p-6">
                                       <div className="overflow-x-auto">
    <table className="w-full text-base">
        <thead>
            <tr className="bg-emerald-800 text-white">
                <th className="text-left py-3 px-4 font-medium">Jewellery Type</th>
                <th className="text-right py-3 px-4 font-medium w-32">Per Gram</th>
                <th className="text-right py-3 px-4 font-medium w-40">Weight (g)</th>
                <th className="text-right py-3 px-4 font-medium w-32">Total</th>
            </tr>
        </thead>
        <tbody>
            {section.rows.map((row, index) => (
                <tr 
                    key={row.id} 
                    className={`${index % 2 === 0 ? 'bg-white' : 'bg-emerald-50'} border-b border-emerald-100`}
                >
                    <td className="py-3 px-4 text-emerald-900 font-medium">
                        {row.name}
                    </td>
                    <td className="text-right py-3 px-4 text-amber-600 font-bold">
                        {formatPrice(row.pricePerGram)}
                    </td>
                    <td className="text-right py-3 px-4">
                        <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={rowValues[row.id] || ''}
                            onChange={(e) => updateValue(row.id, e.target.value)}
                            className="w-20 px-3 py-2 rounded border border-emerald-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-right text-emerald-900 font-medium"
                            placeholder="0.0"
                        />
                    </td>
                    <td className="text-right py-3 px-4 font-bold text-emerald-900">
                        {formatPrice(calculateTotal(row.id, rowValues[row.id] || ''))}
                    </td>
                </tr>
            ))}
        </tbody>
    </table>
</div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Total Section */}
                    <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg p-8 shadow-lg border border-amber-400 mb-8">
                        <div className="text-center">
                            <h3 className="text-lg font-medium text-white mb-3">
                                Total Estimated Value
                            </h3>
                            <div className="text-5xl font-bold text-white">
                                {formatPrice(totalPrice)}
                            </div>
                            {/* <p className="text-amber-100 text-sm mt-2">
                                Guaranteed price for 7 days. No obligation to sell.
                            </p> */}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                        <Button
                            variant="outline"
                            style={{
                                borderColor: '#d4af37',
                                color: '#1a472a'
                            }}
                            onClick={() => router.push('/sell/process')}
                            className="flex items-center"
                        >
                            <FileText className="w-4 h-4 mr-2" />
                            How It Works
                        </Button>
                        <Button
                            size="lg"
                            style={{
                                backgroundColor: '#d4af37',
                                color: '#1a472a'
                            }}
                            className="hover:bg-amber-500 shadow-lg px-8 flex items-center"
                            onClick={handleProceed}
                            disabled={totalPrice === 0}
                        >
                            Continue to Sell
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                    </div>
                </div>
            </section>

{/* Jewellery We Buy */}
<section className="py-20 relative">
    {/* Container background matching previous sections */}
    <div className="absolute inset-0">
        <div 
            className="absolute inset-0 bg-cover bg-center opacity-5"
            style={{
                backgroundImage: 'url(/gold-texture-bg.jpg)',
                backgroundBlendMode: 'overlay'
            }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white/95 to-white"></div>
    </div>

    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
            Gold Jewellery We Buy
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
                { 
                    name: 'Wedding Rings', 
                    desc: 'Gold wedding and engagement rings',
                    image: '/gold_jewellery/gold_rings.avif'
                },
                { 
                    name: 'Necklaces', 
                    desc: 'All types of gold necklaces and chains',
                    image: '/gold_jewellery/cards_gold_jewellery.jpg'
                },
                { 
                    name: 'Bracelets', 
                    desc: 'Gold bracelets and bangles',
                    image: '/gold_jewellery/cards_gold_bracelets.webp'
                },
                { 
                    name: 'Earrings', 
                    desc: 'Gold earrings, studs, and hoops',
                    image: '/gold_jewellery/cards_earrings.png'
                },
                { 
                    name: 'Pendants', 
                    desc: 'Gold pendants and lockets',
                    image: '/gold_jewellery/cards_pendants.webp'
                },
                { 
                    name: 'Brooches', 
                    desc: 'Gold brooches and pins',
                    image: '/gold_jewellery/cards_grooches.webp'
                },
                { 
                    name: 'Charms', 
                    desc: 'Gold charms and charm bracelets',
                    image: '/gold_jewellery/gold_charms.webp'
                },
                { 
                    name: 'Antique Jewellery', 
                    desc: 'Vintage and antique gold pieces',
                    image: '/gold_jewellery/cards_antique_jewellery.jpg'
                },
            ].map((item, index) => (
                <div key={index} className="group relative rounded-xl shadow-md border border-emerald-200/80 hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden">
                    {/* Background Image with Overlay */}
                    <div className="absolute inset-0">
                        <div 
                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                            style={{
                                backgroundImage: `url(${item.image})`,
                                // opacity: '0.4'
                            }}
                        ></div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                
                        {/* <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div> */}
                        {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
                    </div>
                    
                    <div className="relative p-8 h-full flex flex-col items-center text-center min-h-[220px]">
                        <div className="flex-1 flex flex-col justify-center">
                            <h3 className="text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-3">
                                {item.name}
                            </h3>
                            <p className="text-white/90 text-sm drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
                                {item.desc}
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>
</section>

            {/* Process Section */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        How to Sell Your Gold Jewellery
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">1</span>
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-4">Weigh Your Jewellery</h3>
                            <p className="text-base text-emerald-700">
                                Use kitchen scales to weigh your jewellery. Don't worry about exact weight - we'll verify it.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">2</span>
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-4">Get Your Quote</h3>
                            <p className="text-base text-emerald-700">
                                Enter the weight and carat into our calculator for an instant guaranteed price.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">3</span>
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-4">Send & Get Paid</h3>
                            <p className="text-base text-emerald-700">
                                Use our free insured postage pack and receive same-day payment.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Lock in Your Gold Price */}
            <section className="py-16 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900">
                        Lock in Your Gold Price Today
                    </h2>
                    <p className="text-2xl text-emerald-700">
                        Gold prices change constantly. Don't risk market fluctuations — lock in your price today using our online calculator.
                    </p>
                    <ul className="space-y-4">
                        {[
                            'Open: Monday to Friday, 09:00 – 16:00',
                            'No appointment necessary for in-store visits',
                            'Quick, simple, and secure process',
                        ].map((item, i) => (
                            <li key={i} className="flex items-center gap-3 text-xl text-emerald-800">
                                <span className="text-amber-500 font-bold text-2xl">✓</span>
                                {item}
                            </li>
                        ))}
                    </ul>
                    <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
                        <p className="text-2xl font-bold text-emerald-900 mb-3">Sell Online from Anywhere in the UK</p>
                        <p className="text-xl text-emerald-700 mb-6">If you are unable to visit our London shop, you can still sell your gold quickly and securely online.</p>
                        <Button
                            size="lg"
                            style={{ backgroundColor: '#d4af37', color: '#1a472a' }}
                            className="hover:bg-amber-500 shadow-lg px-8"
                            onClick={() => document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })}
                        >
                            Get Instant Quote
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                    </div>
                </div>
            </section>

            {/* Sell Online Step by Step */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-10">
                        Sell Online from Anywhere in the UK
                    </h2>
                    <div className="space-y-5">
                        {[
                            { step: '1', text: 'Use your smartphone to access our live gold calculator on the Titan Forge Metals website' },
                            { step: '2', text: 'Enter your item details to receive a price estimate' },
                            { step: '3', text: 'Send your gold securely using Royal Mail Special Delivery (insured and trackable)' },
                            { step: '4', text: 'Once received, we test and analyse your items' },
                            { step: '5', text: 'If you accept our quote, you receive same-day bank transfer' },
                        ].map((item, i) => (
                            <div key={i} className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm flex items-start gap-5">
                                <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-2xl font-bold text-amber-600">{item.step}</span>
                                </div>
                                <p className="text-xl text-emerald-700 mt-3">{item.text}</p>
                            </div>
                        ))}
                    </div>
                    <p className="text-lg text-emerald-600 mt-8 italic">
                        We strongly recommend all customers use fully insured delivery services to ensure maximum security when sending valuables.
                    </p>
                </div>
            </section>

            {/* Gold Testing & Valuation Process */}
            <section className="py-16 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900">
                        Our Gold Testing &amp; Valuation Process
                    </h2>
                    <p className="text-2xl text-emerald-700">
                        We follow a strict and transparent process to ensure accurate valuation.
                    </p>
                    {[
                        {
                            title: 'Hallmarked Jewellery',
                            points: ['Up to 93% of live gold value based on our website price quote', 'Fast and efficient evaluation'],
                        },
                        {
                            title: 'Advanced XRF Testing',
                            points: ['Non-destructive, highly accurate testing method', 'Immediate and transparent results'],
                        },
                        {
                            title: 'Non-Hallmarked Jewellery',
                            points: ['Small sample filing for testing', 'XRF analysis to determine purity'],
                        },
                        {
                            title: 'Antique or Heavily Plated Items',
                            points: ['Items are melted into a bar', 'Sample drilled and tested', 'Final purity confirmed for accurate payout'],
                        },
                    ].map((item, i) => (
                        <div key={i} className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-4">{item.title}</h3>
                            <ul className="space-y-3">
                                {item.points.map((pt, j) => (
                                    <li key={j} className="flex items-start gap-3 text-xl text-emerald-700">
                                        <span className="text-amber-500 font-bold text-2xl mt-0.5">✓</span>
                                        {pt}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div className="bg-amber-50 border-l-4 border-amber-400 rounded-2xl p-8">
                        <p className="text-xl font-bold text-amber-900 mb-2">Price Adjustments for Impurities</p>
                        <p className="text-xl text-amber-800">
                            If your jewellery contains mixed metals or impurities, the final price will reflect the true gold content. We always explain this clearly before proceeding.
                        </p>
                    </div>
                </div>
            </section>

            {/* Fully Secure & Transparent Service */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm">
                        <h3 className="text-2xl font-bold text-emerald-900 mb-6">Fully Secure &amp; Transparent Service</h3>
                        <ul className="space-y-4">
                            {[
                                'All items processed under CCTV surveillance',
                                'Secure handling at our London facility',
                                'Transparent valuations with no hidden fees',
                            ].map((pt, i) => (
                                <li key={i} className="flex items-start gap-3 text-xl text-emerald-700">
                                    <span className="text-amber-500 font-bold text-2xl mt-0.5">✓</span>{pt}
                                </li>
                            ))}
                        </ul>
                        <p className="text-lg text-emerald-600 mt-6 italic">
                            We have built a strong reputation with thousands of satisfied customers across the UK, offering a safe and reliable gold-selling experience.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm">
                        <h3 className="text-2xl font-bold text-emerald-900 mb-6">Selling Gold Over £2,500</h3>
                        <ul className="space-y-4">
                            {[
                                'We recommend splitting parcels to maintain full insurance coverage',
                                'Alternatively, visit our London shop for high-value transactions',
                            ].map((pt, i) => (
                                <li key={i} className="flex items-start gap-3 text-xl text-emerald-700">
                                    <span className="text-amber-500 font-bold text-2xl mt-0.5">✓</span>{pt}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-sm">
                        <h3 className="text-2xl font-bold text-emerald-900 mb-6">Fast &amp; Secure Payment</h3>
                        <ul className="space-y-4">
                            {[
                                'Gold received and verified quickly',
                                'Same-day payment via bank transfer (Faster Payments Service)',
                                'Safe, secure, and hassle-free process',
                            ].map((pt, i) => (
                                <li key={i} className="flex items-start gap-3 text-xl text-emerald-700">
                                    <span className="text-amber-500 font-bold text-2xl mt-0.5">✓</span>{pt}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Do You Pay More for Gold Coins & Bars? */}
            <section className="py-16 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900">
                        Do You Pay More for Gold Coins &amp; Bars?
                    </h2>
                    <p className="text-2xl text-emerald-700">
                        Yes — we offer higher-than-scrap prices for investment gold.
                    </p>
                    <ul className="space-y-4">
                        {[
                            'Gold coins and bars are typically 22ct or 24ct',
                            'Higher purity means higher value',
                            'Prices updated daily based on live market rates',
                        ].map((item, i) => (
                            <li key={i} className="flex items-center gap-3 text-xl text-emerald-800">
                                <span className="text-amber-500 font-bold text-2xl">✓</span>
                                {item}
                            </li>
                        ))}
                    </ul>

                    <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
                        <h3 className="text-2xl font-bold text-emerald-900 mb-6">Why Choose Titan Forge Metals?</h3>
                        <ul className="space-y-4">
                            {[
                                'Up to 93% payout based on live gold prices',
                                'Real-time gold price calculator',
                                'UK-wide service (online & in-store)',
                                'Trusted and transparent valuations',
                                'Advanced XRF testing technology',
                                'Fast same-day payments',
                                'Secure and professional service',
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 text-xl text-emerald-800">
                                    <span className="text-amber-500 font-bold text-2xl">✓</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            
            {/* FAQ Section */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Frequently Asked Questions
                    </h2>

                    <div className="space-y-6 max-w-4xl mx-auto">
                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Do you buy jewellery with gemstones?
                            </h3>
                            <p className="text-base text-emerald-700">
                                Yes! We buy jewellery with gemstones. We carefully remove the stones and return them to you if requested, or include them in the valuation if they have value. Diamonds and precious stones are assessed separately.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                What if I don't know the carat of my jewellery?
                            </h3>
                            <p className="text-base text-emerald-700">
                                No problem! Use our calculator with your best estimate, or select multiple carats if you're unsure. We'll test and verify the purity when we receive your items and adjust the price accordingly.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Do you buy broken or damaged jewellery?
                            </h3>
                            <p className="text-lg text-emerald-700">
                                Absolutely! We pay for the gold content regardless of condition. Broken chains, single earrings, damaged rings - all are welcome. The value is based on weight and purity, not condition.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                How do I know if my jewellery is gold?
                            </h3>
                            <p className="text-base text-emerald-700">
                                Look for hallmarks (tiny stamps) inside rings or on clasps. Common marks include 9K, 14K, 18K, 22K, 375, 585, 750, 916. If there are no marks, it may still be gold - we can test it for you.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

        </MainLayout>
    );
}