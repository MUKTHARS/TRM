'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight, FileText, Gem, Package, Shield } from 'lucide-react';
import { useCurrencyStore } from '@/store/currency';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface CalculatorRow {
    id: string;
    name: string;
    price?: number;
    pricePerGram?: number;
    weight?: string;
    quantity?: string;
}

interface Section {
    id: string;
    title: string;
    type: 'weight' | 'quantity';
    rows: CalculatorRow[];
}

const silverSections: Section[] = [
    {
        id: 'silver-jewellery',
        title: 'Silver Jewellery',
        type: 'weight',
        rows: [
            { id: 's500', name: 'Silver 500 (50% Pure)', pricePerGram: 0.30, weight: '' },
            { id: 's800', name: 'Silver 800 (80% Pure)', pricePerGram: 0.48, weight: '' },
            { id: 's925', name: 'Silver 925 (Sterling)', pricePerGram: 0.60, weight: '' },
            { id: 's999', name: 'Silver 999 (Pure)', pricePerGram: 0.65, weight: '' }
        ]
    },
    {
        id: 'silver-coins',
        title: 'Silver Coins',
        type: 'quantity',
        rows: [
            { id: 'sib999', name: '1 Oz Silver Britannia 999', price: 41.23, quantity: '' },
            { id: 'scm', name: '1 Oz Silver Canadian Maple', price: 41.23, quantity: '' },
            { id: 'suse', name: '1 Oz U.S Silver Eagle', price: 41.23, quantity: '' },
            { id: 'sph', name: '1 Oz Silver Philharmonic', price: 41.23, quantity: '' },
            { id: 'san', name: '1 Oz Australia Silver Nugget', price: 41.23, quantity: '' },
            { id: 'scp', name: '1 Oz Silver Chinese Panda', price: 41.23, quantity: '' },
            { id: 'sab', name: '1 Oz Silver American Buffalo', price: 41.23, quantity: '' },
            { id: 'ssov', name: 'Silver Sovereign (Modern)', price: 25.00, quantity: '' }
        ]
    },
    {
        id: 'silver-bars',
        title: 'Silver Bars',
        type: 'quantity',
        rows: [
            { id: 'sb1oz', name: '1 Oz Silver Bar', price: 41.23, quantity: '' },
            { id: 'sb100g', name: '100g Silver Bar', price: 132.57, quantity: '' },
            { id: 'sb250g', name: '250g Silver Bar', price: 331.42, quantity: '' },
            { id: 'sb500g', name: '500g Silver Bar', price: 662.84, quantity: '' },
            { id: 'sb1kg', name: '1 Kg Silver Bar', price: 1325.68, quantity: '' },
            { id: 'sb5kg', name: '5 Kg Silver Bar', price: 6628.40, quantity: '' },
            { id: 'sb10kg', name: '10 Kg Silver Bar', price: 13256.80, quantity: '' }
        ]
    },
    {
        id: 'silverware-flatware',
        title: 'Silverware & Flatware',
        type: 'weight',
        rows: [
            { id: 'sterling-flatware', name: 'Sterling Silver Flatware', pricePerGram: 0.60, weight: '' },
            { id: 'sterling-hollowware', name: 'Sterling Silver Hollowware', pricePerGram: 0.60, weight: '' },
            { id: 'silver-teasets', name: 'Silver Tea Sets', pricePerGram: 0.60, weight: '' },
            { id: 'silver-candelabra', name: 'Silver Candelabra', pricePerGram: 0.60, weight: '' },
            { id: 'silver-trays', name: 'Silver Trays & Bowls', pricePerGram: 0.60, weight: '' }
        ]
    },
    {
        id: 'other-silver-items',
        title: 'Other Silver Items',
        type: 'weight',
        rows: [
            { id: 'silver-ornaments', name: 'Silver Ornaments', pricePerGram: 0.60, weight: '' },
            { id: 'silver-medals', name: 'Silver Medals & Awards', pricePerGram: 0.60, weight: '' },
            { id: 'silver-ingots', name: 'Silver Ingots', pricePerGram: 0.65, weight: '' },
            { id: 'silver-shot', name: 'Silver Shot/Granules', pricePerGram: 0.65, weight: '' },
            { id: 'silver-powder', name: 'Silver Powder', pricePerGram: 0.60, weight: '' }
        ]
    }
];

export default function SellSilver() {
    const { formatPrice } = useCurrencyStore();
    const router = useRouter();
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['silver-jewellery']));
    const [rowValues, setRowValues] = useState<Record<string, string>>({});

    const calculateTotal = (sectionId: string, rowId: string, value: string): number => {
        const numValue = parseFloat(value) || 0;
        if (numValue <= 0) return 0;

        const allRows = silverSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type }))
        );
        const row = allRows.find(r => r.id === rowId);
        if (!row) return 0;

        if (row.type === 'weight') {
            return (row.pricePerGram || 0) * numValue;
        } else {
            return (row.price || 0) * numValue;
        }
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
            const allRows = silverSections.flatMap(sec => 
                sec.rows.map(row => ({ ...row, sectionId: sec.id }))
            );
            const row = allRows.find(r => r.id === rowId);
            if (row) {
                total += calculateTotal(row.sectionId, rowId, value);
            }
        });
        return total;
    }, [rowValues]);

    const handleProceed = () => {
        if (totalPrice === 0) {
            toast.error('Please add at least one silver item with quantity/weight');
            return;
        }

        const allRows = silverSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type }))
        );

        const items = Object.entries(rowValues)
            .filter(([_, value]) => parseFloat(value) > 0)
            .map(([rowId, value]) => {
                const row = allRows.find(r => r.id === rowId);
                const numValue = parseFloat(value);
                const total = calculateTotal(row?.sectionId || '', rowId, value);

                // Derive form from section
                let form = 'Item';
                if (row?.sectionId.includes('jewellery')) form = 'Jewellery';
                else if (row?.sectionId.includes('coins')) form = 'Coin';
                else if (row?.sectionId.includes('bars')) form = 'Bar';
                else if (row?.sectionId.includes('silverware')) form = 'Silverware';
                else if (row?.sectionId.includes('other')) form = 'Other';

                // Derive purity from name
                let purity = 'Standard';
                if (row?.name.includes('500')) purity = '500';
                else if (row?.name.includes('800')) purity = '800';
                else if (row?.name.includes('925')) purity = '925';
                else if (row?.name.includes('999')) purity = '999';

                return {
                    metalType: 'Silver',
                    form,
                    condition: 'Average',
                    weight: row?.type === 'weight' ? numValue : 0,
                    purity,
                    quantity: row?.type === 'quantity' ? numValue : 1,
                    estimatedValue: total,
                    description: row?.name
                };
            });

        sessionStorage.setItem('sellRequestData', JSON.stringify({
            totalValue: totalPrice,
            items,
            itemType: 'silver'
        }));

        router.push('/sell/request');
    };

    return (
        <MainLayout>
            {/* Hero Banner */}
            <section className="relative w-full min-h-[500px] bg-cover bg-center flex items-center"
                style={{
                    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(/silver-banner.jpg)',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover'
                }}
            >
                <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                            Sell Silver
                        </h1>
                        <p className="text-xl text-white mb-8 leading-relaxed">
                            Get top prices for all types of silver. We buy silver jewellery, coins, bars, silverware, and scrap silver. Quick valuations and same-day payments for your silver items.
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

            {/* Why Sell Silver to Us */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Why Sell Silver to BRM Metals?
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Gem className="w-8 h-8 text-slate-600" />
                            </div>
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Silver Specialists
                            </h3>
                            <p className="text-emerald-700">
                                Expert knowledge of silver markets and fair pricing for all silver items.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Package className="w-8 h-8 text-slate-600" />
                            </div>
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                All Silver Accepted
                            </h3>
                            <p className="text-emerald-700">
                                We buy jewellery, coins, bars, silverware, and all silver scrap.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-slate-600" />
                            </div>
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Accurate Testing
                            </h3>
                            <p className="text-emerald-700">
                                Professional XRF testing to determine exact silver purity and value.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Calculator Section */}
            <section id="calculator" className="py-16 bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-4">
                            Silver Valuation Calculator
                        </h2>
                        <p className="text-lg text-emerald-700 max-w-3xl mx-auto">
                            Enter the weight or quantity of your silver items to get an instant guaranteed price quote. Prices based on current silver spot price.
                        </p>
                    </div>

                    <div className="space-y-6 mb-12">
                        {silverSections.map((section) => (
                            <div key={section.id} className="bg-white rounded-lg shadow-lg border border-emerald-100">
                                <button
                                    type="button"
                                    onClick={() => toggleSection(section.id)}
                                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                    <h3 className="text-lg font-semibold text-emerald-900">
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
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b border-emerald-200">
                                                        <th className="text-left py-3 px-4 font-medium text-emerald-900">
                                                            Item
                                                        </th>
                                                        {section.type === 'quantity' && (
                                                            <>
                                                                <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                                    Each
                                                                </th>
                                                                <th className="text-right py-3 px-4 font-medium text-emerald-900 w-40">
                                                                    Quantity
                                                                </th>
                                                            </>
                                                        )}
                                                        {section.type === 'weight' && (
                                                            <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                                Price Per Gram
                                                            </th>
                                                        )}
                                                        <th className="text-right py-3 px-4 font-medium text-emerald-900 w-40">
                                                            {section.type === 'weight' ? 'Weight (g)' : 'Quantity'}
                                                        </th>
                                                        <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                            Total
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {section.rows.map((row) => (
                                                        <tr key={row.id} className="border-b border-emerald-100 hover:bg-emerald-50 transition-colors">
                                                            <td className="py-3 px-4 text-emerald-900">
                                                                {row.name}
                                                            </td>
                                                            {section.type === 'quantity' && (
                                                                <td className="text-right py-3 px-4 text-slate-600 font-semibold">
                                                                    {row.price ? formatPrice(row.price) : '-'}
                                                                </td>
                                                            )}
                                                            {section.type === 'weight' && (
                                                                <td className="text-right py-3 px-4 text-slate-600 font-semibold">
                                                                    {row.pricePerGram ? formatPrice(row.pricePerGram) : '-'}
                                                                </td>
                                                            )}
                                                            <td className="text-right py-3 px-4">
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step={section.type === 'weight' ? "0.001" : "1"}
                                                                    value={rowValues[row.id] || ''}
                                                                    onChange={(e) => updateValue(row.id, e.target.value)}
                                                                    className="w-full px-3 py-2 rounded border border-emerald-200 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 text-right text-emerald-900"
                                                                    placeholder={section.type === 'weight' ? "0.000" : "0"}
                                                                />
                                                            </td>
                                                            <td className="text-right py-3 px-4 font-semibold text-emerald-900">
                                                                {formatPrice(calculateTotal(section.id, row.id, rowValues[row.id] || ''))}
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

                    {/* Current Silver Price */}
                    <div className="bg-gradient-to-r from-slate-600 to-slate-700 rounded-lg p-6 shadow-lg border border-slate-500 mb-8">
                        <div className="text-center">
                            <h3 className="text-lg font-medium text-white mb-3">
                                Current Silver Spot Price
                            </h3>
                            <div className="text-3xl font-bold text-white mb-2">
                                £0.65 per gram / £20.22 per ounce
                            </div>
                            <p className="text-slate-200 text-sm">
                                Updated: {new Date().toLocaleDateString('en-GB')}, 10:00 AM GMT
                            </p>
                        </div>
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
                                Guaranteed price for 7 days. No obligation to sell.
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

            {/* Silver Items We Buy */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Silver Items We Buy
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { name: 'Sterling Jewellery', desc: '925 silver jewellery', icon: '💍', color: 'bg-slate-100' },
                            { name: 'Silver Coins', desc: 'Investment & collectible coins', icon: '🪙', color: 'bg-slate-100' },
                            { name: 'Silver Bars', desc: '1oz to 10kg bars', icon: '🥈', color: 'bg-slate-100' },
                            { name: 'Silverware', desc: 'Flatware & hollowware', icon: '🍴', color: 'bg-slate-100' },
                            { name: 'Silver Tea Sets', desc: 'Complete tea services', icon: '🫖', color: 'bg-slate-100' },
                            { name: 'Silver Candlesticks', desc: 'Pairs and singles', icon: '🕯️', color: 'bg-slate-100' },
                            { name: 'Silver Trays', desc: 'Serving trays & bowls', icon: '🥘', color: 'bg-slate-100' },
                            { name: 'Silver Scrap', desc: 'All silver scrap', icon: '⚒️', color: 'bg-slate-100' },
                        ].map((item, index) => (
                            <div key={index} className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 hover:shadow-xl transition-shadow text-center">
                                <div className={`${item.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                                    <div className="text-2xl">{item.icon}</div>
                                </div>
                                <h3 className="text-lg font-bold text-emerald-900 mb-2">{item.name}</h3>
                                <p className="text-emerald-700 text-sm">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Process Section */}
            <section className="py-16 bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        How to Sell Your Silver
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-slate-600">1</span>
                            </div>
                            <h3 className="text-xl font-bold text-emerald-900 mb-4">Identify Your Silver</h3>
                            <p className="text-emerald-700">
                                Look for hallmarks: 925 for sterling, 999 for pure silver, or other purity marks.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-slate-600">2</span>
                            </div>
                            <h3 className="text-xl font-bold text-emerald-900 mb-4">Get Your Quote</h3>
                            <p className="text-emerald-700">
                                Use our calculator for an instant valuation based on weight and purity.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-slate-600">3</span>
                            </div>
                            <h3 className="text-xl font-bold text-emerald-900 mb-4">Send & Get Paid</h3>
                            <p className="text-emerald-700">
                                Use our free insured delivery and receive same-day payment after testing.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Frequently Asked Questions
                    </h2>

                    <div className="space-y-6 max-w-4xl mx-auto">
                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                How do I know if my silver is real?
                            </h3>
                            <p className="text-emerald-700">
                                Look for hallmarks: 925 (sterling), 999 (pure), 800, 835, 900, or 958. Sterling silver is marked 925, meaning 92.5% pure silver. If unsure, we can test it for you.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Do silver-plated items have value?
                            </h3>
                            <p className="text-emerald-700">
                                Silver-plated items have minimal silver value as they only have a thin layer of silver over base metal. We can test them, but value is much lower than solid silver.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Are silver coins worth more than scrap?
                            </h3>
                            <p className="text-emerald-700">
                                Yes, silver coins often carry a premium over scrap value due to their collectibility, condition, and mint status. We assess coins individually for maximum value.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                How is silver testing done?
                            </h3>
                            <p className="text-emerald-700">
                                We use X-ray fluorescence (XRF) testing which is non-destructive and accurately determines silver purity without damaging your items.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                What's the difference between sterling and pure silver?
                            </h3>
                            <p className="text-emerald-700">
                                Sterling silver is 92.5% pure (925 fineness) mixed with copper for durability. Pure silver is 99.9% pure (999 fineness) and is softer. We pay accordingly for each purity level.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Silver Purity Guide */}
            <section className="py-16 bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Silver Purity Guide
                    </h2>

                    <div className="bg-slate-50 rounded-xl shadow-lg p-8 border border-slate-200">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-slate-300">
                                        <th className="text-left py-3 px-4 font-medium text-emerald-900">Purity Mark</th>
                                        <th className="text-left py-3 px-4 font-medium text-emerald-900">Description</th>
                                        <th className="text-left py-3 px-4 font-medium text-emerald-900">Silver Content</th>
                                        <th className="text-left py-3 px-4 font-medium text-emerald-900">Common Uses</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b border-slate-200 hover:bg-slate-100">
                                        <td className="py-3 px-4 text-emerald-900 font-medium">999</td>
                                        <td className="py-3 px-4 text-emerald-900">Fine Silver</td>
                                        <td className="py-3 px-4 text-emerald-900">99.9% Pure</td>
                                        <td className="py-3 px-4 text-emerald-900">Bars, coins, investment</td>
                                    </tr>
                                    <tr className="border-b border-slate-200 hover:bg-slate-100">
                                        <td className="py-3 px-4 text-emerald-900 font-medium">958</td>
                                        <td className="py-3 px-4 text-emerald-900">Britannia Silver</td>
                                        <td className="py-3 px-4 text-emerald-900">95.8% Pure</td>
                                        <td className="py-3 px-4 text-emerald-900">Antique silverware</td>
                                    </tr>
                                    <tr className="border-b border-slate-200 hover:bg-slate-100">
                                        <td className="py-3 px-4 text-emerald-900 font-medium">925</td>
                                        <td className="py-3 px-4 text-emerald-900">Sterling Silver</td>
                                        <td className="py-3 px-4 text-emerald-900">92.5% Pure</td>
                                        <td className="py-3 px-4 text-emerald-900">Jewellery, flatware</td>
                                    </tr>
                                    <tr className="border-b border-slate-200 hover:bg-slate-100">
                                        <td className="py-3 px-4 text-emerald-900 font-medium">900</td>
                                        <td className="py-3 px-4 text-emerald-900">Coin Silver</td>
                                        <td className="py-3 px-4 text-emerald-900">90.0% Pure</td>
                                        <td className="py-3 px-4 text-emerald-900">Old coins, some jewellery</td>
                                    </tr>
                                    <tr className="border-b border-slate-200 hover:bg-slate-100">
                                        <td className="py-3 px-4 text-emerald-900 font-medium">835</td>
                                        <td className="py-3 px-4 text-emerald-900">Continental Silver</td>
                                        <td className="py-3 px-4 text-emerald-900">83.5% Pure</td>
                                        <td className="py-3 px-4 text-emerald-900">European silverware</td>
                                    </tr>
                                    <tr className="hover:bg-slate-100">
                                        <td className="py-3 px-4 text-emerald-900 font-medium">800</td>
                                        <td className="py-3 px-4 text-emerald-900">German Silver</td>
                                        <td className="py-3 px-4 text-emerald-900">80.0% Pure</td>
                                        <td className="py-3 px-4 text-emerald-900">German/Euro silver items</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}