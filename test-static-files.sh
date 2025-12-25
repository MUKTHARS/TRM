#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Testing Static File Access${NC}"
echo -e "${BLUE}========================================${NC}"

# Find a CSS file
CSS_FILE=$(find .next/static -name "*.css" -type f | head -n 1)
JS_FILE=$(find .next/static/chunks -name "*.js" -type f | head -n 1)

if [ -z "$CSS_FILE" ]; then
    echo -e "${RED}No CSS files found in .next/static${NC}"
    echo -e "${YELLOW}Run: npm run build${NC}"
    exit 1
fi

# Convert to URL path
CSS_PATH=$(echo $CSS_FILE | sed 's|^\./||')
JS_PATH=$(echo $JS_FILE | sed 's|^\./||')

echo -e "\n${YELLOW}Testing CSS file:${NC} /$CSS_PATH"
echo -e "${YELLOW}Testing JS file:${NC} /$JS_PATH"

# Test 1: Direct file access
echo -e "\n${BLUE}1. Testing direct file access...${NC}"
if [ -f "$CSS_FILE" ]; then
    echo -e "${GREEN}✓ File exists on disk${NC}"
    ls -lh "$CSS_FILE"
else
    echo -e "${RED}✗ File does not exist${NC}"
fi

# Test 2: Next.js server (localhost:3000)
echo -e "\n${BLUE}2. Testing Next.js server (localhost:3000)...${NC}"

# Test CSS
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}|%{content_type}" http://localhost:3000/$CSS_PATH)
HTTP_CODE=$(echo $RESPONSE | cut -d'|' -f1)
CONTENT_TYPE=$(echo $RESPONSE | cut -d'|' -f2)

echo -e "CSS File:"
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "  ${GREEN}✓ HTTP Status: $HTTP_CODE${NC}"
else
    echo -e "  ${RED}✗ HTTP Status: $HTTP_CODE (Expected 200)${NC}"
fi

if [[ "$CONTENT_TYPE" == *"text/css"* ]]; then
    echo -e "  ${GREEN}✓ Content-Type: $CONTENT_TYPE${NC}"
else
    echo -e "  ${RED}✗ Content-Type: $CONTENT_TYPE (Expected text/css)${NC}"
    echo -e "  ${YELLOW}This will cause MIME type errors!${NC}"
fi

# Test JS
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}|%{content_type}" http://localhost:3000/$JS_PATH)
HTTP_CODE=$(echo $RESPONSE | cut -d'|' -f1)
CONTENT_TYPE=$(echo $RESPONSE | cut -d'|' -f2)

echo -e "\nJS File:"
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "  ${GREEN}✓ HTTP Status: $HTTP_CODE${NC}"
else
    echo -e "  ${RED}✗ HTTP Status: $HTTP_CODE (Expected 200)${NC}"
fi

if [[ "$CONTENT_TYPE" == *"javascript"* ]] || [[ "$CONTENT_TYPE" == *"application/javascript"* ]]; then
    echo -e "  ${GREEN}✓ Content-Type: $CONTENT_TYPE${NC}"
else
    echo -e "  ${RED}✗ Content-Type: $CONTENT_TYPE (Expected javascript)${NC}"
    echo -e "  ${YELLOW}This will cause MIME type errors!${NC}"
fi

# Test 3: Through Nginx (if applicable)
echo -e "\n${BLUE}3. Testing through Nginx (port 80)...${NC}"

if systemctl is-active --quiet nginx 2>/dev/null; then
    RESPONSE=$(curl -s -o /dev/null -w "%{http_code}|%{content_type}" http://localhost/$CSS_PATH)
    HTTP_CODE=$(echo $RESPONSE | cut -d'|' -f1)
    CONTENT_TYPE=$(echo $RESPONSE | cut -d'|' -f2)
    
    echo -e "CSS through Nginx:"
    if [ "$HTTP_CODE" = "200" ]; then
        echo -e "  ${GREEN}✓ HTTP Status: $HTTP_CODE${NC}"
    else
        echo -e "  ${RED}✗ HTTP Status: $HTTP_CODE${NC}"
    fi
    
    if [[ "$CONTENT_TYPE" == *"text/css"* ]]; then
        echo -e "  ${GREEN}✓ Content-Type: $CONTENT_TYPE${NC}"
    else
        echo -e "  ${RED}✗ Content-Type: $CONTENT_TYPE${NC}"
    fi
else
    echo -e "${YELLOW}Nginx not running or not installed${NC}"
fi

# Test 4: Check actual response content
echo -e "\n${BLUE}4. Checking response content...${NC}"
CONTENT=$(curl -s http://localhost:3000/$CSS_PATH | head -c 100)

if [[ "$CONTENT" == *"<!DOCTYPE"* ]] || [[ "$CONTENT" == *"<html"* ]]; then
    echo -e "${RED}✗ Server is returning HTML instead of CSS!${NC}"
    echo -e "${YELLOW}First 100 chars:${NC}"
    echo "$CONTENT"
    echo -e "\n${RED}This is the problem! Next.js is serving an error page.${NC}"
else
    echo -e "${GREEN}✓ Response looks like CSS/JS content${NC}"
fi

# Test 5: Check PM2 status
echo -e "\n${BLUE}5. PM2 Status:${NC}"
pm2 status brm-frontend 2>/dev/null || echo -e "${RED}brm-frontend not running in PM2${NC}"

# Test 6: Check for errors in logs
echo -e "\n${BLUE}6. Recent errors in PM2 logs:${NC}"
ERROR_COUNT=$(pm2 logs brm-frontend --nostream --lines 100 --err 2>/dev/null | grep -i error | wc -l)
if [ "$ERROR_COUNT" -gt 0 ]; then
    echo -e "${RED}Found $ERROR_COUNT error lines in logs${NC}"
    echo -e "${YELLOW}Last 5 errors:${NC}"
    pm2 logs brm-frontend --nostream --lines 100 --err 2>/dev/null | grep -i error | tail -5
else
    echo -e "${GREEN}✓ No errors in recent logs${NC}"
fi

echo -e "\n${BLUE}========================================${NC}"
echo -e "${BLUE}  Summary${NC}"
echo -e "${BLUE}========================================${NC}"

# Determine overall status
if [ "$HTTP_CODE" = "200" ] && [[ "$CONTENT_TYPE" == *"text/css"* ]] && [[ "$CONTENT" != *"<!DOCTYPE"* ]]; then
    echo -e "${GREEN}✓ Everything looks good!${NC}"
    echo -e "${GREEN}Static files are being served correctly.${NC}"
    echo -e "\n${YELLOW}If you're still seeing errors in the browser:${NC}"
    echo -e "1. Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R)"
    echo -e "2. Clear browser cache"
    echo -e "3. Try incognito/private mode"
else
    echo -e "${RED}✗ Issues detected!${NC}"
    echo -e "\n${YELLOW}Recommended actions:${NC}"
    echo -e "1. Run: ${GREEN}./quick-fix.sh${NC}"
    echo -e "2. Check PM2 logs: ${GREEN}pm2 logs brm-frontend${NC}"
    echo -e "3. Verify build: ${GREEN}ls -la .next/static/${NC}"
fi
