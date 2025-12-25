# URGENT FIX: Next.js 400 Bad Request Errors

## Current Issue
Your Next.js application is returning **400 Bad Request** errors for all static assets (CSS/JS files), causing MIME type errors and a broken application.

## Root Cause Identified
The issue was caused by using `output: 'standalone'` mode in `next.config.js`, which is incompatible with the current PM2 setup using `npm start`.

## IMMEDIATE FIX - Run This Now

SSH into your production server and execute:

```bash
cd /path/to/brm_metal_frontend

# Pull the latest changes (this includes the fix)
git pull origin main

# Run the quick fix script
./quick-fix.sh
```

This script will:
1. ✅ Stop the current application
2. ✅ Clean all build artifacts
3. ✅ Rebuild from scratch
4. ✅ Verify the build is correct
5. ✅ Test static file access
6. ✅ Start the application

**Expected time: 2-3 minutes**

## What Was Changed

### 1. next.config.js
**REMOVED:** `output: 'standalone'` (this was causing the issue)

The standalone mode creates a different server structure that doesn't work with `npm start`. We've reverted to the standard Next.js build mode.

### 2. Created quick-fix.sh
A comprehensive script that:
- Completely rebuilds the application
- Verifies the build output
- Tests that static files are accessible
- Provides clear success/failure messages

## Verification Steps

After running `quick-fix.sh`, verify the fix:

### 1. Check the script output
You should see:
```
✓ Build verified
✓ Application is responding
✓ Static files are accessible (HTTP 200)
```

### 2. Test in browser
1. Open: `http://13.210.30.107:3000`
2. **Hard refresh**: Press `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
3. Open browser console (F12)
4. You should see **NO** MIME type errors

### 3. Check PM2 status
```bash
pm2 status
# Should show brm-frontend as "online"

pm2 logs brm-frontend --lines 50
# Should show no errors
```

## If Issues Persist

### Issue: Build fails
```bash
# Check Node version
node --version  # Should be >= 18.0.0

# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: Static files still return 400
```bash
# Check if files exist
ls -la .next/static/

# Test direct access
curl -I http://localhost:3000/_next/static/css/[filename].css

# Check PM2 logs
pm2 logs brm-frontend --lines 100
```

### Issue: Application won't start
```bash
# Check if port 3000 is available
lsof -i :3000

# If something is using it:
lsof -ti:3000 | xargs kill -9

# Restart
pm2 restart brm-frontend
```

## Understanding the Problem

### Why did this happen?
Next.js has two output modes:

1. **Standard mode** (default):
   - Uses `npm start` or `next start`
   - Serves from `.next` directory
   - ✅ Works with our PM2 setup

2. **Standalone mode**:
   - Creates a self-contained server
   - Requires running `node .next/standalone/server.js`
   - ❌ Doesn't work with `npm start`

When we added `output: 'standalone'`, the build created a different structure, but PM2 was still trying to run `npm start`, which couldn't find the files correctly.

### Why 400 errors?
When Next.js couldn't find the static files in the expected location, it returned error pages (HTML) instead of the actual CSS/JS files. The browser expected CSS/JS but got HTML, causing the MIME type errors.

## Prevention

To prevent this in the future:

1. **Always test builds locally first:**
   ```bash
   npm run build
   npm start
   # Visit http://localhost:3000
   ```

2. **Don't use standalone mode** unless you're containerizing with Docker

3. **Use the deployment scripts:**
   - `./deploy.sh` - Full deployment
   - `./quick-fix.sh` - Quick rebuild and restart
   - `./diagnose.sh` - Diagnostics

## Monitoring After Fix

Keep an eye on the application:

```bash
# Watch logs in real-time
pm2 logs brm-frontend

# Check resource usage
pm2 monit

# View status
pm2 status
```

## Success Indicators

✅ **The fix is successful when:**
1. No MIME type errors in browser console
2. All CSS/JS files load with HTTP 200
3. Application UI renders correctly
4. PM2 shows status as "online"
5. No errors in PM2 logs

## Emergency Rollback

If the fix doesn't work:

```bash
# Stop everything
pm2 stop all

# Complete clean rebuild
cd /path/to/brm_metal_frontend
rm -rf .next node_modules
npm install
npm run build

# Start fresh
pm2 start ecosystem.config.js
pm2 save
```

## Need Help?

If you're still seeing errors after running `quick-fix.sh`:

1. **Capture the output:**
   ```bash
   ./quick-fix.sh > fix-output.txt 2>&1
   ./diagnose.sh > diagnose-output.txt 2>&1
   ```

2. **Get the logs:**
   ```bash
   pm2 logs brm-frontend --lines 200 > pm2-logs.txt
   ```

3. **Check what's actually being served:**
   ```bash
   curl -I http://localhost:3000/_next/static/css/14acfc35eb678d2c.css
   ```

Share these outputs for further debugging.

---

## Quick Reference

```bash
# Fix the issue
./quick-fix.sh

# Check status
pm2 status

# View logs
pm2 logs brm-frontend

# Restart if needed
pm2 restart brm-frontend

# Full diagnostics
./diagnose.sh
```
