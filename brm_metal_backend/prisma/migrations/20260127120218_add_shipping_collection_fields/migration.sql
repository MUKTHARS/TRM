/*
  Warnings:

  - You are about to drop the column `shipping_method` on the `sell_orders` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[shipping_address_id]` on the table `sell_orders` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[collection_address_id]` on the table `sell_orders` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "PaymentGateway" ADD VALUE 'MANUAL';

-- AlterTable
ALTER TABLE "addresses" ALTER COLUMN "type" SET DEFAULT 'SHIPPING';

-- AlterTable
ALTER TABLE "payment_transactions" ADD COLUMN     "payment_proof" TEXT;

-- AlterTable
ALTER TABLE "sell_orders" DROP COLUMN "shipping_method",
ADD COLUMN     "collection_address_id" TEXT,
ADD COLUMN     "collection_notes" TEXT,
ADD COLUMN     "collection_time" TEXT,
ADD COLUMN     "courier_kit_requested" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "shipping_address_id" TEXT;

-- CreateTable
CREATE TABLE "refining_quote_items" (
    "id" TEXT NOT NULL,
    "refining_quote_id" TEXT NOT NULL,
    "metal_type" "MetalType" NOT NULL,
    "estimated_weight" DECIMAL(10,4) NOT NULL,
    "weight_unit" TEXT NOT NULL,
    "estimated_purity" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "refining_quote_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refining_order_items" (
    "id" TEXT NOT NULL,
    "refining_order_id" TEXT NOT NULL,
    "metal_type" "MetalType" NOT NULL,
    "estimated_weight" DECIMAL(10,4) NOT NULL,
    "weight_unit" TEXT NOT NULL,
    "estimated_purity" TEXT,
    "description" TEXT,
    "actual_weight" DECIMAL(10,4),
    "actual_purity" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "refining_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sell_orders_shipping_address_id_key" ON "sell_orders"("shipping_address_id");

-- CreateIndex
CREATE UNIQUE INDEX "sell_orders_collection_address_id_key" ON "sell_orders"("collection_address_id");

-- AddForeignKey
ALTER TABLE "sell_orders" ADD CONSTRAINT "sell_orders_shipping_address_id_fkey" FOREIGN KEY ("shipping_address_id") REFERENCES "addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sell_orders" ADD CONSTRAINT "sell_orders_collection_address_id_fkey" FOREIGN KEY ("collection_address_id") REFERENCES "addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refining_quote_items" ADD CONSTRAINT "refining_quote_items_refining_quote_id_fkey" FOREIGN KEY ("refining_quote_id") REFERENCES "refining_quotes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refining_order_items" ADD CONSTRAINT "refining_order_items_refining_order_id_fkey" FOREIGN KEY ("refining_order_id") REFERENCES "refining_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
