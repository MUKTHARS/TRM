import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

export interface MetalPrice {
  id: string;
  metalType: string;
  pricePerGram: number;
  pricePerOunce: number;
  purityPercentage?: number;
  carat?: number;
  lastUpdated: string;
}

export interface PricesData {
  prices: MetalPrice[];
  loading: boolean;
  error: string | null;
  lastFetched: Date | null;
}

export interface UsePricesReturn extends PricesData {
  fetchCurrentPrices: () => Promise<MetalPrice[]>;
}

export function usePrices(): UsePricesReturn {
  const [data, setData] = useState<PricesData>({
    prices: [],
    loading: true,
    error: null,
    lastFetched: null,
  });

  const fetchCurrentPrices = async () => {
    try {
      setData((prev) => ({ ...prev, loading: true, error: null }));

      const response = await apiClient.get<{ prices: MetalPrice[] }>('/pricing/current');

      if (response.success && response.data?.prices) {
        setData({
          prices: response.data.prices,
          loading: false,
          error: null,
          lastFetched: new Date(),
        });
        return response.data.prices;
      } else {
        throw new Error(response.message || 'Failed to fetch prices');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch prices';
      console.error('Error fetching prices:', error);
      setData({
        prices: [],
        loading: false,
        error: errorMessage,
        lastFetched: null,
      });
      return [];
    }
  };

  useEffect(() => {
    // Fetch prices only on component mount
    fetchCurrentPrices();
  }, []);

  return {
    ...data,
    fetchCurrentPrices,
  };
}

/**
 * Group prices by metal type for easier access
 */
export function usePricesByType() {
  const { prices, ...rest } = usePrices();

  const goldPrices = prices.filter((p) => p.metalType?.toUpperCase().includes('GOLD') || p.metalType?.startsWith('G'));
  const coinPrices = prices.filter((p) => p.metalType?.toUpperCase().includes('COIN') || p.metalType?.includes('SOVEREIGN') || p.metalType?.includes('BRITANNIA') || p.metalType?.includes('KRUGERRAND'));
  const barPrices = prices.filter((p) => p.metalType?.toUpperCase().includes('BAR') || p.metalType?.includes('OUNCE'));

  return {
    goldPrices,
    coinPrices,
    barPrices,
    allPrices: prices,
    ...rest,
  };
}
