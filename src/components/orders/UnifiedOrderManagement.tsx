"use client";

import { useState } from 'react';
import BuyOrdersList from './BuyOrdersList';
import SellOrdersList from './SellOrdersList';
import RefiningOrdersList from './RefiningOrdersList';
import { ShoppingCart, Package, FileText } from 'lucide-react';

type Tab = 'buy' | 'sell' | 'refining';

export default function UnifiedOrderManagement() {
    const [activeTab, setActiveTab] = useState<Tab>('buy');

    const tabs = [
        { id: 'buy', label: 'Buy Orders', icon: ShoppingCart, disabled: false },
        { id: 'sell', label: 'Sell Orders', icon: Package, disabled: false },
        { id: 'refining', label: 'Refining Orders', icon: FileText, disabled: true },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Order Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Track and manage all customer orders in one place</p>
                </div>
            </div>

            <div className="border-b border-gray-200">
                <nav className="flex space-x-8" aria-label="Order Types">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => !tab.disabled && setActiveTab(tab.id as Tab)}
                                disabled={tab.disabled}
                                className={`
                  group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200
                  ${tab.disabled
                                        ? 'border-transparent text-gray-300 cursor-not-allowed'
                                        : isActive
                                            ? 'border-emerald-500 text-emerald-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }
                `}
                            >
                                <Icon className={`
                  -ml-0.5 mr-2 h-5 w-5
                  ${tab.disabled ? 'text-gray-300' : isActive ? 'text-emerald-500' : 'text-gray-400 group-hover:text-gray-500'}
                `} />
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {activeTab === 'buy' && <BuyOrdersList />}
                {activeTab === 'sell' && <SellOrdersList />}
                {activeTab === 'refining' && <RefiningOrdersList />}
            </div>
        </div>
    );
}
