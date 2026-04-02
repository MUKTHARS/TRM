import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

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

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Raja Metal Trading Platform API',
    version: 'v1',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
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

// Import mock database
import { mockDb } from './config/mock-database';

// Simple middleware for parsing JSON and handling async errors
const asyncHandler = (fn: any) => (req: any, res: any, next: any) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ============ AUTHENTICATION ENDPOINTS ============

app.post('/api/v1/auth/register', asyncHandler(async (req: any, res: any) => {
  try {
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      phoneNumber,
      dateOfBirth,
      addressLine1,
      addressLine2,
      zipCode,
      city = '', // Add these defaults
      state = '',
      country = 'United Kingdom',
      accountType = 'RETAIL' 
    } = req.body;

    // Check if user exists
    const existingUser = await mockDb.findUser(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists',
        code: 'USER_EXISTS',
      });
    }

    // Create new user
    const newUser = await mockDb.createUser({
      email,
      passwordHash: '$2b$12$mock.hash.for.development',
      firstName,
      lastName,
      phoneNumber: phoneNumber || null,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      accountType,
      kycStatus: 'PENDING',
      emailVerified: false,
      isActive: true,
      // Store ALL address data in metadata for mock database
      metadata: {
        addressLine1: addressLine1 || '',
        addressLine2: addressLine2 || '',
        city: city,
        state: state,
        postalCode: zipCode || '', // This is the postal code
        country: country,
        // Also store them separately for easy access
        fullAddress: `${addressLine1 || ''} ${addressLine2 || ''}, ${city}, ${state} ${zipCode}, ${country}`
      }
    });

    // For mock database, we also create a mock address entry
    if (addressLine1 || zipCode) {
      await mockDb.createAddress({
        userId: newUser.id,
        type: 'SHIPPING',
        firstName: firstName,
        lastName: lastName,
        addressLine1: addressLine1 || '',
        addressLine2: addressLine2 || '',
        city: city,
        state: state,
        postalCode: zipCode || '',
        country: country,
        phoneNumber: phoneNumber || '',
        isDefault: true
      });
    }

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          phoneNumber: newUser.phoneNumber,
          dateOfBirth: newUser.dateOfBirth,
          accountType: newUser.accountType,
          kycStatus: newUser.kycStatus,
          // Include address in response
          address: {
            addressLine1: addressLine1 || '',
            addressLine2: addressLine2 || '',
            city: city,
            state: state,
            postalCode: zipCode || '',
            country: country
          }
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
}));


app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await mockDb.findUser(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS',
      });
    }

    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          accountType: user.accountType,
          kycStatus: user.kycStatus,
        },
        accessToken: 'mock.jwt.token.for.development',
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Login failed',
      code: 'LOGIN_ERROR',
    });
  }
});

// ============ KYC ENDPOINTS ============

app.post('/api/v1/kyc/documents', async (req, res) => {
  try {
    const { userId, documentType, documentNumber } = req.body;

    const document = await mockDb.createKycDocument({
      userId,
      documentType,
      documentNumber,
      documentUrl: `/uploads/kyc/${documentType.toLowerCase()}-${Date.now()}.pdf`,
      status: 'PENDING_REVIEW',
      uploadedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'KYC document uploaded successfully',
      data: { document },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Document upload failed',
      code: 'UPLOAD_ERROR',
    });
  }
});

app.get('/api/v1/kyc/documents/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const documents = await mockDb.findKycDocuments(userId);

    res.json({
      success: true,
      message: 'KYC documents retrieved successfully',
      data: { documents },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve documents',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

// ============ PRODUCT CATALOG ENDPOINTS ============

app.get('/api/v1/products', async (req, res) => {
  try {
    const filters = req.query;
    const result = await mockDb.findProducts(filters);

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

app.get('/api/v1/products/featured', async (req, res) => {
  try {
    const result = await mockDb.findProducts({ isFeatured: true, limit: 8 });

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

app.get('/api/v1/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await mockDb.findProductById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        code: 'PRODUCT_NOT_FOUND',
      });
    }

    return res.json({
      success: true,
      message: 'Product retrieved successfully',
      data: { product },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve product',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.get('/api/v1/categories', async (req, res) => {
  try {
    const categories = await mockDb.findCategories();

    res.json({
      success: true,
      message: 'Categories retrieved successfully',
      data: { categories },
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

app.get('/api/v1/pricing/current', async (req, res) => {
  try {
    const prices = await mockDb.getCurrentPrices();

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

app.get('/api/v1/pricing/:metalType/history', async (req, res) => {
  try {
    const { metalType } = req.params;
    const { days = 30 } = req.query;

    const history = await mockDb.getPriceHistory(metalType.toUpperCase(), parseInt(days as string));

    res.json({
      success: true,
      message: 'Price history retrieved successfully',
      data: { history },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve price history',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.post('/api/v1/pricing/calculate-scrap', async (req, res) => {
  try {
    const { weight, purity, metalType } = req.body;

    const calculation = await mockDb.calculateScrapValue(
      parseFloat(weight),
      purity,
      metalType.toUpperCase(),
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

// ============ SELL GOLD WORKFLOW ENDPOINTS ============

app.post('/api/v1/sell/request', async (req, res) => {
  try {
    const sellRequest = await mockDb.createSellRequest(req.body);

    // Auto-create courier kit if requested
    if (req.body.courierKitRequested) {
      await mockDb.createCourierKit({
        sellRequestId: sellRequest.id,
        status: 'PREPARING',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Sell request created successfully',
      data: { sellRequest },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create sell request',
      code: 'CREATION_ERROR',
    });
  }
});

app.get('/api/v1/sell/requests/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const requests = await mockDb.findSellRequests(userId);

    res.json({
      success: true,
      message: 'Sell requests retrieved successfully',
      data: { requests },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve sell requests',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.get('/api/v1/courier/kits/:sellRequestId', async (req, res) => {
  try {
    const { sellRequestId } = req.params;
    const kits = await mockDb.findCourierKits(sellRequestId);

    res.json({
      success: true,
      message: 'Courier kits retrieved successfully',
      data: { kits },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve courier kits',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.post('/api/v1/valuations', async (req, res) => {
  try {
    const valuation = await mockDb.createValuation(req.body);

    res.status(201).json({
      success: true,
      message: 'Valuation created successfully',
      data: { valuation },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create valuation',
      code: 'CREATION_ERROR',
    });
  }
});

app.get('/api/v1/valuations/:sellRequestId', async (req, res) => {
  try {
    const { sellRequestId } = req.params;
    const valuations = await mockDb.findValuations(sellRequestId);

    res.json({
      success: true,
      message: 'Valuations retrieved successfully',
      data: { valuations },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve valuations',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

// ============ ORDER MANAGEMENT ENDPOINTS ============

app.post('/api/v1/orders', async (req, res) => {
  try {
    const order = await mockDb.createOrder(req.body);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order },
    });
  } catch (error: any) {
    const message = typeof error?.message === 'string' ? error.message : 'Failed to create order';
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message,
      code: 'CREATION_ERROR',
    });
  }
});

app.get('/api/v1/orders/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await mockDb.findOrders(userId);

    res.json({
      success: true,
      message: 'Orders retrieved successfully',
      data: { orders },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve orders',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.put('/api/v1/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await mockDb.updateOrder(id, req.body);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        code: 'ORDER_NOT_FOUND',
      });
    }

    return res.json({
      success: true,
      message: 'Order updated successfully',
      data: { order },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update order',
      code: 'UPDATE_ERROR',
    });
  }
});

// ============ REFINING SERVICES ENDPOINTS ============

app.post('/api/v1/refining/request', async (req, res) => {
  try {
    const refiningRequest = await mockDb.createRefiningRequest(req.body);

    res.status(201).json({
      success: true,
      message: 'Refining request created successfully',
      data: { refiningRequest },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create refining request',
      code: 'CREATION_ERROR',
    });
  }
});

app.get('/api/v1/refining/requests/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const requests = await mockDb.findRefiningRequests(userId);

    res.json({
      success: true,
      message: 'Refining requests retrieved successfully',
      data: { requests },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve refining requests',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

// ============ CONTENT MANAGEMENT ENDPOINTS ============

app.get('/api/v1/content/blog', async (req, res) => {
  try {
    const filters = { status: 'PUBLISHED', ...req.query };
    const result = await mockDb.findBlogPosts(filters);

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

app.get('/api/v1/content/blog/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const post = await mockDb.findBlogPostBySlug(slug);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
        code: 'POST_NOT_FOUND',
      });
    }

    return res.json({
      success: true,
      message: 'Blog post retrieved successfully',
      data: { post },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve blog post',
      code: 'RETRIEVAL_ERROR',
    });
  }
});

app.get('/api/v1/content/testimonials', async (req, res) => {
  try {
    const testimonials = await mockDb.findTestimonials();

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

// ============ ADMIN ENDPOINTS ============

app.get('/api/v1/admin/dashboard', async (req, res) => {
  try {
    const stats = {
      totalUsers: (await mockDb.findUser('')).length || 0,
      totalOrders: (await mockDb.findOrders()).length,
      totalSellRequests: (await mockDb.findSellRequests()).length,
      totalRefiningRequests: (await mockDb.findRefiningRequests()).length,
      pendingKycDocuments: (await mockDb.findKycDocuments('')).filter((doc: any) => doc.status === 'PENDING_REVIEW').length,
      recentActivity: [
        { type: 'ORDER', message: 'New order ORD-2024-001 created', timestamp: new Date() },
        { type: 'SELL_REQUEST', message: 'Sell request SR-2024-001 submitted', timestamp: new Date() },
        { type: 'KYC', message: 'KYC document uploaded for review', timestamp: new Date() },
      ],
    };

    return res.json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: { stats },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data',
      code: 'RETRIEVAL_ERROR',
    });
  }
});


// ============ ADDRESS ENDPOINTS ============

app.get('/api/v1/addresses', asyncHandler(async (req: any, res: any) => {
  try {
    // Get user ID from query or default
    const userId = req.query.userId || 'current-user-id';
    
    console.log('Fetching addresses for user:', userId);
    
    // Return mock addresses
    const mockAddresses = [
      {
        id: 'addr-1',
        userId: userId,
        type: 'SHIPPING',
        firstName: 'John',
        lastName: 'Doe',
        addressLine1: '123 Main Street',
        addressLine2: 'Apt 4B',
        city: 'London',
        state: 'Greater London',
        postalCode: 'SW1A 1AA',
        country: 'GB',
        phoneNumber: '+44 20 7123 4567',
        isDefault: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'addr-2',
        userId: userId,
        type: 'BILLING',
        firstName: 'John',
        lastName: 'Doe',
        addressLine1: '456 Business Avenue',
        city: 'London',
        state: 'Greater London',
        postalCode: 'EC1A 1BB',
        country: 'GB',
        phoneNumber: '+44 20 7654 3210',
        isDefault: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    res.status(200).json({
      success: true,
      message: 'Addresses retrieved successfully',
      data: mockAddresses,
    });
  } catch (error) {
    console.error('Address retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve addresses',
      code: 'ADDRESS_RETRIEVAL_ERROR',
    });
  }
}));

// ============ ADDRESS ENDPOINTS ============

app.post('/api/v1/addresses', asyncHandler(async (req: any, res: any) => {
  try {
    const addressData = req.body;
    
    console.log('Creating address with data:', JSON.stringify(addressData, null, 2));
    
    // Validate required fields including firstName and lastName
    const requiredFields = ['type', 'addressLine1', 'city', 'postalCode', 'firstName', 'lastName'];
    const missingFields = requiredFields.filter(field => !addressData[field]);
    
    if (missingFields.length > 0) {
      console.log('Missing fields:', missingFields);
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
        code: 'ADDRESS_VALIDATION_ERROR',
        missingFields: missingFields
      });
    }

    // Generate mock address ID
    const addressId = `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Build complete address object with all required fields
    const mockAddress = {
      id: addressId,
      userId: addressData.userId || 'current-user-id',
      type: addressData.type,
      firstName: addressData.firstName,
      lastName: addressData.lastName,
      company: addressData.company || '',
      addressLine1: addressData.addressLine1,
      addressLine2: addressData.addressLine2 || '',
      city: addressData.city,
      state: addressData.state || '',
      postalCode: addressData.postalCode,
      country: addressData.country || 'GB',
      phoneNumber: addressData.phoneNumber || '',
      isDefault: addressData.isDefault || false,
      notes: addressData.notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('Created mock address:', JSON.stringify(mockAddress, null, 2));

    // // Add to mock database
    // mockDb.addresses.push(mockAddress);

    res.status(201).json({
      success: true,
      message: 'Address created successfully',
      data: mockAddress,
    });
  } catch (error: any) {
    console.error('Address creation error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to create address',
      code: 'ADDRESS_CREATION_ERROR',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}));

// ============ ORDER ENDPOINTS ============

// ============ ORDER ENDPOINTS ============

app.post('/api/v1/orders', asyncHandler(async (req: any, res: any) => {
  try {
    const { 
      shippingAddressId, 
      billingAddressId, 
      deliveryMethod, 
      deliveryNotes,
      orderItems,
      notes 
    } = req.body;

    console.log('Creating order with data:', req.body);

    // Validate required fields
    if (!shippingAddressId || !billingAddressId || !orderItems || !Array.isArray(orderItems)) {
      return res.status(400).json({
        success: false,
        message: 'Missing required order fields',
        code: 'ORDER_VALIDATION_ERROR',
      });
    }

    // Create mock order
    const orderId = `order-${Date.now()}`;
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
    
    // Calculate total amount
    const totalAmount = orderItems.reduce((sum: number, item: any) => {
      return sum + (item.unitPrice * item.quantity);
    }, 0);

    const mockOrder = {
      id: orderId,
      orderNumber: orderNumber,
      userId: 'current-user-id',
      status: 'PENDING_PAYMENT',
      shippingAddressId,
      billingAddressId,
      deliveryMethod: deliveryMethod || 'delivery',
      deliveryNotes: deliveryNotes || '',
      notes: notes || '',
      orderItems: orderItems.map((item: any, index: number) => ({
        id: `item-${index + 1}`,
        ...item,
        productName: `Product ${item.productId}`,
        totalPrice: item.unitPrice * item.quantity
      })),
      totalAmount: totalAmount,
      subtotalAmount: totalAmount * 0.92,
      taxAmount: totalAmount * 0.08,
      shippingAmount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log('Created mock order:', mockOrder);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: mockOrder,
    });
  } catch (error: any) {
    const errMsg = typeof error?.message === 'string' ? error.message : 'Failed to create order';
    console.error('Order creation error:', error);
    res.status(500).json({
      success: false,
      message: errMsg,
      code: 'ORDER_CREATION_ERROR',
      ...(errMsg && { error: { message: errMsg } }),
    });
  }
}));

// ============ UPLOAD ENDPOINT ============

app.post('/api/v1/upload', asyncHandler(async (req: any, res: any) => {
  try {
    // For mock, just return a mock URL
    const mockFileUrl = `https://mock-cdn.titanforgemetals.com/uploads/payment-proofs/proof-${Date.now()}.jpg`;
    
    res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: mockFileUrl,
        filename: `payment-proof-${Date.now()}.jpg`,
        size: 1024 * 1024, // 1MB mock
        mimeType: 'image/jpeg'
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to upload file',
      code: 'UPLOAD_ERROR',
    });
  }
}));

// ============ PAYMENT PROCESSING ENDPOINT ============

app.post('/api/v1/payment/process', asyncHandler(async (req: any, res: any) => {
  try {
    const { 
      orderId, 
      paymentMethod, 
      amount, 
      currency,
      transactionRefId,
      paymentProof,
      notes 
    } = req.body;

    // Mock payment processing
    const paymentId = `pay-${Date.now()}`;
    
    res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      data: {
        id: paymentId,
        orderId,
        paymentMethod,
        amount,
        currency,
        transactionRefId,
        paymentProof,
        status: 'VERIFICATION_PENDING',
        notes,
        processedAt: new Date().toISOString()
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Payment processing failed',
      code: 'PAYMENT_ERROR',
    });
  }
}));


// app.get('/api/v1/addresses', asyncHandler(async (req: any, res: any) => {
//   try {
//     // In real app, you would fetch from database with user ID from auth
//     // For mock, return some sample addresses
//     const mockAddresses = [
//       {
//         id: 'addr-1',
//         userId: 'current-user',
//         type: 'SHIPPING',
//         addressLine1: '123 Main Street',
//         city: 'London',
//         state: 'Greater London',
//         postalCode: userPostcode || 'SW1A 1AA', // Use the user's postcode if available
//         country: 'GB',
//         isDefault: true,
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString()
//       }
//     ];

//     res.status(200).json({
//       success: true,
//       message: 'Addresses retrieved successfully',
//       data: mockAddresses,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to retrieve addresses',
//       code: 'ADDRESS_RETRIEVAL_ERROR',
//     });
//   }
// }));


// ============ NOTIFICATION ENDPOINTS ============

app.get('/api/v1/notifications/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await mockDb.findNotifications(userId);

    res.json({
      success: true,
      message: 'Notifications retrieved successfully',
      data: { notifications },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications',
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
  });
});

// Error handler
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 API available at: http://localhost:${PORT}`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});

export default app;