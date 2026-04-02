import { PrismaClient, MetalType, PricingModel } from '@prisma/client';

const prisma = new PrismaClient();

async function seedProducts() {
    console.log('Starting product seeding...');

    // 1. Ensure Categories Exist
    const categories = {
        GOLD: await prisma.category.upsert({
            where: { slug: 'gold' },
            update: {},
            create: { name: 'Gold', slug: 'gold', description: 'Gold Products' },
        }),
        SILVER: await prisma.category.upsert({
            where: { slug: 'silver' },
            update: {},
            create: { name: 'Silver', slug: 'silver', description: 'Silver Products' },
        }),
        PLATINUM: await prisma.category.upsert({
            where: { slug: 'platinum' },
            update: {},
            create: { name: 'Platinum', slug: 'platinum', description: 'Platinum Products' },
        }),
        PALLADIUM: await prisma.category.upsert({
            where: { slug: 'palladium' },
            update: {},
            create: { name: 'Palladium', slug: 'palladium', description: 'Palladium Products' },
        }),
    };

    const products = [
        // Gold Products
        {
            name: '1 oz Gold Bar - PAMP Suisse',
            sku: 'GOLD-BAR-1OZ-PAMP',
            description: '1 oz Gold Bar from PAMP Suisse with Lady Fortuna design. 99.99% pure gold.',
            price: 2150.00,
            metalType: MetalType.GOLD,
            categoryId: categories.GOLD.id,
            weight: 1.0,
            purity: '99.99%',
            images: ['https://images.unsplash.com/photo-1610375461490-62a98a09f98d?auto=format&fit=crop&q=80&w=500'],
            premiumPercent: 5.0,
            stock: 50,
        },
        {
            name: '1 oz Gold American Eagle Coin',
            sku: 'GOLD-COIN-1OZ-EAGLE',
            description: 'The official gold bullion coin of the United States. 22 karat gold.',
            price: 2200.00,
            metalType: MetalType.GOLD,
            categoryId: categories.GOLD.id,
            weight: 1.0,
            purity: '22k',
            images: ['https://images.unsplash.com/photo-1589704230276-80f4f9104c27?auto=format&fit=crop&q=80&w=500'],
            premiumPercent: 7.5,
            stock: 100,
        },
        {
            name: '10 oz Gold Bar - Royal Canadian Mint',
            sku: 'GOLD-BAR-10OZ-RCM',
            description: '10 oz Gold Bar from the Royal Canadian Mint. .9999 fine gold.',
            price: 21000.00,
            metalType: MetalType.GOLD,
            categoryId: categories.GOLD.id,
            weight: 10.0,
            purity: '99.99%',
            images: ['https://images.unsplash.com/photo-1610375461490-62a98a09f98d?auto=format&fit=crop&q=80&w=500'], // Placeholder
            premiumPercent: 3.5,
            stock: 15,
        },

        // Silver Products
        {
            name: '1 oz Silver American Eagle Coin',
            sku: 'SILVER-COIN-1OZ-EAGLE',
            description: '1 oz Silver American Eagle Coin. .999 fine silver.',
            price: 35.00,
            metalType: MetalType.SILVER,
            categoryId: categories.SILVER.id,
            weight: 1.0,
            purity: '99.9%',
            images: ['https://images.unsplash.com/photo-1624823183486-455b76618588?auto=format&fit=crop&q=80&w=500'],
            premiumPercent: 20.0,
            stock: 500,
        },
        {
            name: '10 oz Silver Bar - Sunshine Mint',
            sku: 'SILVER-BAR-10OZ-SUNSHINE',
            description: '10 oz Silver Bar from Sunshine Minting. .999 fine silver.',
            price: 320.00,
            metalType: MetalType.SILVER,
            categoryId: categories.SILVER.id,
            weight: 10.0,
            purity: '99.9%',
            images: ['https://images.unsplash.com/photo-1624823183486-455b76618588?auto=format&fit=crop&q=80&w=500'], // Placeholder
            premiumPercent: 12.0,
            stock: 200,
        },
        {
            name: '1 kg Silver Bar - Valcambi',
            sku: 'SILVER-BAR-1KG-VALCAMBI',
            description: '1 kg Silver Bar from Valcambi Suisse. Cast bar.',
            price: 950.00,
            metalType: MetalType.SILVER,
            categoryId: categories.SILVER.id,
            weight: 32.15, // approx oz
            purity: '99.9%',
            images: ['https://images.unsplash.com/photo-1624823183486-455b76618588?auto=format&fit=crop&q=80&w=500'], // Placeholder
            premiumPercent: 10.0,
            stock: 50,
        },

        // Platinum
        {
            name: '1 oz Platinum Bar - PAMP Suisse',
            sku: 'PLATINUM-BAR-1OZ-PAMP',
            description: '1 oz Platinum Bar PAMP Suisse Fortuna. .9995 fine platinum.',
            price: 1100.00,
            metalType: MetalType.PLATINUM,
            categoryId: categories.PLATINUM.id,
            weight: 1.0,
            purity: '99.95%',
            images: ['https://images.unsplash.com/photo-1610375461490-62a98a09f98d?auto=format&fit=crop&q=80&w=500'], // Placeholder
            premiumPercent: 8.0,
            stock: 30,
        },

        // Palladium
        {
            name: '1 oz Palladium Bar - PAMP Suisse',
            sku: 'PALLADIUM-BAR-1OZ-PAMP',
            description: '1 oz Palladium Bar PAMP Suisse Fortuna. .9995 fine palladium.',
            price: 1300.00,
            metalType: MetalType.PALLADIUM,
            categoryId: categories.PALLADIUM.id,
            weight: 1.0,
            purity: '99.95%',
            images: ['https://images.unsplash.com/photo-1610375461490-62a98a09f98d?auto=format&fit=crop&q=80&w=500'], // Placeholder
            premiumPercent: 9.0,
            stock: 20,
        }
    ];

    for (const p of products) {
        const product = await prisma.product.upsert({
            where: { sku: p.sku },
            update: {
                price: p.price, // Update price if changed
            },
            create: {
                name: p.name,
                sku: p.sku,
                description: p.description,
                price: p.price,
                metalType: p.metalType,
                categoryId: p.categoryId,
                weight: p.weight,
                purity: p.purity,
                images: p.images,
                premiumPercent: p.premiumPercent,
                pricingModel: PricingModel.SPOT_BASED,
                isActive: true,
            },
        });

        // Create Inventory
        await prisma.inventory.upsert({
            where: { productId: product.id },
            update: {
                quantity: p.stock
            },
            create: {
                productId: product.id,
                quantity: p.stock,
                lowStockThreshold: 5,
                reservedQuantity: 0
            }
        });

        console.log(`Upserted product: ${p.name} (${product.id})`);
    }

    console.log('Product seeding completed.');
}

seedProducts()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
