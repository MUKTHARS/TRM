import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { RoleName, KYCStatus, OrderStatus, SellOrderStatus, RefiningOrderStatus } from '@prisma/client';
import { UserService } from './user.service';

export interface DashboardStats {
  totalCustomers: {
    active: number;
    inactive: number;
    total: number;
  };
  userRoles?: {
    admin: number;
    staff: number;
    manager: number;
    customer: number;
    guest: number;
    total: number;
  };
  kycPending: number;
  totalOrders?: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  totalSellOrders?: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  totalRefiningOrders?: {
    pending: number;
    processing: number;
    completed: number;
    total: number;
  };
  recentActivity?: Array<{
    type: string;
    message: string;
    timestamp: Date;
  }>;
}

export class DashboardService {
  /**
   * Get admin/staff dashboard stats
   */
  static async getAdminStats(): Promise<DashboardStats & { financials: any }> {
    try {
      // Get customer stats
      const [activeCustomers, inactiveCustomers, kycPending] = await Promise.all([
        prisma.user.count({
          where: {
            role: { name: RoleName.CUSTOMER },
            isActive: true,
            deletedAt: null,
          },
        }),
        prisma.user.count({
          where: {
            role: { name: RoleName.CUSTOMER },
            isActive: false,
            deletedAt: null,
          },
        }),
        prisma.user.count({
          where: {
            role: { name: RoleName.CUSTOMER },
            kycStatus: { in: [KYCStatus.PENDING, KYCStatus.UNDER_REVIEW] },
            deletedAt: null,
          },
        }),
      ]);

      // Get order stats
      const [pendingOrders, processingOrders, completedOrders, totalOrders] = await Promise.all([
        prisma.order.count({ where: { status: OrderStatus.PENDING, deletedAt: null } }),
        prisma.order.count({ where: { status: OrderStatus.PROCESSING, deletedAt: null } }),
        prisma.order.count({ where: { status: OrderStatus.DELIVERED, deletedAt: null } }),
        prisma.order.count({ where: { deletedAt: null } }),
      ]);

      // Get sell order stats
      const [pendingSellOrders, processingSellOrders, completedSellOrders, totalSellOrders] = await Promise.all([
        prisma.sellOrder.count({ where: { status: SellOrderStatus.PENDING, deletedAt: null } }),
        prisma.sellOrder.count({
          where: {
            status: { in: [SellOrderStatus.SHIPPED, SellOrderStatus.RECEIVED, SellOrderStatus.ASSAY_IN_PROGRESS] },
            deletedAt: null,
          },
        }),
        prisma.sellOrder.count({ where: { status: SellOrderStatus.COMPLETED, deletedAt: null } }),
        prisma.sellOrder.count({ where: { deletedAt: null } }),
      ]);

      // Get refining order stats
      const [pendingRefiningOrders, processingRefiningOrders, completedRefiningOrders, totalRefiningOrders] = await Promise.all([
        prisma.refiningOrder.count({ where: { status: RefiningOrderStatus.PENDING, deletedAt: null } }),
        prisma.refiningOrder.count({
          where: {
            status: { in: [RefiningOrderStatus.PROCESSING, RefiningOrderStatus.ASSAY_IN_PROGRESS] },
            deletedAt: null,
          },
        }),
        prisma.refiningOrder.count({ where: { status: RefiningOrderStatus.COMPLETED, deletedAt: null } }),
        prisma.refiningOrder.count({ where: { deletedAt: null } }),
      ]);

      // Get user role stats
      const [adminCount, staffCount, managerCount, customerCount, guestCount] = await Promise.all([
        prisma.user.count({ where: { role: { name: RoleName.ADMIN }, deletedAt: null } }),
        prisma.user.count({ where: { role: { name: RoleName.STAFF }, deletedAt: null } }),
        prisma.user.count({ where: { role: { name: RoleName.MANAGER }, deletedAt: null } }),
        prisma.user.count({ where: { role: { name: RoleName.CUSTOMER }, deletedAt: null } }),
        prisma.user.count({ where: { role: { name: RoleName.GUEST }, deletedAt: null } }),
      ]);

      // Financial Aggregations
      const [buyOrderRevenue, refiningRevenue, sellOrderPayouts] = await Promise.all([
  prisma.order.aggregate({
    _sum: { totalAmount: true },
    where: { 
      status: { in: [OrderStatus.DELIVERED, OrderStatus.PROCESSING] }, 
      deletedAt: null 
    }
  }),
  prisma.refiningOrder.aggregate({
    _sum: { finalProcessingFee: true },
    where: { 
      status: RefiningOrderStatus.COMPLETED, 
      deletedAt: null,
      finalProcessingFee: { not: null }
    }
  }),
  prisma.sellOrder.aggregate({
    _sum: { finalPrice: true },
    where: { 
      status: SellOrderStatus.COMPLETED, 
      deletedAt: null,
      finalPrice: { not: null }
    }
  })
]);

      // Recent Activity (Approximated by latest from each category)
      const recentOrders = await prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true, email: true } } }
      });

      const recentSellOrders = await prisma.sellOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true, email: true } } }
      });

      const recentRefiningOrders = await prisma.refiningOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true, email: true } } }
      });

      // Normalize and sort activity
      const activity = [
        ...recentOrders.map(o => ({
          id: o.id,
          type: 'BUY_ORDER',
          message: `New Order ${o.orderNumber} from ${o.user.firstName} ${o.user.lastName}`,
          amount: Number(o.totalAmount),
          status: o.status,
          timestamp: o.createdAt
        })),
        ...recentSellOrders.map(o => ({
          id: o.id,
          type: 'SELL_ORDER',
          message: `Sell Order ${o.orderNumber} from ${o.user.firstName} ${o.user.lastName}`,
          amount: Number(o.finalPrice || 0),
          status: o.status,
          timestamp: o.createdAt
        })),
        ...recentRefiningOrders.map(o => ({
          id: o.id,
          type: 'REFINING_ORDER',
          message: `Refining Request ${o.orderNumber} from ${o.user.firstName} ${o.user.lastName}`,
          amount: Number(o.finalProcessingFee || 0), // Use fee as amount context or just estimated value? keeping fee for now as it's 'revenue' context
          status: o.status,
          timestamp: o.createdAt
        }))
      ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 10);


     return {
  totalCustomers: {
    active: activeCustomers,
    inactive: inactiveCustomers,
    total: activeCustomers + inactiveCustomers,
  },
  userRoles: {
    admin: adminCount,
    staff: staffCount,
    manager: managerCount,
    customer: customerCount,
    guest: guestCount,
    total: adminCount + staffCount + managerCount + customerCount + guestCount,
  },
  kycPending,
  totalOrders: {
    pending: pendingOrders,
    processing: processingOrders,
    completed: completedOrders,
    total: totalOrders,
  },
  totalSellOrders: {
    pending: pendingSellOrders,
    processing: processingSellOrders,
    completed: completedSellOrders,
    total: totalSellOrders,
  },
  totalRefiningOrders: {
    pending: pendingRefiningOrders,
    processing: processingRefiningOrders,
    completed: completedRefiningOrders,
    total: totalRefiningOrders,
  },
  financials: {
    revenue: Number(buyOrderRevenue._sum?.totalAmount || 0) + Number(refiningRevenue._sum?.finalProcessingFee || 0),
    payouts: Number(sellOrderPayouts._sum?.finalPrice || 0),
    refiningFees: Number(refiningRevenue._sum?.finalProcessingFee || 0)
  },
  recentActivity: activity
};
    } catch (error) {
      logger.error('Error getting admin dashboard stats:', error);
      throw error;
    }
  }

  /**
   * Get customer dashboard stats (buy/sell/refine history)
   */
  static async getCustomerStats(userId: string) {
    try {
      const [buyOrders, sellOrders, refiningOrders] = await Promise.all([
        prisma.order.findMany({
          where: { userId, deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        }),
        prisma.sellOrder.findMany({
          where: { userId, deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            finalPrice: true,
            createdAt: true,
          },
        }),
        prisma.refiningOrder.findMany({
          where: { userId, deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            finalNetValue: true,
            createdAt: true,
          },
        }),
      ]);

      return {
        buyOrders,
        sellOrders,
        refiningOrders,
        summary: {
          totalBuyOrders: await prisma.order.count({ where: { userId, deletedAt: null } }),
          totalSellOrders: await prisma.sellOrder.count({ where: { userId, deletedAt: null } }),
          totalRefiningOrders: await prisma.refiningOrder.count({ where: { userId, deletedAt: null } }),
        },
      };
    } catch (error) {
      logger.error('Error getting customer dashboard stats:', error);
      throw error;
    }
  }
}

