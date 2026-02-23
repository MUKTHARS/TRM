'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href: string;
}

const routeLabels: Record<string, string> = {
  '': 'Home',
  'about': 'About Us',
  'account': 'Account',
  'calculator': 'Metal Calculator',
  'cart': 'Shopping Cart',
  'checkout': 'Checkout',
  'contact': 'Contact Us',
  'dashboard': 'Dashboard',
  'education': 'Education',
  'forgot-password': 'Forgot Password',
  'inventory': 'Inventory',
  'legal': 'Legal',
  'login': 'Login',
  'partnerships': 'Partnerships',
  'press': 'Press',
  'pricing': 'Pricing',
  'products': 'Products',
  'register': 'Register',
  'sell': 'Sell',
  'services': 'Services',
  'unauthorized': 'Unauthorized',
  // Sub-routes
  'process': 'Process',
  'request': 'Request Quote',
  'refining': 'Refining',
  'storage': 'Secure Storage',
  'consultation': 'Investment Consultation',
  'alerts': 'Price Alerts',
  'analysis': 'Market Analysis',
  'investment-guide': 'Investment Guide',
  'news': 'Market News',
  'blog': 'Blog',
  'charts': 'Price Charts',
  'privacy': 'Privacy Policy',
  'terms': 'Terms of Service',
  'cookies': 'Cookie Policy',
  'refunds': 'Refund Policy',
  'shipping': 'Shipping Policy',
  'estimate': 'Estimator',
  'gold': 'Gold',
  'silver': 'Silver',
  'platinum': 'Platinum',
  'palladium': 'Palladium',
  'settings': 'Settings',
  'orders': 'Orders',
  'profile': 'Profile',
};

export function Breadcrumbs() {
  const pathname = usePathname();

  if (!pathname || pathname === '/') {
    return null;
  }

  const segments = pathname
    .split('/')
    .filter(Boolean)
    .slice(0, 3); // Limit to first 3 segments for clarity

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', href: '/' },
  ];

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  let currentPath = '';
  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    let label: string;
    if (routeLabels[segment]) {
      label = routeLabels[segment];
    } else if (segment && uuidRegex.test(segment) && segments[index - 1] === 'products') {
      label = 'Product details';
    } else {
      label = segment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
    breadcrumbs.push({
      label,
      href: currentPath,
    });
  });

  return (
    <nav aria-label="Breadcrumb" className="bg-white/50 border-b border-emerald-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <ol className="flex items-center space-x-2 text-sm">
          {breadcrumbs.map((item, index) => (
            <li key={item.href} className="flex items-center">
              {index > 0 && (
                <ChevronRight className="w-4 h-4 text-emerald-400 mx-2 flex-shrink-0" />
              )}
              {index === breadcrumbs.length - 1 ? (
                <span className="text-emerald-800 font-medium">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-emerald-600 hover:text-emerald-800 transition-colors underline hover:no-underline"
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
