import { prisma } from '@/config/database';
import { logger } from '@/config/logger';

export interface SettingData {
  key: string;
  value: string;
  category?: string;
  dataType?: string;
  description?: string;
  isEncrypted?: boolean;
}

export interface SettingsByCategory {
  [category: string]: Array<{
    key: string;
    value: string;
    dataType: string;
    description?: string;
    isEncrypted: boolean;
  }>;
}

export class SettingsService {
  /**
   * Get setting by key
   */
  static async getSetting(key: string): Promise<string | null> {
    try {
      const setting = await prisma.setting.findUnique({
        where: { key, deletedAt: null },
      });

      return setting ? setting.value : null;
    } catch (error) {
      logger.error('Error getting setting:', error);
      throw error;
    }
  }

  /**
   * Get all settings
   */
  static async getAllSettings(category?: string): Promise<SettingsByCategory> {
    try {
      const where: any = { deletedAt: null };
      if (category) {
        where.category = category;
      }

      const settings = await prisma.setting.findMany({
        where,
        orderBy: [{ category: 'asc' }, { key: 'asc' }],
      });

      const grouped: SettingsByCategory = {};
      settings.forEach(setting => {
        if (!grouped[setting.category]) {
          grouped[setting.category] = [];
        }
        grouped[setting.category].push({
          key: setting.key,
          value: setting.value,
          dataType: setting.dataType,
          description: setting.description || undefined,
          isEncrypted: setting.isEncrypted,
        });
      });

      return grouped;
    } catch (error) {
      logger.error('Error getting all settings:', error);
      throw error;
    }
  }

  /**
   * Create or update setting
   */
  static async upsertSetting(
    settingData: SettingData,
    actorId?: string,
  ): Promise<void> {
    try {
      await prisma.setting.upsert({
        where: { key: settingData.key },
        update: {
          value: settingData.value,
          category: settingData.category || 'general',
          dataType: settingData.dataType || 'string',
          description: settingData.description,
          isEncrypted: settingData.isEncrypted || false,
          updatedBy: actorId,
        },
        create: {
          key: settingData.key,
          value: settingData.value,
          category: settingData.category || 'general',
          dataType: settingData.dataType || 'string',
          description: settingData.description,
          isEncrypted: settingData.isEncrypted || false,
          createdBy: actorId,
        },
      });

      logger.info(`Setting upserted: ${settingData.key}`);
    } catch (error) {
      logger.error('Error upserting setting:', error);
      throw error;
    }
  }

  /**
   * Update multiple settings
   */
  static async updateSettings(
    settings: SettingData[],
    actorId?: string,
  ): Promise<void> {
    try {
      await prisma.$transaction(
        settings.map(setting =>
          prisma.setting.upsert({
            where: { key: setting.key },
            update: {
              value: setting.value,
              category: setting.category || 'general',
              dataType: setting.dataType || 'string',
              description: setting.description,
              isEncrypted: setting.isEncrypted || false,
              updatedBy: actorId,
            },
            create: {
              key: setting.key,
              value: setting.value,
              category: setting.category || 'general',
              dataType: setting.dataType || 'string',
              description: setting.description,
              isEncrypted: setting.isEncrypted || false,
              createdBy: actorId,
            },
          }),
        ),
      );

      logger.info(`Updated ${settings.length} settings`);
    } catch (error) {
      logger.error('Error updating settings:', error);
      throw error;
    }
  }

  /**
   * Delete setting
   */
  static async deleteSetting(key: string, actorId?: string): Promise<void> {
    try {
      await prisma.setting.update({
        where: { key },
        data: {
          deletedAt: new Date(),
          updatedBy: actorId,
        },
      });

      logger.info(`Setting deleted: ${key}`);
    } catch (error) {
      logger.error('Error deleting setting:', error);
      throw error;
    }
  }

  /**
   * Get email configuration
   */
  static async getEmailConfig(): Promise<{
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpPass: string;
    fromEmail: string;
    fromName?: string;
  }> {
    try {
      const settings = await this.getAllSettings('email');
      const emailSettings = settings.email || [];

      const getValue = (key: string, defaultValue: string): string => {
        const setting = emailSettings.find(s => s.key === key);
        return setting ? setting.value : defaultValue;
      };

      return {
        smtpHost: getValue('smtp_host', process.env.SMTP_HOST || 'smtp.gmail.com'),
        smtpPort: parseInt(getValue('smtp_port', process.env.SMTP_PORT || '587'), 10),
        smtpUser: getValue('smtp_user', process.env.SMTP_USER || ''),
        smtpPass: getValue('smtp_pass', process.env.SMTP_PASS || ''),
        fromEmail: getValue('from_email', process.env.FROM_EMAIL || 'noreply@preciousmetals.com'),
        fromName: getValue('from_name', 'Precious Metals Platform'),
      };
    } catch (error) {
      logger.error('Error getting email config:', error);
      throw error;
    }
  }

  /**
   * Update email configuration
   */
  static async updateEmailConfig(
    config: {
      smtpHost?: string;
      smtpPort?: number;
      smtpUser?: string;
      smtpPass?: string;
      fromEmail?: string;
      fromName?: string;
    },
    actorId?: string,
  ): Promise<void> {
    try {
      const settings: SettingData[] = [];

      if (config.smtpHost !== undefined) {
        settings.push({
          key: 'smtp_host',
          value: config.smtpHost,
          category: 'email',
          dataType: 'string',
          description: 'SMTP server host',
        });
      }

      if (config.smtpPort !== undefined) {
        settings.push({
          key: 'smtp_port',
          value: String(config.smtpPort),
          category: 'email',
          dataType: 'number',
          description: 'SMTP server port',
        });
      }

      if (config.smtpUser !== undefined) {
        settings.push({
          key: 'smtp_user',
          value: config.smtpUser,
          category: 'email',
          dataType: 'string',
          description: 'SMTP username',
        });
      }

      if (config.smtpPass !== undefined) {
        settings.push({
          key: 'smtp_pass',
          value: config.smtpPass,
          category: 'email',
          dataType: 'string',
          description: 'SMTP password',
          isEncrypted: true,
        });
      }

      if (config.fromEmail !== undefined) {
        settings.push({
          key: 'from_email',
          value: config.fromEmail,
          category: 'email',
          dataType: 'string',
          description: 'Default from email address',
        });
      }

      if (config.fromName !== undefined) {
        settings.push({
          key: 'from_name',
          value: config.fromName,
          category: 'email',
          dataType: 'string',
          description: 'Default from name',
        });
      }

      await this.updateSettings(settings, actorId);
      logger.info('Email configuration updated');
    } catch (error) {
      logger.error('Error updating email config:', error);
      throw error;
    }
  }
}

