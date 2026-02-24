#!/usr/bin/env bash
# =============================================================================
# BRM Frontend - Deploy script
# Run from repo root: ./deploy.sh [--no-pm2]
# Build-time env: set NEXT_PUBLIC_* in .env or .env.production for the build.
# =============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[$(date +%H:%M:%S)]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()  { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

USE_PM2=true
for arg in "$@"; do
  case "$arg" in
    --no-pm2) USE_PM2=false ;;
    *) ;;
  esac
done

# -----------------------------------------------------------------------------
# 1. Preflight
# -----------------------------------------------------------------------------
log "Preflight checks..."
command -v node >/dev/null 2>&1 || err "node not found"
command -v npm  >/dev/null 2>&1 || err "npm not found"
NODE_VERSION=$(node -v)
log "Node: $NODE_VERSION"

# -----------------------------------------------------------------------------
# 2. Dependencies (must install devDependencies: autoprefixer, postcss, tailwind, etc.)
# -----------------------------------------------------------------------------
log "Installing dependencies (devDependencies required for build)..."
# NODE_ENV=production would skip devDependencies; use development for this step only
(NODE_ENV=development npm ci --prefer-offline --no-audit) || err "npm ci failed"
export NODE_ENV=production
log "NODE_ENV set to production for rest of deploy"
# Verify build deps present (fail fast with clear message)
if [ ! -d "node_modules/autoprefixer" ]; then
  err "autoprefixer not found after install. Ensure deploy.sh runs 'npm ci' with NODE_ENV=development (no NODE_ENV=production before npm ci)."
fi

# -----------------------------------------------------------------------------
# 3. Build
# -----------------------------------------------------------------------------
log "Building Next.js app..."
npm run build || err "Build failed"
[ -d ".next" ] || err ".next directory not found after build"

# -----------------------------------------------------------------------------
# 4. Logs dir (for PM2 if used)
# -----------------------------------------------------------------------------
mkdir -p logs

# -----------------------------------------------------------------------------
# 5. PM2 reload (optional)
# -----------------------------------------------------------------------------
if [ "$USE_PM2" = true ]; then
  if command -v pm2 >/dev/null 2>&1 && [ -f "ecosystem.config.js" ]; then
    log "Reloading PM2..."
    pm2 reload ecosystem.config.js --update-env 2>/dev/null || pm2 start ecosystem.config.js --update-env
    pm2 save 2>/dev/null || true
    log "PM2 updated"
  else
    warn "pm2 or ecosystem.config.js not found; skip with --no-pm2 if not using PM2"
  fi
fi

log "Frontend deploy finished successfully."
