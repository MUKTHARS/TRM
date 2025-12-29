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
  ChevronRight,
} from 'lucide-react';

const adminLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, description: "Overview & Stats" },
  { label: "Order Management", href: "/dashboard/orders", icon: ShoppingCart, description: "Track & Process Orders" },
  { label: "Sell Orders", href: "/dashboard/sell-orders", icon: Package, description: "Manage Sell Requests" },
  { label: "Refining Orders", href: "/dashboard/refining-orders", icon: FileText, description: "Manage Refining Jobs" },
  { label: "Inventory Management", href: "/dashboard/inventory", icon: Package, description: "Stock & Products" },
  { label: "Quotes Management", href: "/dashboard/quotes", icon: FileText, description: "Price Quotes" },
  { label: "User Management", href: "/dashboard/users", icon: Users, description: "Customers & Staff" },
  { label: "KYC Management", href: "/dashboard/kyc", icon: Shield, description: "Verify Identities" },
  { label: "Audit Logs", href: "/dashboard/audit", icon: FileCheck, description: "System Activity" },
  { label: "Communications", href: "/dashboard/communications", icon: MessageSquare, description: "Messages & Support" },
  { label: "Settings", href: "/dashboard/settings", icon: Settings, description: "System Configuration" },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart3, description: "Analytics & Export" },
];

const staffLinks = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, description: "Overview & Stats" },
  { label: "Sell Orders", href: "/dashboard/sell-orders", icon: Package, description: "Process Sell Requests" },
  { label: "Refining Orders", href: "/dashboard/refining-orders", icon: FileText, description: "Process Refining" },
  { label: "Inventory Management", href: "/dashboard/inventory", icon: Package, description: "View Inventory" },
];

const customerLinks = [
  { label: "Dashboard", href: "/account/dashboard", icon: LayoutDashboard, description: "Overview & Stats" },
  { label: "Buy Orders", href: "/account/orders", icon: ShoppingCart, description: "Purchase History" },
  { label: "Sell Orders", href: "/account/sell-orders", icon: Package, description: "Selling History" },
  { label: "Refining Orders", href: "/account/refining-orders", icon: FileText, description: "Refining History" },
  { label: "KYC Verification", href: "/account/kyc", icon: Shield, description: "Identity Verification" },
  { label: "Payment Methods", href: "/account/payments", icon: CreditCard, description: "Payment Management" },
  { label: "Profile", href: "/account/profile", icon: Users, description: "Account Settings" },
];

export default function Sidebar() {
  const { user } = useAuthStore();
  const pathname = usePathname();

  const getLinks = () => {
    if (!user?.roles || user.roles.length === 0) return [];

    // Normalize roles to uppercase strings for consistent comparison
    const roles = user.roles.map(r => String(r).toUpperCase());

    // Check for admin (Priority High)
    if (roles.includes('ADMIN')) {
      return adminLinks;
    }

    // Check for staff or manager
    if (roles.some(r => r === 'STAFF' || r === 'MANAGER')) {
      return staffLinks;
    }

    // Customer
    if (roles.includes('CUSTOMER')) {
      return customerLinks;
    }

    return [];
  };

  const links = getLinks();
  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/');

  return (
    <aside className="bg-white rounded-2xl shadow-lg border border-emerald-100 overflow-hidden">
      <div className="p-4 border-b border-emerald-100 bg-white/50 backdrop-blur-sm">
        {/* User Profile Section - Matching Customer Side Panel */}
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer group">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-lg font-bold shadow-md group-hover:scale-105 transition-transform">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-emerald-900 truncate group-hover:text-amber-700 transition-colors">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-emerald-600 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${active
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg scale-105 my-2'
                : 'text-emerald-800 hover:bg-emerald-50 hover:text-amber-700'
                }`}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 transition-colors ${active ? 'text-white' : 'text-emerald-600 group-hover:text-amber-600'
                  }`}
              />
              <div className="flex-1 min-w-0 relative z-10">
                <p className={`font-semibold text-sm ${active ? 'text-white' : 'text-emerald-900 group-hover:text-emerald-950'}`}>
                  {link.label}
                </p>
                {link.description && (
                  <p className={`text-xs mt-0.5 ${active ? 'text-amber-100' : 'text-emerald-500 group-hover:text-emerald-600'}`}>
                    {link.description}
                  </p>
                )}
              </div>
              {active && <ChevronRight className="w-4 h-4 text-white flex-shrink-0 animate-pulse" />}
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}
