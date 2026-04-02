/**
 * FIX-23: Global error handler middleware for Express.
 * Catches all unhandled errors and returns structured JSON responses.
 * Must be registered AFTER all routes.
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '@/config/logger';
import { AppError } from '@/errors/AppError';

export const globalErrorHandler = (
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction,
): void => {
    // Log the error
    if (err instanceof AppError && err.isOperational) {
        logger.warn(`Operational error: ${err.code} - ${err.message}`);
    } else {
        logger.error('Unhandled error:', err);
    }

    // Handle typed AppError instances
    if (err instanceof AppError) {
        const response: Record<string, any> = {
            success: false,
            message: err.message,
            code: err.code,
        };

        // Include validation errors if present
        if ('errors' in err && Array.isArray((err as any).errors)) {
            response.errors = (err as any).errors;
        }

        res.status(err.statusCode).json(response);
        return;
    }

    // Handle Prisma errors
    if (err.name === 'PrismaClientKnownRequestError') {
        const prismaErr = err as any;
        switch (prismaErr.code) {
            case 'P2002':
                res.status(409).json({
                    success: false,
                    message: 'A record with this data already exists',
                    code: 'DUPLICATE_RECORD',
                });
                return;
            case 'P2025':
                res.status(404).json({
                    success: false,
                    message: 'Record not found',
                    code: 'NOT_FOUND',
                });
                return;
            default:
                break;
        }
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        res.status(401).json({
            success: false,
            message: 'Invalid token',
            code: 'INVALID_TOKEN',
        });
        return;
    }

    if (err.name === 'TokenExpiredError') {
        res.status(401).json({
            success: false,
            message: 'Token expired',
            code: 'TOKEN_EXPIRED',
        });
        return;
    }

    // Handle validation errors (Joi)
    if (err.name === 'ValidationError') {
        res.status(400).json({
            success: false,
            message: err.message,
            code: 'VALIDATION_ERROR',
        });
        return;
    }

    // Default: Internal server error
    // Don't expose internal error details in production
    const isDev = process.env.NODE_ENV === 'development';
    res.status(500).json({
        success: false,
        message: isDev ? err.message : 'Internal server error',
        code: 'INTERNAL_ERROR',
        ...(isDev && { stack: err.stack }),
    });
};
