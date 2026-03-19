'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import toast from 'react-hot-toast';
import { Save, TrendingDown, TrendingUp, Gem, Coins, BarChart2, ShoppingBag } from 'lucide-react';

type AssetType =
    | 'GOLD_JEWELLERY'
    | 'GOLD_COINS'
    | 'GOLD_BARS'
    | 'SILVER_JEWELLERY'
    | 'SILVER_COINS'
    | 'SILVER_BARS'
    | 'PLATINUM'
    | 'PALLADIUM';

interface AssetConfig {
    assetType: AssetType;
    sellEnabled: boolean;
    buyEnabled: boolean;
    marketValuePercent: number;
}

const ASSET_LABELS: Record<AssetType, { label: string; tag: string; group: string }> = {
    GOLD_JEWELLERY:   { label: 'Gold Jewellery',   tag: 'XAU · Physical',   group: 'Gold' },
    GOLD_COINS:       { label: 'Gold Coins',        tag: 'XAU · Numismatic', group: 'Gold' },
    GOLD_BARS:        { label: 'Gold Bars',         tag: 'XAU · Bullion',    group: 'Gold' },
    SILVER_JEWELLERY: { label: 'Silver Jewellery',  tag: 'XAG · Physical',   group: 'Silver' },
    SILVER_COINS:     { label: 'Silver Coins',      tag: 'XAG · Numismatic', group: 'Silver' },
    SILVER_BARS:      { label: 'Silver Bars',       tag: 'XAG · Bullion',    group: 'Silver' },
    PLATINUM:         { label: 'Platinum',          tag: 'XPT · Bullion',    group: 'Rare Metals' },
    PALLADIUM:        { label: 'Palladium',         tag: 'XPD · Bullion',    group: 'Rare Metals' },
};

const GROUP_ORDER = ['Gold', 'Silver', 'Rare Metals'];

const ASSET_ORDER: AssetType[] = [
    'GOLD_JEWELLERY', 'GOLD_COINS', 'GOLD_BARS',
    'SILVER_JEWELLERY', 'SILVER_COINS', 'SILVER_BARS',
    'PLATINUM', 'PALLADIUM',
];

const ICON_BG: Record<string, string> = {
    Gold:          'bg-amber-100 text-amber-700',
    Silver:        'bg-gray-100 text-gray-600',
    'Rare Metals': 'bg-indigo-50 text-indigo-600',
};

function AssetIcon({ group }: { group: string }) {
    if (group === 'Gold')   return <Gem className="w-4 h-4" />;
    if (group === 'Silver') return <Coins className="w-4 h-4" />;
    return <BarChart2 className="w-4 h-4" />;
}

function SellTab() {
    const [configs, setConfigs] = useState<AssetConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        apiClient.get('/pricing/sell-config')
            .then((res: any) => {
                const data: AssetConfig[] = res?.data?.config ?? [];
                const sorted = ASSET_ORDER.map(at => {
                    const found = data.find((d: AssetConfig) => d.assetType === at);
                    return found ?? { assetType: at, sellEnabled: false, buyEnabled: false, marketValuePercent: 100 };
                });
                setConfigs(sorted);
            })
            .catch(() => toast.error('Failed to load pricing config'))
            .finally(() => setLoading(false));
    }, []);

    function update(assetType: AssetType, field: keyof AssetConfig, value: boolean | number) {
        setConfigs(prev => prev.map(c => c.assetType === assetType ? { ...c, [field]: value } : c));
    }

    async function handleSave() {
        for (const c of configs) {
            if (c.marketValuePercent < 0 || c.marketValuePercent > 100) {
                toast.error(`${ASSET_LABELS[c.assetType].label}: % must be between 0 and 100`);
                return;
            }
        }
        setSaving(true);
        try {
            await apiClient.put('/pricing/sell-config', { items: configs });
            toast.success('Pricing settings saved');
        } catch {
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    }

    const grouped = GROUP_ORDER.map(group => ({
        group,
        items: configs.filter(c => ASSET_LABELS[c.assetType].group === group),
    }));

    return (
        <div className="space-y-6">
            {/* Table Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Column Headers */}
                <div className="grid grid-cols-[1fr_160px_180px] px-6 py-3 bg-gray-50 border-b border-gray-100">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Asset</span>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Sell Enabled</span>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">% of Market Value</span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-16 text-gray-400">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mr-3" />
                        Loading…
                    </div>
                ) : (
                    grouped.map(({ group, items }) => (
                        <div key={group}>
                            <div className="px-6 py-2 bg-gray-50/70 border-y border-gray-100">
                                <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">{group}</span>
                            </div>
                            {items.map(config => {
                                const meta = ASSET_LABELS[config.assetType];
                                return (
                                    <div
                                        key={config.assetType}
                                        className="grid grid-cols-[1fr_160px_180px] items-center px-6 py-4 border-b border-gray-50 hover:bg-emerald-50/30 transition-colors last:border-b-0"
                                    >
                                        {/* Asset */}
                                        <div className="flex items-center gap-3">
                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${ICON_BG[meta.group]}`}>
                                                <AssetIcon group={meta.group} />
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-900 text-sm">{meta.label}</div>
                                                <div className="text-xs text-gray-400 mt-0.5">{meta.tag}</div>
                                            </div>
                                        </div>

                                        {/* Toggle */}
                                        <div className="flex items-center justify-center gap-2">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only peer"
                                                    checked={config.sellEnabled}
                                                    onChange={e => update(config.assetType, 'sellEnabled', e.target.checked)}
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                                            </label>
                                            <span className={`text-xs font-medium w-7 ${config.sellEnabled ? 'text-emerald-600' : 'text-gray-400'}`}>
                                                {config.sellEnabled ? 'On' : 'Off'}
                                            </span>
                                        </div>

                                        {/* % Input */}
                                        <div className="flex justify-end">
                                            <div className="relative w-28">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    step={0.1}
                                                    value={config.marketValuePercent}
                                                    onChange={e => {
                                                        const v = parseFloat(e.target.value);
                                                        if (!isNaN(v)) update(config.assetType, 'marketValuePercent', Math.min(100, Math.max(0, v)));
                                                    }}
                                                    className="w-full pr-8 pl-3 py-2 text-right border border-gray-200 rounded-lg text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-gray-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-600 pointer-events-none">%</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))
                )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
                <p className="text-xs text-gray-400">
                    These % values are applied to the live market rate shown in the sell calculator
                </p>
                <button
                    onClick={handleSave}
                    disabled={saving || loading}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving…' : 'Save Settings'}
                </button>
            </div>
        </div>
    );
}

interface BuyAssetConfig {
    assetType: AssetType;
    buyEnabled: boolean;
    marketValuePercent: number;
}

function BuyTab() {
    const [configs, setConfigs] = useState<BuyAssetConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        apiClient.get('/pricing/buy-config')
            .then((res: any) => {
                const data: BuyAssetConfig[] = res?.data?.config ?? [];
                const sorted = ASSET_ORDER.map(at => {
                    const found = data.find((d: BuyAssetConfig) => d.assetType === at);
                    return found ?? { assetType: at, buyEnabled: false, marketValuePercent: 100 };
                });
                setConfigs(sorted);
            })
            .catch(() => toast.error('Failed to load buy pricing config'))
            .finally(() => setLoading(false));
    }, []);

    function update(assetType: AssetType, field: keyof BuyAssetConfig, value: boolean | number) {
        setConfigs(prev => prev.map(c => c.assetType === assetType ? { ...c, [field]: value } : c));
    }

    async function handleSave() {
        for (const c of configs) {
            if (c.marketValuePercent < 0 || c.marketValuePercent > 200) {
                toast.error(`${ASSET_LABELS[c.assetType].label}: % must be between 0 and 200`);
                return;
            }
        }
        setSaving(true);
        try {
            await apiClient.put('/pricing/buy-config', { items: configs });
            toast.success('Buy pricing settings saved');
        } catch {
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    }

    const grouped = GROUP_ORDER.map(group => ({
        group,
        items: configs.filter(c => ASSET_LABELS[c.assetType].group === group),
    }));

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="grid grid-cols-[1fr_160px_180px] px-6 py-3 bg-gray-50 border-b border-gray-100">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Asset</span>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Buy Enabled</span>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">% of Market Value</span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-16 text-gray-400">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mr-3" />
                        Loading…
                    </div>
                ) : (
                    grouped.map(({ group, items }) => (
                        <div key={group}>
                            <div className="px-6 py-2 bg-gray-50/70 border-y border-gray-100">
                                <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">{group}</span>
                            </div>
                            {items.map(config => {
                                const meta = ASSET_LABELS[config.assetType];
                                return (
                                    <div
                                        key={config.assetType}
                                        className="grid grid-cols-[1fr_160px_180px] items-center px-6 py-4 border-b border-gray-50 hover:bg-emerald-50/30 transition-colors last:border-b-0"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${ICON_BG[meta.group]}`}>
                                                <AssetIcon group={meta.group} />
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-900 text-sm">{meta.label}</div>
                                                <div className="text-xs text-gray-400 mt-0.5">{meta.tag}</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-center gap-2">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only peer"
                                                    checked={config.buyEnabled}
                                                    onChange={e => update(config.assetType, 'buyEnabled', e.target.checked)}
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                                            </label>
                                            <span className={`text-xs font-medium w-7 ${config.buyEnabled ? 'text-emerald-600' : 'text-gray-400'}`}>
                                                {config.buyEnabled ? 'On' : 'Off'}
                                            </span>
                                        </div>

                                        <div className="flex justify-end">
                                            <div className="relative w-28">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={200}
                                                    step={0.1}
                                                    value={config.marketValuePercent}
                                                    onChange={e => {
                                                        const v = parseFloat(e.target.value);
                                                        if (!isNaN(v)) update(config.assetType, 'marketValuePercent', Math.min(200, Math.max(0, v)));
                                                    }}
                                                    className="w-full pr-8 pl-3 py-2 text-right border border-gray-200 rounded-lg text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-gray-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-600 pointer-events-none">%</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))
                )}
            </div>

            <div className="flex items-center justify-between">
                <p className="text-xs text-gray-400">
                    These % values are applied to the live market rate shown to customers when buying
                </p>
                <button
                    onClick={handleSave}
                    disabled={saving || loading}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving…' : 'Save Settings'}
                </button>
            </div>
        </div>
    );
}

type Tab = 'sell' | 'buy';

export default function PricingManagement() {
    const [activeTab, setActiveTab] = useState<Tab>('sell');

    const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
        { id: 'sell', label: 'Sell', icon: <TrendingDown className="w-4 h-4" /> },
        { id: 'buy',  label: 'Buy',  icon: <TrendingUp  className="w-4 h-4" /> },
    ];

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-emerald-900">Pricing Management</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Control availability and set the % of live market value per asset type
                </p>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex gap-6">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200
                                ${activeTab === tab.id
                                    ? 'border-emerald-500 text-emerald-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'sell' ? <SellTab /> : <BuyTab />}
        </div>
    );
}
