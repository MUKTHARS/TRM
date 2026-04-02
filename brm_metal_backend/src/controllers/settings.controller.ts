import { Request, Response } from 'express';
import { SettingsService } from '@/services/settings.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';

export class SettingsController {
  /**
   * Get all settings
   */
  static async getAllSettings(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const category = req.query.category as string;
      const settings = await SettingsService.getAllSettings(category);
      ApiResponse.success(res, { settings }, 'Settings retrieved successfully');
    } catch (error) {
      logger.error('Get all settings controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve settings', 500, error);
    }
  }

  /**
   * Get setting by key
   */
  static async getSetting(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { key } = req.params;
      const value = await SettingsService.getSetting(key);

      if (value === null) {
        ApiResponse.notFound(res, 'Setting not found');
        return;
      }

      ApiResponse.success(res, { key, value }, 'Setting retrieved successfully');
    } catch (error) {
      logger.error('Get setting controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve setting', 500, error);
    }
  }

  /**
   * Create or update setting
   */
  static async upsertSetting(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { key, value, category, dataType, description, isEncrypted } = req.body;

      if (!key || value === undefined) {
        ApiResponse.badRequest(res, 'Key and value are required');
        return;
      }

      await SettingsService.upsertSetting({
        key,
        value: String(value),
        category,
        dataType,
        description,
        isEncrypted,
      }, req.user.userId);

      ApiResponse.success(res, null, 'Setting updated successfully');
    } catch (error) {
      logger.error('Upsert setting controller error:', error);
      ApiResponse.error(res, 'Failed to update setting', 500, error);
    }
  }

  /**
   * Update multiple settings
   */
  static async updateSettings(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { settings } = req.body;

      if (!Array.isArray(settings)) {
        ApiResponse.badRequest(res, 'Settings must be an array');
        return;
      }

      await SettingsService.updateSettings(settings, req.user.userId);
      ApiResponse.success(res, null, 'Settings updated successfully');
    } catch (error) {
      logger.error('Update settings controller error:', error);
      ApiResponse.error(res, 'Failed to update settings', 500, error);
    }
  }

  /**
   * Delete setting
   */
  static async deleteSetting(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const { key } = req.params;
      await SettingsService.deleteSetting(key, req.user.userId);
      ApiResponse.success(res, null, 'Setting deleted successfully');
    } catch (error) {
      logger.error('Delete setting controller error:', error);
      ApiResponse.error(res, 'Failed to delete setting', 500, error);
    }
  }

  /**
   * Get email configuration
   */
  static async getEmailConfig(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const config = await SettingsService.getEmailConfig();
      ApiResponse.success(res, { config }, 'Email configuration retrieved successfully');
    } catch (error) {
      logger.error('Get email config controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve email configuration', 500, error);
    }
  }

  /**
   * Update email configuration
   */
  static async updateEmailConfig(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponse.unauthorized(res, 'Authentication required');
        return;
      }

      const config = req.body;
      await SettingsService.updateEmailConfig(config, req.user.userId);
      ApiResponse.success(res, null, 'Email configuration updated successfully');
    } catch (error) {
      logger.error('Update email config controller error:', error);
      ApiResponse.error(res, 'Failed to update email configuration', 500, error);
    }
  }
}

