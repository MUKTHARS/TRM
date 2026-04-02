'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PriceTicker } from '@/components/pricing/price-ticker';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { useCurrencyStore, currencies, type Currency } from '@/store/currency';
import logoImage from '@/assets/logov6_nobg.png';
import goldBarIcon from '@/assets/images/goldbar.webp';
import silverBarIcon from '@/assets/images/silverbar.webp';
import platinumBarIcon from '@/assets/images/platinum.png';

/* Shared inline font objects — matching homepage */
const serif = { fontFamily: "'Playfair Display', Georgia, serif" };
const sans = { fontFamily: "'Inter', system-ui, sans-serif" };

function LivePriceDisplay() {
  const [time, setTime] = useState<string>('');
  const [goldPrice, setGoldPrice] = useState<number | null>(null);
  const [silverPrice, setSilverPrice] = useState<number | null>(null);
  const [platinumPrice, setPlatinumPrice] = useState<number | null>(null);
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({ GBP: 1 });
  const [loading, setLoading] = useState(true);
  const [displayUnit, setDisplayUnit] = useState<'oz' | 'g' | 'kg'>('g');
  const [displayCurrency] = useState<'GBP' | 'USD' | 'EUR'>('GBP');
  const [showUnitMenu, setShowUnitMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  // Unit conversions
  const unitConversions = {
    oz: 1,
    g: 1 / 31.1035,
    kg: 1000 / 31.1035
  };

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const result = await apiClient.get('/pricing/current');
        const prices: any[] = result?.data?.prices ?? [];

        const goldData = prices.find((p: any) => p.metalType?.toUpperCase() === 'GOLD');
        const silverData = prices.find((p: any) => p.metalType?.toUpperCase() === 'SILVER');
        const platinumData = prices.find((p: any) => p.metalType?.toUpperCase() === 'PLATINUM');

        if (goldData) setGoldPrice(Number(goldData.currentPrice));
        if (silverData) setSilverPrice(Number(silverData.currentPrice));
        if (platinumData) setPlatinumPrice(Number(platinumData.currentPrice));
      } catch (error) {
        console.error('Failed to fetch prices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();

    const updateTime = () => {
      const now = new Date();
      const date = now.toLocaleDateString('en-GB');
      const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
      setTime(`${date}, ${timeStr}`);
    };

    updateTime();
    const timeInterval = setInterval(updateTime, 1000);
    const priceInterval = setInterval(fetchPrices, 60000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(priceInterval);
    };
  }, []);

  const getConvertedPrice = (price: number | null) => {
    if (price === null || !exchangeRates[displayCurrency]) return '--';
    const priceInOz = price;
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

  const currencySymbol = displayCurrency === 'GBP' ? '£' : displayCurrency === 'USD' ? '$' : '€';

  const metals = [
    { label: 'Gold', icon: goldBarIcon, price: goldPrice },
    { label: 'Silver', icon: silverBarIcon, price: silverPrice },
    { label: 'Platinum', icon: platinumBarIcon, price: platinumPrice },
  ];

  const UnitSelector = () => (
    <div className="relative">
      <button
        onClick={(e) => { e.preventDefault(); setShowUnitMenu(!showUnitMenu); setShowCurrencyMenu(false); }}
        className="px-2 py-1 text-xs font-bold text-[#e05252] bg-[#1a0808] border border-[#c0392b]/30 rounded hover:bg-[#c0392b]/10 hover:border-[#c0392b]/50 transition-all duration-300 flex items-center space-x-1"
        style={sans}
      >
        <span>{displayUnit}</span>
        <ChevronDown className="w-3 h-3" />
      </button>
      {showUnitMenu && (
        <div className="absolute top-full right-0 mt-1 w-16 bg-[#0d0d0d] rounded shadow-lg border border-[#c0392b]/20 z-50">
          {(['oz', 'g', 'kg'] as const).map((unit) => (
            <button
              key={unit}
              onClick={(e) => { e.preventDefault(); setDisplayUnit(unit); setShowUnitMenu(false); }}
              className={`w-full px-2 py-1 text-xs text-left hover:bg-[#c0392b]/10 transition-colors ${displayUnit === unit ? 'font-bold text-[#e05252]' : 'text-white/60'}`}
              style={sans}
            >
              {unit}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative w-full">
      {/* Mobile card layout */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#e05252] uppercase tracking-wide" style={sans}>Live Prices</span>
          <UnitSelector />
        </div>
        <Link href="/pricing">
          <div className="grid grid-cols-3 gap-2">
            {metals.map(({ label, icon, price }) => (
              <div key={label} className="flex flex-col items-center bg-[#1a0808] hover:bg-[#c0392b]/10 transition-colors rounded p-2 border border-[#c0392b]/20">
                <div className="w-8 h-8 relative mb-1">
                  <Image src={icon} alt={label} width={40} height={40} className="w-full h-full object-contain" />
                </div>
                <span className="text-xs font-semibold text-white/80" style={sans}>{label}</span>
                <span className="text-xs text-[#e05252] font-bold" style={sans}>{currencySymbol}{getConvertedPrice(price)}/{getUnitSymbol()}</span>
              </div>
            ))}
          </div>
        </Link>
      </div>

      {/* Desktop horizontal layout */}
      <div className="hidden md:block">
        <Link href="/pricing" className="flex items-center transition-colors group">
          <div className="flex items-center space-x-4">
            <UnitSelector />
            {metals.map(({ label, icon, price }, i) => (
              <React.Fragment key={label}>
                {i > 0 && <div className="h-5 w-px bg-[#c0392b]/30" />}
                <div className="flex items-center space-x-2 group-hover:opacity-80 transition-opacity">
                  <div className="w-7 h-7 relative">
                    <Image src={icon} alt={label} width={40} height={40} className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xs text-white/70" style={sans}>{label} {currencySymbol}{getConvertedPrice(price)}/{getUnitSymbol()}</span>
                </div>
              </React.Fragment>
            ))}
            <div className="h-5 w-px bg-[#c0392b]/30" />
            <span className="text-sm font-bold text-[#e05252]" style={sans}>Charts</span>
          </div>
        </Link>
      </div>

      {(showUnitMenu || showCurrencyMenu) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowUnitMenu(false); setShowCurrencyMenu(false); }} />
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
      { name: 'Sell Silver', href: '/sell/silver' },
    ],
  },
  {
    name: 'Buy',
    href: '/products',
    children: [
      { name: 'Buy Gold', href: '/products?metalType=GOLD' },
      { name: 'Buy Silver', href: '/products?metalType=SILVER' },
      { name: 'Buy Platinum', href: '/products?metalType=PLATINUM' },
      { name: 'Other Metals', href: '/products?metalType=PALLADIUM' },
      { name: 'Buy Jewellery', href: '/products' },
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
  {
    name: 'FAQ',
    href: '/faq',
  },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileOpenItem, setMobileOpenItem] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const router = useRouter();
  const { user, isAuthenticated, logout, isAdmin } = useAuthStore();
  const { itemCount, summary } = useCartStore();
  const displayCartCount = isAuthenticated ? (summary?.itemCount ?? 0) : itemCount;

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    router.push('/');
  };

  useEffect(() => {
    if (isAuthenticated && user?.email && (window as any).sapleBot) {
      (window as any).sapleBot('identify', { customer_id: user.email });
    }
  }, [isAuthenticated, user?.email]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 10);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
  isScrolled ? 'bg-[#0d0d0d] backdrop-blur-xl shadow-2xl' : 'bg-[#0d0d0d] shadow-lg'
} border-b border-[#c0392b]/20`}>
      
      {/* Top bar with live prices */}
   <div
  className={`hidden md:block transition-all duration-300 ${
    isScrolled ? 'h-0 opacity-0 overflow-hidden' : 'h-14 opacity-100 border-b border-[#c0392b]/10 bg-[#0d0d0d]'
  }`}
>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-[#c0392b]" />
              <span className="text-[#e05252] text-[10px] font-semibold tracking-[0.3em] uppercase" style={sans}>Live Market Prices</span>
              <span className="h-px w-6 bg-[#c0392b]/30" />
            </div>
            
            <LivePriceDisplay />

            <div className="text-white/32 text-[10px] tracking-wide" style={sans}>
              {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-24">
            
            {/* Mobile Logo */}
            <div className="flex lg:hidden items-center">
              <Link href="/" className="flex items-center">
                <Image
                  src={logoImage}
                  alt="Titan Forge Metals London"
                  width={120}
                  height={120}
                  className="h-20 w-auto object-contain"
                  priority
                />
              </Link>
            </div>

            {/* Desktop Navigation - LEFT ALIGNED */}
            <div className="hidden lg:flex items-center flex-1">
              <nav className="flex items-center space-x-1">
                {/* Logo */}
                <Link href="/" className="flex items-center group mr-8">
                  <Image
                    src={logoImage}
                    alt="Titan Forge Metals London"
                    width={160}
                    height={160}
                    className="h-24 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                    priority
                  />
                </Link>
                
                {navigation.map((item) => (
                  <div key={item.name} className="relative group px-2">
                    <Link
                      href={item.href}
                      className="flex items-center space-x-1.5 text-white/70 hover:text-[#e05252] transition-all duration-300 font-medium py-2"
                      style={sans}
                    >
                      <span className="text-sm tracking-wide">{item.name}</span>
                      {item.children && <ChevronDown className="w-3.5 h-3.5 text-white/40 group-hover:text-[#e05252] transition-colors" />}
                    </Link>

                    {item.children && (
                      <div className="absolute top-full left-0 mt-1 w-56 bg-[#0d0d0d] rounded shadow-2xl border border-[#c0392b]/20 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                        <div className="py-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              className="flex items-center px-4 py-2 text-sm text-white/60 hover:text-[#e05252] hover:bg-[#c0392b]/10 transition-all duration-200"
                              style={sans}
                            >
                              <span className="w-1 h-1 rounded-full bg-[#c0392b]/0 group-hover:bg-[#c0392b] mr-3 transition-all" />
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
            <div className="flex items-center space-x-2 lg:space-x-4">
              {/* Cart */}
              <Link
                href="/cart"
                className="relative p-2 text-white/70 hover:text-[#e05252] transition-colors group"
                aria-label="View shopping cart"
              >
                <div className="relative">
                  <ShoppingCart className="w-5 h-5" />
                  {displayCartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#c0392b] text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
                      {displayCartCount > 99 ? '99+' : displayCartCount}
                    </span>
                  )}
                </div>
              </Link>

              {/* User Menu */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 p-2 text-white/70 hover:text-[#e05252] transition-colors"
                    aria-label="Open user menu"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-[#c0392b] to-[#7b0d0d] rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium" style={sans}>
                        {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-[#0d0d0d] rounded shadow-2xl border border-[#c0392b]/20 z-50">
                      <div className="py-2">
                        <div className="px-4 py-2 border-b border-[#c0392b]/20">
                          <p className="text-sm font-medium text-white/80" style={sans}>
                            {user?.firstName} {user?.lastName}
                          </p>
                          <p className="text-xs text-white/40" style={sans}>{user?.email}</p>
                        </div>

                        <Link
                          href={isAdmin() ? "/dashboard" : "/account/dashboard"}
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-white/60 hover:text-[#e05252] hover:bg-[#c0392b]/10 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                          style={sans}
                        >
                          <User className="w-4 h-4" />
                          <span>Dashboard</span>
                        </Link>

                        <div className="border-t border-[#c0392b]/20 mt-2 pt-2">
                          <button
                            onClick={handleLogout}
                            className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-white/60 hover:text-[#e05252] hover:bg-[#c0392b]/10 transition-colors"
                            style={sans}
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
                  <Button variant="ghost" className="text-white/70 hover:text-[#e05252] hover:bg-[#c0392b]/10 px-6 transition-all duration-300" style={sans} asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button className="bg-[#c0392b] hover:bg-[#a93226] text-white shadow-lg hover:shadow-[#c0392b]/50 px-6 border border-[#e05252]/30 transition-all duration-300" style={sans} asChild>
                    <Link href="/register" className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span className="font-semibold">Register Now</span>
                    </Link>
                  </Button>
                </div>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-white/70 hover:text-[#e05252] transition-colors"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0d0d0d] border-t border-[#c0392b]/20">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile auth buttons */}
            {!isAuthenticated && (
              <div className="flex space-x-3 pb-4 border-b border-[#c0392b]/20">
                <Button variant="ghost" className="flex-1 text-white/70 hover:text-[#e05252] hover:bg-[#c0392b]/10 transition-all duration-300" style={sans} asChild>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>Login</Link>
                </Button>
                <Button className="flex-1 bg-[#c0392b] hover:bg-[#a93226] text-white transition-all duration-300 border border-[#e05252]/30" style={sans} asChild>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center space-x-2">
                    <User className="w-4 h-4" />
                    <span className="font-semibold">Register Now</span>
                  </Link>
                </Button>
              </div>
            )}

            {/* Mobile live prices */}
            <div className="md:hidden">
              <LivePriceDisplay />
            </div>

            {/* Mobile navigation */}
            <nav className="space-y-1">
              {navigation.map((item) => (
                <div key={item.name} className="border-b border-[#c0392b]/10 last:border-0">
                  {item.children ? (
                    <>
                      <button
                        className="flex items-center justify-between w-full py-3 text-sm text-white/70 hover:text-[#e05252] transition-colors font-semibold"
                        style={sans}
                        onClick={() => setMobileOpenItem(mobileOpenItem === item.name ? null : item.name)}
                      >
                        <span>{item.name}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            mobileOpenItem === item.name ? 'rotate-180 text-[#e05252]' : 'text-white/40'
                          }`}
                        />
                      </button>
                      {mobileOpenItem === item.name && (
                        <div className="pb-2 space-y-0.5">
                          {item.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              className="flex items-center pl-4 py-2 text-xs text-white/50 hover:text-[#e05252] hover:bg-[#c0392b]/10 rounded transition-colors"
                              style={sans}
                              onClick={() => { setMobileMenuOpen(false); setMobileOpenItem(null); }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#c0392b]/50 mr-3 flex-shrink-0"></span>
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      className="block py-3 text-sm text-white/70 hover:text-[#e05252] transition-colors font-semibold"
                      style={sans}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  )}
                </div>
              ))}
            </nav>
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

// 'use client';

// import React, { useState, useEffect } from 'react';
// import Link from 'next/link';
// import Image from 'next/image';
// import { useRouter } from 'next/navigation';
// import {
//   ShoppingCart,
//   User,
//   Menu,
//   X,
//   ChevronDown,
//   LogOut,
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { PriceTicker } from '@/components/pricing/price-ticker';
// import { apiClient } from '@/lib/api';
// import { useAuthStore } from '@/store/auth';
// import { useCartStore } from '@/store/cart';
// import { useCurrencyStore, currencies, type Currency } from '@/store/currency';
// import logoImage from '@/assets/logov6_nobg.png';
// import goldBarIcon from '@/assets/images/goldbar.webp';
// import silverBarIcon from '@/assets/images/silverbar.webp';
// import platinumBarIcon from '@/assets/images/platinum.png';


// function LivePriceDisplay() {
//   const [time, setTime] = useState<string>('');
//   const [goldPrice, setGoldPrice] = useState<number | null>(null);
//   const [silverPrice, setSilverPrice] = useState<number | null>(null);
//   const [platinumPrice, setPlatinumPrice] = useState<number | null>(null);
//   const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({ GBP: 1 });
//   const [loading, setLoading] = useState(true);
//   const [displayUnit, setDisplayUnit] = useState<'oz' | 'g' | 'kg'>('g');
//   const [displayCurrency] = useState<'GBP' | 'USD' | 'EUR'>('GBP');
//   const [showUnitMenu, setShowUnitMenu] = useState(false);
//   const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

//   // Unit conversions (these are fixed mathematical conversions, not API-dependent)
//   const unitConversions = {
//     oz: 1,
//     g: 1 / 31.1035, // 1 gram = 1/31.1035 oz
//     kg: 1000 / 31.1035 // 1 kg = 1000/31.1035 oz
//   };

//   useEffect(() => {
//     const fetchPrices = async () => {
//       try {
//         const result = await apiClient.get('/pricing/current');
//         const prices: any[] = result?.data?.prices ?? [];

//         const goldData = prices.find((p: any) => p.metalType?.toUpperCase() === 'GOLD');
//         const silverData = prices.find((p: any) => p.metalType?.toUpperCase() === 'SILVER');
//         const platinumData = prices.find((p: any) => p.metalType?.toUpperCase() === 'PLATINUM');

//         if (goldData)    setGoldPrice(Number(goldData.currentPrice));
//         if (silverData)  setSilverPrice(Number(silverData.currentPrice));
//         if (platinumData) setPlatinumPrice(Number(platinumData.currentPrice));
//       } catch (error) {
//         console.error('Failed to fetch prices:', error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPrices();

//     // Update time every second
//     const updateTime = () => {
//       const now = new Date();
//       const date = now.toLocaleDateString('en-GB');
//       const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
//       setTime(`${date}, ${timeStr}`);
//     };

//     updateTime();
//     const timeInterval = setInterval(updateTime, 1000);

//     // Refresh prices every 60 seconds
//     const priceInterval = setInterval(fetchPrices, 60000);

//     return () => {
//       clearInterval(timeInterval);
//       clearInterval(priceInterval);
//     };
//   }, []);

//   const getConvertedPrice = (price: number | null) => {
//     if (price === null || !exchangeRates[displayCurrency]) return '--';
//     const priceInOz = price; // API returns price per oz
//     const convertedPrice = priceInOz * unitConversions[displayUnit] * exchangeRates[displayCurrency];
//     return convertedPrice.toFixed(2);
//   };

//   const getUnitSymbol = () => {
//     switch (displayUnit) {
//       case 'oz': return 'oz';
//       case 'g': return 'g';
//       case 'kg': return 'kg';
//     }
//   };

//   const currencySymbol = displayCurrency === 'GBP' ? '£' : displayCurrency === 'USD' ? '$' : '€';

//   const metals = [
//     { label: 'Gold',     icon: goldBarIcon,     price: goldPrice },
//     { label: 'Silver',   icon: silverBarIcon,   price: silverPrice },
//     { label: 'Platinum', icon: platinumBarIcon, price: platinumPrice },
//   ];

//   const UnitSelector = () => (
//     <div className="relative">
//       <button
//         onClick={(e) => { e.preventDefault(); setShowUnitMenu(!showUnitMenu); setShowCurrencyMenu(false); }}
//         className="px-2 py-1 text-xs font-bold text-gray-600 bg-gray-100 rounded hover:bg-gray-200 flex items-center space-x-1"
//       >
//         <span>{displayUnit}</span>
//         <ChevronDown className="w-3 h-3" />
//       </button>
//       {showUnitMenu && (
//         <div className="absolute top-full right-0 mt-1 w-16 bg-white rounded-md shadow-lg border border-gray-200 z-50">
//           {(['oz', 'g', 'kg'] as const).map((unit) => (
//             <button
//               key={unit}
//               onClick={(e) => { e.preventDefault(); setDisplayUnit(unit); setShowUnitMenu(false); }}
//               className={`w-full px-2 py-1 text-xs text-left hover:bg-gray-50 ${displayUnit === unit ? 'font-bold text-emerald-600' : 'text-gray-700'}`}
//             >
//               {unit}
//             </button>
//           ))}
//         </div>
//       )}
//     </div>
//   );

//   return (
//     <div className="relative w-full">

//       {/* ── Mobile card layout (inside hamburger dropdown, <md) ── */}
//       <div className="md:hidden">
//         <div className="flex items-center justify-between mb-2">
//           <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Live Prices</span>
//           <UnitSelector />
//         </div>
//         <Link href="/pricing">
//           <div className="grid grid-cols-3 gap-2">
//             {metals.map(({ label, icon, price }) => (
//               <div key={label} className="flex flex-col items-center bg-emerald-50 hover:bg-emerald-100 transition-colors rounded-xl p-2">
//                 <div className="w-8 h-8 relative mb-1">
//                   <Image src={icon} alt={label} width={40} height={40} className="w-full h-full object-contain" />
//                 </div>
//                 <span className="text-xs font-semibold text-gray-700">{label}</span>
//                 <span className="text-xs text-emerald-600 font-bold">{currencySymbol}{getConvertedPrice(price)}/{getUnitSymbol()}</span>
//               </div>
//             ))}
//           </div>
//         </Link>
//       </div>

//       {/* ── Desktop horizontal layout (in top bar, md+) ── */}
//       <div className="hidden md:block">
//         <Link href="/pricing" className="flex items-center transition-colors">
//           <div className="flex items-center space-x-4">
//             <UnitSelector />
//             {metals.map(({ label, icon, price }, i) => (
//               <React.Fragment key={label}>
//                 {i > 0 && <div className="h-5 w-px bg-emerald-600" />}
//                 <div className="flex items-center space-x-2">
//                   <div className="w-7 h-7 relative">
//                     <Image src={icon} alt={label} width={40} height={40} className="w-full h-full object-contain" />
//                   </div>
//                   <span className="text-xs text-gray-600">{label} {currencySymbol}{getConvertedPrice(price)}/{getUnitSymbol()}</span>
//                 </div>
//               </React.Fragment>
//             ))}
//             <div className="h-5 w-px bg-emerald-600" />
//             <span className="text-sm font-bold text-gray-600">Charts</span>
//           </div>
//         </Link>
//       </div>

//       {/* Click outside to close menus */}
//       {(showUnitMenu || showCurrencyMenu) && (
//         <div className="fixed inset-0 z-40" onClick={() => { setShowUnitMenu(false); setShowCurrencyMenu(false); }} />
//       )}
//     </div>
//   );
// }





// const navigation = [
//   {
//     name: 'Sell',
//     href: '/sell',
//     children: [
//       { name: 'Sell Gold Online', href: '/sell?metalType=GOLD' },
//       { name: 'Sell Gold Coins', href: '/sell/gold-coins' },
//       { name: 'Sell Gold Bars', href: '/sell/gold-bars' },
//       { name: 'Sell Gold Jewellery', href: '/sell/gold-jewellery' },
//       // { name: 'Sell Watches', href: '/sell/watches' },
//       // { name: 'Sell Dental Gold', href: '/sell/dental-gold' },
//       { name: 'Sell Silver', href: '/sell/silver' },

//       // { name: 'Sell Platinum', href: '/sell?metalType=PLATINUM' },
//       // { name: 'How It Works', href: '/sell/process' },
//     ],
//   },



//   {
//     name: 'Buy',
//     href: '/products',
//     children: [
//       // { name: 'Buy Bullion', href: '/products?metalType=Bullion' },
//       // { name: 'Buy Gold Bars', href: '/products?metalType=GOLD_BARS' },
//       // { name: 'Buy Gold Sovereigns', href: '/products?metalType=GOLD_SOVEREIGNS' },
//       // { name: 'Buy Gold Krugerrands', href: '/products?metalType=GOLD_KRUGERRANDS' },
//       // { name: 'Buy Gold Britannias', href: '/products?metalType=GOLD_BRITANNIAS' },
//       // { name: 'Buy Gold - The Royal Mint Collection', href: '/products?metalType=GOLD_ROYAL_MINT' },
//       { name: 'Buy Gold', href: '/products?metalType=GOLD' },
//       { name: 'Buy Silver', href: '/products?metalType=SILVER' },
//       { name: 'Buy Platinum', href: '/products?metalType=PLATINUM' },
//       { name: 'Other Metals', href: '/products?metalType=PALLADIUM' },
//       { name: 'Buy Jewellery', href: '/products' },
//       // { name: 'View All Products', href: '/products' },
//     ],
//   },
//   {
//     name: 'Services',
//     href: '/services/buying-scrap',
//     children: [
//       { name: 'Buying Scrap Gold/Silver', href: '/services/buying-scrap' },
//       { name: 'Selling Bars', href: '/services/selling-bars' },
//       { name: 'Exchange Services', href: '/services/exchange' },
//     ],
//   },

//   //  {
//   //   name: 'Gold & Silver Prices',
//   //   href: '/prices',
//   //   children: [
//   //     { name: 'Gold Price Charts', href: '/prices/gold' },
//   //     { name: 'Silver Price Charts', href: '/prices/silver' },
//   //     { name: 'Other Precious Metals Price Charts', href: '/prices/other' },
//   //     // { name: 'Metal Authentication', href: '/services/authentication' },
//   //     // { name: 'Investment Advisory', href: '/services/advisory' },
//   //     // { name: 'Metal Storage', href: '/services/storage' },
//   //     // { name: 'Secure Transport', href: '/services/transport' },
//   //   ],
//   // },
//     {
//     name: 'FAQ',
//     href: '/faq',

//   },
// ];

// export function Header() {
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [mobileOpenItem, setMobileOpenItem] = useState<string | null>(null);
//   const [userMenuOpen, setUserMenuOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);

//   const router = useRouter();
//   const { user, isAuthenticated, logout, isAdmin } = useAuthStore();
//   const { itemCount, summary } = useCartStore();
//   // When logged in, use server cart count so we don't show stale persisted guest count (e.g. after login)
//   const displayCartCount = isAuthenticated ? (summary?.itemCount ?? 0) : itemCount;

//   const handleLogout = async () => {
//     await logout();
//     setUserMenuOpen(false);
//     router.push('/');
//   };

//   // On page load, identify already-logged-in user to Saple bot
//   // The bot embed script queues this if the iframe isn't ready yet
//   useEffect(() => {
//     if (isAuthenticated && user?.email && (window as any).sapleBot) {
//       (window as any).sapleBot('identify', { customer_id: user.email });
//     }
//   }, [isAuthenticated, user?.email]);

//   // Detect scroll to toggle classes
//   useEffect(() => {
//     const handleScroll = () => {
//       const scrollPosition = window.scrollY;
//       setIsScrolled(scrollPosition > 10);
//     };

//     window.addEventListener('scroll', handleScroll, { passive: true });
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   return (
//     <header className={`backdrop-blur-xl sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/50 shadow-md' : 'bg-white/25 shadow-sm'}`}>
//       {/* Combined top bar with live prices - disappears on scroll */}
//       <div
//         className={`hidden md:block bg-transparent text-emerald-900 transition-all duration-300 ${
//           isScrolled ? 'h-0 opacity-0 overflow-hidden' : 'h-14 opacity-100'
//         }`}
//       >
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex items-center justify-between h-14">
//             {/* Empty div to maintain spacing */}
//             <div></div>
            
//             {/* Live prices */}
//             <div className="hidden md:flex items-center">
//               <LivePriceDisplay />
//             </div>

//             {/* Empty div to balance flex layout */}
//             <div className="lg:hidden w-10"></div>
//           </div>
//         </div>
//       </div>

//       {/* Main navigation bar - moves up when top bar disappears */}
//       <div 
//         className="bg-transparent transition-all duration-300"
//       >
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className={`flex items-center justify-between transition-all duration-300 ${
//             isScrolled ? 'h-28' : 'h-28'
//           }`}>
//             {/* Mobile/Tablet Logo - only visible below lg */}
//             <div className="flex lg:hidden items-center">
//               <Link href="/" className="flex items-center">
//                 <Image
//                   src={logoImage}
//                   alt="Titan Forge Metals London"
//                   width={140}
//                   height={140}
//                   className="h-20 w-auto object-contain"
//                   priority
//                 />
//               </Link>
//             </div>

//             {/* Desktop Navigation with Logo - LEFT ALIGNED */}
//             <div className="hidden lg:flex items-center flex-1">
//               <nav className="flex items-center space-x-1">
//                 {/* Logo inside nav items */}
//                 <Link href="/" className="flex items-center group mr-6">
//                   <Image
//                     src={logoImage}
//                     alt="Titan Forge Metals London"
//                     width={180}
//                     height={180}
//                     className="h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
//                     priority
//                   />
//                 </Link>
                
//                 {navigation.map((item) => (
//                   <div key={item.name} className="relative group px-3">
//                     <Link
//                       href={item.href}
//                       className="flex items-center space-x-1.5 text-emerald-800 hover:text-emerald-700 transition-all duration-300 font-medium py-2"
//                     >
//                       <span className="text-sm tracking-wide">{item.name}</span>
//                       {item.children && <ChevronDown className="w-4 h-4 text-emerald-600 group-hover:text-emerald-700 transition-colors" />}
//                     </Link>

//                     {item.children && (
//                       <div className="absolute top-full left-0 mt-1 w-56 bg-white/95 rounded-xl shadow-xl border border-emerald-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 backdrop-blur-sm">
//                         <div className="py-2">
//                           {item.children.map((child) => (
//                             <Link
//                               key={child.name}
//                               href={child.href}
//                               className="flex items-center px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200"
//                             >
//                               {child.name}
//                             </Link>
//                           ))}
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 ))}
//               </nav>
//             </div>

//             {/* Right side actions */}
//             <div className="flex items-center space-x-2 lg:space-x-4">
//               {/* Cart */}
//               <Link
//                 href="/cart"
//                 className="relative p-2 text-emerald-800 hover:text-emerald-700 transition-colors group"
//                 aria-label="View shopping cart"
//               >
//                 <div className="relative">
//                   <ShoppingCart className="w-6 h-6" />
//                   {displayCartCount > 0 && (
//                     <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center shadow-lg group-hover:shadow-emerald-500/25 transition-shadow">
//                       {displayCartCount > 99 ? '99+' : displayCartCount}
//                     </span>
//                   )}
//                 </div>
//                 <span className="absolute -bottom-1 left-1/2 w-8 h-0.5 bg-emerald-500 transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform"></span>
//               </Link>

//               {/* User Menu */}
//               {isAuthenticated ? (
//                 <div className="relative">
//                   <button
//                     onClick={() => setUserMenuOpen(!userMenuOpen)}
//                     className="flex items-center space-x-2 p-2 text-emerald-800 hover:text-emerald-700 transition-colors"
//                     aria-label="Open user menu"
//                   >
//                     <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center">
//                       <span className="text-white text-sm font-medium">
//                         {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
//                       </span>
//                     </div>
//                     <ChevronDown className="w-4 h-4 text-emerald-600" />
//                   </button>

//                   {userMenuOpen && (
//                     <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-md shadow-lg border border-emerald-100 z-50">
//                       <div className="py-2">
//                         <div className="px-4 py-2 border-b border-emerald-100">
//                           <p className="text-sm font-medium text-emerald-800">
//                             {user?.firstName} {user?.lastName}
//                           </p>
//                           <p className="text-xs text-emerald-600">{user?.email}</p>
//                           {user?.customerId && (
//                             <p className="text-xs font-mono text-emerald-500 mt-0.5">ID: {user.customerId}</p>
//                           )}
//                         </div>

//                         <Link
//                           href={isAdmin() ? "/dashboard" : "/account/dashboard"}
//                           className="flex items-center space-x-2 px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 transition-colors"
//                           onClick={() => setUserMenuOpen(false)}
//                         >
//                           <User className="w-4 h-4 text-emerald-600" />
//                           <span>Dashboard</span>
//                         </Link>

//                         <div className="border-t border-emerald-100 mt-2 pt-2">
//                           <button
//                             onClick={handleLogout}
//                             className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-emerald-800 hover:bg-emerald-50 transition-colors"
//                           >
//                             <LogOut className="w-4 h-4 text-emerald-600" />
//                             <span>Logout</span>
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               ) : (
//                 <div className="hidden lg:flex items-center space-x-3">
//                   <Button variant="ghost" className="text-emerald-800 hover:text-emerald-700 hover:bg-emerald-50 px-6" asChild>
//                     <Link href="/login">Login</Link>
//                   </Button>
//                   <Button variant="default" className="bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 hover:from-emerald-600 hover:via-emerald-500 hover:to-emerald-600 text-white shadow-lg hover:shadow-emerald-500/50 px-6 border border-emerald-400" asChild>
//                     <Link href="/register" className="flex items-center space-x-2">
//                       <User className="w-4 h-4" />
//                       <span className="font-semibold">Register Now</span>
//                     </Link>
//                   </Button>
//                 </div>
//               )}

//               {/* Mobile/Tablet hamburger menu button */}
//               <button
//                 onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//                 className="lg:hidden p-2 text-emerald-800 hover:text-emerald-600 transition-colors"
//                 aria-label="Toggle menu"
//               >
//                 {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Mobile menu */}
//       {mobileMenuOpen && (
//         <div className="lg:hidden bg-white/80 backdrop-blur-xl">
//           <div className="px-4 py-4 space-y-4">
//             {/* Mobile auth buttons - top of menu */}
//             {!isAuthenticated && (
//               <div className="flex space-x-3 pb-4 border-b border-emerald-100">
//                 <Button variant="ghost" className="flex-1 text-emerald-800 hover:text-emerald-700 hover:bg-emerald-50" asChild>
//                   <Link href="/login" onClick={() => setMobileMenuOpen(false)}>Login</Link>
//                 </Button>
//                 <Button variant="default" className="flex-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 hover:from-emerald-600 hover:via-emerald-500 hover:to-emerald-600 text-white shadow-lg hover:shadow-emerald-500/50 border border-emerald-400" asChild>
//                   <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center space-x-2">
//                     <User className="w-4 h-4" />
//                     <span className="font-semibold">Register Now</span>
//                   </Link>
//                 </Button>
//               </div>
//             )}

//             {/* Mobile live prices */}
//             <div className="md:hidden">
//               <LivePriceDisplay />
//             </div>

//             {/* Mobile navigation */}
//             <nav className="space-y-1">
//               {navigation.map((item) => (
//                 <div key={item.name} className="border-b border-emerald-50 last:border-0">
//                   {item.children ? (
//                     <>
//                       <button
//                         className="flex items-center justify-between w-full py-3 text-sm text-emerald-800 hover:text-emerald-700 transition-colors font-semibold"
//                         onClick={() => setMobileOpenItem(mobileOpenItem === item.name ? null : item.name)}
//                       >
//                         <span>{item.name}</span>
//                         <ChevronDown
//                           className={`w-4 h-4 text-emerald-600 transition-transform duration-200 ${
//                             mobileOpenItem === item.name ? 'rotate-180' : ''
//                           }`}
//                         />
//                       </button>
//                       {mobileOpenItem === item.name && (
//                         <div className="pb-2 space-y-0.5">
//                           {item.children.map((child) => (
//                             <Link
//                               key={child.name}
//                               href={child.href}
//                               className="flex items-center pl-4 py-1.5 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
//                               onClick={() => { setMobileMenuOpen(false); setMobileOpenItem(null); }}
//                             >
//                               <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-3 flex-shrink-0"></span>
//                               {child.name}
//                             </Link>
//                           ))}
//                         </div>
//                       )}
//                     </>
//                   ) : (
//                     <Link
//                       href={item.href}
//                       className="block py-3 text-sm text-emerald-800 hover:text-emerald-700 transition-colors font-semibold"
//                       onClick={() => setMobileMenuOpen(false)}
//                     >
//                       {item.name}
//                     </Link>
//                   )}
//                 </div>
//               ))}
//             </nav>

//           </div>
//         </div>
//       )}

//       {/* Click outside to close user menu */}
//       {userMenuOpen && (
//         <div
//           className="fixed inset-0 z-40"
//           onClick={() => setUserMenuOpen(false)}
//         />
//       )}
//     </header>
//   );
// }