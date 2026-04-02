import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import {
  CommunicationType,
  CommunicationChannel,
  CommunicationStatus,
  CommunicationPurpose,
} from '@prisma/client';

export interface CommunicationQuery {
  userId?: string;
  communicationType?: CommunicationType;
  channel?: CommunicationChannel;
  status?: CommunicationStatus;
  purpose?: CommunicationPurpose;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface CommunicationResponse {
  id: string;
  userId: string | null;
  communicationType: CommunicationType;
  channel: CommunicationChannel;
  recipientEmail: string | null;
  recipientPhone: string | null;
  recipientName: string | null;
  subject: string | null;
  message: string;
  templateId: string | null;
  templateData: any;
  status: CommunicationStatus;
  statusMessage: string | null;
  sentAt: Date | null;
  deliveredAt: Date | null;
  readAt: Date | null;
  failedAt: Date | null;
  provider: string | null;
  providerMessageId: string | null;
  providerResponse: any;
  orderId: string | null;
  sellOrderId: string | null;
  refiningOrderId: string | null;
  refiningQuoteId: string | null;
  purpose: CommunicationPurpose;
  category: string | null;
  retryCount: number;
  maxRetries: number;
  nextRetryAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  } | null;
}

export class CommunicationService {
  /**
   * Get communications with filtering and pagination
   */
  static async getCommunications(query: CommunicationQuery) {
    try {
      const page = query.page || 1;
      const limit = query.limit || 50;
      const skip = (page - 1) * limit;

      const where: any = { deletedAt: null };

      if (query.userId) {
        where.userId = query.userId;
      }

      if (query.communicationType) {
        where.communicationType = query.communicationType;
      }

      if (query.channel) {
        where.channel = query.channel;
      }

      if (query.status) {
        where.status = query.status;
      }

      if (query.purpose) {
        where.purpose = query.purpose;
      }

      if (query.startDate || query.endDate) {
        where.createdAt = {};
        if (query.startDate) {
          where.createdAt.gte = new Date(query.startDate);
        }
        if (query.endDate) {
          where.createdAt.lte = new Date(query.endDate);
        }
      }

      const [communications, total] = await Promise.all([
        prisma.communication.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.communication.count({ where }),
      ]);

      return {
        communications: communications.map(comm => ({
          id: comm.id,
          userId: comm.userId,
          communicationType: comm.communicationType,
          channel: comm.channel,
          recipientEmail: comm.recipientEmail,
          recipientPhone: comm.recipientPhone,
          recipientName: comm.recipientName,
          subject: comm.subject,
          message: comm.message,
          templateId: comm.templateId,
          templateData: comm.templateData,
          status: comm.status,
          statusMessage: comm.statusMessage,
          sentAt: comm.sentAt,
          deliveredAt: comm.deliveredAt,
          readAt: comm.readAt,
          failedAt: comm.failedAt,
          provider: comm.provider,
          providerMessageId: comm.providerMessageId,
          providerResponse: comm.providerResponse,
          orderId: comm.orderId,
          sellOrderId: comm.sellOrderId,
          refiningOrderId: comm.refiningOrderId,
          refiningQuoteId: comm.refiningQuoteId,
          purpose: comm.purpose,
          category: comm.category,
          retryCount: comm.retryCount,
          maxRetries: comm.maxRetries,
          nextRetryAt: comm.nextRetryAt,
          createdAt: comm.createdAt,
          updatedAt: comm.updatedAt,
          user: comm.user,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting communications:', error);
      throw error;
    }
  }

  /**
   * Get communication by ID
   */
  static async getCommunicationById(commId: string): Promise<CommunicationResponse | null> {
    try {
      const comm = await prisma.communication.findUnique({
        where: { id: commId },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      if (!comm) {
        return null;
      }

      return {
        id: comm.id,
        userId: comm.userId,
        communicationType: comm.communicationType,
        channel: comm.channel,
        recipientEmail: comm.recipientEmail,
        recipientPhone: comm.recipientPhone,
        recipientName: comm.recipientName,
        subject: comm.subject,
        message: comm.message,
        templateId: comm.templateId,
        templateData: comm.templateData,
        status: comm.status,
        statusMessage: comm.statusMessage,
        sentAt: comm.sentAt,
        deliveredAt: comm.deliveredAt,
        readAt: comm.readAt,
        failedAt: comm.failedAt,
        provider: comm.provider,
        providerMessageId: comm.providerMessageId,
        providerResponse: comm.providerResponse,
        orderId: comm.orderId,
        sellOrderId: comm.sellOrderId,
        refiningOrderId: comm.refiningOrderId,
        refiningQuoteId: comm.refiningQuoteId,
        purpose: comm.purpose,
        category: comm.category,
        retryCount: comm.retryCount,
        maxRetries: comm.maxRetries,
        nextRetryAt: comm.nextRetryAt,
        createdAt: comm.createdAt,
        updatedAt: comm.updatedAt,
        user: comm.user,
      };
    } catch (error) {
      logger.error('Error getting communication by ID:', error);
      throw error;
    }
  }

  /**
   * Get communication statistics
   */
  static async getCommunicationStats(startDate?: string, endDate?: string) {
    try {
      const where: any = { deletedAt: null };
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) {
          where.createdAt.gte = new Date(startDate);
        }
        if (endDate) {
          where.createdAt.lte = new Date(endDate);
        }
      }

      const [
        totalCommunications,
        byChannel,
        byStatus,
        byType,
        byPurpose,
        failedCount,
        successCount,
      ] = await Promise.all([
        prisma.communication.count({ where }),
        prisma.communication.groupBy({
          by: ['channel'],
          where,
          _count: { channel: true },
        }),
        prisma.communication.groupBy({
          by: ['status'],
          where,
          _count: { status: true },
        }),
        prisma.communication.groupBy({
          by: ['communicationType'],
          where,
          _count: { communicationType: true },
        }),
        prisma.communication.groupBy({
          by: ['purpose'],
          where,
          _count: { purpose: true },
        }),
        prisma.communication.count({
          where: { ...where, status: CommunicationStatus.FAILED },
        }),
        prisma.communication.count({
          where: {
            ...where,
            status: { in: [CommunicationStatus.SENT, CommunicationStatus.DELIVERED, CommunicationStatus.READ] },
          },
        }),
      ]);

      return {
        totalCommunications,
        byChannel: byChannel.map(c => ({
          channel: c.channel,
          count: c._count.channel,
        })),
        byStatus: byStatus.map(s => ({
          status: s.status,
          count: s._count.status,
        })),
        byType: byType.map(t => ({
          type: t.communicationType,
          count: t._count.communicationType,
        })),
        byPurpose: byPurpose.map(p => ({
          purpose: p.purpose,
          count: p._count.purpose,
        })),
        failedCount,
        successCount,
        successRate: totalCommunications > 0
          ? ((successCount / totalCommunications) * 100).toFixed(2)
          : '0.00',
      };
    } catch (error) {
      logger.error('Error getting communication stats:', error);
      throw error;
    }
  }
}

