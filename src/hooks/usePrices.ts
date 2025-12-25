import { useState, useCallback } from 'react';

export interface ApiPrice {
  metalType: string;
  currentPrice: number;
  currency: string;
  unit: string;
  lastUpdated: string;
  source: string;
  priceChange24h: number;
  priceChangePercent24h: number;
  high24h: number;
  low24h: number;
}

export interface PriceData {
  metal: string;
  price: number;
  change: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume: number;
  lastUpdate: Date;
  symbol: string;
  icon: string;
}

/**
 * Hook to fetch and manage metal prices from the backend API
 */
export function usePrices() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Transform API response to PriceData format
   */
  const transformPriceData = useCallback((apiPrices: ApiPrice[]): PriceData[] => {
    const metalIcons: { [key: string]: string } = {
      'gold': '🥇',
      'silver': '🥈',
      'platinum': '🏅',
      'palladium': '⚪'
    };

    return apiPrices.map((price) => {
      const metalName = price.metalType.charAt(0).toUpperCase() +
        price.metalType.slice(1).toLowerCase();
      const metalKey = price.metalType.toLowerCase();

      return {
        metal: metalName,
        price: price.currentPrice,
        change: price.priceChange24h,
        changePercent: price.priceChangePercent24h,
        high24h: price.high24h,
        low24h: price.low24h,
        volume: 0, // API doesn't provide volume data
        lastUpdate: new Date(price.lastUpdated),
        symbol: `${metalKey.substring(0, 2).toUpperCase()}/USD`,
        icon: metalIcons[metalKey] || '💎'
      };
    });
  }, []);

  /**
   * Fetch current prices from the backend API
   */
  const fetchCurrentPrices = useCallback(async (): Promise<PriceData[] | null> => {
    setLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
      const response = await fetch(`${apiUrl}/pricing/current`);

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const result = await response.json();

      if (!result.success || !result.data?.prices) {
        throw new Error('Invalid API response format');
      }

      const transformedPrices = transformPriceData(result.data.prices);
      setLoading(false);
      return transformedPrices;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch prices';
      setError(errorMessage);
      console.error('[usePrices] Error fetching prices:', err);
      setLoading(false);
      return null;
    }
  }, [transformPriceData]);

  /**
   * Fetch historical prices for a specific metal
   */
  const fetchPriceHistory = useCallback(async (
    metalType: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<any[] | null> => {
    setLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate.toISOString());
      if (endDate) params.append('endDate', endDate.toISOString());

      const url = `${apiUrl}/pricing/${metalType}/history${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const result = await response.json();

      if (!result.success || !result.data?.data) {
        throw new Error('Invalid API response format');
      }

      setLoading(false);
      return result.data.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch price history';
      setError(errorMessage);
      console.error('[usePrices] Error fetching history:', err);
      setLoading(false);
      return null;
    }
  }, []);

  /**
   * Fetch a single metal's current price
   */
  const fetchMetalPrice = useCallback(async (metalType: string): Promise<ApiPrice | null> => {
    setLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
      const response = await fetch(`${apiUrl}/pricing/${metalType}`);

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const result = await response.json();

      if (!result.success || !result.data?.price) {
        throw new Error('Invalid API response format');
      }

      setLoading(false);
      return result.data.price;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : `Failed to fetch ${metalType} price`;
      setError(errorMessage);
      console.error(`[usePrices] Error fetching ${metalType} price:`, err);
      setLoading(false);
      return null;
    }
  }, []);

  return {
    loading,
    error,
    fetchCurrentPrices,
    fetchPriceHistory,
    fetchMetalPrice,
    transformPriceData
  };
}
