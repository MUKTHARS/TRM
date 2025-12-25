# 🚨 CRITICAL FIX: Next.js MIME Type Errors

## The Problem
Your Next.js app is returning **400 Bad Request** for all static files, causing MIME type errors:
```
Refused to apply style from '...css' because its MIME type ('text/html') is not a supported stylesheet MIME type
```

## The Root Cause
I added `output: 'standalone'` to `next.config.js` which is **incompatible** with your current PM2 setup using `npm start`. This caused Next.js to serve error pages (HTML) instead of CSS/JS files.

## ✅ THE FIX (Already Applied)

I've made the following changes to your codebase:

### 1. Fixed `next.config.js`
- **REMOVED** `output: 'standalone'` 
- Kept other optimizations (generateEtags, compress)

### 2. Created Helper Scripts

**`quick-fix.sh`** - Complete rebuild and restart
```bash
./quick-fix.sh
```
This will:
- Stop the app
- Clean build artifacts  
- Rebuild from scratch
- Verify the build
- Test static file access
- Restart the app

**`test-static-files.sh`** - Diagnostic testing
```bash
./test-static-files.sh
```
This will:
- Test if files exist
- Test Next.js server response
- Test Nginx proxy
- Check content types
- Identify exact issue

**`diagnose.sh`** - Full system diagnostics
```bash
./diagnose.sh
```

## 🎯 IMMEDIATE ACTION REQUIRED

**On your production server (13.210.30.107):**

```bash
# 1. SSH into server
ssh user@13.210.30.107

# 2. Navigate to project
cd /path/to/brm_metal_frontend

# 3. Pull latest changes
git pull origin main

# 4. Run the fix
./quick-fix.sh

# 5. Verify it worked
./test-static-files.sh
```

**Expected output from quick-fix.sh:**
```
✓ Build verified
✓ Application is responding
✓ Static files are accessible (HTTP 200)
Fix Complete!
```

## 🔍 Verification

After running the fix:

### 1. In Terminal
```bash
# Should show all green checkmarks
./test-static-files.sh
```

### 2. In Browser
1. Visit: `http://13.210.30.107:3000`
2. **Hard refresh**: `Ctrl+Shift+R` or `Cmd+Shift+R`
3. Open DevTools Console (F12)
4. Should see **NO MIME type errors**
5. Page should load correctly

### 3. Check PM2
```bash
pm2 status
# Should show: brm-frontend | online

pm2 logs brm-frontend --lines 20
# Should show no errors
```

## 📊 What Each Script Does

| Script | Purpose | When to Use |
|--------|---------|-------------|
| `quick-fix.sh` | Complete rebuild & restart | **Use this first** to fix the issue |
| `test-static-files.sh` | Test static file serving | After fix to verify it worked |
| `diagnose.sh` | Full system diagnostics | If issues persist |
| `deploy.sh` | Normal deployment | For regular deployments |

## ❌ If Issues Persist

### Run diagnostics:
```bash
./test-static-files.sh > test-output.txt
./diagnose.sh > diagnose-output.txt
pm2 logs brm-frontend --lines 200 > pm2-logs.txt
```

### Common issues:

**Issue: Build fails**
```bash
node --version  # Must be >= 18.0.0
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
./quick-fix.sh
```

**Issue: Port 3000 in use**
```bash
lsof -ti:3000 | xargs kill -9
pm2 restart brm-frontend
```

**Issue: Permission errors**
```bash
sudo chown -R $USER:$USER .next node_modules
./quick-fix.sh
```

## 🎓 Understanding the Issue

### Why it happened:
1. `output: 'standalone'` creates a different build structure
2. PM2 runs `npm start` which expects standard structure
3. Next.js couldn't find files → returned error pages
4. Browser got HTML instead of CSS/JS → MIME type errors

### Why the fix works:
1. Removed `output: 'standalone'`
2. Using standard Next.js build mode
3. `npm start` now finds files correctly
4. Static files served with correct MIME types

## 📝 Files Changed

```
✅ next.config.js - Removed standalone mode
✅ quick-fix.sh - NEW: Complete fix script
✅ test-static-files.sh - NEW: Testing script
✅ diagnose.sh - Updated diagnostics
✅ URGENT_FIX.md - This guide
```

## 🚀 Success Criteria

The fix is successful when:
- ✅ `quick-fix.sh` completes without errors
- ✅ `test-static-files.sh` shows all green checkmarks
- ✅ Browser loads page without MIME errors
- ✅ PM2 shows status as "online"
- ✅ CSS and JS files load with HTTP 200

## 📞 Next Steps

1. **Run the fix on production server** (see IMMEDIATE ACTION above)
2. **Verify it worked** using test-static-files.sh
3. **Test in browser** with hard refresh
4. **Monitor** with `pm2 logs brm-frontend`

## 🔄 For Future Deployments

Use the normal deployment script:
```bash
./deploy.sh
```

This will:
- Pull latest code
- Install dependencies
- Build for production
- Restart with PM2
- Reload Nginx

---

**Questions?** Run `./diagnose.sh` and share the output.
