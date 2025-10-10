#!/bin/bash

# FairFlow Logistics - Apple App Store Deployment Script
# This script automates the deployment process to the Apple App Store

set -e  # Exit on any error

echo "🚀 Starting FairFlow Logistics deployment to Apple App Store..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if EAS CLI is installed
print_status "Checking EAS CLI installation..."
if ! command -v eas &> /dev/null; then
    print_warning "EAS CLI not found. Installing..."
    npm install -g @expo/eas-cli
    print_success "EAS CLI installed successfully"
else
    print_success "EAS CLI is already installed"
fi

# Check if user is logged in to Expo
print_status "Checking Expo authentication..."
if ! eas whoami &> /dev/null; then
    print_warning "Not logged in to Expo. Please login..."
    eas login
    print_success "Successfully logged in to Expo"
else
    print_success "Already logged in to Expo"
fi

# Verify app configuration
print_status "Verifying app configuration..."
if [ ! -f "app.json" ]; then
    print_error "app.json not found!"
    exit 1
fi

if [ ! -f "eas.json" ]; then
    print_error "eas.json not found!"
    exit 1
fi

print_success "App configuration verified"

# Build for iOS
print_status "Starting iOS production build..."
print_warning "This process will take 10-15 minutes. Please wait..."

eas build --platform ios --profile production --non-interactive

if [ $? -eq 0 ]; then
    print_success "iOS build completed successfully!"
    print_status "Build artifacts are available in your Expo dashboard"
    print_status "You can download the .ipa file from: https://expo.dev/accounts/joshuarotgers/projects/fairflow-logistics/builds"
else
    print_error "iOS build failed!"
    exit 1
fi

# Ask user if they want to submit to App Store
echo ""
read -p "Do you want to submit to App Store Connect now? (y/n): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Submitting to App Store Connect..."
    print_warning "You will be prompted for your Apple ID credentials"
    
    eas submit --platform ios --non-interactive
    
    if [ $? -eq 0 ]; then
        print_success "Successfully submitted to App Store Connect!"
        print_status "Your app is now in the review queue"
        print_status "You can monitor the review status at: https://appstoreconnect.apple.com"
    else
        print_error "Submission to App Store Connect failed!"
        print_status "You can manually submit the .ipa file using Xcode or App Store Connect"
    fi
else
    print_status "Skipping App Store submission"
    print_status "You can manually submit later using:"
    print_status "  eas submit --platform ios"
fi

echo ""
print_success "Deployment process completed!"
print_status "Next steps:"
print_status "1. Monitor build status in Expo dashboard"
print_status "2. Configure app metadata in App Store Connect"
print_status "3. Upload screenshots and app description"
print_status "4. Submit for App Store review"
print_status ""
print_status "For detailed instructions, see: APPLE_APP_STORE_DEPLOYMENT.md"

echo ""
echo "🎉 FairFlow Logistics is ready for the Apple App Store!"
