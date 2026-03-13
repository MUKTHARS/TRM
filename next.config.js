/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,

  // Ensure proper asset serving
  generateEtags: true,
  compress: true,

  // Image optimization (product uploads may come from API host, e.g. localhost:3001)
  images: {
    domains: [
      'localhost',
      'example.com',
      'images.unsplash.com',
      'via.placeholder.com',
    ],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: process.env.NEXT_PUBLIC_API_HOST || 'localhost',
        port: process.env.NEXT_PUBLIC_API_PORT || '3001',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: process.env.NEXT_PUBLIC_API_HOST || 'localhost',
        pathname: '/uploads/**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
  },

  // Environment variables
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  },

  // Redirects
  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/admin/dashboard',
        permanent: true,
      },
      {
        source: '/account',
        destination: '/account/profile',
        permanent: true,
      },
      // {
      //   source: '/services',
      //   destination: '/services/storage',
      //   permanent: false,
      // },
    ];
  },

  // Serve favicon for legacy requests (browser often requests /favicon.ico and PNG sizes)
  async rewrites() {
    const apiHost = process.env.NEXT_PUBLIC_API_HOST || 'localhost';
    const apiPort = process.env.NEXT_PUBLIC_API_PORT || '3001';
    const apiProtocol = process.env.NEXT_PUBLIC_API_PROTOCOL || 'http';
    const apiVersion = process.env.NEXT_PUBLIC_API_VERSION || 'v1';
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || `${apiProtocol}://${apiHost}:${apiPort}/api/${apiVersion}`;
    return {
      beforeFiles: [
        { source: '/favicon.ico', destination: '/favicon.svg' },
        { source: '/favicon-32x32.png', destination: '/favicon.svg' },
        { source: '/favicon-16x16.png', destination: '/favicon.svg' },
        {
          source: '/api/v1/:path*',
          destination: `${apiUrl}/:path*`,
        },
      ],
    };
  },

  // Headers for security and caching
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/images/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/(.*\\.(?:jpg|jpeg|png|gif|webp|svg|ico|woff|woff2|ttf|otf))',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },

  // Webpack configuration
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Bundle analyzer
    if (process.env.ANALYZE === 'true') {
      const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
      config.plugins.push(
        new BundleAnalyzerPlugin({
          analyzerMode: 'server',
          analyzerPort: isServer ? 8888 : 8889,
          openAnalyzer: true,
        })
      );
    }

    return config;
  },


  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
};

module.exports = nextConfig;