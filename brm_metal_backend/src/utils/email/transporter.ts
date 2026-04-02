import nodemailer from 'nodemailer';
import { config } from '@/config';
import { logger } from '@/config/logger';

// Create reusable transporter object using the default SMTP transport
const transporter = nodemailer.createTransport({
  host: config.email.smtp.host,
  port: config.email.smtp.port,
  secure: config.email.smtp.port === 465, // true for 465, false for other ports
  auth: {
    user: config.email.smtp.user,
    pass: config.email.smtp.pass,
  },
});

/**
 * Verify SMTP connection configuration
 */
export const verifyEmailConnection = async (): Promise<boolean> => {
  try {
    await transporter.verify();
    logger.info('Email service is ready to send messages');
    return true;
  } catch (error) {
    logger.error('Email service configuration error:', error);
    return false;
  }
};

/**
 * Send email using the configured transporter
 */
export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  text?: string,
): Promise<any> => {
  try {
    const info = await transporter.sendMail({
      from: config.email.from, // sender address
      to, // list of receivers
      subject, // Subject line
      text: text || html.replace(/<[^>]*>?/gm, ''), // plain text body
      html, // html body
    });

    logger.info(`Email sent: ${info.messageId} to ${to}`);
    return info;
  } catch (error) {
    logger.error(`Error sending email to ${to}:`, error);
    throw error;
  }
};

export default transporter;
