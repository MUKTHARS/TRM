import { Request, Response, NextFunction } from 'express';
import { JWTService } from '@/utils/jwt';
import { PermissionService, PERMISSIONS } from '@/utils/permissions';
import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { JWTPayload, Permission } from '@/types/auth';
import { RoleName } from '@prisma/client';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * Authentication middleware - verifies JWT token
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    let token = JWTService.extractTokenFromHeader(authHeader);

    // If no token in header, check query parameters
    if (!token && req.query && typeof req.query.token === 'string') {
      token = req.query.token;
    }

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required',
        code: 'TOKEN_REQUIRED',
      });
      return;
    }

    // Verify token
    const payload = JWTService.verifyAccessToken(token);

    // Check if user still exists and is active
    const user = await prisma.user.findFirst({
      where: {
        id: payload.userId,
        isActive: true,
      },
      include: {
        role: true,
      },
    });

    if (!user || !user.role || !user.role.isActive) {
      res.status(401).json({
        success: false,
        message: 'User not found or inactive',
        code: 'USER_NOT_FOUND',
      });
      return;
    }

    // Update payload with current role (in case it changed)
    payload.roles = [user.role.name];

    // Attach user to request
    req.user = payload;

    next();
  } catch (error) {
    logger.error('Authentication error:', error);

    if (error instanceof Error) {
      if (error.message === 'Access token expired') {
        res.status(401).json({
          success: false,
          message: 'Access token expired',
          code: 'TOKEN_EXPIRED',
        });
        return;
      } else if (error.message === 'Invalid access token') {
        res.status(401).json({
          success: false,
          message: 'Invalid access token',
          code: 'TOKEN_INVALID',
        });
        return;
      }
    }

    res.status(401).json({
      success: false,
      message: 'Authentication failed',
      code: 'AUTH_FAILED',
    });
  }
};

/**
 * Optional authentication middleware - doesn't fail if no token
 */
export const optionalAuthenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = JWTService.extractTokenFromHeader(authHeader);

    if (!token) {
      // No token provided, continue as guest
      next();
      return;
    }

    // Try to verify token
    const payload = JWTService.verifyAccessToken(token);

    // Check if user still exists and is active
    const user = await prisma.user.findFirst({
      where: {
        id: payload.userId,
        isActive: true,
      },
      include: {
        role: true,
      },
    });

    if (user && user.role && user.role.isActive) {
      // Update payload with current role
      payload.roles = [user.role.name];
      req.user = payload;
    }

    next();
  } catch (error) {
    // If token verification fails, continue as guest
    logger.warn('Optional authentication failed:', error);
    next();
  }
};

/**
 * Authorization middleware factory - checks for specific permissions
 */
export const authorize = (permission: Permission) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        });
        return;
      }

      const hasPermission = PermissionService.hasPermission(req.user.roles, permission);

      if (!hasPermission) {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions',
          code: 'INSUFFICIENT_PERMISSIONS',
          required: permission,
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Authorization error:', error);
      res.status(500).json({
        success: false,
        message: 'Authorization check failed',
        code: 'AUTH_CHECK_FAILED',
      });
    }
  };
};

/**
 * Role-based authorization middleware
 */
export const requireRole = (roles: RoleName | RoleName[]) => {
  const requiredRoles = Array.isArray(roles) ? roles : [roles];

  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        });
        return;
      }

      const hasRole = requiredRoles.some(role => req.user.roles.includes(role));

      if (!hasRole) {
        res.status(403).json({
          success: false,
          message: 'Insufficient role permissions',
          code: 'INSUFFICIENT_ROLE',
          required: requiredRoles,
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Role authorization error:', error);
      res.status(500).json({
        success: false,
        message: 'Role check failed',
        code: 'ROLE_CHECK_FAILED',
      });
    }
  };
};

/**
 * Resource ownership middleware - checks if user owns the resource
 */
export const requireOwnership = (resourceUserIdParam: string = 'userId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        });
        return;
      }

      const resourceUserId = req.params[resourceUserIdParam] || req.body[resourceUserIdParam];

      if (!resourceUserId) {
        res.status(400).json({
          success: false,
          message: 'Resource user ID not provided',
          code: 'RESOURCE_USER_ID_REQUIRED',
        });
        return;
      }

      // Check if user can access the resource
      const canAccess = PermissionService.canAccessOwnResource(
        req.user.userId,
        resourceUserId,
        req.user.roles,
      );

      if (!canAccess) {
        res.status(403).json({
          success: false,
          message: 'Access denied to resource',
          code: 'RESOURCE_ACCESS_DENIED',
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Ownership check error:', error);
      res.status(500).json({
        success: false,
        message: 'Ownership check failed',
        code: 'OWNERSHIP_CHECK_FAILED',
      });
    }
  };
};

/**
 * Admin or owner middleware - allows access if user is admin or owns the resource
 */
// export const requireAdminOrOwnership = (resourceUserIdParam: string = 'userId') => {
//   return (req: Request, res: Response, next: NextFunction): void => {
//     try {
//       if (!req.user) {
//         res.status(401).json({
//           success: false,
//           message: 'Authentication required',
//           code: 'AUTH_REQUIRED',
//         });
//         return;
//       }

//       // Check if user is admin or manager
//       const isAdmin = req.user.roles.includes(RoleName.ADMIN) ||
//                      req.user.roles.includes(RoleName.MANAGER);

//       if (isAdmin) {
//         next();
//         return;
//       }

//       // Check ownership
//       const resourceUserId = req.params[resourceUserIdParam] || req.body[resourceUserIdParam];

//       if (!resourceUserId) {
//         res.status(400).json({
//           success: false,
//           message: 'Resource user ID not provided',
//           code: 'RESOURCE_USER_ID_REQUIRED',
//         });
//         return;
//       }

//       if (req.user.userId !== resourceUserId) {
//         res.status(403).json({
//           success: false,
//           message: 'Access denied to resource',
//           code: 'RESOURCE_ACCESS_DENIED',
//         });
//         return;
//       }

//       next();
//     } catch (error) {
//       logger.error('Admin or ownership check error:', error);
//       res.status(500).json({
//         success: false,
//         message: 'Access check failed',
//         code: 'ACCESS_CHECK_FAILED',
//       });
//     }
//   };
// };

// Common permission middleware shortcuts

export const requireAdminOrOwnership = (resourceUserIdParam: string = 'userId') => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        });
        return;
      }

      // Check if user is admin or manager
      const isAdmin = req.user.roles.includes(RoleName.ADMIN) ||
        req.user.roles.includes(RoleName.MANAGER);

      if (isAdmin) {
        next();
        return;
      }

      // Get the resource ID from params
      const orderId = req.params.orderId;

      if (!orderId) {
        res.status(400).json({
          success: false,
          message: 'Order ID not provided',
          code: 'ORDER_ID_REQUIRED',
        });
        return;
      }

      // For sell orders, fetch from database to get the owner's userId
      const order = await prisma.sellOrder.findUnique({
        where: { id: orderId },
        select: { userId: true }
      });

      if (!order) {
        res.status(404).json({
          success: false,
          message: 'Order not found',
          code: 'ORDER_NOT_FOUND',
        });
        return;
      }

      // Check if current user owns this order
      if (req.user.userId !== order.userId) {
        res.status(403).json({
          success: false,
          message: 'Access denied to resource',
          code: 'RESOURCE_ACCESS_DENIED',
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Admin or ownership check error:', error);
      res.status(500).json({
        success: false,
        message: 'Access check failed',
        code: 'ACCESS_CHECK_FAILED',
      });
    }
  };
};

/**
 * Buy order ownership middleware - checks if user owns the buy order or is admin
 * FIX-06: Prevents IDOR on buy order endpoints
 */
export const requireBuyOrderOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED',
      });
      return;
    }

    // Admins and managers can access any order
    const isAdmin = req.user.roles.includes(RoleName.ADMIN) ||
      req.user.roles.includes(RoleName.MANAGER);

    if (isAdmin) {
      next();
      return;
    }

    const orderId = req.params.id;
    if (!orderId) {
      res.status(400).json({
        success: false,
        message: 'Order ID not provided',
        code: 'ORDER_ID_REQUIRED',
      });
      return;
    }

    // Fetch order to verify ownership
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { userId: true },
    });

    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order not found',
        code: 'ORDER_NOT_FOUND',
      });
      return;
    }

    // Check if requesting user is the order owner
    if (req.user.userId !== order.userId) {
      res.status(403).json({
        success: false,
        message: 'Access denied — you can only view your own orders',
        code: 'ORDER_ACCESS_DENIED',
      });
      return;
    }

    next();
  } catch (error) {
    logger.error('Buy order ownership check error:', error);
    res.status(500).json({
      success: false,
      message: 'Ownership check failed',
      code: 'OWNERSHIP_CHECK_FAILED',
    });
  }
};

export const requireUserRead = authorize(PERMISSIONS.USER_READ);
export const requireUserCreate = authorize(PERMISSIONS.USER_CREATE);
export const requireUserUpdate = authorize(PERMISSIONS.USER_UPDATE);
export const requireUserDelete = authorize(PERMISSIONS.USER_DELETE);
export const requireUserManageRoles = authorize(PERMISSIONS.USER_MANAGE_ROLES);

export const requireProductRead = authorize(PERMISSIONS.PRODUCT_READ);
export const requireProductCreate = authorize(PERMISSIONS.PRODUCT_CREATE);
export const requireProductUpdate = authorize(PERMISSIONS.PRODUCT_UPDATE);
export const requireProductDelete = authorize(PERMISSIONS.PRODUCT_DELETE);

export const requireOrderRead = authorize(PERMISSIONS.ORDER_READ);
export const requireOrderCreate = authorize(PERMISSIONS.ORDER_CREATE);
export const requireOrderUpdate = authorize(PERMISSIONS.ORDER_UPDATE);

export const requireContentRead = authorize(PERMISSIONS.CONTENT_READ);
export const requireContentCreate = authorize(PERMISSIONS.CONTENT_CREATE);
export const requireContentUpdate = authorize(PERMISSIONS.CONTENT_UPDATE);
export const requireContentDelete = authorize(PERMISSIONS.CONTENT_DELETE);

export const requireAdmin = requireRole([RoleName.ADMIN, RoleName.MANAGER]);
export const requireStaff = requireRole([RoleName.STAFF, RoleName.ADMIN, RoleName.MANAGER]);
export const requireCustomer = requireRole([RoleName.CUSTOMER, RoleName.STAFF, RoleName.ADMIN, RoleName.MANAGER]);