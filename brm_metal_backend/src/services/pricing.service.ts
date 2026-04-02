import { prisma } from '@/config/database';
// import { redisClient } from '@/config/redis';
import { logger } from '@/config/logger';
import { config } from '@/config';
import { businessConfig } from '@/config/business.config';
import axios from 'axios';
import {
  MetalPriceResponse,
  PriceHistoryQuery,
  PriceHistoryResponse,
  PriceAlert,
  CreatePriceAlertRequest,
  ExternalPriceData,
  PriceCalculatorRequest,
  PriceCalculatorResponse,
  ScrapCalculatorRequest,
  ScrapCalculatorResponse,
} from '@/types/pricing';
import { MetalType, AssetType } from '@prisma/client';

export class PricingService {
  /**
   * Get current metal prices
   */
  static async getCurrentPrices(): Promise<MetalPriceResponse[]> {
    try {
      // Redis cache disabled
      // const cacheKey = 'current_prices';
      // try {
      //   const cachedPrices = await redisClient.getObject<MetalPriceResponse[]>(cacheKey);
      //   if (cachedPrices) {
      //     return cachedPrices;
      //   }
      // } catch (e) { logger.warn('Redis unavailable, skipping cache.'); }

      // Get latest prices from database - use allSettled to handle individual failures
      const priceResults = await Promise.allSettled([
        this.getLatestPrice(MetalType.GOLD),
        this.getLatestPrice(MetalType.SILVER),
        this.getLatestPrice(MetalType.PLATINUM),
        this.getLatestPrice(MetalType.PALLADIUM),
      ]);

      // Extract successful results and log failures
      const validPrices: MetalPriceResponse[] = [];
      priceResults.forEach((result, index) => {
        const metalTypes = [MetalType.GOLD, MetalType.SILVER, MetalType.PLATINUM, MetalType.PALLADIUM];
        if (result.status === 'fulfilled' && result.value !== null) {
          validPrices.push(result.value);
        } else if (result.status === 'rejected') {
          logger.warn(`Failed to get price for ${metalTypes[index]}:`, result.reason);
        } else if (result.status === 'fulfilled' && result.value === null) {
          logger.warn(`No price data available for ${metalTypes[index]}`);
        }
      });

      // If no prices are available at all, log warning but don't throw
      // This allows the API to continue functioning even if price data is missing
      if (validPrices.length === 0) {
        logger.warn('No price data available in database. Please run the price fetch job or seed the database.');
        // Return empty array instead of throwing to allow graceful degradation
        return [];
      }

      // Redis cache disabled
      // await redisClient.setObject(cacheKey, validPrices, 300);

      return validPrices;
    } catch (error) {
      logger.error('Error getting current prices:', error);
      throw error;
    }
  }

  /**
   * Get latest price for specific metal
   */
  static async getLatestPrice(metalType: MetalType): Promise<MetalPriceResponse | null> {
    try {
      // Redis cache disabled
      // const cacheKey = `price:${metalType}`;
      // try {
      //   const cachedPrice = await redisClient.getObject<MetalPriceResponse>(cacheKey);
      //   if (cachedPrice) {
      //     return cachedPrice;
      //   }
      // } catch (e) { logger.warn('Redis unavailable, skipping cache.'); }

      // Get from database
      const latestPrice = await prisma.priceData.findFirst({
        where: {
          metalType,
          deletedAt: null,
        },
        orderBy: { timestamp: 'desc' },
      });

      if (!latestPrice) {
        return null;
      }

      // Get 24h price change
      const price24hAgo = await prisma.priceData.findFirst({
        where: {
          metalType,
          NOT: [{ deletedAt: { not: null } }],
          timestamp: {
            lte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
        orderBy: { timestamp: 'desc' },
      });

      let priceChange24h = 0;
      let priceChangePercent24h = 0;

      if (price24hAgo) {
        priceChange24h = Number(latestPrice.price) - Number(price24hAgo.price);
        priceChangePercent24h = (priceChange24h / Number(price24hAgo.price)) * 100;
      }

      // Get 24h high and low
      const [high24h, low24h] = await Promise.all([
        prisma.priceData.aggregate({
          where: {
            metalType,
            NOT: [{ deletedAt: { not: null } }],
            timestamp: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
          },
          _max: { price: true },
        }),
        prisma.priceData.aggregate({
          where: {
            metalType,
            NOT: [{ deletedAt: { not: null } }],
            timestamp: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
          },
          _min: { price: true },
        }),
      ]);

      const priceResponse: MetalPriceResponse = {
        metalType,
        currentPrice: Number(latestPrice.price),
        currency: latestPrice.currency,
        unit: latestPrice.unit,
        lastUpdated: latestPrice.timestamp,
        source: latestPrice.source,
        priceChange24h,
        priceChangePercent24h,
        high24h: Number(high24h._max.price) || Number(latestPrice.price),
        low24h: Number(low24h._min.price) || Number(latestPrice.price),
      };

      // Redis cache disabled
      // await redisClient.setObject(cacheKey, priceResponse, 120);

      return priceResponse;
    } catch (error) {
      logger.error(`Error getting latest price for ${metalType}:`, error);
      throw error;
    }
  }

  /**
   * Get price history
   * Combines data from both price_data (current) and price_data_history (archived) tables
   */
  static async getPriceHistory(query: PriceHistoryQuery): Promise<PriceHistoryResponse> {
    try {
      const {
        metalType,
        startDate = new Date(Date.now() - businessConfig.pricing.priceHistoryDays * 24 * 60 * 60 * 1000),
        endDate = new Date(),
        interval = 'day',
        limit = 100,
      } = query;

      // Get data from current price_data table
      const currentWhere: any = {
        metalType,
        deletedAt: null,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      };

      // Get data from history table
      const historyWhere: any = {
        metalType,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      };

      let priceData: any[] = [];

      if (interval === 'hour') {
        // Get hourly data (last 24-48 hours) - mostly from current table
        const currentData = await prisma.priceData.findMany({
          where: currentWhere,
          orderBy: { timestamp: 'desc' },
          take: limit,
        });

        // If we need older data, get from history
        if (currentData.length < limit) {
          const historyData = await prisma.priceDataHistory.findMany({
            where: historyWhere,
            orderBy: { timestamp: 'desc' },
            take: limit - currentData.length,
          });
          priceData = [...currentData, ...historyData];
        } else {
          priceData = currentData;
        }
      } else {
        // For daily, weekly, monthly - combine data from both tables
         const [currentData, historyData] = await Promise.all([
           prisma.$queryRaw`
             SELECT DISTINCT ON (DATE(timestamp)) 
               timestamp, price, source
             FROM "price_data"
             WHERE "metal_type" = ${metalType}::"MetalType"
               AND "deleted_at" IS NULL
               AND timestamp >= ${startDate}
               AND timestamp <= ${endDate}
             ORDER BY DATE(timestamp) DESC, timestamp DESC
           ` as unknown as any[],
           prisma.$queryRaw`
             SELECT DISTINCT ON (DATE(timestamp)) 
               timestamp, price, source
             FROM "price_data_history"
             WHERE "metal_type" = ${metalType}::"MetalType"
               AND timestamp >= ${startDate}
               AND timestamp <= ${endDate}
             ORDER BY DATE(timestamp) DESC, timestamp DESC
           ` as unknown as any[],
         ]);

        // Combine and deduplicate by date
        const combinedData = [...currentData, ...historyData];
        const dateMap = new Map();

        combinedData.forEach((item: any) => {
          const dateKey = new Date(item.timestamp).toDateString();
          if (!dateMap.has(dateKey) || new Date(item.timestamp) > new Date(dateMap.get(dateKey).timestamp)) {
            dateMap.set(dateKey, item);
          }
        });

        priceData = Array.from(dateMap.values())
          .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
          .slice(-limit); // Get last N records
      }

      const response: PriceHistoryResponse = {
        metalType,
        currency: 'GBP',
        unit: 'oz',
        data: priceData.map((item: any) => ({
          timestamp: item.timestamp,
          price: Number(item.price),
          source: item.source,
        })),
      };

      return response;
    } catch (error) {
      logger.error('Error getting price history:', error);
      throw error;
    }
  }

  /**
   * Check if any historical price data exists in the database
   * Checks both current price_data and price_data_history tables
   */
  static async hasAnyHistoricalData(): Promise<boolean> {
    try {
      // Check current price_data table
      const currentCount = await prisma.priceData.count({
        where: {
          deletedAt: null,
        },
      });

      if (currentCount > 0) {
        return true;
      }

      // Check price_data_history table
      const historyCount = await prisma.priceDataHistory.count();

      return historyCount > 0;
    } catch (error) {
      logger.error('Error checking for historical data:', error);
      return false; // Return false on error to allow external fetch attempt
    }
  }


  /**
   * Fetch prices from external API (Metals API)
   */
  /**
   * Fetch prices from external API (Metals API)
   */
  static async fetchExternalPrices(): Promise<boolean> {
    try {
      // Use the utility client for Metals-API interaction
      const { MetalsApiClient } = await import('@/utils/external-apis/metals-api');
      const apiData = await MetalsApiClient.fetchLivePrices();

      if (!apiData) {
        return false;
      }

      const { rates, timestamp } = apiData;

      // Map Metals-API timestamp to Date (API returns unix timestamp in seconds)
      const lastUpdated = timestamp ? new Date(timestamp * 1000) : new Date();

      const metalsMap: Record<string, MetalType> = {
        XAU: MetalType.GOLD,
        XAG: MetalType.SILVER,
        XPT: MetalType.PLATINUM,
        XPD: MetalType.PALLADIUM,
      };

      const pricesToStore = [];

      for (const [symbol, rate] of Object.entries(rates)) {
        const metalType = metalsMap[symbol];
        const price = Number(rate);

        if (metalType && !isNaN(price)) {
          pricesToStore.push({
            metalType,
            price: price,
            currency: 'GBP',
            unit: 'oz',
            source: 'Metals-API',
            timestamp: lastUpdated,
          });
        }
      }

      if (pricesToStore.length === 0) {
        logger.warn('No valid metal prices found in API response');
        return false;
      }

      // Store in database
      await prisma.$transaction(
        pricesToStore.map((data) =>
          prisma.priceData.create({
            data: {
              metalType: data.metalType,
              price: data.price,
              currency: data.currency,
              unit: data.unit,
              source: data.source,
              timestamp: data.timestamp,
            },
          })
        )
      );

      logger.info(`Successfully fetched and stored ${pricesToStore.length} metal prices from London (Metals-API)`);

      // Update cache invalidation if needed
      this.clearPriceCache();

      return true;
    } catch (error) {
      logger.error('Error fetching external prices:', error);
      return false;
    }
  }
  static async calculateMetalPrice(request: PriceCalculatorRequest): Promise<PriceCalculatorResponse> {
    try {
      const { metalType, weight, purity = '99.9%', unit = 'oz' } = request;

      // Get current spot price
      const currentPrice = await this.getLatestPrice(metalType);
      if (!currentPrice) {
        throw new Error(`No price data available for ${metalType}`);
      }

      const spotPrice = currentPrice.currentPrice;

      // Convert weight to troy ounces if needed
      let weightInOz = weight;
      const gramsPerOz = businessConfig.pricing.gramsPerOunce;
      switch (unit) {
        case 'gram':
          weightInOz = weight / gramsPerOz;
          break;
        case 'kg':
          weightInOz = weight * 1000 / gramsPerOz;
          break;
        // 'oz' is already in troy ounces
      }

      // Parse purity percentage
      const purityPercent = parseFloat(purity.replace('%', '')) / 100;

      // Calculate base value
      const totalValue = spotPrice * weightInOz * purityPercent;

      // Add premium (typically 3-8% for retail)
      const premiumPercent = this.getPremiumPercent(metalType);
      const premium = totalValue * premiumPercent;
      const finalPrice = totalValue + premium;

      return {
        metalType,
        weight,
        purity,
        unit,
        spotPrice,
        totalValue,
        premium,
        finalPrice,
        currency: 'GBP',
      };
    } catch (error) {
      logger.error('Error calculating metal price:', error);
      throw error;
    }
  }

  /**
   * Calculate scrap metal value
   */
  static async calculateScrapValue(request: ScrapCalculatorRequest): Promise<ScrapCalculatorResponse> {
    try {
      const { metalType, weight, purity, unit = 'oz', condition = 'good' } = request;

      // Get current spot price
      const currentPrice = await this.getLatestPrice(metalType);
      if (!currentPrice) {
        throw new Error(`No price data available for ${metalType}`);
      }

      const spotPrice = currentPrice.currentPrice;

      // Convert weight to troy ounces if needed
      let weightInOz = weight;
      const gramsPerOz = businessConfig.pricing.gramsPerOunce;
      switch (unit) {
        case 'gram':
          weightInOz = weight / gramsPerOz;
          break;
        case 'kg':
          weightInOz = weight * 1000 / gramsPerOz;
          break;
      }

      // Parse purity
      const purityMultiplier = this.parsePurity(purity);

      // Get condition multiplier (scrap typically pays 70-95% of spot)
      const conditionMultiplier = this.getConditionMultiplier(condition);

      // Calculate estimated value
      const estimatedValue = spotPrice * weightInOz * purityMultiplier * conditionMultiplier;

      return {
        metalType,
        weight,
        purity,
        unit,
        condition,
        spotPrice,
        purityMultiplier,
        conditionMultiplier,
        estimatedValue,
        currency: 'GBP',
      };
    } catch (error) {
      logger.error('Error calculating scrap value:', error);
      throw error;
    }
  }

  /**
   * Create price alert
   */
  static async createPriceAlert(userId: string, alertData: CreatePriceAlertRequest): Promise<PriceAlert> {
    try {
      // For now, we'll store alerts in Redis (in production, you might want a dedicated table)
      const alertId = `alert_${userId}_${Date.now()}`;

      const alert: PriceAlert = {
        id: alertId,
        userId,
        metalType: alertData.metalType,
        targetPrice: alertData.targetPrice,
        condition: alertData.condition,
        isActive: true,
        isTriggered: false,
        createdAt: new Date(),
      };

      // Redis cache disabled
      // await redisClient.setObject(`price_alert:${alertId}`, alert);
      // const userAlertsKey = `user_alerts:${userId}`;
      // const userAlerts = await redisClient.getObject<string[]>(userAlertsKey) || [];
      // userAlerts.push(alertId);
      // await redisClient.setObject(userAlertsKey, userAlerts);

      logger.info(`Price alert created: ${alertId}`);
      return alert;
    } catch (error) {
      logger.error('Error creating price alert:', error);
      throw error;
    }
  }

  /**
   * Get user's price alerts
   */
  static async getUserPriceAlerts(userId: string): Promise<PriceAlert[]> {
    try {
      // Redis cache disabled
      // const userAlertsKey = `user_alerts:${userId}`;
      // const alertIds = await redisClient.getObject<string[]>(userAlertsKey) || [];
      // const alerts: PriceAlert[] = [];
      // for (const alertId of alertIds) {
      //   const alert = await redisClient.getObject<PriceAlert>(`price_alert:${alertId}`);
      //   if (alert) {
      //     alerts.push(alert);
      //   }
      // }
      // return alerts.filter(alert => alert.isActive);
      return [];
    } catch (error) {
      logger.error('Error getting user price alerts:', error);
      throw error;
    }
  }

  /**
   * Check price alerts
   */
  static async checkPriceAlerts(): Promise<void> {
    try {
      // Get all current prices
      const currentPrices = await this.getCurrentPrices();

      // Redis cache disabled
      // const alertKeys = await redisClient.getClient().keys('price_alert:*');
      // for (const alertKey of alertKeys) {
      //   const alert = await redisClient.getObject<PriceAlert>(alertKey);
      //   if (!alert || !alert.isActive || alert.isTriggered) {
      //     continue;
      //   }
      //   const currentPrice = currentPrices.find(p => p.metalType === alert.metalType);
      //   if (!currentPrice) {
      //     continue;
      //   }
      //   let shouldTrigger = false;
      //   if (alert.condition === 'above' && currentPrice.currentPrice >= alert.targetPrice) {
      //     shouldTrigger = true;
      //   } else if (alert.condition === 'below' && currentPrice.currentPrice <= alert.targetPrice) {
      //     shouldTrigger = true;
      //   }
      //   if (shouldTrigger) {
      //     alert.isTriggered = true;
      //     alert.triggeredAt = new Date();
      //     await redisClient.setObject(alertKey, alert);
      //     logger.info(`Price alert triggered: ${alert.id} - ${alert.metalType} ${alert.condition} ${alert.targetPrice}`);
      //     // TODO: Send email/SMS notification to user
      //   }
      // }
    } catch (error) {
      logger.error('Error checking price alerts:', error);
    }
  }

  /**
   * Clear price cache
   */
  private static async clearPriceCache(): Promise<void> {
    try {
      // Redis cache disabled
      // await redisClient.del('current_prices');
      // await redisClient.invalidatePattern('price:*');
    } catch (error) {
      logger.warn('Error clearing price cache:', error);
    }
  }

  /**
   * Get premium percentage based on metal type (using dynamic config)
   */
  private static getPremiumPercent(metalType: MetalType): number {
    // Use standard markup rate for standard metals, premium for precious metals
    switch (metalType) {
      case MetalType.GOLD:
      case MetalType.PLATINUM:
        return businessConfig.pricing.markupRates.premium;
      case MetalType.SILVER:
      case MetalType.PALLADIUM:
        return businessConfig.pricing.markupRates.standard;
      default:
        return businessConfig.pricing.markupRates.standard;
    }
  }

  /**
   * Parse purity string to decimal
   */
  private static parsePurity(purity: string): number {
    // Handle different purity formats
    if (purity.includes('%')) {
      return parseFloat(purity.replace('%', '')) / 100;
    } else if (purity.includes('k')) {
      // Karat gold (24k = 100%, 18k = 75%, etc.)
      const karat = parseFloat(purity.replace('k', ''));
      return karat / 24;
    } else if (purity.includes('.')) {
      // Decimal format (0.999, 0.925, etc.)
      return parseFloat(purity);
    } else {
      // Assume percentage without % symbol
      const num = parseFloat(purity);
      return num > 1 ? num / 100 : num;
    }
  }

  /**
   * Get condition multiplier for scrap
   */
  private static getConditionMultiplier(condition: string): number {
    switch (condition) {
      case 'excellent':
        return 0.95; // 95% of spot
      case 'good':
        return 0.85; // 85% of spot
      case 'fair':
        return 0.75; // 75% of spot
      case 'poor':
        return 0.65; // 65% of spot
      default:
        return 0.80; // 80% of spot
    }
  }

  /**
   * Archive old price data to history table
   * Moves price data older than 1 day to history for long-term storage
   */
  static async archiveOldPriceData(): Promise<void> {
    try {
      const archiveDate = new Date();
      archiveDate.setDate(archiveDate.getDate() - 1); // Archive data older than 1 day

      // Find price data to archive
      const priceDataToArchive = await prisma.priceData.findMany({
        where: {
          timestamp: {
            lt: archiveDate,
          },
          deletedAt: null,
        },
        orderBy: {
          timestamp: 'desc',
        },
        take: 1000, // Process in batches
      });

      if (priceDataToArchive.length === 0) {
        return;
      }

      // Archive to history table
      await prisma.priceDataHistory.createMany({
        data: priceDataToArchive.map(price => ({
          priceDataId: price.id,
          metalType: price.metalType,
          price: price.price,
          currency: price.currency,
          unit: price.unit,
          source: price.source,
          timestamp: price.timestamp,
        })),
        skipDuplicates: true,
      });

      // Delete archived records from main table (keep only recent data)
      await prisma.priceData.deleteMany({
        where: {
          id: {
            in: priceDataToArchive.map(p => p.id),
          },
        },
      });

      logger.info(`Archived ${priceDataToArchive.length} price records to history`);
    } catch (error) {
      logger.error('Error archiving old price data:', error);
    }
  }

  /**
   * Clean up history data older than 30 days
   */
  static async cleanupOldHistory(): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 30); // Keep only last 30 days

      const result = await prisma.priceDataHistory.deleteMany({
        where: {
          archivedAt: {
            lt: cutoffDate,
          },
        },
      });

      if (result.count > 0) {
        logger.info(`Cleaned up ${result.count} old history records (older than 30 days)`);
      }
    } catch (error) {
      logger.error('Error cleaning up old history data:', error);
    }
  }

  /**
   * Get price history from history table (last 30 days)
   */
  static async getPriceHistoryFromHistory(metalType: MetalType): Promise<any[]> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const history = await prisma.priceDataHistory.findMany({
        where: {
          metalType,
          timestamp: {
            gte: thirtyDaysAgo,
          },
        },
        orderBy: {
          timestamp: 'asc',
        },
      });

      return history;
    } catch (error) {
      logger.error('Error getting price history from history table:', error);
      throw error;
    }
  }

  /**
   * Clean up old price data (for maintenance)
   * Note: This now archives to history instead of deleting
   */
  static async cleanupOldPriceData(daysToKeep: number = 365): Promise<void> {
    try {
      // Archive old data first
      await this.archiveOldPriceData();

      // Then clean up history older than 30 days
      await this.cleanupOldHistory();

      logger.info('Price data cleanup completed');
    } catch (error) {
      logger.error('Error cleaning up old price data:', error);
    }
  }

  /**
   * Backfill historical price data from Metals-API
   * Fetches 30 days of daily closing prices for all metals
   * Should be run once on startup to populate the database
   */
  static async backfillHistoricalData(): Promise<boolean> {
    try {
      const { MetalsApiClient } = await import('@/utils/external-apis/metals-api');

      // Check if we already have data older than 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const existingData = await prisma.priceData.findFirst({
        where: {
          timestamp: {
            lte: sevenDaysAgo,
          },
        },
      });

      if (existingData) {
        logger.info('Historical data already exists, skipping backfill');
        return true;
      }

      // Fetch 30 days of historical data
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      const metalSymbols = ['XAU', 'XAG', 'XPT', 'XPD'];
      const metalTypeMap: Record<string, MetalType> = {
        XAU: MetalType.GOLD,
        XAG: MetalType.SILVER,
        XPT: MetalType.PLATINUM,
        XPD: MetalType.PALLADIUM,
      };

      let totalRecordsAdded = 0;

      for (const symbol of metalSymbols) {
        try {
          logger.info(`Fetching historical data for ${symbol}...`);
          const historicalData = await MetalsApiClient.fetchHistoricalData(startDate, endDate, symbol);

          if (!historicalData || !historicalData.rates) {
            logger.warn(`No historical data received for ${symbol}`);
            continue;
          }

          const metalType = metalTypeMap[symbol];
          const recordsToCreate = [];

          // Process each date's data
          for (const [dateStr, rates] of Object.entries(historicalData.rates)) {
            const price = Number(rates[symbol]);
            if (!isNaN(price) && price > 0) {
              const dateObj = new Date(`${dateStr}T12:00:00Z`);
              recordsToCreate.push({
                metalType,
                price,
                currency: 'GBP',
                unit: 'oz',
                source: 'Metals-API-Historical',
                timestamp: dateObj,
              });
            }
          }

          // Create records in database
          if (recordsToCreate.length > 0) {
            await prisma.priceData.createMany({
              data: recordsToCreate,
              skipDuplicates: true,
            });
            totalRecordsAdded += recordsToCreate.length;
            logger.info(`Added ${recordsToCreate.length} historical records for ${symbol}`);
          }
        } catch (error) {
          logger.error(`Error backfilling data for ${symbol}:`, error);
          continue;
        }
      }

      logger.info(`Backfill completed: ${totalRecordsAdded} total records added`);
      return totalRecordsAdded > 0;
    } catch (error) {
      logger.error('Error during historical data backfill:', error);
      return false;
    }
  }

  /**
   * Get all sell pricing configs
   */
  static async getSellPricingConfig(): Promise<{ assetType: string; sellEnabled: boolean; marketValuePercent: number }[]> {
    const ALL_ASSET_TYPES: AssetType[] = [
      'GOLD_JEWELLERY', 'GOLD_COINS', 'GOLD_BARS',
      'SILVER_JEWELLERY', 'SILVER_COINS', 'SILVER_BARS',
      'PLATINUM', 'PALLADIUM',
    ];

    const existing = await prisma.sellPricingConfig.findMany();
    const map = new Map(existing.map(r => [r.assetType, r]));

    return ALL_ASSET_TYPES.map(assetType => {
      const row = map.get(assetType);
      return {
        assetType,
        sellEnabled: row?.sellEnabled ?? false,
        marketValuePercent: row ? Number(row.marketValuePercent) : 100,
      };
    });
  }

  /**
   * Upsert sell pricing config (admin only)
   */
  static async upsertSellPricingConfig(
    items: { assetType: AssetType; sellEnabled: boolean; marketValuePercent: number }[],
    updatedBy?: string,
  ): Promise<void> {
    await Promise.all(
      items.map(item =>
        prisma.sellPricingConfig.upsert({
          where: { assetType: item.assetType },
          create: {
            assetType: item.assetType,
            sellEnabled: item.sellEnabled,
            marketValuePercent: item.marketValuePercent,
            updatedBy,
          },
          update: {
            sellEnabled: item.sellEnabled,
            marketValuePercent: item.marketValuePercent,
            updatedBy,
          },
        }),
      ),
    );
  }

  // ── Buy Pricing Config ───────────────────────────────────────────────────

  static async getBuyPricingConfig(): Promise<{ assetType: string; buyEnabled: boolean; marketValuePercent: number }[]> {
    const ALL_ASSET_TYPES: AssetType[] = [
      'GOLD_JEWELLERY', 'GOLD_COINS', 'GOLD_BARS',
      'SILVER_JEWELLERY', 'SILVER_COINS', 'SILVER_BARS',
      'PLATINUM', 'PALLADIUM',
    ];

    const existing = await prisma.buyPricingConfig.findMany();
    const map = new Map(existing.map(r => [r.assetType, r]));

    return ALL_ASSET_TYPES.map(assetType => {
      const row = map.get(assetType);
      return {
        assetType,
        buyEnabled: row?.buyEnabled ?? false,
        marketValuePercent: row ? Number(row.marketValuePercent) : 100,
      };
    });
  }

  static async upsertBuyPricingConfig(
    items: { assetType: AssetType; buyEnabled: boolean; marketValuePercent: number }[],
    updatedBy?: string,
  ): Promise<void> {
    await Promise.all(
      items.map(item =>
        prisma.buyPricingConfig.upsert({
          where: { assetType: item.assetType },
          create: {
            assetType: item.assetType,
            buyEnabled: item.buyEnabled,
            marketValuePercent: item.marketValuePercent,
            updatedBy,
          },
          update: {
            buyEnabled: item.buyEnabled,
            marketValuePercent: item.marketValuePercent,
            updatedBy,
          },
        }),
      ),
    );
  }
}
