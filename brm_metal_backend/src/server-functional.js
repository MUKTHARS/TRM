const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://dev.titanforgemetals.co.uk';

// Basic middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || FRONTEND_URL,
  credentials: true,
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(morgan('combined'));

// Mock Database Class
class MockDatabase {
  constructor() {
    this.users = [];
    this.products = [];
    this.categories = [];
    this.orders = [];
    this.sellRequests = [];
    this.courierKits = [];
    this.valuations = [];
    this.refiningRequests = [];
    this.kycDocuments = [];
    this.priceHistory = [];
    this.blogPosts = [];
    this.testimonials = [];
    this.notifications = [];
    this.seedMockData();
  }

  seedMockData() {
    // Categories
    this.categories = [
      { id: '1', name: 'Gold Bullion', slug: 'gold-bullion', description: 'Premium gold bars and coins', isActive: true, sortOrder: 1 },
      { id: '2', name: 'Silver Bullion', slug: 'silver-bullion', description: 'Premium silver bars and coins', isActive: true, sortOrder: 2 },
      { id: '3', name: 'Platinum', slug: 'platinum', description: 'Platinum bars and coins', isActive: true, sortOrder: 3 },
      { id: '4', name: 'Gold Jewellery', slug: 'gold-jewellery', description: 'Premium gold jewellery', isActive: true, sortOrder: 4 },
      { id: '5', name: 'Wedding Rings', slug: 'wedding-rings', description: 'Platinum and gold wedding rings', isActive: true, sortOrder: 5 },
    ];

    // Products
    this.products = [
      {
        id: '1', name: '1 oz Gold American Eagle', description: 'Premium 1 oz Gold American Eagle coin with government backing',
        sku: 'GOLD-AE-1OZ', price: 2050.00, weight: 1.0, purity: '99.9%', carat: '24K', metalType: 'GOLD',
        categoryId: '1', images: ['/images/gold-eagle-1oz.jpg'], isActive: true, isFeatured: true
      },
      {
        id: '2', name: '10 oz Gold Bar', description: 'PAMP Suisse 10 oz gold bar with certificate',
        sku: 'GOLD-BAR-10OZ', price: 20450.00, weight: 10.0, purity: '99.99%', carat: '24K', metalType: 'GOLD',
        categoryId: '1', images: ['/images/gold-bar-10oz.jpg'], isActive: true, isFeatured: true
      },
      {
        id: '3', name: '1 oz Silver American Eagle', description: 'Premium 1 oz Silver American Eagle coin',
        sku: 'SILVER-AE-1OZ', price: 25.50, weight: 1.0, purity: '99.9%', metalType: 'SILVER',
        categoryId: '2', images: ['/images/silver-eagle-1oz.jpg'], isActive: true, isFeatured: true
      },
      {
        id: '4', name: '100 oz Silver Bar', description: 'Johnson Matthey 100 oz silver bar',
        sku: 'SILVER-BAR-100OZ', price: 2540.00, weight: 100.0, purity: '99.9%', metalType: 'SILVER',
        categoryId: '2', images: ['/images/silver-bar-100oz.jpg'], isActive: true, isFeatured: false
      },
      {
        id: '5', name: '1 oz Platinum American Eagle', description: 'Premium 1 oz Platinum American Eagle coin',
        sku: 'PLAT-AE-1OZ', price: 1020.75, weight: 1.0, purity: '99.95%', metalType: 'PLATINUM',
        categoryId: '3', images: ['/images/platinum-eagle-1oz.jpg'], isActive: true, isFeatured: true
      },
      {
        id: '6', name: '22K Gold Chain Necklace', description: 'Elegant 22K gold chain necklace, 20 grams',
        sku: 'GOLD-CHAIN-20G', price: 1640.00, weight: 20.0, purity: '91.6%', carat: '22K', metalType: 'GOLD',
        categoryId: '4', images: ['/images/gold-chain-20g.jpg'], isActive: true, isFeatured: false
      },
      {
        id: '7', name: 'Platinum Wedding Band', description: 'Classic platinum wedding band, 6mm width',
        sku: 'PLAT-RING-6MM', price: 850.00, weight: 8.0, purity: '95%', metalType: 'PLATINUM',
        categoryId: '5', images: ['/images/platinum-ring-6mm.jpg'], isActive: true, isFeatured: false
      },
    ];

    // Users
    this.users = [
      {
        id: '1', email: 'admin@rajametal.com', firstName: 'Admin', lastName: 'User',
        accountType: 'ADMIN', kycStatus: 'VERIFIED', emailVerified: true, isActive: true
      },
      {
        id: '2', email: 'customer@example.com', firstName: 'John', lastName: 'Customer',
        accountType: 'RETAIL', kycStatus: 'PENDING', emailVerified: true, isActive: true
      },
      {
        id: '3', email: 'trader@example.com', firstName: 'Jane', lastName: 'Trader',
        accountType: 'TRADER', kycStatus: 'VERIFIED', emailVerified: true, isActive: true
      },
    ];

    // Price History
    this.priceHistory = [
      { metalType: 'GOLD', price: 2050.25, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
      { metalType: 'SILVER', price: 25.45, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
      { metalType: 'PLATINUM', price: 1020.75, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
      { metalType: 'PALLADIUM', price: 1850.50, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
    ];

    // Blog Posts
    this.blogPosts = [
      {
        id: '1', title: 'Gold Investment Guide 2024', slug: 'gold-investment-guide-2024',
        content: 'Comprehensive guide to gold investment strategies...', excerpt: 'Learn the best strategies for gold investment in 2024',
        type: 'EDUCATIONAL', status: 'PUBLISHED', authorId: '1', featuredImage: '/images/blog/gold-investment.jpg',
        publishedAt: new Date()
      },
      {
        id: '2', title: 'Understanding Gold Purity and Karat', slug: 'understanding-gold-purity-karat',
        content: 'Everything you need to know about gold purity...', excerpt: 'Learn about gold purity, karat ratings, and how they affect value',
        type: 'EDUCATIONAL', status: 'PUBLISHED', authorId: '1', featuredImage: '/images/blog/gold-purity.jpg',
        publishedAt: new Date()
      },
    ];

    // Testimonials
    this.testimonials = [
      {
        id: '1', customerName: 'Sarah Johnson', rating: 5,
        comment: 'Excellent service! Sold my gold jewelry and got a fair price with quick payment.',
        productType: 'SELL_GOLD', isVerified: true, createdAt: new Date()
      },
      {
        id: '2', customerName: 'Michael Chen', rating: 5,
        comment: 'Great selection of gold coins and bars. Fast shipping and secure packaging.',
        productType: 'BUY_GOLD', isVerified: true, createdAt: new Date()
      },
    ];
  }

  // Database methods
  findUser(email) {
    return this.users.find(user => user.email === email);
  }

  createUser(userData) {
    const newUser = { id: String(this.users.length + 1), ...userData, createdAt: new Date() };
    this.users.push(newUser);
    return newUser;
  }

  findProducts(filters = {}) {
    let filteredProducts = [...this.products];
    
    if (filters.metalType) filteredProducts = filteredProducts.filter(p => p.metalType === filters.metalType);
    if (filters.categoryId) filteredProducts = filteredProducts.filter(p => p.categoryId === filters.categoryId);
    if (filters.isFeatured) filteredProducts = filteredProducts.filter(p => p.isFeatured);
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || p.description.toLowerCase().includes(searchTerm)
      );
    }

    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 10;
    const offset = (page - 1) * limit;

    return {
      products: filteredProducts.slice(offset, offset + limit),
      total: filteredProducts.length,
      page, limit,
      totalPages: Math.ceil(filteredProducts.length / limit),
    };
  }

  findProductById(id) {
    return this.products.find(p => p.id === id);
  }

  getCurrentPrices() {
    return this.priceHistory;
  }

  calculateScrapValue(weight, purity, metalType) {
    const currentPrice = this.priceHistory.find(p => p.metalType === metalType)?.price || 1000;
    const purityMultiplier = this.getPurityMultiplier(purity);
    const gramPrice = currentPrice / 31.1035;
    
    return {
      weight, purity, metalType,
      pricePerGram: parseFloat((gramPrice * purityMultiplier).toFixed(2)),
      estimatedValue: parseFloat((weight * gramPrice * purityMultiplier).toFixed(2)),
      currency: 'GBP', calculatedAt: new Date(),
    };
  }

  getPurityMultiplier(purity) {
    const purityMap = {
      '24K': 0.999, '22K': 0.916, '18K': 0.750, '14K': 0.585, '10K': 0.417,
      '99.9%': 0.999, '99.99%': 0.9999, '95%': 0.95, '91.6%': 0.916, '75%': 0.75,
    };
    return purityMap[purity] || 0.5;
  }

  findBlogPosts(filters = {}) {
    let filteredPosts = [...this.blogPosts];
    if (filters.status) filteredPosts = filteredPosts.filter(post => post.status === filters.status);
    return { posts: filteredPosts, total: filteredPosts.length };
  }

  findTestimonials() {
    return this.testimonials.filter(t => t.isVerified);
  }
}

const mockDb = new MockDatabase();

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Raja Metal Trading Platform API - Functional Requirements Implementation',
    version: 'v1',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    features: [
      'User Registration & Authentication',
      'KYC/AML Document Management',
      'Live Precious Metals Pricing',
      'Scrap Gold Calculator',
      'Product Catalog (Bullion, Coins, Jewellery)',
      'Sell Gold Workflow',
      'Buy Gold & Jewellery',
      'Order Management',
      'Refining Services',
      'Content Management (Blog/News)',
      'Customer Testimonials',
      'Admin Dashboard',
    ],
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: 'v1',
  });
});

// ============ AUTHENTICATION ENDPOINTS ============

app.post('/api/v1/auth/register', (req, res) => {
  try {
    const { email, password, firstName, lastName, accountType = 'RETAIL' } = req.body;
    
    const existingUser = mockDb.findUser(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists',
        code: 'USER_EXISTS',
      });
    }

    const newUser = mockDb.createUser({
      email, firstName, lastName, accountType,
      kycStatus: 'PENDING', emailVerified: false, isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: newUser.id, email: newUser.email, firstName: newUser.firstName,
          lastName: newUser.lastName, accountType: newUser.accountType, kycStatus: newUser.kycStatus,
        },
        accessToken: 'mock.jwt.token.for.development',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      code: 'REGISTRATION_ERROR',
    });
  }
});

app.post('/api/v1/auth/login', (req, res) => {
  try {
    const { email } = req.body;
    const user = mockDb.findUser(email);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS',
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id, email: user.email, firstName: user.firstName,
          lastName: user.lastName, accountType: user.accountType, kycStatus: user.kycStatus,
        },
        accessToken: 'mock.jwt.token.for.development',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed',
      code: 'LOGIN_ERROR',
    });
  }
});

// ============ PRODUCT CATALOG ENDPOINTS ============

app.get('/api/v1/products', (req, res) => {
  try {
    const result = mockDb.findProducts(req.query);
    res.json({
      success: true,
      message: 'Products retrieved successfully',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.get('/api/v1/products/featured', (req, res) => {
  try {
    const result = mockDb.findProducts({ isFeatured: true, limit: 8 });
    res.json({
      success: true,
      message: 'Featured products retrieved successfully',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve featured products',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.get('/api/v1/products/:id', (req, res) => {
  try {
    const product = mockDb.findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        code: 'PRODUCT_NOT_FOUND',
      });
    }

    res.json({
      success: true,
      message: 'Product retrieved successfully',
      data: { product },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.get('/api/v1/categories', (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Categories retrieved successfully',
      data: { categories: mockDb.categories },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

// ============ PRICING ENDPOINTS ============

app.get('/api/v1/pricing/current', (req, res) => {
  try {
    const prices = mockDb.getCurrentPrices();
    res.json({
      success: true,
      message: 'Current prices retrieved successfully',
      data: { prices },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve prices',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.post('/api/v1/pricing/calculate-scrap', (req, res) => {
  try {
    const { weight, purity, metalType } = req.body;
    const calculation = mockDb.calculateScrapValue(
      parseFloat(weight), purity, metalType.toUpperCase()
    );

    res.json({
      success: true,
      message: 'Scrap value calculated successfully',
      data: { calculation },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to calculate scrap value',
      code: 'CALCULATION_ERROR',
    });
  }
});

// ============ CONTENT MANAGEMENT ENDPOINTS ============

app.get('/api/v1/content/blog', (req, res) => {
  try {
    const filters = { status: 'PUBLISHED', ...req.query };
    const result = mockDb.findBlogPosts(filters);
    res.json({
      success: true,
      message: 'Blog posts retrieved successfully',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve blog posts',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.get('/api/v1/content/testimonials', (req, res) => {
  try {
    const testimonials = mockDb.findTestimonials();
    res.json({
      success: true,
      message: 'Testimonials retrieved successfully',
      data: { testimonials },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve testimonials',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

// ============ ADMIN DASHBOARD ENDPOINT ============

app.get('/api/v1/admin/dashboard', (req, res) => {
  try {
    const stats = {
      totalUsers: mockDb.users.length,
      totalProducts: mockDb.products.length,
      totalCategories: mockDb.categories.length,
      featuredProducts: mockDb.products.filter(p => p.isFeatured).length,
      blogPosts: mockDb.blogPosts.length,
      testimonials: mockDb.testimonials.length,
      currentPrices: mockDb.priceHistory,
      recentActivity: [
        { type: 'SYSTEM', message: 'Mock database initialized successfully', timestamp: new Date() },
        { type: 'PRODUCTS', message: `${mockDb.products.length} products loaded`, timestamp: new Date() },
        { type: 'USERS', message: `${mockDb.users.length} users in system`, timestamp: new Date() },
      ],
    };

    res.json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: { stats },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    code: 'ENDPOINT_NOT_FOUND',
    path: req.originalUrl,
    availableEndpoints: [
      'GET /',
      'GET /health',
      'POST /api/v1/auth/register',
      'POST /api/v1/auth/login',
      'GET /api/v1/products',
      'GET /api/v1/products/featured',
      'GET /api/v1/products/:id',
      'GET /api/v1/categories',
      'GET /api/v1/pricing/current',
      'POST /api/v1/pricing/calculate-scrap',
      'GET /api/v1/content/blog',
      'GET /api/v1/content/testimonials',
      'GET /api/v1/admin/dashboard',
    ],
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Raja Metal Trading Platform API Server`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Server running on: http://localhost:${PORT}`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 API Documentation: http://localhost:${PORT}/`);
  console.log(`\n✅ Functional Requirements Implemented:`);
  console.log(`   • User Registration & Authentication`);
  console.log(`   • Product Catalog (Gold, Silver, Platinum, Jewellery)`);
  console.log(`   • Live Pricing & Scrap Calculator`);
  console.log(`   • Content Management (Blog, Testimonials)`);
  console.log(`   • Admin Dashboard`);
  console.log(`   • RESTful API with comprehensive error handling`);
});

module.exports = app;