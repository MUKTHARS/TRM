import { Router } from 'express';
import { PricingController } from '@/controllers/pricing.controller';
import { authenticate, requireAdmin } from '@/middleware/auth';
import { validateBody, validateParams, validateQuery } from '@/middleware/validation';
import {
  metalTypeParamSchema,
  priceHistoryQuerySchema,
  priceCalculatorSchema,
  scrapCalculatorSchema,
  createPriceAlertSchema,
} from '@/validators/pricing.validator';

const router = Router();

router.get('/current', PricingController.getCurrentPrices);

router.post('/calculate', validateBody(priceCalculatorSchema), PricingController.calculateMetalPrice);

router.post('/calculate-scrap', validateBody(scrapCalculatorSchema), PricingController.calculateScrapValue);

router.post('/alerts', authenticate, validateBody(createPriceAlertSchema), PricingController.createPriceAlert);

router.get('/alerts', authenticate, PricingController.getUserPriceAlerts);

// Sell config — must be before /:metalType
router.get('/sell-config', PricingController.getSellConfig);
router.put('/sell-config', authenticate, requireAdmin, PricingController.updateSellConfig);

// Buy config — must be before /:metalType
router.get('/buy-config', PricingController.getBuyConfig);
router.put('/buy-config', authenticate, requireAdmin, PricingController.updateBuyConfig);

// Param routes last to avoid swallowing named paths above
router.get('/:metalType/history',
  validateParams(metalTypeParamSchema),
  validateQuery(priceHistoryQuerySchema),
  PricingController.getPriceHistory,
);

router.get('/:metalType',
  validateParams(metalTypeParamSchema),
  PricingController.getMetalPrice,
);

export default router;
