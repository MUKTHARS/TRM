'use client';

import React, { useState } from 'react';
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
    <header className="bg-white/95 backdrop-blur-xl shadow-lg border-b border-slate-200/60 sticky top-0 z-50 transition-all duration-300">
      {/* Top bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-10 text-sm">
            <div className="flex items-center space-x-6">
              <span className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors">
                <span className="text-accent-400">📞</span>
                <span className="hover:text-accent-400 transition-colors">+1 (555) 123-4567</span>
              </span>
              <span className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors">
                <span className="text-accent-400">📧</span>
                <span className="hover:text-accent-400 transition-colors">support@brmmetal.com</span>
              </span>
            </div>
            <div className="hidden sm:flex items-center space-x-4 text-xs font-medium">
              <span className="text-slate-400">24/7 Customer Support</span>
              <span className="px-2 py-1 rounded-full bg-accent-500/20 text-accent-400 border border-accent-500/20">
                Live Metal Prices Updated Every 60s
              </span>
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
              <div className="w-12 h-12 bg-gradient-to-br from-gold-500 via-gold-600 to-gold-700 rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:shadow-gold-500/25 group-hover:scale-105 transition-all duration-300">
                <div className="bg-gradient-to-br from-white/90 to-white/40 rounded-xl p-2">
                  <Coins className="w-6 h-6 text-gold-600 drop-shadow-lg" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-slate-900 font-serif group-hover:text-gold-600 transition-colors tracking-tight">
                  BRM Metal
                </span>
                <span className="text-xs font-medium text-slate-500 tracking-wider"></span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navigation.map((item) => (
              <div key={item.name} className="relative group px-3">
                <Link
                  href={item.href}
                  className="flex items-center space-x-1.5 text-slate-700 hover:text-primary-600 transition-all duration-300 font-medium py-2"
                >
                  <span className="text-sm tracking-wide">{item.name}</span>
                  {item.children && <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-primary-600 transition-colors" />}
                </Link>
                
                {item.children && (
                  <div className="absolute top-full left-0 mt-1 w-56 bg-white/95 rounded-xl shadow-xl border border-slate-200/60 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 backdrop-blur-sm">
                    <div className="py-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50/80 hover:text-primary-600 transition-all duration-200"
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
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Search metals, bars, coins..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all duration-200"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400 group-hover:text-primary-500 transition-colors" />
              </div>
            </form>
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {/* Currency Selector */}
            <div className="relative">
              <button
                onClick={() => setCurrencyMenuOpen(!currencyMenuOpen)}
                className="flex items-center space-x-2 p-2 text-slate-700 hover:text-primary-600 transition-colors group"
              >
                <Globe className="w-5 h-5" />
                <span className="text-sm font-medium">{currentCurrency.code}</span>
                <ChevronDown className="w-4 h-4" />
                <span className="absolute -bottom-1 left-1/2 w-8 h-0.5 bg-primary-500 transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform"></span>
              </button>

              {/* Currency Dropdown */}
              {currencyMenuOpen && (
                <>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200/60 overflow-hidden z-50 backdrop-blur-sm">
                    <div className="py-2">
                      {currencies.map((currency) => (
                        <button
                          key={currency.code}
                          onClick={() => {
                            setCurrency(currency);
                            setCurrencyMenuOpen(false);
                          }}
                          className={`w-full px-4 py-2 text-sm flex items-center justify-between hover:bg-slate-50 transition-colors ${
                            currentCurrency.code === currency.code
                              ? 'text-primary-600 bg-primary-50'
                              : 'text-slate-700'
                          }`}
                        >
                          <span className="flex items-center space-x-2">
                            <span>{currency.symbol}</span>
                            <span>{currency.code}</span>
                          </span>
                          {currentCurrency.code === currency.code && (
                            <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setCurrencyMenuOpen(false)}
                  />
                </>
              )}
            </div>

            {/* Cart */}
            <Link 
              href="/cart" 
              className="relative p-2 text-slate-700 hover:text-primary-600 transition-colors group"
            >
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center shadow-lg group-hover:shadow-primary-500/25 transition-shadow">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </div>
              <span className="absolute -bottom-1 left-1/2 w-8 h-0.5 bg-primary-500 transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform"></span>
            </Link>

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-2 p-2 text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                    <div className="py-2">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-slate-800">
                          {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                      
                      <Link
                        href="/account/profile"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        <span>Profile</span>
                      </Link>
                      
                      <Link
                        href="/account/orders"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Package className="w-4 h-4" />
                        <span>Orders</span>
                      </Link>
                      
                      <div className="border-t border-gray-100 mt-2 pt-2">
                        <button
                          onClick={handleLogout}
                          className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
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
                <Button variant="ghost" className="text-slate-700 hover:text-primary-600 px-6" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button variant="premium" className="bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 hover:from-gold-700 hover:via-gold-600 hover:to-gold-700 text-white shadow-lg hover:shadow-gold-500/25 px-6 border border-gold-400/20" asChild>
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
              className="lg:hidden p-2 text-gray-700 hover:text-gold-600 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile search */}
            <form onSubmit={handleSearch} className="md:hidden">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </form>

            {/* Currency Selector for Mobile */}
            <div className="mb-4">
              <div className="text-sm font-medium text-slate-500 mb-2">Select Currency</div>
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
                        ? 'bg-primary-500 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
                    className="block py-2 text-gray-700 hover:text-gold-600 transition-colors font-medium"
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
                          className="block py-1 text-sm text-gray-600 hover:text-gold-600 transition-colors"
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
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <Button variant="ghost" className="flex-1 text-slate-700 hover:text-primary-600" asChild>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button variant="premium" className="flex-1 bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 hover:from-gold-700 hover:via-gold-600 hover:to-gold-700 text-white shadow-lg hover:shadow-gold-500/25 border border-gold-400/20" asChild>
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