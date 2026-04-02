import { AppError, NotFoundError, ForbiddenError, ValidationError, UnauthorizedError, ConflictError } from '@/errors/AppError';

describe('AppError Classes (FIX-22)', () => {
    describe('AppError base class', () => {
        it('should create error with status code and error code', () => {
            const error = new AppError('Something went wrong', 500, 'INTERNAL_ERROR');
            expect(error.message).toBe('Something went wrong');
            expect(error.statusCode).toBe(500);
            expect(error.code).toBe('INTERNAL_ERROR');
            expect(error.isOperational).toBe(true);
            expect(error).toBeInstanceOf(Error);
        });

        it('should allow marking as non-operational', () => {
            const error = new AppError('Fatal', 500, 'FATAL', false);
            expect(error.isOperational).toBe(false);
        });
    });

    describe('NotFoundError', () => {
        it('should default to 404 with NOT_FOUND code', () => {
            const error = new NotFoundError('Order');
            expect(error.statusCode).toBe(404);
            expect(error.code).toBe('NOT_FOUND');
            expect(error.message).toBe('Order not found');
        });

        it('should include ID in message when provided', () => {
            const error = new NotFoundError('Order', 'abc-123');
            expect(error.message).toBe("Order with ID 'abc-123' not found");
        });
    });

    describe('ForbiddenError', () => {
        it('should default to 403', () => {
            const error = new ForbiddenError();
            expect(error.statusCode).toBe(403);
            expect(error.code).toBe('FORBIDDEN');
            expect(error.message).toBe('Access denied');
        });
    });

    describe('ValidationError', () => {
        it('should carry field-level errors', () => {
            const error = new ValidationError('Invalid input', [
                { field: 'email', message: 'Required' },
                { field: 'name', message: 'Too short' },
            ]);
            expect(error.statusCode).toBe(400);
            expect(error.errors).toHaveLength(2);
            expect(error.errors[0].field).toBe('email');
        });
    });

    describe('UnauthorizedError', () => {
        it('should default to 401', () => {
            const error = new UnauthorizedError();
            expect(error.statusCode).toBe(401);
            expect(error.code).toBe('UNAUTHORIZED');
        });
    });

    describe('ConflictError', () => {
        it('should default to 409', () => {
            const error = new ConflictError('Email already exists');
            expect(error.statusCode).toBe(409);
            expect(error.code).toBe('CONFLICT');
        });
    });
});
