#!/bin/bash

# Vinegar - Product Comparison App
# Testing script for running unit tests
# Created by Jacob Mathews

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Print colored output
print_header() {
  echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
  echo -e "${BLUE}║${NC}  ${GREEN}Vinegar - Test Suite${NC}              ${BLUE}║${NC}"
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

print_section() {
  echo ""
  echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${CYAN}$1${NC}"
  echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo ""
}

# Show usage
show_usage() {
  cat << 'EOF'

USAGE
  ./test.sh [command] [options]

COMMANDS
  all              Run all tests (default)
  shared           Run shared package tests
  api              Run API package tests
  web              Run web app tests
  watch            Run all tests in watch mode
  watch:shared     Run shared tests in watch mode
  watch:api        Run API tests in watch mode
  watch:web        Run web tests in watch mode
  coverage         Run all tests with coverage report
  coverage:shared  Run shared tests with coverage
  coverage:api     Run API tests with coverage
  coverage:web     Run web tests with coverage
  ui               Run tests with Vitest UI (http://localhost:51204)
  debug            Run tests with debug output
  help             Show this help message

OPTIONS
  --verbose        Show verbose output
  --update         Update snapshots
  --reporter       Change reporter format (default: verbose)

EXAMPLES
  ./test.sh all                    # Run all tests once
  ./test.sh watch                  # Run all tests in watch mode
  ./test.sh coverage               # Generate coverage report
  ./test.sh api --verbose          # Run API tests with verbose output
  ./test.sh ui                     # Launch Vitest UI

EOF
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

# Check if dependencies are installed
check_dependencies() {
  if [ ! -d "node_modules" ] || [ ! -f "pnpm-lock.yaml" ]; then
    print_warning "Dependencies not installed. Running pnpm install..."
    pnpm install || {
      print_error "Failed to install dependencies"
      exit 1
    }
    echo ""
  else
    # Verify vitest is installed
    if ! pnpm list vitest > /dev/null 2>&1; then
      print_warning "Vitest not found. Installing dependencies..."
      pnpm install || {
        print_error "Failed to install dependencies"
        exit 1
      }
      echo ""
    fi
  fi
}

# Run all tests
run_all_tests() {
  print_section "Running All Tests"
  pnpm test "${@}"
  print_success "All tests completed"
}

# Run shared package tests
run_shared_tests() {
  print_section "Running Shared Package Tests"
  cd packages/shared
  pnpm test "${@}"
  cd - > /dev/null
  print_success "Shared tests completed"
}

# Run API package tests
run_api_tests() {
  print_section "Running API Package Tests"
  cd apps/api
  pnpm test "${@}"
  cd - > /dev/null
  print_success "API tests completed"
}

# Run web package tests
run_web_tests() {
  print_section "Running Web Package Tests"
  cd apps/web
  pnpm test "${@}"
  cd - > /dev/null
  print_success "Web tests completed"
}

# Run all tests in watch mode
run_watch_all() {
  print_section "Running All Tests in Watch Mode"
  print_info "Press 'q' to exit watch mode"
  echo ""
  pnpm test:watch "${@}"
}

# Run shared tests in watch mode
run_watch_shared() {
  print_section "Running Shared Package Tests in Watch Mode"
  print_info "Press 'q' to exit watch mode"
  echo ""
  cd packages/shared
  pnpm test:watch "${@}"
  cd - > /dev/null
}

# Run API tests in watch mode
run_watch_api() {
  print_section "Running API Package Tests in Watch Mode"
  print_info "Press 'q' to exit watch mode"
  echo ""
  cd apps/api
  pnpm test:watch "${@}"
  cd - > /dev/null
}

# Run web tests in watch mode
run_watch_web() {
  print_section "Running Web Package Tests in Watch Mode"
  print_info "Press 'q' to exit watch mode"
  echo ""
  cd apps/web
  pnpm test:watch "${@}"
  cd - > /dev/null
}

# Run all tests with coverage
run_coverage() {
  print_section "Running Tests with Coverage"
  pnpm test -- --coverage "${@}"
  
  echo ""
  print_success "Coverage report generated"
  print_info "Coverage reports are in:"
  echo "  - packages/shared/coverage/index.html"
  echo "  - apps/api/coverage/index.html"
  echo "  - apps/web/coverage/index.html"
}

# Run shared tests with coverage
run_coverage_shared() {
  print_section "Running Shared Package Tests with Coverage"
  cd packages/shared
  pnpm test -- --coverage "${@}"
  cd - > /dev/null
  print_success "Coverage report generated in packages/shared/coverage"
}

# Run API tests with coverage
run_coverage_api() {
  print_section "Running API Package Tests with Coverage"
  cd apps/api
  pnpm test -- --coverage "${@}"
  cd - > /dev/null
  print_success "Coverage report generated in apps/api/coverage"
}

# Run web tests with coverage
run_coverage_web() {
  print_section "Running Web Package Tests with Coverage"
  cd apps/web
  pnpm test -- --coverage "${@}"
  cd - > /dev/null
  print_success "Coverage report generated in apps/web/coverage"
}

# Run tests with Vitest UI
run_ui() {
  print_section "Launching Vitest UI"
  print_info "Opening Vitest UI in browser..."
  print_info "URL: http://localhost:51204"
  echo ""
  pnpm test -- --ui "${@}"
}

# Run tests with debug output
run_debug() {
  print_section "Running Tests with Debug Output"
  pnpm test -- --reporter=verbose --inspect-brk "${@}"
}

# Main function
main() {
  print_header
  
  # Get script directory
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  cd "$SCRIPT_DIR"
  
  # Check prerequisites
  check_prerequisites
  check_dependencies
  
  # Parse command
  COMMAND="${1:-all}"
  shift || true
  
  # Handle different commands
  case "$COMMAND" in
    all)
      run_all_tests "$@"
      ;;
    shared)
      run_shared_tests "$@"
      ;;
    api)
      run_api_tests "$@"
      ;;
    web)
      run_web_tests "$@"
      ;;
    watch)
      run_watch_all "$@"
      ;;
    watch:shared)
      run_watch_shared "$@"
      ;;
    watch:api)
      run_watch_api "$@"
      ;;
    watch:web)
      run_watch_web "$@"
      ;;
    coverage)
      run_coverage "$@"
      ;;
    coverage:shared)
      run_coverage_shared "$@"
      ;;
    coverage:api)
      run_coverage_api "$@"
      ;;
    coverage:web)
      run_coverage_web "$@"
      ;;
    ui)
      run_ui "$@"
      ;;
    debug)
      run_debug "$@"
      ;;
    help|--help|-h)
      show_usage
      ;;
    *)
      print_error "Unknown command: $COMMAND"
      echo ""
      show_usage
      exit 1
      ;;
  esac
  
  # Display completion message
  echo ""
  echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║${NC}  ${BLUE}Testing Complete!${NC}                 ${GREEN}║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
  echo ""
}

# Show usage if no arguments and only showing help text
if [[ "$1" == "help" ]] || [[ "$1" == "--help" ]] || [[ "$1" == "-h" ]]; then
  show_usage
  exit 0
fi

# Start the test script
main "$@"
