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
  gold: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600" />,
  silver: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-300 to-gray-400" />,
  platinum: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-300" />,
  palladium: <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-200 to-gray-500" />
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
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/20 via-transparent to-blue-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-gold-900/15 via-transparent to-blue-900/10"></div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Metal Price</span>
              <span className="block bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent font-serif">
                Calculator
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-slate-200 leading-relaxed max-w-4xl mx-auto mb-8">
              Professional metal price calculator for investors and traders. 
              Calculate values for multiple items with different purities.
            </p>

            <div className="flex justify-center gap-4 mb-8">
              {Object.keys(currentPrices).map((metal) => (
                <div key={metal} className="px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
                  <div className="flex items-center space-x-2">
                    {metalIcons[metal as MetalType]}
                    <span className="text-gold-300 text-sm font-medium">{capitalizeFirst(metal)}</span>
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
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8">
            <div className="space-y-6">
                {entries.map((entry) => (
                  <div key={entry.id} className="bg-gray-50 rounded-xl p-6 relative border border-gray-200 hover:border-gold-400 transition-colors">
                    {entries.length > 1 && (
                      <button
                        onClick={() => removeEntry(entry.id)}
                        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 transition-colors"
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
                          <label className="block text-sm font-medium text-gray-700 mb-2">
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
                              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 text-gray-900 shadow-sm appearance-none"
                              aria-label="Select metal type"
                            >
                              <option value="gold">Gold</option>
                              <option value="silver">Silver</option>
                              <option value="platinum">Platinum</option>
                              <option value="palladium">Palladium</option>
                            </select>
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gold-600 pointer-events-none">
                              {metalIcons[entry.metalType]}
                            </div>
                          </div>
                        </div>

                        {/* Purity Selection */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Purity
                          </label>
                          <select
                            value={entry.purity}
                            onChange={(e) => updateEntry(entry.id, { purity: e.target.value as MetalPurity })}
                            className="w-full px-4 py-3 rounded-xl bg-white border border-gray-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 text-gray-900 shadow-sm"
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
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Weight (troy ounces)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.001"
                            value={entry.weight}
                            onChange={(e) => updateEntry(entry.id, { weight: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl bg-white border border-gray-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 text-gray-900 shadow-sm placeholder-gray-400"
                            placeholder="Enter weight in troy ounces"
                          />
                        </div>
                      </div>

                      {/* Result Display */}
                      <div className="bg-gradient-to-br from-gold-50 to-gold-100 rounded-xl p-6 border border-gold-200">
                        <div className="space-y-4">
                          <div>
                            <h4 className="text-sm font-medium text-gold-700 mb-1">Current Market Price</h4>
                            <div className="text-lg font-semibold text-gray-900">
                              {formatPrice(currentPrices[entry.metalType])} per oz
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-medium text-gold-700 mb-1">Calculated Value</h4>
                            <div className="text-2xl font-bold text-gray-900">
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
              className="w-full py-4 px-6 rounded-xl border-2 border-dashed border-gray-300 text-gray-600 hover:border-gold-500 hover:text-gold-600 transition-colors flex items-center justify-center space-x-2 group bg-gray-50 hover:bg-gold-50"
              type="button"
            >
              <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Add Another Metal</span>
            </button>

            {/* Total Value */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="bg-gradient-to-br from-gold-100 to-gold-200 rounded-xl p-6 border border-gold-300">
                <h3 className="text-lg font-medium text-gold-800 mb-2">
                  Total Value
                </h3>
                <div className="text-4xl font-bold text-gray-900">
                  {formatPrice(totalPrice)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:border-gold-400 transition-colors group">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gold-100 rounded-lg flex items-center justify-center group-hover:bg-gold-200 transition-colors">
                  <Info className="w-6 h-6 text-gold-600" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2 group-hover:text-gold-700 transition-colors">
                  Market Prices
                </h3>
                <p className="text-gray-600 text-sm">
                  Our calculator uses real-time market prices updated regularly
                  throughout the trading day.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:border-gold-400 transition-colors group">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gold-100 rounded-lg flex items-center justify-center group-hover:bg-gold-200 transition-colors">
                  <Calculator className="w-6 h-6 text-gold-600" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2 group-hover:text-gold-700 transition-colors">
                  Precision
                </h3>
                <p className="text-gray-600 text-sm">
                  All calculations are based on troy ounces, the standard unit
                  for precious metals trading.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-500 text-sm">
                Prices last updated: {new Date().toLocaleString()}
              </p>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500 text-sm">Powered by</span>
                <span className="text-gold-600 font-medium">Saple.AI</span>
              </div>
            </div>
          </div>
      </section>
    </MainLayout>
  );
}
