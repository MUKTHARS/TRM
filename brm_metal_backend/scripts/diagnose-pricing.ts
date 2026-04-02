#!/usr/bin/env tsx

/**
 * Diagnostic script to check pricing data status
 * Run this on the server to understand why auto-fetch might not be working
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function diagnose() {
    console.log('='.repeat(60));
    console.log('PRICING DATA DIAGNOSTIC');
    console.log('='.repeat(60));
    console.log();

    try {
        // Check current price_data table
        console.log('1. Checking price_data table...');
        const currentPrices = await prisma.priceData.findMany({
            where: { deletedAt: null },
            orderBy: { timestamp: 'desc' },
            take: 10
        });
        console.log(`   Found ${currentPrices.length} current price records`);
        if (currentPrices.length > 0) {
            console.log(`   Latest: ${currentPrices[0].metalType} - $${currentPrices[0].price} at ${currentPrices[0].timestamp}`);
        }
        console.log();

        // Check price_data_history table
        console.log('2. Checking price_data_history table...');
        const historyPrices = await prisma.priceDataHistory.findMany({
            orderBy: { timestamp: 'desc' },
            take: 10
        });
        console.log(`   Found ${historyPrices.length} historical price records`);
        if (historyPrices.length > 0) {
            console.log(`   Latest: ${historyPrices[0].metalType} - $${historyPrices[0].price} at ${historyPrices[0].timestamp}`);
        }
        console.log();

        // Count by metal type
        console.log('3. Count by metal type (current):');
        const goldCount = await prisma.priceData.count({ where: { metalType: 'GOLD', deletedAt: null } });
        const silverCount = await prisma.priceData.count({ where: { metalType: 'SILVER', deletedAt: null } });
        const platinumCount = await prisma.priceData.count({ where: { metalType: 'PLATINUM', deletedAt: null } });
        const palladiumCount = await prisma.priceData.count({ where: { metalType: 'PALLADIUM', deletedAt: null } });
        console.log(`   GOLD: ${goldCount}`);
        console.log(`   SILVER: ${silverCount}`);
        console.log(`   PLATINUM: ${platinumCount}`);
        console.log(`   PALLADIUM: ${palladiumCount}`);
        console.log();

        // Total counts
        const totalCurrent = await prisma.priceData.count({ where: { deletedAt: null } });
        const totalHistory = await prisma.priceDataHistory.count();
        console.log('4. Total counts:');
        console.log(`   Current table: ${totalCurrent}`);
        console.log(`   History table: ${totalHistory}`);
        console.log(`   Total: ${totalCurrent + totalHistory}`);
        console.log();

        // Auto-fetch trigger condition
        console.log('5. Auto-fetch trigger condition:');
        const shouldTriggerAutoFetch = totalCurrent === 0 && totalHistory === 0;
        console.log(`   Should trigger auto-fetch: ${shouldTriggerAutoFetch ? 'YES ✓' : 'NO ✗'}`);
        if (!shouldTriggerAutoFetch) {
            if (totalCurrent > 0) {
                console.log(`   Reason: Current table has ${totalCurrent} records`);
            } else if (totalHistory > 0) {
                console.log(`   Reason: History table has ${totalHistory} records`);
            }
        }
        console.log();

        // Check environment
        console.log('6. Environment check:');
        console.log(`   METALS_API_KEY: ${process.env.METALS_API_KEY ? '✓ Set' : '✗ Not set (using default)'}`);
        console.log(`   DATABASE_URL: ${process.env.DATABASE_URL ? '✓ Set' : '✗ Not set'}`);
        console.log();

        console.log('='.repeat(60));
        console.log('DIAGNOSIS COMPLETE');
        console.log('='.repeat(60));

    } catch (error) {
        console.error('Error during diagnosis:', error);
    } finally {
        await prisma.$disconnect();
    }
}

diagnose();
