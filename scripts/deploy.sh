#!/bin/bash

# Precious Metals Platform - Frontend Deployment Script
# This script handles the deployment process for the frontend (Next.js).
# On success, the app is left running (not killed after health check).

set -e  # Exit on any error

echo "🚀 Starting frontend deployment process..."

# Check if required environment variables are set
if [ -z "$NODE_ENV" ]; then
    echo "❌ NODE_ENV is not set"
    exit 1
fi

echo "✅ Environment variables validated"

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --omit=dev

# Build the application
echo "🏗️ Building application..."
npm run build

# Create logs directory
echo "📝 Creating logs directory..."
mkdir -p logs

# Set proper permissions
echo "🔐 Setting permissions..."
chmod -R 755 .next 2>/dev/null || true
chmod -R 755 public 2>/dev/null || true
chmod -R 755 logs 2>/dev/null || true

# Health check (production only): start app, verify it responds, leave it running on success
echo "🏥 Running health check..."
if [ "$NODE_ENV" = "production" ]; then
    npm start &
    APP_PID=$!

    # Wait for app to start
    sleep 10

    FRONTEND_PORT="${PORT:-3000}"
    if curl -f "http://localhost:${FRONTEND_PORT}/" > /dev/null 2>&1; then
        echo "✅ Health check passed - application left running (PID: $APP_PID)"
        # Do NOT kill the app - leave it running so the system stays up
    else
        echo "❌ Health check failed"
        kill $APP_PID 2>/dev/null || true
        exit 1
    fi
fi

echo "🎉 Deployment completed successfully!"

# Print deployment summary
echo ""
echo "📋 Deployment Summary:"
echo "   Environment: $NODE_ENV"
echo "   Port: ${PORT:-3000}"
echo "   Build Time: $(date)"
echo ""

# Start the application (foreground) only if explicitly requested
if [ "$1" = "--start" ]; then
    echo "🚀 Starting application..."
    npm start
fi
