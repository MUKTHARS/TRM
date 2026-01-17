'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, Clock, BarChart3, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { usePrices } from '@/hooks/usePrices';
import { PriceCard } from './PriceCard';

interface PriceData {
  metal: string;
  price: number;
  change: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume: number;
  lastUpdate: Date;
  symbol: string;
  icon: string;
}

// Enhanced mock data with more realistic pricing
const initialPriceData: PriceData[] = [
  {
    metal: 'Gold',
    price: 1615.47,
    change: 12.05,
    changePercent: 0.75,
    high24h: 1627.60,
    low24h: 1602.55,
    volume: 125000,
    lastUpdate: new Date(),
    symbol: 'XAU/GBP',
    icon: '🥇'
  },
  {
    metal: 'Silver',
    price: 20.04,
    change: -0.67,
    changePercent: -3.23,
    high24h: 20.87,
    low24h: 19.86,
    volume: 89000,
    lastUpdate: new Date(),
    symbol: 'XAG/GBP',
    icon: '🥈'
  },
  {
    metal: 'Platinum',
    price: 804.34,
    change: 6.89,
    changePercent: 0.86,
    high24h: 807.75,
    low24h: 795.47,
    volume: 45000,
    lastUpdate: new Date(),
    symbol: 'XPT/GBP',
    icon: '🏅'
  },
  {
    metal: 'Palladium',
    price: 984.75,
    change: -9.84,
    changePercent: -0.99,
    high24h: 996.96,
    low24h: 980.26,
    volume: 23000,
    lastUpdate: new Date(),
    symbol: 'XPD/GBP',
    icon: '⚪'
  }
];

interface LivePricesProps {
  variant?: 'hero' | 'section' | 'compact';
  showChart?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
  useApi?: boolean;
}

export function LivePrices({
  variant = 'section',
  showChart = false,
  autoRefresh = true,
  refreshInterval = 30000,
  useApi = true
}: LivePricesProps) {
  const [priceData, setPriceData] = useState<PriceData[]>(initialPriceData);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [selectedMetal, setSelectedMetal] = useState(0);
  const { prices: metalPrices, loading: apiLoading, fetchCurrentPrices } = usePrices();

  // Convert MetalPrice[] to PriceData[] format
  const convertMetalPricesToPriceData = (metalPrices: any[]): PriceData[] => {
    const metalMap: { [key: string]: { icon: string; symbol: string } } = {
      'Gold': { icon: '🥇', symbol: 'XAU/GBP' },
      'Silver': { icon: '🥈', symbol: 'XAG/GBP' },
      'Platinum': { icon: '🏅', symbol: 'XPT/GBP' },
      'Palladium': { icon: '⚪', symbol: 'XPD/GBP' },
    };

    // Group prices by main metal type
    const grouped: { [key: string]: any[] } = {};
    metalPrices.forEach((p) => {
      const metalType = p.metalType?.split(' ')[0].toLowerCase();
      if (metalType) {
        if (!grouped[metalType]) grouped[metalType] = [];
        grouped[metalType].push(p);
      }
    });

    return Object.entries(grouped).map(([metalType, prices]) => {
      const metalName = metalType.charAt(0).toUpperCase() + metalType.slice(1);
      const avgPrice = prices.reduce((sum, p) => sum + (p.pricePerOunce || 0), 0) / prices.length;
      const meta = metalMap[metalName] || { icon: '🪙', symbol: metalName };

      return {
        metal: metalName,
        price: avgPrice,
        change: 0,
        changePercent: 0,
        high24h: avgPrice * 1.02,
        low24h: avgPrice * 0.98,
        volume: prices.length * 1000,
        lastUpdate: new Date(prices[0].lastUpdated || new Date()),
        symbol: meta.symbol,
        icon: meta.icon
      };
    });
  };

  // Fetch prices from API or simulate updates
  const updatePrices = async () => {
    if (useApi && metalPrices.length > 0) {
      try {
        const convertedPrices = convertMetalPricesToPriceData(metalPrices);
        if (convertedPrices.length > 0) {
          setPriceData(convertedPrices);
          setLastUpdate(new Date());
        } else {
          simulatePriceUpdates();
        }
      } catch (error) {
        console.error('Failed to convert API prices:', error);
        simulatePriceUpdates();
      }
    } else {
      simulatePriceUpdates();
    }
  };

  // Simulate real-time price updates
  const simulatePriceUpdates = () => {
    setPriceData(prevData =>
      prevData.map(item => {
        const volatility = item.metal === 'Gold' ? 0.5 :
          item.metal === 'Silver' ? 1.2 :
            item.metal === 'Platinum' ? 0.8 : 1.0;

        const randomChange = (Math.random() - 0.5) * volatility;
        const newPrice = Math.max(0, item.price + randomChange);
        const change = newPrice - (item.price - item.change); // Calculate from original price
        const changePercent = (change / (item.price - item.change)) * 100;

        return {
          ...item,
          price: newPrice,
          change: change,
          changePercent: changePercent,
          lastUpdate: new Date()
        };
      })
    );
    setLastUpdate(new Date());
  };

  const refreshPrices = async () => {
    setIsLoading(true);
    await fetchCurrentPrices();
    setIsLoading(false);
  };

  // Update prices when metalPrices change
  useEffect(() => {
    updatePrices();
  }, [metalPrices]);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(updatePrices, refreshInterval);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [autoRefresh, refreshInterval, metalPrices]);

  // Auto-rotate selected metal for hero variant
  useEffect(() => {
    if (variant === 'hero') {
      const interval = setInterval(() => {
        setSelectedMetal(prev => (prev + 1) % priceData.length);
      }, 3000);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [variant, priceData.length]);

  if (variant === 'hero') {
    return (
      <div className="bg-emerald-800 bg-opacity-10 backdrop-blur-lg rounded-3xl p-8 border border-emerald-500/20 shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 group">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-emerald-900">Live Market Prices</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-gold-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-emerald-700">Live</span>
            </div>
            <button
              type="button"
              onClick={refreshPrices}
              disabled={isLoading}
              className="p-2 rounded-full hover:bg-emerald-50 hover:bg-opacity-10 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 text-emerald-700 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {priceData.map((item, index) => (
            <PriceCard
              key={item.metal}
              {...item}
              isSelected={index === selectedMetal}
              onClick={() => setSelectedMetal(index)}
            />
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-emerald-200 border-opacity-20">
          <Button
            variant="outline"
            className="w-full border-emerald-600 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-700 group"
            asChild
          >
            <a href="/pricing">
              View Detailed Charts
              <BarChart3 className="ml-2 w-4 h-4 group-hover:scale-110 transition-transform" />
            </a>
          </Button>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-emerald-900">Live Prices</h3>
          <div className="flex items-center space-x-2 text-sm text-emerald-700">
            <Activity className="w-4 h-4" />
            <span>Live</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {priceData.slice(0, 4).map((item) => {
            const isPositive = item.change >= 0;
            return (
              <div key={item.metal} className="text-center p-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 transition-colors">
                <div className="text-base font-bold text-emerald-900">{formatCurrency(item.price)}</div>
                <div className="text-sm text-emerald-700">{item.metal}</div>
                <div className={`text-xs ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Default section variant
  return (
    <section className="py-16 bg-gradient-to-br from-white via-emerald-50/30 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-gold-100 to-emerald-100 rounded-full mb-6 hover:from-gold-200 hover:to-emerald-200 transition-all duration-300 cursor-pointer shadow-lg">
            <Activity className="w-5 h-5 mr-3 text-emerald-700" />
            <span className="text-sm font-semibold text-emerald-800 uppercase tracking-wider">Live Market Data</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-6 font-serif">
            Real-Time
            <span className="block bg-gradient-to-r from-gold-500 via-emerald-600 to-gold-500 bg-clip-text text-transparent">
              BRM Metal Prices
            </span>
          </h2>
          <p className="text-base text-emerald-700 max-w-3xl mx-auto leading-relaxed">
            Stay ahead of the market with live pricing data updated every 30 seconds from major global exchanges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {priceData.map((item, index) => (
            <PriceCard
              key={item.metal}
              {...item}
              isSelected={false} // Grid view doesn't use selection highlights as hero does
              onClick={() => setSelectedMetal(index)}
            />
          ))}
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="text-sm text-emerald-700 flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Last updated: {lastUpdate.toLocaleTimeString()}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshPrices}
              disabled={isLoading}
              className="hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800 border-emerald-200 text-emerald-700"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          <Button
            variant="premium"
            size="lg"
            className="bg-gradient-to-r from-gold-400 via-gold-300 to-gold-400 hover:from-gold-500 hover:via-gold-400 hover:to-gold-500 text-emerald-900 shadow-lg hover:shadow-emerald-500/25 border border-gold-300"
            asChild
          >
            <a href="/pricing">
              <BarChart3 className="mr-2 w-5 h-5" />
              View Advanced Charts & Analysis
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}