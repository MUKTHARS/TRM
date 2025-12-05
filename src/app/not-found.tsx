'use client';

import Link from 'next/link';
import { Home, ArrowLeft, Search, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function NotFound() {
  return (
    <MainLayout>
      <div className="min-h-[60vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-lg mx-auto">
          {/* Decorative elements */}
          <div className="relative mb-8">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-64 h-64 bg-gradient-to-r from-emerald-500/5 to-amber-500/5 rounded-full blur-3xl"></div>
            </div>
            
            {/* 404 Number with gradient */}
            <h1 className="text-9xl font-bold relative">
              <span className="text-transparent bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text">4</span>
              <span className="text-transparent bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text mx-2">0</span>
              <span className="text-transparent bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text">4</span>
            </h1>
            
            {/* Decorative shield icon */}
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-full flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-emerald-900 mb-4">
            Page Not Found
          </h2>
          
          <div className="flex items-center justify-center mb-6">
            <Search className="w-6 h-6 text-emerald-600 mr-2" />
            <p className="text-lg text-emerald-800 max-w-md">
              We couldn't find the page you're looking for. 
              It might have been moved or doesn't exist.
            </p>
          </div>
          
          <div className="space-y-4 mb-8">
            <p className="text-sm text-emerald-700">
              Here are some helpful links instead:
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link 
                href="/" 
                className="px-3 py-1.5 text-sm bg-emerald-100 text-emerald-800 rounded-full hover:bg-emerald-200 transition-colors"
              >
                Home
              </Link>
              <Link 
                href="/pricing" 
                className="px-3 py-1.5 text-sm bg-emerald-100 text-emerald-800 rounded-full hover:bg-emerald-200 transition-colors"
              >
                Live Prices
              </Link>
              <Link 
                href="/products" 
                className="px-3 py-1.5 text-sm bg-emerald-100 text-emerald-800 rounded-full hover:bg-emerald-200 transition-colors"
              >
                Products
              </Link>
              <Link 
                href="/sell" 
                className="px-3 py-1.5 text-sm bg-emerald-100 text-emerald-800 rounded-full hover:bg-emerald-200 transition-colors"
              >
                Sell Metals
              </Link>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              style={{ 
                backgroundColor: '#d4af37', // Gold
                color: '#1a472a' // Emerald Green text
              }}
              size="lg" 
              className="hover:bg-amber-500 shadow-lg group"
              asChild
            >
              <Link href="/">
                <Home className="w-5 h-5 mr-2 transition-transform group-hover:scale-110" />
                Go to Homepage
              </Link>
            </Button>
            
            <Button 
              variant="outline"
              style={{ 
                borderColor: '#d4af37',
                color: '#1a472a'
              }}
              size="lg" 
              className="hover:bg-emerald-50"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Button>
          </div>
          
          {/* Additional decorative element */}
          <div className="mt-12 pt-6 border-t border-emerald-100">
            <p className="text-xs text-emerald-600">
              If you believe this is an error, please{' '}
              <Link 
                href="/contact" 
                className="text-amber-600 hover:text-amber-700 font-medium"
              >
                contact our support team
              </Link>
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}