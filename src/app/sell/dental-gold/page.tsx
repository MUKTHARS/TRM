'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight, FileText, Activity, Beaker, Shield } from 'lucide-react';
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

const dentalGoldSections: Section[] = [
    {
        id: 'dental-gold-types',
        title: 'Dental Gold Types',
        rows: [
            { id: 'crowns-bridges', name: 'Gold Crowns & Bridges', pricePerGram: 65.50, weight: '' },
            { id: 'inlays-onlays', name: 'Gold Inlays & Onlays', pricePerGram: 65.50, weight: '' },
            { id: 'dentures', name: 'Gold Dentures', pricePerGram: 60.00, weight: '' },
            { id: 'implants', name: 'Gold Implants', pricePerGram: 70.00, weight: '' },
            { id: 'orthodontic', name: 'Orthodontic Gold', pricePerGram: 55.00, weight: '' }
        ]
    },
    {
        id: 'dental-alloys',
        title: 'Dental Alloys',
        rows: [
            { id: 'high-noble', name: 'High Noble Alloy (Gold > 60%)', pricePerGram: 65.50, weight: '' },
            { id: 'noble-alloy', name: 'Noble Alloy (Gold 25-60%)', pricePerGram: 45.00, weight: '' },
            { id: 'predominantly-base', name: 'Predominantly Base Metal', pricePerGram: 20.00, weight: '' },
            { id: 'porcelain-fused', name: 'Porcelain-Fused-to-Metal', pricePerGram: 40.00, weight: '' }
        ]
    },
    {
        id: 'dental-scrap',
        title: 'Dental Scrap Categories',
        rows: [
            { id: 'clean-gold', name: 'Clean Dental Gold (No Porcelain)', pricePerGram: 68.00, weight: '' },
            { id: 'porcelain-gold', name: 'Gold with Porcelain', pricePerGram: 45.00, weight: '' },
            { id: 'mixed-dental', name: 'Mixed Dental Scrap', pricePerGram: 35.00, weight: '' },
            { id: 'dental-sweeps', name: 'Dental Laboratory Sweeps', pricePerGram: 25.00, weight: '' }
        ]
    }
];

export default function SellDentalGold() {
    const { formatPrice } = useCurrencyStore();
    const router = useRouter();
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['dental-gold-types']));
    const [rowValues, setRowValues] = useState<Record<string, string>>({});

    const calculateTotal = (rowId: string, value: string): number => {
        const numValue = parseFloat(value) || 0;
        if (numValue <= 0) return 0;

        const allRows = dentalGoldSections.flatMap(sec => 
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
            toast.error('Please add at least one dental gold item with weight');
            return;
        }

        const allRows = dentalGoldSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id }))
        );

        const items = Object.entries(rowValues)
            .filter(([_, value]) => parseFloat(value) > 0)
            .map(([rowId, value]) => {
                const row = allRows.find(r => r.id === rowId);
                const numValue = parseFloat(value);
                const total = calculateTotal(rowId, value);

                let purity = 'Unknown';
                if (row?.name.includes('High Noble')) purity = '>60%';
                else if (row?.name.includes('Noble Alloy')) purity = '25-60%';
                else if (row?.name.includes('Clean')) purity = 'High';
                else if (row?.name.includes('Porcelain')) purity = 'Medium';

                return {
                    metalType: 'Gold',
                    form: 'Dental',
                    condition: 'Used',
                    weight: numValue,
                    purity: purity,
                    quantity: 1,
                    estimatedValue: total,
                    description: row?.name
                };
            });

        sessionStorage.setItem('sellRequestData', JSON.stringify({
            totalValue: totalPrice,
            items,
            itemType: 'dental-gold'
        }));

        router.push('/sell/request');
    };

    return (
        <MainLayout>
            {/* Hero Banner */}
            <section className="relative w-full min-h-[500px] bg-cover bg-center flex items-center"
                style={{
                    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(/sell_dental_gold.avif)',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover'
                }}
            >
                <div className="relative max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                            Sell Dental Gold
                        </h1>
                        <p className="text-2xl text-white mb-8 leading-relaxed">
                            Get paid for old dental crowns, bridges, dentures, and dental scrap. We buy all types of dental gold from dentists, dental labs, and individuals. Discreet and professional service.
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

            {/* Why Sell Dental Gold to Us */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Why Sell Dental Gold to BRM Metals?
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Activity className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Dental Specialists
                            </h3>
                            <p className="text-lg text-emerald-700">
                                We understand dental alloys and pay optimal prices for dental gold.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Beaker className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Accurate Assaying
                            </h3>
                            <p className="text-lg text-emerald-700">
                                Professional testing to determine exact gold content in dental alloys.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Discreet Service
                            </h3>
                            <p className="text-lg text-emerald-700">
                                Confidential and professional handling of dental materials.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Calculator Section */}
            <section id="calculator" className="py-16 bg-white">
                <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-4">
                            Dental Gold Calculator
                        </h2>
                        <p className="text-xl text-emerald-700 max-w-3xl mx-auto">
                            Enter the weight of your dental gold items to get an instant price quote. Dental gold typically contains 40-80% gold mixed with other metals.
                        </p>
                    </div>

                    <div className="space-y-6 mb-12">
                        {dentalGoldSections.map((section) => (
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
    <table className="w-full text-lg">
        <thead>
            <tr className="bg-emerald-800 text-white">
                <th className="text-left py-3 px-4 font-medium">Dental Gold Type</th>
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

                    {/* Important Note */}
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-8">
                        <h3 className="text-xl font-semibold text-amber-800 mb-3">Important Information</h3>
                        <ul className="space-y-2 text-amber-700 text-base">
                            <li>• Dental gold is typically 40-80% pure gold mixed with palladium, platinum, or silver</li>
                            <li>• Porcelain-fused crowns require additional processing - lower price per gram</li>
                            <li>• Clean dental gold (no porcelain) receives highest prices</li>
                            <li>• Final price determined after chemical assay testing</li>
                        </ul>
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
                            <p className="text-amber-100 text-sm mt-2">
                                Based on estimated gold content. Final price after assay testing.
                            </p>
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

           {/* Dental Items We Buy */}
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

    <div className="relative max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-12 text-center">
            Dental Gold We Buy
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
                { 
                    name: 'Gold Crowns', 
                    desc: 'Single and multiple unit crowns',
                    image: '/dental_gold/gold_crowns.webp'
                },
                { 
                    name: 'Bridges', 
                    desc: 'Fixed dental bridges of all sizes',
                    image: '/dental_gold/bridges.jpg'
                },
                { 
                    name: 'Inlays/Onlays', 
                    desc: 'Gold fillings and restorations',
                    image: '/dental_gold/inlayes.jpg'
                },
                { 
                    name: 'Dentures', 
                    desc: 'Full and partial gold dentures',
                    image: '/dental_gold/dentures.jpg'
                },
                { 
                    name: 'Implants', 
                    desc: 'Gold implant components',
                    image: '/dental_gold/implant.webp'
                },
                { 
                    name: 'Orthodontic', 
                    desc: 'Gold wires, brackets, bands',
                    image: '/dental_gold/orthodonic.webp'
                },
                { 
                    name: 'Dental Scrap', 
                    desc: 'Mixed dental laboratory scrap',
                    image: '/dental_gold/dental_scrap.webp'
                },
                { 
                    name: 'Porcelain-Fused', 
                    desc: 'PFM crowns and bridges',
                    image: '/dental_gold/porslein.webp'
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
                <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        How to Sell Dental Gold
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">1</span>
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-4">Collect & Weigh</h3>
                            <p className="text-base text-emerald-700">
                                Collect old dental work and weigh it. Even small amounts are valuable.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">2</span>
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-4">Get Quote</h3>
                            <p className="text-base text-emerald-700">
                                Use our calculator for an estimate based on dental gold type.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">3</span>
                            </div>
                            <h3 className="text-2xl font-bold text-emerald-900 mb-4">Assay & Payment</h3>
                            <p className="text-base text-emerald-700">
                                We assay to determine exact gold content and pay same day.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Frequently Asked Questions
                    </h2>

                    <div className="space-y-6 max-w-4xl mx-auto">
                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                How pure is dental gold?
                            </h3>
                            <p className="text-base text-emerald-700">
                                Dental gold is typically 40-80% pure gold. The rest is usually palladium, platinum, silver, or base metals to provide strength and durability. We assay each batch to determine exact gold content.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Do you buy porcelain-fused-to-metal (PFM) crowns?
                            </h3>
                            <p className="text-base text-emerald-700">
                                Yes, but at a lower price per gram due to the extra processing required to separate the porcelain from the metal. Clean gold (no porcelain) receives the highest prices.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                Is it legal to sell dental gold?
                            </h3>
                            <p className="text-base text-emerald-700">
                                Yes, it's completely legal to sell dental gold from your own dental work. Dentists and dental labs also regularly sell dental scrap. We maintain complete discretion and professionalism.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-2xl font-bold text-emerald-900 mb-3">
                                How do you determine the price for dental gold?
                            </h3>
                            <p className="text-base text-emerald-700">
                                We use chemical assay testing to determine exact gold content. The price is based on current gold prices multiplied by the actual gold weight (after determining purity percentage).
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}