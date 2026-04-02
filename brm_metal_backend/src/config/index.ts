import dotenv from 'dotenv';
import path from 'path';
import { businessConfig } from './business.config';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'KYC_UPLOAD_DIR', // KYC documents: always use env path (dev and prod), never project root
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

// Determine CORS origin
const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : [`http://localhost:${process.env.PORT || '3001'}`, 'https://dev.titanforgemetals.co.uk'];

export const config = {
  // Server Configuration
  server: {
    port: parseInt(process.env.PORT || '3001', 10),
    env: process.env.NODE_ENV || 'development',
    apiVersion: process.env.API_VERSION || 'v1',
    host: process.env.SERVER_HOST || 'localhost',
    baseUrl: process.env.SERVER_URL || `http://localhost:${parseInt(process.env.PORT || '3001', 10)}`,
  },

  // Database Configuration
  database: {
    url: process.env.DATABASE_URL,
  },

  // Redis Configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    enabled: process.env.REDIS_ENABLED === 'true',
    url: process.env.REDIS_URL,
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // Encryption Configuration
  encryption: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),
  },

  // Email Configuration
  email: {
    smtp: {
      host: process.env.SMTP_HOST || 'smtp.zoho.in',
      port: parseInt(process.env.SMTP_PORT || '465', 10),
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    from: process.env.FROM_EMAIL || businessConfig.contact.noreplyEmail,
  },

  // Payment Gateway Configuration
  payment: {
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY,
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    },
    paypal: {
      clientId: process.env.PAYPAL_CLIENT_ID,
      clientSecret: process.env.PAYPAL_CLIENT_SECRET,
      mode: process.env.PAYPAL_MODE || 'sandbox',
    },
  },

  // AWS Configuration
  aws: {
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    s3BucketName: process.env.S3_BUCKET_NAME,
  },

  // Rate Limiting (delegated to businessConfig)
  rateLimit: {
    windowMs: businessConfig.rateLimit.windowMs,
    maxRequests: businessConfig.rateLimit.maxRequests,
  },

  // CORS Configuration
  cors: {
    origin: corsOrigin,
    credentials: true,
  },

  // External APIs Configuration
  externalApis: {
    metalsApi: {
      key: process.env.METALS_API_KEY,
      url: process.env.METALS_API_URL,
    },
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
      : [`http://localhost:${parseInt(process.env.PORT || '3001', 10)}`],
    credentials: true,
  },

  // Frontend URL Configuration
  frontend: {
    baseUrl: process.env.FRONTEND_URL || `https://dev.titanforgemetals.co.uk`,
    host: process.env.FRONTEND_HOST || 'localhost',
    port: parseInt(process.env.FRONTEND_PORT || '3000', 10),
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log',
  },

  // File Upload Configuration
  upload: {
    baseUrl: process.env.UPLOAD_BASE_URL || `http://localhost:${parseInt(process.env.PORT || '3001', 10)}`,
    maxFileSize: businessConfig.fileUpload.maxFileSizeBytes,
    allowedMimeTypes: businessConfig.fileUpload.allowedMimeTypes,
  },

  // File Upload Configuration (storage)
  uploadStorage: {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
    ],
    uploadDir: path.join(process.cwd(), 'uploads'),
  },

  // KYC document storage: always from env (no project-root fallback). Same path for upload and retrieve in dev and prod.
  kycUploadDir: process.env.KYC_UPLOAD_DIR as string,
  kycUrlPrefix: process.env.KYC_URL_PREFIX || '/uploads/kyc',

  // Security Configuration
  security: {
    cookieSecret: process.env.COOKIE_SECRET || 'brm-metal-secret-cookie-key',
  },
};

export default config;