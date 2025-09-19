#!/bin/bash

# Angular Upgrade Script: 15 → 18
# This script upgrades Angular from version 15 to 18 step by step
# Focus: Version upgrades only, maintaining module-based architecture

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to backup files
backup_files() {
    log "Creating backup files..."
    cp package.json package.json.backup
    cp package-lock.json package-lock.json.backup 2>/dev/null || true
    cp angular.json angular.json.backup
    cp tsconfig.json tsconfig.json.backup
    log "Backup files created successfully"
}

# Function to create incremental backup after successful phase
create_phase_backup() {
    local phase=$1
    log "Creating backup after successful Phase $phase..."
    
    # Backup configuration files
    cp package.json package.json.phase${phase}.backup
    cp package-lock.json package-lock.json.phase${phase}.backup 2>/dev/null || true
    cp angular.json angular.json.phase${phase}.backup
    cp tsconfig.json tsconfig.json.phase${phase}.backup
    
    # Create backup directory for this phase
    mkdir -p backups/phase${phase}
    
    # Copy configuration files to backup directory
    cp package.json backups/phase${phase}/
    cp package-lock.json backups/phase${phase}/ 2>/dev/null || true
    cp angular.json backups/phase${phase}/
    cp tsconfig.json backups/phase${phase}/
    
    log "Phase $phase backup created successfully"
    log "Backup location: backups/phase${phase}/"
    info "Dependencies can be restored using: npm install --legacy-peer-deps"
}

# Function to restore from phase backup
restore_phase_backup() {
    local phase=$1
    if [ -d "backups/phase${phase}" ]; then
        log "Restoring from Phase $phase backup..."
        
        # Restore configuration files
        cp backups/phase${phase}/package.json .
        cp backups/phase${phase}/package-lock.json . 2>/dev/null || true
        cp backups/phase${phase}/angular.json .
        cp backups/phase${phase}/tsconfig.json .
        
        # Reinstall dependencies from package-lock.json
        log "Reinstalling dependencies from Phase $phase backup..."
        rm -rf node_modules
        npm install --legacy-peer-deps
        log "Phase $phase backup restored successfully"
    else
        error "Phase $phase backup not found at backups/phase${phase}"
        return 1
    fi
}

# Function to restore from backup
restore_backup() {
    warn "Restoring from backup files..."
    cp package.json.backup package.json
    cp package-lock.json.backup package-lock.json 2>/dev/null || true
    cp angular.json.backup angular.json
    cp tsconfig.json.backup tsconfig.json
    npm install --legacy-peer-deps
    warn "Restored from backup"
}

# Function to test build
test_build() {
    log "Testing build..."
    if npm run build; then
        log "Build successful!"
        return 0
    else
        error "Build failed!"
        return 1
    fi
}

# Function to install dependencies
install_dependencies() {
    log "Installing dependencies..."
    npm install --legacy-peer-deps
}

# Main upgrade function
upgrade_angular() {
    local target_version=$1
    local version_name=$2
    local phase_num=$3
    
    log "Starting upgrade to Angular $target_version ($version_name)..."
    
    # Update Angular CLI globally to latest within major version
    log "Updating Angular CLI to latest version $target_version..."
    npm install -g @angular/cli@latest
    
    # Run Angular update to latest within major version
    log "Running ng update for Angular $target_version..."
    if ng update @angular/core@$target_version @angular/cli@$target_version --allow-dirty --force; then
        log "Angular core updated successfully to $target_version"
    else
        error "Failed to update Angular core to $target_version"
        return 1
    fi
    
    # Install dependencies
    install_dependencies
    
    # Test build after upgrade
    if test_build; then
        log "Angular $target_version upgrade completed successfully!"
        return 0
    else
        error "Build failed after Angular $target_version upgrade"
        return 1
    fi
}

# Function to update dependencies
update_dependencies() {
    local angular_version=$1
    log "Updating third-party dependencies for Angular $angular_version..."
    
    case $angular_version in
        "16")
            npm install primeng@16 --legacy-peer-deps || warn "Could not update PrimeNG to v16"
            npm install typescript@4.9 --legacy-peer-deps || warn "Could not update TypeScript"
            ;;
        "17")
            npm install primeng@17 --legacy-peer-deps || warn "Could not update PrimeNG to v17"
            npm install typescript@5.2 --legacy-peer-deps || warn "Could not update TypeScript"
            ;;
        "18")
            npm install primeng@18 --legacy-peer-deps || warn "Could not update PrimeNG to v18"
            npm install typescript@5.4 --legacy-peer-deps || warn "Could not update TypeScript"
            npm install chart.js@latest --legacy-peer-deps || warn "Could not update Chart.js"
            npm install ngx-spinner@latest --legacy-peer-deps || warn "Could not update ngx-spinner"
            ;;
    esac
    
    install_dependencies
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check Node.js version
    if command_exists node; then
        local node_version=$(node --version)
        log "Node.js version: $node_version"
        
        # Extract major version number
        local major_version=$(echo $node_version | sed 's/v\([0-9]*\).*/\1/')
        if [ "$major_version" -lt 18 ]; then
            error "Node.js version 18+ required. Current version: $node_version"
            exit 1
        fi
    else
        error "Node.js is not installed"
        exit 1
    fi
    
    # Check npm
    if command_exists npm; then
        local npm_version=$(npm --version)
        log "npm version: $npm_version"
    else
        error "npm is not installed"
        exit 1
    fi
    
    # Check if package.json exists
    if [ ! -f "package.json" ]; then
        error "package.json not found. Are you in the correct directory?"
        exit 1
    fi
    
    log "Prerequisites check passed"
}

# Cleanup function
cleanup() {
    log "Cleaning up..."
    # Remove backup files if upgrade was successful
    if [ "$1" = "success" ]; then
        rm -f package.json.backup package-lock.json.backup angular.json.backup tsconfig.json.backup
        log "Backup files cleaned up"
    fi
}

# Main execution
main() {
    log "Starting Angular Upgrade Process (15 → 18)"
    info "This script will upgrade Angular step by step while maintaining module-based architecture"
    
    # Check prerequisites
    check_prerequisites
    
    # Create backups
    backup_files
    
    # Test current build
    log "Testing current build before upgrade..."
    if ! test_build; then
        error "Current build is failing. Please fix issues before upgrading."
        exit 1
    fi
    
    # Set trap for cleanup on script exit
    trap 'cleanup' EXIT
    
    # Phase 1: Angular 15 → 16
    info "=== PHASE 1: Angular 15 → 16 ==="
    if upgrade_angular "16" "Sixteen" "1"; then
        update_dependencies "16"
        # Final test after all dependencies are resolved
        if test_build; then
            create_phase_backup "1"
            log "Phase 1 completed successfully with full backup!"
        else
            error "Build failed after dependency updates in Phase 1"
            restore_backup
            exit 1
        fi
    else
        error "Phase 1 failed. Restoring backup..."
        restore_backup
        exit 1
    fi
    
    # Phase 2: Angular 16 → 17  
    info "=== PHASE 2: Angular 16 → 17 ==="
    if upgrade_angular "17" "Seventeen" "2"; then
        update_dependencies "17"
        # Final test after all dependencies are resolved
        if test_build; then
            create_phase_backup "2"
            log "Phase 2 completed successfully with full backup!"
        else
            error "Build failed after dependency updates in Phase 2"
            restore_phase_backup "1"
            exit 1
        fi
    else
        error "Phase 2 failed. Restoring from Phase 1 backup..."
        restore_phase_backup "1"
        exit 1
    fi
    
    # Phase 3: Angular 17 → 18
    info "=== PHASE 3: Angular 17 → 18 ==="
    if upgrade_angular "18" "Eighteen" "3"; then
        update_dependencies "18"
        # Final test after all dependencies are resolved
        if test_build; then
            create_phase_backup "3"
            log "Phase 3 completed successfully with full backup!"
        else
            error "Build failed after dependency updates in Phase 3"
            restore_phase_backup "2"
            exit 1
        fi
    else
        error "Phase 3 failed. Restoring from Phase 2 backup..."
        restore_phase_backup "2"
        exit 1
    fi
    
    # Final validation
    log "Running final validation..."
    if test_build; then
        log "🎉 Angular upgrade completed successfully!"
        log "Your project has been upgraded from Angular 15 to Angular 18"
        info "Next steps:"
        info "1. Test all application features manually"
        info "2. Run your test suite: npm test"
        info "3. Test all build configurations (prod, uat, etc.)"
        info "4. Consider modernization options in UPGRADE_GUIDE.md for future reference"
        cleanup "success"
    else
        error "Final build validation failed"
        restore_backup
        exit 1
    fi
}

# Run main function
main "$@"