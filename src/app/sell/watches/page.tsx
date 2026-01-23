'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight, FileText, Watch, Clock, Shield } from 'lucide-react';
import { useCurrencyStore } from '@/store/currency';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface CalculatorRow {
    id: string;
    name: string;
    priceRange: string;
    condition: string;
    quantity?: string;
}

interface Section {
    id: string;
    title: string;
    rows: CalculatorRow[];
}

interface WatchDetail {
    model: string;
    year: string;
    condition: string;
}

const watchSections: Section[] = [
    {
        id: 'luxury-watches',
        title: 'Luxury Watches',
        rows: [
            { id: 'rolex', name: 'Rolex Watch', priceRange: '£500 - £50,000+', condition: 'Working', quantity: '' },
            { id: 'omega', name: 'Omega Watch', priceRange: '£200 - £10,000+', condition: 'Working', quantity: '' },
            { id: 'cartier', name: 'Cartier Watch', priceRange: '£300 - £15,000+', condition: 'Working', quantity: '' },
            { id: 'breitling', name: 'Breitling Watch', priceRange: '£200 - £8,000+', condition: 'Working', quantity: '' },
            { id: 'tag-heuer', name: 'Tag Heuer Watch', priceRange: '£100 - £5,000+', condition: 'Working', quantity: '' }
        ]
    },
    {
        id: 'designer-watches',
        title: 'Designer Watches',
        rows: [
            { id: 'gucci', name: 'Gucci Watch', priceRange: '£50 - £2,000+', condition: 'Working', quantity: '' },
            { id: 'dior', name: 'Dior Watch', priceRange: '£80 - £2,500+', condition: 'Working', quantity: '' },
            { id: 'chanel', name: 'Chanel Watch', priceRange: '£100 - £3,000+', condition: 'Working', quantity: '' },
            { id: 'emporio-armani', name: 'Emporio Armani Watch', priceRange: '£40 - £1,000+', condition: 'Working', quantity: '' },
            { id: 'hugo-boss', name: 'Hugo Boss Watch', priceRange: '£30 - £800+', condition: 'Working', quantity: '' }
        ]
    },
    {
        id: 'vintage-watches',
        title: 'Vintage & Antique Watches',
        rows: [
            { id: 'vintage-rolex', name: 'Vintage Rolex', priceRange: '£1,000 - £100,000+', condition: 'Any', quantity: '' },
            { id: 'vintage-omega', name: 'Vintage Omega', priceRange: '£200 - £20,000+', condition: 'Any', quantity: '' },
            { id: 'pocket-watches', name: 'Gold Pocket Watches', priceRange: '£100 - £10,000+', condition: 'Any', quantity: '' },
            { id: 'antique-watches', name: 'Antique Watches', priceRange: '£50 - £5,000+', condition: 'Any', quantity: '' }
        ]
    },
    {
        id: 'gold-watches',
        title: 'Gold Watches by Weight',
        rows: [
            { id: 'gold-watch-9ct', name: 'Gold Watch (9ct)', priceRange: '£32.75/g', condition: 'Scrap', quantity: '' },
            { id: 'gold-watch-18ct', name: 'Gold Watch (18ct)', priceRange: '£65.50/g', condition: 'Scrap', quantity: '' },
            { id: 'gold-watch-22ct', name: 'Gold Watch (22ct)', priceRange: '£80.00/g', condition: 'Scrap', quantity: '' }
        ]
    }
];

export default function SellWatches() {
    const { formatPrice } = useCurrencyStore();
    const router = useRouter();
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['luxury-watches']));
    const [rowValues, setRowValues] = useState<Record<string, string>>({});
    const [watchDetails, setWatchDetails] = useState<Record<string, WatchDetail>>({});

    const calculateTotal = (rowId: string, value: string): number => {
        const numValue = parseFloat(value) || 0;
        if (numValue <= 0) return 0;

        // For watches, we need more detailed valuation - this is just for estimation
        const allRows = watchSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id }))
        );
        const row = allRows.find(r => r.id === rowId);
        if (!row) return 0;

        // Estimate based on price range (take midpoint)
        const priceRange = row.priceRange;
        const match = priceRange.match(/£([\d,]+)/g);
        if (match && match.length >= 2 && match[1]) {
            const min = parseFloat(match[0].replace(/[£,]/g, ''));
            const max = parseFloat(match[1].replace(/[£,]/g, ''));
            const estimate = (min + max) / 2;
            return estimate * numValue;
        } else if (priceRange.includes('/g')) {
            // For gold watches by weight
            const pricePerGram = parseFloat(priceRange.match(/£([\d.]+)/)?.[1] || '0');
            return pricePerGram * (parseFloat(value) || 0);
        }
        
        return 1000 * numValue; // Default estimate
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

    const updateWatchDetails = (rowId: string, field: keyof WatchDetail, value: string) => {
        setWatchDetails(prev => {
            const currentDetails = prev[rowId] || { model: '', year: '', condition: 'Used' };
            return {
                ...prev,
                [rowId]: {
                    ...currentDetails,
                    [field]: value
                }
            };
        });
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
            toast.error('Please add at least one watch');
            return;
        }

        const allRows = watchSections.flatMap(sec => 
            sec.rows.map(row => ({ ...row, sectionId: sec.id }))
        );

        const items = Object.entries(rowValues)
            .filter(([_, value]) => parseFloat(value) > 0)
            .map(([rowId, value]) => {
                const row = allRows.find(r => r.id === rowId);
                const numValue = parseFloat(value);
                const total = calculateTotal(rowId, value);
                const details = watchDetails[rowId] || { model: '', year: '', condition: 'Used' };

                return {
                    metalType: 'Gold',
                    form: 'Watch',
                    condition: details.condition || 'Used',
                    weight: row?.sectionId.includes('gold-watch') ? numValue : 0,
                    purity: row?.name.includes('9ct') ? '375' : 
                           row?.name.includes('18ct') ? '750' :
                           row?.name.includes('22ct') ? '916' : 'N/A',
                    quantity: numValue,
                    estimatedValue: total,
                    description: `${row?.name} - ${details.model || 'Standard'} (${details.year || 'Unknown Year'})`
                };
            });

        sessionStorage.setItem('sellRequestData', JSON.stringify({
            totalValue: totalPrice,
            items,
            itemType: 'watches',
            watchDetails
        }));

        router.push('/sell/request');
    };

    return (
        <MainLayout>
            {/* Hero Banner */}
            <section className="relative w-full min-h-[500px] bg-cover bg-center flex items-center"
                style={{
                    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(/watches-banner.jpg)',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover'
                }}
            >
                <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                            Sell Watches
                        </h1>
                        <p className="text-xl text-white mb-8 leading-relaxed">
                            Get top prices for luxury, designer, and vintage watches. We buy Rolex, Omega, Cartier, Breitling, Tag Heuer, and all gold watches for their gold content.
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

            {/* Why Sell Watches to Us */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Why Sell Watches to BRM Metals?
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Watch className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Expert Watch Valuation
                            </h3>
                            <p className="text-emerald-700">
                                Specialist knowledge of luxury and vintage watch markets.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Clock className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Two Valuation Methods
                            </h3>
                            <p className="text-emerald-700">
                                Sell as working watch or for gold scrap value - whichever is higher.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-lg p-6 border border-emerald-100 text-center">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-amber-600" />
                            </div>
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Free Professional Opinion
                            </h3>
                            <p className="text-emerald-700">
                                Free assessment on whether to sell as watch or scrap.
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
                            Watch Valuation Calculator
                        </h2>
                        <p className="text-lg text-emerald-700 max-w-3xl mx-auto">
                            Select your watch type and provide details for an estimated valuation. Final price determined after professional assessment.
                        </p>
                    </div>

                    <div className="space-y-6 mb-12">
                        {watchSections.map((section) => (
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
                                                            Watch Type
                                                        </th>
                                                        <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                            Price Range
                                                        </th>
                                                        <th className="text-right py-3 px-4 font-medium text-emerald-900 w-40">
                                                            {section.id.includes('gold-watch') ? 'Weight (g)' : 'Quantity'}
                                                        </th>
                                                        <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                            Details
                                                        </th>
                                                        <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                            Estimate
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {section.rows.map((row) => (
                                                        <tr key={row.id} className="border-b border-emerald-100 hover:bg-emerald-50 transition-colors">
                                                            <td className="py-3 px-4 text-emerald-900">
                                                                {row.name}
                                                            </td>
                                                            <td className="text-right py-3 px-4 text-amber-600 font-semibold">
                                                                {row.priceRange}
                                                            </td>
                                                            <td className="text-right py-3 px-4">
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step={section.id.includes('gold-watch') ? "0.001" : "1"}
                                                                    value={rowValues[row.id] || ''}
                                                                    onChange={(e) => updateValue(row.id, e.target.value)}
                                                                    className="w-full px-3 py-2 rounded border border-emerald-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-right text-emerald-900"
                                                                    placeholder={section.id.includes('gold-watch') ? "0.000" : "0"}
                                                                />
                                                            </td>
                                                            <td className="py-3 px-4">
                                                                <div className="space-y-2">
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Model"
                                                                        value={watchDetails[row.id]?.model || ''}
                                                                        onChange={(e) => updateWatchDetails(row.id, 'model', e.target.value)}
                                                                        className="w-full px-3 py-1 rounded border border-emerald-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-emerald-900"
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Year"
                                                                        value={watchDetails[row.id]?.year || ''}
                                                                        onChange={(e) => updateWatchDetails(row.id, 'year', e.target.value)}
                                                                        className="w-full px-3 py-1 rounded border border-emerald-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-emerald-900"
                                                                    />
                                                                    <select
                                                                        value={watchDetails[row.id]?.condition || 'Used'}
                                                                        onChange={(e) => updateWatchDetails(row.id, 'condition', e.target.value)}
                                                                        className="w-full px-3 py-1 rounded border border-emerald-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-emerald-900"
                                                                    >
                                                                        <option value="Mint">Mint</option>
                                                                        <option value="Excellent">Excellent</option>
                                                                        <option value="Good">Good</option>
                                                                        <option value="Used">Used</option>
                                                                        <option value="Poor">Poor</option>
                                                                        <option value="Broken">Broken</option>
                                                                    </select>
                                                                </div>
                                                            </td>
                                                            <td className="text-right py-3 px-4 font-semibold text-emerald-900">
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
                            <p className="text-amber-100 text-sm mt-2">
                                Final valuation after professional assessment. No obligation to sell.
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

            {/* Brands We Buy */}
            <section className="py-16 bg-emerald-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Watch Brands We Buy
                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {[
                            'Rolex', 'Omega', 'Cartier', 'Breitling', 'Tag Heuer', 'Patek Philippe',
                            'Audemars Piguet', 'IWC', 'Panerai', 'Hublot', 'Longines', 'Tudor',
                            'Gucci', 'Dior', 'Chanel', 'Emporio Armani', 'Hugo Boss', 'Michael Kors',
                            'Seiko', 'Citizen', 'Casio', 'Fossil', 'Swatch', 'Timex'
                        ].map((brand, index) => (
                            <div key={index} className="bg-white rounded-lg shadow p-4 border border-emerald-100 hover:shadow-md transition-shadow text-center">
                                <div className="text-2xl mb-2">⌚</div>
                                <h3 className="text-sm font-bold text-emerald-900">{brand}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Process Section */}
            <section className="py-16 bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        How to Sell Your Watches
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">1</span>
                            </div>
                            <h3 className="text-xl font-bold text-emerald-900 mb-4">Submit Details</h3>
                            <p className="text-emerald-700">
                                Provide watch brand, model, year, condition, and any other details.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">2</span>
                            </div>
                            <h3 className="text-xl font-bold text-emerald-900 mb-4">Professional Assessment</h3>
                            <p className="text-emerald-700">
                                We assess whether to sell as working watch or for gold scrap value.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-3xl font-bold text-amber-600">3</span>
                            </div>
                            <h3 className="text-xl font-bold text-emerald-900 mb-4">Best Price Offer</h3>
                            <p className="text-emerald-700">
                                Receive our best price offer with same-day payment option.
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
                                Should I sell my watch as working or for scrap?
                            </h3>
                            <p className="text-emerald-700">
                                We assess each watch individually. Luxury brands in good condition typically sell better as working watches. Broken watches or those with little collectible value are better sold for their gold content.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                Do you need the original box and papers?
                            </h3>
                            <p className="text-emerald-700">
                                Original box and papers increase value but aren't essential. We buy watches with or without original packaging. The condition and authenticity are most important.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                How do you authenticate watches?
                            </h3>
                            <p className="text-emerald-700">
                                Our experts check serial numbers, movement, craftsmanship, and materials. For high-value watches, we may consult with specialist watchmakers for verification.
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow p-6 border border-emerald-100">
                            <h3 className="text-lg font-bold text-emerald-900 mb-3">
                                What if my watch is broken or doesn't work?
                            </h3>
                            <p className="text-emerald-700">
                                We still buy broken watches for their gold content. Gold watches are valued by weight and purity. Even non-working watches can be valuable for their precious metal content.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}