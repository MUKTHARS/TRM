import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';

export interface PriceHistoryPoint {
  timestamp: string;
  price: number;
  high?: number;
  low?: number;
  average?: number;
}

export interface PriceHistoryData {
  metalType: string;
  history: PriceHistoryPoint[];
  startDate?: string;
  endDate?: string;
}

export interface UseHistoricalPricesReturn {
  history: PriceHistoryPoint[];
  loading: boolean;
  error: string | null;
  fetchHistory: (metalType: string, hours?: number) => Promise<PriceHistoryPoint[]>;
}

export function useHistoricalPrices(): UseHistoricalPricesReturn {
  const [history, setHistory] = useState<PriceHistoryPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(
    async (metalType: string, hours: number = 5): Promise<PriceHistoryPoint[]> => {
      try {
        setLoading(true);
        setError(null);

        // Calculate start date (hours ago)
        const now = new Date();
        const startDate = new Date(now.getTime() - hours * 60 * 60 * 1000);

        const response = await apiClient.get<PriceHistoryData>(
          `/pricing/${metalType}/history`,
          {
            params: {
              startDate: startDate.toISOString(),
              endDate: now.toISOString(),
              interval: 'hour',
              limit: hours,
            },
          }
        );

        if (response.success && response.data?.history) {
          setHistory(response.data.history);
          return response.data.history;
        } else {
          throw new Error(response.message || 'Failed to fetch price history');
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch price history';
        console.error('Error fetching price history:', err);
        setError(errorMessage);
        setHistory([]);
        return [];
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    history,
    loading,
    error,
    fetchHistory,
  };
}
