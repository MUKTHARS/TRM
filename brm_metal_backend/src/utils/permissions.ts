import { RoleName } from '@prisma/client';
import { Permission, RolePermissions } from '@/types/auth';

// Define all available permissions
export const PERMISSIONS = {
  // User management
  USER_READ: { resource: 'user', action: 'read' },
  USER_CREATE: { resource: 'user', action: 'create' },
  USER_UPDATE: { resource: 'user', action: 'update' },
  USER_DELETE: { resource: 'user', action: 'delete' },
  USER_MANAGE_ROLES: { resource: 'user', action: 'manage_roles' },

  // Product management
  PRODUCT_READ: { resource: 'product', action: 'read' },
  PRODUCT_CREATE: { resource: 'product', action: 'create' },
  PRODUCT_UPDATE: { resource: 'product', action: 'update' },
  PRODUCT_DELETE: { resource: 'product', action: 'delete' },
  PRODUCT_MANAGE_INVENTORY: { resource: 'product', action: 'manage_inventory' },

  // Order management
  ORDER_READ: { resource: 'order', action: 'read' },
  ORDER_CREATE: { resource: 'order', action: 'create' },
  ORDER_UPDATE: { resource: 'order', action: 'update' },
  ORDER_DELETE: { resource: 'order', action: 'delete' },
  ORDER_MANAGE_STATUS: { resource: 'order', action: 'manage_status' },

  // Payment management
  PAYMENT_READ: { resource: 'payment', action: 'read' },
  PAYMENT_PROCESS: { resource: 'payment', action: 'process' },
  PAYMENT_REFUND: { resource: 'payment', action: 'refund' },

  // Content management
  CONTENT_READ: { resource: 'content', action: 'read' },
  CONTENT_CREATE: { resource: 'content', action: 'create' },
  CONTENT_UPDATE: { resource: 'content', action: 'update' },
  CONTENT_DELETE: { resource: 'content', action: 'delete' },
  CONTENT_PUBLISH: { resource: 'content', action: 'publish' },

  // Pricing management
  PRICING_READ: { resource: 'pricing', action: 'read' },
  PRICING_UPDATE: { resource: 'pricing', action: 'update' },

  // Analytics and reports
  ANALYTICS_READ: { resource: 'analytics', action: 'read' },
  REPORTS_READ: { resource: 'reports', action: 'read' },
  REPORTS_EXPORT: { resource: 'reports', action: 'export' },

  // System administration
  SYSTEM_ADMIN: { resource: 'system', action: 'admin' },
  SYSTEM_BACKUP: { resource: 'system', action: 'backup' },
  SYSTEM_LOGS: { resource: 'system', action: 'logs' },
} as const;

// Define role-based permissions
export const ROLE_PERMISSIONS: RolePermissions = {
  [RoleName.GUEST]: [
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.CONTENT_READ,
    PERMISSIONS.PRICING_READ,
  ],

  [RoleName.CUSTOMER]: [
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.CONTENT_READ,
    PERMISSIONS.PRICING_READ,
    PERMISSIONS.ORDER_READ,
    PERMISSIONS.ORDER_CREATE,
    PERMISSIONS.PAYMENT_PROCESS,
    PERMISSIONS.USER_READ, // Own profile only
    PERMISSIONS.USER_UPDATE, // Own profile only
  ],

  [RoleName.STAFF]: [
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.PRODUCT_MANAGE_INVENTORY,
    PERMISSIONS.CONTENT_READ,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_UPDATE,
    PERMISSIONS.PRICING_READ,
    PERMISSIONS.ORDER_READ,
    PERMISSIONS.ORDER_UPDATE,
    PERMISSIONS.ORDER_MANAGE_STATUS,
    PERMISSIONS.PAYMENT_READ,
    PERMISSIONS.USER_READ,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.REPORTS_READ,
  ],

  [RoleName.ADMIN]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.USER_MANAGE_ROLES,
    PERMISSIONS.PRODUCT_READ,
    PERMISSIONS.PRODUCT_CREATE,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.PRODUCT_DELETE,
    PERMISSIONS.PRODUCT_MANAGE_INVENTORY,
    PERMISSIONS.ORDER_READ,
    PERMISSIONS.ORDER_CREATE,
    PERMISSIONS.ORDER_UPDATE,
    PERMISSIONS.ORDER_DELETE,
    PERMISSIONS.ORDER_MANAGE_STATUS,
    PERMISSIONS.PAYMENT_READ,
    PERMISSIONS.PAYMENT_PROCESS,
    PERMISSIONS.PAYMENT_REFUND,
    PERMISSIONS.CONTENT_READ,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_UPDATE,
    PERMISSIONS.CONTENT_DELETE,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.PRICING_READ,
    PERMISSIONS.PRICING_UPDATE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.REPORTS_EXPORT,
  ],

  [RoleName.MANAGER]: [],


};

// Assign MANAGER permissions after ROLE_PERMISSIONS is defined to avoid temporal dead zone
ROLE_PERMISSIONS[RoleName.MANAGER] = [
  ...ROLE_PERMISSIONS[RoleName.ADMIN],
  PERMISSIONS.SYSTEM_ADMIN,
  PERMISSIONS.SYSTEM_BACKUP,
  PERMISSIONS.SYSTEM_LOGS,
];


export class PermissionService {
  /**
   * Check if a role has a specific permission
   */
  static hasPermission(roles: RoleName[], permission: Permission): boolean {
    return roles.some(role => {
      const rolePermissions = ROLE_PERMISSIONS[role] || [];
      return rolePermissions.some(p =>
        p.resource === permission.resource && p.action === permission.action,
      );
    });
  }

  /**
   * Check if a role has permission for a resource action
   */
  static hasResourcePermission(roles: RoleName[], resource: string, action: string): boolean {
    return this.hasPermission(roles, { resource, action });
  }

  /**
   * Get all permissions for given roles
   */
  static getPermissionsForRoles(roles: RoleName[]): Permission[] {
    const permissions = new Set<string>();
    const result: Permission[] = [];

    roles.forEach(role => {
      const rolePermissions = ROLE_PERMISSIONS[role] || [];
      rolePermissions.forEach(permission => {
        const key = `${permission.resource}:${permission.action}`;
        if (!permissions.has(key)) {
          permissions.add(key);
          result.push(permission);
        }
      });
    });

    return result;
  }

  /**
   * Check if user can access own resource
   */
  static canAccessOwnResource(userId: string, resourceUserId: string, roles: RoleName[]): boolean {
    // Admins and managers can access any resource
    if (roles.includes(RoleName.ADMIN) || roles.includes(RoleName.MANAGER)) {
      return true;
    }

    // Users can access their own resources
    return userId === resourceUserId;
  }

  /**
   * Filter permissions based on resource ownership
   */
  static filterOwnResourcePermissions(
    userId: string,
    resourceUserId: string,
    roles: RoleName[],
    requestedPermission: Permission,
  ): boolean {
    // Check if user has the permission
    if (!this.hasPermission(roles, requestedPermission)) {
      return false;
    }

    // For customer role, only allow access to own resources for user-related actions
    if (roles.includes(RoleName.CUSTOMER) && requestedPermission.resource === 'user') {
      return this.canAccessOwnResource(userId, resourceUserId, roles);
    }

    return true;
  }

  /**
   * Get minimum required role for a permission
   */
  static getMinimumRoleForPermission(permission: Permission): RoleName | null {
    const roleHierarchy = [RoleName.GUEST, RoleName.CUSTOMER, RoleName.STAFF, RoleName.ADMIN, RoleName.MANAGER];

    for (const role of roleHierarchy) {
      if (this.hasPermission([role], permission)) {
        return role;
      }
    }

    return null;
  }

  /**
   * Check if role is higher in hierarchy
   */
  static isHigherRole(role1: RoleName, role2: RoleName): boolean {
    const hierarchy = {
      [RoleName.GUEST]: 0,
      [RoleName.CUSTOMER]: 1,
      [RoleName.STAFF]: 2,
      [RoleName.ADMIN]: 3,
      [RoleName.MANAGER]: 4,
    };

    return hierarchy[role1] > hierarchy[role2];
  }
}