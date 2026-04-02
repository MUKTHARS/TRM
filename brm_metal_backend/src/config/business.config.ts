/**
 * Business Configuration
 * Centralized business logic settings that can be overridden via environment variables
 */

export interface TaxConfig {
  defaultRate: number;
  byRegion: Record<string, number>;
}

export interface ShippingConfig {
  standardCost: number;
  freeThreshold: number;
  methods: {
    name: string;
    cost: number;
    minDays: number;
    maxDays: number;
  }[];
}

export interface RefiningFeesConfig {
  standard: number;
  expedited: number;
  rush: number;
  processingTimes: {
    standard: string;
    expedited: string;
    rush: string;
  };
}

export interface OtpConfig {
  maxAttempts: number;
  expiryMinutes: number;
  passwordResetExpiryMinutes: number;
}

export interface PricingConfig {
  markupRates: {
    standard: number;
    premium: number;
  };
  priceHistoryDays: number;
  gramsPerOunce: number;
  batchProcessingLimit: number;
}

export interface ReservationConfig {
  expiryMinutes: number;
}

export interface SecurityConfig {
  apiKeyMinLength: number;
  cookieSecret: string;
  jwtTokenExpiryHours: number;
}

export interface ContactConfig {
  email: string;
  phone: string;
  supportEmail: string;
  noreplyEmail: string;
}

export interface CurrencyConfig {
  default: string;
  symbol: string;
  code: string;
  rates: Record<string, number>;
  supported: string[];
}

export interface FileUploadConfig {
  maxFileSizeBytes: number;
  allowedMimeTypes: string[];
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface BusinessConfig {
  tax: TaxConfig;
  shipping: ShippingConfig;
  refining: RefiningFeesConfig;
  otp: OtpConfig;
  pricing: PricingConfig;
  reservation: ReservationConfig;
  security: SecurityConfig;
  contact: ContactConfig;
  currency: CurrencyConfig;
  fileUpload: FileUploadConfig;
  rateLimit: RateLimitConfig;
}

// Parse environment variable to number
const parseNum = (val: string | undefined, defaultVal: number): number => {
  if (!val) return defaultVal;
  const num = parseFloat(val);
  return isNaN(num) ? defaultVal : num;
};

// Parse environment variable to JSON object
const parseJson = <T>(val: string | undefined, defaultVal: T): T => {
  if (!val) return defaultVal;
  try {
    return JSON.parse(val);
  } catch (e) {
    return defaultVal;
  }
};

export const businessConfig: BusinessConfig = {
  tax: {
    defaultRate: parseNum(process.env.TAX_DEFAULT_RATE, 0.08),
    byRegion: parseJson(
      process.env.TAX_BY_REGION,
      {
        'US': 0.08,
        'UK': 0.20,
        'CA': 0.13,
        'AU': 0.10,
        'EU': 0.19,
      }
    ),
  },

  shipping: {
    standardCost: parseNum(process.env.SHIPPING_STANDARD_COST, 19.69),
    freeThreshold: parseNum(process.env.SHIPPING_FREE_THRESHOLD, 787.40),
    methods: parseJson(
      process.env.SHIPPING_METHODS,
      [
        { name: 'Standard', cost: 19.69, minDays: 5, maxDays: 7 },
        { name: 'Express', cost: 39.37, minDays: 2, maxDays: 3 },
        { name: 'Overnight', cost: 78.74, minDays: 1, maxDays: 1 },
      ]
    ),
  },

  refining: {
    standard: parseNum(process.env.REFINING_STANDARD_FEE, 0.05),
    expedited: parseNum(process.env.REFINING_EXPEDITED_FEE, 0.08),
    rush: parseNum(process.env.REFINING_RUSH_FEE, 0.12),
    processingTimes: parseJson(
      process.env.REFINING_PROCESSING_TIMES,
      {
        standard: '3-5 business days',
        expedited: '2-3 business days',
        rush: '1-2 business days',
      }
    ),
  },

  otp: {
    maxAttempts: parseNum(process.env.OTP_MAX_ATTEMPTS, 5),
    expiryMinutes: parseNum(process.env.OTP_EXPIRY_MINUTES, 5),
    passwordResetExpiryMinutes: parseNum(process.env.OTP_RESET_EXPIRY_MINUTES, 10),
  },

  pricing: {
    markupRates: {
      standard: parseNum(process.env.PRICING_MARKUP_STANDARD, 0.05),
      premium: parseNum(process.env.PRICING_MARKUP_PREMIUM, 0.08),
    },
    priceHistoryDays: parseNum(process.env.PRICING_HISTORY_DAYS, 30),
    gramsPerOunce: parseNum(process.env.GRAMS_PER_OUNCE, 31.1035),
    batchProcessingLimit: parseNum(process.env.BATCH_PROCESSING_LIMIT, 1000),
  },

  reservation: {
    expiryMinutes: parseNum(process.env.RESERVATION_EXPIRY_MINUTES, 30),
  },

  security: {
    apiKeyMinLength: parseNum(process.env.API_KEY_MIN_LENGTH, 32),
    cookieSecret: process.env.COOKIE_SECRET || 'your-cookie-secret-key-change-in-production',
    jwtTokenExpiryHours: parseNum(process.env.JWT_TOKEN_EXPIRY_HOURS, 24),
  },

  contact: {
    email: process.env.CONTACT_EMAIL || 'admin@titanforgemetals.co.uk',
    phone: process.env.CONTACT_PHONE || '+44-000-0000',
    supportEmail: process.env.SUPPORT_EMAIL || 'support@titanforgemetals.co.uk',
    noreplyEmail: process.env.NOREPLY_EMAIL || 'noreply@titanforgemetals.co.uk',
  },

  currency: {
    default: process.env.DEFAULT_CURRENCY || 'GBP',
    symbol: process.env.CURRENCY_SYMBOL || '£',
    code: process.env.CURRENCY_CODE || 'GBP',
    supported: (process.env.SUPPORTED_CURRENCIES || 'GBP').split(','),
    rates: parseJson(
      process.env.CURRENCY_RATES,
      {
        GBP: 1.0,
      }
    ),
  },

  fileUpload: {
    maxFileSizeBytes: parseNum(process.env.MAX_FILE_SIZE_BYTES, 50 * 1024 * 1024),
    allowedMimeTypes: (process.env.ALLOWED_MIME_TYPES || 'image/jpeg,image/png,image/webp,image/gif').split(','),
  },

  rateLimit: {
    windowMs: parseNum(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    maxRequests: parseNum(process.env.RATE_LIMIT_MAX_REQUESTS, 10000),
  },
};

export default businessConfig;
