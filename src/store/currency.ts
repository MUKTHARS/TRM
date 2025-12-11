import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Currency = {
  code: string;
  symbol: string;
  rate: number; // Exchange rate relative to USD
};

export const currencies: Currency[] = [
  { code: 'GBP', symbol: '£', rate: 1 },
  { code: 'USD', symbol: '$', rate: 1.27 }, // Example rate
  { code: 'EUR', symbol: '€', rate: 1.17 }, // Example rate
  { code: 'INR', symbol: '₹', rate: 105.50 }, // Example rate
];

interface CurrencyState {
  currentCurrency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amount: number) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currentCurrency: currencies.find(c => c.code === 'GBP')!, // Default to GBP
      setCurrency: (currency: Currency) =>
        set({ currentCurrency: currency }),
      formatPrice: (amount: number) => {
        const { currentCurrency } = get();
        const convertedAmount = amount * currentCurrency.rate;
        
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: currentCurrency.code,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(convertedAmount);
      },
    }),
    {
      name: 'currency-store',
    }
  )
);
