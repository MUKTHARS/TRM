import cron from 'node-cron';
import { logger } from '@/config/logger';
import { PricingService } from '@/services/pricing.service';

/**
 * Job to fetch metal prices from external API
 * Runs 6 times daily (09:30, 10:30, 13:00, 15:00, 16:00, 17:30 UTC) to capture London market movements
 */
export const priceUpdateJob = {
    start: () => {
        // Define schedule times (minute, hour)
        // Times: 9:30 AM, 10:30 AM, 1 PM, 3 PM, 4 PM, 5:30 PM UTC
        const schedules = [
            '30 9 * * *',    // 09:30
            '30 10 * * *',   // 10:30
            '0 13 * * *',    // 13:00
            '0 15 * * *',    // 15:00
            '0 16 * * *',    // 16:00
            '30 17 * * *',   // 17:30
        ];

        const executePriceUpdate = async () => {
            logger.info('Running scheduled price update job...');
            try {
                await PricingService.fetchExternalPrices();
            } catch (error) {
                logger.error('Scheduled price update failed:', error);
            }
        };

        schedules.forEach((schedule) => {
            cron.schedule(schedule, executePriceUpdate);
        });

        logger.info('Price update job scheduled (09:30, 10:30, 13:00, 15:00, 16:00, 17:30 UTC)');

        // Optional: Run immediately on server start if no data exists
        // This check is already partly done in server.ts ensurePriceDataExists
        // but we can explicitly trigger a fetch here if needed.
    },
};
