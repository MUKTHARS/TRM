import { Request, Response } from 'express';
import { ApiResponse } from '@/utils/api-response';
import { logger } from '@/config/logger';

/**
 * Static fallback rates (GBP base). Update or replace with live API when available.
 */
const FALLBACK_RATES: Record<string, number> = {
  GBP: 1,
  USD: 1.27,
  EUR: 1.17,
};

export class ExchangeRatesController {
  /**
   * GET /api/v1/exchange-rates/current?base=GBP
   * Returns exchange rates with the given base currency.
   */
  static async getCurrent(req: Request, res: Response): Promise<void> {
    try {
      const base = (req.query.base as string)?.toUpperCase() || 'GBP';
      if (base !== 'GBP') {
        ApiResponse.success(res, {
          base,
          rates: FALLBACK_RATES,
          message: 'Only GBP base is supported; rates are relative to GBP.',
        }, 'Exchange rates retrieved');
        return;
      }
      ApiResponse.success(res, {
        base: 'GBP',
        rates: FALLBACK_RATES,
      }, 'Exchange rates retrieved');
    } catch (error) {
      logger.error('Exchange rates controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve exchange rates', 500, error);
    }
  }
}
