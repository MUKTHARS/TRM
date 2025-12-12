// Currency configuration and utilities
export const DEFAULT_CURRENCY = 'EUR';
export const CURRENCY_SYMBOL = '€';
export const CURRENCY_CODE = 'EUR';

// Currency formatting utility
export function formatCurrency(amount: number, currency: string = DEFAULT_CURRENCY): string {
  return new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Format price with Euro symbol
export function formatPrice(amount: number): string {
  return `${CURRENCY_SYMBOL}${amount.toLocaleString('en-EU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Currency conversion rates (mock data - in production this would come from an API)
export const CURRENCY_RATES = {
  EUR: 1.0,
  USD: 1.08,
  GBP: 0.86,
  JPY: 161.5,
  CHF: 0.94,
  CAD: 1.47,
  AUD: 1.64,
};

// Convert from EUR to other currencies
export function convertFromEUR(amount: number, toCurrency: string): number {
  const rate = CURRENCY_RATES[toCurrency as keyof typeof CURRENCY_RATES];
  return rate ? amount * rate : amount;
}

// Convert to EUR from other currencies
export function convertToEUR(amount: number, fromCurrency: string): number {
  const rate = CURRENCY_RATES[fromCurrency as keyof typeof CURRENCY_RATES];
  return rate ? amount / rate : amount;
}

// Get currency symbol for different currencies
export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    EUR: '€',
    USD: '$',
    GBP: '£',
    JPY: '¥',
    CHF: 'CHF',
    CAD: 'C$',
    AUD: 'A$',
  };
  return symbols[currency] || currency;
}
