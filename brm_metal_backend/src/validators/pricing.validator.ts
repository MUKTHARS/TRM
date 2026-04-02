import Joi from 'joi';
import { MetalType } from '@prisma/client';

export const metalTypeParamSchema = Joi.object({
  metalType: Joi.string()
    .valid(...Object.values(MetalType))
    .required()
    .messages({
      'any.only': `Metal type must be one of: ${Object.values(MetalType).join(', ')}`,
      'any.required': 'Metal type is required',
    }),
});

export const priceHistoryQuerySchema = Joi.object({
  startDate: Joi.date()
    .iso()
    .optional()
    .messages({
      'date.format': 'Start date must be in ISO format',
    }),
  endDate: Joi.date()
    .iso()
    .optional()
    .messages({
      'date.format': 'End date must be in ISO format',
    }),
  interval: Joi.string()
    .valid('hour', 'day', 'week', 'month')
    .optional()
    .default('day')
    .messages({
      'any.only': 'Interval must be one of: hour, day, week, month',
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(1000)
    .optional()
    .default(100)
    .messages({
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must be at most 1000',
    }),
});

export const priceCalculatorSchema = Joi.object({
  metalType: Joi.string()
    .valid(...Object.values(MetalType))
    .required()
    .messages({
      'any.only': `Metal type must be one of: ${Object.values(MetalType).join(', ')}`,
      'any.required': 'Metal type is required',
    }),
  weight: Joi.number()
    .positive()
    .precision(4)
    .required()
    .messages({
      'number.positive': 'Weight must be a positive number',
      'any.required': 'Weight is required',
    }),
  purity: Joi.string()
    .max(20)
    .optional()
    .default('99.9%')
    .messages({
      'string.max': 'Purity must be less than 20 characters long',
    }),
  unit: Joi.string()
    .valid('oz', 'gram', 'kg')
    .optional()
    .default('oz')
    .messages({
      'any.only': 'Unit must be one of: oz, gram, kg',
    }),
});

export const scrapCalculatorSchema = Joi.object({
  metalType: Joi.string()
    .valid(...Object.values(MetalType))
    .required()
    .messages({
      'any.only': `Metal type must be one of: ${Object.values(MetalType).join(', ')}`,
      'any.required': 'Metal type is required',
    }),
  weight: Joi.number()
    .positive()
    .precision(4)
    .required()
    .messages({
      'number.positive': 'Weight must be a positive number',
      'any.required': 'Weight is required',
    }),
  purity: Joi.string()
    .max(20)
    .required()
    .messages({
      'string.max': 'Purity must be less than 20 characters long',
      'any.required': 'Purity is required',
    }),
  unit: Joi.string()
    .valid('oz', 'gram', 'kg')
    .optional()
    .default('oz')
    .messages({
      'any.only': 'Unit must be one of: oz, gram, kg',
    }),
  condition: Joi.string()
    .valid('excellent', 'good', 'fair', 'poor')
    .optional()
    .default('good')
    .messages({
      'any.only': 'Condition must be one of: excellent, good, fair, poor',
    }),
});

export const createPriceAlertSchema = Joi.object({
  metalType: Joi.string()
    .valid(...Object.values(MetalType))
    .required()
    .messages({
      'any.only': `Metal type must be one of: ${Object.values(MetalType).join(', ')}`,
      'any.required': 'Metal type is required',
    }),
  targetPrice: Joi.number()
    .positive()
    .precision(2)
    .required()
    .messages({
      'number.positive': 'Target price must be a positive number',
      'any.required': 'Target price is required',
    }),
  condition: Joi.string()
    .valid('above', 'below')
    .required()
    .messages({
      'any.only': 'Condition must be either above or below',
      'any.required': 'Condition is required',
    }),
});