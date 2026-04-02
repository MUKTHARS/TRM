import { Request, Response, NextFunction } from 'express';

/**
 * Static API key auth for bot/chatbot integrations.
 * Validates the x-api-key header against BOT_API_KEY env var.
 */
export const botAuth = (req: Request, res: Response, next: NextFunction): void => {
  const apiKey = req.headers['x-api-key'] as string;
  const expected = process.env.BOT_API_KEY;

  if (!expected) {
    res.status(500).json({ success: false, message: 'Bot API key not configured on server' });
    return;
  }

  if (!apiKey || apiKey !== expected) {
    res.status(401).json({ success: false, message: 'Invalid or missing API key', code: 'UNAUTHORIZED' });
    return;
  }

  next();
};
