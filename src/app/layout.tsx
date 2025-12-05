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
  // Add theme color for PWA and browser theming
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1a472a' }, // Emerald Green for light mode
    { media: '(prefers-color-scheme: dark)', color: '#065f46' }, // Darker Emerald for dark mode
  ],
  // Add viewport for responsive design
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  // Add color scheme for automatic dark mode detection
  colorScheme: 'light dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <head>
        {/* Add theme color meta tags for PWA */}
        <meta name="theme-color" content="#1a472a" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#065f46" media="(prefers-color-scheme: dark)" />
        
        {/* Add color-scheme for automatic dark mode */}
        <meta name="color-scheme" content="light dark" />
        
        {/* Add favicon with theme colors */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        
        {/* Add preconnect for fonts and APIs */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Add meta tags for PWA */}
        <meta name="application-name" content="BRM Metal Trading Platform" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="BRM Metal" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#1a472a" />
      </head>
      <body className={`${inter.className} antialiased bg-white text-emerald-900`}>
        <Providers>
          {children}
        </Providers>
        
        {/* Add smooth scrolling script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Add smooth scrolling for anchor links
              document.addEventListener('DOMContentLoaded', function() {
                const anchorLinks = document.querySelectorAll('a[href^="#"]');
                anchorLinks.forEach(link => {
                  link.addEventListener('click', function(e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    if (targetId === '#') return;
                    
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                      window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                      });
                    }
                  });
                });
              });
              
              // Add theme detection
              function getThemePreference() {
                if (typeof window !== 'undefined') {
                  if (localStorage.getItem('theme')) {
                    return localStorage.getItem('theme');
                  }
                  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                }
                return 'light';
              }
            `,
          }}
        />
      </body>
    </html>
  );
}