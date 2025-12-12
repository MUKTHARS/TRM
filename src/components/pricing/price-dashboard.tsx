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
    icon: '🥇',
    marketCap: 12500000000,
    supply: 6100000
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
    icon: '🥈',
    marketCap: 1400000000,
    supply: 55000000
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
    icon: '🏅',
    marketCap: 650000000,
    supply: 637000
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
    icon: '⚪',
    marketCap: 280000000,
    supply: 224000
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
  const [priceData, setPriceData] = useState<PriceData[]>(initialPriceData);
  const [selectedMetal, setSelectedMetal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [alerts, setAlerts] = useState<any[]>([]);

  // Update prices
  const updatePrices = () => {
    setPriceData(prevData => 
      prevData.map(item => {
        const volatility = item.metal === 'Gold' ? 0.5 : 
                          item.metal === 'Silver' ? 1.2 : 
                          item.metal === 'Platinum' ? 0.8 : 1.0;
        
        const randomChange = (Math.random() - 0.5) * volatility;
        const newPrice = Math.max(0, item.price + randomChange);
        const originalPrice = item.price - item.change;
        const change = newPrice - originalPrice;
        const changePercent = (change / originalPrice) * 100;
        
        return {
          ...item,
          price: Math.round(newPrice * 100) / 100,
          change: Math.round(change * 100) / 100,
          changePercent: Math.round(changePercent * 100) / 100,
          lastUpdate: new Date()
        };
      })
    );
    setLastUpdate(new Date());
  };

  const refreshPrices = async () => {
    setIsLoading(true);
    setTimeout(() => {
      updatePrices();
      setIsLoading(false);
    }, 1000);
  };

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(updatePrices, 30000);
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
            Last updated: {lastUpdate.toLocaleTimeString()}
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
              className={`bg-white rounded-2xl shadow-lg border border-emerald-100 p-6 cursor-pointer transition-all duration-300 ${
                isSelected 
                  ? 'ring-2 ring-emerald-500 shadow-xl scale-105' 
                  : 'hover:shadow-xl hover:-translate-y-1'
              }`}
              onClick={() => setSelectedMetal(index)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                    item.metal === 'Gold' ? 'bg-gradient-to-br from-gold-400 to-gold-600' :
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
                
                <div className={`flex items-center space-x-2 text-sm font-medium ${
                  isPositive ? 'text-emerald-700' : 'text-rose-600'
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
              <div className={`text-lg font-bold ${
                selectedMetalData.change >= 0 ? 'text-emerald-700' : 'text-rose-600'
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