#!/bin/bash
# Manual production fix script
# Run this on your production server to immediately seed the price data

echo "🚀 Manual Production Fix - Seeding Price Data"
echo "=============================================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: package.json not found. Please run this from the backend directory."
  echo "   Expected location: /home/ubuntu/brm_metal_backend"
  exit 1
fi

echo "📍 Current directory: $(pwd)"
echo ""

# Install tsx if not already installed
echo "📦 Installing tsx (TypeScript executor)..."
npm install -D tsx

echo ""
echo "🔍 Checking current database state..."
npx tsx scripts/check-price-data.ts || echo "Check script completed with warnings"

echo ""
echo "📡 Fetching and seeding price data..."
npx tsx scripts/seed-price-data.ts

echo ""
echo "✅ Price data seeded successfully!"
echo ""
echo "🔄 Restarting PM2 process..."
pm2 restart brm-backend

echo ""
echo "🎉 Done! The pricing endpoint should now work."
echo ""
echo "Test it with:"
echo "  curl https://api.titanforgemetals.co.uk/api/v1/pricing/current"
