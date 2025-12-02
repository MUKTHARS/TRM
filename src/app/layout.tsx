import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'BRM Metal Trading Platform',
    template: '%s | BRM Metal Trading Platform',
  },
  description: 'Professional metals trading platform with real-time pricing and secure transactions',
  keywords: ['metals', 'gold', 'silver', 'platinum', 'trading', 'investment', 'brm metal'],
  authors: [{ name: 'BRM Metal Trading Platform' }],
  creator: 'BRM Metal Trading Platform',
  publisher: 'BRM Metal Trading Platform',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'BRM Metal Trading Platform',
    title: 'BRM Metal Trading Platform',
    description: 'Professional metals trading platform with real-time pricing and secure transactions',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'BRM Metal Trading Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: process.env.NEXT_PUBLIC_TWITTER_HANDLE,
    creator: process.env.NEXT_PUBLIC_TWITTER_HANDLE,
    title: 'BRM Metal Trading Platform',
    description: 'Professional metals trading platform with real-time pricing and secure transactions',
    images: ['/images/twitter-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}