-- Add customer_id column to users table
ALTER TABLE "users" ADD COLUMN "customer_id" TEXT;

-- Create unique index for customer_id
CREATE UNIQUE INDEX "users_customer_id_key" ON "users"("customer_id");
