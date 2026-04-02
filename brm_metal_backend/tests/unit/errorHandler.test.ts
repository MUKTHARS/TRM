import { Request, Response } from 'express';

// Mock logger before importing the module
jest.mock('@/config/logger', () => ({
    logger: {
        error: jest.fn(),
        warn: jest.fn(),
        info: jest.fn(),
    },
}));

import { errorHandler, notFoundHandler, AppError } from '@/middleware/error';

// Helper to create mock Express objects
function createMockReq(overrides: Partial<Request> = {}): Request {
    return {
        url: '/test',
        method: 'GET',
        ip: '127.0.0.1',
        get: jest.fn().mockReturnValue('test-agent'),
        body: {},
        query: {},
        params: {},
        originalUrl: '/api/v1/test',
        ...overrides,
    } as unknown as Request;
}

function createMockRes(): Response & { _status: number; _json: any } {
    const res: any = {
        _status: 0,
        _json: null,
        status: jest.fn().mockImplementation(function (this: any, code: number) {
            this._status = code;
            return this;
        }),
        json: jest.fn().mockImplementation(function (this: any, data: any) {
            this._json = data;
            return this;
        }),
    };
    return res;
}

describe('Error Handler Middleware (FIX-23)', () => {
    const nextFn = jest.fn();

    beforeEach(() => {
        process.env.NODE_ENV = 'test';
    });

    it('should handle AppError with correct status code', () => {
        const error = new AppError('Not found', 404, 'NOT_FOUND');
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._status).toBe(404);
        expect(res._json.success).toBe(false);
        expect(res._json.code).toBe('NOT_FOUND');
        expect(res._json.message).toBe('Not found');
    });

    it('should handle ValidationError', () => {
        const error = new Error('Validation failed') as any;
        error.name = 'ValidationError';
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._status).toBe(400);
        expect(res._json.code).toBe('VALIDATION_ERROR');
    });

    it('should handle JsonWebTokenError', () => {
        const error = new Error('jwt malformed') as any;
        error.name = 'JsonWebTokenError';
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._status).toBe(401);
        expect(res._json.code).toBe('INVALID_TOKEN');
    });

    it('should handle TokenExpiredError', () => {
        const error = new Error('jwt expired') as any;
        error.name = 'TokenExpiredError';
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._status).toBe(401);
        expect(res._json.code).toBe('TOKEN_EXPIRED');
    });

    it('should handle Prisma P2002 (duplicate record)', () => {
        const error = new Error('Unique constraint failed') as any;
        error.name = 'PrismaClientKnownRequestError';
        error.code = 'P2002';
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._status).toBe(409);
        expect(res._json.code).toBe('DUPLICATE_RECORD');
    });

    it('should handle Prisma P2025 (not found)', () => {
        const error = new Error('Record not found') as any;
        error.name = 'PrismaClientKnownRequestError';
        error.code = 'P2025';
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._status).toBe(404);
        expect(res._json.code).toBe('NOT_FOUND');
    });

    it('should hide error details in production for 500 errors', () => {
        process.env.NODE_ENV = 'production';
        const error = new Error('Database connection pool exhausted') as any;
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._status).toBe(500);
        expect(res._json.message).toBe('Internal server error');
        expect(res._json.stack).toBeUndefined();
    });

    it('should include stack trace in development', () => {
        process.env.NODE_ENV = 'development';
        const error = new Error('Debug error') as any;
        const req = createMockReq();
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        expect(res._json.stack).toBeDefined();
    });

    it('should redact sensitive fields in request body', () => {
        const { logger } = require('@/config/logger');
        const error = new Error('test') as any;
        const req = createMockReq({
            body: {
                email: 'user@example.com',
                password: 'secret123',
                otp: '123456',
                name: 'Test User',
            },
        });
        const res = createMockRes();

        errorHandler(error, req, res, nextFn);

        const logCall = logger.error.mock.calls[0];
        const loggedBody = logCall[1].body;
        expect(loggedBody.email).toBe('user@example.com');
        expect(loggedBody.password).toBe('[REDACTED]');
        expect(loggedBody.otp).toBe('[REDACTED]');
        expect(loggedBody.name).toBe('Test User');
    });
});

describe('notFoundHandler', () => {
    it('should pass 404 AppError to next', () => {
        const req = createMockReq({ originalUrl: '/api/v1/nonexistent' });
        const res = createMockRes() as unknown as Response;
        const next = jest.fn();

        notFoundHandler(req, res, next);

        expect(next).toHaveBeenCalledWith(expect.any(AppError));
        const passedError = next.mock.calls[0][0] as AppError;
        expect(passedError.statusCode).toBe(404);
        expect(passedError.code).toBe('ROUTE_NOT_FOUND');
        expect(passedError.message).toContain('/api/v1/nonexistent');
    });
});
