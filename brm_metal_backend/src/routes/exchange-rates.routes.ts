import { Router } from 'express';
import { ExchangeRatesController } from '@/controllers/exchange-rates.controller';

const router = Router();

/**
 * @route   GET /api/v1/exchange-rates/current
 * @query   base - Base currency (e.g. GBP). Only GBP is supported.
 * @desc    Get current exchange rates for display/currency conversion
 * @access  Public
 */
router.get('/current', ExchangeRatesController.getCurrent);

export default router;
