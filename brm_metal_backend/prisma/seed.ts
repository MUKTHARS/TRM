import { PrismaClient, RoleName, MetalType, OrderStatus, PaymentStatus, ContentType, ContentStatus } from '@prisma/client';
import { PasswordService } from '../src/utils/password';
import { logger } from '../src/config/logger';

const prisma = new PrismaClient();

async function main() {
  logger.info('Starting database seeding...');

  try {
    // Create roles first
    const guestRole = await prisma.role.upsert({
      where: { name: RoleName.GUEST },
      update: {},
      create: {
        name: RoleName.GUEST,
        description: 'Guest user with limited access',
        permissions: {},
        isActive: true,
      },
    });

    const customerRole = await prisma.role.upsert({
      where: { name: RoleName.CUSTOMER },
      update: {},
      create: {
        name: RoleName.CUSTOMER,
        description: 'Customer with standard access',
        permissions: {},
        isActive: true,
      },
    });

    const staffRole = await prisma.role.upsert({
      where: { name: RoleName.STAFF },
      update: {},
      create: {
        name: RoleName.STAFF,
        description: 'Staff member with product and order management access',
        permissions: {
          canManageProducts: true,
          canManageOrders: true,
        },
        isActive: true,
      },
    });

    const adminRole = await prisma.role.upsert({
      where: { name: RoleName.ADMIN },
      update: {},
      create: {
        name: RoleName.ADMIN,
        description: 'Administrator with full access',
        permissions: {
          canManageUsers: true,
          canManageProducts: true,
          canManageOrders: true,
          canManageContent: true,
          canViewAnalytics: true,
        },
        isActive: true,
      },
    });

    const managerRole = await prisma.role.upsert({
      where: { name: RoleName.MANAGER },
      update: {},
      create: {
        name: RoleName.MANAGER,
        description: 'Manager with full access plus system administration',
        permissions: {
          canManageUsers: true,
          canManageProducts: true,
          canManageOrders: true,
          canManageContent: true,
          canViewAnalytics: true,
          canManageSystem: true,
        },
        isActive: true,
      },
    });

    logger.info('Roles created/updated');

    // Create admin user
    const adminPasswordHash = await PasswordService.hashPassword('Admin123!@#');
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@preciousmetals.com' },
      update: { roleId: adminRole.id, passwordHash: adminPasswordHash },
      create: {
        email: 'admin@preciousmetals.com',
        passwordHash: adminPasswordHash,
        firstName: 'System',
        lastName: 'Administrator',
        emailVerified: true,
        isActive: true,
        roleId: adminRole.id,
      },
    });
    logger.info('Admin user created/updated');

    // Create staff user
    const staffPasswordHash = await PasswordService.hashPassword('Staff123!@#');
    const staffUser = await prisma.user.upsert({
      where: { email: 'staff@preciousmetals.com' },
      update: { roleId: staffRole.id },
      create: {
        email: 'staff@preciousmetals.com',
        passwordHash: staffPasswordHash,
        firstName: 'Sarah',
        lastName: 'Staff',
        emailVerified: true,
        isActive: true,
        roleId: staffRole.id,
      },
    });
    logger.info('Staff user created/updated');

    // Create manager user
    const managerPasswordHash = await PasswordService.hashPassword('Manager123!@#');
    const managerUser = await prisma.user.upsert({
      where: { email: 'manager@preciousmetals.com' },
      update: { roleId: managerRole.id },
      create: {
        email: 'manager@preciousmetals.com',
        passwordHash: managerPasswordHash,
        firstName: 'Manny',
        lastName: 'Manager',
        emailVerified: true,
        isActive: true,
        roleId: managerRole.id,
      },
    });
    logger.info('Manager user created/updated');

    // Create test customer user
    const customerPasswordHash = await PasswordService.hashPassword('Customer123!@#');
    const customerUser = await prisma.user.upsert({
      where: { email: 'customer@example.com' },
      update: { roleId: customerRole.id },
      create: {
        email: 'customer@example.com',
        passwordHash: customerPasswordHash,
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        emailVerified: true,
        isActive: true,
        roleId: customerRole.id,
      },
    });
    logger.info('Customer user created/updated');

    // Create another customer user
    const customer2PasswordHash = await PasswordService.hashPassword('Customer456!@#');
    const customer2User = await prisma.user.upsert({
      where: { email: 'jane.doe@example.com' },
      update: { roleId: customerRole.id },
      create: {
        email: 'jane.doe@example.com',
        passwordHash: customer2PasswordHash,
        firstName: 'Jane',
        lastName: 'Doe',
        phoneNumber: '+1987654321',
        emailVerified: true,
        isActive: true,
        roleId: customerRole.id,
      },
    });
    logger.info('Second customer user created/updated');

    // Create product categories
    const goldCategory = await prisma.category.upsert({
      where: { slug: 'gold' },
      update: {},
      create: {
        name: 'Gold',
        description: 'Gold products including coins, bars, and jewelry',
        slug: 'gold',
        isActive: true,
        sortOrder: 1,
      },
    });

    const silverCategory = await prisma.category.upsert({
      where: { slug: 'silver' },
      update: {},
      create: {
        name: 'Silver',
        description: 'Silver products including coins, bars, and collectibles',
        slug: 'silver',
        isActive: true,
        sortOrder: 2,
      },
    });

    const platinumCategory = await prisma.category.upsert({
      where: { slug: 'platinum' },
      update: {},
      create: {
        name: 'Platinum',
        description: 'Platinum products including coins and bars',
        slug: 'platinum',
        isActive: true,
        sortOrder: 3,
      },
    });

    logger.info('Product categories created/updated');

    // Create sample products
    const goldCoin = await prisma.product.upsert({
      where: { sku: 'GOLD-COIN-001' },
      update: {},
      create: {
        name: 'American Gold Eagle 1 oz',
        description: 'The American Gold Eagle is the official gold bullion coin of the United States.',
        shortDescription: '1 oz American Gold Eagle coin',
        sku: 'GOLD-COIN-001',
        price: 1653.54,
        weight: 1.0000,
        purity: '22k',
        metalType: MetalType.GOLD,
        categoryId: goldCategory.id,
        images: [
          'https://example.com/images/gold-eagle-front.jpg',
          'https://example.com/images/gold-eagle-back.jpg',
        ],
        isActive: true,
        isFeatured: true,
        metaTitle: 'American Gold Eagle 1 oz - Buy Gold Coins',
        metaDescription: 'Buy American Gold Eagle 1 oz coins. Official US gold bullion with guaranteed purity and weight.',
      },
    });

    const silverBar = await prisma.product.upsert({
      where: { sku: 'SILVER-BAR-010' },
      update: {},
      create: {
        name: 'Silver Bar 10 oz',
        description: 'High-quality silver bar with .999 fine silver purity.',
        shortDescription: '10 oz .999 fine silver bar',
        sku: 'SILVER-BAR-010',
        price: 220.47,
        weight: 10.0000,
        purity: '.999',
        metalType: MetalType.SILVER,
        categoryId: silverCategory.id,
        images: [
          'https://example.com/images/silver-bar-10oz.jpg',
        ],
        isActive: true,
        isFeatured: false,
        metaTitle: 'Silver Bar 10 oz - .999 Fine Silver',
        metaDescription: 'High-quality 10 oz silver bar with .999 fine silver purity. Perfect for investment.',
      },
    });

    logger.info('Sample products created/updated');

    // Create inventory for products
    await prisma.inventory.upsert({
      where: { productId: goldCoin.id },
      update: {},
      create: {
        productId: goldCoin.id,
        quantity: 50,
        reservedQuantity: 0,
        lowStockThreshold: 10,
        lastRestocked: new Date(),
      },
    });

    await prisma.inventory.upsert({
      where: { productId: silverBar.id },
      update: {},
      create: {
        productId: silverBar.id,
        quantity: 100,
        reservedQuantity: 0,
        lowStockThreshold: 20,
        lastRestocked: new Date(),
      },
    });

    logger.info('Inventory records created/updated');

    // Create sample price data
    await prisma.priceData.createMany({
      data: [
        {
          metalType: MetalType.GOLD,
          price: 1614.17,
          currency: 'GBP',
          unit: 'oz',
          source: 'COMEX',
          timestamp: new Date(),
        },
        {
          metalType: MetalType.SILVER,
          price: 20.08,
          currency: 'GBP',
          unit: 'oz',
          source: 'COMEX',
          timestamp: new Date(),
        },
        {
          metalType: MetalType.PLATINUM,
          price: 803.15,
          currency: 'GBP',
          unit: 'oz',
          source: 'NYMEX',
          timestamp: new Date(),
        },
        {
          metalType: MetalType.PALLADIUM,
          price: 724.41,
          currency: 'GBP',
          unit: 'oz',
          source: 'NYMEX',
          timestamp: new Date(),
        },
      ],
      skipDuplicates: true,
    });

    logger.info('Sample price data created');

    // Create sample content
    await prisma.content.upsert({
      where: { slug: 'welcome-to-precious-metals-trading' },
      update: {},
      create: {
        title: 'Welcome to Precious Metals Trading',
        slug: 'welcome-to-precious-metals-trading',
        content: `
          <h1>Welcome to Our Precious Metals Trading Platform</h1>
          <p>We are your trusted partner in precious metals investment. Our platform offers:</p>
          <ul>
            <li>Real-time precious metals pricing</li>
            <li>Secure online transactions</li>
            <li>Expert market analysis</li>
            <li>Professional refining services</li>
          </ul>
          <p>Start your precious metals investment journey with us today!</p>
        `,
        excerpt: 'Welcome to our precious metals trading platform. Your trusted partner in precious metals investment.',
        type: ContentType.BLOG,
        status: ContentStatus.PUBLISHED,
        authorId: adminUser.id,
        featuredImage: 'https://example.com/images/welcome-banner.jpg',
        metaTitle: 'Welcome to Precious Metals Trading Platform',
        metaDescription: 'Start your precious metals investment journey with our secure trading platform.',
        publishedAt: new Date(),
      },
    });

    await prisma.content.upsert({
      where: { slug: 'gold-investment-guide' },
      update: {},
      create: {
        title: 'Gold Investment Guide for Beginners',
        slug: 'gold-investment-guide',
        content: `
          <h1>Gold Investment Guide for Beginners</h1>
          <p>Gold has been a store of value for thousands of years. Here's what you need to know:</p>
          <h2>Why Invest in Gold?</h2>
          <ul>
            <li>Hedge against inflation</li>
            <li>Portfolio diversification</li>
            <li>Store of value during economic uncertainty</li>
          </ul>
          <h2>Types of Gold Investments</h2>
          <p>Physical gold, ETFs, mining stocks, and futures contracts each have their advantages.</p>
        `,
        excerpt: 'Learn the basics of gold investment and why it should be part of your portfolio.',
        type: ContentType.EDUCATIONAL,
        status: ContentStatus.PUBLISHED,
        authorId: adminUser.id,
        featuredImage: 'https://example.com/images/gold-investment.jpg',
        metaTitle: 'Gold Investment Guide for Beginners',
        metaDescription: 'Complete guide to gold investment for beginners. Learn why and how to invest in gold.',
        publishedAt: new Date(),
      },
    });

    logger.info('Sample content created/updated');

    // Create customer address
    await prisma.address.create({
      data: {
        userId: customerUser.id,
        type: 'BOTH',
        firstName: 'John',
        lastName: 'Doe',
        addressLine1: '123 Main Street',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'USA',
        phoneNumber: '+1234567890',
        isDefault: true,
      },
    });

    logger.info('Sample address created/updated');

    logger.info('Database seeding completed successfully!');

    // Log summary
    const userCount = await prisma.user.count();
    const productCount = await prisma.product.count();
    const categoryCount = await prisma.category.count();
    const contentCount = await prisma.content.count();

    logger.info('Seeding summary:', {
      users: userCount,
      products: productCount,
      categories: categoryCount,
      content: contentCount,
    });

  } catch (error) {
    logger.error('Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });