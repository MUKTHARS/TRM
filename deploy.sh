#!/bin/bash

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPLOYMENT_LOG="${SCRIPT_DIR}/logs/deployment.log"
LOCK_FILE="/tmp/brm_frontend_deploy.lock"
BACKUP_DIR="${SCRIPT_DIR}/.backups"
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
DEPLOYMENT_TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="backup_${DEPLOYMENT_TIMESTAMP}"
MAX_BACKUP_COUNT=5

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Ensure logs directory exists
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

pre_deployment_checks() {
    log "Running pre-deployment checks..."
    
    # Check git status and stash any local changes
    if [ -n "$(git status --porcelain)" ]; then
        log "Stashing local changes..."
        git stash || error "Failed to stash changes"
    fi
    
    # Check if dev branch exists
    if ! git rev-parse --verify dev >/dev/null 2>&1; then
        error "Dev branch does not exist"
    fi
    
    # Check Node.js availability
    if ! command -v node &> /dev/null; then
        error "Node.js is not installed"
    fi
    
    # Check npm availability
    if ! command -v npm &> /dev/null; then
        error "npm is not installed"
    fi
    
    # Check PM2 availability
    if ! command -v pm2 &> /dev/null; then
        error "PM2 is not installed"
    fi
    
    # Check disk space (requires at least 500MB)
    available_space=$(df "$SCRIPT_DIR" | awk 'NR==2 {print $4}')
    if [ "$available_space" -lt 512000 ]; then
        error "Insufficient disk space. Required: 500MB, Available: $((available_space/1024))MB"
    fi
    
    log "✅ Pre-deployment checks passed"
}

create_backup() {
    log "Creating backup..."
    
    mkdir -p "$BACKUP_DIR"
    
    # Backup node_modules and .next
    if [ -d "$SCRIPT_DIR/node_modules" ]; then
        tar -czf "$BACKUP_DIR/${BACKUP_NAME}_node_modules.tar.gz" -C "$SCRIPT_DIR" node_modules 2>/dev/null || warning "Failed to backup node_modules"
    fi
    
    if [ -d "$SCRIPT_DIR/.next" ]; then
        tar -czf "$BACKUP_DIR/${BACKUP_NAME}_next.tar.gz" -C "$SCRIPT_DIR" .next 2>/dev/null || warning "Failed to backup .next"
    fi
    
    # Backup .env
    if [ -f "$SCRIPT_DIR/.env" ]; then
        cp "$SCRIPT_DIR/.env" "$BACKUP_DIR/${BACKUP_NAME}.env"
    fi
    
    # Cleanup old backups (keep only last 5)
    cd "$BACKUP_DIR"
    ls -t backup_* 2>/dev/null | tail -n +$((MAX_BACKUP_COUNT + 1)) | xargs -r rm -f || true
    cd "$SCRIPT_DIR" || true

    log "✅ Backup created: $BACKUP_NAME"
}

pull_code() {
    log "Pulling latest code from dev branch..."
    
    git fetch origin || error "Failed to fetch from origin"
    
    if [ "$CURRENT_BRANCH" != "dev" ]; then
        log "Switching to dev branch..."
        git checkout dev || error "Failed to checkout dev branch"
    fi
    
    git pull origin dev || error "Failed to pull from origin/dev"
    
    LATEST_COMMIT=$(git log -1 --format="%H" | cut -c1-7)
    log "✅ Pulled latest code (commit: $LATEST_COMMIT)"
}

setup_env() {
    log "Setting up environment..."
    
    if [ ! -f "$SCRIPT_DIR/.env.dev" ]; then
        error ".env.dev file not found"
    fi
    
    cp "$SCRIPT_DIR/.env.dev" "$SCRIPT_DIR/.env" || error "Failed to copy .env.dev to .env"
    
    # Validate .env has required variables
    if ! grep -q "NEXT_PUBLIC" "$SCRIPT_DIR/.env"; then
        warning ".env may be missing NEXT_PUBLIC variables"
    fi
    
    log "✅ Environment configured"
}

install_dependencies() {
    log "Installing dependencies..."
    
    npm ci --prefer-offline --no-audit --ignore-scripts || error "Failed to install dependencies"
    
    log "✅ Dependencies installed"
}

build_project() {
    log "Building project..."
    
    npm run build || error "Build failed"
    
    if [ ! -d "$SCRIPT_DIR/.next" ]; then
        error "Build completed but .next directory not found"
    fi
    
    log "✅ Build completed successfully"
}

get_pm2_pid() {
    pm2 list 2>/dev/null | grep "brm-frontend" | grep -v "grep" | awk '{print $2}' | head -1 || true
}

healthcheck() {
    log "Checking application health..."
    
    sleep 2
    
    # Try to connect to the service (adjust port as needed)
    if command -v curl &> /dev/null; then
        if timeout 5 curl -s https://dev.brmmetals.co.uk > /dev/null 2>&1; then
            log "✅ Health check passed"
            return 0
        else
            warning "Health check failed, but continuing..."
            return 1
        fi
    fi
}

restart_pm2() {
    log "Restarting PM2 process..."
    
    # Ensure logs directory exists
    mkdir -p "$SCRIPT_DIR/logs"
    
    # Get current PM2 ID
    PM2_ID=$(get_pm2_pid)
    
    if [ -z "$PM2_ID" ]; then
        log "Starting new PM2 process..."
        log "Using ecosystem config: $SCRIPT_DIR/ecosystem.config.js"
        
        # Check if ecosystem.config.js exists
        if [ ! -f "$SCRIPT_DIR/ecosystem.config.js" ]; then
            error "ecosystem.config.js not found at $SCRIPT_DIR"
        fi
        
        # Start PM2 with explicit environment
        cd "$SCRIPT_DIR"
        if pm2 start ecosystem.config.js --env development --update-env 2>&1 | tee /tmp/pm2_start_frontend.log; then
            log "✅ PM2 process started successfully"
        else
            cat /tmp/pm2_start_frontend.log
            error "Failed to start PM2 process"
        fi
        rm -f /tmp/pm2_start_frontend.log
    else
        log "Restarting existing PM2 process (ID: $PM2_ID)..."
        if pm2 restart "brm-frontend" --update-env 2>&1; then
            log "✅ PM2 process restarted successfully"
        else
            error "Failed to restart PM2 process"
        fi
    fi
    
    # Save PM2 process list
    pm2 save || warning "Failed to save PM2 process list"
    
    log "✅ PM2 process management completed"
}

post_deployment_checks() {
    log "Running post-deployment checks..."
    
    if ! pm2 list | grep -q "brm-frontend"; then
        error "Application is not running after deployment"
    fi
    
    healthcheck || warning "Health check failed, but process is running"
    
    log "✅ Post-deployment checks completed"
}

main() {
    log "========================================"
    log "Frontend Deployment Started"
    log "========================================"
    log "Timestamp: $(date)"
    log "Branch: $CURRENT_BRANCH"
    log "Script Directory: $SCRIPT_DIR"
    log "========================================\n"
    
    cd "$SCRIPT_DIR" || error "Failed to cd to $SCRIPT_DIR"
    check_lock
    pre_deployment_checks
    create_backup
    pull_code
    setup_env
    install_dependencies
    build_project
    restart_pm2
    post_deployment_checks
    
    log "\n========================================"
    log "✅ Deployment Completed Successfully!"
    log "========================================"
    log "Backup Name: $BACKUP_NAME"
    log "Deployment Time: $(date)"
    log "========================================"
}

main "$@"
