'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import MainLayout from './main-layout';
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    FileText,
    User,
    Shield,
    CreditCard,
    ChevronRight,
} from 'lucide-react';

interface AccountLayoutProps {
    children: React.ReactNode;
}

const ACCOUNT_NAV_ITEMS = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        href: '/account/dashboard',
        icon: LayoutDashboard,
        description: 'Overview & Stats',
    },
    {
        id: 'orders',
        label: 'Buy Orders',
        href: '/account/orders',
        icon: ShoppingCart,
        description: 'Purchase History',
    },
    {
        id: 'sell-orders',
        label: 'Sell Orders',
        href: '/account/sell-orders',
        icon: Package,
        description: 'Selling History',
    },
    {
        id: 'refining-orders',
        label: 'Refining Orders',
        href: '/account/refining-orders',
        icon: FileText,
        description: 'Refining History',
    },
    {
        id: 'kyc',
        label: 'KYC Verification',
        href: '/account/kyc',
        icon: Shield,
        description: 'Identity Verification',
    },
    {
        id: 'payments',
        label: 'Payment Methods',
        href: '/account/payments',
        icon: CreditCard,
        description: 'Payment Management',
    },
    {
        id: 'profile',
        label: 'Profile',
        href: '/account/profile',
        icon: User,
        description: 'Account Settings',
    },
];

export default function AccountLayout({ children }: AccountLayoutProps) {
    const pathname = usePathname();
    const { user } = useAuthStore();

    const isActive = (href: string) => {
        return pathname === href || pathname?.startsWith(href + '/');
    };

    return (
        <MainLayout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-2 sticky top-8">
                            {/* User Profile Section */}
                            <div className="p-4 mb-2 border-b border-emerald-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-lg font-bold shadow-md">
                                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-emerald-900 truncate">
                                            {user?.firstName} {user?.lastName}
                                        </p>
                                        <p className="text-xs text-emerald-600 truncate">{user?.email}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Navigation */}
                            <nav className="space-y-1">
                                {ACCOUNT_NAV_ITEMS.map((item) => {
                                    const Icon = item.icon;
                                    const active = isActive(item.href);

                                    return (
                                        <Link
                                            key={item.id}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${active
                                                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg scale-105'
                                                : 'text-emerald-800 hover:bg-emerald-50'
                                                }`}
                                        >
                                            <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-white' : 'text-emerald-600 group-hover:text-amber-600'}`} />
                                            <div className="flex-1 min-w-0">
                                                <p className={`font-semibold text-sm ${active ? 'text-white' : 'text-emerald-900'}`}>
                                                    {item.label}
                                                </p>
                                                <p className={`text-xs ${active ? 'text-amber-100' : 'text-emerald-600'}`}>
                                                    {item.description}
                                                </p>
                                            </div>
                                            {active && <ChevronRight className="w-4 h-4 text-white flex-shrink-0" />}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="lg:col-span-3">
                        {children}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
