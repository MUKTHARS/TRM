#!/bin/bash

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPLOYMENT_LOG="${SCRIPT_DIR}/logs/deployment.log"
LOCK_FILE="/tmp/brm_backend_deploy.lock"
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
    
    # Backup dist only (skip node_modules - too large, can cause OOM/stuck deployments)
    if [ -d "$SCRIPT_DIR/dist" ]; then
        tar -czf "$BACKUP_DIR/${BACKUP_NAME}_dist.tar.gz" -C "$SCRIPT_DIR" dist 2>/dev/null || warning "Failed to backup dist"
    fi
    
    # Backup .env
    if [ -f "$SCRIPT_DIR/.env" ]; then
        cp "$SCRIPT_DIR/.env" "$BACKUP_DIR/${BACKUP_NAME}.env"
    fi
    
    # Cleanup old backups (keep only last 5)
    cd "$BACKUP_DIR"
    ls -t backup_* 2>/dev/null | tail -n +$((MAX_BACKUP_COUNT + 1)) | xargs -r rm -f || true
    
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
    if ! grep -q "DATABASE_URL" "$SCRIPT_DIR/.env"; then
        warning ".env missing DATABASE_URL"
    fi
    
    log "✅ Environment configured"
}

install_dependencies() {
    log "Installing dependencies..."
    
    # Skip prisma postinstall if schema doesn't exist
    if [ ! -f "$SCRIPT_DIR/prisma/schema.prisma" ]; then
        npm ci --prefer-offline --no-audit --ignore-scripts || error "Failed to install dependencies"
    else
        npm ci --prefer-offline --no-audit || error "Failed to install dependencies"
    fi
    
    log "✅ Dependencies installed"
}

build_project() {
    log "Building project..."
    
    npm run build || error "Build failed"
    
    if [ ! -d "$SCRIPT_DIR/dist" ]; then
        error "Build completed but dist directory not found"
    fi
    
    log "✅ Build completed successfully"
}

run_migrations() {
    log "Running database migrations..."
    
    # Check if prisma schema exists
    SCHEMA_PATH="$SCRIPT_DIR/prisma/schema.prisma"
    if [ ! -f "$SCHEMA_PATH" ]; then
        warning "Prisma schema not found at $SCHEMA_PATH, skipping migrations"
        return 0
    fi
    
    # Try to deploy migrations
    if ! npx prisma migrate deploy --schema="$SCHEMA_PATH" 2>&1 | tee /tmp/migration_output.log; then
        # Check if the error is due to failed migration (P3009)
        if grep -q "P3009" /tmp/migration_output.log; then
            warning "Failed migration detected (P3009) - migration marked as failed in database"
            log "Attempting to resolve failed migration state..."
            
            # Extract the failed migration name from the error message
            FAILED_MIGRATION=$(grep "migration" /tmp/migration_output.log | sed -n "s/.*The \`\([^']*\)\` migration.*/\1/p" | head -1)
            
            if [ -n "$FAILED_MIGRATION" ]; then
                log "Marking migration '$FAILED_MIGRATION' as rolled back..."
                npx prisma migrate resolve --rolled-back "$FAILED_MIGRATION" --schema="$SCHEMA_PATH" || error "Failed to mark migration as rolled back"
                log "✅ Migration marked as rolled back, retrying deployment..."
                
                # Retry migration deployment - capture output to check for P3018
                if ! npx prisma migrate deploy --schema="$SCHEMA_PATH" 2>&1 | tee /tmp/migration_retry_output.log; then
                    # Check if the retry failed due to schema already existing (P3018)
                    if grep -q "already exists" /tmp/migration_retry_output.log || grep -q "P3018" /tmp/migration_retry_output.log; then
                        warning "Schema already exists after rollback - marking migration as applied"
                        log "Marking migration '$FAILED_MIGRATION' as applied..."
                        npx prisma migrate resolve --applied "$FAILED_MIGRATION" --schema="$SCHEMA_PATH" || error "Failed to mark migration as applied"
                        log "✅ Migration marked as applied"
                        rm -f /tmp/migration_retry_output.log
                    else
                        rm -f /tmp/migration_retry_output.log
                        error "Database migration failed after resolution"
                    fi
                else
                    rm -f /tmp/migration_retry_output.log
                fi
            else
                error "Could not determine failed migration name from P3009 error"
            fi
        # Check if the error is due to migration drift (schema already exists - P3018)
        elif grep -q "already exists" /tmp/migration_output.log || grep -q "P3018" /tmp/migration_output.log; then
            warning "Migration drift detected - schema already exists in database"
            log "Attempting to resolve migration state..."
            
            # Get the failed migration name from the output
            FAILED_MIGRATION=$(grep "Migration name:" /tmp/migration_output.log | awk '{print $3}')
            
            if [ -n "$FAILED_MIGRATION" ]; then
                log "Marking migration '$FAILED_MIGRATION' as applied..."
                npx prisma migrate resolve --applied "$FAILED_MIGRATION" --schema="$SCHEMA_PATH" || error "Failed to resolve migration"
                log "✅ Migration state resolved, retrying deployment..."
                
                # Retry migration deployment
                npx prisma migrate deploy --schema="$SCHEMA_PATH" || error "Database migration failed after resolution"
            else
                error "Could not determine failed migration name"
            fi
        else
            error "Database migration failed"
        fi
    fi
    
    # Cleanup temp file
    rm -f /tmp/migration_output.log
    
    log "✅ Migrations completed"
}

get_pm2_pid() {
    pm2 list 2>/dev/null | grep "brm-backend" | grep -v "grep" | awk '{print $2}' | head -1 || true
}

healthcheck() {
    log "Checking application health..."
    
    sleep 2
    
    # Try to connect to the service (adjust port as needed)
    if command -v curl &> /dev/null; then
        if timeout 5 curl -s https://api.titanforgemetals.co.uk/health >/dev/null 2>&1; then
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
        if pm2 start ecosystem.config.js --env development --update-env 2>&1 | tee /tmp/pm2_start.log; then
            log "✅ PM2 process started successfully"
        else
            cat /tmp/pm2_start.log
            error "Failed to start PM2 process"
        fi
        rm -f /tmp/pm2_start.log
    else
        log "Restarting existing PM2 process (ID: $PM2_ID)..."
        if pm2 restart "brm-backend" --update-env 2>&1; then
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
    
    if ! pm2 list | grep -q "brm-backend"; then
        error "Application is not running after deployment"
    fi
    
    healthcheck || warning "Health check failed, but process is running"
    
    log "✅ Post-deployment checks completed"
}

main() {
    log "========================================"
    log "Backend Deployment Started"
    log "========================================"
    log "Timestamp: $(date)"
    log "Branch: $CURRENT_BRANCH"
    log "Script Directory: $SCRIPT_DIR"
    log "========================================\n"
    
    check_lock
    pre_deployment_checks
    create_backup
    pull_code
    setup_env
    install_dependencies
    build_project
    run_migrations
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
