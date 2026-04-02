import Joi from 'joi';

const orderItemSchema = Joi.object({
  productId: Joi.string().uuid().required().messages({
    'string.uuid': 'Invalid product ID',
    'any.required': 'Product ID is required',
  }),
  quantity: Joi.number().integer().min(1).max(1000).required().messages({
    'number.min': 'Quantity must be at least 1',
    'number.max': 'Quantity must be at most 1000',
    'any.required': 'Quantity is required',
  }),
  unitPrice: Joi.number().min(0).optional(),
});

export const createOrderSchema = Joi.object({
  shippingAddressId: Joi.string().uuid().required().messages({
    'string.uuid': 'Invalid shipping address ID',
    'any.required': 'Shipping address is required',
  }),
  billingAddressId: Joi.string().uuid().required().messages({
    'string.uuid': 'Invalid billing address ID',
    'any.required': 'Billing address is required',
  }),
  orderItems: Joi.array().items(orderItemSchema).min(1).required().messages({
    'array.min': 'Order must contain at least one item',
    'any.required': 'Order items are required',
  }),
  notes: Joi.string().max(2000).optional(),
  deliveryMethod: Joi.string().max(50).optional(),
  deliveryNotes: Joi.string().max(500).optional(),
}).unknown(false);
