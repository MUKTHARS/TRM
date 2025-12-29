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
  isUsingFallback: boolean;
}

export interface UsePricesReturn extends PricesData {
  fetchCurrentPrices: () => Promise<MetalPrice[]>;
}

// Fallback prices for when backend is unavailable
const FALLBACK_PRICES: MetalPrice[] = [
  // Gold Prices
  { id: 'g9ct', metalType: 'Gold 9ct', pricePerGram: 32.75, pricePerOunce: 1020, lastUpdated: new Date().toISOString(), carat: 9 },
  { id: 'g10ct', metalType: 'Gold 10ct', pricePerGram: 36.42, pricePerOunce: 1135, lastUpdated: new Date().toISOString(), carat: 10 },
  { id: 'g12ct', metalType: 'Gold 12ct', pricePerGram: 43.67, pricePerOunce: 1358, lastUpdated: new Date().toISOString(), carat: 12 },
  { id: 'g14ct', metalType: 'Gold 14ct', pricePerGram: 51.09, pricePerOunce: 1589, lastUpdated: new Date().toISOString(), carat: 14 },
  { id: 'g15ct', metalType: 'Gold 15ct', pricePerGram: 54.59, pricePerOunce: 1698, lastUpdated: new Date().toISOString(), carat: 15 },
  { id: 'g18ct', metalType: 'Gold 18ct', pricePerGram: 65.50, pricePerOunce: 2037, lastUpdated: new Date().toISOString(), carat: 18 },
  { id: 'g21ct', metalType: 'Gold 21ct', pricePerGram: 76.42, pricePerOunce: 2376, lastUpdated: new Date().toISOString(), carat: 21 },
  { id: 'g22ct', metalType: 'Gold 22ct', pricePerGram: 80.00, pricePerOunce: 2490, lastUpdated: new Date().toISOString(), carat: 22 },
  { id: 'g24ct', metalType: 'Gold 24ct', pricePerGram: 87.34, pricePerOunce: 2717, lastUpdated: new Date().toISOString(), carat: 24 },
  
  // Gold Coins
  { id: 'sovereign', metalType: 'Gold Sovereign - Mixed Years', pricePerGram: 0, pricePerOunce: 737.22, lastUpdated: new Date().toISOString() },
  { id: 'half_sovereign', metalType: 'Gold Half Sovereign', pricePerGram: 0, pricePerOunce: 364.81, lastUpdated: new Date().toISOString() },
  { id: 'krugerrand_1oz', metalType: '1 Oz Gold Krugerrand (Random Year)', pricePerGram: 0, pricePerOunce: 3102.26, lastUpdated: new Date().toISOString() },
  { id: 'krugerrand_05oz', metalType: '1/2 Oz Gold Krugerrand (Mixed Years)', pricePerGram: 0, pricePerOunce: 1550.67, lastUpdated: new Date().toISOString() },
  { id: 'britannia_1oz', metalType: '1 Oz Gold Britannia', pricePerGram: 0, pricePerOunce: 3136.61, lastUpdated: new Date().toISOString() },
  { id: 'britannia_1oz_pre2012', metalType: '1 Oz Gold Britannia - Pre 2012', pricePerGram: 0, pricePerOunce: 3102.26, lastUpdated: new Date().toISOString() },
  { id: 'britannia_05oz', metalType: '1/2 Oz Gold Britannia - 24ct version', pricePerGram: 0, pricePerOunce: 1552.14, lastUpdated: new Date().toISOString() },
  
  // Gold Bars
  { id: 'bar_1g', metalType: '1g Gold Bar', pricePerGram: 0, pricePerOunce: 99.82, lastUpdated: new Date().toISOString() },
  { id: 'bar_5g', metalType: '5g Gold Bar', pricePerGram: 0, pricePerOunce: 499.08, lastUpdated: new Date().toISOString() },
  { id: 'bar_10g', metalType: '10g Gold Bar', pricePerGram: 0, pricePerOunce: 998.16, lastUpdated: new Date().toISOString() },
  { id: 'bar_20g', metalType: '20g Gold Bar', pricePerGram: 0, pricePerOunce: 1996.32, lastUpdated: new Date().toISOString() },
  { id: 'bar_50g', metalType: '50g Gold Bar', pricePerGram: 0, pricePerOunce: 4990.79, lastUpdated: new Date().toISOString() },
  { id: 'bar_100g', metalType: '100g Gold Bar', pricePerGram: 0, pricePerOunce: 9981.58, lastUpdated: new Date().toISOString() },
  { id: 'bar_250g', metalType: '250g Gold Bar', pricePerGram: 0, pricePerOunce: 24953.95, lastUpdated: new Date().toISOString() },
  { id: 'bar_500g', metalType: '500g Gold Bar', pricePerGram: 0, pricePerOunce: 49907.90, lastUpdated: new Date().toISOString() },
  { id: 'bar_1000g', metalType: '1000g Gold Bar', pricePerGram: 0, pricePerOunce: 99815.80, lastUpdated: new Date().toISOString() },
  { id: 'bar_1oz', metalType: '1 Oz Gold Bar', pricePerGram: 0, pricePerOunce: 3104.27, lastUpdated: new Date().toISOString() },
];

export function usePrices(): UsePricesReturn {
  const [data, setData] = useState<PricesData>({
    prices: FALLBACK_PRICES,
    loading: true,
    error: null,
    lastFetched: null,
    isUsingFallback: true,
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
          isUsingFallback: false,
        });
        return response.data.prices;
      } else {
        throw new Error(response.message || 'Failed to fetch prices');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch prices';
      console.error('Error fetching prices:', error);
      // Use fallback prices instead of showing error
      setData({
        prices: FALLBACK_PRICES,
        loading: false,
        error: null,
        lastFetched: null,
        isUsingFallback: true,
      });
      return FALLBACK_PRICES;
    }
  };

  useEffect(() => {
    fetchCurrentPrices();

    // Refresh prices every 5 minutes
    const interval = setInterval(fetchCurrentPrices, 5 * 60 * 1000);

    return () => clearInterval(interval);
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
