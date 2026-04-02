import { PriceData, MetalType } from '@prisma/client';

export interface PriceDataWithHistory extends Omit<PriceData, 'createdBy' | 'updatedBy' | 'deletedAt'> {
  priceChange24h?: number;
  priceChangePercent24h?: number;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
}

export interface MetalPriceResponse {
  metalType: MetalType;
  currentPrice: number;
  currency: string;
  unit: string;
  lastUpdated: Date;
  source: string;
  priceChange24h?: number;
  priceChangePercent24h?: number;
  high24h?: number;
  low24h?: number;
}

export interface PriceHistoryQuery {
  metalType: MetalType;
  startDate?: Date;
  endDate?: Date;
  interval?: 'hour' | 'day' | 'week' | 'month';
  limit?: number;
}

export interface PriceHistoryResponse {
  metalType: MetalType;
  currency: string;
  unit: string;
  data: Array<{
    timestamp: Date;
    price: number;
    source: string;
  }>;
}

export interface PriceAlert {
  id: string;
  userId: string;
  metalType: MetalType;
  targetPrice: number;
  condition: 'above' | 'below';
  isActive: boolean;
  isTriggered: boolean;
  createdAt: Date;
  triggeredAt?: Date;
}

export interface CreatePriceAlertRequest {
  metalType: MetalType;
  targetPrice: number;
  condition: 'above' | 'below';
}

export interface ExternalPriceData {
  gold: number;
  silver: number;
  platinum: number;
  palladium: number;
  timestamp: number;
  source: string;
}

export interface PriceCalculatorRequest {
  metalType: MetalType;
  weight: number;
  purity?: string;
  unit?: 'oz' | 'gram' | 'kg';
}

export interface PriceCalculatorResponse {
  metalType: MetalType;
  weight: number;
  purity: string;
  unit: string;
  spotPrice: number;
  totalValue: number;
  premium: number;
  finalPrice: number;
  currency: string;
}

export interface ScrapCalculatorRequest {
  metalType: MetalType;
  weight: number;
  purity: string;
  unit?: 'oz' | 'gram' | 'kg';
  condition?: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface ScrapCalculatorResponse {
  metalType: MetalType;
  weight: number;
  purity: string;
  unit: string;
  condition: string;
  spotPrice: number;
  purityMultiplier: number;
  conditionMultiplier: number;
  estimatedValue: number;
  currency: string;
}