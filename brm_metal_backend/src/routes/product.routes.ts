import { Router } from 'express';
import { ProductController } from '@/controllers/product.controller';
import {
  authenticate,
  optionalAuthenticate,
  requireProductRead,
  requireProductCreate,
  requireProductUpdate,
  requireProductDelete,
} from '@/middleware/auth';
import { validateBody, validateParams, validateQuery } from '@/middleware/validation';
import {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
  productSkuParamSchema,
  productListQuerySchema,
  searchProductsQuerySchema,
  createCategorySchema,
  updateCategorySchema,
  categoryIdParamSchema,
  categorySlugParamSchema,
} from '@/validators/product.validator';

const router = Router();

// Product routes

/**
 * @route   GET /api/v1/products
 * @desc    Get products list with filtering and pagination
 * @access  Public
 */
router.get(
  '/',
  optionalAuthenticate,
  validateQuery(productListQuerySchema),
  ProductController.getProductsList,
);

/**
 * @route   GET /api/v1/products/featured
 * @desc    Get featured products
 * @access  Public
 */
router.get('/featured', ProductController.getFeaturedProducts);

/**
 * @route   GET /api/v1/products/search
 * @desc    Search products
 * @access  Public
 */
router.get(
  '/search',
  validateQuery(searchProductsQuerySchema),
  ProductController.searchProducts,
);

/**
 * @route   POST /api/v1/products
 * @desc    Create new product (Admin only)
 * @access  Private (Admin)
 */
router.post(
  '/',
  authenticate,
  requireProductCreate,
  validateBody(createProductSchema),
  ProductController.createProduct,
);

// Category routes

/**
 * @route   GET /api/v1/products/categories
 * @desc    Get all categories (flat list)
 * @access  Public
 */
router.get('/categories', ProductController.getAllCategories);

/**
 * @route   GET /api/v1/products/categories/hierarchy
 * @desc    Get categories hierarchy
 * @access  Public
 */
router.get('/categories/hierarchy', ProductController.getCategoriesHierarchy);

/**
 * @route   GET /api/v1/products/:productId
 * @desc    Get product by ID
 * @access  Public
 */
router.get(
  '/:productId',
  optionalAuthenticate,
  validateParams(productIdParamSchema),
  ProductController.getProductById,
);

/**
 * @route   PUT /api/v1/products/:productId
 * @desc    Update product by ID (Admin only)
 * @access  Private (Admin)
 */
router.put(
  '/:productId',
  authenticate,
  requireProductUpdate,
  validateParams(productIdParamSchema),
  validateBody(updateProductSchema),
  ProductController.updateProduct,
);

/**
 * @route   DELETE /api/v1/products/:productId
 * @desc    Delete product by ID (Admin only)
 * @access  Private (Admin)
 */
router.delete(
  '/:productId',
  authenticate,
  requireProductDelete,
  validateParams(productIdParamSchema),
  ProductController.deleteProduct,
);

/**
 * @route   GET /api/v1/products/sku/:sku
 * @desc    Get product by SKU
 * @access  Public
 */
router.get(
  '/sku/:sku',
  optionalAuthenticate,
  validateParams(productSkuParamSchema),
  ProductController.getProductBySku,
);

// Category routes


/**
 * @route   POST /api/v1/products/categories
 * @desc    Create new category (Admin only)
 * @access  Private (Admin)
 */
router.post(
  '/categories',
  authenticate,
  requireProductCreate,
  validateBody(createCategorySchema),
  ProductController.createCategory,
);

/**
 * @route   GET /api/v1/products/categories/:categoryId
 * @desc    Get category by ID
 * @access  Public
 */
router.get(
  '/categories/:categoryId',
  validateParams(categoryIdParamSchema),
  ProductController.getCategoryById,
);

/**
 * @route   PUT /api/v1/products/categories/:categoryId
 * @desc    Update category by ID (Admin only)
 * @access  Private (Admin)
 */
router.put(
  '/categories/:categoryId',
  authenticate,
  requireProductUpdate,
  validateParams(categoryIdParamSchema),
  validateBody(updateCategorySchema),
  ProductController.updateCategory,
);

/**
 * @route   DELETE /api/v1/products/categories/:categoryId
 * @desc    Delete category by ID (Admin only)
 * @access  Private (Admin)
 */
router.delete(
  '/categories/:categoryId',
  authenticate,
  requireProductDelete,
  validateParams(categoryIdParamSchema),
  ProductController.deleteCategory,
);

/**
 * @route   GET /api/v1/products/categories/slug/:slug
 * @desc    Get category by slug
 * @access  Public
 */
router.get(
  '/categories/slug/:slug',
  validateParams(categorySlugParamSchema),
  ProductController.getCategoryBySlug,
);

export default router;