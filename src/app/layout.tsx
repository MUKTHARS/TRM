import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Providers } from './providers';
import { APP_URL } from '@/lib/config';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'Titan Forge Metals | Buy & Sell Gold, Silver & Precious Metals in London',
    template: '%s | Titan Forge Metals',
  },
  description: "Titan Forge Metals offers competitive prices for gold, silver, and platinum. Buy bullion coins & bars or sell your precious metals with instant valuations. Based in London's Hatton Garden.",
  keywords: ['gold buyer london', 'sell gold london', 'buy gold bars', 'gold price today', 'precious metals london', 'hatton garden gold', 'metals', 'gold', 'silver', 'platinum', 'trading', 'investment', 'brm metal'],
  authors: [{ name: 'Titan Forge Metals' }],
  creator: 'Titan Forge Metals',
  publisher: 'Titan Forge Metals',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ||
    `${process.env.NEXT_PUBLIC_APP_PROTOCOL || 'http'}://${process.env.NEXT_PUBLIC_APP_HOST || 'localhost'}:${process.env.NEXT_PUBLIC_APP_PORT || '3000'}`
  ),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'Titan Forge Metals',
    title: 'Titan Forge Metals',
    description: 'Professional metals trading platform with real-time pricing and secure transactions',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Titan Forge Metals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: process.env.NEXT_PUBLIC_TWITTER_HANDLE,
    creator: process.env.NEXT_PUBLIC_TWITTER_HANDLE,
    title: 'Titan Forge Metals',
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

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1a472a' }, // Emerald Green for light mode
    { media: '(prefers-color-scheme: dark)', color: '#065f46' }, // Darker Emerald for dark mode
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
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

        {/* Add favicon with theme colors (ico/png paths rewritten to favicon.svg) */}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" sizes="180x180" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon.svg" />
        <link rel="manifest" href="/site.webmanifest" />

        {/* Fonts are loaded via next/font/google — no external font link tags needed */}

        {/* Add meta tags for PWA */}
        <meta name="application-name" content="Titan Forge Metals" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="BRM Metal" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#1a472a" />

        {/* Google Analytics */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-S4E93LKV2N" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-S4E93LKV2N');`,
          }}
        />

        {/* Microsoft Clarity */}
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","vphzvdn8x4");`,
          }}
        />
      </head>
      <body className={`${inter.className} antialiased bg-white text-emerald-900`}>
        <Providers>
          {children}
        </Providers>


        {/* Chat Widget */}
        <Script
          id="saple-bot"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `(function(){var _q=[];var _iframe=null;window.sapleBot=function(cmd,data){if(_iframe&&_iframe.contentWindow){_iframe.contentWindow.postMessage(Object.assign({type:"saple:"+cmd},data),"*");}else{_q.push([cmd,data]);}};function initSapleBot(){var w=window.innerWidth;_iframe=document.createElement("iframe");_iframe.src="https://bot.saple.ai/1991dfcd-c8bc-44be-b613-d7886f96c23e/087ef9b1-fc9d-43d9-9016-f6124ef59252";_iframe.style.position="fixed";_iframe.style.bottom="0px";_iframe.style.right="0px";_iframe.style.width="100px";_iframe.style.height="100px";_iframe.style.zIndex="999";_iframe.style.border="none";_iframe.style.background="transparent";_iframe.setAttribute("allowtransparency","true");_iframe.allow="microphone";document.body.appendChild(_iframe);window.addEventListener("message",function(e){if(e.data.type==="saple:ready"){_q.forEach(function(item){_iframe.contentWindow.postMessage(Object.assign({type:"saple:"+item[0]},item[1]),"*");});_q=[];}if(e.data.width&&e.data.height){_iframe.style.width=w>=600?e.data.width:Math.min(w,400)+"px";_iframe.style.height=Math.min(parseInt(e.data.height),window.innerHeight-10)+"px";}});}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",initSapleBot);}else{initSapleBot();}})();`,
          }}
        />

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

        {/* Organization + LocalBusiness JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["Organization", "LocalBusiness", "JewelryStore"],
              "@id": "https://titanforgemetals.co.uk/#organization",
              "name": "Titan Forge Metals",
              "url": "https://titanforgemetals.co.uk",
              "logo": "https://titanforgemetals.co.uk/favicon.svg",
              "description": "London's trusted precious metals dealer. Buy and sell gold, silver, platinum and palladium at competitive prices.",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Hatton Garden",
                "addressLocality": "London",
                "addressRegion": "England",
                "postalCode": "EC1N 8AA",
                "addressCountry": "GB"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": 51.5194,
                "longitude": -0.1087
              },
              "telephone": "+44-20-0000-0000",
              "email": "admin@titanforgemetals.co.uk",
              "openingHoursSpecification": [
                {
                  "@type": "OpeningHoursSpecification",
                  "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  "opens": "09:00",
                  "closes": "17:30"
                }
              ],
              "sameAs": [
                "https://titanforgemetals.co.uk"
              ],
              "priceRange": "££"
            }),
          }}
        />
      </body>
    </html>
  );
}
