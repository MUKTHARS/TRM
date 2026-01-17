// Currency configuration and utilities
import { CURRENCY_CONFIG } from './config';

export const DEFAULT_CURRENCY = CURRENCY_CONFIG.default;
export const CURRENCY_SYMBOL = CURRENCY_CONFIG.symbol;
export const CURRENCY_CODE = CURRENCY_CONFIG.code;

// Currency formatting utility
export function formatCurrency(amount: number, currency: string = DEFAULT_CURRENCY): string {
  return new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Format price with currency symbol
export function formatPrice(amount: number, currency: string = DEFAULT_CURRENCY): string {
  const symbol = getCurrencySymbol(currency);
  return `${symbol}${amount.toLocaleString('en-EU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Currency conversion rates (from config/environment)
export const CURRENCY_RATES = CURRENCY_CONFIG.rates;

// Convert from base currency to other currencies
export function convertFromBase(amount: number, toCurrency: string, baseCurrency: string = DEFAULT_CURRENCY): number {
  if (baseCurrency === toCurrency) return amount;
  
  const baseRate = CURRENCY_RATES[baseCurrency as keyof typeof CURRENCY_RATES];
  const targetRate = CURRENCY_RATES[toCurrency as keyof typeof CURRENCY_RATES];
  
  if (!baseRate || !targetRate) return amount;
  
  // Convert to GBP first (base), then to target currency
  const gbpAmount = amount / baseRate;
  return gbpAmount * targetRate;
}

// Convert to base currency from other currencies
export function convertToBase(amount: number, fromCurrency: string, baseCurrency: string = DEFAULT_CURRENCY): number {
  if (baseCurrency === fromCurrency) return amount;
  
  const baseRate = CURRENCY_RATES[baseCurrency as keyof typeof CURRENCY_RATES];
  const sourceRate = CURRENCY_RATES[fromCurrency as keyof typeof CURRENCY_RATES];
  
  if (!baseRate || !sourceRate) return amount;
  
  // Convert to GBP first, then to base currency
  const gbpAmount = amount / sourceRate;
  return gbpAmount * baseRate;
}

// Get currency symbol for different currencies
export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    GBP: '£',
    USD: '$',
    EUR: '€',
    AUD: 'A$',
    CAD: 'C$',
  };
  return symbols[currency] || currency;
}

// Get supported currencies
export function getSupportedCurrencies(): string[] {
  return CURRENCY_CONFIG.supported;
}

// Check if multi-currency is supported
export function isMultiCurrencySupported(): boolean {
  return CURRENCY_CONFIG.supported.length > 1;
}
