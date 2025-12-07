'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PriceTicker } from '@/components/pricing/price-ticker';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { useCurrencyStore, currencies, type Currency } from '@/store/currency';

// Live price display component
function LivePriceDisplay() {
  const [time, setTime] = useState<string>('');
  const [goldPrice, setGoldPrice] = useState<number>(3159.05);
  const [silverPrice, setSilverPrice] = useState<number>(43.14);

  useEffect(() => {
    // Update time every second
    const updateTime = () => {
      const now = new Date();
      const date = now.toLocaleDateString('en-GB'); // DD/MM/YYYY format
      const timeStr = now.toLocaleTimeString('en-GB', { hour12: false }); // HH:MM:SS format
      setTime(`${date}, ${timeStr}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Link href="/pricing" className="flex items-center space-x-3 text-white hover:text-gold-300 transition-colors">
      <div className="flex items-center space-x-2">
        <span>Gold £{goldPrice.toFixed(2)}/oz</span>
        <span>|</span>
        <span>Silver £{silverPrice.toFixed(2)}/oz</span>
        <span>|</span>
        <span className="text-xs">{time}</span>
        <span>|</span>
        <span className="text-gold-300 hover:text-gold-400">Charts &gt;</span>
      </div>
    </Link>
  );
}


const navigation = [
  {
    name: 'Buy',
    href: '/products',
    children: [
      { name: 'Gold', href: '/products?metalType=GOLD' },
      { name: 'Silver', href: '/products?metalType=SILVER' },
      { name: 'Platinum', href: '/products?metalType=PLATINUM' },
      { name: 'View All Products', href: '/products' },
    ],
  },
  {
    name: 'Sell',
    href: '/sell',
    children: [
      { name: 'Sell Gold', href: '/sell?metalType=GOLD' },
      { name: 'Sell Silver', href: '/sell?metalType=SILVER' },
      { name: 'Sell Platinum', href: '/sell?metalType=PLATINUM' },
      { name: 'How It Works', href: '/sell/process' },
    ],
  },
  {
    name: 'Services',
    href: '/services',
    children: [
      { name: 'Metal Storage', href: '/services/storage' },
      { name: 'Secure Transport', href: '/services/transport' },
      { name: 'Metal Authentication', href: '/services/authentication' },
      { name: 'Investment Advisory', href: '/services/advisory' },
    ],
  },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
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
    <header className="bg-white/95 backdrop-blur-xl shadow-lg border-b border-emerald-100 sticky top-0 z-50 transition-all duration-300">
      {/* Top bar */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-10 text-sm">
            <div className="flex items-center space-x-6">
              <span className="flex items-center space-x-2 text-white hover:text-gold-300 transition-colors">
                <span className="text-gold-400">📞</span>
                <span className="hover:text-gold-300 transition-colors">+1 (555) 123-4567</span>
              </span>
              <span className="flex items-center space-x-2 text-white hover:text-gold-300 transition-colors">
                <span className="text-gold-400">📧</span>
                <span className="hover:text-gold-300 transition-colors">admin@brmmetals.co.uk</span>
              </span>
            </div>
            <div className="hidden sm:flex items-center space-x-4 text-xs font-medium">
              <LivePriceDisplay />
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-12 h-12 bg-gradient-to-br from-white via-gold-300 to-gold-500 rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:shadow-emerald-500/25 group-hover:scale-105 transition-all duration-300">
                <div className="bg-gradient-to-br from-white/90 to-gold-100 rounded-xl p-2">
                  <Coins className="w-6 h-6 text-emerald-800 drop-shadow-lg" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-emerald-800 font-serif group-hover:text-emerald-900 transition-colors tracking-tight">
                  BRM Metal
                </span>
                <span className="text-xs font-medium text-emerald-600 tracking-wider">Precious Metals Trading</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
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

          {/* Search Bar */}
          {/*<div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Search metals, bars, coins..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 text-emerald-800 placeholder-emerald-400"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-emerald-500 group-hover:text-emerald-600 transition-colors" />
              </div>
            </form>
          </div>*/}

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {/* Currency Selector */}
            {/*<div className="relative">
              <button
                onClick={() => setCurrencyMenuOpen(!currencyMenuOpen)}
                className="flex items-center space-x-2 p-2 text-emerald-800 hover:text-emerald-700 transition-colors group"
              >
                <Globe className="w-5 h-5" />
                <span className="text-sm font-medium">{currentCurrency.code}</span>
                <ChevronDown className="w-4 h-4" />
                <span className="absolute -bottom-1 left-1/2 w-8 h-0.5 bg-emerald-500 transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform"></span>
              </button>

              {/* Currency Dropdown */}
              {/*{currencyMenuOpen && (
                <>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-emerald-100 overflow-hidden z-50 backdrop-blur-sm">
                    <div className="py-2">
                      {currencies.map((currency) => (
                        <button
                          key={currency.code}
                          onClick={() => {
                            setCurrency(currency);
                            setCurrencyMenuOpen(false);
                          }}
                          className={`w-full px-4 py-2 text-sm flex items-center justify-between hover:bg-emerald-50 transition-colors ${
                            currentCurrency.code === currency.code
                              ? 'text-emerald-700 bg-emerald-50'
                              : 'text-emerald-800'
                          }`}
                        >
                          <span className="flex items-center space-x-2">
                            <span>{currency.symbol}</span>
                            <span>{currency.code}</span>
                          </span>
                          {currentCurrency.code === currency.code && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Backdrop */}
                  {/*<div
                    className="fixed inset-0 z-40"
                    onClick={() => setCurrencyMenuOpen(false)}
                  />
                </>
              )}
            </div>*/}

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
                  <div className="w-8 h-8 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center">
                    <span className="text-emerald-900 text-sm font-medium">
                      {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4" />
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
                        href="/account/profile"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        <span>Profile</span>
                      </Link>
                      
                      <Link
                        href="/account/orders"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Package className="w-4 h-4" />
                        <span>Orders</span>
                      </Link>
                      
                      <div className="border-t border-emerald-100 mt-2 pt-2">
                        <button
                          onClick={handleLogout}
                          className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden lg:flex items-center space-x-3">
                <Button variant="ghost" className="text-emerald-800 hover:text-emerald-700 px-6" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button variant="premium" className="bg-gradient-to-r from-gold-400 via-gold-300 to-gold-400 hover:from-gold-500 hover:via-gold-400 hover:to-gold-500 text-emerald-900 shadow-lg hover:shadow-emerald-500/25 px-6 border border-gold-300" asChild>
                  <Link href="/register" className="flex items-center space-x-2">
                    <User className="w-4 h-4" />
                    <span className="font-semibold">Register Now</span>
                  </Link>
                </Button>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-emerald-800 hover:text-emerald-700 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-emerald-100">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile search */}
            <form onSubmit={handleSearch} className="md:hidden">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-emerald-800 placeholder-emerald-400"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-emerald-500" />
              </div>
            </form>

            {/* Currency Selector for Mobile */}
            <div className="mb-4">
              <div className="text-sm font-medium text-emerald-800 mb-2">Select Currency</div>
              <div className="grid grid-cols-3 gap-2">
                {currencies.map((currency) => (
                  <button
                    key={currency.code}
                    onClick={() => {
                      setCurrency(currency);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-3 py-2 rounded-lg text-sm flex items-center justify-center space-x-1
                      ${currentCurrency.code === currency.code
                        ? 'bg-emerald-500 text-white'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      } transition-colors`}
                  >
                    <span>{currency.symbol}</span>
                    <span>{currency.code}</span>
                  </button>
                ))}
              </div>
            </div>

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
                <Button variant="ghost" className="flex-1 text-emerald-800 hover:text-emerald-700" asChild>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button variant="premium" className="flex-1 bg-gradient-to-r from-gold-400 via-gold-300 to-gold-400 hover:from-gold-500 hover:via-gold-400 hover:to-gold-500 text-emerald-900 shadow-lg hover:shadow-emerald-500/25 border border-gold-300" asChild>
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