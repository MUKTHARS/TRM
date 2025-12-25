# Fix Guide: MIME Type Errors (400 Bad Request)

## Problem
The Next.js application is returning 400 Bad Request errors for static assets (CSS, JS files), causing MIME type errors in the browser.

## Root Cause
The issue occurs when:
1. Next.js build output is missing or corrupted
2. Nginx is not properly proxying requests to the Next.js server
3. Next.js configuration doesn't match the production environment

## Solution Steps

### Step 1: Update Configuration Files (DONE ✓)
The following files have been updated:
- `next.config.js` - Added standalone output mode
- `nginx.conf` - Improved static asset handling
- `deploy.sh` - Added nginx reload step

### Step 2: Deploy to Production Server

SSH into your production server and run:

```bash
# Navigate to your project directory
cd /path/to/brm_metal_frontend

# Pull latest changes (if using git)
git pull origin main

# Run the deployment script
./deploy.sh
```

### Step 3: Verify the Fix

After deployment, run the diagnostics script:

```bash
./diagnose.sh
```

This will check:
- ✓ Next.js is running
- ✓ Build directory exists
- ✓ Static files are accessible
- ✓ Nginx is configured correctly

### Step 4: Manual Verification

1. **Check if Next.js is running:**
   ```bash
   pm2 status
   curl http://localhost:3000
   ```

2. **Test static file access directly:**
   ```bash
   curl -I http://localhost:3000/_next/static/css/[filename].css
   ```
   Should return `200 OK` with `Content-Type: text/css`

3. **Test through Nginx:**
   ```bash
   curl -I http://13.210.30.107/_next/static/css/[filename].css
   ```
   Should also return `200 OK`

4. **Check browser console:**
   - Open http://13.210.30.107:3000
   - All assets should load without MIME type errors

## Common Issues & Fixes

### Issue 1: .next directory is missing
**Fix:**
```bash
npm run build
pm2 restart brm-frontend
```

### Issue 2: Next.js not responding
**Fix:**
```bash
pm2 logs brm-frontend --lines 50
pm2 restart brm-frontend
```

### Issue 3: Nginx configuration not applied
**Fix:**
```bash
sudo cp nginx.conf /etc/nginx/sites-available/brm-frontend
sudo nginx -t
sudo systemctl reload nginx
```

### Issue 4: Port 3000 already in use
**Fix:**
```bash
pm2 delete brm-frontend
lsof -ti:3000 | xargs kill -9
pm2 start ecosystem.config.js
```

### Issue 5: Permission errors
**Fix:**
```bash
sudo chown -R $USER:$USER .next
sudo chown -R $USER:$USER node_modules
```

## What Changed

### next.config.js
- Added `output: 'standalone'` for optimized production builds
- Added `generateEtags: true` for proper caching
- Added `compress: true` for gzip compression

### nginx.conf
- Improved `/_next/static` location block
- Added proper proxy headers
- Added `/_next/data` location block for data fetching
- Fixed caching headers

### deploy.sh
- Added automatic nginx reload
- Ensures configuration is applied on deployment

## Monitoring

After deployment, monitor the application:

```bash
# Watch PM2 logs
pm2 logs brm-frontend --lines 100

# Monitor PM2 process
pm2 monit

# Check Nginx access logs
sudo tail -f /var/log/nginx/brm-frontend-access.log

# Check Nginx error logs
sudo tail -f /var/log/nginx/brm-frontend-error.log
```

## Rollback Plan

If issues persist:

```bash
# Stop the application
pm2 stop brm-frontend

# Restore previous nginx config
sudo cp /etc/nginx/sites-available/brm-frontend.backup /etc/nginx/sites-available/brm-frontend
sudo systemctl reload nginx

# Rebuild from scratch
rm -rf .next node_modules
npm install
npm run build
pm2 restart brm-frontend
```

## Prevention

To prevent this issue in the future:

1. **Always build before deploying:**
   ```bash
   npm run build
   ```

2. **Test locally first:**
   ```bash
   npm run build
   npm start
   # Visit http://localhost:3000
   ```

3. **Use the deployment script:**
   ```bash
   ./deploy.sh
   ```

4. **Monitor logs regularly:**
   ```bash
   pm2 logs brm-frontend
   ```

## Contact

If issues persist after following this guide:
1. Run `./diagnose.sh` and save the output
2. Check PM2 logs: `pm2 logs brm-frontend --lines 200`
3. Check Nginx logs: `sudo tail -n 100 /var/log/nginx/brm-frontend-error.log`
