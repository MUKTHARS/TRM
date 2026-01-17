'use client';

import React from 'react';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';

interface PriceCardProps {
    metal: string;
    symbol: string;
    icon: string;
    price: number;
    change: number;
    changePercent: number;
    high24h: number;
    low24h: number;
    volume: number;
    lastUpdate: Date;
    isSelected?: boolean;
    onClick?: () => void;
}

export function PriceCard({
    metal,
    symbol,
    icon,
    price,
    change,
    changePercent,
    high24h,
    low24h,
    volume,
    lastUpdate,
    isSelected,
    onClick
}: PriceCardProps) {
    const isPositive = change >= 0;

    return (
        <div
            className={`bg-white rounded-2xl shadow-lg border border-emerald-100 p-6 hover:shadow-xl hover:-translate-y-2 transition-all duration-500 group cursor-pointer ${isSelected ? 'ring-2 ring-emerald-500' : ''
                }`}
            onClick={onClick}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform ${metal === 'Gold' ? 'bg-gradient-to-br from-gold-400 to-gold-600' :
                            metal === 'Silver' ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
                                metal === 'Platinum' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' :
                                    'bg-gradient-to-br from-gray-400 to-gray-600'
                        }`}>
                        <span className="text-xl">{icon}</span>
                    </div>
                    <div>
                        <h3 className="font-bold text-emerald-900 group-hover:text-emerald-700 transition-colors">
                            {metal}
                        </h3>
                        <p className="text-sm text-emerald-600">{symbol}</p>
                    </div>
                </div>
                {isPositive ? (
                    <TrendingUp className="w-6 h-6 text-emerald-700 group-hover:scale-110 transition-transform" />
                ) : (
                    <TrendingDown className="w-6 h-6 text-rose-600 group-hover:scale-110 transition-transform" />
                )}
            </div>

            <div className="space-y-3">
                <div className="text-2xl font-bold text-emerald-900 group-hover:text-emerald-800 transition-colors">
                    {formatCurrency(price)}
                    <span className="text-xs font-normal text-emerald-600 ml-1">/oz</span>
                </div>

                <div className={`flex items-center space-x-2 text-sm font-medium ${isPositive ? 'text-emerald-700' : 'text-rose-600'
                    }`}>
                    <span>{isPositive ? '+' : ''}{formatCurrency(change)}</span>
                    <span>({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-emerald-700">
                    <div className="bg-emerald-50 rounded-lg p-2">
                        <div className="font-medium">High</div>
                        <div>{formatCurrency(high24h)}</div>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-2">
                        <div className="font-medium">Low</div>
                        <div>{formatCurrency(low24h)}</div>
                    </div>
                </div>

                <div className="text-xs text-emerald-600 flex items-center justify-between">
                    <span>Vol: {volume.toLocaleString()}</span>
                    <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {lastUpdate.toLocaleTimeString()}
                    </span>
                </div>
            </div>
        </div>
    );
}
