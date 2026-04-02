/**
 * Mock database service for development without PostgreSQL
 * Implements all functional requirements for Raja Metal Trading Platform
 */

export class MockDatabase {
  private static instance: MockDatabase;
  private users: any[] = [];
  private products: any[] = [];
  private categories: any[] = [];
  private orders: any[] = [];
  private sellRequests: any[] = [];
  private courierKits: any[] = [];
  private valuations: any[] = [];
  private refiningRequests: any[] = [];
  private kycDocuments: any[] = [];
  private priceHistory: any[] = [];
  private blogPosts: any[] = [];
  private testimonials: any[] = [];
  private notifications: any[] = [];
private addresses: any[] = [];
  private constructor() {
    this.seedMockData();
  }

public async createAddress(addressData: any) {
  console.log('Mock DB: Creating address with data:', addressData);
  
  const addressId = `addr-${this.addresses.length + 1}`;
  
  const newAddress = {
    id: addressId,
    ...addressData,
    userId: addressData.userId || 'mock-user-id',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  this.addresses.push(newAddress);
  console.log('Mock DB: Address created successfully:', newAddress);
  return newAddress;
}

// public async createOrder(orderData: any) {
//   const orderId = `order-${this.orders.length + 1}`;
//   const orderNumber = `ORD-${new Date().getFullYear()}-${String(this.orders.length + 1).padStart(4, '0')}`;
  
//   const newOrder = {
//     id: orderId,
//     orderNumber,
//     status: 'PENDING_PAYMENT',
//     ...orderData,
//     createdAt: new Date(),
//     updatedAt: new Date(),
//   };
  
//   this.orders.push(newOrder);
//   return newOrder;
// }

public async findAddresses(userId?: string) {
  console.log('Mock DB: Finding addresses for user', userId);
  
  if (userId) {
    return this.addresses.filter(addr => addr.userId === userId);
  }
  return this.addresses;
}

public async createOrder(orderData: any) {
  console.log('Mock DB: Creating order', orderData);
  
  const orderId = `order-${this.orders.length + 1}`;
  const orderNumber = `ORD-${new Date().getFullYear()}-${String(this.orders.length + 1).padStart(4, '0')}`;
  
  // Calculate total
  const totalAmount = orderData.orderItems?.reduce((sum: number, item: any) => {
    return sum + (item.unitPrice * item.quantity);
  }, 0) || 0;
  
  const newOrder = {
    id: orderId,
    orderNumber,
    userId: 'mock-user-id',
    status: 'PENDING_PAYMENT',
    ...orderData,
    totalAmount,
    subtotalAmount: totalAmount * 0.92,
    taxAmount: totalAmount * 0.08,
    shippingAmount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  this.orders.push(newOrder);
  console.log('Mock DB: Order created', newOrder);
  return newOrder;
}

  public static getInstance(): MockDatabase {
    if (!MockDatabase.instance) {
      MockDatabase.instance = new MockDatabase();
    }
    return MockDatabase.instance;
  }

  private seedMockData() {
    // Mock categories - Comprehensive product categories
    this.categories = [
      {
        id: '1',
        name: 'Platinum',
        slug: 'platinum',
        description: 'Platinum bullion',
        isActive: true,
        sortOrder: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        name: 'Silver',
        slug: 'silver',
        description: 'Silver bullion',
        isActive: true,
        sortOrder: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '3',
        name: 'Gold',
        slug: 'gold',
        description: 'Gold bullion',
        isActive: true,
        sortOrder: 3,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '4',
        name: 'Gold Bars',
        slug: 'gold-bars',
        description: 'Gold bars',
        isActive: true,
        sortOrder: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '5',
        name: 'Gold Coins',
        slug: 'gold-coins',
        description: 'Gold coins',
        isActive: true,
        sortOrder: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '6',
        name: 'Silver Coins',
        slug: 'silver-coins',
        description: 'Silver coins',
        isActive: true,
        sortOrder: 6,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '7',
        name: 'Silver Bars',
        slug: 'silver-bars',
        description: 'Silver bars',
        isActive: true,
        sortOrder: 7,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '8',
        name: 'Platinum Bars',
        slug: 'platinum-bars',
        description: 'Platinum bars',
        isActive: true,
        sortOrder: 8,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '9',
        name: 'Platinum Coins',
        slug: 'platinum-coins',
        description: 'Platinum coins',
        isActive: true,
        sortOrder: 9,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock products - Comprehensive product catalog
    this.products = [
      // Gold Bullion
      {
        id: '1',
        name: '1 oz Gold American Eagle',
        description: 'Premium 1 oz Gold American Eagle coin with government backing',
        shortDescription: '1 oz Gold American Eagle',
        sku: 'GOLD-AE-1OZ',
        price: 1614.17,
        weight: 1.0,
        purity: '99.9%',
        carat: '24K',
        metalType: 'GOLD',
        categoryId: '1',
        images: ['/images/gold-eagle-1oz.jpg'],
        isActive: true,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        name: '10 oz Gold Bar',
        description: 'PAMP Suisse 10 oz gold bar with certificate',
        shortDescription: '10 oz Gold Bar',
        sku: 'GOLD-BAR-10OZ',
        price: 16097.64,
        weight: 10.0,
        purity: '99.99%',
        carat: '24K',
        metalType: 'GOLD',
        categoryId: '1',
        images: ['/images/gold-bar-10oz.jpg'],
        isActive: true,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      
      // Silver Bullion
      {
        id: '3',
        name: '1 oz Silver American Eagle',
        description: 'Premium 1 oz Silver American Eagle coin',
        shortDescription: '1 oz Silver American Eagle',
        sku: 'SILVER-AE-1OZ',
        price: 20.08,
        weight: 1.0,
        purity: '99.9%',
        metalType: 'SILVER',
        categoryId: '2',
        images: ['/images/silver-eagle-1oz.jpg'],
        isActive: true,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '4',
        name: '100 oz Silver Bar',
        description: 'Johnson Matthey 100 oz silver bar',
        shortDescription: '100 oz Silver Bar',
        sku: 'SILVER-BAR-100OZ',
        price: 2000.79,
        weight: 100.0,
        purity: '99.9%',
        metalType: 'SILVER',
        categoryId: '2',
        images: ['/images/silver-bar-100oz.jpg'],
        isActive: true,
        isFeatured: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // Platinum
      {
        id: '5',
        name: '1 oz Platinum American Eagle',
        description: 'Premium 1 oz Platinum American Eagle coin',
        shortDescription: '1 oz Platinum American Eagle',
        sku: 'PLAT-AE-1OZ',
        price: 803.70,
        weight: 1.0,
        purity: '99.95%',
        metalType: 'PLATINUM',
        categoryId: '3',
        images: ['/images/platinum-eagle-1oz.jpg'],
        isActive: true,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // Gold Jewellery
      {
        id: '6',
        name: '22K Gold Chain Necklace',
        description: 'Elegant 22K gold chain necklace, 20 grams',
        shortDescription: '22K Gold Chain Necklace',
        sku: 'GOLD-CHAIN-20G',
        price: 1291.34,
        weight: 20.0,
        purity: '91.6%',
        carat: '22K',
        metalType: 'GOLD',
        categoryId: '4',
        images: ['/images/gold-chain-20g.jpg'],
        isActive: true,
        isFeatured: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // Wedding Rings
      {
        id: '7',
        name: 'Platinum Wedding Band',
        description: 'Classic platinum wedding band, 6mm width',
        shortDescription: 'Platinum Wedding Band',
        sku: 'PLAT-RING-6MM',
        price: 669.29,
        weight: 8.0,
        purity: '95%',
        metalType: 'PLATINUM',
        categoryId: '5',
        images: ['/images/platinum-ring-6mm.jpg'],
        isActive: true,
        isFeatured: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock users - Different user types
    this.users = [
      {
        id: '1',
        email: 'admin@rajametal.com',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VjPoyNdO2', // password: admin123
        firstName: 'Admin',
        lastName: 'User',
        phoneNumber: '+1-555-0001',
        accountType: 'ADMIN',
        kycStatus: 'VERIFIED',
        emailVerified: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        userRoles: [
          {
            id: '1',
            userId: '1',
            roleName: 'ADMIN',
            permissions: {},
            isActive: true,
            assignedAt: new Date(),
          },
        ],
      },
      {
        id: '2',
        email: 'customer@example.com',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VjPoyNdO2', // password: customer123
        firstName: 'John',
        lastName: 'Customer',
        phoneNumber: '+1-555-0002',
        accountType: 'RETAIL',
        kycStatus: 'PENDING',
        emailVerified: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        userRoles: [
          {
            id: '2',
            userId: '2',
            roleName: 'CUSTOMER',
            permissions: {},
            isActive: true,
            assignedAt: new Date(),
          },
        ],
      },
      {
        id: '3',
        email: 'trader@example.com',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VjPoyNdO2', // password: trader123
        firstName: 'Jane',
        lastName: 'Trader',
        phoneNumber: '+1-555-0003',
        accountType: 'TRADER',
        kycStatus: 'VERIFIED',
        emailVerified: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        userRoles: [
          {
            id: '3',
            userId: '3',
            roleName: 'CUSTOMER',
            permissions: {},
            isActive: true,
            assignedAt: new Date(),
          },
        ],
      },
    ];

    // Mock price history
    this.priceHistory = [
      { metalType: 'GOLD', price: 1614.45, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
      { metalType: 'SILVER', price: 20.04, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
      { metalType: 'PLATINUM', price: 803.70, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
      { metalType: 'PALLADIUM', price: 1456.69, currency: 'GBP', unit: 'oz', timestamp: new Date(), source: 'LBMA' },
    ];

    // Mock blog posts
    this.blogPosts = [
      {
        id: '1',
        title: 'Gold Investment Guide 2024',
        slug: 'gold-investment-guide-2024',
        content: 'Comprehensive guide to gold investment strategies...',
        excerpt: 'Learn the best strategies for gold investment in 2024',
        type: 'EDUCATIONAL',
        status: 'PUBLISHED',
        authorId: '1',
        featuredImage: '/images/blog/gold-investment.jpg',
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        title: 'Understanding Gold Purity and Karat',
        slug: 'understanding-gold-purity-karat',
        content: 'Everything you need to know about gold purity...',
        excerpt: 'Learn about gold purity, karat ratings, and how they affect value',
        type: 'EDUCATIONAL',
        status: 'PUBLISHED',
        authorId: '1',
        featuredImage: '/images/blog/gold-purity.jpg',
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock testimonials
    this.testimonials = [
      {
        id: '1',
        customerName: 'Sarah Johnson',
        rating: 5,
        comment: 'Excellent service! Sold my gold jewelry and got a fair price with quick payment.',
        productType: 'SELL_GOLD',
        isVerified: true,
        createdAt: new Date(),
      },
      {
        id: '2',
        customerName: 'Michael Chen',
        rating: 5,
        comment: 'Great selection of gold coins and bars. Fast shipping and secure packaging.',
        productType: 'BUY_GOLD',
        isVerified: true,
        createdAt: new Date(),
      },
    ];

    // Mock sell requests
    this.sellRequests = [
      {
        id: '1',
        userId: '2',
        requestNumber: 'SR-2024-001',
        status: 'PENDING_VALUATION',
        itemType: 'JEWELRY',
        estimatedWeight: 25.5,
        estimatedPurity: '18K',
        description: 'Gold necklace and earrings set',
        courierKitRequested: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock courier kits
    this.courierKits = [
      {
        id: '1',
        sellRequestId: '1',
        trackingNumber: 'CK-2024-001',
        status: 'DISPATCHED',
        dispatchedAt: new Date(),
        expectedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock valuations
    this.valuations = [
      {
        id: '1',
        sellRequestId: '1',
        valuationNumber: 'VAL-2024-001',
        status: 'COMPLETED',
        actualWeight: 24.8,
        actualPurity: '18K',
        pricePerGram: 65.50,
        totalValue: 1623.40,
        cctvVerified: true,
        valuationDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock refining requests
    this.refiningRequests = [
      {
        id: '1',
        userId: '3',
        requestNumber: 'REF-2024-001',
        status: 'IN_PROGRESS',
        itemType: 'SCRAP_GOLD',
        grossWeight: 500.0,
        estimatedPurity: '14K',
        refiningType: 'FULL_REFINING',
        commission: 2.5, // percentage
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock KYC documents
    this.kycDocuments = [
      {
        id: '1',
        userId: '2',
        documentType: 'PASSPORT',
        documentNumber: 'P123456789',
        documentUrl: '/uploads/kyc/passport-123.pdf',
        status: 'PENDING_REVIEW',
        uploadedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Mock orders
    this.orders = [
      {
        id: '1',
        userId: '2',
        orderNumber: 'ORD-2024-001',
        status: 'CONFIRMED',
        totalAmount: 2075.50,
        subtotalAmount: 2050.00,
        taxAmount: 0.00,
        shippingAmount: 25.50,
        items: [
          {
            productId: '1',
            quantity: 1,
            unitPrice: 2050.00,
            totalPrice: 2050.00,
          },
        ],
        shippingAddress: {
          firstName: 'John',
          lastName: 'Customer',
          addressLine1: '123 Main St',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'USA',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
  }

  // Mock database methods
  public async findUser(email: string) {
    return this.users.find(user => user.email === email);
  }

  public async createUser(userData: any) {
    const newUser = {
      id: String(this.users.length + 1),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(newUser);
    return newUser;
  }

  public async findProducts(filters: any = {}) {
    let filteredProducts = [...this.products];

    if (filters.metalType) {
      filteredProducts = filteredProducts.filter(p => p.metalType === filters.metalType);
    }

    if (filters.isFeatured) {
      filteredProducts = filteredProducts.filter(p => p.isFeatured);
    }

    return {
      products: filteredProducts,
      total: filteredProducts.length,
      page: 1,
      limit: 10,
      totalPages: 1,
    };
  }

  public async findProductById(id: string) {
    return this.products.find(p => p.id === id);
  }

  public async findCategories() {
    return this.categories;
  }

  // ============ KYC METHODS ============

  public async createKycDocument(kycData: any) {
    const newDocument = {
      id: String(this.kycDocuments.length + 1),
      status: 'PENDING_REVIEW',
      ...kycData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.kycDocuments.push(newDocument);
    return newDocument;
  }

  public async findKycDocuments(userId?: string) {
    if (userId) {
      return this.kycDocuments.filter(doc => doc.userId === userId);
    }
    return this.kycDocuments;
  }

  // ============ PRICING METHODS ============

  public async getCurrentPrices() {
    return this.priceHistory;
  }

  public async getPriceHistory(metalType: string, days: number = 30) {
    return this.priceHistory.filter(item => item.metalType === metalType);
  }

  public async calculateScrapValue(weight: number, purity: string, metalType: string) {
    const currentPrice = this.priceHistory.find(p => p.metalType === metalType);
    const pricePerGram = currentPrice ? currentPrice.price / 31.1035 : 0; // 1 oz = 31.1035 grams
    const purityMultiplier = this.getPurityMultiplier(purity);
    const estimatedValue = weight * pricePerGram * purityMultiplier;

    return {
      weight,
      purity,
      metalType,
      spotPrice: currentPrice?.price || 0,
      purityMultiplier,
      estimatedValue: Math.round(estimatedValue * 100) / 100,
      currency: 'GBP',
    };
  }

  // ============ SELL REQUEST METHODS ============

  public async createSellRequest(sellData: any) {
    const newSellRequest = {
      id: String(this.sellRequests.length + 1),
      requestNumber: `SR-2024-${String(this.sellRequests.length + 1).padStart(3, '0')}`,
      status: 'PENDING_VALUATION',
      ...sellData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.sellRequests.push(newSellRequest);
    return newSellRequest;
  }

  public async createCourierKit(kitData: any) {
    const newKit = {
      id: String(this.courierKits.length + 1),
      trackingNumber: `CK-2024-${String(this.courierKits.length + 1).padStart(3, '0')}`,
      dispatchedAt: new Date(),
      expectedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      ...kitData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.courierKits.push(newKit);
    return newKit;
  }

  public async findSellRequests(userId?: string) {
    if (userId) {
      return this.sellRequests.filter(req => req.userId === userId);
    }
    return this.sellRequests;
  }

  public async findCourierKits(sellRequestId?: string) {
    if (sellRequestId) {
      return this.courierKits.filter(kit => kit.sellRequestId === sellRequestId);
    }
    return this.courierKits;
  }

  private getPurityMultiplier(purity: string): number {
    const purityMap: Record<string, number> = {
      '24K': 0.9999,
      '22K': 0.916,
      '18K': 0.75,
      '14K': 0.585,
      '10K': 0.4167,
      '99.99%': 0.9999,
      '99.9%': 0.999,
      '91.6%': 0.916,
      '75%': 0.75,
      '58.5%': 0.585,
    };
    return purityMap[purity] || 0.9;
  }

  // ============ VALUATION METHODS ============

  public async createValuation(valuationData: any) {
    const newValuation = {
      id: String(this.valuations.length + 1),
      valuationNumber: `VAL-2024-${String(this.valuations.length + 1).padStart(3, '0')}`,
      status: 'PENDING',
      cctvVerified: false,
      ...valuationData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.valuations.push(newValuation);
    return newValuation;
  }

  public async findValuations(sellRequestId?: string) {
    if (sellRequestId) {
      return this.valuations.filter(val => val.sellRequestId === sellRequestId);
    }
    return this.valuations;
  }

  public async updateValuation(id: string, updateData: any) {
    const valIndex = this.valuations.findIndex(val => val.id === id);
    if (valIndex !== -1) {
      this.valuations[valIndex] = { ...this.valuations[valIndex], ...updateData, updatedAt: new Date() };
      return this.valuations[valIndex];
    }
    return null;
  }

  // ============ ORDER MANAGEMENT METHODS ============


  public async findOrders(userId?: string) {
    if (userId) {
      return this.orders.filter(order => order.userId === userId);
    }
    return this.orders;
  }

  public async findOrderById(id: string) {
    return this.orders.find(order => order.id === id);
  }

  public async updateOrder(id: string, updateData: any) {
    const orderIndex = this.orders.findIndex(order => order.id === id);
    if (orderIndex !== -1) {
      this.orders[orderIndex] = { ...this.orders[orderIndex], ...updateData, updatedAt: new Date() };
      return this.orders[orderIndex];
    }
    return null;
  }

  // ============ REFINING SERVICES METHODS ============

  public async createRefiningRequest(requestData: any) {
    const newRequest = {
      id: String(this.refiningRequests.length + 1),
      requestNumber: `REF-2024-${String(this.refiningRequests.length + 1).padStart(3, '0')}`,
      status: 'PENDING_QUOTE',
      ...requestData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.refiningRequests.push(newRequest);
    return newRequest;
  }

  public async findRefiningRequests(userId?: string) {
    if (userId) {
      return this.refiningRequests.filter(req => req.userId === userId);
    }
    return this.refiningRequests;
  }

  public async updateRefiningRequest(id: string, updateData: any) {
    const reqIndex = this.refiningRequests.findIndex(req => req.id === id);
    if (reqIndex !== -1) {
      this.refiningRequests[reqIndex] = { ...this.refiningRequests[reqIndex], ...updateData, updatedAt: new Date() };
      return this.refiningRequests[reqIndex];
    }
    return null;
  }

  // ============ CONTENT MANAGEMENT METHODS ============

  public async findBlogPosts(filters: any = {}) {
    let filteredPosts = [...this.blogPosts];

    if (filters.type) {
      filteredPosts = filteredPosts.filter(post => post.type === filters.type);
    }

    if (filters.status) {
      filteredPosts = filteredPosts.filter(post => post.status === filters.status);
    }

    return {
      posts: filteredPosts,
      total: filteredPosts.length,
    };
  }

  public async findBlogPostBySlug(slug: string) {
    return this.blogPosts.find(post => post.slug === slug);
  }

  public async findTestimonials() {
    return this.testimonials.filter(t => t.isVerified);
  }

  // ============ NOTIFICATION METHODS ============

  public async createNotification(notificationData: any) {
    const newNotification = {
      id: String(this.notifications.length + 1),
      ...notificationData,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.push(newNotification);
    return newNotification;
  }

  public async findNotifications(userId: string) {
    return this.notifications.filter(notif => notif.userId === userId);
  }

  public async markNotificationAsRead(id: string) {
    const notifIndex = this.notifications.findIndex(notif => notif.id === id);
    if (notifIndex !== -1) {
      this.notifications[notifIndex].isRead = true;
      return this.notifications[notifIndex];
    }
    return null;
  }
}

// Export singleton instance
export const mockDb = MockDatabase.getInstance();

