import { PrismaClient } from '@prisma/client';
import { logger } from './logger';
import { mockDb } from './mock-database';

declare global {
  var __prisma: PrismaClient | undefined;
}

let useMockDatabase = false;

// Prevent multiple instances of Prisma Client in development
const prisma = globalThis.__prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
});

if (process.env.NODE_ENV === 'development') {
  globalThis.__prisma = prisma;
}

export { prisma, mockDb, useMockDatabase };

// Database connection test
export const connectDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect();
    logger.info('PostgreSQL database connected successfully');
    useMockDatabase = false;
  } catch (error) {
    logger.warn('PostgreSQL connection failed, using mock database for development:', error);
    useMockDatabase = true;
    logger.info('Mock database initialized successfully');
  }
};

// Graceful shutdown
export const disconnectDatabase = async (): Promise<void> => {
  try {
    if (!useMockDatabase) {
      await prisma.$disconnect();
      logger.info('Database disconnected successfully');
    } else {
      logger.info('Mock database session ended');
    }
  } catch (error) {
    logger.error('Database disconnection failed:', error);
  }
};