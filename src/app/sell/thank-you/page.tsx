'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MainLayout from '@/components/layout/main-layout';
import { CheckCircle, ArrowRight, Package, Home, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SellThankYouPage() {
  const router = useRouter();

  useEffect(() => {
    // Clean up session storage on page load
    sessionStorage.removeItem('sellRequestData');
    sessionStorage.removeItem('sellRequestStep1');
    sessionStorage.removeItem('pendingSellRequest');
  }, []);

  return (
    <MainLayout>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-500 border border-gray-100">
          <div className="p-8 sm:p-10 text-center">
            {/* Success Icon */}
            <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              Thank You!
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-gray-600 mb-2">
              Your sell request has been submitted successfully
            </p>

            {/* Description */}
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              We've received your request to sell precious metals. Our team will process it and contact you shortly with next steps.
            </p>



            {/* Continue Button */}
            <Button
              onClick={() => router.push('/account/profile')}
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:-translate-y-0.5 transition-all duration-300 rounded-xl py-6"
            >
              <span className="flex items-center justify-center">
                Continue
                <ArrowRight className="ml-2 h-5 w-5" />
              </span>
            </Button>

            {/* Alternative Links */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="/sell"
                  className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-emerald-600 transition-colors"
                >
                  <Package className="w-4 h-4" />
                  Sell More Items
                </Link>
                <Link
                  href="/account/dashboard"
                  className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-emerald-600 transition-colors"
                >
                  <User className="w-4 h-4" />
                  Go to Dashboard
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-emerald-600 transition-colors"
                >
                  <Home className="w-4 h-4" />
                  Return Home
                </Link>
              </div>
            </div>

            {/* Contact Info */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Questions?{' '}
                <a 
                  href="mailto:support@titanforgemetals.com" 
                  className="text-emerald-600 hover:text-emerald-700 font-medium hover:underline"
                >
                  Contact Support
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}