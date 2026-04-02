import { Router } from 'express';
import { CartController } from '@/controllers/cart.controller';
import { authenticate } from '@/middleware/auth';
import { validateBody, validateParams } from '@/middleware/validation';
import {
  addToCartSchema,
  updateCartItemSchema,
  cartItemIdParamSchema,
  mergeCartSchema,
} from '@/validators/cart.validator';

const router = Router();

/**
 * @route   GET /api/v1/cart
 * @desc    Get user's cart
 * @access  Private
 */
router.get('/', authenticate, CartController.getCart);

/**
 * @route   POST /api/v1/cart/items
 * @desc    Add item to cart
 * @access  Private
 */
router.post(
  '/items',
  authenticate,
  validateBody(addToCartSchema),
  CartController.addToCart,
);

/**
 * @route   PUT /api/v1/cart/items/:cartItemId
 * @desc    Update cart item quantity
 * @access  Private
 */
router.put(
  '/items/:cartItemId',
  authenticate,
  validateParams(cartItemIdParamSchema),
  validateBody(updateCartItemSchema),
  CartController.updateCartItem,
);

/**
 * @route   DELETE /api/v1/cart/items/:cartItemId
 * @desc    Remove item from cart
 * @access  Private
 */
router.delete(
  '/items/:cartItemId',
  authenticate,
  validateParams(cartItemIdParamSchema),
  CartController.removeFromCart,
);

/**
 * @route   POST /api/v1/cart/merge
 * @desc    Merge guest cart items into authenticated user's cart
 * @access  Private
 */
router.post('/merge', authenticate, validateBody(mergeCartSchema), CartController.mergeCart);

/**
 * @route   DELETE /api/v1/cart
 * @desc    Clear entire cart
 * @access  Private
 */
router.delete('/', authenticate, CartController.clearCart);

/**
 * @route   GET /api/v1/cart/validate
 * @desc    Validate cart before checkout
 * @access  Private
 */
router.get('/validate', authenticate, CartController.validateCart);

/**
 * @route   GET /api/v1/cart/count
 * @desc    Get cart item count
 * @access  Private
 */
router.get('/count', authenticate, CartController.getCartItemCount);

export default router;