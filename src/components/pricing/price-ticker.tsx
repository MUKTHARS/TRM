'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface TickerData {
  metal: string;
  price: number;
  change: number;
  changePercent: number;
  icon: string;
}

const initialTickerData: TickerData[] = [
  { metal: 'Gold', price: 2050.25, change: 15.30, changePercent: 0.75, icon: '🥇' },
  { metal: 'Silver', price: 25.45, change: -0.85, changePercent: -3.23, icon: '🥈' },
  { metal: 'Platinum', price: 1020.50, change: 8.75, changePercent: 0.86, icon: '🏅' },
  { metal: 'Palladium', price: 1250.00, change: -12.50, changePercent: -0.99, icon: '⚪' }
];

interface PriceTickerProps {
  autoScroll?: boolean;
  scrollSpeed?: number;
  showIcons?: boolean;
  compact?: boolean;
}

export function PriceTicker({ 
  autoScroll = true, 
  scrollSpeed = 50000,
  showIcons = true,
  compact = false
}: PriceTickerProps) {
  const [tickerData, setTickerData] = useState<TickerData[]>(initialTickerData);

  // Update prices periodically
  useEffect(() => {
    const updatePrices = () => {
      setTickerData(prevData => 
        prevData.map(item => {
          const volatility = item.metal === 'Gold' ? 0.3 : 
                            item.metal === 'Silver' ? 0.8 : 
                            item.metal === 'Platinum' ? 0.5 : 0.6;
          
          const randomChange = (Math.random() - 0.5) * volatility;
          const newPrice = Math.max(0, item.price + randomChange);
          const originalPrice = item.price - item.change;
          const change = newPrice - originalPrice;
          const changePercent = (change / originalPrice) * 100;
          
          return {
            ...item,
            price: Math.round(newPrice * 100) / 100,
            change: Math.round(change * 100) / 100,
            changePercent: Math.round(changePercent * 100) / 100
          };
        })
      );
    };

    const interval = setInterval(updatePrices, 15000); // Update every 15 seconds
    return () => clearInterval(interval);
  }, []);

  if (compact) {
    return (
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 text-white py-2 overflow-hidden">
        <div className={`flex space-x-8 ${autoScroll ? 'animate-scroll' : ''}`}>
          {[...tickerData, ...tickerData].map((item, index) => {
            const isPositive = item.change >= 0;
            return (
              <div key={`${item.metal}-${index}`} className="flex items-center space-x-2 whitespace-nowrap">
                {showIcons && <span className="text-sm">{item.icon}</span>}
                <span className="font-medium">{item.metal}</span>
                <span className="font-bold">{formatCurrency(item.price)}</span>
                <span className={`text-xs flex items-center ${isPositive ? 'text-gold-300' : 'text-rose-400'}`}>
                  {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                  {isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-800 text-white py-3 overflow-hidden shadow-lg">
      <div className="relative">
        <div 
          className="flex space-x-12 animate-scroll"
          style={{
            animationDuration: `${scrollSpeed}ms`,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite'
          }}
        >
          {[...tickerData, ...tickerData, ...tickerData].map((item, index) => {
            const isPositive = item.change >= 0;
            return (
              <div key={`${item.metal}-${index}`} className="flex items-center space-x-3 whitespace-nowrap">
                {showIcons && (
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    item.metal === 'Gold' ? 'bg-gradient-to-br from-gold-500/20 to-gold-300/20' :
                    item.metal === 'Silver' ? 'bg-gradient-to-br from-gray-500/20 to-gray-300/20' :
                    item.metal === 'Platinum' ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-300/20' :
                    'bg-gradient-to-br from-gray-500/20 to-gray-300/20'
                  }`}>
                    <span className="text-lg">{item.icon}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-lg">{item.metal}</span>
                  <span className="font-bold text-xl">{formatCurrency(item.price)}</span>
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-sm ${
                    isPositive 
                      ? 'bg-emerald-600/20 text-gold-300 border border-gold-500/20' 
                      : 'bg-rose-600/20 text-rose-300 border border-rose-500/20'
                  }`}>
                    {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    <span>{isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Add the scroll animation to globals.css
const scrollAnimation = `
@keyframes scroll {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}

.animate-scroll {
  animation: scroll linear infinite;
}
`;