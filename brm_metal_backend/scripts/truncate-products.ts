/**
 * Truncate product-related tables (dev only).
 * Use when you need to clear duplicate/test products (e.g. "Product with this SKU already exists").
 *
 * Run: npx ts-node scripts/truncate-products.ts
 * Or:  npm run db:truncate-products (if script is added to package.json)
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function truncateProducts() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to truncate products in production.');
    process.exit(1);
  }
  console.log('Truncating product-related tables...');
  await prisma.orderItem.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.inventory.deleteMany({});
  await prisma.product.deleteMany({});
  console.log('Done. Products, inventory, and related order/cart items cleared.');
}

truncateProducts()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
