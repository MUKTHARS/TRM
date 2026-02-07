'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  Coins,
  BarChart3,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PriceTicker } from '@/components/pricing/price-ticker';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { useCurrencyStore, currencies, type Currency } from '@/store/currency';
import { API_BASE_URL, CONTACT_INFO } from '@/lib/config';
import logoImage from '@/assets/BRM Metals v5.png';
import goldBarIcon from '@/assets/images/silverbar.webp';
import silverBarIcon from '@/assets/images/goldbar.webp';
function LivePriceDisplay() {
  const [time, setTime] = useState<string>('');
  const [goldPrice, setGoldPrice] = useState<number | null>(null);
  const [silverPrice, setSilverPrice] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch prices from API
    const fetchPrices = async () => {
      try {
        const apiHost = process.env.NEXT_PUBLIC_API_HOST || 'localhost';
        const apiPort = process.env.NEXT_PUBLIC_API_PORT || '3001';
        const apiProtocol = process.env.NEXT_PUBLIC_API_PROTOCOL || 'http';
        const apiVersion = process.env.NEXT_PUBLIC_API_VERSION || 'v1';
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || `${apiProtocol}://${apiHost}:${apiPort}/api/${apiVersion}`;
        const response = await fetch(`${apiUrl}/pricing/current`);
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data?.prices) {
            const goldData = result.data.prices.find((p: any) => p.metalType.toUpperCase() === 'GOLD');
            const silverData = result.data.prices.find((p: any) => p.metalType.toUpperCase() === 'SILVER');
            if (goldData) setGoldPrice(goldData.currentPrice);
            if (silverData) setSilverPrice(silverData.currentPrice);
          }
        }
      } catch (error) {
        console.error('Failed to fetch prices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();

    // Update time every second
    const updateTime = () => {
      const now = new Date();
      const date = now.toLocaleDateString('en-GB'); // DD/MM/YYYY format
      const timeStr = now.toLocaleTimeString('en-GB', { hour12: false }); // HH:MM:SS format
      setTime(`${date}, ${timeStr}`);
    };

    updateTime();
    const timeInterval = setInterval(updateTime, 1000);

    return () => {
      clearInterval(timeInterval);
    };
  }, []);

return (
    <Link href="/pricing" className="flex items-center text-white hover:text-gold-300 transition-colors">
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-3">
          {/* Gold bar icon/image */}
          <div className="w-10 h-10 relative">
            <Image 
              src={goldBarIcon} 
              alt="Gold bar" 
              width={40} 
              height={40}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-600">Gold</span>
            <span className="text-lg font-extrabold text-gray-600">£{goldPrice !== null ? goldPrice.toFixed(2) : '--'}/oz</span>
          </div>
        </div>
        
        <div className="h-8 w-px bg-emerald-600"></div>
        
        <div className="flex items-center space-x-3">
          {/* Silver bar icon/image */}
          <div className="w-10 h-10 relative">
            <Image 
              src={silverBarIcon} 
              alt="Silver bar" 
              width={40} 
              height={40}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-600">Silver</span>
            <span className="text-lg font-extrabold text-gray-600">£{silverPrice !== null ? silverPrice.toFixed(2) : '--'}/oz</span>
          </div>
        </div>
        
        <div className="h-8 w-px bg-emerald-600"></div>
        
        <div className="flex items-center space-x-3">
          {/* Chart icon/image */}
          <div className="w-10 h-10 relative">
            {/* Chart SVG icon */}
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
              {/* Background */}
              <rect x="2" y="2" width="20" height="20" rx="4" fill="#4B5563" fillOpacity="0.1" />
              
              {/* Chart lines */}
              <path d="M6 16L9 10L12 14L15 8L18 12" 
                    stroke="#10B981" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" />
              
              {/* Data points */}
              <circle cx="6" cy="16" r="1.5" fill="#10B981" />
              <circle cx="9" cy="10" r="1.5" fill="#10B981" />
              <circle cx="12" cy="14" r="1.5" fill="#10B981" />
              <circle cx="15" cy="8" r="1.5" fill="#10B981" />
              <circle cx="18" cy="12" r="1.5" fill="#10B981" />
              
              {/* Chart axes */}
              <path d="M5 4V20" stroke="#6B7280" strokeWidth="1" />
              <path d="M5 20H20" stroke="#6B7280" strokeWidth="1" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-600">Charts</span>
            {/* <span className="text-sm font-semibold text-emerald-600">Live Data</span> */}
          </div>
        </div>
      </div>
    </Link>
  );
}





const navigation = [
  {
    name: 'Sell',
    href: '/sell',
    children: [
      { name: 'Sell Gold Online', href: '/sell?metalType=GOLD' },
      { name: 'Sell Gold Coins', href: '/sell/gold-coins' },
      { name: 'Sell Gold Bars', href: '/sell/gold-bars' },
      { name: 'Sell Gold Jewellery', href: '/sell/gold-jewellery' },
      // { name: 'Sell Watches', href: '/sell/watches' },
      // { name: 'Sell Dental Gold', href: '/sell/dental-gold' },
      { name: 'Sell Silver', href: '/sell/silver' },

      // { name: 'Sell Platinum', href: '/sell?metalType=PLATINUM' },
      // { name: 'How It Works', href: '/sell/process' },
    ],
  },



  {
    name: 'Buy',
    href: '/products',
    children: [
      // { name: 'Buy Bullion', href: '/products?metalType=Bullion' },
      // { name: 'Buy Gold Bars', href: '/products?metalType=GOLD_BARS' },
      // { name: 'Buy Gold Sovereigns', href: '/products?metalType=GOLD_SOVEREIGNS' },
      // { name: 'Buy Gold Krugerrands', href: '/products?metalType=GOLD_KRUGERRANDS' },
      // { name: 'Buy Gold Britannias', href: '/products?metalType=GOLD_BRITANNIAS' },
      // { name: 'Buy Gold - The Royal Mint Collection', href: '/products?metalType=GOLD_ROYAL_MINT' },
      { name: 'Buy Gold', href: '/products?metalType=Gold' },
      { name: 'Buy Silver', href: '/products?metalType=Silver' },
      { name: 'Buy Platinum', href: '/products?metalType=Platinum' },
      { name: 'Other Metals', href: '/products?metalType=Silver' },
      { name: 'Buy Jewellery', href: '/products?metalType=' },
      // { name: 'View All Products', href: '/products' },
    ],
  },
  {
    name: 'Services',
    href: '/services',
    children: [
      { name: 'Refining', href: '/services/refining' },
      { name: 'Scrap', href: '/services/scrap' },
      // { name: 'Metal Authentication', href: '/services/authentication' },
      // { name: 'Investment Advisory', href: '/services/advisory' },
      // { name: 'Metal Storage', href: '/services/storage' },
      // { name: 'Secure Transport', href: '/services/transport' },
    ],
  },

  //  {
  //   name: 'Gold & Silver Prices',
  //   href: '/prices',
  //   children: [
  //     { name: 'Gold Price Charts', href: '/prices/gold' },
  //     { name: 'Silver Price Charts', href: '/prices/silver' },
  //     { name: 'Other Precious Metals Price Charts', href: '/prices/other' },
  //     // { name: 'Metal Authentication', href: '/services/authentication' },
  //     // { name: 'Investment Advisory', href: '/services/advisory' },
  //     // { name: 'Metal Storage', href: '/services/storage' },
  //     // { name: 'Secure Transport', href: '/services/transport' },
  //   ],
  // },
    {
    name: 'FAQ',
    href: '/faq',

  },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);

  const router = useRouter();
  const { user, isAuthenticated, logout, isAdmin } = useAuthStore();
  const { itemCount } = useCartStore();
  const { currentCurrency, setCurrency } = useCurrencyStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    router.push('/');
  };

  return (
    <header className="bg-white/95 backdrop-blur-xl shadow-lg sticky top-0 z-50 transition-all duration-300">
      {/* Combined top bar with logo and live prices - like braidmint.com */}
      <div className="bg-white text-emerald-900 border-b border-emerald-100">

      {/* <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 text-white"> */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between ">
  {/* Logo and Prices together */}
  <div className="flex items-center space-x-8">
    {/* Logo */}
    <Link href="/" className="flex items-center group">
      <Image
        src={logoImage}
        alt="BRM Metals London"
        width={120}
        height={120}
        className="h-20 w-64 object-contain group-hover:scale-105 transition-transform duration-300"
        priority
      />
    </Link>
    
    {/* Live prices next to logo */}
    <div className="hidden md:flex items-center">
      <LivePriceDisplay />
    </div>
  </div>

  {/* Right side - menu button */}
  <button
    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
    className="lg:hidden p-2 text-white hover:text-amber-300 transition-colors"
  >
    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
  </button>
</div>
        </div>
      </div>

      {/* Main navigation bar - white background below green bar */}
      <div className="bg-white border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            {/* Desktop Navigation - CENTERED */}
            <div className="hidden lg:flex items-center justify-center flex-1">
              <nav className="flex items-center space-x-1">
                {navigation.map((item) => (
                  <div key={item.name} className="relative group px-3">
                    <Link
                      href={item.href}
                      className="flex items-center space-x-1.5 text-emerald-800 hover:text-emerald-700 transition-all duration-300 font-medium py-2"
                    >
                      <span className="text-sm tracking-wide">{item.name}</span>
                      {item.children && <ChevronDown className="w-4 h-4 text-emerald-600 group-hover:text-emerald-700 transition-colors" />}
                    </Link>

                    {item.children && (
                      <div className="absolute top-full left-0 mt-1 w-56 bg-white/95 rounded-xl shadow-xl border border-emerald-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 backdrop-blur-sm">
                        <div className="py-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              className="flex items-center px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200"
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </nav>
            </div>

            {/* Right side actions - UNIFORM COLOR STYLING */}
            <div className="flex items-center space-x-4">
              {/* Search - only shown on desktop */}
              <div className="hidden lg:block relative">
                <form onSubmit={handleSearch} className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64 pl-10 pr-4 py-2 text-sm border border-emerald-200 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-800"
                  />
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-emerald-500" />
                </form>
              </div>

              {/* Cart */}
              <Link
                href="/cart"
                className="relative p-2 text-emerald-800 hover:text-emerald-700 transition-colors group"
              >
                <div className="relative">
                  <ShoppingCart className="w-6 h-6" />
                  {itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center shadow-lg group-hover:shadow-emerald-500/25 transition-shadow">
                      {itemCount > 99 ? '99+' : itemCount}
                    </span>
                  )}
                </div>
                <span className="absolute -bottom-1 left-1/2 w-8 h-0.5 bg-emerald-500 transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform"></span>
              </Link>

              {/* User Menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 p-2 text-emerald-800 hover:text-emerald-700 transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                      </span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-emerald-600" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-md shadow-lg border border-emerald-100 z-50">
                      <div className="py-2">
                        <div className="px-4 py-2 border-b border-emerald-100">
                          <p className="text-sm font-medium text-emerald-800">
                            {user?.firstName} {user?.lastName}
                          </p>
                          <p className="text-xs text-emerald-600">{user?.email}</p>
                        </div>

                        <Link
                          href={isAdmin() ? "/dashboard" : "/account/dashboard"}
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <User className="w-4 h-4 text-emerald-600" />
                          <span>Dashboard</span>
                        </Link>

                        <div className="border-t border-emerald-100 mt-2 pt-2">
                          <button
                            onClick={handleLogout}
                            className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4 text-emerald-600" />
                            <span>Logout</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden lg:flex items-center space-x-3">
                  <Button variant="ghost" className="text-emerald-800 hover:text-emerald-700 hover:bg-emerald-50 px-6" asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button variant="premium" className="bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 hover:from-emerald-600 hover:via-emerald-500 hover:to-emerald-600 text-white shadow-lg hover:shadow-emerald-500/50 px-6 border border-emerald-400" asChild>
                    <Link href="/register" className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span className="font-semibold">Register Now</span>
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu - UNIFORM COLOR STYLING */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-emerald-100">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile live prices */}
            <div className="md:hidden">
              <LivePriceDisplay />
            </div>

            {/* Mobile contact info */}
            <div className="lg:hidden space-y-2">
              <div className="flex items-center space-x-2 text-emerald-800">
                <span className="text-emerald-600">📞</span>
                <span>{CONTACT_INFO.phone}</span>
              </div>
              <div className="flex items-center space-x-2 text-emerald-800">
                <span className="text-emerald-600">📧</span>
                <span>{CONTACT_INFO.email}</span>
              </div>
            </div>

            {/* Mobile search */}
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-emerald-200 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-800"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-emerald-500" />
            </form>

            {/* Mobile navigation */}
            <nav className="space-y-2">
              {navigation.map((item) => (
                <div key={item.name}>
                  <Link
                    href={item.href}
                    className="block py-2 text-emerald-800 hover:text-emerald-700 transition-colors font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                  {item.children && (
                    <div className="ml-4 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          className="block py-1 text-sm text-emerald-600 hover:text-emerald-700 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Mobile auth buttons */}
            {!isAuthenticated && (
              <div className="flex space-x-3 pt-4 border-t border-emerald-100">
                <Button variant="ghost" className="flex-1 text-emerald-800 hover:text-emerald-700 hover:bg-emerald-50" asChild>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button variant="premium" className="flex-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 hover:from-emerald-600 hover:via-emerald-500 hover:to-emerald-600 text-white shadow-lg hover:shadow-emerald-500/50 border border-emerald-400" asChild>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center space-x-2">
                    <User className="w-4 h-4" />
                    <span className="font-semibold">Register Now</span>
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Click outside to close user menu */}
      {userMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </header>
  );
}