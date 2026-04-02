import Joi from 'joi';

export const addToCartSchema = Joi.object({
  productId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.uuid': 'Please provide a valid product ID',
      'any.required': 'Product ID is required',
    }),
  quantity: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .required()
    .messages({
      'number.integer': 'Quantity must be an integer',
      'number.min': 'Quantity must be at least 1',
      'number.max': 'Quantity must be at most 100',
      'any.required': 'Quantity is required',
    }),
});

export const updateCartItemSchema = Joi.object({
  quantity: Joi.number()
    .integer()
    .min(0)
    .max(100)
    .required()
    .messages({
      'number.integer': 'Quantity must be an integer',
      'number.min': 'Quantity must be at least 0',
      'number.max': 'Quantity must be at most 100',
      'any.required': 'Quantity is required',
    }),
});

export const cartItemIdParamSchema = Joi.object({
  cartItemId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.uuid': 'Please provide a valid cart item ID',
      'any.required': 'Cart item ID is required',
    }),
});

export const mergeCartSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        productId: Joi.string().uuid().required(),
        quantity: Joi.number().integer().min(1).max(100).required(),
      })
    )
    .min(0)
    .required(),
});