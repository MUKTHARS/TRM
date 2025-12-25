#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  BRM Frontend Quick Fix${NC}"
echo -e "${GREEN}========================================${NC}"

# Stop the application
echo -e "${YELLOW}1. Stopping application...${NC}"
pm2 stop brm-frontend 2>/dev/null || true
pm2 delete brm-frontend 2>/dev/null || true

# Clean everything
echo -e "${YELLOW}2. Cleaning build artifacts...${NC}"
rm -rf .next
rm -rf node_modules/.cache

# Rebuild
echo -e "${YELLOW}3. Building application...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}Build failed! Check the errors above.${NC}"
    exit 1
fi

# Verify build output
echo -e "${YELLOW}4. Verifying build...${NC}"
if [ ! -d ".next" ]; then
    echo -e "${RED}.next directory not found!${NC}"
    exit 1
fi

if [ ! -d ".next/static" ]; then
    echo -e "${RED}.next/static directory not found!${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build verified${NC}"
echo -e "  Static files: $(find .next/static -type f | wc -l) files"
echo -e "  Build ID: $(cat .next/BUILD_ID)"

# Create logs directory
mkdir -p logs

# Start with PM2
echo -e "${YELLOW}5. Starting application...${NC}"
pm2 start ecosystem.config.js

# Wait for startup
sleep 3

# Test if it's running
echo -e "${YELLOW}6. Testing application...${NC}"
if curl -s http://localhost:3000 > /dev/null; then
    echo -e "${GREEN}✓ Application is responding${NC}"
else
    echo -e "${RED}✗ Application is not responding${NC}"
    echo -e "${YELLOW}Checking logs...${NC}"
    pm2 logs brm-frontend --lines 20 --nostream
    exit 1
fi

# Test static file access
echo -e "${YELLOW}7. Testing static file access...${NC}"
STATIC_FILE=$(find .next/static -name "*.css" -type f | head -n 1)
if [ -n "$STATIC_FILE" ]; then
    STATIC_PATH=$(echo $STATIC_FILE | sed 's|^\.||')
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000$STATIC_PATH)
    
    if [ "$HTTP_CODE" = "200" ]; then
        echo -e "${GREEN}✓ Static files are accessible (HTTP $HTTP_CODE)${NC}"
    else
        echo -e "${RED}✗ Static files returned HTTP $HTTP_CODE${NC}"
        echo -e "${YELLOW}This may cause MIME type errors${NC}"
    fi
fi

# Save PM2 config
pm2 save

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}  Fix Complete!${NC}"
echo -e "${GREEN}========================================${NC}"

echo -e "\n${BLUE}Next steps:${NC}"
echo -e "1. Clear your browser cache (Ctrl+Shift+R or Cmd+Shift+R)"
echo -e "2. Visit: ${YELLOW}http://13.210.30.107:3000${NC}"
echo -e "3. Check browser console for any remaining errors"
echo -e "\n${BLUE}Monitoring:${NC}"
echo -e "View logs: ${YELLOW}pm2 logs brm-frontend${NC}"
echo -e "Status: ${YELLOW}pm2 status${NC}"
