'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Package, CheckCircle, MapPin, Clock, ChevronDown } from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
// import router, { useRouter } from 'next/router';
import { useCurrencyStore } from '@/store/currency';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';

interface CalculatorRow {
    id: string;
    name: string;
    price?: number;
    weightInGrams?: number;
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
            { id: 'gsc', name: 'Gold Sovereign - Mixed Years', weightInGrams: 7.3224, quantity: '' },
            { id: 'ghs', name: 'Gold Half Sovereign', weightInGrams: 3.6612, quantity: '' },
            { id: 'gk1oz', name: '1 Oz Gold Krugerrand (Random Year)', weightInGrams: 31.1035, quantity: '' },
            { id: 'gk05oz', name: '1/2 Oz Gold Krugerrand (Mixed Years)', weightInGrams: 15.5518, quantity: '' },
            { id: 'gk025oz', name: '1/4 Oz Gold Krugerrand', weightInGrams: 7.7759, quantity: '' },
            { id: 'gk01oz', name: '1/10 Oz Gold Krugerrand', weightInGrams: 3.1103, quantity: '' },
            { id: 'gb1oz', name: '1 Oz Gold Britannia', weightInGrams: 31.1035, quantity: '' },
            { id: 'gb1oz2012', name: '1 Oz Gold Britannia - Pre 2012', weightInGrams: 31.1035, quantity: '' },
            { id: 'gb05oz24', name: '1/2 Oz Gold Britannia - 24ct version', weightInGrams: 15.5518, quantity: '' },
            { id: 'gb025oz', name: '1/4 Oz Gold Britannia Mixed Dates', weightInGrams: 7.7759, quantity: '' },
            { id: 'gb01oz', name: '1/10 Oz Gold Britannia', weightInGrams: 3.1103, quantity: '' },
            { id: 'gn1oz', name: '1 Oz Gold Nugget (Mixed Years)', weightInGrams: 31.1035, quantity: '' },
            { id: 'gm1oz', name: '1 Oz Gold Maple (Mixed Years)', weightInGrams: 31.1035, quantity: '' },
            { id: 'gp1oz', name: '1 Oz Gold Panda', weightInGrams: 31.1035, quantity: '' },
            { id: 'gap1oz', name: '1 Oz Austrian Philharmonic', weightInGrams: 31.1035, quantity: '' },
            { id: 'gmxp', name: 'Mexican Gold 50 Pesos', weightInGrams: 37.5, quantity: '' },
            { id: 'amge', name: 'American $20 Gold Eagle Liberty Head', weightInGrams: 30.0926, quantity: '' },
            { id: 'amd', name: 'American Dollar Gold', weightInGrams: 31.1035, quantity: '' },
            { id: 'sf20', name: '20 Swiss Franc Gold Coin', weightInGrams: 5.8064, quantity: '' },
            { id: 'fr20', name: 'French 20 Francs', weightInGrams: 5.8064, quantity: '' }
        ]
    },
    {
        id: 'gold-bars',
        title: 'Sell Gold Bars',
        type: 'quantity',
        rows: [
            { id: 'gb1g', name: '1g Gold Bar', weightInGrams: 1, quantity: '' },
            { id: 'gb2g', name: '2g Gold Bar', weightInGrams: 2, quantity: '' },
            { id: 'gb25g', name: '2.5g Gold Bar', weightInGrams: 2.5, quantity: '' },
            { id: 'gb5g', name: '5g Gold Bar', weightInGrams: 5, quantity: '' },
            { id: 'gb10g', name: '10g Gold Bar', weightInGrams: 10, quantity: '' },
            { id: 'gb20g', name: '20g Gold Bar', weightInGrams: 20, quantity: '' },
            { id: 'gb50g', name: '50g Gold Bar', weightInGrams: 50, quantity: '' },
            { id: 'gb100g', name: '100g Gold Bar', weightInGrams: 100, quantity: '' },
            { id: 'gb250g', name: '250g Gold Bar', weightInGrams: 250, quantity: '' },
            { id: 'gb500g', name: '500g Gold Bar', weightInGrams: 500, quantity: '' },
            { id: 'gb1000g', name: '1000g Gold Bar', weightInGrams: 1000, quantity: '' },
            { id: 'gb05oz', name: '1/2 Oz Gold Bar', weightInGrams: 15.5518, quantity: '' },
            { id: 'gb1oz', name: '1 Oz Gold Bar', weightInGrams: 31.1035, quantity: '' }
        ]
    },
    {
        id: 'silver-coins',
        title: 'Sell Silver Coins',
        type: 'quantity',
        rows: [
            { id: 'sib999', name: '1 Oz Silver Britannia 999 - Mixed Years', weightInGrams: 31.1035, quantity: '' },
            { id: 'scm', name: '1 Oz Silver Canadian Maple Leaf - Mixed Years', weightInGrams: 31.1035, quantity: '' },
            { id: 'suse', name: '1 Oz U.S Silver Eagle', weightInGrams: 31.1035, quantity: '' },
            { id: 'sph', name: '1 Oz Silver Philharmonic - Mixed Years', weightInGrams: 31.1035, quantity: '' },
            { id: 'san', name: '1 Oz Australia Silver Nugget - Mixed Years', weightInGrams: 31.1035, quantity: '' },
            { id: 'scp', name: '1 Oz Silver Chinese Panda', weightInGrams: 31.1035, quantity: '' },
            { id: 'sab', name: '1 Oz Silver American Buffalo', weightInGrams: 31.1035, quantity: '' }
        ]
    },
    {
        id: 'silver-bars',
        title: 'Sell Silver Bars',
        type: 'quantity',
        rows: [
            { id: 'sb1oz', name: '1 Oz Silver Bar', weightInGrams: 31.1035, quantity: '' },
            { id: 'sb100g', name: '100g Silver Bar', weightInGrams: 100, quantity: '' },
            { id: 'sb250g', name: '250g Silver Bar', weightInGrams: 250, quantity: '' },
            { id: 'sb500g', name: '500g Silver Bar', weightInGrams: 500, quantity: '' },
            { id: 'sb1kg', name: '1 Kg Silver Bar', weightInGrams: 1000, quantity: '' }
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

const TROY_OZ_TO_GRAM = 31.1035;

// Decimal purity per carat as per LBMA/UK standard
const GOLD_PURITY: Record<string, number> = {
    '9ct':  0.375,
    '10ct': 0.4167,
    '12ct': 0.50,
    '14ct': 0.5833,
    '15ct': 0.625,
    '18ct': 0.75,
    '21ct': 0.875,
    '22ct': 0.9167,
    '24ct': 1.0,
};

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

export default function SellGoldPage() {

      const { formatPrice } = useCurrencyStore();
      const router = useRouter();
      const [activeTab, setActiveTab] = useState('jewellery');
      const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['gold-jewelry']));
      const [rowValues, setRowValues] = useState<Record<string, string>>({});

      // Live metal prices per gram (fetched from API)
      const [goldPricePerGram, setGoldPricePerGram] = useState(0);
      const [silverPricePerGram, setSilverPricePerGram] = useState(0);
      const [platinumPricePerGram, setPlatinumPricePerGram] = useState(0);
      const [palladiumPricePerGram, setPalladiumPricePerGram] = useState(0);

      // Sell config: % of market value per asset type (default 100 = full market rate)
      const [sellConfig, setSellConfig] = useState<Record<string, number>>({});

      useEffect(() => {
          apiClient.get('/pricing/current').then((res: any) => {
              const prices: any[] = res?.data?.prices ?? [];
              prices.forEach((p) => {
                  const perGram = p.currentPrice / TROY_OZ_TO_GRAM;
                  if (p.metalType === 'GOLD')           setGoldPricePerGram(perGram);
                  else if (p.metalType === 'SILVER')    setSilverPricePerGram(perGram);
                  else if (p.metalType === 'PLATINUM')  setPlatinumPricePerGram(perGram);
                  else if (p.metalType === 'PALLADIUM') setPalladiumPricePerGram(perGram);
              });
          }).catch(() => {/* silently keep zeros */});

          apiClient.get('/pricing/sell-config').then((res: any) => {
              const items: { assetType: string; marketValuePercent: number }[] = res?.data?.config ?? [];
              const map: Record<string, number> = {};
              items.forEach(item => { map[item.assetType] = item.marketValuePercent; });
              setSellConfig(map);
          }).catch(() => {/* silently use 100% */});
      }, []);
  
      // Map each calculator section to its admin-configured asset type key
      const SECTION_ASSET: Record<string, string> = {
          'gold-jewelry':  'GOLD_JEWELLERY',
          'gold-coins':    'GOLD_COINS',
          'gold-bars':     'GOLD_BARS',
          'silver-jewelry':'SILVER_JEWELLERY',
          'silver-coins':  'SILVER_COINS',
          'silver-bars':   'SILVER_BARS',
          'platinum':      'PLATINUM',
          'palladium':     'PALLADIUM',
      };

      // Returns the market-value multiplier (0–1) for a given section
      const marketMultiplier = (sectionId: string): number => {
          const assetKey = SECTION_ASSET[sectionId];
          const pct = assetKey !== undefined ? (sellConfig[assetKey] ?? 100) : 100;
          return pct / 100;
      };

      const calculateTotal = (sectionId: string, rowId: string, value: string): number => {
          const numValue = parseFloat(value) || 0;
          if (numValue <= 0) return 0;

          const allRows = tabCategories.flatMap(tab =>
              tab.sections.flatMap(sec => sec.rows.map(row => ({ ...row, sectionId: sec.id, type: sec.type })))
          );
          const row = allRows.find(r => r.id === rowId);
          if (!row) return 0;

          const mMult = marketMultiplier(sectionId);

          if (row.type === 'weight') {
              let price = 0;
              if (sectionId === 'gold-jewelry') {
                  const match = row.name.match(/(\d+ct)/i);
                  const key = match?.[1] ? match[1].toLowerCase() : '24ct';
                  const purity = GOLD_PURITY[key] ?? 1.0;
                  price = goldPricePerGram * purity * mMult;
              } else if (sectionId === 'silver-jewelry') {
                  const purity = getSilverPurity(row.name);
                  price = silverPricePerGram * (purity ? purity / 1000 : 1) * mMult;
              } else if (sectionId === 'platinum') {
                  const purity = getPlatinumPalladiumPurity(row.name);
                  price = platinumPricePerGram * (purity ? purity / 1000 : 1) * mMult;
              } else if (sectionId === 'palladium') {
                  const purity = getPlatinumPalladiumPurity(row.name);
                  price = palladiumPricePerGram * (purity ? purity / 1000 : 1) * mMult;
              }
              return price * numValue;
          } else {
              if ((sectionId === 'silver-bars' || sectionId === 'silver-coins') && row.weightInGrams) {
                  return silverPricePerGram * row.weightInGrams * mMult * numValue;
              }
              if ((sectionId === 'gold-bars' || sectionId === 'gold-coins') && row.weightInGrams) {
                  return goldPricePerGram * row.weightInGrams * mMult * numValue;
              }
              return (row.price || 0) * mMult * numValue;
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
      }, [rowValues, goldPricePerGram, silverPricePerGram, platinumPricePerGram, palladiumPricePerGram, sellConfig]);
  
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
{/* Hero Section */}
<section 
  className="relative text-white py-16"
  style={{
    backgroundImage: 'url(/sell_gold_bars.avif)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat'
  }}
>
  {/* Add dark overlay for better text readability */}
  <div className="absolute inset-0 bg-black/50"></div>
  
  <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="text-center">
      <h1 className="text-4xl md:text-5xl font-bold mb-6">Sell Gold</h1>
      <h2 className="text-2xl md:text-3xl font-semibold mb-8">
        Sell Gold to the UK's Top Rated Gold Buyers
      </h2>
      <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8">
        Sell gold online or in person in our London shop. Simply enter the weights and carats of your items into our sell gold form to get a Guaranteed Gold Price. We buy any item that contains gold. This includes unwanted gold jewellery (like necklaces and bracelets) as well as gold coins and bars, silver, platinum and palladium.
      </p>
      {/* <div className="bg-amber-500 text-emerald-900 font-bold py-2 px-6 rounded-full inline-block mb-8">
        PRICES GUARANTEED FOR 7 DAYS
      </div> */}
    </div>
  </div>
</section>

      {/* Price Highlights Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold text-emerald-900 mb-4">
              We show the real price we pay for your gold — no hidden fees, no misleading headlines, no volume pricing!
            </h3>
            <p className="text-lg text-emerald-700">
              A trustworthy service with unbeatable prices.
            </p>
          </div>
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
            className={`px-6 py-4 font-semibold text-[1.125rem] leading-tight transition-all duration-200 whitespace-nowrap cursor-pointer active:scale-95 ${activeTab === tab.id
                ? 'text-amber-600 border-b-4 border-amber-600 bg-amber-50'
                : 'text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50'
                }`}
            style={{ fontSize: '1.125rem' }}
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
                                                                <>
                                                                    <th className="text-right py-3 px-4 font-medium text-emerald-900 w-32">
                                                                        Rate/g
                                                                    </th>
                                                                    <th className="text-right py-3 px-4 font-medium text-emerald-900 w-40">
                                                                        Estimate Weight (g)
                                                                    </th>
                                                                </>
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
                                                                            {row.weightInGrams
                                                                                ? formatPrice(calculateTotal(section.id, row.id, '1'))
                                                                                : row.price ? formatPrice(row.price) : '-'}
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
                                                                    <>
                                                                        <td className="text-right py-3 px-4 text-amber-600 font-semibold">
                                                                            {formatPrice(calculateTotal(section.id, row.id, '1'))}
                                                                        </td>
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
                                                                    </>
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
 {/* Value Props */}
 <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16"> */}
            {[
              {
                icon: Shield,
                title: 'No Risk',
                description: "Don't risk the gold price moving and guarantee your price today!"
              },
              {
                icon: CheckCircle,
                title: '100% Satisfaction',
                description: 'Or your items back for free. No commitment to sell.'
              },
              {
                icon: ArrowRight,
                title: 'Best Prices 1st Time',
                description: "You don't have to negotiate or haggle!"
              }
            ].map((item) => (
              <div key={item.title} className="bg-white border border-emerald-200 rounded-xl p-8 pt-2 text-center">
                <div className="flex justify-center mb-4">
                  <div className="bg-emerald-100 p-3 rounded-full">
                    <item.icon className="h-8 w-8 text-emerald-600" />
                  </div>
                </div>
                <h4 className="text-xl font-bold text-emerald-900 mb-3">{item.title}</h4>
                <p className="text-base text-emerald-700">{item.description}</p>
              </div>
            ))}
          </div>
          {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {/* Jewellery Prices *
            <div className="bg-emerald-50 rounded-xl p-6">
              <h4 className="text-xl font-bold text-emerald-900 mb-6 text-center">Gold Jewellery</h4>
              <div className="space-y-3">
                {[
                  { carat: '9ct', price: '£36.36/G' },
                  { carat: '14ct', price: '£56.72/G' },
                  { carat: '18ct', price: '£72.72/G' },
                  { carat: '22ct', price: '£88.81/G' },
                  { carat: '24ct', price: '£96.96/G' },
                ].map((item) => (
                  <div key={item.carat} className="flex justify-between items-center py-2 border-b border-emerald-200">
                    <span className="font-medium text-emerald-900">Gold {item.carat}</span>
                    <span className="font-bold text-amber-600">{item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coin Prices 
            <div className="bg-emerald-50 rounded-xl p-6">
              <h4 className="text-xl font-bold text-emerald-900 mb-6 text-center">Gold Coins</h4>
              <div className="space-y-3">
                {[
                  { name: 'Sovereign', price: '£818.43' },
                  { name: 'Krugerrand', price: '£3443.98' },
                  { name: 'Britannia', price: '£3482.11' },
                ].map((item) => (
                  <div key={item.name} className="flex justify-between items-center py-2 border-b border-emerald-200">
                    <span className="font-medium text-emerald-900">{item.name}</span>
                    <span className="font-bold text-amber-600">{item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notice Box 
            <div className="bg-amber-50 border-l-4 border-amber-500 p-6 rounded-r-lg">
              <div className="flex items-start mb-4">
                <Shield className="w-8 h-8 text-amber-600 mr-3 flex-shrink-0" />
                <div>
                  <h4 className="text-xl font-bold text-emerald-900 mb-2">
                    WE ARE ONE OF THE ONLY COMPANIES WHO CAN GUARANTEE YOUR PRICES!
                  </h4>
                  <p className="text-emerald-700">
                    Customer Notice: We proudly display our actual payout prices. Whether you're selling a single item or a large quantity, you'll always get our best price — guaranteed.
                  </p>
                </div>
              </div>
              <p className="text-emerald-700 italic">
                When comparing gold buyers: the spot price is simply the global market rate for raw gold — What matters is the real, guaranteed price paid to you!
              </p>
            </div>
          </div> */}

          {/* CTA Section */}
          {/* <div className="text-center space-y-6 mb-16">
            <p className="text-lg font-medium text-emerald-900">
              To lock in your guaranteed prices - click below to sell your gold today
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-8 py-6 text-lg"
                asChild
              >
                <Link href="/sell/sell-gold-calculator">
                  Sell Your Gold Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-emerald-600 text-emerald-700 hover:bg-emerald-50 px-8 py-6 text-lg"
              >
                <Package className="mr-2 h-5 w-5" />
                Order a gold pack to send your items
              </Button>
            </div>
          </div> */}

         
          
        </div>
      </section>





      {/* Detailed Price Tables */}
      <section className="py-16 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-emerald-900 mb-12 text-center">Today's Gold Prices</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Gold Prices Table */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="bg-emerald-600 text-white p-4 rounded-t-xl">
                <h3 className="text-xl font-bold text-center">Gold Prices</h3>
              </div>
              <div className="text-sm p-4">
                <table className="w-full">
                  <tbody>
                    {Object.entries(GOLD_PURITY).map(([carat, purity]) => (
                      <tr key={carat} className="border-b border-emerald-100">
                        <td className="py-3 px-2 text-emerald-900">Gold {carat.toUpperCase()}</td>
                        <td className="py-3 px-2 text-right font-bold text-amber-600">
                          {goldPricePerGram > 0 ? `£${(goldPricePerGram * purity).toFixed(2)}/g` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Gold Coin Prices */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="bg-emerald-600 text-white p-4 rounded-t-xl">
                <h3 className="text-xl font-bold text-center">Gold Coin Prices</h3>
              </div>
              <div className="text-sm p-4">
                <table className="w-full">
                  <tbody>
                    {[
                      { type: 'Gold Sovereign - Mixed Years', weightInGrams: 7.3224 },
                      { type: 'Gold Half Sovereign', weightInGrams: 3.6612 },
                      { type: '1 Oz Gold Krugerrand (Random Year)', weightInGrams: 31.1035 },
                      { type: '1/2 Oz Gold Krugerrand (Mixed Years)', weightInGrams: 15.5518 },
                      { type: '1 Oz Gold Britannia', weightInGrams: 31.1035 },
                      { type: '1 Oz Gold Britannia - Pre 2012', weightInGrams: 31.1035 },
                      { type: '1/2 Oz Gold Britannia - 24ct version', weightInGrams: 15.5518 },
                    ].map((item) => (
                      <tr key={item.type} className="border-b border-emerald-100">
                        <td className="py-3 px-2 text-emerald-900">{item.type}</td>
                        <td className="py-3 px-2 text-right font-bold text-amber-600">
                          {goldPricePerGram > 0
                            ? `£${(goldPricePerGram * item.weightInGrams).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Gold Bar Prices */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="bg-emerald-600 text-white p-4 rounded-t-xl">
                <h3 className="text-xl font-bold text-center">Gold Bar Prices</h3>
              </div>
              <div className="text-sm p-4">
                <table className="w-full">
                  <tbody>
                    {[
                      { type: '1g Gold Bar', weightInGrams: 1 },
                      { type: '5g Gold Bar', weightInGrams: 5 },
                      { type: '10g Gold Bar', weightInGrams: 10 },
                      { type: '20g Gold Bar', weightInGrams: 20 },
                      { type: '50g Gold Bar', weightInGrams: 50 },
                      { type: '100g Gold Bar', weightInGrams: 100 },
                      { type: '250g Gold Bar', weightInGrams: 250 },
                      { type: '500g Gold Bar', weightInGrams: 500 },
                      { type: '1000g Gold Bar', weightInGrams: 1000 },
                      { type: '1 Oz Gold Bar', weightInGrams: 31.1035 },
                    ].map((item) => (
                      <tr key={item.type} className="border-b border-emerald-100">
                        <td className="py-3 px-2 text-emerald-900">{item.type}</td>
                        <td className="py-3 px-2 text-right font-bold text-amber-600">
                          {goldPricePerGram > 0
                            ? `£${(goldPricePerGram * item.weightInGrams).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Price Note */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-8">
            <p className="text-base text-center text-emerald-700">
              <strong>Please note:</strong> Although we make every effort to work off the fixed morning price, gold operates on a live and moving market, we therefore reserve the right to work off a live trading price when visiting our store.
            </p>
          </div>

          <div className="text-center">
            <Button
              variant="outline"
              className="border-emerald-600 text-emerald-700 hover:bg-emerald-50"
              asChild
            >
              <Link href="/pricing">
                All Gold Prices
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Information Sections */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-16">
            {/* Fully Insured Section */}
            <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-200 rounded-xl p-8">
              <h2 className="text-2xl font-bold text-emerald-900 mb-6">
                Sell Your Gold with Confidence – Fully Insured & Transparent Service
              </h2>
              <div className="text-sm text-emerald-700 space-y-4">
                <p>
                  Yes! We provide fully insured gold postage bags covering up to £2,500, ensuring that your valuables are tracked, insured, and secure when you send them to us—giving you peace of mind. As a trusted gold buyer, we are proud to have thousands of 5-star reviews from satisfied customers.
                </p>
                <p>
                  Our mission is to offer a transparent, hassle-free, and best-value gold selling service, so you receive top prices for your gold and precious metals. All items are processed under CCTV surveillance at our secure facility in Titan Forge Metals, London's renowned jewellery district.
                </p>
                <p>
                  If you choose not to use our insured pre-paid gold bags, we highly recommend using Royal Mail Special Delivery, which ensures your valuables remain insured and trackable throughout the journey.
                </p>
                <p className="font-semibold">
                  Sell your gold quickly, safely, and for the best price today!
                </p>
              </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Large Amounts */}
              <div className="bg-emerald-50 rounded-xl p-8">
                <h3 className="text-xl font-bold text-emerald-900 mb-6">
                  Best Way to Sell Gold Over £2,500
                </h3>
                <div className="text-sm space-y-4 text-emerald-700">
                  <p>
                    If you are selling gold worth more than £2,500, we recommend splitting your items into two separate parcels to ensure full insurance coverage and safe delivery.
                  </p>
                  <p>
                    For those selling larger volumes of gold, such as gold coins and gold bars, you are welcome to visit our Titan Forge Metals store in London—no appointment necessary. Our expert team is ready to provide you with a professional, transparent, and secure gold-selling experience.
                  </p>
                </div>
              </div>

              {/* Price Guarantee */}
              <div className="bg-amber-50 rounded-xl p-8">
                <h3 className="text-xl font-bold text-emerald-900 mb-6">
                  Our Price Guarantee – Get the Best Price for Your Gold
                </h3>
                <div className="text-sm space-y-4 text-emerald-700">
                  <p>
                    Our Price Guarantee ensures that you receive the best possible price for your gold, based on the latest live market rates. When you sell your gold to us, you are guaranteed to receive the price displayed on screen, provided that the items we receive match the details you listed when selling.
                  </p>
                  <p>
                    Please note that when using our guaranteed price service, you can sell up to £5,000 worth of gold in a single transaction. If you wish to sell more, you will need to lock in a separate sale.
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Process */}
            <div className="bg-white border border-emerald-200 rounded-xl p-8">
              <h3 className="text-xl font-bold text-emerald-900 mb-8">
                When Will I Receive My Payment?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    step: '1',
                    title: 'Gold Received & Verified',
                    description: 'As soon as we receive your gold, we test and authenticate your items.'
                  },
                  {
                    step: '2',
                    title: 'Same-Day Payment',
                    description: 'We use the Faster Payments Service, ensuring the money reaches your bank account on the same day.'
                  },
                  {
                    step: '3',
                    title: 'Secure & Hassle-Free',
                    description: 'All valuables are processed under CCTV surveillance, and payments are sent securely and promptly.'
                  }
                ].map((item) => (
                  <div key={item.step} className="text-center">
                    <div className="w-12 h-12 bg-amber-500 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                      {item.step}
                    </div>
                    <h4 className="text-lg font-bold text-emerald-900 mb-2">{item.title}</h4>
                    <p className="text-sm text-emerald-700">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Coins & Bars */}
            <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-xl p-8">
              <h3 className="text-xl font-bold mb-6">
                Do you pay more for gold coins and bars?
              </h3>
              <p className="text-xl mb-6 font-semibold">
                Yes! We absolutely do. Whether you're a gold investor or simply have gold coins and bars to sell, we offer better-than-scrap prices for these high-value items.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Higher Gold Purity',
                    description: 'Gold coins and bars are typically 22ct or 24ct, meaning they contain more gold and are worth more than standard jewellery.'
                  },
                  {
                    title: 'Daily Updated Prices',
                    description: 'Our rates are based on the latest LBMA pricing ensuring you receive the most accurate and competitive value for your gold.'
                  },
                  {
                    title: 'Trusted & Transparent',
                    description: 'We are a reputable gold buyer with thousands of 5-star reviews, providing a secure, hassle-free selling experience.'
                  }
                ].map((item) => (
                  <div key={item.title} className="bg-emerald-800/50 rounded-lg p-4">
                    <h4 className="text-lg font-bold mb-2">{item.title}</h4>
                    <p className="text-sm text-emerald-100">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-emerald-900 mb-12 text-center">
            Frequently Asked Questions (FAQs) – Your Guide to Selling Gold with Confidence
          </h2>
          
          <div className="space-y-6">
            {[
              {
                q: 'Where can I check today\'s gold prices?',
                a: 'You can find out the price of 9ct gold today by checking our website. We display all the prices of the different carats of gold clearly. The gold price is at an all time high and you will be amazed at how much cash you can get for selling gold.'
              },
              {
                q: 'How do I find today\'s scrap gold price?',
                a: 'Today\'s scrap gold price is shown clearly on our website. We buy scrap gold at the highest prices. If you are looking to sell gold online  in the UK then we will pay you the UK\'s best price for scrap gold.'
              },
              {
                q: 'Is it safe to sell gold in the UK?',
                a: 'The first thing to remember when choosing a gold buyer is check out their reputation. We have been trading for over 10 years and have a 5* rating on Trustpilot with thousands of 5* reviews for buying gold in the UK.'
              },
              {
                q: 'When is the best time to sell my gold?',
                a: 'Gold is at an all-time high; this makes it a great time to sell gold in the UK. Selling your gold to us guarantees fantastic customer service, transparent process and the highest prices for your gold.'
              },
              {
                q: 'How is gold weight measured?',
                a: 'We measure the weight of gold in grams and you can see the exact value of 1g of gold by checking out the prices section of our website. As gold is near historic highs you will be surprised to learn how much money you get for 1g of gold.'
              },
              {
                q: 'Where should I sell my gold?',
                a: 'The answer is easy. Do you want the highest price for your gold? Do you want to sell to the UK\'s number one gold buyers? Do you want unparalleled customer service? Do you want same day payment? If the answer to those questions is yes then you should sell your gold to us.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-900 mb-3">{faq.q}</h3>
                <p className="text-sm text-emerald-700">{faq.a}</p>
              </div>
            ))}
          </div>

          {/* Final CTA */}
          <div className="mt-12 text-center">
            <div className="inline-flex items-center justify-center space-x-4 bg-white rounded-full px-8 py-4 shadow-lg">
              <MapPin className="h-6 w-6 text-emerald-600" />
              <div>
                <p className="text-base font-bold text-emerald-900">Visit Our Store</p>
                <p className="text-lg text-emerald-700">Open Monday to Friday, 9am to 4pm</p>
              </div>
              <div className="h-8 w-px bg-emerald-200"></div>
              <Clock className="h-6 w-6 text-emerald-600" />
              <div>
                <p className="text-base font-bold text-emerald-900">Same-Day Payment</p>
                <p className="text-lg text-emerald-700">Get paid the same day via bank transfer</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}