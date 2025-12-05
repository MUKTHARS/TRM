'use client';

import React from 'react';
import { Suspense, lazy } from 'react';
import { Header } from './header';
const Footer = lazy(() => import('./footer').then(module => ({ default: module.Footer })));

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white via-emerald-50/30 to-white">
      <Header />
      <main className="flex-1 bg-white/50 backdrop-blur-sm">{children}</main>
      <Suspense 
        fallback={
          <div className="bg-emerald-800 text-white text-center p-8">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 bg-gold-400 rounded-full animate-pulse"></div>
              <div className="w-4 h-4 bg-gold-400 rounded-full animate-pulse delay-150"></div>
              <div className="w-4 h-4 bg-gold-400 rounded-full animate-pulse delay-300"></div>
              <span className="ml-2 text-gold-300">Loading...</span>
            </div>
          </div>
        }
      >
        <Footer />
      </Suspense>
    </div>
  );
}