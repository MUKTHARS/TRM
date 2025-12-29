'use client';

import React from 'react';
import { Toaster } from 'react-hot-toast';
import { ClientProvider } from '@/components/providers/client-provider';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ClientProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#1a472a', // Emerald Green text
            border: '1px solid #d4eee1', // Light Emerald border
            borderRadius: '0.75rem',
            padding: '16px 20px',
          },
          success: {
            duration: 3000,
            style: {
              background: '#f0f9f5',
              color: '#065f46',
              borderLeft: '4px solid #059669',
            },
            iconTheme: {
              primary: '#059669',
              secondary: '#ffffff',
            },
          },
          error: {
            duration: 5000,
            style: {
              background: '#fef2f2',
              color: '#dc2626',
              borderLeft: '4px solid #dc2626',
            },
            iconTheme: {
              primary: '#dc2626',
              secondary: '#ffffff',
            },
          },
          loading: {
            style: {
              background: '#fffbeb',
              color: '#92400e',
              borderLeft: '4px solid #d97706',
            },
            iconTheme: {
              primary: '#d97706',
              secondary: '#ffffff',
            },
          },
        }}
        containerStyle={{
          top: 20,
          right: 20,
        }}
      />
    </ClientProvider>
  );
}