#!/bin/bash

# Quick fix script for Prisma Client generation issue
# Run this on the production server to fix the immediate issue

set -e

echo "🔧 Fixing Prisma Client issue..."

# Navigate to backend directory
cd /home/ubuntu/brm_metal_backend

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
npx prisma generate

# Restart PM2 process
echo "🔄 Restarting backend service..."
pm2 restart brm-backend

# Show logs
echo "📋 Checking logs..."
pm2 logs brm-backend --lines 20 --nostream

echo "✅ Fix completed!"
