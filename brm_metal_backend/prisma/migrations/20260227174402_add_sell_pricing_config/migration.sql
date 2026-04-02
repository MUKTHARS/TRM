-- CreateEnum
CREATE TYPE "AssetType" AS ENUM ('GOLD_JEWELLERY', 'GOLD_COINS', 'GOLD_BARS', 'SILVER_JEWELLERY', 'SILVER_COINS', 'SILVER_BARS', 'PLATINUM', 'PALLADIUM');

-- CreateTable
CREATE TABLE "sell_pricing_config" (
    "id" TEXT NOT NULL,
    "asset_type" "AssetType" NOT NULL,
    "sell_enabled" BOOLEAN NOT NULL DEFAULT false,
    "market_value_percent" DECIMAL(5,2) NOT NULL DEFAULT 100,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" TEXT,

    CONSTRAINT "sell_pricing_config_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sell_pricing_config_asset_type_key" ON "sell_pricing_config"("asset_type");
