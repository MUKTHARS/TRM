
import {
  PrismaClient,
  RoleName,
  MetalType,
  ContentType,
  ContentStatus,
  OrderStatus,
  SellOrderStatus,
  RefiningOrderStatus,
  PaymentStatus,
  AddressType,
  DocumentType,
  DocumentStatus,
  RefiningQuoteStatus,
  PaymentMethod,
  PaymentGateway
} from '@prisma/client';
import { PasswordService } from '../src/utils/password';
import { logger } from '../src/config/logger';

import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function seedProduction() {
  logger.info('Starting comprehensive database seeding...');

  try {
    // ----------------------------------------------------------------------
    // 1. Roles
    // ----------------------------------------------------------------------
    const roles = [
      { name: RoleName.GUEST, description: 'Guest user', permissions: {} },
      { name: RoleName.CUSTOMER, description: 'Standard Customer', permissions: {} },
      { name: RoleName.STAFF, description: 'Staff member', permissions: { canManageProducts: true, canManageOrders: true } },
      { name: RoleName.ADMIN, description: 'Administrator', permissions: { canManageUsers: true, canManageProducts: true, canManageOrders: true, canManageContent: true, canViewAnalytics: true } },
      { name: RoleName.MANAGER, description: 'Manager', permissions: { canManageUsers: true, canManageProducts: true, canManageOrders: true, canManageContent: true, canViewAnalytics: true, canManageSystem: true } },
    ];

    for (const role of roles) {
      await prisma.role.upsert({
        where: { name: role.name },
        update: {},
        create: {
          name: role.name,
          description: role.description,
          permissions: role.permissions,
          isActive: true,
        },
      });
    }
    logger.info('Roles created/updated');

    // ----------------------------------------------------------------------
    // 2. Users
    // ----------------------------------------------------------------------
    const adminPasswordHash = await PasswordService.hashPassword(process.env.ADMIN_PASSWORD || 'Admin123!@#');
    const userPasswordHash = await PasswordService.hashPassword('User123!@#');

    const adminUser = await prisma.user.upsert({
      where: { email: process.env.ADMIN_EMAIL || 'admin@titanforgemetals.co.uk' },
      update: { role: { connect: { name: RoleName.ADMIN } } },
      create: {
        email: process.env.ADMIN_EMAIL || 'admin@titanforgemetals.co.uk',
        passwordHash: adminPasswordHash,
        firstName: 'System',
        lastName: 'Administrator',
        emailVerified: true,
        isActive: true,
        role: { connect: { name: RoleName.ADMIN } },
      },
    });

    const customerUser = await prisma.user.upsert({
      where: { email: 'customer@titanforgemetals.co.uk' },
      update: { role: { connect: { name: RoleName.CUSTOMER } } },
      create: {
        email: 'customer@titanforgemetals.co.uk',
        passwordHash: userPasswordHash,
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+44 7700 900000',
        emailVerified: true,
        isActive: true,
        role: { connect: { name: RoleName.CUSTOMER } },
      },
    });

    const staffUser = await prisma.user.upsert({
      where: { email: 'staff@titanforgemetals.co.uk' },
      update: { role: { connect: { name: RoleName.STAFF } } },
      create: {
        email: 'staff@titanforgemetals.co.uk',
        passwordHash: userPasswordHash,
        firstName: 'Sarah',
        lastName: 'Staff',
        emailVerified: true,
        isActive: true,
        role: { connect: { name: RoleName.STAFF } },
      },
    });

    logger.info('Users created/updated');

    // ----------------------------------------------------------------------
    // 3. Addresses
    // ----------------------------------------------------------------------
    const userAddress = await prisma.address.create({
      data: {
        userId: customerUser.id,
        type: AddressType.BOTH,
        firstName: 'John',
        lastName: 'Doe',
        addressLine1: '123 Baker Street',
        city: 'London',
        state: 'Greater London',
        postalCode: 'NW1 6XE',
        country: 'UK',
        phoneNumber: '+44 7700 900000',
        isDefault: true
      }
    });
    logger.info('Addresses created');

    // ----------------------------------------------------------------------
    // 4. Products & Categories
    // ----------------------------------------------------------------------
    const goldCategory = await prisma.category.upsert({
      where: { slug: 'gold' },
      update: {},
      create: { name: 'Gold', slug: 'gold', sortOrder: 1 },
    });
    const silverCategory = await prisma.category.upsert({
      where: { slug: 'silver' },
      update: {},
      create: { name: 'Silver', slug: 'silver', sortOrder: 2 },
    });

    const goldCoin = await prisma.product.upsert({
      where: { sku: 'GOLD-EAGLE-1OZ' },
      update: {},
      create: {
        name: 'American Gold Eagle 1 oz',
        sku: 'GOLD-EAGLE-1OZ',
        description: 'Official gold bullion coin of the United States',
        price: 2050.00,
        weight: 1.0,
        metalType: MetalType.GOLD,
        categoryId: goldCategory.id,
        isActive: true,
        images: ['https://example.com/gold-eagle.jpg']
      }
    });

    // Inventory for Gold Coin
    await prisma.inventory.upsert({
      where: { productId: goldCoin.id },
      update: {},
      create: {
        productId: goldCoin.id,
        quantity: 50,
        lowStockThreshold: 5
      }
    });

    const silverBar = await prisma.product.upsert({
      where: { sku: 'SILVER-BAR-1KG' },
      update: {},
      create: {
        name: 'Silver Bar 1kg',
        sku: 'SILVER-BAR-1KG',
        description: '.999 Fine Silver Bar',
        price: 850.00,
        weight: 32.15, // troy oz in 1kg
        metalType: MetalType.SILVER,
        categoryId: silverCategory.id,
        isActive: true,
        images: ['https://example.com/silver-bar.jpg']
      }
    });

    await prisma.inventory.upsert({
      where: { productId: silverBar.id },
      update: {},
      create: {
        productId: silverBar.id,
        quantity: 100,
        lowStockThreshold: 10
      }
    });
    logger.info('Products & Inventory created');

    // ----------------------------------------------------------------------
    // 5. Price Data
    // ----------------------------------------------------------------------
    await prisma.priceData.createMany({
      data: [
        { metalType: MetalType.GOLD, price: 1606.30, currency: 'GBP', unit: 'oz', source: 'SEED', timestamp: new Date() },
        { metalType: MetalType.SILVER, price: 19.29, currency: 'GBP', unit: 'oz', source: 'SEED', timestamp: new Date() },
        { metalType: MetalType.PLATINUM, price: 771.65, currency: 'GBP', unit: 'oz', source: 'SEED', timestamp: new Date() },
        { metalType: MetalType.PALLADIUM, price: 866.14, currency: 'GBP', unit: 'oz', source: 'SEED', timestamp: new Date() },
      ],
      skipDuplicates: true,
    });

    // ----------------------------------------------------------------------
    // 6. Orders (Buy)
    // ----------------------------------------------------------------------
    // Completed Order
    const completedOrder = await prisma.order.create({
      data: {
        userId: customerUser.id,
        orderNumber: 'ORD-2024-001',
        status: OrderStatus.DELIVERED,
        totalAmount: 2050.00,
        subtotalAmount: 2050.00,
        taxAmount: 0,
        shippingAmount: 0,
        shippingAddressId: userAddress.id,
        billingAddressId: userAddress.id,
        paymentTransactions: {
          create: {
            amount: 2050.00,
            status: PaymentStatus.COMPLETED,
            paymentMethod: PaymentMethod.BANK_TRANSFER,
            paymentGateway: PaymentGateway.STRIPE,
            transactionId: 'TXN-12345'
          }
        },
        orderItems: {
          create: {
            productId: goldCoin.id,
            quantity: 1,
            unitPrice: 2050.00,
            totalPrice: 2050.00
          }
        }
      }
    });

    // Pending Order
    const pendingOrder = await prisma.order.create({
      data: {
        userId: customerUser.id,
        orderNumber: 'ORD-2024-002',
        status: OrderStatus.PENDING,
        totalAmount: 1700.00,
        subtotalAmount: 1700.00,
        taxAmount: 0,
        shippingAmount: 0,
        shippingAddressId: userAddress.id,
        billingAddressId: userAddress.id,
        orderItems: {
          create: {
            productId: silverBar.id,
            quantity: 2,
            unitPrice: 850.00,
            totalPrice: 1700.00
          }
        }
      }
    });
    logger.info('Buy Orders created');

    // ----------------------------------------------------------------------
    // 7. Sell Orders
    // ----------------------------------------------------------------------
    // Pending sell order
    await prisma.sellOrder.create({
      data: {
        userId: customerUser.id,
        orderNumber: 'SELL-2024-001',
        status: SellOrderStatus.PENDING,
        metalType: MetalType.GOLD,
        totalWeight: 2.0,
        weightUnit: 'oz',
        estimatedPurity: '24k',
        spotPriceAtQuote: 2040.00,
        quotedPrice: 4000.00, // Slightly less than spot * weight
        items: {
          create: {
            description: 'Unknown Gold Coins',
            weight: 2.0,
            estimatedPurity: '24k'
          }
        }
      }
    });

    // Completed sell order
    await prisma.sellOrder.create({
      data: {
        userId: customerUser.id,
        orderNumber: 'SELL-2024-002',
        status: SellOrderStatus.COMPLETED,
        metalType: MetalType.SILVER,
        totalWeight: 10.0,
        weightUnit: 'oz',
        estimatedPurity: '.999',
        actualPurity: '.999',
        spotPriceAtQuote: 24.50,
        quotedPrice: 220.00,
        finalPrice: 225.00,
        paymentStatus: PaymentStatus.COMPLETED,
        paymentAmount: 225.00,
        items: {
          create: {
            description: 'Silver Scrap',
            weight: 10.0,
            estimatedPurity: '.999',
            actualPurity: '.999'
          }
        }
      }
    });
    logger.info('Sell Orders created');

    // ----------------------------------------------------------------------
    // 8. Refining Orders & Quotes
    // ----------------------------------------------------------------------
    const quote = await prisma.refiningQuote.create({
      data: {
        userId: customerUser.id,
        quoteNumber: 'REF-QT-001',
        status: RefiningQuoteStatus.ACCEPTED,
        customerName: 'John Doe',
        customerEmail: 'customer@titanforgemetals.co.uk',
        metalType: MetalType.GOLD,
        estimatedWeight: 5.0,
        weightUnit: 'oz',
        estimatedPurity: '18k',
        serviceType: 'Smelting',
        processingTime: '3-5 days',
        spotPrice: 2040.00,
        grossValue: 7500.00,
        processingFee: 500.00,
        netValue: 7000.00,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    await prisma.refiningOrder.create({
      data: {
        quoteId: quote.id,
        userId: customerUser.id,
        orderNumber: 'REF-ORD-001',
        status: RefiningOrderStatus.PROCESSING,
        metalType: MetalType.GOLD,
        estimatedWeight: 5.0,
        estimatedPurity: '18k',
        processingStartedAt: new Date()
      }
    });
    logger.info('Refining Orders created');

    // ----------------------------------------------------------------------
    // 9. KYC Documents
    // ----------------------------------------------------------------------
    await prisma.userDocument.create({
      data: {
        userId: customerUser.id,
        documentType: DocumentType.ID_PROOF,
        documentUrl: 'https://example.com/passport.jpg',
        fileName: 'passport.jpg',
        fileSize: 1024000,
        mimeType: 'image/jpeg',
        status: DocumentStatus.APPROVED
      }
    });
    logger.info('KYC Documents created');

    // ----------------------------------------------------------------------
    // 10. User Metal Holdings
    // ----------------------------------------------------------------------
    await prisma.userMetalHolding.create({
      data: {
        userId: customerUser.id,
        metalType: MetalType.GOLD,
        totalWeight: 1.0,
        weightUnit: 'oz',
        currentValue: 2050.00,
      }
    });
    logger.info('Metal Holdings created');

    // ----------------------------------------------------------------------
    // 11. Content (CMS)
    // ----------------------------------------------------------------------
    await prisma.content.upsert({
      where: { slug: 'about-us' },
      update: {},
      create: {
        title: 'About Us',
        slug: 'about-us',
        content: '<h1>About Us</h1><p>Welcome to Titan Forge Metals.</p>',
        type: ContentType.PAGE,
        status: ContentStatus.PUBLISHED,
        authorId: adminUser.id
      }
    });
    logger.info('Content created');

    logger.info('Comprehensive seeding completed successfully!');

    // Summary
    const counts = {
      users: await prisma.user.count(),
      products: await prisma.product.count(),
      orders: await prisma.order.count(),
      sellOrders: await prisma.sellOrder.count(),
      refiningOrders: await prisma.refiningOrder.count()
    };
    logger.info('Summary:', counts);

  } catch (error) {
    logger.error('Error during seeding:', error);
    throw error;
  }
}

seedProduction()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });