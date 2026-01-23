'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useCurrencyStore } from '@/store/currency';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

interface CalculatorRow {
    id: string;
    name: string;
    price?: number;
    weight?: string;
    quantity?: string;
}

interface Section {
    id: string;
    title: string;
    type: 'weight' | 'quantity';
    rows: CalculatorRow[];
}

interface TabCategory {
    id: string;
    name: string;
    sections: Section[];
}

const jewellerySections: Section[] = [
    {
        id: 'gold-jewelry',
        title: 'Sell Gold',
        type: 'weight',
        rows: [
            { id: 'g9ct', name: 'Gold 9ct', weight: '' },
            { id: 'g10ct', name: 'Gold 10ct', weight: '' },
            { id: 'g12ct', name: 'Gold 12ct', weight: '' },
            { id: 'g14ct', name: 'Gold 14ct', weight: '' },
            { id: 'g15ct', name: 'Gold 15ct', weight: '' },
            { id: 'g18ct', name: 'Gold 18ct', weight: '' },
            { id: 'g21ct', name: 'Gold 21ct', weight: '' },
            { id: 'g22ct', name: 'Gold 22ct', weight: '' },
            { id: 'g24ct', name: 'Gold 24ct', weight: '' }
        ]
    }
];

const coinsSections: Section[] = [
    {
        id: 'gold-coins',
        title: 'Sell Gold Coins',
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
        title: 'Sell Gold Bars',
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
        id: 'silver-coins',
        title: 'Sell Silver Coins',
        type: 'quantity',
        rows: [
            { id: 'sib999', name: '1 Oz Silver Britannia 999 - Mixed Years', price: 41.23, quantity: '' },
            { id: 'scm', name: '1 Oz Silver Canadian Maple Leaf - Mixed Years', price: 41.23, quantity: '' },
            { id: 'suse', name: '1 Oz U.S Silver Eagle', price: 41.23, quantity: '' },
            { id: 'sph', name: '1 Oz Silver Philharmonic - Mixed Years', price: 41.23, quantity: '' },
            { id: 'san', name: '1 Oz Australia Silver Nugget - Mixed Years', price: 41.23, quantity: '' },
            { id: 'scp', name: '1 Oz Silver Chinese Panda', price: 41.23, quantity: '' },
            { id: 'sab', name: '1 Oz Silver American Buffalo', price: 41.23, quantity: '' }
        ]
    },
    {
        id: 'silver-bars',
        title: 'Sell Silver Bars',
        type: 'quantity',
        rows: [
            { id: 'sb1oz', name: '1 Oz Silver Bar', price: 41.23, quantity: '' },
            { id: 'sb100g', name: '100g Silver Bar', price: 132.57, quantity: '' },
            { id: 'sb250g', name: '250g Silver Bar', price: 331.42, quantity: '' },
            { id: 'sb500g', name: '500g Silver Bar', price: 662.84, quantity: '' },
            { id: 'sb1kg', name: '1 Kg Silver Bar', price: 1325.68, quantity: '' }
        ]
    }
];

const otherMetalsSections: Section[] = [
    {
        id: 'silver-jewelry',
        title: 'Sell Silver',
        type: 'weight',
        rows: [
            { id: 's500', name: 'Silver 500', weight: '' },
            { id: 's800', name: 'Silver 800', weight: '' },
            { id: 's925', name: 'Silver 925', weight: '' },
            { id: 's999', name: 'Silver 999', weight: '' }
        ]
    },
    {
        id: 'platinum',
        title: 'Sell Platinum',
        type: 'weight',
        rows: [
            { id: 'pt950', name: 'Platinum 950', weight: '' },
            { id: 'pt999', name: 'Platinum 999', weight: '' }
        ]
    },
    {
        id: 'palladium',
        title: 'Sell Palladium',
        type: 'weight',
        rows: [
            { id: 'pd950', name: 'Palladium 950', weight: '' },
            { id: 'pd999', name: 'Palladium 999', weight: '' }
        ]
    }
];

const tabCategories: TabCategory[] = [
    { id: 'jewellery', name: 'Jewellery and Scrap', sections: jewellerySections },
    { id: 'coins', name: 'Coins and Bars', sections: coinsSections },
    { id: 'other', name: 'Other Metals', sections: otherMetalsSections }
];

const goldPricePerGram = 60.39;
const silverPricePerGram = 0.60;
const platinumPricePerGram = 23.42;
const palladiumPricePerGram = 31.38;

const getCarat = (name: string): number | null => {
    const match = name.match(/(\d+)ct/i);
    return match && match[1] ? parseInt(match[1]) : null;
};

const getSilverPurity = (name: string): number | null => {
    const match = name.match(/(\d+)(?!\d)/);
    return match && match[1] ? parseInt(match[1]) : null;
};

const getPlatinumPalladiumPurity = (name: string): number | null => {
    const match = name.match(/(\d+)/);
    return match && match[1] ? parseInt(match[1]) : null;
};

export default function GoldCalculatorPage() {
    const { formatPrice } = useCurrencyStore();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('jewellery');
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['gold-jewelry']));
    const [rowValues, setRowValues] = useState<Record<string, string>>({});

    const calculateTotal = (sectionId: string, rowId: string, value: string): number => {
        const numValue = parseFloat(value) || 0;
        if (numValue <= 0) return 0;

        const allRows = tabCategories.flatMap(tab =>
            tab.sections.flatMap(sec => sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type })))
        );
        const row = allRows.find(r => r.id === rowId);
        if (!row) return 0;

        if (row.type === 'weight') {
            let price = 0;
            if (sectionId === 'gold-jewelry') {
                const carat = getCarat(row.name);
                price = goldPricePerGram * (carat ? carat / 24 : 1);
            } else if (sectionId === 'silver-jewelry') {
                const purity = getSilverPurity(row.name);
                price = silverPricePerGram * (purity ? purity / 1000 : 1);
            } else if (sectionId === 'platinum') {
                const purity = getPlatinumPalladiumPurity(row.name);
                price = platinumPricePerGram * (purity ? purity / 1000 : 1);
            } else if (sectionId === 'palladium') {
                const purity = getPlatinumPalladiumPurity(row.name);
                price = palladiumPricePerGram * (purity ? purity / 1000 : 1);
            }
            return price * numValue;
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
            const allRows = tabCategories.flatMap(tab =>
                tab.sections.flatMap(sec => sec.rows.map(row => ({ ...row, sectionId: sec.id })))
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
            toast.error('Please add at least one item with quantity/weight');
            return;
        }

        const allRows = tabCategories.flatMap(tab =>
            tab.sections.flatMap(sec => sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type })))
        );

        const items = Object.entries(rowValues)
            .filter(([_, value]) => parseFloat(value) > 0)
            .map(([rowId, value]) => {
                const row = allRows.find(r => r.id === rowId);
                const numValue = parseFloat(value);
                const total = calculateTotal(row?.sectionId || '', rowId, value);

                // Derive metadata
                let metalType = 'Other';
                let form = 'Item';
                if (row?.sectionId.includes('gold')) metalType = 'Gold';
                else if (row?.sectionId.includes('silver')) metalType = 'Silver';
                else if (row?.sectionId.includes('platinum')) metalType = 'Platinum';
                else if (row?.sectionId.includes('palladium')) metalType = 'Palladium';

                if (row?.sectionId.includes('jewelry')) form = 'Jewelry';
                else if (row?.sectionId.includes('coins')) form = 'Coin';
                else if (row?.sectionId.includes('bars')) form = 'Bar';

                return {
                    metalType,
                    form,
                    condition: 'Average', // Default
                    weight: row?.type === 'weight' ? numValue : (row?.weight ? parseFloat(String(row.weight)) * numValue : 0), // Estimate weight if quantity
                    purity: row?.name.split(' ').find(w => w.includes('ct') || w.match(/\d{3}/)) || 'Standard',
                    quantity: row?.type === 'quantity' ? numValue : 1,
                    estimatedValue: total,
                    description: row?.name
                };
            });

        sessionStorage.setItem('sellRequestData', JSON.stringify({
            totalValue: totalPrice,
            items
        }));

        router.push('/sell/request');
    };

    const currentTab = tabCategories.find(tab => tab.id === activeTab);

    return (
        <MainLayout>
            {/* Page Header */}
            <section className="py-12 bg-gradient-to-r from-emerald-900 to-emerald-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                            Gold Selling Calculator
                        </h1>
                        <p className="text-lg text-emerald-200 max-w-3xl mx-auto">
                            Get an instant estimate of how much your gold is worth. Simply enter the details of your items below.
                        </p>
                    </div>
                </div>
            </section>

            {/* Calculator Section */}
            <section className="py-16 bg-gradient-to-b from-white to-emerald-50">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-emerald-900 mb-12 text-center">
                        Get Your Instant Gold Valuation
                    </h2>

                    {/* Tab Navigation */}
                    <div className="flex gap-0 mb-8 border-b-2 border-emerald-200 flex-wrap bg-white rounded-t-lg">
                        {tabCategories.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-6 py-4 font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer active:scale-95 ${activeTab === tab.id
                                    ? 'text-amber-600 border-b-4 border-amber-600 bg-amber-50'
                                    : 'text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50'
                                    }`}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {currentTab && (
                        <div className="space-y-4 mb-12">
                            {currentTab.sections.map((section) => (
                                <div key={section.id} className="bg-white rounded-lg shadow border border-emerald-100">
                                    {/* Section Header */}
                                    <button
                                        type="button"
                                        onClick={() => toggleSection(section.id)}
                                        className="w-full px-6 py-4 flex items-center justify-between hover:bg-emerald-50 transition-colors cursor-pointer active:scale-[0.99]"
                                    >
                                        <h3 className="text-lg font-semibold text-emerald-900">
                                            {section.title}
                                        </h3>
                                        <ChevronDown
                                            className={`w-5 h-5 text-emerald-600 transition-transform ${expandedSections.has(section.id) ? 'rotate-180' : ''
                                                }`}
                                        />
                                    </button>

                                    {/* Section Content */}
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
                                                                    <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                                        Quantity
                                                                    </th>
                                                                </>
                                                            )}
                                                            {section.type === 'weight' && (
                                                                <th className="text-right py-3 px-4 font-medium text-emerald-900 w-40">
                                                                    Estimate Weight (g)
                                                                </th>
                                                            )}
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
                                                                    <>
                                                                        <td className="text-right py-3 px-4 text-amber-600 font-semibold">
                                                                            {row.price ? formatPrice(row.price) : '-'}
                                                                        </td>
                                                                        <td className="text-right py-3 px-4">
                                                                            <input
                                                                                type="number"
                                                                                min="0"
                                                                                step="0.1"
                                                                                value={rowValues[row.id] || ''}
                                                                                onChange={(e) => updateValue(row.id, e.target.value)}
                                                                                className="w-full px-3 py-2 rounded border border-emerald-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-right text-emerald-900"
                                                                                placeholder="0"
                                                                            />
                                                                        </td>
                                                                    </>
                                                                )}
                                                                {section.type === 'weight' && (
                                                                    <td className="text-right py-3 px-4">
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            step="0.001"
                                                                            value={rowValues[row.id] || ''}
                                                                            onChange={(e) => updateValue(row.id, e.target.value)}
                                                                            className="w-full px-3 py-2 rounded border border-emerald-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-right text-emerald-900"
                                                                            placeholder="0"
                                                                        />
                                                                    </td>
                                                                )}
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
                    )}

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
                                This is an estimate. Final value will be confirmed after evaluation.
                            </p>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex justify-center mb-12">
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
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}