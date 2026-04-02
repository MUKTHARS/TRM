
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Testing database connection...');
    try {
        await prisma.$connect();
        console.log('✅ Successfully connected to the database.');

        // Try a simple query
        const userCount = await prisma.user.count();
        console.log(`✅ Database query successful. Found ${userCount} users.`);

        // Check price data
        const priceCount = await prisma.priceData.count();
        console.log(`✅ Found ${priceCount} price records.`);

    } catch (error) {
        console.error('❌ Database connection failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
