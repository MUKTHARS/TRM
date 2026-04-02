
import { prisma } from '@/config/database';
import { logger } from '@/config/logger';

export interface AuditLogQuery {
  userId?: string;
  action?: string;
  resource?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface AuditLogResponse {
  id: string;
  userId: string | null;
  action: string;
  resource: string;
  ip: string | null;
  userAgent: string | null;
  details: any;
  createdAt: Date;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  } | null;
}

export class AuditService {
  /**
   * Create an audit log entry
   */
  static async createAuditLog({ userId, action, resource, resourceId, ip, userAgent, details }: {
    userId: string;
    action: string;
    resource: string;
    resourceId?: string;
    ip?: string | null;
    userAgent?: string | null;
    details?: any;
  }) {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          action,
          resource,
          ip: ip || null,
          userAgent: userAgent || null,
          details: details || null,
        },
      });
    } catch (error) {
      logger.error('Error creating audit log:', error);
    }
  }
  /**
   * Get audit logs with filtering and pagination
   */
  static async getAuditLogs(query: AuditLogQuery) {
    try {
      const page = query.page || 1;
      const limit = query.limit || 50;
      const skip = (page - 1) * limit;

      const where: any = {};

      if (query.userId) {
        where.userId = query.userId;
      }

      if (query.action) {
        where.action = { contains: query.action, mode: 'insensitive' };
      }

      if (query.resource) {
        where.resource = { contains: query.resource, mode: 'insensitive' };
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

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.auditLog.count({ where }),
      ]);

      return {
        logs: logs.map(log => ({
          id: log.id,
          userId: log.userId,
          action: log.action,
          resource: log.resource,
          ip: log.ip,
          userAgent: log.userAgent,
          details: log.details,
          createdAt: log.createdAt,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting audit logs:', error);
      throw error;
    }
  }

  /**
   * Get audit log by ID
   */
  static async getAuditLogById(logId: string): Promise<AuditLogResponse | null> {
    try {
      const log = await prisma.auditLog.findUnique({
        where: { id: logId },
      });

      if (!log) {
        return null;
      }

      return {
        id: log.id,
        userId: log.userId,
        action: log.action,
        resource: log.resource,
        ip: log.ip,
        userAgent: log.userAgent,
        details: log.details,
        createdAt: log.createdAt,
      };
    } catch (error) {
      logger.error('Error getting audit log by ID:', error);
      throw error;
    }
  }

  /**
   * Get audit log statistics
   */
  static async getAuditStats(startDate?: string, endDate?: string) {
    try {
      const where: any = {};
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) {
          where.createdAt.gte = new Date(startDate);
        }
        if (endDate) {
          where.createdAt.lte = new Date(endDate);
        }
      }

      const [totalLogs, uniqueUsers, topActions, topResources] = await Promise.all([
        prisma.auditLog.count({ where }),
        prisma.auditLog.groupBy({
          by: ['userId'],
          where: { ...where, userId: { not: null } },
        }).then(result => result.length),
        prisma.auditLog.groupBy({
          by: ['action'],
          where,
          _count: { action: true },
          orderBy: { _count: { action: 'desc' } },
          take: 10,
        }),
        prisma.auditLog.groupBy({
          by: ['resource'],
          where,
          _count: { resource: true },
          orderBy: { _count: { resource: 'desc' } },
          take: 10,
        }),
      ]);

      return {
        totalLogs,
        uniqueUsers,
        topActions: topActions.map(a => ({
          action: a.action,
          count: a._count.action,
        })),
        topResources: topResources.map(r => ({
          resource: r.resource,
          count: r._count.resource,
        })),
      };
    } catch (error) {
      logger.error('Error getting audit stats:', error);
      throw error;
    }
  }
}

