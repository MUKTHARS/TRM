import Joi from 'joi';
import { MetalType } from '@prisma/client';

// UUID validation schema
const uuidSchema = Joi.string()
  .uuid()
  .required()
  .messages({
    'string.uuid': 'Please provide a valid UUID',
    'any.required': 'ID is required',
  });

// Product validation schemas
export const createProductSchema = Joi.object({
  name: Joi.string()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.min': 'Product name must be at least 1 character long',
      'string.max': 'Product name must be less than 255 characters long',
      'any.required': 'Product name is required',
    }),
  description: Joi.string()
    .max(5000)
    .optional()
    .messages({
      'string.max': 'Description must be less than 5000 characters long',
    }),
  shortDescription: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Short description must be less than 500 characters long',
    }),
  sku: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.min': 'SKU must be at least 1 character long',
      'string.max': 'SKU must be less than 100 characters long',
      'any.required': 'SKU is required',
    }),
  price: Joi.number()
    .positive()
    .precision(2)
    .required()
    .messages({
      'number.positive': 'Price must be a positive number',
      'any.required': 'Price is required',
    }),
  weight: Joi.number()
    .positive()
    .precision(4)
    .optional()
    .messages({
      'number.positive': 'Weight must be a positive number',
    }),
  weightUnit: Joi.string()
    .valid('g', 'oz', 'kg', 'ct')
    .optional()
    .messages({
      'any.only': 'Weight unit must be one of: g, oz, kg, ct',
    }),
  purity: Joi.string()
    .max(50)
    .optional()
    .messages({
      'string.max': 'Purity must be less than 50 characters long',
    }),
  metalType: Joi.string()
    .valid(...Object.values(MetalType))
    .required()
    .messages({
      'any.only': `Metal type must be one of: ${Object.values(MetalType).join(', ')}`,
      'any.required': 'Metal type is required',
    }),
  categoryId: uuidSchema,
  images: Joi.array()
    .items(Joi.string().uri())
    .max(5)
    .optional()
    .messages({
      'string.uri': 'Each image must be a valid URL',
      'array.max': 'Product can have at most 5 images',
    }),
  isActive: Joi.boolean().optional().default(true),
  isFeatured: Joi.boolean().optional().default(false),
  metaTitle: Joi.string()
    .max(255)
    .optional()
    .messages({
      'string.max': 'Meta title must be less than 255 characters long',
    }),
  metaDescription: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Meta description must be less than 500 characters long',
    }),
  initialQuantity: Joi.number()
    .integer()
    .min(0)
    .optional()
    .messages({
      'number.integer': 'Initial quantity must be an integer',
      'number.min': 'Initial quantity cannot be negative',
    }),
  lowStockThreshold: Joi.number()
    .integer()
    .min(0)
    .optional()
    .default(10)
    .messages({
      'number.integer': 'Low stock threshold must be an integer',
      'number.min': 'Low stock threshold cannot be negative',
    }),
});

export const updateProductSchema = Joi.object({
  name: Joi.string()
    .min(1)
    .max(255)
    .optional()
    .messages({
      'string.min': 'Product name must be at least 1 character long',
      'string.max': 'Product name must be less than 255 characters long',
    }),
  description: Joi.string()
    .max(5000)
    .optional()
    .messages({
      'string.max': 'Description must be less than 5000 characters long',
    }),
  shortDescription: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Short description must be less than 500 characters long',
    }),
  price: Joi.number()
    .positive()
    .precision(2)
    .optional()
    .messages({
      'number.positive': 'Price must be a positive number',
    }),
  weight: Joi.number()
    .positive()
    .precision(4)
    .optional()
    .messages({
      'number.positive': 'Weight must be a positive number',
    }),
  purity: Joi.string()
    .max(50)
    .optional()
    .messages({
      'string.max': 'Purity must be less than 50 characters long',
    }),
  metalType: Joi.string()
    .valid(...Object.values(MetalType))
    .optional()
    .messages({
      'any.only': `Metal type must be one of: ${Object.values(MetalType).join(', ')}`,
    }),
  categoryId: Joi.string().uuid().optional(),
  images: Joi.array()
    .items(Joi.string().uri())
    .max(5)
    .optional()
    .messages({
      'string.uri': 'Each image must be a valid URL',
      'array.max': 'Product can have at most 5 images',
    }),
  isActive: Joi.boolean().optional(),
  isFeatured: Joi.boolean().optional(),
  metaTitle: Joi.string()
    .max(255)
    .optional()
    .messages({
      'string.max': 'Meta title must be less than 255 characters long',
    }),
  metaDescription: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Meta description must be less than 500 characters long',
    }),
});

export const productIdParamSchema = Joi.object({
  productId: uuidSchema,
});

export const productSkuParamSchema = Joi.object({
  sku: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.min': 'SKU must be at least 1 character long',
      'string.max': 'SKU must be less than 100 characters long',
      'any.required': 'SKU is required',
    }),
});

export const productListQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .default(1)
    .messages({
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1',
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(500)
    .optional()
    .default(12)
    .messages({
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must be at most 500',
    }),
  search: Joi.string()
    .max(255)
    .optional()
    .messages({
      'string.max': 'Search term must be less than 255 characters long',
    }),
  categoryId: Joi.string().uuid().optional(),
  metalType: Joi.string()
    .valid(...Object.values(MetalType))
    .optional()
    .messages({
      'any.only': `Metal type must be one of: ${Object.values(MetalType).join(', ')}`,
    }),
  minPrice: Joi.number()
    .positive()
    .optional()
    .messages({
      'number.positive': 'Minimum price must be a positive number',
    }),
  maxPrice: Joi.number()
    .positive()
    .optional()
    .messages({
      'number.positive': 'Maximum price must be a positive number',
    }),
  isActive: Joi.boolean().optional(),
  isFeatured: Joi.boolean().optional(),
  sortBy: Joi.string()
    .valid('name', 'price', 'createdAt', 'weight')
    .optional()
    .default('createdAt')
    .messages({
      'any.only': 'Sort by must be one of: name, price, createdAt, weight',
    }),
  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .optional()
    .default('desc')
    .messages({
      'any.only': 'Sort order must be either asc or desc',
    }),
});

export const searchProductsQuerySchema = Joi.object({
  q: Joi.string()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.min': 'Search term must be at least 1 character long',
      'string.max': 'Search term must be less than 255 characters long',
      'any.required': 'Search term is required',
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .optional()
    .default(10)
    .messages({
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must be at most 50',
    }),
});

// Category validation schemas
export const createCategorySchema = Joi.object({
  name: Joi.string()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.min': 'Category name must be at least 1 character long',
      'string.max': 'Category name must be less than 255 characters long',
      'any.required': 'Category name is required',
    }),
  description: Joi.string()
    .max(1000)
    .optional()
    .messages({
      'string.max': 'Description must be less than 1000 characters long',
    }),
  slug: Joi.string()
    .min(1)
    .max(255)
    .pattern(/^[a-z0-9-]+$/)
    .required()
    .messages({
      'string.min': 'Slug must be at least 1 character long',
      'string.max': 'Slug must be less than 255 characters long',
      'string.pattern.base': 'Slug can only contain lowercase letters, numbers, and hyphens',
      'any.required': 'Slug is required',
    }),
  parentId: Joi.string().uuid().optional(),
  isActive: Joi.boolean().optional().default(true),
  sortOrder: Joi.number()
    .integer()
    .min(0)
    .optional()
    .default(0)
    .messages({
      'number.integer': 'Sort order must be an integer',
      'number.min': 'Sort order must be at least 0',
    }),
});

export const updateCategorySchema = Joi.object({
  name: Joi.string()
    .min(1)
    .max(255)
    .optional()
    .messages({
      'string.min': 'Category name must be at least 1 character long',
      'string.max': 'Category name must be less than 255 characters long',
    }),
  description: Joi.string()
    .max(1000)
    .optional()
    .messages({
      'string.max': 'Description must be less than 1000 characters long',
    }),
  slug: Joi.string()
    .min(1)
    .max(255)
    .pattern(/^[a-z0-9-]+$/)
    .optional()
    .messages({
      'string.min': 'Slug must be at least 1 character long',
      'string.max': 'Slug must be less than 255 characters long',
      'string.pattern.base': 'Slug can only contain lowercase letters, numbers, and hyphens',
    }),
  parentId: Joi.string().uuid().optional(),
  isActive: Joi.boolean().optional(),
  sortOrder: Joi.number()
    .integer()
    .min(0)
    .optional()
    .messages({
      'number.integer': 'Sort order must be an integer',
      'number.min': 'Sort order must be at least 0',
    }),
});

export const categoryIdParamSchema = Joi.object({
  categoryId: uuidSchema,
});

export const categorySlugParamSchema = Joi.object({
  slug: Joi.string()
    .min(1)
    .max(255)
    .pattern(/^[a-z0-9-]+$/)
    .required()
    .messages({
      'string.min': 'Slug must be at least 1 character long',
      'string.max': 'Slug must be less than 255 characters long',
      'string.pattern.base': 'Slug can only contain lowercase letters, numbers, and hyphens',
      'any.required': 'Slug is required',
    }),
});