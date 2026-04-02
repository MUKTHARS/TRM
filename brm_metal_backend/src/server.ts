import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';

// Import configurations
import { config } from '@/config';
import { logger, morganStream } from '@/config/logger';
import { connectDatabase, disconnectDatabase } from '@/config/database';
import { detailedLogger } from '@/middleware/detailedLogger';

// Import middleware
import {
  errorHandler,
  notFoundHandler,
  handleUnhandledRejection,
  handleUncaughtException,
} from '@/middleware/error';
import {
  generalRateLimit,
  securityHeaders,
  requestLogger,
} from '@/middleware/security';

// Import routes
import apiRoutes from '@/routes';


// Import jobs
import { priceUpdateJob } from '@/jobs/price-updater';

class Server {
  private app: express.Application;
  private server: any;

  constructor() {
    this.app = express();
    this.setupGlobalErrorHandlers();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
     * Setup global error handlers
     */
  private setupGlobalErrorHandlers(): void {
    handleUnhandledRejection();
    handleUncaughtException();
  }

  /**
     * Setup middleware
     */
  private setupMiddleware(): void {
    // Trust proxy (for deployment behind reverse proxy)
    this.app.set('trust proxy', 1);

    // Serve static files: KYC from env path (KYC_UPLOAD_DIR) for upload/retrieve; then general uploads from app dir
    // IMPORTANT: Mount the specific /uploads/kyc route BEFORE the general /uploads route so KYC files are served from env path
    logger.info(`📁 Static file serving configured:`);
    logger.info(`   ${config.kycUrlPrefix} → ${config.kycUploadDir}`);
    logger.info(`   /uploads → ${path.join(process.cwd(), 'uploads')}`);

    this.app.use(config.kycUrlPrefix, express.static(config.kycUploadDir, {
      dotfiles: 'deny',
      maxAge: '1d'
    }));
    this.app.use('/uploads', express.static(path.join(process.cwd(), 'uploads'), {
      dotfiles: 'deny',
      maxAge: '1d'
    }));

    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          frameAncestors: ["'self'", "http://localhost:3000", "https://dev.titanforgemetals.co.uk", "https://titanforgemetals.co.uk"],
        },
      },
      crossOriginResourcePolicy: { policy: "cross-origin" },
      crossOriginEmbedderPolicy: false,
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: config.cors.origin,
      credentials: config.cors.credentials,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
        'Origin',
        'X-Requested-With',
        'Content-Type',
        'Accept',
        'Authorization',
        'X-API-Key',
      ],
    }));


    // Compression middleware
    this.app.use(compression());

    // Raw body preservation for webhook signature verification
    // Must be BEFORE express.json() so the raw body is available
    this.app.use('/api/v1/payment/webhook', express.raw({ type: 'application/json' }), (req: any, _res: any, next: any) => {
      req.rawBody = req.body;
      next();
    });

    // Body parsing middleware
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));

    // Cookie parser
    this.app.use(cookieParser(config.security.cookieSecret));

    // Request logging
    if (config.server.env === 'development') {
      this.app.use(morgan('combined', { stream: morganStream }));
    } else {
      this.app.use(morgan('combined', {
        stream: morganStream,
        skip: (req, res) => res.statusCode < 400,
      }));
    }

    // Custom request logger
    this.app.use(requestLogger);
    this.app.use(detailedLogger);

    // Security headers
    this.app.use(securityHeaders);

    // Rate limiting
    this.app.use(generalRateLimit);
  }

  /**
     * Setup routes
     */
  private setupRoutes(): void {
    // Favicon handler - return 204 No Content without logging errors
    this.app.get('/favicon.ico', (req, res) => {
      res.status(204).send();
    });

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Precious Metals Trading Platform API',
        version: config.server.apiVersion,
        timestamp: new Date().toISOString(),
        environment: config.server.env,
      });
    });

    // API routes
    this.app.use(`/api/${config.server.apiVersion}`, apiRoutes);

    // Health check endpoint (outside versioning)
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Server is healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: config.server.apiVersion,
      });
    });
  }

  /**
     * Setup error handling
     */
  private setupErrorHandling(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);
  }

  /**
     * Start the server
     */
  public async start(): Promise<void> {
    try {
      // Connect to database
      await connectDatabase();
      logger.info('Database connection established');

      // Initialize scheduled jobs
      this.initializeJobs();

      // Check if price data exists, if not trigger immediate fetch
      await this.ensurePriceDataExists();

      // Start HTTP server
      this.server = this.app.listen(config.server.port, () => {
        logger.info(`Server running on port ${config.server.port} in ${config.server.env} mode`);
        logger.info(`API documentation available at http://localhost:${config.server.port}/api/${config.server.apiVersion}`);
      });

      // Handle server errors
      this.server.on('error', (error: any) => {
        if (error.syscall !== 'listen') {
          throw error;
        }

        const bind = typeof config.server.port === 'string'
          ? `Pipe ${config.server.port}`
          : `Port ${config.server.port}`;

        switch (error.code) {
          case 'EACCES':
            logger.error(`${bind} requires elevated privileges`);
            process.exit(1);
            break;
          case 'EADDRINUSE':
            logger.error(`${bind} is already in use`);
            process.exit(1);
            break;
          default:
            throw error;
        }
      });

      // Graceful shutdown handlers
      this.setupGracefulShutdown();

    } catch (error) {
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  /**
     * Check if price data exists, if not trigger immediate fetch
     */
  private async ensurePriceDataExists(): Promise<void> {
    try {
      // Use standard import if possible, or keep dynamic if needed for some reason
      // But usually static import is better if circular deps are not an issue.
      // Using the singleton from config/database
      const { prisma, useMockDatabase } = await import('@/config/database');

      // Skip check if using mock database
      if (useMockDatabase) {
        logger.info('Using mock database, skipping price data check');
        return;
      }

      logger.info('Checking for existing price data...');
      const priceCount = await prisma.priceData.count();

      if (priceCount === 0) {
        logger.warn('No price data found in database. Triggering initial fetch from Metals-API...');
        const { PricingService } = await import('@/services/pricing.service');

        // First, backfill 30 days of historical data (4 API calls)
        logger.info('Starting historical data backfill...');
        const backfillSuccess = await PricingService.backfillHistoricalData();
        if (backfillSuccess) {
          logger.info('Historical data backfill completed');
        } else {
          logger.warn('Historical data backfill failed or no data available');
        }

        // Then fetch current prices
        const success = await PricingService.fetchExternalPrices();
        if (success) {
          logger.info('Initial price data fetched successfully');
        } else {
          logger.error('Failed to fetch initial price data on startup');
        }
      } else {
        logger.info(`Found ${priceCount} price records in database`);

        // Even if we have some data, check if we should backfill historical
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const oldData = await prisma.priceData.findFirst({
          where: {
            timestamp: {
              lte: sevenDaysAgo,
            },
          },
        });

        if (!oldData) {
          logger.info('No historical data older than 7 days found. Starting backfill...');
          const { PricingService } = await import('@/services/pricing.service');
          const backfillSuccess = await PricingService.backfillHistoricalData();
          if (backfillSuccess) {
            logger.info('Historical data backfill completed');
          }
        }
      }
    } catch (error) {
      // Enhanced error logging
      logger.error('Error in ensurePriceDataExists:', error);
      // Don't fail startup if this check fails of known recoverable errors
    }
  }

  /**
   * Initialize scheduled jobs
   */
  private initializeJobs(): void {
    try {
      priceUpdateJob.start();
    } catch (error) {
      logger.error('Failed to initialize jobs:', error);
    }
  }

  /**
     * Setup graceful shutdown
     */
  private setupGracefulShutdown(): void {
    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);

      // Stop accepting new connections
      if (this.server) {
        this.server.close(async () => {
          logger.info('HTTP server closed');

          try {
            // Close database connection
            await disconnectDatabase();
            logger.info('Database connection closed');

            logger.info('Graceful shutdown completed');
            process.exit(0);
          } catch (error) {
            logger.error('Error during graceful shutdown:', error);
            process.exit(1);
          }
        });

        // Force close after 30 seconds
        setTimeout(() => {
          logger.error('Could not close connections in time, forcefully shutting down');
          process.exit(1);
        }, 30000);
      }
    };

    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  }

  /**
     * Get Express app instance
     */
  public getApp(): express.Application {
    return this.app;
  }
}

// Create and start server
const server = new Server();

// Start server if this file is run directly
if (require.main === module) {
  server.start().catch((error) => {
    logger.error('Failed to start server:', error);
    process.exit(1);
  });
}

export default server;