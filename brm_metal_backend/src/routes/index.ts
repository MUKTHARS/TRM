import { Router } from 'express';
import { logAuditEvent } from '../config/logger';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import productRoutes from './product.routes';
import cartRoutes from './cart.routes';
import pricingRoutes from './pricing.routes';
import inventoryRoutes from './inventory.routes';
import orderRoutes from './order.routes';
import kycRoutes from './kyc.routes';
import dashboardRoutes from './dashboard.routes';
import sellOrderRoutes from './sell-order.routes';
import refiningRoutes from './refining.routes';
import settingsRoutes from './settings.routes';
import auditRoutes from './audit.routes';
import communicationRoutes from './communication.routes';
import addressRoutes from './address.routes';
import paymentRoutes from './payment.routes';
import uploadRoutes from './upload.routes';
import exchangeRatesRoutes from './exchange-rates.routes';
import botRoutes from './bot.routes';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || 'v1',
  });
});

// Serve Swagger UI at /docs
import { swaggerUi, swaggerSpec } from '../config/swagger';
router.use('/docs', swaggerUi.serve);
router.get('/docs', swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'BRM Metal API Documentation',
}));

// Serve OpenAPI spec JSON at /docs/json
router.get('/docs/json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Default API root endpoint with helpful information
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'BRM Metal Trading Platform API',
    version: process.env.API_VERSION || 'v1',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    documentation: {
      swagger: `${req.protocol}://${req.get('host')}/api/v1/docs`,
      openapi: `${req.protocol}://${req.get('host')}/api/v1/docs/json`,
    },
    endpoints: {
      health: '/api/v1/health',
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      products: '/api/v1/products',
      cart: '/api/v1/cart',
      orders: '/api/v1/orders',
      pricing: '/api/v1/pricing',
      inventory: '/api/v1/inventory',
      kyc: '/api/v1/kyc',
      dashboard: '/api/v1/dashboard',
      sellOrders: '/api/v1/sell-orders',
      refining: '/api/v1/refining',
      settings: '/api/v1/settings',
      audit: '/api/v1/audit',
      communications: '/api/v1/communications',
    },
  });
});

// API routes
// Audit logging middleware for all API routes
router.use(async (req, res, next) => {
  await logAuditEvent({
    userId: req.user?.userId || 'anonymous',
    action: 'API_ACCESS',
    resource: req.baseUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    details: { route: req.originalUrl, method: req.method },
  });
  next();
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/pricing', pricingRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/orders', orderRoutes);
router.use('/kyc', kycRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/sell-orders', sellOrderRoutes);
router.use('/refining', refiningRoutes);
router.use('/refining-orders', refiningRoutes); // Alias for consistency
router.use('/settings', settingsRoutes);
router.use('/audit', auditRoutes);
router.use('/communications', communicationRoutes);
router.use('/addresses', addressRoutes);
router.use('/payment', paymentRoutes);
router.use('/upload', uploadRoutes);
router.use('/exchange-rates', exchangeRatesRoutes);
router.use('/bot', botRoutes);

// 404 handler for API routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    code: 'ENDPOINT_NOT_FOUND',
    path: req.originalUrl,
  });
});

export default router;