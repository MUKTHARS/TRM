'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight, FileText, Shield, Truck, Clock, CheckCircle } from 'lucide-react';
import { useCurrencyStore } from '@/store/currency';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface CalculatorRow {
    id: string;
    name: string;
    price: number;
    quantity?: string;
    weight?: string;
}

interface Section {
    id: string;
    title: string;
    type: 'quantity' | 'weight';
    rows: CalculatorRow[];
}

const goldCoinsSections: Section[] = [
    {
        id: 'gold-coins',
        title: 'Gold Coins',
        type: 'quantity',
        rows: [
            { id: 'gsc', name: 'Gold Sovereign - Mixed Years', price: 718.09, quantity: '' },
            { id: 'ghs', name: 'Gold Half Sovereign', price: 355.34, quantity: '' },
            { id: 'gk1oz', name: '1 Oz Gold Krugerrand (Random Year)', price: 3021.75, quantity: '' },
            { id: 'gk05oz', name: '1/2 Oz Gold Krugerrand (Mixed Years)', price: 1510.43, quantity: '' },
            { id: 'gk025oz', name: '1/4 Oz Gold Krugerrand', price: 755.22, quantity: '' },
            { id: 'gk01oz', name: '1/10 Oz Gold Krugerrand', price: 301.91, quantity: '' },
            { id: 'gb1oz', name: '1 Oz Gold Britannia', price: 3055.20, quantity: '' },
            { id: 'gb1oz2012', name: '1 Oz Gold Britannia - Pre 2012', price: 3021.75, quantity: '' },
            { id: 'gb05oz24', name: '1/2 Oz Gold Britannia - 24ct version', price: 1511.85, quantity: '' },
            { id: 'gb025oz', name: '1/4 Oz Gold Britannia Mixed Dates', price: 755.44, quantity: '' },
            { id: 'gb01oz', name: '1/10 Oz Gold Britannia', price: 305.52, quantity: '' },
            { id: 'gn1oz', name: '1 Oz Gold Nugget (Mixed Years)', price: 3023.71, quantity: '' },
            { id: 'gm1oz', name: '1 Oz Gold Maple (Mixed Years)', price: 3023.71, quantity: '' },
            { id: 'gp1oz', name: '1 Oz Gold Panda', price: 3023.71, quantity: '' },
            { id: 'gap1oz', name: '1 Oz Austrian Philharmonic', price: 3023.71, quantity: '' },
            { id: 'gmxp', name: 'Mexican Gold 50 Pesos', price: 3228.44, quantity: '' },
            { id: 'amge', name: 'American $20 Gold Eagle Liberty Head', price: 2895.61, quantity: '' },
            { id: 'amd', name: 'American Dollar Gold', price: 3021.75, quantity: '' },
            { id: 'sf20', name: '20 Swiss Franc Gold Coin', price: 558.51, quantity: '' },
            { id: 'fr20', name: 'French 20 Francs', price: 558.51, quantity: '' }
        ]
    },
    {
        id: 'gold-bars',
        title: 'Gold Bars',
        type: 'quantity',
        rows: [
            { id: 'gb1g', name: '1g Gold Bar', price: 97.23, quantity: '' },
            { id: 'gb2g', name: '2g Gold Bar', price: 194.45, quantity: '' },
            { id: 'gb25g', name: '2.5g Gold Bar', price: 243.06, quantity: '' },
            { id: 'gb5g', name: '5g Gold Bar', price: 486.13, quantity: '' },
            { id: 'gb10g', name: '10g Gold Bar', price: 972.25, quantity: '' },
            { id: 'gb20g', name: '20g Gold Bar', price: 1944.51, quantity: '' },
            { id: 'gb50g', name: '50g Gold Bar', price: 4861.27, quantity: '' },
            { id: 'gb100g', name: '100g Gold Bar', price: 9722.53, quantity: '' },
            { id: 'gb250g', name: '250g Gold Bar', price: 24306.33, quantity: '' },
            { id: 'gb500g', name: '500g Gold Bar', price: 48612.66, quantity: '' },
            { id: 'gb1000g', name: '1000g Gold Bar', price: 97225.33, quantity: '' },
            { id: 'gb05oz', name: '1/2 Oz Gold Bar', price: 1511.85, quantity: '' },
            { id: 'gb1oz', name: '1 Oz Gold Bar', price: 3023.71, quantity: '' }
        ]
    },
    {
        id: 'special-coins',
        title: 'Special & Rare Coins',
        type: 'weight',
        rows: [
            { id: 'rare-sovereign', name: 'Rare Sovereign (by weight)', price: 750.00, weight: '' },
            { id: 'proof-coins', name: 'Proof Coins (by weight)', price: 800.00, weight: '' },
            { id: 'collector-coins', name: 'Collector Coins (by weight)', price: 850.00, weight: '' },
            { id: 'numismatic', name: 'Numismatic Coins (by weight)', price: 900.00, weight: '' }
        ]
    }
];

export default function SellGoldCoins() {
    const { formatPrice } = useCurrencyStore();
    const router = useRouter();
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['gold-coins']));
    const [rowValues, setRowValues] = useState<Record<string, string>>({});

    const calculateTotal = (rowId: string, value: string): number => {
        const numValue = parseFloat(value) || 0;
        if (numValue <= 0) return 0;

        const allRows = goldCoinsSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type }))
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
            toast.error('Please add at least one item with quantity/weight');
            return;
        }

        const allRows = goldCoinsSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type }))
        );

        const items = Object.entries(rowValues)
            .filter(([_, value]) => parseFloat(value) > 0)
            .map(([rowId, value]) => {
                const row = allRows.find(r => r.id === rowId);
                const numValue = parseFloat(value);
                const total = calculateTotal(rowId, value);

                let metalType = 'Gold';
                let form = 'Coin';
                if (row?.sectionId.includes('bars')) form = 'Bar';
                if (row?.sectionId.includes('special')) form = 'Special Coin';

                return {
                    metalType,
                    form,
                    condition: 'Average',
                    weight: row?.type === 'weight' ? numValue : 0,
                    purity: '999+',
                    quantity: row?.type === 'quantity' ? numValue : 1,
                    estimatedValue: total,
                    description: row?.name
                };
            });

        sessionStorage.setItem('sellRequestData', JSON.stringify({
            totalValue: totalPrice,
            items,
            itemType: 'gold-coins'
        }));

        router.push('/sell/request');
    };

    return (
        <MainLayout>
            {/* Hero Banner - Full Width */}
            <section 
                className="relative w-full min-h-[600px] bg-cover bg-center flex items-center"
                style={{
                    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/sell_gold_coins.avif)',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                    backgroundAttachment: 'fixed'
                }}
            >
                <div className="absolute inset-0 bg-black/45"></div>
                <div className="relative w-full px-4 sm:px-6 lg:px-8 py-24">
                    <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-4xl">
                            <h1 className="text-5xl md:text-6xl lg:text-6xl font-bold mb-8 text-white leading-tight">
                                Sell Gold Coins
                            </h1>
                            <p className="text-2xl text-white mb-12 leading-relaxed max-w-5xl">
                                Get top prices for your gold coins. We buy all types of gold coins including Sovereigns, Britannias, Krugerrands, and more. Instant valuations and same-day payments.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Sell Gold Coins to Us - Full Width */}
            <section className="py-20 relative">
                {/* Container background matching the services section */}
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
                    <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-4xl font-bold text-emerald-900 mb-16 text-center">
                            Why Sell Gold Coins to Titan Forge Metals?
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-16">
                            {/* Trusted & Secure Card */}
                            <div className="group relative rounded-xl shadow-lg border border-gray-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-96">
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/cards_coin.webp)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>

                                    {/* <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div> */}
                                </div>
                                
                                <div className="relative p-10 h-full flex flex-col items-center text-center justify-center">
                                    <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-6">
                                        Trusted & Secure
                                    </h3>
                                    <p className="text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] text-xl leading-relaxed">
                                        Thousands of 5-star reviews. Fully insured service with CCTV surveillance at our Titan Forge Metals facility.
                                    </p>
                                </div>
                            </div>

                            {/* Free Insured Delivery Card */}
                            <div className="group relative rounded-xl shadow-lg border border-gray-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-96">
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/cards_coin.webp)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>

                                    {/* <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div> */}
                                </div>
                                
                                <div className="relative p-10 h-full flex flex-col items-center text-center justify-center">
                                    <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-6">
                                        Free Insured Delivery
                                    </h3>
                                    <p className="text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] text-xl leading-relaxed">
                                        Free fully insured postage packs. Tracked and secure delivery to our London office.
                                    </p>
                                </div>
                            </div>

                            {/* Same-Day Payment Card */}
                            <div className="group relative rounded-xl shadow-lg border border-gray-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-96">
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/cards_coin.webp)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>

                                    {/* <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div> */}
                                </div>
                                
                                <div className="relative p-10 h-full flex flex-col items-center text-center justify-center">
                                    <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-6">
                                        Same-Day Payment
                                    </h3>
                                    <p className="text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] text-xl leading-relaxed">
                                        Receive payment the same day via Faster Payments once your coins are verified.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Calculator Section - Full Width */}
            <section id="calculator" className="py-20 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl md:text-4xl font-bold text-emerald-900 mb-8">
                                Gold Coin Calculator
                            </h2>
                            <p className="text-xl text-emerald-700 max-w-4xl mx-auto">
                                Enter the quantity of your gold coins and bars to get an instant guaranteed price quote. Prices are updated daily based on LBMA rates.
                            </p>
                        </div>

                        <div className="space-y-8 mb-16">
                            {goldCoinsSections.map((section) => (
                                <div key={section.id} className="bg-white rounded-xl shadow-xl border border-emerald-100 hover:shadow-2xl transition-shadow">
                                    {/* Section Header */}
                                    <button
                                        type="button"
                                        onClick={() => toggleSection(section.id)}
                                        className="w-full px-8 py-6 flex items-center justify-between hover:bg-emerald-50 transition-colors cursor-pointer rounded-t-xl"
                                    >
                                        <h3 className="text-2xl font-bold text-emerald-900">
                                            {section.title}
                                        </h3>
                                        <ChevronDown
                                            className={`w-6 h-6 text-emerald-600 transition-transform ${
                                                expandedSections.has(section.id) ? 'rotate-180' : ''
                                            }`}
                                        />
                                    </button>

                                    {/* Section Content */}
                                    {expandedSections.has(section.id) && (
                                        <div className="border-t border-emerald-100 p-8">
                                           <div className="overflow-x-auto">
                                                <table className="w-full text-lg">
                                                    <thead>
                                                        <tr className="bg-emerald-800 text-white">
                                                            <th className="text-left py-4 px-6 font-bold text-lg">Item</th>
                                                            <th className="text-right py-4 px-6 font-bold text-lg w-40">Price</th>
                                                            <th className="text-right py-4 px-6 font-bold text-lg w-48">Qty</th>
                                                            <th className="text-right py-4 px-6 font-bold text-lg w-40">Total</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {section.rows.map((row, index) => (
                                                            <tr 
                                                                key={row.id} 
                                                                className={`${index % 2 === 0 ? 'bg-white' : 'bg-emerald-50'} border-b border-emerald-100`}
                                                            >
                                                                <td className="py-4 px-6 text-emerald-900 font-semibold text-base">
                                                                    {row.name}
                                                                </td>
                                                                <td className="text-right py-4 px-6 text-amber-600 font-bold text-lg">
                                                                    {formatPrice(row.price)}
                                                                </td>
                                                                <td className="text-right py-4 px-6">
                                                                    <input
                                                                        type="number"
                                                                        min="0"
                                                                        step="1"
                                                                        value={rowValues[row.id] || ''}
                                                                        onChange={(e) => updateValue(row.id, e.target.value)}
                                                                        className="w-24 px-4 py-3 rounded-xl border border-emerald-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500 text-right text-emerald-900 font-bold text-lg"
                                                                        placeholder="0"
                                                                    />
                                                                </td>
                                                                <td className="text-right py-4 px-6 font-bold text-emerald-900 text-base">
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
                        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-10 shadow-2xl border border-amber-400 mb-12">
                            <div className="text-center">
                                <h3 className="text-2xl font-bold text-white mb-6">
                                    Total Estimated Value
                                </h3>
                                <div className="text-6xl font-bold text-white mb-4">
                                    {formatPrice(totalPrice)}
                                </div>
                                {/* <p className="text-amber-100 text-xl mt-4">
                                    Guaranteed price for 7 days. No obligation to sell.
                                </p> */}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
                            <Button
                                variant="outline"
                                style={{
                                    borderColor: '#d4af37',
                                    color: '#1a472a'
                                }}
                                onClick={() => router.push('/sell/process')}
                                className="flex items-center px-10 py-6 text-lg"
                            >
                                <FileText className="w-5 h-5 mr-3" />
                                How It Works
                            </Button>
                            <Button
                                size="lg"
                                style={{
                                    backgroundColor: '#d4af37',
                                    color: '#1a472a'
                                }}
                                className="hover:bg-amber-500 shadow-lg px-12 py-6 text-lg flex items-center"
                                onClick={handleProceed}
                                disabled={totalPrice === 0}
                            >
                                Continue to Sell
                                <ArrowRight className="w-6 h-6 ml-3" />
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Coins We Buy - Full Width */}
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
                    <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-4xl font-bold text-emerald-900 mb-16 text-center">
                            Gold Coins We Buy
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                            {[
                                { 
                                    name: 'Gold Sovereigns', 
                                    price: 'From £718.09', 
                                    image: '/gold_soverig.webp'
                                },
                                { 
                                    name: 'Gold Britannias', 
                                    price: 'From £3,055.20', 
                                    image: '/gold_brittania.jpg'
                                },
                                { 
                                    name: 'Gold Krugerrands', 
                                    price: 'From £3,021.75', 
                                    image: '/gold_krugerrands.jpg'
                                },
                                { 
                                    name: 'Gold Maple Leafs', 
                                    price: 'From £3,023.71', 
                                    image: '/gold_mapples.webp'
                                },
                                { 
                                    name: 'Gold American Eagles', 
                                    price: 'From £2,895.61', 
                                    image: '/gold_american_eagles.webp'
                                },
                                { 
                                    name: 'Gold Philharmonics', 
                                    price: 'From £3,023.71', 
                                    image: '/gold_philharmonics.jpg'
                                },
                                { 
                                    name: 'Gold Pandas', 
                                    price: 'From £3,023.71', 
                                    image: '/gold_pandas.jpeg'
                                },
                                { 
                                    name: 'Gold Nuggets', 
                                    price: 'From £3,023.71', 
                                    image: '/gold_nuggets.webp'
                                },
                            ].map((coin, index) => (
                                <div key={index} className="group relative rounded-xl shadow-lg border border-gray-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-80">
                                    {/* Background Image with Overlay */}
                                    <div className="absolute inset-0">
                                        <div 
                                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                            style={{
                                                backgroundImage: `url(${coin.image})`,
                                                // opacity: '0.4'
                                            }}
                                        ></div>
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                    </div>
                                    
                                    <div className="relative p-8 h-full flex flex-col items-center text-center justify-center">
                                        <div className="flex-1 flex flex-col justify-center">
                                            <h3 className="text-2xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-4">
                                                {coin.name}
                                            </h3>
                                            <p className="text-amber-200 font-bold text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                                {coin.price}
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
            <section className="py-20 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-4xl font-bold text-emerald-900 mb-16 text-center">
                            How to Sell Your Gold Coins
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            <div className="text-center">
                                <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-8">
                                    <span className="text-4xl font-bold text-amber-600">1</span>
                                </div>
                                <h3 className="text-3xl font-bold text-emerald-900 mb-6">Get Your Quote</h3>
                                <p className="text-2xl text-emerald-700 leading-relaxed">
                                    Use our calculator above to get an instant guaranteed price for your gold coins.
                                </p>
                            </div>

                            <div className="text-center">
                                <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-8">
                                    <span className="text-4xl font-bold text-amber-600">2</span>
                                </div>
                                <h3 className="text-3xl font-bold text-emerald-900 mb-6">Send Your Coins</h3>
                                <p className="text-2xl text-emerald-700 leading-relaxed">
                                    Use our free insured postage pack or visit us in Titan Forge Metals, London.
                                </p>
                            </div>

                            <div className="text-center">
                                <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-8">
                                    <span className="text-4xl font-bold text-amber-600">3</span>
                                </div>
                                <h3 className="text-3xl font-bold text-emerald-900 mb-6">Get Paid</h3>
                                <p className="text-2xl text-emerald-700 leading-relaxed">
                                    Receive same-day payment via Faster Payments once verification is complete.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section - Full Width */}
            <section className="py-20 bg-emerald-50">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-4xl font-bold text-emerald-900 mb-16 text-center">
                            Frequently Asked Questions
                        </h2>

                        <div className="space-y-8 max-w-5xl mx-auto">
                            <div className="bg-white rounded-2xl shadow-xl p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-6">
                                    Do you pay more for gold coins than scrap gold?
                                </h3>
                                <p className="text-xl text-emerald-700 leading-relaxed">
                                    Yes, gold coins typically attract higher prices than scrap gold due to their purity (usually 22ct or 24ct) and investment value. We price coins based on LBMA rates plus a premium for their condition and collectability.
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl shadow-xl p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-6">
                                    How do I send my gold coins to you?
                                </h3>
                                <p className="text-xl text-emerald-700 leading-relaxed">
                                    We provide free fully insured postage packs for items valued up to £2,500. For higher values, we recommend splitting into multiple packs or visiting our London office. All shipments are tracked and fully insured.
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl shadow-xl p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-6">
                                    How quickly will I get paid?
                                </h3>
                                <p className="text-xl text-emerald-700 leading-relaxed">
                                    We aim to make same-day payments via Faster Payments once your coins have been verified. Verification usually takes 1-2 hours after receipt, and payments are typically in your bank account within 2 hours.
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl shadow-xl p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-6">
                                    What if I have rare or collectible coins?
                                </h3>
                                <p className="text-xl text-emerald-700 leading-relaxed">
                                    For rare or collectible coins, we offer special pricing based on numismatic value. Please contact us directly for rare coins, proof sets, or coins with historical significance as they may be worth more than their gold content.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits Section - Full Width 
            <section className="py-20 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-12 shadow-2xl">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                                <div className="text-center">
                                    <CheckCircle className="w-16 h-16 text-amber-400 mx-auto mb-6" />
                                    <h3 className="text-2xl font-bold text-white mb-4">No Hidden Fees</h3>
                                    <p className="text-emerald-100 text-lg">The price you see is the price you get</p>
                                </div>
                                <div className="text-center">
                                    <CheckCircle className="w-16 h-16 text-amber-400 mx-auto mb-6" />
                                    <h3 className="text-2xl font-bold text-white mb-4">7-Day Price Lock</h3>
                                    <p className="text-emerald-100 text-lg">Your price is guaranteed for 7 days</p>
                                </div>
                                <div className="text-center">
                                    <CheckCircle className="w-16 h-16 text-amber-400 mx-auto mb-6" />
                                    <h3 className="text-2xl font-bold text-white mb-4">Fully Insured</h3>
                                    <p className="text-emerald-100 text-lg">Your coins are insured up to £2,500</p>
                                </div>
                                <div className="text-center">
                                    <CheckCircle className="w-16 h-16 text-amber-400 mx-auto mb-6" />
                                    <h3 className="text-2xl font-bold text-white mb-4">Same-Day Payment</h3>
                                    <p className="text-emerald-100 text-lg">Fast payment via Faster Payments</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>*/}
        </MainLayout>
    );
}


// 'use client';

// import React, { useState, useMemo } from 'react';
// import { useRouter } from 'next/navigation';
// import { ChevronDown, ArrowRight, FileText, Shield, Truck, Clock, CheckCircle } from 'lucide-react';
// import { useCurrencyStore } from '@/store/currency';
// import MainLayout from '@/components/layout/main-layout';
// import { Button } from '@/components/ui/button';
// import { toast } from 'react-hot-toast';

// interface CalculatorRow {
//     id: string;
//     name: string;
//     price: number;
//     quantity?: string;
//     weight?: string;
// }

// interface Section {
//     id: string;
//     title: string;
//     type: 'quantity' | 'weight';
//     rows: CalculatorRow[];
// }

// const goldCoinsSections: Section[] = [
//     {
//         id: 'gold-coins',
//         title: 'Gold Coins',
//         type: 'quantity',
//         rows: [
//             { id: 'gsc', name: 'Gold Sovereign - Mixed Years', price: 718.09, quantity: '' },
//             { id: 'ghs', name: 'Gold Half Sovereign', price: 355.34, quantity: '' },
//             { id: 'gk1oz', name: '1 Oz Gold Krugerrand (Random Year)', price: 3021.75, quantity: '' },
//             { id: 'gk05oz', name: '1/2 Oz Gold Krugerrand (Mixed Years)', price: 1510.43, quantity: '' },
//             { id: 'gk025oz', name: '1/4 Oz Gold Krugerrand', price: 755.22, quantity: '' },
//             { id: 'gk01oz', name: '1/10 Oz Gold Krugerrand', price: 301.91, quantity: '' },
//             { id: 'gb1oz', name: '1 Oz Gold Britannia', price: 3055.20, quantity: '' },
//             { id: 'gb1oz2012', name: '1 Oz Gold Britannia - Pre 2012', price: 3021.75, quantity: '' },
//             { id: 'gb05oz24', name: '1/2 Oz Gold Britannia - 24ct version', price: 1511.85, quantity: '' },
//             { id: 'gb025oz', name: '1/4 Oz Gold Britannia Mixed Dates', price: 755.44, quantity: '' },
//             { id: 'gb01oz', name: '1/10 Oz Gold Britannia', price: 305.52, quantity: '' },
//             { id: 'gn1oz', name: '1 Oz Gold Nugget (Mixed Years)', price: 3023.71, quantity: '' },
//             { id: 'gm1oz', name: '1 Oz Gold Maple (Mixed Years)', price: 3023.71, quantity: '' },
//             { id: 'gp1oz', name: '1 Oz Gold Panda', price: 3023.71, quantity: '' },
//             { id: 'gap1oz', name: '1 Oz Austrian Philharmonic', price: 3023.71, quantity: '' },
//             { id: 'gmxp', name: 'Mexican Gold 50 Pesos', price: 3228.44, quantity: '' },
//             { id: 'amge', name: 'American $20 Gold Eagle Liberty Head', price: 2895.61, quantity: '' },
//             { id: 'amd', name: 'American Dollar Gold', price: 3021.75, quantity: '' },
//             { id: 'sf20', name: '20 Swiss Franc Gold Coin', price: 558.51, quantity: '' },
//             { id: 'fr20', name: 'French 20 Francs', price: 558.51, quantity: '' }
//         ]
//     },
//     {
//         id: 'gold-bars',
//         title: 'Gold Bars',
//         type: 'quantity',
//         rows: [
//             { id: 'gb1g', name: '1g Gold Bar', price: 97.23, quantity: '' },
//             { id: 'gb2g', name: '2g Gold Bar', price: 194.45, quantity: '' },
//             { id: 'gb25g', name: '2.5g Gold Bar', price: 243.06, quantity: '' },
//             { id: 'gb5g', name: '5g Gold Bar', price: 486.13, quantity: '' },
//             { id: 'gb10g', name: '10g Gold Bar', price: 972.25, quantity: '' },
//             { id: 'gb20g', name: '20g Gold Bar', price: 1944.51, quantity: '' },
//             { id: 'gb50g', name: '50g Gold Bar', price: 4861.27, quantity: '' },
//             { id: 'gb100g', name: '100g Gold Bar', price: 9722.53, quantity: '' },
//             { id: 'gb250g', name: '250g Gold Bar', price: 24306.33, quantity: '' },
//             { id: 'gb500g', name: '500g Gold Bar', price: 48612.66, quantity: '' },
//             { id: 'gb1000g', name: '1000g Gold Bar', price: 97225.33, quantity: '' },
//             { id: 'gb05oz', name: '1/2 Oz Gold Bar', price: 1511.85, quantity: '' },
//             { id: 'gb1oz', name: '1 Oz Gold Bar', price: 3023.71, quantity: '' }
//         ]
//     },
//     {
//         id: 'special-coins',
//         title: 'Special & Rare Coins',
//         type: 'weight',
//         rows: [
//             { id: 'rare-sovereign', name: 'Rare Sovereign (by weight)', price: 750.00, weight: '' },
//             { id: 'proof-coins', name: 'Proof Coins (by weight)', price: 800.00, weight: '' },
//             { id: 'collector-coins', name: 'Collector Coins (by weight)', price: 850.00, weight: '' },
//             { id: 'numismatic', name: 'Numismatic Coins (by weight)', price: 900.00, weight: '' }
//         ]
//     }
// ];

// export default function SellGoldCoins() {
//     const { formatPrice } = useCurrencyStore();
//     const router = useRouter();
//     const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['gold-coins']));
//     const [rowValues, setRowValues] = useState<Record<string, string>>({});

//     const calculateTotal = (rowId: string, value: string): number => {
//         const numValue = parseFloat(value) || 0;
//         if (numValue <= 0) return 0;

//         const allRows = goldCoinsSections.flatMap(sec => 
//             sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type }))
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
//             toast.error('Please add at least one item with quantity/weight');
//             return;
//         }

//         const allRows = goldCoinsSections.flatMap(sec => 
//             sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type }))
//         );

//         const items = Object.entries(rowValues)
//             .filter(([_, value]) => parseFloat(value) > 0)
//             .map(([rowId, value]) => {
//                 const row = allRows.find(r => r.id === rowId);
//                 const numValue = parseFloat(value);
//                 const total = calculateTotal(rowId, value);

//                 let metalType = 'Gold';
//                 let form = 'Coin';
//                 if (row?.sectionId.includes('bars')) form = 'Bar';
//                 if (row?.sectionId.includes('special')) form = 'Special Coin';

//                 return {
//                     metalType,
//                     form,
//                     condition: 'Average',
//                     weight: row?.type === 'weight' ? numValue : 0,
//                     purity: '999+',
//                     quantity: row?.type === 'quantity' ? numValue : 1,
//                     estimatedValue: total,
//                     description: row?.name
//                 };
//             });

//         sessionStorage.setItem('sellRequestData', JSON.stringify({
//             totalValue: totalPrice,
//             items,
//             itemType: 'gold-coins'
//         }));

//         router.push('/sell/request');
//     };

//     return (
//         <MainLayout>
//             {/* Hero Banner */}
//             <section className="relative w-full min-h-[500px] bg-cover bg-center flex items-center"
// style={{
//     backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(/sell_gold_coins.avif)',
//     backgroundPosition: 'center',
//     backgroundSize: 'cover',
//     backgroundAttachment: 'fixed'
// }}
//             ><div className="absolute inset-0 bg-black/45"></div>
//                 <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
//                     <div className="max-w-3xl">
//                         <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
//                             Sell Gold Coins
//                         </h1>
//                         <p className="text-xl text-white mb-8 leading-relaxed">
//                             Get top prices for your gold coins. We buy all types of gold coins including Sovereigns, Britannias, Krugerrands, and more. Instant valuations and same-day payments.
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
//                             </Button> */}
//                             {/* <Button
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

// {/* Why Sell Gold Coins to Us */}
// <section className="py-20 relative">
//     {/* Container background matching the services section */}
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

//     <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-12 text-center">
//             Why Sell Gold Coins to Titan Forge Metals?
//         </h2>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
//             {/* Trusted & Secure Card */}
//             <div className="group relative rounded-xl shadow-md border border-grey-200/80 hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden">
//                 {/* Background Image with Overlay */}
//                 <div className="absolute inset-0">
//                     <div 
//                         className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
//                         style={{
//                             backgroundImage: 'url(/cards_coin.webp',
//                             opacity: '0.4'
//                         }}
//                     ></div><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
//                     {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
//                 </div>
                
//                 <div className="relative p-8 h-full flex flex-col items-center text-center min-h-[280px]">
                   
//                     <h3 className="text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-4">
//                         Trusted & Secure
//                     </h3>
//                     <p className="text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
//                         Thousands of 5-star reviews. Fully insured service with CCTV surveillance at our Titan Forge Metals facility.
//                     </p>
//                 </div>
//             </div>

//             {/* Free Insured Delivery Card */}
//             <div className="group relative rounded-xl shadow-md border border-emerald-200/80 hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden">
//                 {/* Background Image with Overlay */}
//                 <div className="absolute inset-0">
//                     <div 
//                         className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
//                         style={{
//                             backgroundImage: 'url(/cards_coin.webp)',
//                             opacity: '0.4'
//                         }}
//                     ></div>
//                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
//                     {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
//                 </div>
                
//                 <div className="relative p-8 h-full flex flex-col items-center text-center min-h-[280px]">

//                     <h3 className="text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-4">
//                         Free Insured Delivery
//                     </h3>
//                     <p className="text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
//                         Free fully insured postage packs. Tracked and secure delivery to our London office.
//                     </p>
//                 </div>
//             </div>

//             {/* Same-Day Payment Card */}
//             <div className="group relative rounded-xl shadow-md border border-emerald-200/80 hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden">
//                 {/* Background Image with Overlay */}
//                 <div className="absolute inset-0">
//                     <div 
//                         className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
//                         style={{
//                             backgroundImage: 'url(/cards_coin.webp)',
//                             opacity: '0.4'
//                         }}
//                     ></div><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
//                     {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
//                 </div>
                
//                 <div className="relative p-8 h-full flex flex-col items-center text-center min-h-[280px]">
                   
//                     <h3 className="text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-4">
//                         Same-Day Payment
//                     </h3>
//                     <p className="text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
//                         Receive payment the same day via Faster Payments once your coins are verified.
//                     </p>
//                 </div>
//             </div>
//         </div>
//     </div>
// </section>

//             {/* Calculator Section */}
//             <section id="calculator" className="py-16 bg-white">
//                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <div className="text-center mb-12">
//                         <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-4">
//                             Gold Coin Calculator
//                         </h2>
//                         <p className="text-lg text-emerald-700 max-w-3xl mx-auto">
//                             Enter the quantity of your gold coins and bars to get an instant guaranteed price quote. Prices are updated daily based on LBMA rates.
//                         </p>
//                     </div>

//                     <div className="space-y-6 mb-12">
//                         {goldCoinsSections.map((section) => (
//                             <div key={section.id} className="bg-white rounded-lg shadow-lg border border-emerald-100">
//                                 {/* Section Header */}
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

//                                 {/* Section Content */}
//                                 {expandedSections.has(section.id) && (
//                                     <div className="border-t border-emerald-100 p-6">
//                                        <div className="overflow-x-auto">
//     <table className="w-full text-sm">
//         <thead>
//             <tr className="bg-emerald-800 text-white">
//                 <th className="text-left py-3 px-4 font-medium">Item</th>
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

// {/* Coins We Buy */}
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

//     <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-12 text-center">
//             Gold Coins We Buy
//         </h2>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {[
//                 { 
//                     name: 'Gold Sovereigns', 
//                     price: 'From £718.09', 
//                     image: '/gold_soverig.webp'
//                 },
//                 { 
//                     name: 'Gold Britannias', 
//                     price: 'From £3,055.20', 
//                     image: '/gold_brittania.jpg'
//                 },
//                 { 
//                     name: 'Gold Krugerrands', 
//                     price: 'From £3,021.75', 
//                     image: '/gold_krugerrands.jpg'
//                 },
//                 { 
//                     name: 'Gold Maple Leafs', 
//                     price: 'From £3,023.71', 
//                     image: '/gold_mapples.webp'
//                 },
//                 { 
//                     name: 'Gold American Eagles', 
//                     price: 'From £2,895.61', 
//                     image: '/gold_american_eagles.webp'
//                 },
//                 { 
//                     name: 'Gold Philharmonics', 
//                     price: 'From £3,023.71', 
//                     image: '/gold_philharmonics.jpg'
//                 },
//                 { 
//                     name: 'Gold Pandas', 
//                     price: 'From £3,023.71', 
//                     image: '/gold_pandas.jpeg'
//                 },
//                 { 
//                     name: 'Gold Nuggets', 
//                     price: 'From £3,023.71', 
//                     image: '/gold_nuggets.webp'
//                 },
//             ].map((coin, index) => (
//                 <div key={index} className="group relative rounded-xl shadow-md border border-emerald-200/80 hover:shadow-xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden">
//                     {/* Background Image with Overlay */}
//                     <div className="absolute inset-0">
//                         <div 
//                             className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
//                             style={{
//                                 backgroundImage: `url(${coin.image})`,
//                                 opacity: '0.4'
//                             }}
//                         ></div><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
//                         {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
//                     </div>
                    
//                     <div className="relative p-8 h-full flex flex-col items-center text-center min-h-[220px]">
//                         <div className="flex-1 flex flex-col justify-center">
//                             <h3 className="text-xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] mb-3">
//                                 {coin.name}
//                             </h3>
//                             <p className="text-amber-200 font-semibold text-lg drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
//                                 {coin.price}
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
//                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
//                         How to Sell Your Gold Coins
//                     </h2>

//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                         <div className="text-center">
//                             <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                                 <span className="text-3xl font-bold text-amber-600">1</span>
//                             </div>
//                             <h3 className="text-xl font-bold text-emerald-900 mb-4">Get Your Quote</h3>
//                             <p className="text-emerald-700">
//                                 Use our calculator above to get an instant guaranteed price for your gold coins.
//                             </p>
//                         </div>

//                         <div className="text-center">
//                             <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                                 <span className="text-3xl font-bold text-amber-600">2</span>
//                             </div>
//                             <h3 className="text-xl font-bold text-emerald-900 mb-4">Send Your Coins</h3>
//                             <p className="text-emerald-700">
//                                 Use our free insured postage pack or visit us in Titan Forge Metals, London.
//                             </p>
//                         </div>

//                         <div className="text-center">
//                             <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
//                                 <span className="text-3xl font-bold text-amber-600">3</span>
//                             </div>
//                             <h3 className="text-xl font-bold text-emerald-900 mb-4">Get Paid</h3>
//                             <p className="text-emerald-700">
//                                 Receive same-day payment via Faster Payments once verification is complete.
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* FAQ Section */}
//             <section className="py-16 bg-emerald-50">
//                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
//                         Frequently Asked Questions
//                     </h2>

//                     <div className="space-y-6 max-w-4xl mx-auto">
//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 Do you pay more for gold coins than scrap gold?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 Yes, gold coins typically attract higher prices than scrap gold due to their purity (usually 22ct or 24ct) and investment value. We price coins based on LBMA rates plus a premium for their condition and collectability.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 How do I send my gold coins to you?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 We provide free fully insured postage packs for items valued up to £2,500. For higher values, we recommend splitting into multiple packs or visiting our London office. All shipments are tracked and fully insured.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 How quickly will I get paid?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 We aim to make same-day payments via Faster Payments once your coins have been verified. Verification usually takes 1-2 hours after receipt, and payments are typically in your bank account within 2 hours.
//                             </p>
//                         </div>

//                         <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
//                             <h3 className="text-lg font-bold text-emerald-900 mb-3">
//                                 What if I have rare or collectible coins?
//                             </h3>
//                             <p className="text-emerald-700">
//                                 For rare or collectible coins, we offer special pricing based on numismatic value. Please contact us directly for rare coins, proof sets, or coins with historical significance as they may be worth more than their gold content.
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Benefits Section */}
//             <section className="py-16 bg-white">
//                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                     <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-8 shadow-2xl">
//                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//                             <div className="text-center">
//                                 <CheckCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
//                                 <h3 className="text-xl font-bold text-white mb-2">No Hidden Fees</h3>
//                                 <p className="text-emerald-100 text-sm">The price you see is the price you get</p>
//                             </div>
//                             <div className="text-center">
//                                 <CheckCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
//                                 <h3 className="text-xl font-bold text-white mb-2">7-Day Price Lock</h3>
//                                 <p className="text-emerald-100 text-sm">Your price is guaranteed for 7 days</p>
//                             </div>
//                             <div className="text-center">
//                                 <CheckCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
//                                 <h3 className="text-xl font-bold text-white mb-2">Fully Insured</h3>
//                                 <p className="text-emerald-100 text-sm">Your coins are insured up to £2,500</p>
//                             </div>
//                             <div className="text-center">
//                                 <CheckCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
//                                 <h3 className="text-xl font-bold text-white mb-2">Same-Day Payment</h3>
//                                 <p className="text-emerald-100 text-sm">Fast payment via Faster Payments</p>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </section>
//         </MainLayout>
//     );
// }