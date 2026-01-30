'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight, FileText, Package, Scale, Shield } from 'lucide-react';
import { useCurrencyStore } from '@/store/currency';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface CalculatorRow {
    id: string;
    name: string;
    price: number;
    quantity?: string;
}

interface Section {
    id: string;
    title: string;
    rows: CalculatorRow[];
}

const goldBarsSections: Section[] = [
    {
        id: 'small-bars',
        title: 'Small Gold Bars',
        rows: [
            { id: 'gb1g', name: '1g Gold Bar', price: 97.23, quantity: '' },
            { id: 'gb2g', name: '2g Gold Bar', price: 194.45, quantity: '' },
            { id: 'gb25g', name: '2.5g Gold Bar', price: 243.06, quantity: '' },
            { id: 'gb5g', name: '5g Gold Bar', price: 486.13, quantity: '' },
            { id: 'gb10g', name: '10g Gold Bar', price: 972.25, quantity: '' },
            { id: 'gb20g', name: '20g Gold Bar', price: 1944.51, quantity: '' }
        ]
    },
    {
        id: 'medium-bars',
        title: 'Medium Gold Bars',
        rows: [
            { id: 'gb50g', name: '50g Gold Bar', price: 4861.27, quantity: '' },
            { id: 'gb100g', name: '100g Gold Bar', price: 9722.53, quantity: '' },
            { id: 'gb250g', name: '250g Gold Bar', price: 24306.33, quantity: '' }
        ]
    },
    {
        id: 'large-bars',
        title: 'Large Gold Bars',
        rows: [
            { id: 'gb500g', name: '500g Gold Bar', price: 48612.66, quantity: '' },
            { id: 'gb1000g', name: '1000g Gold Bar', price: 97225.33, quantity: '' },
            { id: 'gb05oz', name: '1/2 Oz Gold Bar', price: 1511.85, quantity: '' },
            { id: 'gb1oz', name: '1 Oz Gold Bar', price: 3023.71, quantity: '' }
        ]
    },
    {
        id: 'branded-bars',
        title: 'Branded Gold Bars',
        rows: [
            { id: 'pamp-1oz', name: 'PAMP Suisse 1oz Bar', price: 3050.00, quantity: '' },
            { id: 'pamp-100g', name: 'PAMP Suisse 100g Bar', price: 9800.00, quantity: '' },
            { id: 'royal-mint-1oz', name: 'Royal Mint 1oz Bar', price: 3040.00, quantity: '' },
            { id: 'perth-1oz', name: 'Perth Mint 1oz Bar', price: 3035.00, quantity: '' },
            { id: 'credit-suisse-1oz', name: 'Credit Suisse 1oz Bar', price: 3045.00, quantity: '' }
        ]
    }
];

export default function SellGoldBars() {
    const { formatPrice } = useCurrencyStore();
    const router = useRouter();
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['small-bars']));
    const [rowValues, setRowValues] = useState<Record<string, string>>({});

    const calculateTotal = (rowId: string, value: string): number => {
        const numValue = parseFloat(value) || 0;
        if (numValue <= 0) return 0;

        const allRows = goldBarsSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id }))
        );
        const row = allRows.find(r => r.id === rowId);
        if (!row) return 0;

        return row.price * numValue;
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
            toast.error('Please add at least one gold bar with quantity');
            return;
        }

        const allRows = goldBarsSections.flatMap(sec => 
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
                    form: 'Bar',
                    condition: 'As Described',
                    weight: parseFloat(row?.name.match(/(\d+(\.\d+)?)(g|oz)/)?.[1] || '0'),
                    purity: '999.9',
                    quantity: numValue,
                    estimatedValue: total,
                    description: row?.name
                };
            });

        sessionStorage.setItem('sellRequestData', JSON.stringify({
            totalValue: totalPrice,
            items,
            itemType: 'gold-bars'
        }));

        router.push('/sell/request');
    };

    return (
        <MainLayout>
            {/* Hero Banner - Full Width */}
            <section className="relative w-full min-h-[500px] bg-cover bg-center flex items-center"
               style={{
                    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/sell_gold_bars.avif)',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                    backgroundAttachment: 'fixed'
                }}
            >
                <div className="absolute inset-0 bg-black/45"></div>
                <div className="relative w-full px-4 sm:px-6 lg:px-8 py-16">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <div className="max-w-3xl">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                                Sell Gold Bars
                            </h1>
                            <p className="text-2xl text-white mb-8 leading-relaxed">
                                Get top prices for your investment gold bars. We buy all sizes from 1g to 1kg, including PAMP Suisse, Royal Mint, Perth Mint, and Credit Suisse bars.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                {/* Optional buttons can be added back here */}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Sell Gold Bars to Us - Full Width */}
            <section className="py-16 bg-emerald-50">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                            Why Sell Gold Bars to BRM Metals?
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                            <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Scale className="w-8 h-8 text-amber-600" />
                                </div>
                                <h3 className="text-xl font-bold text-emerald-900 mb-3">
                                    Best Market Prices
                                </h3>
                                <p className=" text-lg text-emerald-700">
                                    We pay LBMA spot price plus premium for investment-grade gold bars.
                                </p>
                            </div>

                            <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Package className="w-8 h-8 text-amber-600" />
                                </div>
                                <h3 className="text-xl font-bold text-emerald-900 mb-3">
                                    Secure Collection
                                </h3>
                                <p className="text-lg text-emerald-700">
                                    Free fully insured collection for bars over £5,000 value.
                                </p>
                            </div>

                            <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Shield className="w-8 h-8 text-amber-600" />
                                </div>
                                <h3 className="text-xl font-bold text-emerald-900 mb-3">
                                    Professional Service
                                </h3>
                                <p className="text-lg  text-emerald-700">
                                    Expert valuation and same-day payment for verified bars.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Calculator Section - Full Width */}
            <section id="calculator" className="py-16 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-4">
                                Gold Bar Calculator
                            </h2>
                            <p className="text-xl text-emerald-700 max-w-3xl mx-auto">
                                Enter the quantity of your gold bars to get an instant guaranteed price quote. Prices are based on current LBMA rates.
                            </p>
                        </div>

                        <div className="space-y-6 mb-12">
                            {goldBarsSections.map((section) => (
                                <div key={section.id} className="bg-white rounded-lg shadow-lg border border-emerald-100">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection(section.id)}
                                        className="w-full px-6 py-4 flex items-center justify-between hover:bg-emerald-50 transition-colors cursor-pointer"
                                    >
                                        <h3 className="text-xl font-semibold text-emerald-900">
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
                                                <table className="w-full text-lg">
                                                    <thead>
                                                        <tr className="bg-emerald-800 text-white">
                                                            <th className="text-left py-3 px-4 font-medium">Gold Bar</th>
                                                            <th className="text-right py-3 px-4 font-medium w-32">Price</th>
                                                            <th className="text-right py-3 px-4 font-medium w-40">Qty</th>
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
                                                                    {formatPrice(row.price)}
                                                                </td>
                                                                <td className="text-right py-3 px-4">
                                                                    <input
                                                                        type="number"
                                                                        min="0"
                                                                        step="1"
                                                                        value={rowValues[row.id] || ''}
                                                                        onChange={(e) => updateValue(row.id, e.target.value)}
                                                                        className="w-20 px-3 py-2 rounded border border-emerald-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-right text-emerald-900 font-medium"
                                                                        placeholder="0"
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
                </div>
            </section>

            {/* Bars We Buy - Full Width */}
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

                <div className="relative w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-12 text-center">
                            Gold Bars We Buy
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {[
                                { 
                                    name: '1g - 20g Bars', 
                                    weight: 'Small bars', 
                                    price: 'From £97.23',
                                    image: '/card_gold_bars.webp'
                                },
                                { 
                                    name: '50g - 100g Bars', 
                                    weight: 'Medium bars', 
                                    price: 'From £4,861.27',
                                    image: '/card_gold_bars.webp'
                                },
                                { 
                                    name: '250g - 500g Bars', 
                                    weight: 'Large bars', 
                                    price: 'From £24,306.33',
                                    image: '/card_gold_bars.webp'
                                },
                                { 
                                    name: '1kg Bars', 
                                    weight: 'Kilogram bars', 
                                    price: 'From £97,225.33',
                                    image: '/card_gold_bars.webp'
                                },
                                { 
                                    name: 'PAMP Suisse', 
                                    weight: 'Investment grade', 
                                    price: 'Premium prices',
                                    image: '/card_gold_bars.webp'
                                },
                                { 
                                    name: 'Royal Mint', 
                                    weight: 'UK minted', 
                                    price: 'Premium prices',
                                    image: '/card_gold_bars.webp'
                                },
                                { 
                                    name: 'Perth Mint', 
                                    weight: 'Australian mint', 
                                    price: 'Premium prices',
                                    image: '/card_gold_bars.webp'
                                },
                                { 
                                    name: 'Credit Suisse', 
                                    weight: 'Swiss refined', 
                                    price: 'Premium prices',
                                    image: '/card_gold_bars.webp'
                                },
                            ].map((bar, index) => (
                                <div key={index} className="group relative rounded-xl shadow-md border border-emerald-200/80 hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden">
                                    {/* Background Image with Overlay */}
                                    <div className="absolute inset-0">
                                        <div 
                                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                            style={{
                                                backgroundImage: `url(${bar.image})`,
                                                // opacity: '0.4'
                                            }}
                                        ></div>
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                    </div>
                                    
                                    <div className="relative p-8 h-full flex flex-col items-center text-center min-h-[220px]">
                                        <div className="flex-1 flex flex-col justify-center">
                                            <h3 className="text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-2">
                                                {bar.name}
                                            </h3>
                                            <p className="text-white/90 text-sm drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)] mb-3">
                                                {bar.weight}
                                            </p>
                                            <p className="text-amber-200 font-semibold text-lg drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
                                                {bar.price}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Process Section - Full Width */}
            <section className="py-16 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                            How to Sell Your Gold Bars
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="text-center">
                                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <span className="text-3xl font-bold text-amber-600">1</span>
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-900 mb-4">Get Your Quote</h3>
                                <p className="text-lg text-emerald-700">
                                    Use our calculator to get an instant guaranteed price for your gold bars.
                                </p>
                            </div>

                            <div className="text-center">
                                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <span className="text-3xl font-bold text-amber-600">2</span>
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-900 mb-4">Secure Delivery</h3>
                                <p className="text-lg text-emerald-700">
                                    Use our free insured delivery or arrange secure collection for high-value bars.
                                </p>
                            </div>

                            <div className="text-center">
                                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <span className="text-3xl font-bold text-amber-600">3</span>
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-900 mb-4">Verification & Payment</h3>
                                <p className="text-lg text-emerald-700">
                                    Bars are verified for authenticity and weight, with same-day payment.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section - Full Width */}
            <section className="py-16 bg-emerald-50">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                            Frequently Asked Questions
                        </h2>

                        <div className="space-y-6 max-w-4xl mx-auto">
                            <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                    Do branded bars get better prices?
                                </h3>
                                <p className="text-lg text-emerald-700">
                                    Yes, recognized brands like PAMP Suisse, Royal Mint, and Perth Mint often attract premium prices due to their guaranteed purity, reputation, and easier resale value.
                                </p>
                            </div>

                            <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                    What if my bars are out of their packaging?
                                </h3>
                                <p className="text-lg text-emerald-700">
                                    We still buy gold bars without original packaging. They will be tested for purity and weighed. The price may be slightly lower than sealed bars but still based on gold content.
                                </p>
                            </div>

                            <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                    How do you verify gold bars?
                                </h3>
                                <p className="text-lg text-emerald-700">
                                    We use X-ray fluorescence (XRF) testing to verify purity, precision scales for weight verification, and visual inspection for authenticity marks and serial numbers.
                                </p>
                            </div>

                            <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                    Is there a minimum or maximum amount I can sell?
                                </h3>
                                <p className="text-lg text-emerald-700">
                                    No minimum - we buy from 1g upwards. For bars over £50,000, we recommend arranging a secure collection or visiting our London office for in-person verification.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}

// 'use client';

// import React, { useState, useMemo } from 'react';
// import { useRouter } from 'next/navigation';
// import { ChevronDown, ArrowRight, FileText, Package, Scale, Shield } from 'lucide-react';
// import { useCurrencyStore } from '@/store/currency';
// import MainLayout from '@/components/layout/main-layout';
// import { Button } from '@/components/ui/button';
// import { toast } from 'react-hot-toast';

// interface CalculatorRow {
//     id: string;
//     name: string;
//     price: number;
//     quantity?: string;
// }

// interface Section {
//     id: string;
//     title: string;
//     rows: CalculatorRow[];
// }

// const goldBarsSections: Section[] = [
//     {
//         id: 'small-bars',
//         title: 'Small Gold Bars',
//         rows: [
//             { id: 'gb1g', name: '1g Gold Bar', price: 97.23, quantity: '' },
//             { id: 'gb2g', name: '2g Gold Bar', price: 194.45, quantity: '' },
//             { id: 'gb25g', name: '2.5g Gold Bar', price: 243.06, quantity: '' },
//             { id: 'gb5g', name: '5g Gold Bar', price: 486.13, quantity: '' },
//             { id: 'gb10g', name: '10g Gold Bar', price: 972.25, quantity: '' },
//             { id: 'gb20g', name: '20g Gold Bar', price: 1944.51, quantity: '' }
//         ]
//     },
//     {
//         id: 'medium-bars',
//         title: 'Medium Gold Bars',
//         rows: [
//             { id: 'gb50g', name: '50g Gold Bar', price: 4861.27, quantity: '' },
//             { id: 'gb100g', name: '100g Gold Bar', price: 9722.53, quantity: '' },
//             { id: 'gb250g', name: '250g Gold Bar', price: 24306.33, quantity: '' }
//         ]
//     },
//     {
//         id: 'large-bars',
//         title: 'Large Gold Bars',
//         rows: [
//             { id: 'gb500g', name: '500g Gold Bar', price: 48612.66, quantity: '' },
//             { id: 'gb1000g', name: '1000g Gold Bar', price: 97225.33, quantity: '' },
//             { id: 'gb05oz', name: '1/2 Oz Gold Bar', price: 1511.85, quantity: '' },
//             { id: 'gb1oz', name: '1 Oz Gold Bar', price: 3023.71, quantity: '' }
//         ]
//     },
//     {
//         id: 'branded-bars',
//         title: 'Branded Gold Bars',
//         rows: [
//             { id: 'pamp-1oz', name: 'PAMP Suisse 1oz Bar', price: 3050.00, quantity: '' },
//             { id: 'pamp-100g', name: 'PAMP Suisse 100g Bar', price: 9800.00, quantity: '' },
//             { id: 'royal-mint-1oz', name: 'Royal Mint 1oz Bar', price: 3040.00, quantity: '' },
//             { id: 'perth-1oz', name: 'Perth Mint 1oz Bar', price: 3035.00, quantity: '' },
//             { id: 'credit-suisse-1oz', name: 'Credit Suisse 1oz Bar', price: 3045.00, quantity: '' }
//         ]
//     }
// ];

// export default function SellGoldBars() {
//     const { formatPrice } = useCurrencyStore();
//     const router = useRouter();
//     const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['small-bars']));
//     const [rowValues, setRowValues] = useState<Record<string, string>>({});

//     const calculateTotal = (rowId: string, value: string): number => {
//         const numValue = parseFloat(value) || 0;
//         if (numValue <= 0) return 0;

//         const allRows = goldBarsSections.flatMap(sec => 
//             sec.rows.map(row => ({ ...row, sectionId: sec.id }))
//         );
//         const row = allRows.find(r => r.id === rowId);
//         if (!row) return 0;

//         return row.price * numValue;
//     };

//     const toggleSection = (sectionId: string) => {
//         const newExpanded = new Set(expandedSections);
//         if (newExpanded.has(sectionId)) {
//             newExpanded.delete(sectionId);
//         } else {
//             newExpanded.add(sectionId);
//         }
//         setExpandedSections(newExpanded);
//     };

//     const updateValue = (rowId: string, value: string) => {
//         setRowValues(prev => ({ ...prev, [rowId]: value }));
//     };

//     const totalPrice = useMemo(() => {
//         let total = 0;
//         Object.entries(rowValues).forEach(([rowId, value]) => {
//             total += calculateTotal(rowId, value);
//         });
//         return total;
//     }, [rowValues]);

//     const handleProceed = () => {
//         if (totalPrice === 0) {
//             toast.error('Please add at least one gold bar with quantity');
//             return;
//         }

//         const allRows = goldBarsSections.flatMap(sec => 
//             sec.rows.map(row => ({ ...row, sectionId: sec.id }))
//         );

//         const items = Object.entries(rowValues)
//             .filter(([_, value]) => parseFloat(value) > 0)
//             .map(([rowId, value]) => {
//                 const row = allRows.find(r => r.id === rowId);
//                 const numValue = parseFloat(value);
//                 const total = calculateTotal(rowId, value);

//                 return {
//                     metalType: 'Gold',
//                     form: 'Bar',
//                     condition: 'As Described',
//                     weight: parseFloat(row?.name.match(/(\d+(\.\d+)?)(g|oz)/)?.[1] || '0'),
//                     purity: '999.9',
//                     quantity: numValue,
//                     estimatedValue: total,
//                     description: row?.name
//                 };
//             });

//         sessionStorage.setItem('sellRequestData', JSON.stringify({
//             totalValue: totalPrice,
//             items,
//             itemType: 'gold-bars'
//         }));

//         router.push('/sell/request');
//     };

//     return (
//         <MainLayout>
//             {/* Hero Banner */}
//             <section className="relative w-full min-h-[500px] bg-cover bg-center flex items-center"
//                style={{
//     backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/sell_gold_bars.avif)',
//     backgroundPosition: 'center',
//     backgroundSize: 'cover',
//     backgroundAttachment: 'fixed'
// }}
//             ><div className="absolute inset-0 bg-black/45"></div>
//                 <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
//                     <div className="max-w-3xl">
//                         <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
//                             Sell Gold Bars
//                         </h1>
//                         <p className="text-xl text-white mb-8 leading-relaxed">
//                             Get top prices for your investment gold bars. We buy all sizes from 1g to 1kg, including PAMP Suisse, Royal Mint, Perth Mint, and Credit Suisse bars.
//                         </p>
//                         <div className="flex flex-col sm:flex-row gap-4">
//                             {/* <Button
//                                 size="lg"
//                                 style={{
//                                     backgroundColor: '#d4af37',
//                                     color: '#1a472a'
//                                 }}
//                                 className="hover:bg-amber-500 shadow-lg px-8"
//                                 onClick={() => document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })}
//                             >
//                                 Get Instant Quote
//                                 <ArrowRight className="w-5 h-5 ml-2" />
//                             </Button>
//                             <Button
//                                 variant="outline"
//                                 className="border-white text-white hover:bg-white/10 px-8"
//                                 onClick={() => router.push('/sell/process')}
//                             >
//                                 <FileText className="w-4 h-4 mr-2" />
//                                 How It Works
//                             </Button> */}
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Why Sell Gold Bars to Us */}
//             <section className="py-16 bg-emerald-50">
//                 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
//                         Why Sell Gold Bars to BRM Metals?
//                     </h2>

//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
//                         <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
//                             <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                                 <Scale className="w-8 h-8 text-amber-600" />
//                             </div>
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 Best Market Prices
//                             </h3>
//                             <p className="text-emerald-700">
//                                 We pay LBMA spot price plus premium for investment-grade gold bars.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
//                             <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                                 <Package className="w-8 h-8 text-amber-600" />
//                             </div>
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 Secure Collection
//                             </h3>
//                             <p className="text-emerald-700">
//                                 Free fully insured collection for bars over £5,000 value.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
//                             <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                                 <Shield className="w-8 h-8 text-amber-600" />
//                             </div>
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 Professional Service
//                             </h3>
//                             <p className="text-emerald-700">
//                                 Expert valuation and same-day payment for verified bars.
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Calculator Section */}
//             <section id="calculator" className="py-16 bg-white">
//                 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <div className="text-center mb-12">
//                         <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-4">
//                             Gold Bar Calculator
//                         </h2>
//                         <p className="text-lg text-emerald-700 max-w-3xl mx-auto">
//                             Enter the quantity of your gold bars to get an instant guaranteed price quote. Prices are based on current LBMA rates.
//                         </p>
//                     </div>

//                     <div className="space-y-6 mb-12">
//                         {goldBarsSections.map((section) => (
//                             <div key={section.id} className="bg-white rounded-lg shadow-lg border border-emerald-100">
//                                 <button
//                                     type="button"
//                                     onClick={() => toggleSection(section.id)}
//                                     className="w-full px-6 py-4 flex items-center justify-between hover:bg-emerald-50 transition-colors cursor-pointer"
//                                 >
//                                     <h3 className="text-lg font-semibold text-emerald-900">
//                                         {section.title}
//                                     </h3>
//                                     <ChevronDown
//                                         className={`w-5 h-5 text-emerald-600 transition-transform ${
//                                             expandedSections.has(section.id) ? 'rotate-180' : ''
//                                         }`}
//                                     />
//                                 </button>

//                                 {expandedSections.has(section.id) && (
//                                     <div className="border-t border-emerald-100 p-6">
//                                         <div className="overflow-x-auto">
//     <table className="w-full text-sm">
//         <thead>
//             <tr className="bg-emerald-800 text-white">
//                 <th className="text-left py-3 px-4 font-medium">Gold Bar</th>
//                 <th className="text-right py-3 px-4 font-medium w-32">Price</th>
//                 <th className="text-right py-3 px-4 font-medium w-40">Qty</th>
//                 <th className="text-right py-3 px-4 font-medium w-32">Total</th>
//             </tr>
//         </thead>
//         <tbody>
//             {section.rows.map((row, index) => (
//                 <tr 
//                     key={row.id} 
//                     className={`${index % 2 === 0 ? 'bg-white' : 'bg-emerald-50'} border-b border-emerald-100`}
//                 >
//                     <td className="py-3 px-4 text-emerald-900 font-medium">
//                         {row.name}
//                     </td>
//                     <td className="text-right py-3 px-4 text-amber-600 font-bold">
//                         {formatPrice(row.price)}
//                     </td>
//                     <td className="text-right py-3 px-4">
//                         <input
//                             type="number"
//                             min="0"
//                             step="1"
//                             value={rowValues[row.id] || ''}
//                             onChange={(e) => updateValue(row.id, e.target.value)}
//                             className="w-20 px-3 py-2 rounded border border-emerald-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-right text-emerald-900 font-medium"
//                             placeholder="0"
//                         />
//                     </td>
//                     <td className="text-right py-3 px-4 font-bold text-emerald-900">
//                         {formatPrice(calculateTotal(row.id, rowValues[row.id] || ''))}
//                     </td>
//                 </tr>
//             ))}
//         </tbody>
//     </table>
// </div>
//                                     </div>
//                                 )}
//                             </div>
//                         ))}
//                     </div>

//                     {/* Total Section */}
//                     <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg p-8 shadow-lg border border-amber-400 mb-8">
//                         <div className="text-center">
//                             <h3 className="text-lg font-medium text-white mb-3">
//                                 Total Estimated Value
//                             </h3>
//                             <div className="text-5xl font-bold text-white">
//                                 {formatPrice(totalPrice)}
//                             </div>
//                             <p className="text-amber-100 text-sm mt-2">
//                                 Guaranteed price for 7 days. No obligation to sell.
//                             </p>
//                         </div>
//                     </div>

//                     {/* Action Buttons */}
//                     <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
//                         <Button
//                             variant="outline"
//                             style={{
//                                 borderColor: '#d4af37',
//                                 color: '#1a472a'
//                             }}
//                             onClick={() => router.push('/sell/process')}
//                             className="flex items-center"
//                         >
//                             <FileText className="w-4 h-4 mr-2" />
//                             How It Works
//                         </Button>
//                         <Button
//                             size="lg"
//                             style={{
//                                 backgroundColor: '#d4af37',
//                                 color: '#1a472a'
//                             }}
//                             className="hover:bg-amber-500 shadow-lg px-8 flex items-center"
//                             onClick={handleProceed}
//                             disabled={totalPrice === 0}
//                         >
//                             Continue to Sell
//                             <ArrowRight className="w-5 h-5 ml-2" />
//                         </Button>
//                     </div>
//                 </div>
//             </section>

//           {/* Bars We Buy */}
// <section className="py-20 relative">
//     {/* Container background matching previous sections */}
//     <div className="absolute inset-0">
//         <div 
//             className="absolute inset-0 bg-cover bg-center opacity-5"
//             style={{
//                 backgroundImage: 'url(/gold-texture-bg.jpg)',
//                 backgroundBlendMode: 'overlay'
//             }}
//         ></div>
//         <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white/95 to-white"></div>
//     </div>

//     <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//         <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-12 text-center">
//             Gold Bars We Buy
//         </h2>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {[
//                 { 
//                     name: '1g - 20g Bars', 
//                     weight: 'Small bars', 
//                     price: 'From £97.23',
//                     image: '/card_gold_bars.webp'
//                 },
//                 { 
//                     name: '50g - 100g Bars', 
//                     weight: 'Medium bars', 
//                     price: 'From £4,861.27',
//                     image: '/card_gold_bars.webp'
//                 },
//                 { 
//                     name: '250g - 500g Bars', 
//                     weight: 'Large bars', 
//                     price: 'From £24,306.33',
//                     image: '/card_gold_bars.webp'
//                 },
//                 { 
//                     name: '1kg Bars', 
//                     weight: 'Kilogram bars', 
//                     price: 'From £97,225.33',
//                     image: '/card_gold_bars.webp'
//                 },
//                 { 
//                     name: 'PAMP Suisse', 
//                     weight: 'Investment grade', 
//                     price: 'Premium prices',
//                     image: '/card_gold_bars.webp'
//                 },
//                 { 
//                     name: 'Royal Mint', 
//                     weight: 'UK minted', 
//                     price: 'Premium prices',
//                     image: '/card_gold_bars.webp'
//                 },
//                 { 
//                     name: 'Perth Mint', 
//                     weight: 'Australian mint', 
//                     price: 'Premium prices',
//                     image: '/card_gold_bars.webp'
//                 },
//                 { 
//                     name: 'Credit Suisse', 
//                     weight: 'Swiss refined', 
//                     price: 'Premium prices',
//                     image: '/card_gold_bars.webp'
//                 },
//             ].map((bar, index) => (
//                 <div key={index} className="group relative rounded-xl shadow-md border border-emerald-200/80 hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden">
//                     {/* Background Image with Overlay */}
//                     <div className="absolute inset-0">
//                         <div 
//                             className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
//                             style={{
//                                 backgroundImage: `url(${bar.image})`,
//                                 opacity: '0.4'
//                             }}
//                         ></div><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
//                         {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
//                     </div>
                    
//                     <div className="relative p-8 h-full flex flex-col items-center text-center min-h-[220px]">
//                         <div className="flex-1 flex flex-col justify-center">
//                             <h3 className="text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-2">
//                                 {bar.name}
//                             </h3>
//                             <p className="text-white/90 text-sm drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)] mb-3">
//                                 {bar.weight}
//                             </p>
//                             <p className="text-amber-200 font-semibold text-lg drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
//                                 {bar.price}
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             ))}
//         </div>
//     </div>
// </section>

//             {/* Process Section */}
//             <section className="py-16 bg-white">
//                 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
//                         How to Sell Your Gold Bars
//                     </h2>

//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                         <div className="text-center">
//                             <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                                 <span className="text-3xl font-bold text-amber-600">1</span>
//                             </div>
//                             <h3 className="text-xl font-bold text-emerald-900 mb-4">Get Your Quote</h3>
//                             <p className="text-emerald-700">
//                                 Use our calculator to get an instant guaranteed price for your gold bars.
//                             </p>
//                         </div>

//                         <div className="text-center">
//                             <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                                 <span className="text-3xl font-bold text-amber-600">2</span>
//                             </div>
//                             <h3 className="text-xl font-bold text-emerald-900 mb-4">Secure Delivery</h3>
//                             <p className="text-emerald-700">
//                                 Use our free insured delivery or arrange secure collection for high-value bars.
//                             </p>
//                         </div>

//                         <div className="text-center">
//                             <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                                 <span className="text-3xl font-bold text-amber-600">3</span>
//                             </div>
//                             <h3 className="text-xl font-bold text-emerald-900 mb-4">Verification & Payment</h3>
//                             <p className="text-emerald-700">
//                                 Bars are verified for authenticity and weight, with same-day payment.
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* FAQ Section */}
//             <section className="py-16 bg-emerald-50">
//                 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
//                         Frequently Asked Questions
//                     </h2>

//                     <div className="space-y-6 max-w-4xl mx-auto">
//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 Do branded bars get better prices?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 Yes, recognized brands like PAMP Suisse, Royal Mint, and Perth Mint often attract premium prices due to their guaranteed purity, reputation, and easier resale value.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 What if my bars are out of their packaging?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 We still buy gold bars without original packaging. They will be tested for purity and weighed. The price may be slightly lower than sealed bars but still based on gold content.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 How do you verify gold bars?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 We use X-ray fluorescence (XRF) testing to verify purity, precision scales for weight verification, and visual inspection for authenticity marks and serial numbers.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 Is there a minimum or maximum amount I can sell?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 No minimum - we buy from 1g upwards. For bars over £50,000, we recommend arranging a secure collection or visiting our London office for in-person verification.
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>
//         </MainLayout>
//     );
// }