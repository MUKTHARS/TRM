'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, BarChart3, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatPrice } from '@/lib/currency';

// Mock data - in real app, this would come from API
const mockPriceData = {
  gold: {
    current: 2050.25,
    change: 15.30,
    changePercent: 0.75,
    high24h: 2065.50,
    low24h: 2035.00,
    volume: 125000,
    lastUpdate: new Date(),
    history: [
      { time: '09:00', price: 2035.00 },
      { time: '10:00', price: 2042.50 },
      { time: '11:00', price: 2038.75 },
      { time: '12:00', price: 2045.25 },
      { time: '13:00', price: 2050.25 },
    ]
  },
  silver: {
    current: 25.45,
    change: -0.85,
    changePercent: -3.23,
    high24h: 26.50,
    low24h: 25.20,
    volume: 89000,
    lastUpdate: new Date(),
    history: [
      { time: '09:00', price: 26.30 },
      { time: '10:00', price: 26.15 },
      { time: '11:00', price: 25.90 },
      { time: '12:00', price: 25.60 },
      { time: '13:00', price: 25.45 },
    ]
  },
  platinum: {
    current: 1020.50,
    change: 8.75,
    changePercent: 0.86,
    high24h: 1025.00,
    low24h: 1010.25,
    volume: 45000,
    lastUpdate: new Date(),
    history: [
      { time: '09:00', price: 1011.75 },
      { time: '10:00', price: 1015.50 },
      { time: '11:00', price: 1018.25 },
      { time: '12:00', price: 1022.00 },
      { time: '13:00', price: 1020.50 },
    ]
  },
  palladium: {
    current: 1250.00,
    change: -12.50,
    changePercent: -0.99,
    high24h: 1265.00,
    low24h: 1245.00,
    volume: 23000,
    lastUpdate: new Date(),
    history: [
      { time: '09:00', price: 1262.50 },
      { time: '10:00', price: 1258.75 },
      { time: '11:00', price: 1255.25 },
      { time: '12:00', price: 1252.00 },
      { time: '13:00', price: 1250.00 },
    ]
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
  const [priceData, setPriceData] = useState(mockPriceData);
  const [selectedMetal, setSelectedMetal] = useState('gold');
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const refreshPrices = async () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Mock price updates
      const updatedData = { ...priceData };
      Object.keys(updatedData).forEach(metal => {
        const currentPrice = updatedData[metal as keyof typeof updatedData].current;
        const randomChange = (Math.random() - 0.5) * 10; // Random change between -5 and +5
        const newPrice = Math.max(0, currentPrice + randomChange);
        const change = newPrice - currentPrice;
        const changePercent = (change / currentPrice) * 100;
        
        updatedData[metal as keyof typeof updatedData] = {
          ...updatedData[metal as keyof typeof updatedData],
          current: newPrice,
          change: change,
          changePercent: changePercent,
          lastUpdate: new Date()
        };
      });
      
      setPriceData(updatedData);
      setLastUpdate(new Date());
      setIsLoading(false);
    }, 1000);
  };

  useEffect(() => {
    // Auto-refresh prices every 30 seconds
    const interval = setInterval(refreshPrices, 30000);
    return () => clearInterval(interval);
  }, []);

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
              Last updated: {lastUpdate.toLocaleTimeString()}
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
                 className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition-all duration-200 border border-emerald-100 ${
                   selectedMetal === metal.key 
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
                  
                  <div className={`flex items-center space-x-2 text-sm ${
                    isPositive ? 'text-emerald-600' : 'text-red-400'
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
                
                <div className={`rounded-lg p-4 border ${
                  selectedMetalData.change >= 0 
                    ? 'bg-emerald-50 border-emerald-100' 
                    : 'bg-red-50 border-red-100'
                }`}>
                  <div className="text-sm text-emerald-700 mb-1">24H Change</div>
                  <div className={`text-2xl font-bold ${
                    selectedMetalData.change >= 0 ? 'text-emerald-600' : 'text-red-400'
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
                {selectedMetalData.history.map((point, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-emerald-800">{point.time}</span>
                    <span className="font-medium text-emerald-900">{formatPrice(point.price)}</span>
                  </div>
                ))}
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