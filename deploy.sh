#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  BRM Frontend Deployment Script${NC}"
echo -e "${GREEN}========================================${NC}"

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo -e "${RED}PM2 is not installed. Installing...${NC}"
    npm install -g pm2
fi

# Stop existing processes
echo -e "${YELLOW}Stopping existing processes...${NC}"
pm2 stop brm-frontend 2>/dev/null || true
pm2 delete brm-frontend 2>/dev/null || true

# Clean previous build
echo -e "${YELLOW}Cleaning previous build...${NC}"
rm -rf .next

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
npm install

# Build for production
echo -e "${YELLOW}Building for production...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}Build failed! Please check the errors above.${NC}"
    exit 1
fi

# Create logs directory if it doesn't exist
mkdir -p logs

# Start with PM2
echo -e "${YELLOW}Starting application with PM2...${NC}"
pm2 start ecosystem.config.js

# Save PM2 configuration
echo -e "${YELLOW}Saving PM2 configuration...${NC}"
pm2 save

# Reload nginx configuration (if nginx.conf was updated)
if [ -f "nginx.conf" ]; then
    echo -e "${YELLOW}Reloading Nginx configuration...${NC}"
    sudo cp nginx.conf /etc/nginx/sites-available/brm-frontend
    sudo nginx -t && sudo systemctl reload nginx
fi

# Display status
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
pm2 status

echo -e "\n${GREEN}Application is now running!${NC}"
echo -e "View logs: ${YELLOW}pm2 logs brm-frontend${NC}"
echo -e "Monitor: ${YELLOW}pm2 monit${NC}"
echo -e "Restart: ${YELLOW}pm2 restart brm-frontend${NC}"
echo -e "Stop: ${YELLOW}pm2 stop brm-frontend${NC}"
