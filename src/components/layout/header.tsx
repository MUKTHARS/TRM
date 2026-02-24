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
import logoImage from '@/assets/logov6_nobg.png';
import goldBarIcon from '@/assets/images/goldbar.webp';
import silverBarIcon from '@/assets/images/silverbar.webp';
import chartIcon from '@/assets/images/chartIcon.png';
import platinumBarIcon from '@/assets/images/platinum.png';


function LivePriceDisplay() {
  const [time, setTime] = useState<string>('');
  const [goldPrice, setGoldPrice] = useState<number | null>(null);
  const [silverPrice, setSilverPrice] = useState<number | null>(null);
  const [platinumPrice, setPlatinumPrice] = useState<number | null>(null);
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({ GBP: 1 });
  const [loading, setLoading] = useState(true);
  const [displayUnit, setDisplayUnit] = useState<'oz' | 'g' | 'kg'>('oz');
  const [displayCurrency, setDisplayCurrency] = useState<'GBP' | 'USD' | 'EUR'>('GBP');
  const [showUnitMenu, setShowUnitMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>(['GBP']);

  // Unit conversions (these are fixed mathematical conversions, not API-dependent)
  const unitConversions = {
    oz: 1,
    g: 1 / 31.1035, // 1 gram = 1/31.1035 oz
    kg: 1000 / 31.1035 // 1 kg = 1000/31.1035 oz
  };

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const apiHost = process.env.NEXT_PUBLIC_API_HOST || 'localhost';
        const apiPort = process.env.NEXT_PUBLIC_API_PORT || '3001';
        const apiProtocol = process.env.NEXT_PUBLIC_API_PROTOCOL || 'http';
        const apiVersion = process.env.NEXT_PUBLIC_API_VERSION || 'v1';
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || `${apiProtocol}://${apiHost}:${apiPort}/api/${apiVersion}`;
        
        // Fetch both prices and exchange rates from your backend
        const response = await fetch(`${apiUrl}/pricing/current`);
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data?.prices) {
            const goldData = result.data.prices.find((p: any) => p.metalType.toUpperCase() === 'GOLD');
            const silverData = result.data.prices.find((p: any) => p.metalType.toUpperCase() === 'SILVER');
            const platinumData = result.data.prices.find((p: any) => p.metalType.toUpperCase() === 'PLATINUM');
            
            if (goldData) setGoldPrice(goldData.currentPrice);
            if (silverData) setSilverPrice(silverData.currentPrice);
            if (platinumData) setPlatinumPrice(platinumData.currentPrice);
            
            // If exchange rates are included in the response, use them
            if (result.data?.exchangeRates) {
              setExchangeRates(result.data.exchangeRates);
              setAvailableCurrencies(Object.keys(result.data.exchangeRates));
            }
          }
        }
        
        // If exchange rates weren't in the pricing response, fetch them separately
        if (Object.keys(exchangeRates).length <= 1) {
          await fetchExchangeRates();
        }
        
      } catch (error) {
        console.error('Failed to fetch prices:', error);
        // Fallback to fetching just exchange rates
        await fetchExchangeRates();
      } finally {
        setLoading(false);
      }
    };

    const fetchExchangeRates = async () => {
      try {
        const apiHost = process.env.NEXT_PUBLIC_API_HOST || 'localhost';
        const apiPort = process.env.NEXT_PUBLIC_API_PORT || '3001';
        const apiProtocol = process.env.NEXT_PUBLIC_API_PROTOCOL || 'http';
        const apiVersion = process.env.NEXT_PUBLIC_API_VERSION || 'v1';
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || `${apiProtocol}://${apiHost}:${apiPort}/api/${apiVersion}`;
        
        const response = await fetch(`${apiUrl}/exchange-rates/current?base=GBP`);
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data?.rates) {
            setExchangeRates(result.data.rates);
            setAvailableCurrencies(['GBP', ...Object.keys(result.data.rates).filter(c => c !== 'GBP')]);
          }
        }
      } catch (error) {
        console.error('Failed to fetch exchange rates:', error);
        // If API fails, try a public fallback or use stored rates
        // You might want to implement a retry mechanism or use cached rates
      }
    };

    fetchPrices();

    // Update time every second
    const updateTime = () => {
      const now = new Date();
      const date = now.toLocaleDateString('en-GB');
      const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
      setTime(`${date}, ${timeStr}`);
    };

    updateTime();
    const timeInterval = setInterval(updateTime, 1000);

    // Refresh prices every 60 seconds
    const priceInterval = setInterval(fetchPrices, 60000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(priceInterval);
    };
  }, []);

  const getConvertedPrice = (price: number | null) => {
    if (price === null || !exchangeRates[displayCurrency]) return '--';
    const priceInOz = price; // API returns price per oz
    const convertedPrice = priceInOz * unitConversions[displayUnit] * exchangeRates[displayCurrency];
    return convertedPrice.toFixed(2);
  };

  const getUnitSymbol = () => {
    switch (displayUnit) {
      case 'oz': return 'oz';
      case 'g': return 'g';
      case 'kg': return 'kg';
    }
  };

  return (
    <div className="relative">
      <Link href="/pricing" className="flex items-center text-white hover:text-gold-300 transition-colors">
        <div className="flex items-center space-x-6">
          {/* Unit and Currency Selector */}
          <div className="flex items-center space-x-2 mr-2">
            <div className="relative">
            
              {showCurrencyMenu && (
                <div className="absolute top-full left-0 mt-1 w-16 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                  {availableCurrencies.map((currency) => (
                    <button
                      key={currency}
                      onClick={(e) => {
                        e.preventDefault();
                        setDisplayCurrency(currency as 'GBP' | 'USD' | 'EUR');
                        setShowCurrencyMenu(false);
                      }}
                      className={`w-full px-2 py-1 text-xs text-left hover:bg-gray-50 ${
                        displayCurrency === currency ? 'font-bold text-emerald-600' : 'text-gray-700'
                      }`}
                    >
                      {currency}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="relative">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setShowUnitMenu(!showUnitMenu);
                  setShowCurrencyMenu(false);
                }}
                className="px-2 py-1 text-xs font-bold text-gray-600 bg-gray-100 rounded hover:bg-gray-200 flex items-center space-x-1"
              >
                <span>{displayUnit}</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              {showUnitMenu && (
                <div className="absolute top-full left-0 mt-1 w-16 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                  {(['oz', 'g', 'kg'] as const).map((unit) => (
                    <button
                      key={unit}
                      onClick={(e) => {
                        e.preventDefault();
                        setDisplayUnit(unit);
                        setShowUnitMenu(false);
                      }}
                      className={`w-full px-2 py-1 text-xs text-left hover:bg-gray-50 ${
                        displayUnit === unit ? 'font-bold text-emerald-600' : 'text-gray-700'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 relative">
              <Image 
                src={goldBarIcon} 
                alt="Gold bar" 
                width={140} 
                height={40}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm  text-gray-600">Gold</span>
              <span className="text-sm  text-gray-600">
                {displayCurrency} {getConvertedPrice(goldPrice)}/{getUnitSymbol()}
              </span>
            </div>
          </div>
          
          <div className="h-8 w-px bg-emerald-600"></div>
          
          <div className="flex items-center space-x-3">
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
              <span className="text-sm  text-gray-600">Silver</span>
              <span className="text-sm  text-gray-600">
                {displayCurrency} {getConvertedPrice(silverPrice)}/{getUnitSymbol()}
              </span>
            </div>
          </div>
          
          <div className="h-8 w-px bg-emerald-600"></div>
          
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 relative">
              <Image 
                src={platinumBarIcon} 
                alt="Platinum bar" 
                width={40} 
                height={40}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-gray-600">Platinum</span>
              <span className="text-sm  text-gray-600">
                {displayCurrency} {getConvertedPrice(platinumPrice)}/{getUnitSymbol()}
              </span>
            </div>
          </div>
          
          <div className="h-8 w-px bg-emerald-600"></div>
          
          <div className="flex items-center space-x-3">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-600">Charts</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Click outside to close menus */}
      {(showUnitMenu || showCurrencyMenu) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowUnitMenu(false);
            setShowCurrencyMenu(false);
          }}
        />
      )}
    </div>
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
    href: '/services/buying-scrap',
    children: [
      { name: 'Buying Scrap Gold/Silver', href: '/services/buying-scrap' },
      { name: 'Selling Bars', href: '/services/selling-bars' },
      { name: 'Exchange Services', href: '/services/exchange' },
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
  const [isScrolled, setIsScrolled] = useState(false);

  const router = useRouter();
  const { user, isAuthenticated, logout, isAdmin } = useAuthStore();
  const { itemCount, summary } = useCartStore();
  // When logged in, use server cart count so we don't show stale persisted guest count (e.g. after login)
  const displayCartCount = isAuthenticated ? (summary?.itemCount ?? 0) : itemCount;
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

  // Detect scroll to toggle classes
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 10);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="bg-white/95 backdrop-blur-xl shadow-lg sticky top-0 z-50 transition-all duration-300">
      {/* Combined top bar with live prices - disappears on scroll */}
      <div 
        className={`bg-white text-emerald-900 border-b border-emerald-100 transition-all duration-300 ${
          isScrolled ? 'h-0 opacity-0 overflow-hidden' : 'h-14 opacity-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Empty div to maintain spacing */}
            <div></div>
            
            {/* Live prices */}
            <div className="hidden md:flex items-center">
              <LivePriceDisplay />
            </div>

            {/* Right side - menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-emerald-800 hover:text-emerald-600 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation bar - moves up when top bar disappears */}
      <div 
        className={`bg-white border-b border-emerald-100 transition-all duration-300 ${
          isScrolled ? '' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex items-center justify-between transition-all duration-300 ${
            isScrolled ? 'h-28' : 'h-28'
          }`}>
            {/* Desktop Navigation with Logo - LEFT ALIGNED */}
            <div className="hidden lg:flex items-center flex-1">
              <nav className="flex items-center space-x-1">
                {/* Logo inside nav items */}
                <Link href="/" className="flex items-center group mr-6">
                  <Image
                    src={logoImage}
                    alt="BRM Metals London"
                    width={180}
                    height={180}
                    className="h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                    priority
                  />
                </Link>
                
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

            {/* Right side actions */}
            <div className="flex items-center space-x-4">
              {/* Cart */}
              <Link
                href="/cart"
                className="relative p-2 text-emerald-800 hover:text-emerald-700 transition-colors group"
              >
                <div className="relative">
                  <ShoppingCart className="w-6 h-6" />
                  {displayCartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center shadow-lg group-hover:shadow-emerald-500/25 transition-shadow">
                      {displayCartCount > 99 ? '99+' : displayCartCount}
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

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-emerald-100">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile logo */}
            <Link href="/" className="flex items-center justify-center mb-4" onClick={() => setMobileMenuOpen(false)}>
              <Image
                src={logoImage}
                alt="BRM Metals London"
                width={200}
                height={200}
                className="h-24 w-auto object-contain"
                priority
              />
            </Link>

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