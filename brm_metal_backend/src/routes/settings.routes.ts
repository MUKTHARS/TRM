import { Router } from 'express';
import { SettingsController } from '@/controllers/settings.controller';
import { authenticate, requireAdmin } from '@/middleware/auth';

const router = Router();

/**
 * @route   GET /api/v1/settings
 * @desc    Get all settings (optionally filtered by category)
 * @access  Private (Admin only)
 */
router.get('/', authenticate, requireAdmin, SettingsController.getAllSettings);

/**
 * @route   GET /api/v1/settings/:key
 * @desc    Get setting by key
 * @access  Private (Admin only)
 */
router.get('/:key', authenticate, requireAdmin, SettingsController.getSetting);

/**
 * @route   PUT /api/v1/settings/:key
 * @desc    Create or update setting
 * @access  Private (Admin only)
 */
router.put('/:key', authenticate, requireAdmin, SettingsController.upsertSetting);

/**
 * @route   PUT /api/v1/settings
 * @desc    Update multiple settings
 * @access  Private (Admin only)
 */
router.put('/', authenticate, requireAdmin, SettingsController.updateSettings);

/**
 * @route   DELETE /api/v1/settings/:key
 * @desc    Delete setting
 * @access  Private (Admin only)
 */
router.delete('/:key', authenticate, requireAdmin, SettingsController.deleteSetting);

/**
 * @route   GET /api/v1/settings/email/config
 * @desc    Get email configuration
 * @access  Private (Admin only)
 */
router.get('/email/config', authenticate, requireAdmin, SettingsController.getEmailConfig);

/**
 * @route   PUT /api/v1/settings/email/config
 * @desc    Update email configuration
 * @access  Private (Admin only)
 */
router.put('/email/config', authenticate, requireAdmin, SettingsController.updateEmailConfig);

export default router;

