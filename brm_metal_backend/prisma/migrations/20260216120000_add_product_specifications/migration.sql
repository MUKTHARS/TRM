-- AlterTable
-- Add specifications column to products (JSONB, nullable).
-- Prisma schema has: specifications Json? @map("specifications")
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "specifications" JSONB;
