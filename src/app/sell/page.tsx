'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowRight, FileText, MapPin, Home, Shield, Package } from 'lucide-react';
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

export default function SellEstimate() {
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
            {/* Banner Hero Section with Text on Left - Full Width */}
            <section
                className="relative w-full min-h-96 md:min-h-[600px] lg:min-h-[700px] bg-cover bg-center flex items-center"
                style={{
                    backgroundImage: 'url(/sell-gold-banner.jpg)',
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                    backgroundAttachment: 'fixed'
                }}
            >
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30"></div>

                {/* Content */}
                <div className="relative w-full px-4 sm:px-6 lg:px-8 py-24 md:py-32">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <div className="max-w-3xl">
                            {/* Main Heading */}
                            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 text-white drop-shadow-lg leading-tight">
                                Sell Gold with BRM Metals – Trusted UK Gold Buyers
                            </h1>

                            {/* Subheading */}
                            <p className="text-xl md:text-2xl text-white drop-shadow-md leading-relaxed max-w-4xl">
                                Sell your gold online or visit us in person at our London shop. Simply enter the weight and carat of your items into our sell gold form to receive a guaranteed price. We buy all gold-containing items, including unwanted jewellery such as necklaces and bracelets, as well as gold coins and bars. We also purchase silver, platinum, and palladium.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Guaranteed Prices Section - Full Width */}
            <section className="py-20 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-5xl font-bold text-center text-emerald-900 mb-12">
                            Guaranteed Prices You Can Trust
                        </h2>

                        <div className="max-w-4xl mx-auto">
                            <p className="text-2xl text-emerald-700 leading-relaxed text-center mb-12">
                                We display the real price we pay for your gold - no hidden fees, no misleading spot prices, and no volume-based reductions. What matters is not the market headline price, but the actual, guaranteed payout you receive.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Sell to BRM Metals - Full Width */}
            <section className="py-20 bg-emerald-50">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-12">
                            Why Sell to BRM Metals?
                        </h2>

                        <p className="text-2xl text-emerald-900 leading-relaxed mb-16 max-w-4xl">
                            A professional, transparent service with market-leading payouts. We are one of the few gold buyers who can genuinely guarantee your price, whether you're selling a single item or a larger quantity.
                        </p>

                        {/* Three Value Proposition Boxes */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                            {/* No Risk */}
                            <div className="bg-white rounded-xl shadow-lg p-8 border border-emerald-100 text-center hover:shadow-xl transition-shadow">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-4">
                                    No Risk
                                </h3>
                                <p className="text-xl text-emerald-700">
                                    Don't risk the gold price moving and guarantee your price today!
                                </p>
                            </div>

                            {/* 100% Satisfaction */}
                            <div className="bg-white rounded-xl shadow-lg p-8 border border-emerald-100 text-center hover:shadow-xl transition-shadow">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-4">
                                    100% Satisfaction
                                </h3>
                                <p className="text-xl text-emerald-700">
                                    Or your items back for free. No commitment to sell.
                                </p>
                            </div>

                            {/* Best Prices */}
                            <div className="bg-white rounded-xl shadow-lg p-8 border border-emerald-100 text-center hover:shadow-xl transition-shadow">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-4">
                                    Best Prices
                                </h3>
                                <p className="text-xl text-emerald-700">
                                    1st Time You don't have to negotiate or haggle!
                                </p>
                            </div>
                        </div>

                        {/* How Would You Like to Sell Section */}
                        <h3 className="text-3xl font-bold text-emerald-900 mb-12">How Would You Like to Sell?</h3>

                        {/* Three Tile Section */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Book a Doorstep Pick-Up */}
                            <div className="bg-white rounded-xl shadow-lg p-8 border border-emerald-100 hover:shadow-xl transition-shadow h-full flex flex-col">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-6">
                                    Book a Doorstep Pick-Up
                                </h3>
                                <p className="text-xl text-emerald-700 mb-8 leading-relaxed flex-grow">
                                    Prefer a hands-free experience? Let our expert team come to you. 
                                    Our experienced professionals will visit your location at a time that fits your 
                                    schedule. From collection to handling, everything is managed securely, discreetly, 
                                    and professionally, giving you complete peace of mind.
                                </p>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    style={{
                                        borderColor: '#d4af37',
                                        color: '#1a472a'
                                    }}
                                    className="w-full hover:bg-amber-50 py-6 text-lg"
                                    onClick={() => router.push('/sell/sell-gold-calculator')}
                                >
                                    <MapPin className="w-6 h-6 mr-3" />
                                    Book a Doorstep Pick up
                                </Button>
                            </div>

                            {/* Arrange a Collection */}
                            <div className="bg-white rounded-xl shadow-lg p-8 border border-emerald-100 hover:shadow-xl transition-shadow h-full flex flex-col">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-6">
                                    Arrange a Collection
                                </h3>
                                <p className="text-xl text-emerald-700 mb-8 leading-relaxed flex-grow">
                                    Easy, convenient, and without leaving your home. Book a collection directly 
                                    from your doorstep. Choose a day that suits you, print your label, and Royal 
                                    Mail will collect your parcel at your convenience. Simple, reliable, and fully tracked.
                                </p>
                               <Button
                                    size="lg"
                                    variant="outline"
                                    style={{
                                        borderColor: '#d4af37',
                                        color: '#1a472a'
                                    }}
                                    className="w-full hover:bg-amber-50 py-6 text-lg"
                                    onClick={() => router.push('/sell/sell-gold-calculator')}
                                >
                                    <Home className="w-6 h-6 mr-3" />
                                    Arrange Collection
                                </Button>
                            </div>

                            {/* Send Your Items to Us */}
                            <div className="bg-white rounded-xl shadow-lg p-8 border border-emerald-100 hover:shadow-xl transition-shadow h-full flex flex-col">
                                <h3 className="text-2xl font-bold text-emerald-900 mb-6">
                                    Send Your Items to Us
                                </h3>
                                <p className="text-xl text-emerald-700 mb-8 leading-relaxed flex-grow">
                                    Post your items securely from your local Royal Mail Post Office. Use Royal 
                                    Mail's Special Delivery service to send your items safely. While postage costs 
                                    are not covered (typically £7–£10 depending on weight), this service includes 
                                    full tracking and insurance ranging from £500 to £2,500 with next-day delivery.
                                </p>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    style={{
                                        borderColor: '#d4af37',
                                        color: '#1a472a'
                                    }}
                                    className="w-full hover:bg-amber-50 py-6 text-lg"
                                    onClick={() => router.push('/sell/sell-gold-calculator')}
                                >
                                    <ArrowRight className="w-6 h-6 mr-3" />
                                    Send Items Now
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Product Catalog Section - Full Width */}
            <section className="py-20 relative">
                {/* Subtle background image with overlay */}
                <div className="absolute inset-0">
                    <div 
                        className="absolute inset-0 bg-cover bg-center opacity-5"
                        style={{
                            backgroundImage: 'url(/sell_gold_bars.avif)',
                            backgroundBlendMode: 'overlay'
                        }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-br from-white via-white/95 to-emerald-50/90"></div>
                </div>

                <div className="relative w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-5xl md:text-6xl font-bold text-emerald-900 mb-6">
                                Our Gold Buying Services
                            </h2>
                            <p className="text-2xl text-emerald-700 max-w-4xl mx-auto">
                                We offer specialized services for every type of gold item. Click any service below to get started.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {/* Scrap Gold Card */}
                            <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell/sell-gold-calculator')}>
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/sell_gold_page.jpg)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                
                                   {/* <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div> */}
                                    {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
                                </div>
                                
                                <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Sell Scrap Gold
                                        </h3>
                                        <p className="text-white text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            Broken or unwanted gold items? Get top prices for your scrap gold.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Start Selling</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Gold Pack Card */}
                            <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell')}>
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/order_pack.png)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>

                                    {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
                                </div>
                                
                                <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Order Gold Pack
                                        </h3>
                                        <p className="text-white text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            Free, fully-insured shipping pack delivered to your door.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Order Now</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Jewellery Card */}
                            <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell/gold-jewellery')}>
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/sell_gold_jewellry.avif)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>

                                    {/* <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div> */}
                                </div>
                                
                                <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Sell Jewellery
                                        </h3>
                                        <p className="text-white text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            Rings, necklaces, bracelets, and earrings. Any condition accepted.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Get Quote</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Gold Coins Card */}
                            <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell/gold-coins')}>
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/sell_gold_coins.avif)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                </div>
                                
                                <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Gold Coins
                                        </h3>
                                        <p className="text-white text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            Sovereigns, Britannias, Krugerrands, and all bullion coins.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Sell Coins</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Gold Bars Card */}
                            <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell/gold-bars')}>
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/sell_gold_bars.avif)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                </div>
                                
                                <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-2xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Gold Bars
                                        </h3>
                                        <p className="text-white text-base drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            1g to 1kg bars. PAMP, Credit Suisse, and all major brands.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Value Bars</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Watches Card */}
                            {/* <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell/watches')}>
                                {/* Background Image with Overlay 
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/sell_watches.avif)',
                                            opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 via-emerald-900/50 to-emerald-900/30 group-hover:from-emerald-900/70 group-hover:via-emerald-900/40 group-hover:to-emerald-900/20 transition-all duration-300"></div>
                                </div>
                                
                                {/* <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Luxury Watches
                                        </h3>
                                        <p className="text-white text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            Rolex, Omega, Cartier, and all gold & luxury watches.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Watch Value</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div> 
                            </div> */}

                            {/* Dental Gold Card */}
                            <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell/dental-gold')}>
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/sell_dental_gold.avif)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                </div>
                                
                                <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Dental Gold
                                        </h3>
                                        <p className="text-white text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            Crowns, bridges, and dental scrap. High-purity gold content.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Sell Now</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Compare Us Card */}
                            <div className="group relative rounded-xl shadow-lg border border-emerald-200/80 hover:shadow-2xl hover:border-amber-300 transition-all duration-300 cursor-pointer overflow-hidden h-64"
                                 onClick={() => router.push('/sell')}>
                                {/* Background Image with Overlay */}
                                <div className="absolute inset-0">
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: 'url(/sell_silver.avif)',
                                            // opacity: '0.4'
                                        }}
                                    ></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30 group-hover:from-black/70 group-hover:via-black/40 group-hover:to-black/20 transition-all duration-300"></div>
                                </div>
                                
                                <div className="relative p-8 h-full flex flex-col">
                                    <div className="mb-6">
                                        <h3 className="text-3xl font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] mb-3">
                                            Why Choose Us
                                        </h3>
                                        <p className="text-white text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                                            Compare our prices, service, and reviews with other buyers.
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-6">
                                        <div className="flex items-center text-amber-200 font-medium text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] group-hover:text-amber-100 transition-colors">
                                            <span>Compare Now</span>
                                            <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bottom CTA */}
                        <div className="mt-16 text-center">
                            <p className="text-xl text-emerald-700 mb-6">
                                Not sure which service is right for you?
                            </p>
                            <Button
                                variant="outline"
                                className="border-emerald-600 text-emerald-700 hover:bg-emerald-50 px-10 py-6 text-lg"
                                onClick={() => router.push('/contact')}
                            >
                                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                Talk to Our Experts
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Today's Live Price Section - Full Width */}
            <section className="py-20 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-16 text-center">
                            Today's Gold Prices
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {/* Gold Jewelry Prices */}
                            <div>
                                <h3 className="text-2xl font-bold text-emerald-900 mb-8">Gold Prices</h3>
                                <div className="rounded-xl border border-emerald-200 overflow-hidden shadow-lg">
                                    <table className="w-full text-lg">
                                        <tbody>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 9ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£32.75/g</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 10ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£36.42/g</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 12ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£43.67/g</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 14ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£51.09/g</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 15ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£54.59/g</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 18ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£65.50/g</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 21ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£76.42/g</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 22ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£80.00/g</td>
                                            </tr>
                                            <tr className="hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold 24ct</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£87.34/g</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Gold Coin Prices */}
                            <div>
                                <h3 className="text-2xl font-bold text-emerald-900 mb-8">Gold Coin Prices</h3>
                                <div className="rounded-xl border border-emerald-200 overflow-hidden shadow-lg">
                                    <table className="w-full text-lg">
                                        <tbody>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold Sovereign</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£737.22</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">Gold Half Sovereign</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£364.81</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1 Oz Krugerrand</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£3,102.26</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1/2 Oz Krugerrand</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£1,550.67</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1 Oz Britannia</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£3,136.61</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1 Oz Britannia (Pre 2012)</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£3,102.26</td>
                                            </tr>
                                            <tr className="hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1/2 Oz Britannia</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£1,552.14</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Gold Bar Prices */}
                            <div>
                                <h3 className="text-2xl font-bold text-emerald-900 mb-8">Gold Bar Prices</h3>
                                <div className="rounded-xl border border-emerald-200 overflow-hidden shadow-lg">
                                    <table className="w-full text-lg">
                                        <tbody>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£99.82</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">5g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£499.08</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">10g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£998.16</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">20g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£1,996.32</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">50g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£4,990.79</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">100g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£9,981.58</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">250g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£24,953.95</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">500g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£49,907.90</td>
                                            </tr>
                                            <tr className="border-b border-emerald-100 hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1000g Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£99,815.80</td>
                                            </tr>
                                            <tr className="hover:bg-emerald-50">
                                                <td className="px-6 py-4 text-emerald-900">1 Oz Gold Bar</td>
                                                <td className="px-6 py-4 text-right text-amber-600 font-bold">£3,104.27</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Price Note */}
                        <div className="mt-16 text-center">
                            <p className="text-xl text-emerald-700 max-w-4xl mx-auto leading-relaxed">
                                Please note that while we aim to use the fixed morning price wherever possible, gold is traded on a live, fluctuating market. As a result, in-store valuations may be based on the current live trading price at the time of your visit.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Information Section - Full Width */}
            <section className="py-20 bg-emerald-50">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <div className="space-y-16">
                            {/* Sell Your Gold with Confidence */}
                            <div>
                                <h2 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-12">
                                    Sell Your Gold with Confidence
                                </h2>
                                <div className="bg-white rounded-xl shadow-lg p-10 border border-emerald-100">
                                    <h3 className="text-3xl font-bold text-emerald-900 mb-8">
                                        Fully Insured, Secure & Transparent Service
                                    </h3>

                                    <div className="space-y-8 text-emerald-700 text-xl">
                                        <p className="leading-relaxed">
                                            We offer fully insured gold postage packs covering items valued up to £2,500, so your valuables are tracked, insured, and secure from the moment you send them to us. This gives you complete peace of mind when selling your gold by post.
                                        </p>

                                        <p className="leading-relaxed">
                                            As a trusted UK gold buyer, we're proud to have thousands of 5-star customer reviews. Our commitment is simple: a transparent, hassle-free service that delivers the best possible value for your gold and precious metals.
                                        </p>

                                        <p className="leading-relaxed">
                                            All items are processed under CCTV surveillance at our secure facility in BRM Metals, London's renowned jewellery district. If you choose not to use our insured prepaid gold packs, we strongly recommend Royal Mail Special Delivery to ensure your items remain fully insured and trackable throughout transit.
                                        </p>

                                        <p className="leading-relaxed font-bold text-xl">
                                            Sell your gold quickly, safely, and with confidence.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Selling Gold Worth Over £2,500 */}
                            <div className="bg-white rounded-xl shadow-lg p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-8">
                                    Selling Gold Worth Over £2,500
                                </h3>

                                <div className="space-y-6 text-emerald-700 text-xl">
                                    <p className="leading-relaxed">
                                        If your gold is valued at more than £2,500, we recommend splitting your items into two separate parcels to maintain full insurance coverage and ensure safe delivery.
                                    </p>

                                    <p className="leading-relaxed">
                                        For customers selling larger quantities, including gold coins and bars, you're welcome to visit our BRM Metals store in London. No appointment is required, and our experienced team will provide a professional, secure, and transparent valuation.
                                    </p>
                                </div>
                            </div>

                            {/* Our Price Guarantee */}
                            <div className="bg-white rounded-xl shadow-lg p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-8">
                                    Our Price Guarantee – Fair Prices You Can Trust
                                </h3>

                                <div className="space-y-6 text-emerald-700 text-xl">
                                    <p className="leading-relaxed">
                                        Our Price Guarantee ensures you receive a competitive price based on live market rates. The price displayed on screen is the price you'll be paid, provided the items received match the details you supplied during the selling process.
                                    </p>

                                    <p className="leading-relaxed">
                                        When using our guaranteed price service, you can sell up to £5,000 worth of gold in a single transaction. For higher values, separate sales can be locked in to secure pricing.
                                    </p>
                                </div>
                            </div>

                            {/* When Will I Receive My Payment */}
                            <div className="bg-white rounded-xl shadow-lg p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-8">
                                    When Will I Receive My Payment?
                                </h3>

                                <div className="space-y-8 text-emerald-700">
                                    <div className="flex gap-6">
                                        <div className="flex-shrink-0">
                                            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-amber-500 text-white font-bold text-xl">
                                                1
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-2xl text-emerald-900 mb-2">Gold Received & Verified</p>
                                            <p className="text-xl">Your items are tested and authenticated as soon as they arrive.</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-6">
                                        <div className="flex-shrink-0">
                                            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-amber-500 text-white font-bold text-xl">
                                                2
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-2xl text-emerald-900 mb-2">Same-Day Payment</p>
                                            <p className="text-xl">Payments are sent via the Faster Payments Service, reaching your bank account the same day.</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-6">
                                        <div className="flex-shrink-0">
                                            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-amber-500 text-white font-bold text-xl">
                                                3
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-2xl text-emerald-900 mb-2">Secure Processing</p>
                                            <p className="text-xl">All items are handled under CCTV surveillance for complete peace of mind.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Do You Pay More for Gold Coins and Bars */}
                            <div className="bg-white rounded-xl shadow-lg p-10 border border-emerald-100">
                                <h3 className="text-3xl font-bold text-emerald-900 mb-8">
                                    Do You Pay More for Gold Coins and Bars?
                                </h3>

                                <p className="text-emerald-700 mb-8 font-bold text-2xl">
                                    Yes — we do. Gold coins and bars typically attract higher-than-scrap prices due to their purity and investment value.
                                </p>

                                <div className="space-y-8 text-emerald-700">
                                    <div>
                                        <p className="font-bold text-2xl text-emerald-900 mb-3">Higher Purity</p>
                                        <p className="text-xl">Coins and bars are usually 22ct or 24ct, containing more gold than standard jewellery.</p>
                                    </div>

                                    <div>
                                        <p className="font-bold text-2xl text-emerald-900 mb-3">Live Market Pricing</p>
                                        <p className="text-xl">Prices are updated daily using LBMA rates, ensuring accuracy and competitiveness.</p>
                                    </div>

                                    <div>
                                        <p className="font-bold text-2xl text-emerald-900 mb-3">Trusted & Transparent</p>
                                        <p className="text-xl">As a reputable gold buyer with thousands of 5-star reviews, we provide a secure and straightforward selling experience.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Info Section - Full Width */}
            <section className="py-16 bg-white">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
                        <div className="mt-16 pt-12 border-t border-emerald-200">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                                <div className="text-center">
                                    <div className="text-5xl font-bold text-amber-600 mb-4">7-Day</div>
                                    <div className="text-3xl text-emerald-900 font-bold mb-3">Price Guarantee</div>
                                    <p className="text-xl text-emerald-700">Guaranteed prices for 7 days once you have submitted a quote</p>
                                </div>
                                <div className="text-center">
                                    <div className="text-5xl font-bold text-amber-600 mb-4">100%</div>
                                    <div className="text-3xl text-emerald-900 font-bold mb-3">No Obligation</div>
                                    <p className="text-xl text-emerald-700">100% customer satisfaction guaranteed or your items back FREE of charge</p>
                                </div>
                                <div className="text-center">
                                    <div className="text-5xl font-bold text-amber-600 mb-4">Same-Day</div>
                                    <div className="text-3xl text-emerald-900 font-bold mb-3">Payment</div>
                                    <p className="text-xl text-emerald-700">We pay same-day with No Hidden charges</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}