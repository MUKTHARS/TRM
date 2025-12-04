'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Calculator,
  Plus,
  Trash2,
  Scale,
  DollarSign,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Sparkles,
  TrendingUp,
  Package,
  Coins,
  Gem,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'react-hot-toast';

// Types
type MetalType = 'Gold' | 'Silver' | 'Platinum' | 'Palladium';
type FormType = 'Jewellery' | 'Coins' | 'Bars' | 'Scrap';
type Condition = 'Excellent' | 'Good' | 'Fair' | 'Poor';

interface SellEntry {
  id: string;
  metalType: MetalType;
  form: FormType;
  condition: Condition;
  weight: string; // in grams
  purity: string;
  calculatedValue: number;
  pricePerGram: number;
}

// Current market prices per gram (mock - should come from API)
const currentPrices: Record<MetalType, number> = {
  'Gold': 65.50,
  'Silver': 0.85,
  'Platinum': 32.20,
  'Palladium': 45.80
};

// Purity multipliers
const purityMultipliers: Record<string, number> = {
  '24K': 1.0,
  '22K': 0.9167,
  '18K': 0.75,
  '14K': 0.5833,
  '10K': 0.4167,
  '99.99%': 0.9999,
  '99.9%': 0.999,
  '99%': 0.99,
  '95%': 0.95,
  '92.5%': 0.925,
  '90%': 0.90
};

// Condition multipliers
const conditionMultipliers: Record<Condition, number> = {
  'Excellent': 1.0,
  'Good': 0.95,
  'Fair': 0.85,
  'Poor': 0.70
};

// Available purities by metal type
const puritiesByMetal: Record<MetalType, string[]> = {
  'Gold': ['24K', '22K', '18K', '14K', '10K', '99.99%', '99.9%'],
  'Silver': ['99.99%', '99.9%', '99%', '92.5%', '90%'],
  'Platinum': ['99.99%', '99.9%', '99%', '95%'],
  'Palladium': ['99.99%', '99.9%', '99%', '95%']
};

const forms: FormType[] = ['Jewellery', 'Coins', 'Bars', 'Scrap'];
const conditions: Condition[] = ['Excellent', 'Good', 'Fair', 'Poor'];
const metals: MetalType[] = ['Gold', 'Silver', 'Platinum', 'Palladium'];

export default function SellPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [entries, setEntries] = useState<SellEntry[]>([
    {
      id: '1',
      metalType: 'Gold',
      form: 'Jewellery',
      condition: 'Good',
      weight: '',
      purity: '18K',
      calculatedValue: 0,
      pricePerGram: 0
    }
  ]);

  const [currentMarketPrices, setCurrentMarketPrices] = useState(currentPrices);

  // Initialize from URL params
  useEffect(() => {
    const metalParam = searchParams.get('metalType');
    if (metalParam) {
      const metal = metalParam.charAt(0) + metalParam.slice(1).toLowerCase() as MetalType;
      if (metals.includes(metal)) {
        const purities = puritiesByMetal[metal];
        const defaultPurity = purities && purities.length > 0 ? purities[0]! : '18K';
        setEntries([{
          id: '1',
          metalType: metal,
          form: 'Jewellery',
          condition: 'Good',
          weight: '',
          purity: defaultPurity,
          calculatedValue: 0,
          pricePerGram: 0
        }]);
      }
    }
  }, [searchParams]);

  // Calculate value for an entry
  const calculateEntryValue = (entry: SellEntry): number => {
    const weight = parseFloat(entry.weight) || 0;
    if (weight <= 0) return 0;

    const basePrice = currentMarketPrices[entry.metalType];
    const purityMultiplier = purityMultipliers[entry.purity] || 0.5;
    const conditionMultiplier = conditionMultipliers[entry.condition];
    
    const pricePerGram = basePrice * purityMultiplier * conditionMultiplier;
    return weight * pricePerGram;
  };

  // Update entry
  const updateEntry = (id: string, updates: Partial<SellEntry>) => {
    setEntries(entries.map(entry => {
      if (entry.id === id) {
        const updatedEntry = { ...entry, ...updates };
        // Auto-update purity if metal type changes
        if (updates.metalType) {
          const purities = puritiesByMetal[updates.metalType];
          if (purities && !purities.includes(updatedEntry.purity)) {
            updatedEntry.purity = purities[0] || '18K';
          }
        }
        const calculatedValue = calculateEntryValue(updatedEntry);
        const weight = parseFloat(updatedEntry.weight) || 0;
        const pricePerGram = weight > 0 ? calculatedValue / weight : 0;
        return {
          ...updatedEntry,
          calculatedValue,
          pricePerGram
        };
      }
      return entry;
    }));
  };

  // Add new entry
  const addEntry = () => {
    const newEntry: SellEntry = {
      id: Date.now().toString(),
      metalType: 'Gold',
      form: 'Jewellery',
      condition: 'Good',
      weight: '',
      purity: '18K',
      calculatedValue: 0,
      pricePerGram: 0
    };
    setEntries([...entries, newEntry]);
  };

  // Remove entry
  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter(entry => entry.id !== id));
      toast.success('Item removed');
    } else {
      toast.error('At least one item is required');
    }
  };

  // Calculate total value
  const totalValue = useMemo(() => {
    return entries.reduce((sum, entry) => sum + entry.calculatedValue, 0);
  }, [entries]);

  // Get form icon
  const getFormIcon = (form: FormType) => {
    switch (form) {
      case 'Jewellery':
        return <Gem className="w-5 h-5" />;
      case 'Coins':
        return <Coins className="w-5 h-5" />;
      case 'Bars':
        return <Package className="w-5 h-5" />;
      case 'Scrap':
        return <Scale className="w-5 h-5" />;
    }
  };

  // Get metal color
  const getMetalColor = (metal: MetalType) => {
    switch (metal) {
      case 'Gold':
        return 'from-white to-black';
      case 'Silver':
        return 'from-silver-400 to-silver-600';
      case 'Platinum':
        return 'from-platinum-400 to-platinum-600';
      case 'Palladium':
        return 'from-black to-black';
    }
  };

  // Handle proceed
  const handleProceed = () => {
    // Validate entries
    const validEntries = entries.filter(e => parseFloat(e.weight) > 0);
    if (validEntries.length === 0) {
      toast.error('Please add at least one item with weight');
      return;
    }

    // Navigate to sell request page with data
    const sellData = {
      items: validEntries.map(e => ({
        metalType: e.metalType,
        form: e.form,
        condition: e.condition,
        weight: parseFloat(e.weight),
        purity: e.purity,
        estimatedValue: e.calculatedValue
      })),
      totalValue
    };

    // Store in sessionStorage or navigate with state
    sessionStorage.setItem('sellRequestData', JSON.stringify(sellData));
    router.push('/sell/request');
  };

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-black via-black to-black text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Sell Your Precious Metals
            </h1>
            <p className="text-xl lg:text-2xl text-white mb-8 leading-relaxed">
              Calculate the value of your items and get the best price. Add multiple items to see your total.
            </p>
            
            {/* Current Prices Display */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              {metals.map(metal => (
                <div
                  key={metal}
                  className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20"
                >
                  <div className="text-sm text-white mb-1">{metal}</div>
                  <div className="text-xl font-bold text-white">
                    {formatCurrency(currentMarketPrices[metal])}/g
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-white to-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-white p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-black flex items-center">
                <Calculator className="w-6 h-6 mr-2 text-black" />
                Your Items
              </h2>
              <Button
                onClick={addEntry}
                variant="outline"
                size="sm"
                className="flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </div>

            <div className="space-y-6">
              {entries.map((entry, index) => (
                <div
                  key={entry.id}
                  className="bg-gradient-to-br from-white to-white rounded-xl p-6 border-2 border-white hover:border-white transition-all duration-300 relative"
                >
                  {entries.length > 1 && (
                    <button
                      onClick={() => removeEntry(entry.id)}
                      className="absolute top-4 right-4 p-2 text-white hover:text-black0 transition-colors rounded-full hover:bg-white"
                      type="button"
                      title="Remove item"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}

                  <div className="mb-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className={`w-10 h-10 bg-gradient-to-br ${getMetalColor(entry.metalType)} rounded-lg flex items-center justify-center text-white`}>
                        {getFormIcon(entry.form)}
                      </div>
                      <span className="text-lg font-semibold text-black">
                        Item {index + 1}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Metal Type */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">
                        Metal Type *
                      </label>
                      <select
                        value={entry.metalType}
                        onChange={(e) => updateEntry(entry.id, { metalType: e.target.value as MetalType })}
                        className="w-full px-4 py-2.5 border border-white rounded-lg focus:ring-2 focus:ring-white focus:border-white text-black"
                      >
                        {metals.map(metal => (
                          <option key={metal} value={metal}>{metal}</option>
                        ))}
                      </select>
                    </div>

                    {/* Form */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">
                        Form *
                      </label>
                      <select
                        value={entry.form}
                        onChange={(e) => updateEntry(entry.id, { form: e.target.value as FormType })}
                        className="w-full px-4 py-2.5 border border-white rounded-lg focus:ring-2 focus:ring-white focus:border-white text-black"
                      >
                        {forms.map(form => (
                          <option key={form} value={form}>{form}</option>
                        ))}
                      </select>
                    </div>

                    {/* Condition */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">
                        Condition *
                      </label>
                      <select
                        value={entry.condition}
                        onChange={(e) => updateEntry(entry.id, { condition: e.target.value as Condition })}
                        className="w-full px-4 py-2.5 border border-white rounded-lg focus:ring-2 focus:ring-white focus:border-white text-black"
                      >
                        {conditions.map(condition => (
                          <option key={condition} value={condition}>{condition}</option>
                        ))}
                      </select>
                    </div>

                    {/* Weight */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">
                        Weight (grams) *
                      </label>
                      <div className="relative">
                        <Scale className="absolute left-3 top-2.5 w-5 h-5 text-white" />
                        <input
                          type="number"
                          value={entry.weight}
                          onChange={(e) => updateEntry(entry.id, { weight: e.target.value })}
                          placeholder="0.00"
                          step="0.01"
                          min="0"
                          className="w-full pl-10 pr-4 py-2.5 border border-white rounded-lg focus:ring-2 focus:ring-white focus:border-white text-black"
                        />
                      </div>
                    </div>

                    {/* Purity */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">
                        Purity *
                      </label>
                      <select
                        value={entry.purity}
                        onChange={(e) => updateEntry(entry.id, { purity: e.target.value })}
                        className="w-full px-4 py-2.5 border border-white rounded-lg focus:ring-2 focus:ring-white focus:border-white text-black"
                      >
                        {puritiesByMetal[entry.metalType].map(purity => (
                          <option key={purity} value={purity}>{purity}</option>
                        ))}
                      </select>
                    </div>

                    {/* Calculated Value Display */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-2">
                        Estimated Value
                      </label>
                      <div className="px-4 py-2.5 bg-white border border-white rounded-lg">
                        <div className="text-2xl font-bold text-black">
                          {formatCurrency(entry.calculatedValue)}
                        </div>
                        {parseFloat(entry.weight) > 0 && (
                          <div className="text-xs text-black mt-1">
                            {formatCurrency(entry.pricePerGram)}/g
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Info Box */}
                  {parseFloat(entry.weight) > 0 && (
                    <div className="mt-4 p-3 bg-white border border-white rounded-lg">
                      <div className="flex items-start">
                        <AlertCircle className="w-5 h-5 text-black mr-2 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-black">
                          <strong>{entry.metalType}</strong> {entry.form.toLowerCase()} ({entry.condition.toLowerCase()} condition) 
                          - {entry.weight}g at {entry.purity} purity
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Total Summary */}
            <div className="mt-8 pt-8 border-t-2 border-white">
              <div className="bg-gradient-to-br from-white to-white rounded-xl p-6 border-2 border-white">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-white to-black rounded-lg flex items-center justify-center text-white">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-black">Total Estimated Value</h3>
                      <p className="text-sm text-white">Based on current market prices</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold text-black">
                      {formatCurrency(totalValue)}
                    </div>
                    <div className="text-sm text-white mt-1">
                      {entries.filter(e => parseFloat(e.weight) > 0).length} item(s)
                    </div>
                  </div>
                </div>

                {/* Breakdown */}
                {entries.filter(e => parseFloat(e.weight) > 0).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white">
                    <div className="space-y-2">
                      {entries
                        .filter(e => parseFloat(e.weight) > 0)
                        .map((entry, index) => (
                          <div key={entry.id} className="flex items-center justify-between text-sm">
                            <span className="text-black">
                              Item {index + 1}: {entry.metalType} {entry.form} ({entry.weight}g)
                            </span>
                            <span className="font-semibold text-black">
                              {formatCurrency(entry.calculatedValue)}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-between items-center">
              <div className="flex items-center space-x-2 text-sm text-white">
                <CheckCircle className="w-5 h-5 text-white" />
                <span>All calculations are estimates. Final value determined after professional evaluation.</span>
              </div>
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  onClick={() => router.push('/sell/process')}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  How It Works
                </Button>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-black to-black hover:from-black hover:to-black text-white shadow-lg px-8"
                  onClick={handleProceed}
                  disabled={totalValue === 0}
                >
                  Proceed to Submit
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-6 border border-white">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                  <Calculator className="w-5 h-5 text-black" />
                </div>
                <h3 className="font-semibold text-black">Need Help?</h3>
              </div>
              <p className="text-sm text-white mb-4">
                Use our calculator to estimate your metal's value before selling.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/calculator')}
              >
                Open Calculator
              </Button>
            </div>

            <div className="bg-white rounded-lg p-6 border border-white">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-black" />
                </div>
                <h3 className="font-semibold text-black">Live Prices</h3>
              </div>
              <p className="text-sm text-white mb-4">
                Prices are updated in real-time based on current market rates.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/pricing')}
              >
                View Live Prices
              </Button>
            </div>

            <div className="bg-white rounded-lg p-6 border border-white">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-black" />
                </div>
                <h3 className="font-semibold text-black">Secure Process</h3>
              </div>
              <p className="text-sm text-white mb-4">
                Learn about our secure and transparent selling process.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/sell/process')}
              >
                View Process
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
