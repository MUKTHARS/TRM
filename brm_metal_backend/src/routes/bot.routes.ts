import { Router } from 'express';
import { botAuth } from '@/middleware/bot-auth';
import { BotController } from '@/controllers/bot.controller';
import { PricingController } from '@/controllers/pricing.controller';
import { ProductController } from '@/controllers/product.controller';

const router = Router();

// All bot routes require static API key in x-api-key header
router.use(botAuth);

/**
 * GET /api/v1/bot/orders/search?q=<email|customerId|orderNumber>&page=1&limit=10
 * Unified search across buy + sell orders
 */
router.get('/orders/search', BotController.searchOrders);

/**
 * GET /api/v1/bot/orders?email=x&orderNumber=BRM-xxx&page=1&limit=5
 * Look up buy orders by customer email or order number
 */
router.get('/orders', BotController.lookupOrders);

/**
 * GET /api/v1/bot/orders/:id?customerEmail=x OR ?customerId=BRM-00001
 * Get a single buy order by internal ID (ownership verified)
 */
router.get('/orders/:id', BotController.getOrderById);

/**
 * DELETE /api/v1/bot/orders/:id?customerEmail=x OR ?customerId=BRM-00001
 * Cancel a buy order — PENDING, CONFIRMED, PROCESSING only
 */
router.delete('/orders/:id', BotController.cancelOrder);

/**
 * GET /api/v1/bot/sell-orders?email=x&orderNumber=SLL-xxx&page=1&limit=5
 * Look up sell orders by customer email or order number
 */
router.get('/sell-orders', BotController.lookupSellOrders);

/**
 * GET /api/v1/bot/sell-orders/:id?customerEmail=x OR ?customerId=BRM-00001
 * Get a single sell order by internal ID (ownership verified)
 */
router.get('/sell-orders/:id', BotController.getSellOrderById);

/**
 * DELETE /api/v1/bot/sell-orders/:id?customerEmail=x OR ?customerId=BRM-00001
 * Cancel a sell order — PENDING, QUOTE_ACCEPTED, SHIPPED only
 */
router.delete('/sell-orders/:id', BotController.cancelSellOrder);

/**
 * GET /api/v1/bot/customer?email=x OR ?customerId=BRM-00001
 * Look up a customer profile
 */
router.get('/customer', BotController.lookupCustomer);

/**
 * GET /api/v1/bot/pricing/current
 * Live gold, silver, platinum spot prices
 */
router.get('/pricing/current', PricingController.getCurrentPrices);

/**
 * GET /api/v1/bot/products?limit=20&page=1&metalType=GOLD&category=gold-bars
 * Public product catalogue with displayPrice applied
 */
router.get('/products', ProductController.getProductsList);

export default router;
