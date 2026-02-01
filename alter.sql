-- Add bank details fields to SellOrder
ALTER TABLE "sell_orders" 
ADD COLUMN IF NOT EXISTS "accountHolderName" TEXT,
ADD COLUMN IF NOT EXISTS "accountNumber" TEXT,
ADD COLUMN IF NOT EXISTS "sortCode" TEXT,
ADD COLUMN IF NOT EXISTS "bankName" TEXT,
ADD COLUMN IF NOT EXISTS "paymentReference" TEXT,
ADD COLUMN IF NOT EXISTS "paymentDetailsEncrypted" BOOLEAN DEFAULT true;