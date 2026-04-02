import { Request, Response } from 'express';
import { PricingService } from '@/services/pricing.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import {
  PriceHistoryQuery,
  CreatePriceAlertRequest,
  PriceCalculatorRequest,
  ScrapCalculatorRequest,
} from '@/types/pricing';
import { MetalType, AssetType } from '@prisma/client';

export class PricingController {
  /**
   * Get current metal prices
   * Automatically fetches from external API if no data exists
   */
  static async getCurrentPrices(req: Request, res: Response): Promise<void> {
    try {
      const prices = await PricingService.getCurrentPrices();
      ApiResponse.success(res, { prices }, 'Current prices retrieved successfully');
    } catch (error) {
      logger.error('Get current prices controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve current prices', 500, error);
    }
  }

  /**
   * Get price for specific metal
   */
  static async getMetalPrice(req: Request, res: Response): Promise<void> {
    try {
      const { metalType } = req.params;
      const price = await PricingService.getLatestPrice(metalType as MetalType);

      if (!price) {
        ApiResponse.notFound(res, 'Price data not found for this metal');
        return;
      }

      ApiResponse.success(res, { price }, 'Metal price retrieved successfully');
    } catch (error) {
      logger.error('Get metal price controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve metal price', 500, error);
    }
  }

  /**
   * Get price history
   */
  static async getPriceHistory(req: Request, res: Response): Promise<void> {
    try {
      const query: PriceHistoryQuery = {
        metalType: req.params.metalType as MetalType,
        ...req.query,
        startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
        endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      };

      const history = await PricingService.getPriceHistory(query);
      ApiResponse.success(res, history, 'Price history retrieved successfully');
    } catch (error) {
      logger.error('Get price history controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve price history', 500, error);
    }
  }

  /**
   * Calculate metal price
   */
  static async calculateMetalPrice(req: Request, res: Response): Promise<void> {
    try {
      const calculatorRequest: PriceCalculatorRequest = req.body;
      const calculation = await PricingService.calculateMetalPrice(calculatorRequest);
      ApiResponse.success(res, calculation, 'Metal price calculated successfully');
    } catch (error) {
      logger.error('Calculate metal price controller error:', error);
      if (error instanceof Error && error.message.includes('No price data')) {
        ApiResponse.notFound(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to calculate metal price', 500, error);
    }
  }

  /**
   * Calculate scrap value
   */
  static async calculateScrapValue(req: Request, res: Response): Promise<void> {
    try {
      const calculatorRequest: ScrapCalculatorRequest = req.body;
      const calculation = await PricingService.calculateScrapValue(calculatorRequest);
      ApiResponse.success(res, calculation, 'Scrap value calculated successfully');
    } catch (error) {
      logger.error('Calculate scrap value controller error:', error);
      if (error instanceof Error && error.message.includes('No price data')) {
        ApiResponse.notFound(res, error.message);
        return;
      }
      ApiResponse.error(res, 'Failed to calculate scrap value', 500, error);
    }
  }

  /**
   * Create price alert
   */
  static async createPriceAlert(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const alertData: CreatePriceAlertRequest = req.body;
      const alert = await PricingService.createPriceAlert(req.user.userId, alertData);
      ApiResponse.created(res, { alert }, 'Price alert created successfully');
    } catch (error) {
      logger.error('Create price alert controller error:', error);
      ApiResponse.error(res, 'Failed to create price alert', 500, error);
    }
  }

  /**
   * Get user's price alerts
   */
  static async getUserPriceAlerts(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const alerts = await PricingService.getUserPriceAlerts(req.user.userId);
      ApiResponse.success(res, { alerts }, 'Price alerts retrieved successfully');
    } catch (error) {
      logger.error('Get user price alerts controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve price alerts', 500, error);
    }
  }

  /**
   * Fetch external prices (Admin only)
   */
  static async fetchExternalPrices(req: Request, res: Response): Promise<void> {
    try {
      const success = await PricingService.fetchExternalPrices();
      if (success) {
        ApiResponse.success(res, null, 'External prices fetched successfully');
      } else {
        ApiResponse.error(res, 'Failed to fetch external prices', 500);
      }
    } catch (error) {
      logger.error('Fetch external prices controller error:', error);
      ApiResponse.error(res, 'Failed to fetch external prices', 500, error);
    }
  }

  /**
   * GET /api/v1/pricing/sell-config
   * Public – used by the sell calculator
   */
  static async getSellConfig(req: Request, res: Response): Promise<void> {
    try {
      const config = await PricingService.getSellPricingConfig();
      ApiResponse.success(res, { config }, 'Sell pricing config retrieved');
    } catch (error) {
      logger.error('Get sell config error:', error);
      ApiResponse.error(res, 'Failed to retrieve sell pricing config', 500, error);
    }
  }

  /**
   * PUT /api/v1/pricing/sell-config
   * Admin only – save pricing config
   */
  static async updateSellConfig(req: Request, res: Response): Promise<void> {
    try {
      const { items } = req.body as {
        items: { assetType: AssetType; sellEnabled: boolean; marketValuePercent: number }[];
      };
      if (!Array.isArray(items) || items.length === 0) {
        ApiResponse.error(res, 'items array is required', 400);
        return;
      }
      const updatedBy = (req as any).user?.id;
      await PricingService.upsertSellPricingConfig(items, updatedBy);
      ApiResponse.success(res, {}, 'Sell pricing config saved');
    } catch (error) {
      logger.error('Update sell config error:', error);
      ApiResponse.error(res, 'Failed to save sell pricing config', 500, error);
    }
  }

  /**
   * GET /api/v1/pricing/buy-config
   */
  static async getBuyConfig(req: Request, res: Response): Promise<void> {
    try {
      const config = await PricingService.getBuyPricingConfig();
      ApiResponse.success(res, { config }, 'Buy pricing config retrieved');
    } catch (error) {
      logger.error('Get buy config error:', error);
      ApiResponse.error(res, 'Failed to retrieve buy pricing config', 500, error);
    }
  }

  /**
   * PUT /api/v1/pricing/buy-config
   * Admin only
   */
  static async updateBuyConfig(req: Request, res: Response): Promise<void> {
    try {
      const { items } = req.body as {
        items: { assetType: AssetType; buyEnabled: boolean; marketValuePercent: number }[];
      };
      if (!Array.isArray(items) || items.length === 0) {
        ApiResponse.error(res, 'items array is required', 400);
        return;
      }
      const updatedBy = (req as any).user?.id;
      await PricingService.upsertBuyPricingConfig(items, updatedBy);
      ApiResponse.success(res, {}, 'Buy pricing config saved');
    } catch (error) {
      logger.error('Update buy config error:', error);
      ApiResponse.error(res, 'Failed to save buy pricing config', 500, error);
    }
  }
}
