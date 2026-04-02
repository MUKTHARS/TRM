import { prisma } from '../src/config/database';
import { logger } from '../src/config/logger';

async function checkPriceData() {
    try {
        console.log('Checking price data in database...\n');

        // Check if database is connected
        await prisma.$connect();
        console.log('✅ Database connected successfully\n');

        // Count total price records
        const totalPrices = await prisma.priceData.count();
        console.log(`Total price records: ${totalPrices}`);

        // Count by metal type
        const goldCount = await prisma.priceData.count({ where: { metalType: 'GOLD', deletedAt: null } });
        const silverCount = await prisma.priceData.count({ where: { metalType: 'SILVER', deletedAt: null } });
        const platinumCount = await prisma.priceData.count({ where: { metalType: 'PLATINUM', deletedAt: null } });
        const palladiumCount = await prisma.priceData.count({ where: { metalType: 'PALLADIUM', deletedAt: null } });

        console.log('\nPrice records by metal type:');
        console.log(`  GOLD: ${goldCount}`);
        console.log(`  SILVER: ${silverCount}`);
        console.log(`  PLATINUM: ${platinumCount}`);
        console.log(`  PALLADIUM: ${palladiumCount}`);

        // Get latest prices
        console.log('\nLatest prices:');
        const latestGold = await prisma.priceData.findFirst({
            where: { metalType: 'GOLD', deletedAt: null },
            orderBy: { timestamp: 'desc' }
        });
        const latestSilver = await prisma.priceData.findFirst({
            where: { metalType: 'SILVER', deletedAt: null },
            orderBy: { timestamp: 'desc' }
        });
        const latestPlatinum = await prisma.priceData.findFirst({
            where: { metalType: 'PLATINUM', deletedAt: null },
            orderBy: { timestamp: 'desc' }
        });
        const latestPalladium = await prisma.priceData.findFirst({
            where: { metalType: 'PALLADIUM', deletedAt: null },
            orderBy: { timestamp: 'desc' }
        });

        if (latestGold) {
            console.log(`  GOLD: $${latestGold.price} (${latestGold.timestamp})`);
        } else {
            console.log('  GOLD: No data');
        }

        if (latestSilver) {
            console.log(`  SILVER: $${latestSilver.price} (${latestSilver.timestamp})`);
        } else {
            console.log('  SILVER: No data');
        }

        if (latestPlatinum) {
            console.log(`  PLATINUM: $${latestPlatinum.price} (${latestPlatinum.timestamp})`);
        } else {
            console.log('  PLATINUM: No data');
        }

        if (latestPalladium) {
            console.log(`  PALLADIUM: $${latestPalladium.price} (${latestPalladium.timestamp})`);
        } else {
            console.log('  PALLADIUM: No data');
        }

        // Check if we need to fetch initial data
        if (totalPrices === 0) {
            console.log('\n⚠️  WARNING: No price data found in database!');
            console.log('You need to fetch initial price data by calling:');
            console.log('  POST /api/v1/pricing/fetch-external');
            console.log('  (Requires admin authentication)');
        }

    } catch (error) {
        console.error('❌ Error checking price data:', error);
        if (error instanceof Error) {
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
        }
    } finally {
        await prisma.$disconnect();
    }
}

checkPriceData();
