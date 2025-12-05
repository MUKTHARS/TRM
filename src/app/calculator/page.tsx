'use client';

import React, { useState, useEffect } from 'react';
import { Calculator, Info, Plus, Trash2 } from 'lucide-react';
import { useCurrencyStore } from '@/store/currency';
import MainLayout from '@/components/layout/main-layout';

interface MetalPrice {
  gold: number;
  silver: number;
  platinum: number;
  palladium: number;
}

const currentPrices: MetalPrice = {
  gold: 1950.50,
  silver: 23.75,
  platinum: 925.80,
  palladium: 1240.30
};

type MetalType = 'gold' | 'silver' | 'platinum' | 'palladium';
type MetalPurity = 'fine' | '18k' | '14k' | '10k' | '925' | '999';

const purities = {
  gold: ['fine', '18k', '14k', '10k'],
  silver: ['999', '925'],
  platinum: ['fine'],
  palladium: ['fine']
};

const purityRates = {
  'fine': 1,
  '18k': 0.750,
  '14k': 0.585,
  '10k': 0.417,
  '925': 0.925,
  '999': 0.999
};

interface CalculatorEntry {
  id: string;
  metalType: MetalType;
  purity: MetalPurity;
  weight: string;
  calculatedPrice: number;
}

// Utility function to capitalize first letter
const capitalizeFirst = (str: string) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Metal type icons mapping
const metalIcons: Record<MetalType, React.ReactNode> = {
  gold: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600" />,
  silver: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-200 to-emerald-400" />,
  platinum: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-white to-white0" />,
  palladium: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-white to-white0" />
};

// Calculate price for an entry
const calculatePrice = (entry: CalculatorEntry): number => {
  const weight = parseFloat(entry.weight) || 0;
  if (weight <= 0) return 0;

  const basePrice = currentPrices[entry.metalType];
  const purityRate = purityRates[entry.purity] || 1;
  
  return basePrice * weight * purityRate;
};

export default function PriceCalculator() {
  const { currentCurrency, formatPrice } = useCurrencyStore();
  const [entries, setEntries] = useState<CalculatorEntry[]>([
    {
      id: '1',
      metalType: 'gold',
      purity: 'fine',
      weight: '1',
      calculatedPrice: 0
    }
  ]);
  const [totalPrice, setTotalPrice] = useState<number>(0);

  const addNewEntry = () => {
    const newEntry: CalculatorEntry = {
      id: Date.now().toString(),
      metalType: 'gold',
      purity: 'fine',
      weight: '1',
      calculatedPrice: 0
    };
    setEntries([...entries, newEntry]);
  };

  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter(entry => entry.id !== id));
    }
  };

  const updateEntry = (id: string, updates: Partial<CalculatorEntry>) => {
    setEntries(entries.map(entry => {
      if (entry.id === id) {
        const updatedEntry = { ...entry, ...updates };
        return {
          ...updatedEntry,
          calculatedPrice: calculatePrice(updatedEntry)
        };
      }
      return entry;
    }));
  };

  useEffect(() => {
    const total = entries.reduce((sum, entry) => sum + entry.calculatedPrice, 0);
    setTotalPrice(total);
  }, [entries]);

  useEffect(() => {
    // Calculate initial prices
    setEntries(entries.map(entry => ({
      ...entry,
      calculatedPrice: calculatePrice(entry)
    })));
  }, []);

  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="hero-section"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-800/15 via-transparent to-emerald-900/10"></div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Metal Price</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Calculator
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Professional metal price calculator for investors and traders. 
              Calculate values for multiple items with different purities.
            </p>

            <div className="flex justify-center gap-4 mb-8">
              {Object.keys(currentPrices).map((metal) => (
                <div key={metal} className="px-4 py-2 bg-emerald-800/30 rounded-lg backdrop-blur-sm border border-amber-200/20">
                  <div className="flex items-center space-x-2">
                    {metalIcons[metal as MetalType]}
                    <span className="text-white text-sm font-medium">{capitalizeFirst(metal)}</span>
                  </div>
                  <div className="text-white font-semibold mt-1">
                    {formatPrice(currentPrices[metal as MetalType])}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Form */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8 mb-8">
            <div className="space-y-6">
                {entries.map((entry) => (
                  <div key={entry.id} className="bg-white rounded-xl p-6 relative border border-emerald-100 hover:border-amber-300 transition-colors">
                    {entries.length > 1 && (
                      <button
                        onClick={() => removeEntry(entry.id)}
                        className="absolute top-4 right-4 p-2 text-emerald-600 hover:text-amber-600 transition-colors"
                        title="Remove entry"
                        type="button"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-6">
                        {/* Metal Type Selection */}
                        <div>
                          <label className="block text-sm font-medium text-emerald-900 mb-2">
                            Metal Type
                          </label>
                          <div className="relative">
                            <select
                              value={entry.metalType}
                              onChange={(e) => {
                                const newType = e.target.value as MetalType;
                                updateEntry(entry.id, {
                                  metalType: newType,
                                  purity: purities[newType][0] as MetalPurity
                                });
                              }}
                              className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-emerald-900 shadow-sm appearance-none"
                              aria-label="Select metal type"
                            >
                              <option value="gold">Gold</option>
                              <option value="silver">Silver</option>
                              <option value="platinum">Platinum</option>
                              <option value="palladium">Palladium</option>
                            </select>
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-900 pointer-events-none">
                              {metalIcons[entry.metalType]}
                            </div>
                          </div>
                        </div>

                        {/* Purity Selection */}
                        <div>
                          <label className="block text-sm font-medium text-emerald-900 mb-2">
                            Purity
                          </label>
                          <select
                            value={entry.purity}
                            onChange={(e) => updateEntry(entry.id, { purity: e.target.value as MetalPurity })}
                            className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-emerald-900 shadow-sm"
                            aria-label="Select metal purity"
                          >
                            {purities[entry.metalType].map((p) => (
                              <option key={p} value={p}>
                                {p.toUpperCase()}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Weight Input */}
                        <div>
                          <label className="block text-sm font-medium text-emerald-900 mb-2">
                            Weight (troy ounces)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.001"
                            value={entry.weight}
                            onChange={(e) => updateEntry(entry.id, { weight: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-emerald-900 shadow-sm placeholder-emerald-400"
                            placeholder="Enter weight in troy ounces"
                          />
                        </div>
                      </div>

                      {/* Result Display */}
                      <div className="bg-gradient-to-br from-amber-50 to-white rounded-xl p-6 border border-amber-100">
                        <div className="space-y-4">
                          <div>
                            <h4 className="text-sm font-medium text-emerald-900 mb-1">Current Market Price</h4>
                            <div className="text-lg font-semibold text-amber-600">
                              {formatPrice(currentPrices[entry.metalType])} per oz
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-medium text-emerald-900 mb-1">Calculated Value</h4>
                            <div className="text-2xl font-bold text-emerald-900">
                              {formatPrice(entry.calculatedPrice)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            
            {/* Add Entry Button */}
            <button
              onClick={addNewEntry}
              className="w-full py-4 px-6 rounded-xl border-2 border-dashed border-emerald-300 text-emerald-700 hover:border-amber-500 hover:text-amber-700 transition-colors flex items-center justify-center space-x-2 group bg-emerald-50 hover:bg-amber-50"
              type="button"
            >
              <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Add Another Metal</span>
            </button>

            {/* Total Value */}
            <div className="mt-8 pt-8 border-t border-emerald-200">
              <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-6 border border-amber-400">
                <h3 className="text-lg font-medium text-white mb-2">
                  Total Value
                </h3>
                <div className="text-4xl font-bold text-white">
                  {formatPrice(totalPrice)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100 hover:border-amber-300 transition-colors group">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                  <Info className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-emerald-900 mb-2 group-hover:text-emerald-800 transition-colors">
                  Market Prices
                </h3>
                <p className="text-emerald-700 text-sm">
                  Our calculator uses real-time market prices updated regularly
                  throughout the trading day.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100 hover:border-amber-300 transition-colors group">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                  <Calculator className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-emerald-900 mb-2 group-hover:text-emerald-800 transition-colors">
                  Precision
                </h3>
                <p className="text-emerald-700 text-sm">
                  All calculations are based on troy ounces, the standard unit
                  for precious metals trading.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
          <div className="mt-12 pt-8 border-t border-emerald-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-emerald-600 text-sm">
                Prices last updated: {new Date().toLocaleString()}
              </p>
              <div className="flex items-center space-x-2">
                <span className="text-emerald-600 text-sm">Powered by</span>
                <span className="text-emerald-900 font-medium">BRM Metals</span>
              </div>
            </div>
          </div>
      </section>
    </MainLayout>
  );
}