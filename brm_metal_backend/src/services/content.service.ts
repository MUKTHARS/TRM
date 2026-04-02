import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import {
  CreateContentRequest,
  UpdateContentRequest,
  ContentWithAuthor,
  ContentListQuery,
  ContentListResponse,
  ContentSummary,
} from '@/types/content';
import { ContentType, ContentStatus } from '@prisma/client';

export class ContentService {
  /**
   * Create new content
   */
  static async createContent(authorId: string, contentData: CreateContentRequest, actorId: string): Promise<ContentWithAuthor> {
    try {
      // Check if slug already exists
      const existingContent = await prisma.content.findUnique({
        where: { slug: contentData.slug },
      });

      if (existingContent) {
        throw new Error('Content with this slug already exists');
      }

      const content = await prisma.content.create({
        data: {
          ...contentData,
          authorId,
          status: contentData.status || ContentStatus.DRAFT,
          createdBy: actorId,
        },
      });

      // Fetch with author
      const contentWithAuthor = await (prisma.content.findUnique({
        where: { id: content.id },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      } as any));

      logger.info(`Content created: ${contentWithAuthor?.title} (${contentWithAuthor?.slug})`);
      return contentWithAuthor;
    } catch (error) {
      logger.error('Error creating content:', error);
      throw error;
    }
  }

  /**
   * Get content by ID
   */
  static async getContentById(contentId: string): Promise<ContentWithAuthor | null> {
    try {
      const content = await (prisma.content.findFirst({
        where: { id: contentId, deletedAt: null },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      } as any));

      return content;
    } catch (error) {
      logger.error('Error getting content by ID:', error);
      throw error;
    }
  }

  /**
   * Get content by slug
   */
  static async getContentBySlug(slug: string): Promise<ContentWithAuthor | null> {
    try {
      const content = await (prisma.content.findFirst({
        where: { slug, deletedAt: null },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      } as any));

      return content;
    } catch (error) {
      logger.error('Error getting content by slug:', error);
      throw error;
    }
  }

  /**
   * Update content
   */
  static async updateContent(contentId: string, updateData: UpdateContentRequest, actorId: string): Promise<ContentWithAuthor> {
    try {
      // If updating slug, check for conflicts
      if (updateData.slug) {
        const existingContent = await prisma.content.findFirst({
          where: {
            slug: updateData.slug,
            id: { not: contentId },
          },
        });

        if (existingContent) {
          throw new Error('Content with this slug already exists');
        }
      }

      const content = await prisma.content.update({
        where: { id: contentId },
        data: {
          ...updateData,
          updatedAt: new Date(),
          updatedBy: actorId,
        },
      });

      // Fetch with author
      const contentWithAuthor = await (prisma.content.findUnique({
        where: { id: content.id },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      } as any));

      logger.info(`Content updated: ${contentWithAuthor?.title} (${contentWithAuthor?.slug})`);
      return contentWithAuthor;
    } catch (error) {
      logger.error('Error updating content:', error);
      throw error;
    }
  }

  /**
   * Delete content
   */
  static async deleteContent(contentId: string, actorId: string): Promise<void> {
    try {
      await prisma.content.update({
        where: { id: contentId },
        data: {
          deletedAt: new Date(),
          updatedBy: actorId,
        },
      });

      logger.info(`Content deleted: ${contentId}`);
    } catch (error) {
      logger.error('Error deleting content:', error);
      throw error;
    }
  }

  /**
   * Publish content
   */
  static async publishContent(contentId: string): Promise<ContentWithAuthor> {
    try {
      const content = await prisma.content.update({
        where: { id: contentId },
        data: {
          status: ContentStatus.PUBLISHED,
          publishedAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // Fetch with author
      const contentWithAuthor = await (prisma.content.findUnique({
        where: { id: content.id },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      } as any));

      logger.info(`Content published: ${contentWithAuthor?.title} (${contentWithAuthor?.slug})`);
      return contentWithAuthor;
    } catch (error) {
      logger.error('Error publishing content:', error);
      throw error;
    }
  }

  /**
   * Unpublish content
   */
  static async unpublishContent(contentId: string): Promise<ContentWithAuthor> {
    try {
      const content = await prisma.content.update({
        where: { id: contentId },
        data: {
          status: ContentStatus.DRAFT,
          updatedAt: new Date(),
        },
      });

      // Fetch with author
      const contentWithAuthor = await (prisma.content.findUnique({
        where: { id: content.id },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      } as any));

      logger.info(`Content unpublished: ${contentWithAuthor?.title} (${contentWithAuthor?.slug})`);
      return contentWithAuthor;
    } catch (error) {
      logger.error('Error unpublishing content:', error);
      throw error;
    }
  }

  /**
   * Get content list with filtering and pagination
   */
  static async getContentList(query: ContentListQuery): Promise<ContentListResponse> {
    try {
      const {
        page = 1,
        limit = 20,
        type,
        status,
        search,
        authorId,
        startDate,
        endDate,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = query;

      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = { deletedAt: null };

      if (type) {
        where.type = type;
      }

      if (status) {
        where.status = status;
      }

      if (authorId) {
        where.authorId = authorId;
      }

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } },
          { excerpt: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt.gte = new Date(startDate);
        if (endDate) where.createdAt.lte = new Date(endDate);
      }

      // Get total count
      const total = await prisma.content.count({ where });

      // Get content
      const content = await (prisma.content.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      } as any));

      // Get summary statistics
      const [summaryStats, typeBreakdown] = await Promise.all([
        prisma.content.groupBy({
          by: ['status'],
          where,
          _count: { status: true },
        }),
        prisma.content.groupBy({
          by: ['type'],
          where,
          _count: { type: true },
        }),
      ]);

      // Build summary
      let publishedContent = 0;
      let draftContent = 0;

      summaryStats.forEach(stat => {
        if (stat.status === ContentStatus.PUBLISHED) {
          publishedContent = stat._count.status;
        } else if (stat.status === ContentStatus.DRAFT) {
          draftContent = stat._count.status;
        }
      });

      const typeBreakdownResult: Record<ContentType, number> = {
        [ContentType.BLOG]: 0,
        [ContentType.NEWS]: 0,
        [ContentType.EDUCATIONAL]: 0,
        [ContentType.PAGE]: 0,
      };

      typeBreakdown.forEach(item => {
        typeBreakdownResult[item.type] = item._count.type;
      });

      return {
        content,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        summary: {
          totalContent: total,
          publishedContent,
          draftContent,
          typeBreakdown: typeBreakdownResult,
        },
      };
    } catch (error) {
      logger.error('Error getting content list:', error);
      throw error;
    }
  }

  /**
   * Get published content by type
   */
  static async getPublishedContentByType(
    type: ContentType,
    limit: number = 10,
    page: number = 1,
  ): Promise<ContentSummary[]> {
    try {
      const skip = (page - 1) * limit;

      const content = await prisma.content.findMany({
        where: {
          type,
          status: ContentStatus.PUBLISHED,
        },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          type: true,
          status: true,
          featuredImage: true,
          publishedAt: true,
          createdAt: true,
        },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
      });

      return content;
    } catch (error) {
      logger.error('Error getting published content by type:', error);
      throw error;
    }
  }

  /**
   * Get featured content
   */
  static async getFeaturedContent(limit: number = 5): Promise<ContentSummary[]> {
    try {
      // For now, get the most recent published content
      // In the future, you might add a 'featured' field to the content model
      const content = await prisma.content.findMany({
        where: {
          status: ContentStatus.PUBLISHED,
        },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          type: true,
          status: true,
          featuredImage: true,
          publishedAt: true,
          createdAt: true,
        },
        orderBy: { publishedAt: 'desc' },
        take: limit,
      });

      return content;
    } catch (error) {
      logger.error('Error getting featured content:', error);
      throw error;
    }
  }

  /**
   * Search content
   */
  static async searchContent(
    searchTerm: string,
    type?: ContentType,
    limit: number = 10,
  ): Promise<ContentSummary[]> {
    try {
      const where: any = {
        status: ContentStatus.PUBLISHED,
        OR: [
          { title: { contains: searchTerm, mode: 'insensitive' } },
          { content: { contains: searchTerm, mode: 'insensitive' } },
          { excerpt: { contains: searchTerm, mode: 'insensitive' } },
        ],
      };

      if (type) {
        where.type = type;
      }

      const content = await prisma.content.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          type: true,
          status: true,
          featuredImage: true,
          publishedAt: true,
          createdAt: true,
        },
        orderBy: { publishedAt: 'desc' },
        take: limit,
      });

      return content;
    } catch (error) {
      logger.error('Error searching content:', error);
      throw error;
    }
  }

  /**
   * Get content by author
   */
  static async getContentByAuthor(
    authorId: string,
    limit: number = 10,
    page: number = 1,
  ): Promise<ContentSummary[]> {
    try {
      const skip = (page - 1) * limit;

      const content = await prisma.content.findMany({
        where: {
          authorId,
          status: ContentStatus.PUBLISHED,
        },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          type: true,
          status: true,
          featuredImage: true,
          publishedAt: true,
          createdAt: true,
        },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
      });

      return content;
    } catch (error) {
      logger.error('Error getting content by author:', error);
      throw error;
    }
  }

  /**
   * Generate slug from title
   */
  static generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .trim();
  }

  /**
   * Check if slug is available
   */
  static async isSlugAvailable(slug: string, excludeId?: string): Promise<boolean> {
    try {
      const where: any = { slug };
      if (excludeId) {
        where.id = { not: excludeId };
      }

      const existingContent = await prisma.content.findFirst({ where });
      return !existingContent;
    } catch (error) {
      logger.error('Error checking slug availability:', error);
      throw error;
    }
  }

  /**
   * Get content analytics
   */
  static async getContentAnalytics(): Promise<{
    totalContent: number;
    publishedContent: number;
    draftContent: number;
    archivedContent: number;
    typeBreakdown: Record<ContentType, number>;
    recentActivity: Array<{
      id: string;
      title: string;
      action: string;
      date: Date;
    }>;
  }> {
    try {
      const [statusBreakdown, typeBreakdown, recentContent] = await Promise.all([
        prisma.content.groupBy({
          by: ['status'],
          _count: { status: true },
        }),
        prisma.content.groupBy({
          by: ['type'],
          _count: { type: true },
        }),
        prisma.content.findMany({
          select: {
            id: true,
            title: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            publishedAt: true,
          },
          orderBy: { updatedAt: 'desc' },
          take: 10,
        }),
      ]);

      // Build status counts
      let totalContent = 0;
      let publishedContent = 0;
      let draftContent = 0;
      let archivedContent = 0;

      statusBreakdown.forEach(item => {
        totalContent += item._count.status;
        switch (item.status) {
          case ContentStatus.PUBLISHED:
            publishedContent = item._count.status;
            break;
          case ContentStatus.DRAFT:
            draftContent = item._count.status;
            break;
          case ContentStatus.ARCHIVED:
            archivedContent = item._count.status;
            break;
        }
      });

      // Build type breakdown
      const typeBreakdownResult: Record<ContentType, number> = {
        [ContentType.BLOG]: 0,
        [ContentType.NEWS]: 0,
        [ContentType.EDUCATIONAL]: 0,
        [ContentType.PAGE]: 0,
      };

      typeBreakdown.forEach(item => {
        typeBreakdownResult[item.type] = item._count.type;
      });

      // Build recent activity
      const recentActivity = recentContent.map(content => ({
        id: content.id,
        title: content.title,
        action: content.publishedAt ? 'Published' : 'Updated',
        date: content.publishedAt || content.updatedAt,
      }));

      return {
        totalContent,
        publishedContent,
        draftContent,
        archivedContent,
        typeBreakdown: typeBreakdownResult,
        recentActivity,
      };
    } catch (error) {
      logger.error('Error getting content analytics:', error);
      throw error;
    }
  }
}