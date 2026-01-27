/**
 * Frontend Configuration
 * Centralized configuration for frontend application
 */

// API Configuration
export const API_BASE_URL = 
  process.env.NEXT_PUBLIC_API_URL || 
  `http://13.49.211.106${process.env.NEXT_PUBLIC_API_PORT || '3001'}/api/v1`;

export const API_URL = API_BASE_URL;

// Application URLs
export const APP_URL = 
  process.env.NEXT_PUBLIC_APP_URL || 
  'http://13.49.211.106:3000';

// Contact Information
export const CONTACT_INFO = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'admin@brmmetals.co.uk',
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '+44-000-0000',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@brmmetals.co.uk',
  noreplyEmail: process.env.NEXT_PUBLIC_NOREPLY_EMAIL || 'noreply@brmmetals.co.uk',
};

// Currency Configuration
export const CURRENCY_CONFIG = {
  default: process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'GBP',
  symbol: process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '£',
  code: process.env.NEXT_PUBLIC_CURRENCY_CODE || 'GBP',
  // Currency conversion rates - should be fetched from API in production
  rates: {
    GBP: 1.0,
    USD: parseFloat(process.env.NEXT_PUBLIC_GBP_TO_USD || '1.27'),
    EUR: parseFloat(process.env.NEXT_PUBLIC_GBP_TO_EUR || '1.17'),
    AUD: parseFloat(process.env.NEXT_PUBLIC_GBP_TO_AUD || '1.95'),
    CAD: parseFloat(process.env.NEXT_PUBLIC_GBP_TO_CAD || '1.71'),
  },
  supported: (process.env.NEXT_PUBLIC_SUPPORTED_CURRENCIES || 'GBP,USD,EUR').split(','),
};

// Business Logic Configuration
export const BUSINESS_CONFIG = {
  tax: {
    defaultRate: parseFloat(process.env.NEXT_PUBLIC_TAX_RATE || '0.08'),
  },
  shipping: {
    standardCost: parseFloat(process.env.NEXT_PUBLIC_SHIPPING_COST || '25'),
    freeThreshold: parseFloat(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || '1000'),
  },
  pricing: {
    markupRates: {
      standard: parseFloat(process.env.NEXT_PUBLIC_MARKUP_STANDARD || '0.05'),
      premium: parseFloat(process.env.NEXT_PUBLIC_MARKUP_PREMIUM || '0.08'),
    },
  },
};

// Feature Flags
export const FEATURES = {
  multiCurrency: process.env.NEXT_PUBLIC_FEATURE_MULTI_CURRENCY === 'true',
  liveUpdates: process.env.NEXT_PUBLIC_FEATURE_LIVE_UPDATES !== 'false', // Default true
  priceAlerts: process.env.NEXT_PUBLIC_FEATURE_PRICE_ALERTS !== 'false', // Default true
};

// Analytics Configuration
export const ANALYTICS = {
  enabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true',
  googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID,
};

export default {
  API_URL,
  APP_URL,
  CONTACT_INFO,
  CURRENCY_CONFIG,
  BUSINESS_CONFIG,
  FEATURES,
  ANALYTICS,
};
