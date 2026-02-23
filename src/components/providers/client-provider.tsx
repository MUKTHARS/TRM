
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
    // Rehydrate stores from localStorage before showing app (avoids cart flash of empty state for guests)
    const run = async () => {
      const r1 = useCurrencyStore.persist.rehydrate();
      const r2 = useAuthStore.persist.rehydrate();
      const r3 = useCartStore.persist.rehydrate();
      await Promise.all([Promise.resolve(r1), Promise.resolve(r2), Promise.resolve(r3)]);
      setMounted(true);
    };
    run();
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
