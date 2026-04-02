#!/bin/bash
# Post-deployment script to ensure price data exists
# This script checks if the database has price data and seeds it if empty

set -e

echo "🔍 Checking if price data exists..."

# Run the check script
npx tsx scripts/check-price-data.ts > /tmp/price-check.log 2>&1 || true

# Check if database is empty
if grep -q "WARNING: No price data found" /tmp/price-check.log; then
  echo "⚠️  No price data found. Seeding database..."
  npx tsx scripts/seed-price-data.ts
  echo "✅ Price data seeded successfully!"
else
  echo "✅ Price data already exists. Skipping seed."
fi

echo "🎉 Post-deployment checks complete!"
