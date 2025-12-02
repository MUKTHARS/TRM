import React from 'react';
import { useCurrencyStore } from '@/store/currency';

interface PriceDisplayProps {
  amount: number;
  className?: string;
}

export function PriceDisplay({ amount, className = '' }: PriceDisplayProps) {
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  
  return (
    <span className={className}>
      {formatPrice(amount)}
    </span>
  );
}
