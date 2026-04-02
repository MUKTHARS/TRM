import { Response } from 'express';
import { logger } from '@/config/logger';

/**
 * Standard API Response Wrapper
 */
export class ApiResponse {
    /**
     * Send success response (200 OK)
     */
    static success(res: Response, data: any = null, message: string = 'Success'): void {
        res.status(200).json({
            success: true,
            message,
            data,
        });
    }

    /**
     * Send created response (201 Created)
     */
    static created(res: Response, data: any = null, message: string = 'Created successfully'): void {
        res.status(201).json({
            success: true,
            message,
            data,
        });
    }

    /**
     * Send error response
     * @param code - Optional machine-readable code for client handling (e.g. EMAIL_NOT_VERIFIED, TOKEN_EXPIRED)
     */
    static error(res: Response, message: string = 'Internal Server Error', statusCode: number = 500, error: any = null, code?: string): void {
        if (statusCode === 500) {
            logger.error(`API Error: ${message}`, error);
        }

        // Serialize error so client gets a useful message (raw Error JSONifies to {})
        let serializedError: Record<string, unknown> | undefined;
        if (error != null) {
            const err = error as any;
            const msg = typeof err?.message === 'string' ? err.message : (typeof error === 'string' ? error : undefined);
            const prismaCode = err?.code;
            const prismaCause = err?.meta?.cause;
            serializedError = {
                ...(msg && { message: msg }),
                ...(prismaCode && { code: prismaCode }),
                ...(prismaCause && { cause: prismaCause }),
                ...(process.env.NODE_ENV === 'development' && err?.stack && { stack: err.stack }),
            };
        }
        // Never send empty error: {} — use top-level message or omit
        if (serializedError && Object.keys(serializedError).length === 0) {
            serializedError = { message };
        }
        const payload: Record<string, unknown> = {
            success: false,
            message,
            ...(code && { code }),
            ...(serializedError && Object.keys(serializedError).length > 0 && { error: serializedError }),
        };
        // Final safeguard: never send error: {}
        if (payload.error && typeof payload.error === 'object' && Object.keys(payload.error as object).length === 0) {
            (payload as any).error = { message };
        }
        res.status(statusCode).json(payload);
    }

    /**
     * Send not found response (404)
     */
    static notFound(res: Response, message: string = 'Resource not found', code: string = 'NOT_FOUND'): void {
        this.error(res, message, 404, null, code);
    }

    /**
     * Send bad request response (400)
     */
    static badRequest(res: Response, message: string = 'Bad Request', errors: any = null, code: string = 'BAD_REQUEST'): void {
        this.error(res, message, 400, errors, code);
    }

    /**
     * Send unauthorized response (401)
     */
    static unauthorized(res: Response, message: string = 'Unauthorized', code: string = 'UNAUTHORIZED'): void {
        this.error(res, message, 401, null, code);
    }

    /**
     * Send forbidden response (403)
     */
    static forbidden(res: Response, message: string = 'Forbidden', code: string = 'FORBIDDEN'): void {
        this.error(res, message, 403, null, code);
    }
}
