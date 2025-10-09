#!/bin/bash

# 🚀 PONY-XPRESS v2.0.0 - QUICK START DEPLOYMENT SCRIPT
# Run this script to set up and deploy the complete platform

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 PONY-XPRESS v2.0.0 DEPLOYMENT SCRIPT${NC}"
echo "=================================================="
echo ""

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root"
   exit 1
fi

print_info "Starting Pony-Xpress deployment setup..."
echo ""

# Step 1: Check Node.js version
print_info "Step 1: Checking Node.js version..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    print_status "Node.js version: $NODE_VERSION"
    
    # Check if Node.js 18.x
    if [[ $NODE_VERSION == v18* ]]; then
        print_status "Node.js 18.x detected - Perfect!"
    else
        print_warning "Node.js 18.x recommended. Current: $NODE_VERSION"
        echo "Install Node.js 18 LTS: https://nodejs.org/"
    fi
else
    print_error "Node.js not found. Please install Node.js 18 LTS"
    exit 1
fi
echo ""

# Step 2: Check npm
print_info "Step 2: Checking npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    print_status "npm version: $NPM_VERSION"
else
    print_error "npm not found"
    exit 1
fi
echo ""

# Step 3: Install dependencies
print_info "Step 3: Installing project dependencies..."
if [ -f "package.json" ]; then
    print_info "Installing main project dependencies..."
    npm install --legacy-peer-deps
    print_status "Main dependencies installed"
    
    # Install backend dependencies
    if [ -d "backend" ]; then
        print_info "Installing backend dependencies..."
        cd backend
        npm install
        cd ..
        print_status "Backend dependencies installed"
    fi
else
    print_error "package.json not found. Are you in the project directory?"
    exit 1
fi
echo ""

# Step 4: Install global tools
print_info "Step 4: Installing global tools..."
print_info "Installing EAS CLI..."
npm install -g @expo/eas-cli

print_info "Installing Expo CLI..."
npm install -g expo-cli

print_status "Global tools installed"
echo ""

# Step 5: Run expo doctor
print_info "Step 5: Running project health check..."
if command -v expo &> /dev/null; then
    print_info "Running expo-doctor..."
    if npx expo-doctor; then
        print_status "All health checks passed!"
    else
        print_warning "Some health checks failed. Please review and fix issues."
    fi
else
    print_warning "Expo CLI not available for health check"
fi
echo ""

# Step 6: Check for required files
print_info "Step 6: Checking project structure..."
required_files=("app.json" "eas.json" "package.json")
for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        print_status "$file found"
    else
        print_error "$file missing"
    fi
done

required_dirs=("app" "components" "backend" "assets")
for dir in "${required_dirs[@]}"; do
    if [ -d "$dir" ]; then
        print_status "$dir/ directory found"
    else
        print_warning "$dir/ directory missing"
    fi
done
echo ""

# Step 7: Environment setup
print_info "Step 7: Environment configuration..."
if [ -f "backend/.env.example" ]; then
    if [ ! -f "backend/.env" ]; then
        print_info "Creating backend .env file from example..."
        cp backend/.env.example backend/.env
        print_warning "Please edit backend/.env with your production values"
    else
        print_status "Backend .env file already exists"
    fi
else
    print_warning "backend/.env.example not found"
fi
echo ""

# Step 8: Database setup
print_info "Step 8: Database setup..."
if command -v psql &> /dev/null; then
    print_status "PostgreSQL client found"
    print_info "To set up database, run:"
    echo "  cd backend"
    echo "  npm run db:setup"
    echo "  npm run db:migrate"
    echo "  npm run db:seed"
else
    print_warning "PostgreSQL not found. Install PostgreSQL 14+ for backend"
fi
echo ""

# Step 9: Build commands
print_info "Step 9: Available build commands..."
echo ""
echo -e "${YELLOW}📱 MOBILE APP BUILDS:${NC}"
echo "  eas login                                    # Login to EAS"
echo "  eas build --platform ios --profile production    # iOS App Store"
echo "  eas build --platform android --profile apk       # Android APK"
echo "  eas build --platform android --profile production # Android Play Store"
echo ""
echo -e "${YELLOW}🌐 PWA BUILD:${NC}"
echo "  npm run build:pwa                           # Build Progressive Web App"
echo ""
echo -e "${YELLOW}🔧 BACKEND:${NC}"
echo "  cd backend && npm run dev                   # Start development server"
echo "  cd backend && npm run start                 # Start production server"
echo ""

# Step 10: Deployment URLs
print_info "Step 10: Current build artifacts..."
echo ""
echo -e "${GREEN}📱 READY FOR DOWNLOAD:${NC}"
echo ""
echo -e "${BLUE}🍎 iOS IPA:${NC}"
echo "https://expo.dev/artifacts/eas/d9KU5oBtwdfAGJsRxg1gKd.ipa"
echo ""
echo -e "${BLUE}🤖 Android APK:${NC}"
echo "https://expo.dev/artifacts/eas/vFTPmCXJxyNc3R89DoU7be.apk"
echo ""
echo -e "${BLUE}🌐 PWA Files:${NC}"
echo "builds/pwa-v2.0.0/"
echo ""

# Step 11: Next steps
print_info "Step 11: Next steps for your team..."
echo ""
echo -e "${YELLOW}🎯 IMMEDIATE ACTIONS:${NC}"
echo "1. Edit backend/.env with production values"
echo "2. Set up PostgreSQL database"
echo "3. Run 'eas login' and configure builds"
echo "4. Test existing builds or create new ones"
echo "5. Deploy PWA to web server"
echo ""
echo -e "${YELLOW}📋 DEPLOYMENT CHECKLIST:${NC}"
echo "□ Backend environment configured"
echo "□ Database set up and running"
echo "□ EAS account configured"
echo "□ iOS build tested"
echo "□ Android build tested"
echo "□ PWA deployed to web server"
echo ""

# Step 12: Test credentials
print_info "Step 12: Test credentials..."
echo ""
echo -e "${GREEN}🔐 TEST CREDENTIALS:${NC}"
echo "Username: admin"
echo "Password: ReviewAccess2024!"
echo ""

# Step 13: Support information
print_info "Step 13: Support and documentation..."
echo ""
echo -e "${BLUE}📚 DOCUMENTATION:${NC}"
echo "- EMPLOYEE_DEPLOYMENT_PACKAGE.md  # Complete deployment guide"
echo "- builds/FINAL_BUILD_EXECUTION_SUMMARY.md  # Build status"
echo "- builds/BUILD_EXECUTION_COMPLETE.md  # Deployment instructions"
echo ""
echo -e "${BLUE}🔗 USEFUL LINKS:${NC}"
echo "- EAS Dashboard: https://expo.dev/accounts/joshuarotgers/projects/pony-xpress-logistics"
echo "- Expo Documentation: https://docs.expo.dev"
echo "- React Native Documentation: https://reactnative.dev"
echo ""

# Final status
echo ""
echo "=================================================="
print_status "PONY-XPRESS v2.0.0 SETUP COMPLETE!"
echo ""
print_info "Your development environment is ready!"
print_info "Review the documentation and start deploying!"
echo ""
echo -e "${GREEN}🚀 Ready to revolutionize logistics management!${NC}"
echo "=================================================="
