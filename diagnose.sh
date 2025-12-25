#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  BRM Frontend Diagnostics${NC}"
echo -e "${BLUE}========================================${NC}"

# Check if Next.js app is running
echo -e "\n${YELLOW}1. Checking if Next.js is running on port 3000...${NC}"
if curl -s http://localhost:3000 > /dev/null; then
    echo -e "${GREEN}✓ Next.js is running${NC}"
else
    echo -e "${RED}✗ Next.js is NOT running${NC}"
    echo -e "${YELLOW}  Run: pm2 start ecosystem.config.js${NC}"
fi

# Check PM2 status
echo -e "\n${YELLOW}2. PM2 Status:${NC}"
pm2 status

# Check if .next directory exists
echo -e "\n${YELLOW}3. Checking build directory...${NC}"
if [ -d ".next" ]; then
    echo -e "${GREEN}✓ .next directory exists${NC}"
    echo -e "  Build ID: $(cat .next/BUILD_ID 2>/dev/null || echo 'Not found')"
    
    # Check for static files
    if [ -d ".next/static" ]; then
        echo -e "${GREEN}✓ Static files directory exists${NC}"
        echo -e "  Files: $(find .next/static -type f | wc -l) files"
    else
        echo -e "${RED}✗ Static files directory missing${NC}"
    fi
else
    echo -e "${RED}✗ .next directory does NOT exist${NC}"
    echo -e "${YELLOW}  Run: npm run build${NC}"
fi

# Check Nginx status
echo -e "\n${YELLOW}4. Checking Nginx...${NC}"
if systemctl is-active --quiet nginx; then
    echo -e "${GREEN}✓ Nginx is running${NC}"
else
    echo -e "${RED}✗ Nginx is NOT running${NC}"
fi

# Test static file access
echo -e "\n${YELLOW}5. Testing static file access...${NC}"
STATIC_FILE=$(find .next/static -name "*.css" -type f | head -n 1)
if [ -n "$STATIC_FILE" ]; then
    STATIC_PATH=$(echo $STATIC_FILE | sed 's|^\./||')
    echo -e "  Testing: /$STATIC_PATH"
    
    # Test direct access
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/$STATIC_PATH | grep -q "200"; then
        echo -e "${GREEN}✓ Direct access works (localhost:3000)${NC}"
    else
        echo -e "${RED}✗ Direct access failed${NC}"
    fi
    
    # Test through nginx
    if curl -s -o /dev/null -w "%{http_code}" http://localhost/$STATIC_PATH | grep -q "200"; then
        echo -e "${GREEN}✓ Nginx proxy works${NC}"
    else
        echo -e "${RED}✗ Nginx proxy failed${NC}"
    fi
fi

# Check environment variables
echo -e "\n${YELLOW}6. Environment Configuration:${NC}"
if [ -f ".env.production" ]; then
    echo -e "${GREEN}✓ .env.production exists${NC}"
    echo -e "  API URL: $(grep NEXT_PUBLIC_API_URL .env.production | cut -d'=' -f2)"
else
    echo -e "${RED}✗ .env.production missing${NC}"
fi

# Check logs for errors
echo -e "\n${YELLOW}7. Recent PM2 Errors:${NC}"
pm2 logs brm-frontend --lines 20 --nostream --err 2>/dev/null || echo "No PM2 logs available"

# Check Nginx logs
echo -e "\n${YELLOW}8. Recent Nginx Errors:${NC}"
if [ -f "/var/log/nginx/brm-frontend-error.log" ]; then
    sudo tail -n 10 /var/log/nginx/brm-frontend-error.log
else
    echo "No nginx error logs found"
fi

echo -e "\n${BLUE}========================================${NC}"
echo -e "${BLUE}  Diagnostics Complete${NC}"
echo -e "${BLUE}========================================${NC}"

# Recommendations
echo -e "\n${YELLOW}Recommendations:${NC}"
echo -e "1. If .next is missing: ${GREEN}npm run build${NC}"
echo -e "2. If Next.js not running: ${GREEN}pm2 restart brm-frontend${NC}"
echo -e "3. If Nginx issues: ${GREEN}sudo nginx -t && sudo systemctl reload nginx${NC}"
echo -e "4. View live logs: ${GREEN}pm2 logs brm-frontend --lines 100${NC}"
