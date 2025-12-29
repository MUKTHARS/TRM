'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  FileText,
  Users,
  Shield,
  BarChart3,
  Settings,
  CreditCard,
  MessageSquare,
  FileCheck,
} from 'lucide-react';

const adminLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Order Management", href: "/dashboard/orders", icon: ShoppingCart },
  { label: "Sell Orders", href: "/dashboard/sell-orders", icon: Package },
  { label: "Refining Orders", href: "/dashboard/refining-orders", icon: FileText },
  { label: "Inventory Management", href: "/dashboard/inventory", icon: Package },
  { label: "Quotes Management", href: "/dashboard/quotes", icon: FileText },
  { label: "User Management", href: "/dashboard/users", icon: Users },
  { label: "KYC Management", href: "/dashboard/kyc", icon: Shield },
  { label: "Audit Logs", href: "/dashboard/audit", icon: FileCheck },
  { label: "Communications", href: "/dashboard/communications", icon: MessageSquare },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart3 },
];

const staffLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Order Management", href: "/dashboard/orders", icon: ShoppingCart },
  { label: "Sell Orders", href: "/dashboard/sell-orders", icon: Package },
  { label: "Refining Orders", href: "/dashboard/refining-orders", icon: FileText },
  { label: "Inventory Management", href: "/dashboard/inventory", icon: Package },
  { label: "Quotes Management", href: "/dashboard/quotes", icon: FileText },
  { label: "KYC Management", href: "/dashboard/kyc", icon: Shield },
];

const customerLinks = [
  { label: "Dashboard", href: "/account/dashboard", icon: LayoutDashboard },
  { label: "Buy Orders", href: "/account/orders", icon: ShoppingCart },
  { label: "Sell Orders", href: "/account/sell-orders", icon: Package },
  { label: "Refining Orders", href: "/account/refining-orders", icon: FileText },
  { label: "KYC Verification", href: "/account/kyc", icon: Shield },
  { label: "Payment Methods", href: "/account/payments", icon: CreditCard },
  { label: "Profile", href: "/account/profile", icon: Users },
];

export default function Sidebar() {
  const { user } = useAuthStore();
  const pathname = usePathname();

  const getLinks = () => {
    if (!user?.roles || user.roles.length === 0) return [];

    // Normalize roles to uppercase strings for consistent comparison
    const roles = user.roles.map(r => String(r).toUpperCase());

    // Check for admin or manager (Priority High)
    if (roles.some(r => r === 'ADMIN' || r === 'MANAGER')) {
      return adminLinks;
    }

    // Check for staff
    if (roles.includes('STAFF')) {
      return staffLinks;
    }

    // Customer
    if (roles.includes('CUSTOMER')) {
      return customerLinks;
    }

    return [];
  };

  const links = getLinks();

  return (
    <aside className="w-64 bg-gradient-to-b from-emerald-50 to-white shadow-lg h-full flex flex-col border-r border-emerald-100">
      <div className="p-6 font-bold text-lg text-emerald-800 border-b border-emerald-100 tracking-tight font-serif flex items-center gap-2">
        <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center">
          <span className="text-white font-bold text-sm">PM</span>
        </div>
        <span>Precious Metals</span>
      </div>
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname?.startsWith(link.href + '/');

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors duration-200 group ${isActive
                      ? 'bg-emerald-100 text-emerald-900 border-l-4 border-amber-500'
                      : 'text-emerald-800 hover:bg-emerald-50'
                    }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-amber-600' : 'text-emerald-500 group-hover:text-emerald-600'}`} />
                  <span>{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
