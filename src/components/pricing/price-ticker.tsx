'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { usePrices } from '@/hooks/usePrices';

interface TickerData {
    metal: string;
    price: number;
    change: number;
    changePercent: number;
    icon: string;
}

const getInitialTickerData = (): TickerData[] => [
    { metal: 'Gold', price: 0, change: 0, changePercent: 0, icon: '🥇' },
    { metal: 'Silver', price: 0, change: 0, changePercent: 0, icon: '🥈' },
    { metal: 'Platinum', price: 0, change: 0, changePercent: 0, icon: '🏅' },
    { metal: 'Palladium', price: 0, change: 0, changePercent: 0, icon: '⚪' }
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
    const [tickerData, setTickerData] = useState<TickerData[]>(getInitialTickerData());
    const { fetchCurrentPrices } = usePrices();

    // Convert API prices to ticker format
    const transformToTicker = (apiPrices: any[]): TickerData[] => {
        const metalMap: { [key: string]: string } = {
            'gold': '🥇',
            'silver': '🥈',
            'platinum': '🏅',
            'palladium': '⚪'
        };

        return apiPrices.map((price) => ({
            metal: price.metal,
            price: price.price,
            change: price.change,
            changePercent: price.changePercent,
            icon: price.icon || metalMap[price.metal.toLowerCase()] || '💎'
        }));
    };

    // Fetch and update prices periodically
    useEffect(() => {
        const loadPrices = async () => {
            try {
                const apiPrices = await fetchCurrentPrices();
                if (apiPrices && apiPrices.length > 0) {
                    setTickerData(transformToTicker(apiPrices));
                }
            } catch (error) {
                console.error('Failed to load ticker prices:', error);
            }
        };

        // Load prices immediately
        loadPrices();

        // Update every 30 seconds
        const interval = setInterval(loadPrices, 30000);
        return () => clearInterval(interval);
    }, [fetchCurrentPrices]);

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
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${item.metal === 'Gold' ? 'bg-gradient-to-br from-gold-500/20 to-gold-300/20' :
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
                                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-sm ${isPositive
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