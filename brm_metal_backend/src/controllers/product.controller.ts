import { Request, Response } from 'express';
import { ProductService } from '@/services/product.service';
import { logger } from '@/config/logger';
import { ApiResponse } from '@/utils/api-response';
import {
  CreateProductRequest,
  UpdateProductRequest,
  ProductListQuery,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '@/types/product';

export class ProductController {
  /**
   * Create product
   */
  static async createProduct(req: Request, res: Response): Promise<void> {
    try {
      const productData: CreateProductRequest = req.body;
      const product = await ProductService.createProduct(productData);
      ApiResponse.created(res, { product }, 'Product created successfully');
    } catch (error) {
      logger.error('Create product controller error:', error);
      if (error instanceof Error && error.message.includes('already exists')) {
        ApiResponse.error(res, 'Product with this SKU already exists', 409, error);
        return;
      }
      ApiResponse.error(res, 'Failed to create product', 500, error);
    }
  }

  /**
   * Get product by ID
   */
  static async getProductById(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.params;
      const product = await ProductService.getProductById(productId);

      if (!product) {
        ApiResponse.notFound(res, 'Product not found');
        return;
      }

      ApiResponse.success(res, { product }, 'Product retrieved successfully');
    } catch (error) {
      logger.error('Get product by ID controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve product', 500, error);
    }
  }

  /**
   * Get product by SKU
   */
  static async getProductBySku(req: Request, res: Response): Promise<void> {
    try {
      const { sku } = req.params;
      const product = await ProductService.getProductBySku(sku);

      if (!product) {
        ApiResponse.notFound(res, 'Product not found');
        return;
      }

      ApiResponse.success(res, { product }, 'Product retrieved successfully');
    } catch (error) {
      logger.error('Get product by SKU controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve product', 500, error);
    }
  }

  /**
   * Update product
   */
  static async updateProduct(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.params;
      const updateData: UpdateProductRequest = req.body;

      const product = await ProductService.updateProduct(productId, updateData);
      ApiResponse.success(res, { product }, 'Product updated successfully');
    } catch (error) {
      logger.error('Update product controller error:', error);
      ApiResponse.error(res, 'Failed to update product', 500, error);
    }
  }

  /**
   * Delete product
   */
  static async deleteProduct(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.params;
      await ProductService.deleteProduct(productId);
      ApiResponse.success(res, null, 'Product deleted successfully');
    } catch (error) {
      logger.error('Delete product controller error:', error);
      ApiResponse.error(res, 'Failed to delete product', 500, error);
    }
  }

  /**
   * Get products list
   */
  static async getProductsList(req: Request, res: Response): Promise<void> {
    try {
      const query: ProductListQuery = req.query;
      const result = await ProductService.getProductsList(query);
      ApiResponse.success(res, result, 'Products retrieved successfully');
    } catch (error) {
      logger.error('Get products list controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve products', 500, error);
    }
  }

  /**
   * Get featured products
   */
  static async getFeaturedProducts(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 8;
      const products = await ProductService.getFeaturedProducts(limit);
      ApiResponse.success(res, { products }, 'Featured products retrieved successfully');
    } catch (error) {
      logger.error('Get featured products controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve featured products', 500, error);
    }
  }

  /**
   * Search products
   */
  static async searchProducts(req: Request, res: Response): Promise<void> {
    try {
      const { q: searchTerm } = req.query;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!searchTerm || typeof searchTerm !== 'string') {
        ApiResponse.badRequest(res, 'Search term is required');
        return;
      }

      const products = await ProductService.searchProducts(searchTerm, limit);
      ApiResponse.success(res, { products, searchTerm }, 'Products search completed');
    } catch (error) {
      logger.error('Search products controller error:', error);
      ApiResponse.error(res, 'Failed to search products', 500, error);
    }
  }

  // Category Management Methods

  /**
   * Create category
   */
  static async createCategory(req: Request, res: Response): Promise<void> {
    try {
      const categoryData: CreateCategoryRequest = req.body;
      const category = await ProductService.createCategory(categoryData);
      ApiResponse.created(res, { category }, 'Category created successfully');
    } catch (error) {
      logger.error('Create category controller error:', error);
      if (error instanceof Error && error.message.includes('already exists')) {
        ApiResponse.error(res, 'Category with this slug already exists', 409, error);
        return;
      }
      ApiResponse.error(res, 'Failed to create category', 500, error);
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.params;
      const category = await ProductService.getCategoryById(categoryId);

      if (!category) {
        ApiResponse.notFound(res, 'Category not found');
        return;
      }

      ApiResponse.success(res, { category }, 'Category retrieved successfully');
    } catch (error) {
      logger.error('Get category by ID controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve category', 500, error);
    }
  }

  /**
   * Get category by slug
   */
  static async getCategoryBySlug(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const category = await ProductService.getCategoryBySlug(slug);

      if (!category) {
        ApiResponse.notFound(res, 'Category not found');
        return;
      }

      ApiResponse.success(res, { category }, 'Category retrieved successfully');
    } catch (error) {
      logger.error('Get category by slug controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve category', 500, error);
    }
  }

  /**
   * Update category
   */
  static async updateCategory(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.params;
      const updateData: UpdateCategoryRequest = req.body;

      const category = await ProductService.updateCategory(categoryId, updateData);
      ApiResponse.success(res, { category }, 'Category updated successfully');
    } catch (error) {
      logger.error('Update category controller error:', error);
      ApiResponse.error(res, 'Failed to update category', 500, error);
    }
  }

  /**
   * Delete category
   */
  static async deleteCategory(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId } = req.params;
      await ProductService.deleteCategory(categoryId);
      ApiResponse.success(res, null, 'Category deleted successfully');
    } catch (error) {
      logger.error('Delete category controller error:', error);
      if (error instanceof Error && error.message.includes('active products')) {
        ApiResponse.error(res, 'Cannot delete category with active products', 400, error);
        return;
      }
      ApiResponse.error(res, 'Failed to delete category', 500, error);
    }
  }

  /**
   * Get categories hierarchy
   */
  static async getCategoriesHierarchy(req: Request, res: Response): Promise<void> {
    try {
      const categories = await ProductService.getCategoriesHierarchy();
      ApiResponse.success(res, { categories }, 'Categories hierarchy retrieved successfully');
    } catch (error) {
      logger.error('Get categories hierarchy controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve categories hierarchy', 500, error);
    }
  }

  /**
   * Get all categories
   */
  static async getAllCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = await ProductService.getAllCategories();
      ApiResponse.success(res, { categories }, 'Categories retrieved successfully');
    } catch (error) {
      logger.error('Get all categories controller error:', error);
      ApiResponse.error(res, 'Failed to retrieve categories', 500, error);
    }
  }
}