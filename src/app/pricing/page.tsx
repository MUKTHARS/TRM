'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, BarChart3, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatPrice } from '@/lib/currency';
import { usePrices } from '@/hooks/usePrices';
import { useHistoricalPrices } from '@/hooks/useHistoricalPrices';

// Default initial state
const defaultPriceData = {
    gold: {
        current: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        history: []
    },
    silver: {
        current: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        history: []
    },
    platinum: {
        current: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        history: []
    },
    palladium: {
        current: 0,
        change: 0,
        changePercent: 0,
        high24h: 0,
        low24h: 0,
        volume: 0,
        lastUpdate: new Date(),
        history: []
    }
};

const metals = [
    {
        key: 'gold',
        name: 'Gold',
        symbol: 'XAU/EUR',
        color: 'emerald',
        icon: '🥇',
        unit: 'oz'
    },
    {
        key: 'silver',
        name: 'Silver',
        symbol: 'XAG/EUR',
        color: 'emerald',
        icon: '🥈',
        unit: 'oz'
    },
    {
        key: 'platinum',
        name: 'Platinum',
        symbol: 'XPT/EUR',
        color: 'emerald',
        icon: '🏅',
        unit: 'oz'
    },
    {
        key: 'palladium',
        name: 'Palladium',
        symbol: 'XPD/EUR',
        color: 'emerald',
        icon: '⚪',
        unit: 'oz'
    }
];

export default function PricingPage() {
    const [priceData, setPriceData] = useState(defaultPriceData);
    const [selectedMetal, setSelectedMetal] = useState('gold');
    const { prices, loading: isLoading, lastFetched, fetchCurrentPrices } = usePrices();
    const { history, loading: historyLoading, fetchHistory } = useHistoricalPrices();

    const mapPricesToComponent = (allPrices: any[]): typeof defaultPriceData => {
        const data = { ...defaultPriceData };

        // Group prices by metal type (by first character or by name)
        const goldPrices = allPrices.filter(p => p.metalType?.startsWith('G') || p.metalType?.toUpperCase().includes('GOLD'));
        const silverPrices = allPrices.filter(p => p.metalType?.toUpperCase().includes('SILVER'));
        const platinumPrices = allPrices.filter(p => p.metalType?.toUpperCase().includes('PLATINUM'));
        const palladiumPrices = allPrices.filter(p => p.metalType?.toUpperCase().includes('PALLADIUM'));

        const getAveragePrice = (prices: any[]) => {
            if (prices.length === 0) return 0;
            const total = prices.reduce((sum, p) => sum + (p.pricePerOunce || 0), 0);
            return total / prices.length;
        };

        // Set gold data
        if (goldPrices.length > 0) {
            data.gold = {
                current: getAveragePrice(goldPrices),
                change: 0,
                changePercent: 0,
                high24h: getAveragePrice(goldPrices) * 1.02,
                low24h: getAveragePrice(goldPrices) * 0.98,
                volume: 0,
                lastUpdate: goldPrices[0].lastUpdated ? new Date(goldPrices[0].lastUpdated) : new Date(),
                history: []
            };
        }

        // Set silver data
        if (silverPrices.length > 0) {
            data.silver = {
                current: getAveragePrice(silverPrices),
                change: 0,
                changePercent: 0,
                high24h: getAveragePrice(silverPrices) * 1.02,
                low24h: getAveragePrice(silverPrices) * 0.98,
                volume: 0,
                lastUpdate: silverPrices[0].lastUpdated ? new Date(silverPrices[0].lastUpdated) : new Date(),
                history: []
            };
        }

        // Set platinum data
        if (platinumPrices.length > 0) {
            data.platinum = {
                current: getAveragePrice(platinumPrices),
                change: 0,
                changePercent: 0,
                high24h: getAveragePrice(platinumPrices) * 1.02,
                low24h: getAveragePrice(platinumPrices) * 0.98,
                volume: 0,
                lastUpdate: platinumPrices[0].lastUpdated ? new Date(platinumPrices[0].lastUpdated) : new Date(),
                history: []
            };
        }

        // Set palladium data
        if (palladiumPrices.length > 0) {
            data.palladium = {
                current: getAveragePrice(palladiumPrices),
                change: 0,
                changePercent: 0,
                high24h: getAveragePrice(palladiumPrices) * 1.02,
                low24h: getAveragePrice(palladiumPrices) * 0.98,
                volume: 0,
                lastUpdate: palladiumPrices[0].lastUpdated ? new Date(palladiumPrices[0].lastUpdated) : new Date(),
                history: []
            };
        }

        return data;
    };

    useEffect(() => {
        if (prices && prices.length > 0) {
            const updatedData = mapPricesToComponent(prices);
            setPriceData(updatedData);
            // Fetch history for the selected metal after prices are loaded
            fetchHistoryForMetal(selectedMetal);
        }
    }, [prices]);

    useEffect(() => {
        // Fetch history when selected metal changes
        if (prices && prices.length > 0) {
            fetchHistoryForMetal(selectedMetal);
        }
    }, [selectedMetal]);

    const fetchHistoryForMetal = async (metalKey: string) => {
        // Map metal key to API metal type
        const metalTypeMap: { [key: string]: string } = {
            gold: 'GOLD',
            silver: 'SILVER',
            platinum: 'PLATINUM',
            palladium: 'PALLADIUM',
        };

        const metalType = metalTypeMap[metalKey];
        if (metalType) {
            const historyData = await fetchHistory(metalType, 5);
            // Update price data with history
            setPriceData((prev) => ({
                ...prev,
                [metalKey]: {
                    ...prev[metalKey as keyof typeof prev],
                    history: historyData.map((point: any) => ({
                        time: new Date(point.timestamp).toLocaleTimeString(),
                        price: point.price,
                    })),
                },
            }));
        }
    };

    const refreshPrices = async () => {
        await fetchCurrentPrices();
    };

    const selectedMetalData = priceData[selectedMetal as keyof typeof priceData];

    return (
        <MainLayout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-emerald-900 mb-2">
                            Live BRM Metal Prices
                        </h1>
                        <p className="text-emerald-800">
                            Real-time market prices updated every 30 seconds
                        </p>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="text-sm text-emerald-700 flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            Last updated: {lastFetched?.toLocaleTimeString() || 'Loading...'}
                        </div>
                        <Button
                            style={{
                                borderColor: '#d4af37',
                                color: '#1a472a'
                            }}
                            variant="outline"
                            size="sm"
                            onClick={refreshPrices}
                            disabled={isLoading}
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>
                </div>

                {/* Price Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {metals.map((metal) => {
                        const data = priceData[metal.key as keyof typeof priceData];
                        const isPositive = data.change >= 0;

                        return (
                            <div
                                key={metal.key}
                                className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition-all duration-200 border border-emerald-100 ${selectedMetal === metal.key
                                    ? `ring-2 ring-emerald-500 shadow-lg`
                                    : 'hover:shadow-lg hover:border-emerald-300'
                                    }`}
                                onClick={() => setSelectedMetal(metal.key)}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-3">
                                        <span className="text-2xl">{metal.icon}</span>
                                        <div>
                                            <h3 className="font-semibold text-emerald-900">{metal.name}</h3>
                                            <p className="text-sm text-emerald-700">{metal.symbol}</p>
                                        </div>
                                    </div>
                                    {isPositive ? (
                                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                                    ) : (
                                        <TrendingDown className="w-5 h-5 text-red-400" />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <div className="text-2xl font-bold text-emerald-900">
                                        {formatPrice(data.current)}
                                        <span className="text-sm font-normal text-emerald-700 ml-1">
                                            /{metal.unit}
                                        </span>
                                    </div>

                                    <div className={`flex items-center space-x-2 text-sm ${isPositive ? 'text-emerald-600' : 'text-red-400'
                                        }`}>
                                        <span>
                                            {isPositive ? '+' : ''}{formatPrice(data.change)}
                                        </span>
                                        <span>
                                            ({isPositive ? '+' : ''}{data.changePercent.toFixed(2)}%)
                                        </span>
                                    </div>

                                    <div className="text-xs text-emerald-700 space-y-1">
                                        <div>High: {formatPrice(data.high24h)}</div>
                                        <div>Low: {formatPrice(data.low24h)}</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Detailed View */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-8 border border-emerald-100">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-emerald-900">
                            {metals.find(m => m.key === selectedMetal)?.name} Price Details
                        </h2>
                        <div className="flex items-center space-x-2">
                            <BarChart3 className="w-5 h-5 text-emerald-600" />
                            <span className="text-sm text-emerald-700">24H Chart</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Price Stats */}
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                                    <div className="text-sm text-emerald-700 mb-1">Current Price</div>
                                    <div className="text-2xl font-bold text-emerald-900">
                                        {formatPrice(selectedMetalData.current)}
                                    </div>
                                </div>

                                <div className={`rounded-lg p-4 border ${selectedMetalData.change >= 0
                                    ? 'bg-emerald-50 border-emerald-100'
                                    : 'bg-red-50 border-red-100'
                                    }`}>
                                    <div className="text-sm text-emerald-700 mb-1">24H Change</div>
                                    <div className={`text-2xl font-bold ${selectedMetalData.change >= 0 ? 'text-emerald-600' : 'text-red-400'
                                        }`}>
                                        {selectedMetalData.change >= 0 ? '+' : ''}{selectedMetalData.changePercent.toFixed(2)}%
                                    </div>
                                </div>

                                <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                                    <div className="text-sm text-emerald-700 mb-1">24H High</div>
                                    <div className="text-xl font-semibold text-emerald-900">
                                        {formatPrice(selectedMetalData.high24h)}
                                    </div>
                                </div>

                                <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                                    <div className="text-sm text-emerald-700 mb-1">24H Low</div>
                                    <div className="text-xl font-semibold text-emerald-900">
                                        {formatPrice(selectedMetalData.low24h)}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                                <div className="text-sm text-emerald-700 mb-1">24H Volume</div>
                                <div className="text-xl font-semibold text-emerald-900">
                                    {selectedMetalData.volume.toLocaleString()} oz
                                </div>
                            </div>
                        </div>

                        {/* Simple Price Chart */}
                        <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                            <div className="text-sm text-emerald-700 mb-4">Price Movement (Last 5 Hours)</div>
                            <div className="space-y-2">
                                {selectedMetalData.history && selectedMetalData.history.length > 0 ? (
                                    selectedMetalData.history.map((point: any, index: number) => (
                                        <div key={index} className="flex items-center justify-between">
                                            <span className="text-sm text-emerald-800">{point.time}</span>
                                            <span className="font-medium text-emerald-900">{formatPrice(point.price)}</span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-emerald-600">Historical data not available</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Market Analysis */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-emerald-100">
                    <h2 className="text-xl font-semibold text-emerald-900 mb-4">
                        Market Analysis
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-medium text-emerald-900 mb-2">Market Trends</h3>
                            <ul className="space-y-2 text-sm text-emerald-800">
                                <li>• Gold prices showing bullish momentum amid economic uncertainty</li>
                                <li>• Silver demand increasing from industrial applications</li>
                                <li>• Platinum supply constraints supporting higher prices</li>
                                <li>• Palladium volatility continues due to automotive demand</li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-medium text-emerald-900 mb-2">Key Factors</h3>
                            <ul className="space-y-2 text-sm text-emerald-800">
                                <li>• Federal Reserve monetary policy decisions</li>
                                <li>• Global inflation rates and currency fluctuations</li>
                                <li>• Geopolitical tensions affecting safe-haven demand</li>
                                <li>• Industrial demand from technology and automotive sectors</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}