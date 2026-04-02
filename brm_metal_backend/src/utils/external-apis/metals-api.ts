import axios from 'axios';
import { config } from '@/config';
import { logger } from '@/config/logger';

export interface MetalRates {
    [symbol: string]: number;
}

export interface MetalsApiResponse {
    success: boolean;
    timestamp: number;
    date: string;
    base: string;
    rates: MetalRates;
    error?: {
        code: number;
        type: string;
        info: string;
    };
}

export interface TimeSeriesResponse {
    success: boolean;
    timeseries: boolean;
    start_date: string;
    end_date: string;
    base: string;
    rates: {
        [date: string]: MetalRates;
    };
    error?: {
        code: number;
        type: string;
        info: string;
    };
}

/**
 * Client for interacting with Metals-API
 */
export class MetalsApiClient {
    private static readonly BASE_CURRENCY = 'GBP';
    private static readonly SYMBOLS = 'XAU,XAG,XPT,XPD';

    /**
     * Fetch live metal prices
     */
    static async fetchLivePrices(): Promise<MetalsApiResponse | null> {
        try {
            const apiKey = config.externalApis.metalsApi.key;
            const apiUrl = config.externalApis.metalsApi.url;

            if (!apiKey || !apiUrl) {
                logger.warn('Metals-API configuration missing');
                return null;
            }

            const response = await axios.get<MetalsApiResponse>(apiUrl, {
                params: {
                    access_key: apiKey,
                    base: this.BASE_CURRENCY,
                    symbols: this.SYMBOLS,
                },
            });

            if (!response.data || !response.data.success) {
                logger.error('Metals-API request failed:', response.data?.error || 'Unknown error');
                return null;
            }

            return response.data;
        } catch (error) {
            logger.error('Error connecting to Metals-API:', error);
            return null;
        }
    }

    /**
     * Fetch historical daily prices for a date range
     * Used to backfill historical data
     */
    static async fetchHistoricalData(
        startDate: Date,
        endDate: Date,
        symbol: string = 'XAU'
    ): Promise<TimeSeriesResponse | null> {
        try {
            const apiKey = config.externalApis.metalsApi.key;
            const baseUrl = config.externalApis.metalsApi.url?.replace('/latest', '') || 'https://metals-api.com/api';

            if (!apiKey) {
                logger.warn('Metals-API configuration missing');
                return null;
            }

            // Format dates as YYYY-MM-DD
            const start = startDate.toISOString().split('T')[0];
            const end = endDate.toISOString().split('T')[0];

            const response = await axios.get<TimeSeriesResponse>(
                `${baseUrl}/timeseries`,
                {
                    params: {
                        access_key: apiKey,
                        base: this.BASE_CURRENCY,
                        symbols: symbol,
                        start_date: start,
                        end_date: end,
                    },
                }
            );

            if (!response.data || !response.data.success) {
                logger.error('Metals-API timeseries request failed:', response.data?.error || 'Unknown error');
                return null;
            }

            return response.data;
        } catch (error) {
            logger.error('Error fetching historical data from Metals-API:', error);
            return null;
        }
    }
}
