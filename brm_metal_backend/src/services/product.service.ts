import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import {
  CreateProductRequest,
  UpdateProductRequest,
  ProductListQuery,
  ProductListResponse,
  ProductWithDetails,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  CategoryWithProducts,
} from '@/types/product';
import { MetalType } from '@prisma/client';

// Maps category slug → AssetType for buy pricing config lookup
const CATEGORY_SLUG_TO_ASSET_TYPE: Record<string, string> = {
  'gold-bars':      'GOLD_BARS',
  'gold-coins':     'GOLD_COINS',
  'gold':           'GOLD_JEWELLERY',
  'silver-bars':    'SILVER_BARS',
  'silver-coins':   'SILVER_COINS',
  'silver':         'SILVER_JEWELLERY',
  'platinum-bars':  'PLATINUM',
  'platinum-coins': 'PLATINUM',
  'platinum':       'PLATINUM',
  'palladium':      'PALLADIUM',
};

// Fallback map by metalType when category slug doesn't match
const METAL_TYPE_TO_ASSET_TYPE: Record<string, string> = {
  GOLD:      'GOLD_JEWELLERY',
  SILVER:    'SILVER_JEWELLERY',
  PLATINUM:  'PLATINUM',
  PALLADIUM: 'PALLADIUM',
};

// AssetType → MetalType for spot price lookup
const ASSET_TYPE_TO_METAL_TYPE: Record<string, string> = {
  GOLD_BARS:       'GOLD',
  GOLD_COINS:      'GOLD',
  GOLD_JEWELLERY:  'GOLD',
  SILVER_BARS:     'SILVER',
  SILVER_COINS:    'SILVER',
  SILVER_JEWELLERY:'SILVER',
  PLATINUM:        'PLATINUM',
  PALLADIUM:       'PALLADIUM',
};

/** Fetches buy config once: assetType → marketValuePercent/100 */
async function getBuyMultiplierMap(): Promise<Record<string, number>> {
  try {
    const rows = await prisma.buyPricingConfig.findMany();
    const map: Record<string, number> = {};
    for (const r of rows) {
      map[r.assetType] = Number(r.marketValuePercent) / 100;
    }
    return map;
  } catch {
    return {};
  }
}

/** Fetches latest live spot prices: metalType → price per troy oz (GBP) */
async function getLiveSpotPrices(): Promise<Record<string, number>> {
  try {
    const rows = await prisma.priceData.findMany({
      where: { deletedAt: null },
      orderBy: { timestamp: 'desc' },
      distinct: ['metalType'],
      select: { metalType: true, price: true },
    });
    const map: Record<string, number> = {};
    for (const r of rows) {
      map[r.metalType] = Number(r.price);
    }
    return map;
  } catch {
    return {};
  }
}

const TROY_OZ_TO_GRAM = 31.1035;

/**
 * Returns displayPrice = basePrice × (spotPrice£/g) × weightInGrams × (marketValuePercent / 100)
 * Formula: liveSpotPrice(£/oz) ÷ 31.1035 × weight(g) × basePrice × buyMarketValuePercent%
 * Falls back to basePrice alone if spot price or config is unavailable.
 */
function applyBuyMultiplier(
  price: number,
  weightInGrams: number | undefined,
  categorySlug: string | undefined,
  metalType: string | undefined,
  multiplierMap: Record<string, number>,
  spotPrices: Record<string, number>,
): number {
  const assetType =
    (categorySlug && CATEGORY_SLUG_TO_ASSET_TYPE[categorySlug]) ||
    (metalType && METAL_TYPE_TO_ASSET_TYPE[metalType]) ||
    null;
  if (!assetType) return Math.round(price * 100) / 100;

  const multiplier = multiplierMap[assetType] ?? 1;
  const metal = ASSET_TYPE_TO_METAL_TYPE[assetType];
  const spotPricePerOz = metal ? (spotPrices[metal] ?? 0) : 0;
  const weight = weightInGrams && weightInGrams > 0 ? weightInGrams : 1;

  // If no live spot price available, fall back to base price × multiplier only
  if (spotPricePerOz === 0) {
    return Math.round(price * multiplier * 100) / 100;
  }

  const spotPricePerGram = spotPricePerOz / TROY_OZ_TO_GRAM;
  return Math.round(price * spotPricePerGram * weight * multiplier * 100) / 100;
}

export class ProductService {
  /**
// ...existing code...

        if (!category) {
          throw new Error('Category not found');
        }
      }

        const product = await prisma.product.update({
          where: { id: productId },
          data: {
            ...updateData,
            price: updateData.price ? updateData.price : undefined,
            weight: updateData.weight !== undefined ? updateData.weight : undefined,
            updatedAt: new Date(),
            updatedBy: actorId,
          },
          include: {
            category: true,
            inventory: true,
          }
        });

      logger.info(`Product updated successfully: ${product.name} (${product.sku})`);
      return product;
    } catch (error) {
      logger.error('Error updating product:', error);
      throw error;
    }
  }

  /**
   * Delete product (soft delete)
   */
  static async deleteProduct(productId: string, actorId?: string): Promise<void> {
    try {
      await prisma.product.update({
        where: { id: productId },
        data: {
          isActive: false,
          updatedAt: new Date(),
          updatedBy: actorId || 'system',
          deletedAt: new Date(),
        },
      });

      logger.info(`Product deleted successfully: ${productId}`);
    } catch (error) {
      logger.error('Error deleting product:', error);
      throw error;
    }
  }

  /**
   * Get products list with filters, pagination, and search
   */
  static async getProducts(query: ProductListQuery): Promise<ProductListResponse> {
    try {
      const {
        page = 1,
        limit = 12,
        search,
        categoryId,
        metalType,
        minPrice,
        maxPrice,
        isActive,
        isFeatured,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = query;

      // Parse page and limit to integers (they come as strings from query params)
      const pageNum = typeof page === 'string' ? parseInt(page, 10) : page;
      const limitNum = typeof limit === 'string' ? parseInt(limit, 10) : limit;

      const skip = (pageNum - 1) * limitNum;
      const where: any = { deletedAt: null, inventory: { is: { deletedAt: null } } };

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ];
      }
      if (categoryId) {
        where.categoryId = categoryId;
      }
      if (metalType) {
        where.metalType = metalType;
      }
      if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined) where.price.gte = minPrice;
        if (maxPrice !== undefined) where.price.lte = maxPrice;
      }
      if (isActive !== undefined) {
        where.isActive = isActive;
      }
      if (isFeatured !== undefined) {
        where.isFeatured = isFeatured;
      }

      // Get total count
      const total = await prisma.product.count({ where });

      // Get products
      // Only include products with inventory and flag out-of-stock
      const productsRaw = await prisma.product.findMany({
        where,
        include: {
          category: true,
          inventory: true,
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limitNum,
      });

      // Add outOfStock flag and displayPrice
      const [multiplierMap, spotPrices] = await Promise.all([getBuyMultiplierMap(), getLiveSpotPrices()]);
      const products = productsRaw.map(p => {
        const avail = p.inventory ? Math.max(0, p.inventory.quantity - p.inventory.reservedQuantity) : 0;
        return {
          ...p,
          outOfStock: avail === 0,
          inStock: avail > 0,
          stockQuantity: avail,
          availableQuantity: avail, // Legacy field if needed
          displayPrice: applyBuyMultiplier(Number(p.price), p.weight ? Number(p.weight) : undefined, p.category?.slug, p.metalType ?? undefined, multiplierMap, spotPrices),
        };
      });

      const [categories, priceAggregation, inventoryWeights] = await Promise.all([
        prisma.category.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        }),
        prisma.product.aggregate({
          where: { isActive: true },
          _min: { price: true },
          _max: { price: true },
        }),
        prisma.inventory.findMany({
          where: { deletedAt: null, weight: { not: null }, unit: { not: null } },
          select: { weight: true, unit: true },
        }),
      ]);

      const weightSet = new Set<string>();
      for (const i of inventoryWeights) {
        const label = `${Number(i.weight)} ${i.unit}`;
        if (label.trim() !== '') weightSet.add(label);
      }
      const weights = Array.from(weightSet).sort();

      return {
        products,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
        filters: {
          categories,
          metalTypes: Object.values(MetalType),
          priceRange: {
            min: Number(priceAggregation._min.price) || 0,
            max: Number(priceAggregation._max.price) || 0,
          },
          weights,
        },
      };
    } catch (error) {
      logger.error('Error deleting product:', error);
      throw error;
    }
  }
  // ...existing code...

  /**
   * Get featured products
   */
  static async getFeaturedProducts(limit: number = 8): Promise<ProductWithDetails[]> {
    try {
      const products = await prisma.product.findMany({
        where: {
          isActive: true,
          isFeatured: true,
        },
        include: {
          category: true,
          inventory: true,
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      const [multiplierMap, spotPrices] = await Promise.all([getBuyMultiplierMap(), getLiveSpotPrices()]);
      return products.map(p => {
        const avail = p.inventory ? Math.max(0, p.inventory.quantity - p.inventory.reservedQuantity) : 0;
        return {
          ...p,
          stockQuantity: avail,
          outOfStock: avail === 0,
          inStock: avail > 0,
          displayPrice: applyBuyMultiplier(Number(p.price), p.weight ? Number(p.weight) : undefined, p.category?.slug, p.metalType ?? undefined, multiplierMap, spotPrices),
        };
      });
    } catch (error) {
      logger.error('Error getting featured products:', error);
      throw error;
    }
  }

  /**
   * Search products
   */
  static async searchProducts(searchTerm: string, limit: number = 10): Promise<ProductWithDetails[]> {
    try {
      const products = await prisma.product.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: searchTerm, mode: 'insensitive' } },
            { description: { contains: searchTerm, mode: 'insensitive' } },
            { sku: { contains: searchTerm, mode: 'insensitive' } },
          ],
        },
        include: {
          category: true,
          inventory: true,
        },
        orderBy: { name: 'asc' },
        take: limit,
      });

      const [multiplierMap, spotPrices] = await Promise.all([getBuyMultiplierMap(), getLiveSpotPrices()]);
      return products.map(p => {
        const avail = p.inventory ? Math.max(0, p.inventory.quantity - p.inventory.reservedQuantity) : 0;
        return {
          ...p,
          stockQuantity: avail,
          outOfStock: avail === 0,
          inStock: avail > 0,
          displayPrice: applyBuyMultiplier(Number(p.price), p.weight ? Number(p.weight) : undefined, p.category?.slug, p.metalType ?? undefined, multiplierMap, spotPrices),
        };
      });
    } catch (error) {
      logger.error('Error searching products:', error);
      throw error;
    }
  }

  // Category Management Methods

  /**
   * Create category
   */
  static async createCategory(categoryData: CreateCategoryRequest): Promise<CategoryWithProducts> {
    try {
      // Check if slug already exists
      const existingCategory = await prisma.category.findUnique({
        where: { slug: categoryData.slug },
      });

      if (existingCategory) {
        throw new Error('Category with this slug already exists');
      }

      // If parent category specified, verify it exists
      if (categoryData.parentId) {
        const parentCategory = await prisma.category.findUnique({
          where: { id: categoryData.parentId },
        });

        if (!parentCategory) {
          throw new Error('Parent category not found');
        }
      }

      const category = await prisma.category.create({
        data: categoryData,
        include: {
          parent: true,
          children: true,
        },
      });

      logger.info(`Category created successfully: ${category.name}`);
      return category;
    } catch (error) {
      logger.error('Error creating category:', error);
      throw error;
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(categoryId: string): Promise<CategoryWithProducts | null> {
    try {
      const category = await prisma.category.findUnique({
        where: { id: categoryId },
        include: {
          parent: true,
          children: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
          },
          products: {
            where: { isActive: true },
            take: 10,
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      return category;
    } catch (error) {
      logger.error('Error getting category by ID:', error);
      throw error;
    }
  }

  /**
   * Get category by slug
   */
  static async getCategoryBySlug(slug: string): Promise<CategoryWithProducts | null> {
    try {
      const category = await prisma.category.findUnique({
        where: { slug },
        include: {
          parent: true,
          children: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
          },
          products: {
            where: { isActive: true },
            take: 10,
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      return category;
    } catch (error) {
      logger.error('Error getting category by slug:', error);
      throw error;
    }
  }

  /**
   * Update category
   */
  static async updateCategory(categoryId: string, updateData: UpdateCategoryRequest): Promise<CategoryWithProducts> {
    try {
      // If updating parent, verify it exists and prevent circular reference
      if (updateData.parentId) {
        const parentCategory = await prisma.category.findUnique({
          where: { id: updateData.parentId },
        });

        if (!parentCategory) {
          throw new Error('Parent category not found');
        }

        // Prevent setting self as parent
        if (updateData.parentId === categoryId) {
          throw new Error('Category cannot be its own parent');
        }
      }

      const category = await prisma.category.update({
        where: { id: categoryId },
        data: {
          ...updateData,
          updatedAt: new Date(),
        },
        include: {
          parent: true,
          children: true,
        },
      });

      logger.info(`Category updated successfully: ${category.name}`);
      return category;
    } catch (error) {
      logger.error('Error updating category:', error);
      throw error;
    }
  }

  /**
   * Delete category (soft delete)
   */
  static async deleteCategory(categoryId: string): Promise<void> {
    try {
      // Check if category has products
      const productCount = await prisma.product.count({
        where: { categoryId, isActive: true },
      });

      if (productCount > 0) {
        throw new Error('Cannot delete category with active products');
      }

      await prisma.category.update({
        where: { id: categoryId },
        data: {
          isActive: false,
          updatedAt: new Date(),
        },
      });

      logger.info(`Category deleted successfully: ${categoryId}`);
    } catch (error) {
      logger.error('Error deleting category:', error);
      throw error;
    }
  }

  /**
   * Get all categories with hierarchy
   */
  static async getCategoriesHierarchy(): Promise<CategoryWithProducts[]> {
    try {
      const categories = await prisma.category.findMany({
        where: {
          isActive: true,
          parentId: null, // Root categories only
        },
        include: {
          children: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
            include: {
              children: {
                where: { isActive: true },
                orderBy: { sortOrder: 'asc' },
              },
            },
          },
        },
        orderBy: { sortOrder: 'asc' },
      });

      return categories;
    } catch (error) {
      logger.error('Error getting categories hierarchy:', error);
      throw error;
    }
  }

  /**
   * Get all categories (flat list)
   */
  static async getAllCategories(): Promise<CategoryWithProducts[]> {
    try {
      const categories = await prisma.category.findMany({
        where: { isActive: true },
        include: {
          parent: true,
        },
        orderBy: { sortOrder: 'asc' },
      });

      return categories;
    } catch (error) {
      logger.error('Error getting all categories:', error);
      throw error;
    }
  }

  /**
   * Create a new product
   */
  static async createProduct(productData: CreateProductRequest, actorId?: string): Promise<ProductWithDetails> {
    try {
      // Check if SKU already exists
      const existingProduct = await prisma.product.findUnique({
        where: { sku: productData.sku },
      });

      if (existingProduct) {
        throw new Error('Product with this SKU already exists');
      }

      // Verify category exists
      const category = await prisma.category.findUnique({
        where: { id: productData.categoryId },
      });

      if (!category) {
        throw new Error('Category not found');
      }

      const { initialQuantity, lowStockThreshold, weight, weightUnit, ...productFields } = productData;
      // Enforce max 5 images at persistence layer
      const images = (productFields.images && Array.isArray(productFields.images))
        ? productFields.images.slice(0, 5)
        : [];

      const product = await prisma.product.create({
        data: {
          ...productFields,
          weight: weight != null ? weight : undefined,
          images,
          specifications: productData.specifications,
          createdBy: actorId || 'system',
          updatedBy: actorId || 'system',
          inventory: {
            create: {
              quantity: initialQuantity || 0,
              lowStockThreshold: lowStockThreshold || 10,
              weight: weight != null ? weight : undefined,
              unit: weightUnit ?? undefined,
            },
          },
        },
        include: {
          category: true,
          inventory: true,
        },
      });

      logger.info(`Product created successfully: ${product.name} (${product.sku})`);
      return product;
    } catch (error) {
      logger.error('Error creating product:', error);
      throw error;
    }
  }

  /**
   * Get product by ID
   */
  static async getProductById(productId: string): Promise<ProductWithDetails | null> {
    try {
      const product = await prisma.product.findFirst({
        where: { id: productId, deletedAt: null },
        include: {
          category: true,
          inventory: true,
        },
      });

      if (!product) return null;

      const [multiplierMap, spotPrices] = await Promise.all([getBuyMultiplierMap(), getLiveSpotPrices()]);
      const avail = product.inventory ? Math.max(0, product.inventory.quantity - product.inventory.reservedQuantity) : 0;
      return {
        ...product,
        stockQuantity: avail,
        outOfStock: avail === 0,
        inStock: avail > 0,
        displayPrice: applyBuyMultiplier(Number(product.price), product.weight ? Number(product.weight) : undefined, product.category?.slug, product.metalType ?? undefined, multiplierMap, spotPrices),
      };
    } catch (error) {
      logger.error('Error getting product by ID:', error);
      throw error;
    }
  }

  /**
   * Get product by SKU
   */
  static async getProductBySku(sku: string): Promise<ProductWithDetails | null> {
    try {
      const product = await prisma.product.findFirst({
        where: { sku, deletedAt: null },
        include: {
          category: true,
          inventory: true,
        },
      });

      if (!product) return null;

      const avail = product.inventory ? Math.max(0, product.inventory.quantity - product.inventory.reservedQuantity) : 0;
      return {
        ...product,
        stockQuantity: avail,
        outOfStock: avail === 0,
        inStock: avail > 0,
      };
    } catch (error) {
      logger.error('Error getting product by SKU:', error);
      throw error;
    }
  }

  /**
   * Update product
   */
  static async updateProduct(productId: string, updateData: UpdateProductRequest, actorId?: string): Promise<ProductWithDetails> {
    try {
      // Verify product exists
      const existingProduct = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!existingProduct) {
        throw new Error('Product not found');
      }

      // If category is being updated, verify it exists
      if (updateData.categoryId) {
        const category = await prisma.category.findUnique({
          where: { id: updateData.categoryId },
        });

        if (!category) {
          throw new Error('Category not found');
        }
      }

      // Enforce max 5 images when updating
      const data: any = {
        ...updateData,
        price: updateData.price ? updateData.price : undefined,
        weight: updateData.weight !== undefined ? updateData.weight : undefined,
        updatedAt: new Date(),
        updatedBy: actorId || 'system',
        specifications: updateData.specifications !== undefined ? updateData.specifications : undefined,
      };
      if (data.images && Array.isArray(data.images)) {
        data.images = data.images.slice(0, 5);
      }

      const product = await prisma.product.update({
        where: { id: productId },
        data,
        include: {
          category: true,
          inventory: true,
        },
      });

      logger.info(`Product updated successfully: ${product.name} (${product.sku})`);
      return product;
    } catch (error) {
      logger.error('Error updating product:', error);
      throw error;
    }
  }

  /**
   * Get products list (alias for getProducts)
   */
  static async getProductsList(query: ProductListQuery): Promise<ProductListResponse> {
    return this.getProducts(query);
  }
}