import Joi from 'joi';

// Password validation schema
const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
  .required()
  .messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.max': 'Password must be less than 128 characters long',
    'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
    'any.required': 'Password is required',
  });

// Email validation schema
const emailSchema = Joi.string()
  .email({ tlds: { allow: false } })
  .max(255)
  .required()
  .messages({
    'string.email': 'Please provide a valid email address',
    'string.max': 'Email must be less than 255 characters long',
    'any.required': 'Email is required',
  });

// Name validation schema
const nameSchema = Joi.string()
  .min(1)
  .max(100)
  .pattern(/^[\p{L}\s'-]+$/u)
  .required()
  .messages({
    'string.min': 'Name must be at least 1 character long',
    'string.max': 'Name must be less than 100 characters long',
    'string.pattern.base': 'Name can only contain letters, spaces, hyphens, and apostrophes',
    'any.required': 'Name is required',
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

// Register validation schema
// Note: roleId and role are explicitly excluded - registration only creates customers
export const registerSchema = Joi.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: nameSchema,
  lastName: nameSchema,
  phoneNumber: phoneSchema,
  dateOfBirth: dateOfBirthSchema,
  addressLine1: Joi.string()
    .min(1)
    .max(200)
    .optional()
    .messages({
      'string.min': 'Address must be at least 1 character long',
      'string.max': 'Address must be less than 200 characters long',
    }),
  addressLine2: Joi.string()
    .min(1)
    .max(200)
    .optional()
    .messages({
      'string.min': 'Address line 2 must be at least 1 character long',
      'string.max': 'Address line 2 must be less than 200 characters long',
    }),
  zipCode: Joi.string()
    .pattern(/^[a-zA-Z0-9\s-]+$/)
    .min(3)
    .max(10)
    .optional()
    .messages({
      'string.pattern.base': 'Zip code can only contain letters, numbers, spaces, and hyphens',
      'string.min': 'Zip code must be at least 3 characters long',
      'string.max': 'Zip code must be less than 10 characters long',
    }),
}).unknown(false); // Reject any unknown fields (like roleId, role, etc.)

// Login validation schema
export const loginSchema = Joi.object({
  email: emailSchema,
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
  rememberMe: Joi.boolean().optional().default(false),
});

// Password reset request validation schema
export const passwordResetRequestSchema = Joi.object({
  email: emailSchema,
});

// Password reset confirm validation schema
export const passwordResetConfirmSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'any.required': 'Reset token is required',
    }),
  newPassword: passwordSchema,
});

// Change password validation schema
export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      'any.required': 'Current password is required',
    }),
  newPassword: passwordSchema,
});

// Refresh token validation schema
export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string()
    .required()
    .messages({
      'any.required': 'Refresh token is required',
    }),
});

// Email verification validation schema
export const emailVerificationSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'any.required': 'Verification token is required',
    }),
});

// Resend email verification validation schema
export const resendEmailVerificationSchema = Joi.object({
  email: emailSchema,
});

// Verify OTP validation schema
export const verifyOTPSchema = Joi.object({
  email: emailSchema,
  otp: Joi.string()
    .length(6)
    .pattern(/^\d+$/)
    .required()
    .messages({
      'string.length': 'OTP must be 6 digits',
      'string.pattern.base': 'OTP must contain only numbers',
      'any.required': 'OTP is required',
    }),
});

// Resend OTP validation schema
export const resendOTPSchema = Joi.object({
  email: emailSchema,
});