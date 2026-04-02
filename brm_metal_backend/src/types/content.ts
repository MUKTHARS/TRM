import { Content, ContentType, ContentStatus } from '@prisma/client';

export interface ContentWithAuthor extends Omit<Content, 'createdBy' | 'updatedBy' | 'deletedAt'> {
  author?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: Date;
}

export interface CreateContentRequest {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  type: ContentType;
  status?: ContentStatus;
  featuredImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  publishedAt?: Date;
}

export interface UpdateContentRequest {
  title?: string;
  slug?: string;
  content?: string;
  excerpt?: string;
  type?: ContentType;
  status?: ContentStatus;
  featuredImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  publishedAt?: Date;
}

export interface ContentListQuery {
  page?: number;
  limit?: number;
  type?: ContentType;
  status?: ContentStatus;
  search?: string;
  authorId?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'title' | 'createdAt' | 'updatedAt' | 'publishedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface ContentListResponse {
  content: ContentWithAuthor[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    totalContent: number;
    publishedContent: number;
    draftContent: number;
    typeBreakdown: Record<ContentType, number>;
  };
}

export interface ContentSummary {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  type: ContentType;
  status: ContentStatus;
  featuredImage?: string;
  publishedAt?: Date;
  createdAt: Date;
}