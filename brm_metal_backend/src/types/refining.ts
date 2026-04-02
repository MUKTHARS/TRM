import { MetalType } from '@prisma/client';

export interface RefiningQuoteRequest {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  metalType: MetalType;
  estimatedWeight: number;
  weightUnit: 'oz' | 'gram' | 'kg' | 'pound';
  purity?: string;
  description: string;
  images?: string[];
  preferredContactMethod: 'email' | 'phone';
  urgency: 'standard' | 'expedited' | 'rush';
  items?: {
    metalType: MetalType;
    estimatedWeight: number;
    weightUnit: 'oz' | 'gram' | 'kg' | 'pound';
    purity?: string;
    description?: string;
  }[];
}

export interface RefiningQuoteItem {
  id: string;
  metalType: MetalType;
  estimatedWeight: number;
  weightUnit: string;
  purity?: string;
  description?: string;
}

export interface RefiningQuote {
  id: string;
  quoteNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  metalType: MetalType;
  estimatedWeight: number;
  weightUnit: string;
  purity?: string;
  description: string;
  images: string[];
  preferredContactMethod: string;
  urgency: string;
  status: RefiningQuoteStatus;
  estimatedValue?: number;
  finalValue?: number;
  processingFee?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
  processedBy?: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
  items?: RefiningQuoteItem[];
}

export enum RefiningQuoteStatus {
  PENDING = 'PENDING',
  REVIEWED = 'REVIEWED',
  QUOTED = 'QUOTED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  IN_PROCESS = 'IN_PROCESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface RefiningService {
  id: string;
  name: string;
  description: string;
  metalTypes: MetalType[];
  minimumWeight: number;
  maximumWeight?: number;
  processingTime: string;
  processingFee: number;
  feeType: 'percentage' | 'fixed';
  isActive: boolean;
}

export interface RefiningCalculatorRequest {
  metalType: MetalType;
  weight: number;
  weightUnit: 'oz' | 'gram' | 'kg' | 'pound';
  purity: string;
  serviceType: 'standard' | 'expedited' | 'rush';
}

export interface RefiningCalculatorResponse {
  metalType: MetalType;
  weight: number;
  weightUnit: string;
  purity: string;
  serviceType: string;
  spotPrice: number;
  grossValue: number;
  processingFee: number;
  netValue: number;
  processingTime: string;
  currency: string;
  disclaimer: string;
}

export interface RefiningQuoteListQuery {
  page?: number;
  limit?: number;
  status?: RefiningQuoteStatus;
  metalType?: MetalType;
  urgency?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: 'quoteNumber' | 'customerName' | 'createdAt' | 'estimatedValue';
  sortOrder?: 'asc' | 'desc';
}

export interface RefiningQuoteListResponse {
  quotes: RefiningQuote[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    totalQuotes: number;
    pendingQuotes: number;
    completedQuotes: number;
    totalEstimatedValue: number;
    statusBreakdown: Record<RefiningQuoteStatus, number>;
  };
}