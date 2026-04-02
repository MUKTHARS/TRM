import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { logger } from '@/config/logger';

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

/**
 * Validation middleware factory
 */
export const validate = (schema: Joi.ObjectSchema, source: 'body' | 'params' | 'query' = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const dataToValidate = req[source];

      const { error, value } = schema.validate(dataToValidate, {
        abortEarly: false, // Return all validation errors
        stripUnknown: true, // Remove unknown fields
        convert: true, // Convert types when possible
      });

      if (error) {
        const validationErrors: ValidationError[] = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
          value: detail.context?.value,
        }));

        logger.warn('Validation failed:', {
          source,
          errors: validationErrors,
          originalData: dataToValidate,
        });

        res.status(400).json({
          success: false,
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          errors: validationErrors,
        });
        return;
      }

      // Replace the original data with validated and sanitized data
      req[source] = value;
      next();
    } catch (error) {
      logger.error('Validation middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Validation processing failed',
        code: 'VALIDATION_PROCESSING_ERROR',
      });
    }
  };
};

/**
 * Body validation middleware
 */
export const validateBody = (schema: Joi.ObjectSchema) => validate(schema, 'body');

/**
 * Params validation middleware
 */
export const validateParams = (schema: Joi.ObjectSchema) => validate(schema, 'params');

/**
 * Query validation middleware
 */
export const validateQuery = (schema: Joi.ObjectSchema) => validate(schema, 'query');

/**
 * Multiple validation middleware - validates multiple sources
 */
export const validateMultiple = (validations: {
  body?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
  query?: Joi.ObjectSchema;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const errors: ValidationError[] = [];
      const validatedData: any = {};

      // Validate each source
      for (const [source, schema] of Object.entries(validations)) {
        if (schema) {
          const dataToValidate = req[source as keyof Request];
          const { error, value } = schema.validate(dataToValidate, {
            abortEarly: false,
            stripUnknown: true,
            convert: true,
          });

          if (error) {
            const sourceErrors: ValidationError[] = error.details.map(detail => ({
              field: `${source}.${detail.path.join('.')}`,
              message: detail.message,
              value: detail.context?.value,
            }));
            errors.push(...sourceErrors);
          } else {
            validatedData[source] = value;
          }
        }
      }

      if (errors.length > 0) {
        logger.warn('Multiple validation failed:', {
          errors,
          originalData: {
            body: req.body,
            params: req.params,
            query: req.query,
          },
        });

        res.status(400).json({
          success: false,
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          errors,
        });
        return;
      }

      // Replace original data with validated data
      Object.keys(validatedData).forEach(source => {
        (req as any)[source] = validatedData[source];
      });

      next();
    } catch (error) {
      logger.error('Multiple validation middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Validation processing failed',
        code: 'VALIDATION_PROCESSING_ERROR',
      });
    }
  };
};

/**
 * Custom validation function for complex validations
 */
export const customValidate = (
  validationFn: (req: Request) => Promise<ValidationError[]> | ValidationError[],
) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = await validationFn(req);

      if (errors.length > 0) {
        logger.warn('Custom validation failed:', {
          errors,
          url: req.url,
          method: req.method,
        });

        res.status(400).json({
          success: false,
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          errors,
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Custom validation middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Validation processing failed',
        code: 'VALIDATION_PROCESSING_ERROR',
      });
    }
  };
};

/**
 * File upload validation middleware
 */
export const validateFileUpload = (options: {
  maxSize?: number;
  allowedMimeTypes?: string[];
  required?: boolean;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { maxSize = 5 * 1024 * 1024, allowedMimeTypes = [], required = false } = options;
      const file = req.file;
      const errors: ValidationError[] = [];

      if (required && !file) {
        errors.push({
          field: 'file',
          message: 'File is required',
        });
      }

      if (file) {
        // Check file size
        if (file.size > maxSize) {
          errors.push({
            field: 'file',
            message: `File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`,
            value: `${Math.round(file.size / 1024 / 1024)}MB`,
          });
        }

        // Check MIME type
        if (allowedMimeTypes.length > 0 && !allowedMimeTypes.includes(file.mimetype)) {
          errors.push({
            field: 'file',
            message: `File type not allowed. Allowed types: ${allowedMimeTypes.join(', ')}`,
            value: file.mimetype,
          });
        }
      }

      if (errors.length > 0) {
        logger.warn('File upload validation failed:', {
          errors,
          file: file ? {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
          } : null,
        });

        res.status(400).json({
          success: false,
          message: 'File validation failed',
          code: 'FILE_VALIDATION_ERROR',
          errors,
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('File upload validation middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'File validation processing failed',
        code: 'FILE_VALIDATION_PROCESSING_ERROR',
      });
    }
  };
};