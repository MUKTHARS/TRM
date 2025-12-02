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
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Suspense fallback={<div className="text-center p-4">Loading footer...</div>}>
        <Footer />
      </Suspense>
    </div>
  );
}