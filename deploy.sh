#!/bin/bash

set -euo pipefail

# =============================================================================
# BRM Frontend - Blue-Green Deployment Script (Production)
# =============================================================================
# - Builds in inactive slot (zero impact on running service)
# - Uses nice/ionice for low CPU/IO priority during build
# - Atomic switch with health-check validation
# - Instant rollback on failure
# =============================================================================

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPLOYMENT_LOG="${SCRIPT_DIR}/logs/deployment.log"
LOCK_FILE="/tmp/brm_frontend_deploy.lock"
RELEASES_DIR="${SCRIPT_DIR}/.releases"
CURRENT_LINK="${SCRIPT_DIR}/current"
CURRENT_SLOT_FILE="${SCRIPT_DIR}/.deploy_current_slot"
DEPLOYMENT_TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Production uses port 3000 only (ecosystem.config.js / nginx). No other app port in config.
BLUE_PORT=3000
GREEN_PORT=3010
# Ephemeral port only for pre-switch health check (temporary process, then killed). Not used in any app config.
STAGING_CHECK_PORT=13000

# Low-load: Run build with reduced priority (omit on macOS if ionice unavailable)
NICE_CMD="nice -n 19"
if command -v ionice &>/dev/null; then
    NICE_CMD="$NICE_CMD ionice -c 3"
fi

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

mkdir -p "${SCRIPT_DIR}/logs"

# Functions
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$DEPLOYMENT_LOG"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$DEPLOYMENT_LOG"
    cleanup
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$DEPLOYMENT_LOG"
}

cleanup() {
    if [ -f "$LOCK_FILE" ]; then
        rm -f "$LOCK_FILE"
    fi
}

check_lock() {
    if [ -f "$LOCK_FILE" ]; then
        error "Another deployment is in progress. Lock file exists: $LOCK_FILE"
    fi
    touch "$LOCK_FILE"
    trap cleanup EXIT
}

# Get current active slot (blue or green)
get_active_slot() {
    if [ -f "$CURRENT_SLOT_FILE" ]; then
        cat "$CURRENT_SLOT_FILE"
    else
        echo "blue"
    fi
}

# Get inactive (staging) slot
get_staging_slot() {
    if [ "$(get_active_slot)" = "blue" ]; then
        echo "green"
    else
        echo "blue"
    fi
}

# Get port for a slot
get_slot_port() {
    if [ "$1" = "blue" ]; then
        echo "$BLUE_PORT"
    else
        echo "$GREEN_PORT"
    fi
}

pre_deployment_checks() {
    log "Running pre-deployment checks..."

    if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
        log "Stashing local changes..."
        git stash || true
    fi

    if ! git rev-parse --verify dev >/dev/null 2>&1; then
        error "Dev branch does not exist"
    fi

    command -v node &>/dev/null || error "Node.js is not installed"
    command -v npm &>/dev/null || error "npm is not installed"
    command -v pm2 &>/dev/null || error "PM2 is not installed"

    available_space=$(df "$SCRIPT_DIR" 2>/dev/null | awk 'NR==2 {print $4}')
    if [ -n "${available_space:-}" ] && [ "$available_space" -lt 1024000 ]; then
        error "Insufficient disk space. Required: 1GB, Available: $((available_space/1024))MB"
    fi

    log "Pre-deployment checks passed"
}

# Initialize release slot if it doesn't exist
init_release_slot() {
    local slot=$1
    local slot_dir="${RELEASES_DIR}/${slot}"

    if [ -d "$slot_dir" ] && [ -f "$slot_dir/package.json" ]; then
        return 0
    fi

    log "Initializing $slot slot (first-time setup)..."
    mkdir -p "$(dirname "$slot_dir")"
    rsync -a --exclude 'node_modules' --exclude '.next' --exclude '.releases' \
        --exclude 'logs' --exclude '.env' --exclude 'current' \
        --exclude '.env.local' --exclude '.env.*.local' \
        "${SCRIPT_DIR}/" "$slot_dir/" || error "Failed to init $slot slot"
    log "Slot $slot initialized"
}

# Prepare staging slot: pull, deps, build (low-load, isolated)
prepare_staging_slot() {
    local slot=$1
    local slot_dir="${RELEASES_DIR}/${slot}"

    log "Preparing $slot slot (build runs with low priority - no impact on production)..."

    cd "$slot_dir" || error "Failed to cd to $slot_dir"

    log "Pulling latest code..."
    git fetch origin || error "Failed to fetch"
    git checkout dev || error "Failed to checkout dev"
    git pull origin dev || error "Failed to pull"

    log "Setting up environment..."
    if [ -f "${SCRIPT_DIR}/.env.dev" ]; then
        cp "${SCRIPT_DIR}/.env.dev" "$slot_dir/.env"
    elif [ ! -f "$slot_dir/.env" ]; then
        error ".env not found - copy .env.dev or create .env"
    fi

    log "Installing dependencies (low priority)..."
    $NICE_CMD npm ci --prefer-offline --no-audit --ignore-scripts || error "Failed to install deps"

    log "Building (low priority)..."
    $NICE_CMD npm run build || error "Build failed"

    if [ ! -d "$slot_dir/.next" ]; then
        error "Build completed but .next directory not found"
    fi

    log "Slot $slot built successfully"
}

# Health check against a port
healthcheck_port() {
    local port=$1
    local url="http://127.0.0.1:${port}"
    local max_attempts=12
    local attempt=1

    while [ $attempt -le $max_attempts ]; do
        if curl -sf --connect-timeout 2 --max-time 5 -o /dev/null "$url" 2>/dev/null; then
            return 0
        fi
        sleep 2
        attempt=$((attempt + 1))
    done
    return 1
}

# Perform atomic switch: point current to staging, reload PM2
do_switch() {
    local new_slot=$1
    local new_dir="${RELEASES_DIR}/${new_slot}"

    log "Switching traffic to $new_slot (atomic)..."
    ln -sfn "$new_dir" "$CURRENT_LINK"
    echo "$new_slot" > "$CURRENT_SLOT_FILE"

    # Reload PM2 - uses current symlink, graceful zero-downtime (always production port)
    log "Reloading PM2 (graceful)..."
    cd "$CURRENT_LINK" || error "Failed to cd to current"
    if pm2 describe "brm-frontend" &>/dev/null; then
        PORT=$BLUE_PORT pm2 reload ecosystem.config.js --update-env || error "PM2 reload failed"
    else
        PORT=$BLUE_PORT pm2 start ecosystem.config.js --update-env || error "PM2 start failed"
    fi
    pm2 save || true
    log "Switch to $new_slot complete"
}

post_deployment_checks() {
    local port=$BLUE_PORT
    log "Post-deployment health check..."
    sleep 2
    if healthcheck_port "$port"; then
        log "Health check passed"
    else
        warning "Health check failed - consider rollback"
    fi
}

main() {
    log "========================================"
    log "Frontend Blue-Green Deployment Started"
    log "========================================"
    log "Timestamp: $(date)"
    log "Script Directory: $SCRIPT_DIR"
    log "========================================\n"

    cd "$SCRIPT_DIR" || error "Failed to cd to $SCRIPT_DIR"
    check_lock
    pre_deployment_checks

    ACTIVE=$(get_active_slot)
    STAGING=$(get_staging_slot)
    log "Active slot: $ACTIVE | Staging slot: $STAGING"

    init_release_slot "blue"
    init_release_slot "green"

    prepare_staging_slot "$STAGING"

    # Health check staging before switch (use STAGING_CHECK_PORT so we don't conflict with production on 3000)
    log "Starting staging on port $STAGING_CHECK_PORT for pre-switch health check..."
    (
        cd "${RELEASES_DIR}/${STAGING}" || exit 1
        PORT=$STAGING_CHECK_PORT node node_modules/next/dist/bin/next start &
        TEMP_PID=$!
        sleep 6
        if healthcheck_port "$STAGING_CHECK_PORT"; then
            kill $TEMP_PID 2>/dev/null || true
            wait $TEMP_PID 2>/dev/null || true
            exit 0
        else
            kill $TEMP_PID 2>/dev/null || true
            exit 1
        fi
    ) || error "Staging health check failed - aborting switch. No changes to production."

    do_switch "$STAGING"
    post_deployment_checks

    log "\n========================================"
    log "Deployment Completed Successfully"
    log "========================================"
    log "Active slot: $(get_active_slot)"
    log "Time: $(date)"
    log "========================================"
}

# Status subcommand: ./deploy.sh status
if [ "${1:-}" = "status" ]; then
    cd "$SCRIPT_DIR" 2>/dev/null || exit 1
    ACTIVE=$(get_active_slot)
    STAGING=$(get_staging_slot)
    echo "Active slot: $ACTIVE"
    echo "Staging slot: $STAGING"
    echo "Current link: $(readlink "$CURRENT_LINK" 2>/dev/null || echo 'not set')"
    pm2 describe brm-frontend 2>/dev/null | head -15 || echo "PM2: brm-frontend not running"
    exit 0
fi

# Rollback subcommand: ./deploy.sh rollback
if [ "${1:-}" = "rollback" ]; then
    cd "$SCRIPT_DIR" || exit 1
    ACTIVE=$(get_active_slot)
    STAGING=$(get_staging_slot)
    log "Rolling back from $ACTIVE to $STAGING..."
    do_switch "$STAGING"
    post_deployment_checks
    log "Rollback complete"
    exit 0
fi

main "$@"
