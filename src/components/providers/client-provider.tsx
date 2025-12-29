
import React, { useEffect, useState } from 'react';
import { useCurrencyStore } from '@/store/currency';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { AuthProvider } from './auth-provider';


interface ClientProviderProps {
  children: React.ReactNode;
}

export function ClientProvider({ children }: ClientProviderProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Rehydrate stores from localStorage
    useCurrencyStore.persist.rehydrate();
    useAuthStore.persist.rehydrate();
    useCartStore.persist.rehydrate();
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-white" />;
  }

  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
