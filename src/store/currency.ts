import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Currency = {
  code: string;
  symbol: string;
  rate: number; // Exchange rate relative to USD
};

export const currencies: Currency[] = [
  { code: 'USD', symbol: '$', rate: 1 },
  { code: 'EUR', symbol: '€', rate: 0.92 }, // Example rate
  { code: 'INR', symbol: '₹', rate: 83.10 }, // Example rate
];

interface CurrencyState {
  currentCurrency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amount: number) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currentCurrency: currencies.find(c => c.code === 'EUR')!, // Default to EUR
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
