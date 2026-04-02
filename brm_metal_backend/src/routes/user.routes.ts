
import { Router } from 'express';
import { UserController } from '@/controllers/user.controller';
import {
  authenticate,
  requireAdmin,
  requireUserRead,
  requireUserCreate,
  requireUserUpdate,
  requireUserDelete,
  requireUserManageRoles,
  requireAdminOrOwnership,
} from '@/middleware/auth';
import { validateBody, validateParams, validateQuery } from '@/middleware/validation';
import {
  updateUserProfileSchema,
  userIdParamSchema,
  assignRoleSchema,
  updateUserRoleSchema,
  userListQuerySchema,
  createUserSchema,
  updateUserSchema,
} from '@/validators/user.validator';
import { AuditService } from '@/services/audit.service';

const router = Router();

// Audit log for user creation
router.post('/', validateBody(createUserSchema), authenticate, async (req, res, next) => {
  await AuditService.createAuditLog({
    userId: req.user?.userId || 'anonymous',
    action: 'USER_CREATE_ATTEMPT',
    resource: 'user',
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    details: { route: '/user', method: req.method },
  });
  next();
}, UserController.createUser);
// Audit log for user update
router.put('/:id', validateBody(updateUserSchema), authenticate, async (req, res, next) => {
  await AuditService.createAuditLog({
    userId: req.user?.userId || 'anonymous',
    action: 'USER_UPDATE_ATTEMPT',
    resource: 'user',
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    details: { route: '/user/:id', method: req.method, userId: req.params.id },
  });
  next();
}, UserController.updateUser);
// Audit log for user deletion
router.delete('/:id', authenticate, async (req, res, next) => {
  await AuditService.createAuditLog({
    userId: req.user?.userId || 'anonymous',
    action: 'USER_DELETE_ATTEMPT',
    resource: 'user',
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    details: { route: '/user/:id', method: req.method, userId: req.params.id },
  });
  next();
}, UserController.deleteUser);

/**
 * @route   GET /api/v1/users/profile
 * @desc    Get current user's profile
 * @access  Private
 */
router.get('/profile', authenticate, UserController.getProfile);

/**
 * @route   PUT /api/v1/users/profile
 * @desc    Update current user's profile
 * @access  Private
 */
router.put(
  '/profile',
  authenticate,
  validateBody(updateUserProfileSchema),
  UserController.updateProfile,
);

/**
 * @route   GET /api/v1/users/:userId
 * @desc    Get user by ID (Admin or own profile)
 * @access  Private
 */
router.get(
  '/:userId',
  authenticate,
  validateParams(userIdParamSchema),
  requireAdminOrOwnership('userId'),
  async (req, res, next) => {
    // Audit log: authorization event
    await AuditService.createAuditLog({
      userId: req.user?.userId || 'anonymous',
      action: 'AUTHZ_CHECK',
      resource: 'user',
      resourceId: req.params.userId,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      details: { route: '/users/:userId', method: req.method },
    });
    next();
  },
  UserController.getOwnProfile,
);

/**
 * @route   PUT /api/v1/users/:userId
 * @desc    Update user by ID (Admin or own profile)
 * @access  Private
 */
router.put(
  '/:userId',
  authenticate,
  validateParams(userIdParamSchema),
  validateBody(updateUserProfileSchema),
  requireAdminOrOwnership('userId'),
  UserController.updateOwnProfile,
);

// Admin-only routes
/**
 * @route   GET /api/v1/users
 * @desc    Get users list (Admin only)
 * @access  Private (Admin)
 */
router.get(
  '/',
  authenticate,
  requireUserRead,
  validateQuery(userListQuerySchema),
  UserController.getUsersList,
);

/**
 * @route   POST /api/v1/users
 * @desc    Create new user (Admin only)
 * @access  Private (Admin)
 */
router.post(
  '/',
  authenticate,
  requireUserCreate,
  validateBody(createUserSchema),
  UserController.createUser,
);

/**
 * @route   GET /api/v1/users/admin/:userId
 * @desc    Get user by ID (Admin only)
 * @access  Private (Admin)
 */
router.get(
  '/admin/:userId',
  authenticate,
  requireUserRead,
  validateParams(userIdParamSchema),
  UserController.getUserById,
);

/**
 * @route   PUT /api/v1/users/admin/:userId
 * @desc    Update user by ID (Admin only)
 * @access  Private (Admin)
 */
router.put(
  '/admin/:userId',
  authenticate,
  requireUserUpdate,
  validateParams(userIdParamSchema),
  validateBody(updateUserSchema),
  UserController.updateUser,
);

/**
 * @route   DELETE /api/v1/users/admin/:userId
 * @desc    Delete user by ID (Admin only)
 * @access  Private (Admin)
 */
router.delete(
  '/admin/:userId',
  authenticate,
  requireUserDelete,
  validateParams(userIdParamSchema),
  UserController.deleteUser,
);

/**
 * @route   POST /api/v1/users/:userId/roles
 * @desc    Assign role to user (Admin only)
 * @access  Private (Admin)
 */
router.post(
  '/:userId/roles',
  authenticate,
  requireUserManageRoles,
  validateParams(userIdParamSchema),
  validateBody(assignRoleSchema),
  UserController.assignRole,
);

/**
 * @route   PUT /api/v1/users/:userId/role
 * @desc    Update user role (Admin only)
 * @access  Private (Admin)
 */
router.put(
  '/:userId/role',
  authenticate,
  requireUserManageRoles,
  validateParams(userIdParamSchema),
  validateBody(updateUserRoleSchema),
  UserController.updateUserRole,
);

export default router;