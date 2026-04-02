import Joi from 'joi';
import { RoleName } from '@prisma/client';

// Name validation schema
const nameSchema = Joi.string()
  .min(1)
  .max(100)
  .pattern(/^[a-zA-Z\s'-]+$/)
  .messages({
    'string.min': 'Name must be at least 1 character long',
    'string.max': 'Name must be less than 100 characters long',
    'string.pattern.base': 'Name can only contain letters, spaces, hyphens, and apostrophes',
  });

// Phone number validation schema
const phoneSchema = Joi.string()
  .pattern(/^\+?[\d\s\-\(\)]+$/)
  .min(10)
  .max(20)
  .optional()
  .messages({
    'string.pattern.base': 'Please provide a valid phone number',
    'string.min': 'Phone number must be at least 10 characters long',
    'string.max': 'Phone number must be less than 20 characters long',
  });

// Date of birth validation schema
const dateOfBirthSchema = Joi.date()
  .max('now')
  .min('1900-01-01')
  .optional()
  .messages({
    'date.max': 'Date of birth cannot be in the future',
    'date.min': 'Date of birth must be after 1900',
  });

// UUID validation schema
const uuidSchema = Joi.string()
  .uuid()
  .required()
  .messages({
    'string.uuid': 'Please provide a valid UUID',
    'any.required': 'ID is required',
  });

// Update user profile validation schema
export const updateUserProfileSchema = Joi.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  phoneNumber: phoneSchema,
  dateOfBirth: dateOfBirthSchema,
  profileImage: Joi.string()
    .uri()
    .optional()
    .messages({
      'string.uri': 'Profile image must be a valid URL',
    }),
});

// User ID parameter validation schema
export const userIdParamSchema = Joi.object({
  userId: uuidSchema,
});

// Assign role validation schema
export const assignRoleSchema = Joi.object({
  roleId: uuidSchema.label('Role ID'),
});

// Update user role validation schema (uses roleName for convenience)
export const updateUserRoleSchema = Joi.object({
  roleName: Joi.string()
    .valid(...Object.values(RoleName))
    .required()
    .messages({
      'any.only': `Role must be one of: ${Object.values(RoleName).join(', ')}`,
      'any.required': 'Role name is required',
    }),
});

// User list query validation schema
export const userListQuerySchema = Joi.object({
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
    .max(100)
    .optional()
    .default(10)
    .messages({
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must be at most 100',
    }),
  search: Joi.string()
    .allow('')
    .max(255)
    .optional()
    .messages({
      'string.max': 'Search term must be less than 255 characters long',
    }),
  role: Joi.string()
    .valid(...Object.values(RoleName))
    .optional()
    .messages({
      'any.only': `Role must be one of: ${Object.values(RoleName).join(', ')}`,
    }),
  isActive: Joi.boolean()
    .optional(),
  sortBy: Joi.string()
    .valid('createdAt', 'updatedAt', 'email', 'firstName', 'lastName')
    .optional()
    .default('createdAt')
    .messages({
      'any.only': 'Sort by must be one of: createdAt, updatedAt, email, firstName, lastName',
    }),
  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .optional()
    .default('desc')
    .messages({
      'any.only': 'Sort order must be either asc or desc',
    }),
});

// Create user validation schema (for admin use)
export const createUserSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .max(255)
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'string.max': 'Email must be less than 255 characters long',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.max': 'Password must be less than 128 characters long',
      'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
      'any.required': 'Password is required',
    }),
  firstName: nameSchema.required(),
  lastName: nameSchema.required(),
  phoneNumber: phoneSchema,
  dateOfBirth: dateOfBirthSchema,
});

// Update user validation schema (for admin use)
export const updateUserSchema = Joi.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  phoneNumber: phoneSchema,
  dateOfBirth: dateOfBirthSchema,
  profileImage: Joi.string()
    .uri()
    .optional()
    .messages({
      'string.uri': 'Profile image must be a valid URL',
    }),
  isActive: Joi.boolean().optional(),
  emailVerified: Joi.boolean().optional(),
});