#!/bin/bash

# Vinegar - Product Comparison App
# Startup script for development
# Name curtesy of Luke Lafreniere from LTT
# Created by Jacob Mathews  

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored output
print_header() {
  echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
  echo -e "${BLUE}║${NC}  ${GREEN}Vinegar - Product Comparison App${NC}  ${BLUE}║${NC}"
  echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
  echo ""
}

print_success() {
  echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
  echo -e "${RED}✗ $1${NC}"
}

print_warning() {
  echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
  echo -e "${BLUE}ℹ $1${NC}"
}

# Check prerequisites
check_prerequisites() {
  echo -e "${BLUE}Checking prerequisites...${NC}"
  
  if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    echo "  Install from: https://nodejs.org/ (v18+ required)"
    exit 1
  fi
  print_success "Node.js found: $(node --version)"
  
  if ! command -v pnpm &> /dev/null; then
    print_error "pnpm is not installed"
    echo "  Install with: npm install -g pnpm"
    exit 1
  fi
  print_success "pnpm found: $(pnpm --version)"
  
  echo ""
}

# Setup environment files
setup_env() {
  echo -e "${BLUE}Setting up environment files...${NC}"
  
  if [ ! -f "apps/api/.env.local" ]; then
    cp apps/api/.env.example apps/api/.env.local
    print_success "Created apps/api/.env.local"
  else
    print_warning "apps/api/.env.local already exists (skipping)"
  fi
  
  if [ ! -f "apps/web/.env.local" ]; then
    cp apps/web/.env.example apps/web/.env.local
    print_success "Created apps/web/.env.local"
  else
    print_warning "apps/web/.env.local already exists (skipping)"
  fi
  
  # Source API environment variables
  if [ -f "apps/api/.env.local" ]; then
    set -a
    source apps/api/.env.local
    set +a
    print_success "Loaded API environment variables"
  fi
  
  echo ""
}

# Install dependencies
install_deps() {
  echo -e "${BLUE}Installing dependencies...${NC}"
  
  if [ ! -d "node_modules" ]; then
    if ! pnpm install 2>&1; then
      return 1
    fi
    print_success "Dependencies installed"
  else
    print_warning "Dependencies already installed (skipping)"
  fi
  
  echo ""
  return 0
}

# Initialize database
init_database() {
  echo -e "${BLUE}Initializing database...${NC}"
  
  cd apps/api
  
  if [ ! -f "prisma/dev.db" ]; then
    print_info "Creating database schema..."
    if ! pnpm prisma:push --skip-generate 2>&1; then
      cd - > /dev/null
      print_error "Failed to create database schema"
      print_error "Make sure DATABASE_URL is set in apps/api/.env.local"
      return 1
    fi
    print_success "Database schema created"
    
    print_info "Seeding database with retailers..."
    if ! pnpm prisma:seed 2>&1; then
      cd - > /dev/null
      print_error "Failed to seed database"
      return 1
    fi
    print_success "Database seeded"
  else
    print_warning "Database already exists (skipping)"
  fi
  
  cd - > /dev/null
  echo ""
  return 0
}

# Build shared package first (needed by other packages)
build_shared() {
  echo -e "${BLUE}Building shared package...${NC}"
  
  cd packages/shared
  rm -rf dist
  if ! pnpm build 2>&1; then
    cd - > /dev/null
    return 1
  fi
  print_success "Shared package built"
  cd - > /dev/null
  
  echo ""
  return 0
}


# Build extension
build_extension() {
  echo -e "${BLUE}Building Chrome extension...${NC}"
  
  cd apps/extension
  if ! pnpm build 2>&1; then
    cd - > /dev/null
    return 1
  fi
  print_success "Extension built"
  cd - > /dev/null
  
  echo ""
  return 0
}

# Main startup
main() {
  print_header
  
  # Get script directory
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  cd "$SCRIPT_DIR"
  
  # Run setup steps
  check_prerequisites || {
    print_error "Prerequisites check failed"
    echo ""
    echo "Fix the above issues and try again:"
    echo "  ./start.sh"
    exit 1
  }
  
  setup_env || {
    print_error "Environment setup failed"
    exit 1
  }
  
  install_deps || {
    print_error "Dependency installation failed"
    echo ""
    echo "Try running:"
    echo "  cd $SCRIPT_DIR"
    echo "  pnpm install"
    exit 1
  }
  
  init_database || {
    print_error "Database initialization failed"
    echo ""
    echo "Try these steps manually:"
    echo "  cd $SCRIPT_DIR/apps/api"
    echo "  cat .env.local  # Verify DATABASE_URL is set"
    echo "  pnpm prisma:push"
    echo "  pnpm prisma:seed"
    exit 1
  }
  
  build_shared || {
    print_error "Shared package build failed"
    echo ""
    echo "Try running:"
    echo "  cd $SCRIPT_DIR/packages/shared"
    echo "  pnpm build"
    exit 1
  }
  
  # Verify shared package was built successfully
  if [ ! -f "packages/shared/dist/index.js" ]; then
    print_error "Shared package dist/index.js not found after build"
    echo ""
    echo "This may be a timing issue. Try running manually:"
    echo "  cd $SCRIPT_DIR/packages/shared && pnpm build"
    exit 1
  fi
  
  # Small delay to ensure file system sync
  sleep 1
  
  build_extension || {
    print_error "Extension build failed"
    echo ""
    echo "Try running:"
    echo "  cd $SCRIPT_DIR/apps/extension"
    echo "  pnpm build"
    exit 1
  }
  
  # Display startup info
  echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║${NC}  ${BLUE}Starting all services...${NC}        ${GREEN}║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
  echo ""
  
  # Show usage before starting
  show_usage
  
  # Start all services
  pnpm dev || {
    print_error "Failed to start services"
    echo ""
    echo "Troubleshooting:"
    echo "  - Check that ports 3000 and 3001 are not in use"
    echo "  - Review the error messages above"
    echo "  - Try running services individually:"
    echo "    cd $SCRIPT_DIR/apps/api && pnpm dev"
    echo "    cd $SCRIPT_DIR/apps/web && pnpm dev"
    exit 1
  }
}

# Show usage
show_usage() {
  cat << 'EOF'

═══════════════════════════════════════════════════════════════════

                    VINEGAR IS NOW RUNNING! 🍻

═══════════════════════════════════════════════════════════════════

WEB APPLICATION
  📱 Open: http://localhost:3000
  • Paste a product URL
  • Click "Analyze" to find offers from other retailers
  • Use filters to sort and exclude stores

API SERVER
  🔧 Running on: http://localhost:3001
  • POST /api/resolve
  • Health check: http://localhost:3001/health

CHROME EXTENSION
  🔌 Load unpacked from: ./apps/extension
  • Go to chrome://extensions/
  • Enable "Developer mode"
  • Click "Load unpacked"
  • Select the extension folder
  • Click the Vinegar icon on any product page

═══════════════════════════════════════════════════════════════════

USAGE TIPS
  
  Test the Web App:
    1. Visit http://localhost:3000
    2. Paste this test URL: https://example.com/product
    3. Click "Analyze"

  Test the Extension:
    1. Load the extension (see instructions above)
    2. Visit any product page
    3. Click Vinegar icon → "Analyze this page"

═══════════════════════════════════════════════════════════════════

USEFUL COMMANDS (in separate terminals)

  Build all packages:           pnpm build
  Type-check:                   pnpm type-check
  Check database (Prisma UI):   cd apps/api && pnpm prisma studio
  View API logs:                cd apps/api && pnpm dev
  View Web logs:                cd apps/web && pnpm dev

═══════════════════════════════════════════════════════════════════

DOCUMENTATION
  
  📖 Full README: cat README.md
  📝 Adding adapters: See apps/api/src/adapters.ts (marked with TODO)
  🔐 Security notes: See README.md "Security & Privacy" section

═══════════════════════════════════════════════════════════════════

Press Ctrl+C to stop all services.

═══════════════════════════════════════════════════════════════════

EOF
}

# Start the script
main
