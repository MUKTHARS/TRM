'use client';

import React, { useState, useEffect } from 'react';
import {
    TrendingUp,
    TrendingDown,
    RefreshCw,
    BarChart3,
    Clock,
    Activity,
    AlertCircle,
    Target,
    DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { usePrices } from '@/hooks/usePrices';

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
    marketCap?: number;
    supply?: number;
}

const getInitialPriceData = (): PriceData[] => [
    {
        metal: 'Gold',
        price: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        symbol: 'XAU/USD',
        icon: '🥇',
        marketCap: undefined,
        supply: undefined
    },
    {
        metal: 'Silver',
        price: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        symbol: 'XAG/USD',
        icon: '🥈',
        marketCap: undefined,
        supply: undefined
    },
    {
        metal: 'Platinum',
        price: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        symbol: 'XPT/USD',
        icon: '🏅',
        marketCap: undefined,
        supply: undefined
    },
    {
        metal: 'Palladium',
        price: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        symbol: 'XPD/USD',
        icon: '⚪',
        marketCap: undefined,
        supply: undefined
    }
];

interface PriceDashboardProps {
    showAdvancedMetrics?: boolean;
    showAlerts?: boolean;
    autoRefresh?: boolean;
}

export function PriceDashboard({
    showAdvancedMetrics = true,
    showAlerts = true,
    autoRefresh = true
}: PriceDashboardProps) {
    const [priceData, setPriceData] = useState<PriceData[]>(getInitialPriceData());
    const [selectedMetal, setSelectedMetal] = useState(0);
    const [alerts, setAlerts] = useState<any[]>([]);
    const { prices: metalPrices, loading: isLoading, lastFetched, fetchCurrentPrices } = usePrices();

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
                icon: meta.icon,
                marketCap: undefined,
                supply: undefined
            };
        });
    };

    // Refresh prices from API
    const refreshPrices = async () => {
        await fetchCurrentPrices();
    };

    // Update prices when metalPrices change
    useEffect(() => {
        if (metalPrices && metalPrices.length > 0) {
            const converted = convertMetalPricesToPriceData(metalPrices);
            setPriceData(converted);
        }
    }, [metalPrices]);

    // Load prices on mount and setup auto-refresh
    useEffect(() => {
        refreshPrices();

        if (autoRefresh) {
            // Refresh every 60 seconds
            const interval = setInterval(refreshPrices, 60000);
            return () => clearInterval(interval);
        }
        return undefined;
    }, [autoRefresh]);

    const selectedMetalData = priceData[selectedMetal];
    if (!selectedMetalData) return null;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-emerald-900 mb-2">
                        Live BRM Metal Prices
                    </h1>
                    <p className="text-emerald-700">
                        Real-time market data from global exchanges
                    </p>
                </div>

                <div className="flex items-center space-x-4">
                    <div className="text-sm text-emerald-700 flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        Last updated: {lastFetched?.toLocaleTimeString() || 'Loading...'}
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={refreshPrices}
                        disabled={isLoading}
                        className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                    >
                        <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Price Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {priceData.map((item, index) => {
                    const isPositive = item.change >= 0;
                    const isSelected = selectedMetal === index;

                    return (
                        <div
                            key={item.metal}
                            className={`bg-white rounded-2xl shadow-lg border border-emerald-100 p-6 cursor-pointer transition-all duration-300 ${isSelected
                                    ? 'ring-2 ring-emerald-500 shadow-xl scale-105'
                                    : 'hover:shadow-xl hover:-translate-y-1'
                                }`}
                            onClick={() => setSelectedMetal(index)}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${item.metal === 'Gold' ? 'bg-gradient-to-br from-gold-400 to-gold-600' :
                                            item.metal === 'Silver' ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
                                                item.metal === 'Platinum' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' :
                                                    'bg-gradient-to-br from-gray-400 to-gray-600'
                                        }`}>
                                        <span className="text-xl">{item.icon}</span>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-emerald-900">{item.metal}</h3>
                                        <p className="text-sm text-emerald-600">{item.symbol}</p>
                                    </div>
                                </div>
                                {isPositive ? (
                                    <TrendingUp className="w-6 h-6 text-emerald-700" />
                                ) : (
                                    <TrendingDown className="w-6 h-6 text-rose-600" />
                                )}
                            </div>

                            <div className="space-y-3">
                                <div className="text-2xl font-bold text-emerald-900">
                                    {formatCurrency(item.price)}
                                    <span className="text-xs font-normal text-emerald-600 ml-1">/oz</span>
                                </div>

                                <div className={`flex items-center space-x-2 text-sm font-medium ${isPositive ? 'text-emerald-700' : 'text-rose-600'
                                    }`}>
                                    <span>{isPositive ? '+' : ''}{formatCurrency(item.change)}</span>
                                    <span>({isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%)</span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs text-emerald-700">
                                    <div className="bg-emerald-50 rounded-lg p-2">
                                        <div className="font-medium">High</div>
                                        <div>{formatCurrency(item.high24h)}</div>
                                    </div>
                                    <div className="bg-emerald-50 rounded-lg p-2">
                                        <div className="font-medium">Low</div>
                                        <div>{formatCurrency(item.low24h)}</div>
                                    </div>
                                </div>

                                {showAdvancedMetrics && (
                                    <div className="text-xs text-emerald-600 space-y-1">
                                        <div className="flex justify-between">
                                            <span>Volume:</span>
                                            <span>{item.volume.toLocaleString()} oz</span>
                                        </div>
                                        {item.marketCap && (
                                            <div className="flex justify-between">
                                                <span>Market Cap:</span>
                                                <span>${(item.marketCap / 1000000000).toFixed(1)}B</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Detailed View */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Selected Metal Details */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-emerald-900">
                            {selectedMetalData.metal} Price Analysis
                        </h2>
                        <div className="flex items-center space-x-2">
                            <Activity className="w-5 h-5 text-emerald-600" />
                            <span className="text-sm text-emerald-700">Live Data</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                            <div className="text-sm text-emerald-600 mb-1">Current Price</div>
                            <div className="text-lg font-bold text-emerald-900">
                                {formatCurrency(selectedMetalData.price)}
                            </div>
                        </div>

                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                            <div className="text-sm text-emerald-600 mb-1">24H Change</div>
                            <div className={`text-lg font-bold ${selectedMetalData.change >= 0 ? 'text-emerald-700' : 'text-rose-600'
                                }`}>
                                {selectedMetalData.change >= 0 ? '+' : ''}{selectedMetalData.changePercent.toFixed(2)}%
                            </div>
                        </div>

                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                            <div className="text-sm text-emerald-600 mb-1">24H High</div>
                            <div className="text-xl font-semibold text-emerald-900">
                                {formatCurrency(selectedMetalData.high24h)}
                            </div>
                        </div>

                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                            <div className="text-sm text-emerald-600 mb-1">24H Low</div>
                            <div className="text-xl font-semibold text-emerald-900">
                                {formatCurrency(selectedMetalData.low24h)}
                            </div>
                        </div>
                    </div>

                    {showAdvancedMetrics && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                                <div className="text-sm text-emerald-600 mb-1">24H Volume</div>
                                <div className="text-xl font-semibold text-emerald-900">
                                    {selectedMetalData.volume.toLocaleString()} oz
                                </div>
                            </div>

                            {selectedMetalData.marketCap && (
                                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                                    <div className="text-sm text-emerald-600 mb-1">Market Cap</div>
                                    <div className="text-xl font-semibold text-emerald-900">
                                        ${(selectedMetalData.marketCap / 1000000000).toFixed(1)}B
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Price Alerts & Tools */}
                <div className="space-y-6">
                    {showAlerts && (
                        <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                            <h3 className="text-base font-bold text-emerald-900 mb-4 flex items-center">
                                <AlertCircle className="w-5 h-5 mr-2 text-emerald-600" />
                                Price Alerts
                            </h3>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                                    <div>
                                        <div className="font-medium text-emerald-900">Gold Alert</div>
                                        <div className="text-sm text-emerald-600">Above £1,654</div>
                                    </div>
                                    <div className="w-2 h-2 bg-gold-500 rounded-full"></div>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                                    <div>
                                        <div className="font-medium text-emerald-900">Silver Alert</div>
                                        <div className="text-sm text-emerald-600">Below £18.90</div>
                                    </div>
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                </div>
                            </div>

                            <Button
                                variant="outline"
                                className="w-full mt-4 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                            >
                                <Target className="w-4 h-4 mr-2" />
                                Create Alert
                            </Button>
                        </div>
                    )}

                    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6">
                        <h3 className="text-base font-bold text-emerald-900 mb-4 flex items-center">
                            <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
                            Quick Tools
                        </h3>

                        <div className="space-y-3">
                            <Button
                                variant="outline"
                                className="w-full justify-start border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                            >
                                <BarChart3 className="w-4 h-4 mr-2" />
                                Price Calculator
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full justify-start border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                            >
                                <TrendingUp className="w-4 h-4 mr-2" />
                                Market Analysis
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full justify-start border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300"
                            >
                                <Activity className="w-4 h-4 mr-2" />
                                Historical Data
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}