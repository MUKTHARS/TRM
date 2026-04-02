-- AlterTable
ALTER TABLE "sell_orders" ADD COLUMN     "account_holder_name" TEXT,
ADD COLUMN     "account_number" TEXT,
ADD COLUMN     "bank_name" TEXT,
ADD COLUMN     "payment_details_encrypted" BOOLEAN,
ADD COLUMN     "payment_reference" TEXT,
ADD COLUMN     "shipping_method" TEXT,
ADD COLUMN     "sort_code" TEXT;
