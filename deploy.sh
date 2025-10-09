#!/bin/bash

# 🚀 Pony-Xpress Logistics - Direct Distribution Deployment Script
# This script automates the deployment process for both Android and iOS

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="pony-xpress-logistics"
ANDROID_BUILD_ID=""
IOS_BUILD_ID=""
DISTRIBUTION_DIR="./distribution"
WEBSITE_DIR="./website"

# Functions
print_header() {
    echo -e "${BLUE}"
    echo "🚚 =================================================="
    echo "   PONY-XPRESS LOGISTICS DEPLOYMENT SCRIPT"
    echo "   Direct Distribution Automation"
    echo "==================================================${NC}"
    echo
}

print_step() {
    echo -e "${YELLOW}📋 $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

check_dependencies() {
    print_step "Checking dependencies..."
    
    # Check if EAS CLI is installed
    if ! command -v eas &> /dev/null; then
        print_error "EAS CLI not found. Please install with: npm install -g @expo/eas-cli"
        exit 1
    fi
    
    # Check if curl is available
    if ! command -v curl &> /dev/null; then
        print_error "curl not found. Please install curl."
        exit 1
    fi
    
    print_success "All dependencies found"
}

get_latest_builds() {
    print_step "Getting latest build information..."
    
    # Get latest Android build
    ANDROID_BUILD_INFO=$(eas build:list --platform android --limit 1 --json)
    ANDROID_BUILD_ID=$(echo $ANDROID_BUILD_INFO | jq -r '.[0].id')
    ANDROID_STATUS=$(echo $ANDROID_BUILD_INFO | jq -r '.[0].status')
    ANDROID_ARTIFACT_URL=$(echo $ANDROID_BUILD_INFO | jq -r '.[0].artifacts.buildUrl // empty')
    
    # Get latest iOS build
    IOS_BUILD_INFO=$(eas build:list --platform ios --limit 1 --json)
    IOS_BUILD_ID=$(echo $IOS_BUILD_INFO | jq -r '.[0].id')
    IOS_STATUS=$(echo $IOS_BUILD_INFO | jq -r '.[0].status')
    IOS_ARTIFACT_URL=$(echo $IOS_BUILD_INFO | jq -r '.[0].artifacts.buildUrl // empty')
    
    echo "Android Build: $ANDROID_BUILD_ID ($ANDROID_STATUS)"
    echo "iOS Build: $IOS_BUILD_ID ($IOS_STATUS)"
}

wait_for_builds() {
    print_step "Waiting for builds to complete..."
    
    while true; do
        get_latest_builds
        
        if [[ "$ANDROID_STATUS" == "finished" && "$IOS_STATUS" == "finished" ]]; then
            print_success "Both builds completed successfully!"
            break
        elif [[ "$ANDROID_STATUS" == "errored" || "$IOS_STATUS" == "errored" ]]; then
            print_error "One or more builds failed. Check EAS dashboard."
            exit 1
        else
            echo "Waiting... Android: $ANDROID_STATUS, iOS: $IOS_STATUS"
            sleep 30
        fi
    done
}

create_directories() {
    print_step "Creating distribution directories..."
    
    mkdir -p "$DISTRIBUTION_DIR"
    mkdir -p "$WEBSITE_DIR"
    
    print_success "Directories created"
}

download_artifacts() {
    print_step "Downloading build artifacts..."
    
    if [[ -n "$ANDROID_ARTIFACT_URL" && "$ANDROID_ARTIFACT_URL" != "null" ]]; then
        echo "Downloading Android APK..."
        curl -L -o "$DISTRIBUTION_DIR/${PROJECT_NAME}-v7.apk" "$ANDROID_ARTIFACT_URL"
        print_success "Android APK downloaded"
    else
        print_error "Android artifact URL not available"
    fi
    
    if [[ -n "$IOS_ARTIFACT_URL" && "$IOS_ARTIFACT_URL" != "null" ]]; then
        echo "Downloading iOS IPA..."
        curl -L -o "$DISTRIBUTION_DIR/${PROJECT_NAME}-v9.ipa" "$IOS_ARTIFACT_URL"
        print_success "iOS IPA downloaded"
    else
        print_error "iOS artifact URL not available"
    fi
}

generate_qr_codes() {
    print_step "Generating QR codes..."
    
    # Generate QR codes for download links (requires qrencode)
    if command -v qrencode &> /dev/null; then
        # Android QR Code
        echo "https://yourserver.com/distribution/${PROJECT_NAME}-v7.apk" | qrencode -o "$WEBSITE_DIR/android-qr.png"
        
        # iOS QR Code (TestFlight link)
        echo "https://testflight.apple.com/join/YOUR_TESTFLIGHT_CODE" | qrencode -o "$WEBSITE_DIR/ios-qr.png"
        
        print_success "QR codes generated"
    else
        echo "⚠️  qrencode not found. QR codes not generated."
        echo "   Install with: sudo apt-get install qrencode (Linux) or brew install qrencode (macOS)"
    fi
}

setup_distribution_website() {
    print_step "Setting up distribution website..."
    
    # Copy HTML file to website directory
    cp distribution-portal.html "$WEBSITE_DIR/index.html"
    
    # Copy installation guide
    cp INSTALLATION_GUIDE.md "$WEBSITE_DIR/"
    
    # Update HTML with actual download links
    if [[ -f "$DISTRIBUTION_DIR/${PROJECT_NAME}-v7.apk" ]]; then
        sed -i.bak "s|pony-xpress-logistics-v7.apk|distribution/${PROJECT_NAME}-v7.apk|g" "$WEBSITE_DIR/index.html"
    fi
    
    print_success "Distribution website ready"
}

create_deployment_summary() {
    print_step "Creating deployment summary..."
    
    cat > "$DISTRIBUTION_DIR/DEPLOYMENT_SUMMARY.md" << EOF
# 🚀 PONY-XPRESS LOGISTICS - DEPLOYMENT SUMMARY

## 📱 Build Information
- **Deployment Date**: $(date)
- **Android Build ID**: $ANDROID_BUILD_ID
- **iOS Build ID**: $IOS_BUILD_ID

## 📦 Artifacts
- **Android APK**: ${PROJECT_NAME}-v7.apk
- **iOS IPA**: ${PROJECT_NAME}-v9.ipa

## 🔐 Admin Credentials
- **Username**: admin@ponyxpress.com
- **Password**: ReviewAccess2024!

## 🌐 Distribution
- **Website**: ./website/index.html
- **Installation Guide**: ./website/INSTALLATION_GUIDE.md
- **QR Codes**: ./website/android-qr.png, ./website/ios-qr.png

## 📋 Next Steps
1. Upload website directory to your web server
2. Update TestFlight invitation link in HTML
3. Test downloads on both platforms
4. Distribute links to users

## 🆘 Support
- **Email**: joshrotgersyoshi@icloud.com
- **Build Logs**: https://expo.dev/accounts/joshuarotgers/projects/pony-xpress-logistics/builds

EOF

    print_success "Deployment summary created"
}

upload_to_testflight() {
    print_step "Preparing iOS for TestFlight..."
    
    if [[ -f "$DISTRIBUTION_DIR/${PROJECT_NAME}-v9.ipa" ]]; then
        echo "📱 iOS IPA ready for TestFlight upload"
        echo "   1. Go to https://appstoreconnect.apple.com"
        echo "   2. Upload the IPA file: $DISTRIBUTION_DIR/${PROJECT_NAME}-v9.ipa"
        echo "   3. Submit for TestFlight review"
        echo "   4. Generate invitation links"
        echo "   5. Update the HTML file with TestFlight link"
    else
        print_error "iOS IPA not found"
    fi
}

print_completion() {
    echo
    echo -e "${GREEN}"
    echo "🎉 =================================================="
    echo "   DEPLOYMENT COMPLETED SUCCESSFULLY!"
    echo "==================================================${NC}"
    echo
    echo -e "${BLUE}📱 Distribution Ready:${NC}"
    echo "   • Android APK: $DISTRIBUTION_DIR/${PROJECT_NAME}-v7.apk"
    echo "   • iOS IPA: $DISTRIBUTION_DIR/${PROJECT_NAME}-v9.ipa"
    echo "   • Website: $WEBSITE_DIR/index.html"
    echo
    echo -e "${BLUE}🚀 Next Steps:${NC}"
    echo "   1. Upload website to your server"
    echo "   2. Upload iOS IPA to App Store Connect"
    echo "   3. Test installations on both platforms"
    echo "   4. Share download links with users"
    echo
    echo -e "${BLUE}🔗 Quick Links:${NC}"
    echo "   • EAS Dashboard: https://expo.dev/accounts/joshuarotgers/projects/pony-xpress-logistics"
    echo "   • App Store Connect: https://appstoreconnect.apple.com"
    echo
}

# Main execution
main() {
    print_header
    
    check_dependencies
    create_directories
    
    # Check if builds are already complete
    get_latest_builds
    
    if [[ "$ANDROID_STATUS" != "finished" || "$IOS_STATUS" != "finished" ]]; then
        wait_for_builds
    fi
    
    download_artifacts
    generate_qr_codes
    setup_distribution_website
    create_deployment_summary
    upload_to_testflight
    
    print_completion
}

# Run main function
main "$@"
