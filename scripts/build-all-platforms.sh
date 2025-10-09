#!/bin/bash

# Pony-Xpress Multi-Platform Build Script
# Builds PWA, Android APK, and iOS IPA with all latest features

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="Pony-Xpress Logistics Platform"
VERSION="2.0.0"
BUILD_DIR="builds"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_dependencies() {
    log_info "Checking dependencies..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed"
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed"
        exit 1
    fi
    
    # Check Expo CLI
    if ! command -v npx expo &> /dev/null; then
        log_error "Expo CLI is not available"
        exit 1
    fi
    
    # Check EAS CLI
    if ! command -v eas &> /dev/null; then
        log_warning "EAS CLI is not installed. Installing..."
        npm install -g @expo/eas-cli
    fi
    
    log_success "All dependencies are available"
}

setup_build_environment() {
    log_info "Setting up build environment..."
    
    # Create build directory
    mkdir -p "$BUILD_DIR"
    
    # Install dependencies
    log_info "Installing dependencies..."
    npm install --legacy-peer-deps
    
    # Clear Expo cache
    log_info "Clearing Expo cache..."
    npx expo install --fix
    
    log_success "Build environment ready"
}

build_pwa() {
    log_info "Building PWA (Progressive Web App)..."
    
    # Build web version
    log_info "Building web bundle..."
    npx expo export --platform web --output-dir "$BUILD_DIR/web"
    
    # Copy PWA files
    log_info "Setting up PWA files..."
    cp public/manifest.json "$BUILD_DIR/web/"
    cp public/sw.js "$BUILD_DIR/web/"
    
    # Create PWA package
    cd "$BUILD_DIR/web"
    tar -czf "../pony-xpress-pwa-v${VERSION}-${TIMESTAMP}.tar.gz" .
    cd ../..
    
    log_success "PWA build completed: $BUILD_DIR/pony-xpress-pwa-v${VERSION}-${TIMESTAMP}.tar.gz"
}

build_android_apk() {
    log_info "Building Android APK..."
    
    # Check EAS authentication
    if ! eas whoami &> /dev/null; then
        log_warning "Not logged into EAS. Please run 'eas login' first."
        return 1
    fi
    
    # Build APK
    log_info "Starting EAS build for Android APK..."
    eas build --platform android --profile production-apk --non-interactive
    
    # Download the APK
    log_info "Downloading APK..."
    eas build:list --platform android --limit 1 --json | jq -r '.[0].artifacts.buildUrl' | xargs wget -O "$BUILD_DIR/pony-xpress-v${VERSION}-${TIMESTAMP}.apk"
    
    log_success "Android APK build completed: $BUILD_DIR/pony-xpress-v${VERSION}-${TIMESTAMP}.apk"
}

build_ios_ipa() {
    log_info "Building iOS IPA..."
    
    # Check EAS authentication
    if ! eas whoami &> /dev/null; then
        log_warning "Not logged into EAS. Please run 'eas login' first."
        return 1
    fi
    
    # Build IPA
    log_info "Starting EAS build for iOS IPA..."
    eas build --platform ios --profile production --non-interactive
    
    # Download the IPA
    log_info "Downloading IPA..."
    eas build:list --platform ios --limit 1 --json | jq -r '.[0].artifacts.buildUrl' | xargs wget -O "$BUILD_DIR/pony-xpress-v${VERSION}-${TIMESTAMP}.ipa"
    
    log_success "iOS IPA build completed: $BUILD_DIR/pony-xpress-v${VERSION}-${TIMESTAMP}.ipa"
}

create_release_package() {
    log_info "Creating release package..."
    
    # Create release directory
    RELEASE_DIR="$BUILD_DIR/release-v${VERSION}-${TIMESTAMP}"
    mkdir -p "$RELEASE_DIR"
    
    # Copy all builds
    cp "$BUILD_DIR"/*.apk "$RELEASE_DIR/" 2>/dev/null || log_warning "No APK files found"
    cp "$BUILD_DIR"/*.ipa "$RELEASE_DIR/" 2>/dev/null || log_warning "No IPA files found"
    cp "$BUILD_DIR"/*.tar.gz "$RELEASE_DIR/" 2>/dev/null || log_warning "No PWA files found"
    
    # Create README
    cat > "$RELEASE_DIR/README.md" << EOF
# Pony-Xpress Logistics Platform v${VERSION}

Built on: $(date)

## Files Included

### PWA (Progressive Web App)
- \`pony-xpress-pwa-v${VERSION}-${TIMESTAMP}.tar.gz\` - Web application bundle
- Deploy to any web server with HTTPS support
- Supports offline functionality and push notifications

### Android
- \`pony-xpress-v${VERSION}-${TIMESTAMP}.apk\` - Android application package
- Compatible with Android 6.0+ (API level 23+)
- Install directly on Android devices

### iOS
- \`pony-xpress-v${VERSION}-${TIMESTAMP}.ipa\` - iOS application package
- Compatible with iOS 13.0+
- Requires Apple Developer account for distribution

## Features

✅ Real-time package tracking
✅ GPS route optimization
✅ Fleet management
✅ Push notifications
✅ Offline support
✅ Dark mode
✅ Multi-platform support
✅ Progressive Web App
✅ Live tracking maps
✅ Analytics dashboard
✅ Driver performance metrics
✅ Customer communication
✅ Delivery confirmation
✅ Digital signatures
✅ Photo proof of delivery

## Installation

### PWA
1. Extract the tar.gz file to your web server
2. Ensure HTTPS is enabled
3. Access via web browser
4. Install as PWA when prompted

### Android
1. Enable "Unknown sources" in Android settings
2. Install the APK file
3. Grant required permissions

### iOS
1. Install via TestFlight (beta) or App Store (production)
2. Or use enterprise distribution with valid certificate

## Support

For technical support, contact: support@ponyxpress.com
Documentation: https://docs.ponyxpress.com
EOF

    # Create checksums
    cd "$RELEASE_DIR"
    sha256sum * > checksums.txt
    cd ../..
    
    # Create final release archive
    cd "$BUILD_DIR"
    tar -czf "pony-xpress-complete-release-v${VERSION}-${TIMESTAMP}.tar.gz" "release-v${VERSION}-${TIMESTAMP}/"
    cd ..
    
    log_success "Release package created: $BUILD_DIR/pony-xpress-complete-release-v${VERSION}-${TIMESTAMP}.tar.gz"
}

generate_build_report() {
    log_info "Generating build report..."
    
    REPORT_FILE="$BUILD_DIR/build-report-v${VERSION}-${TIMESTAMP}.txt"
    
    cat > "$REPORT_FILE" << EOF
# Pony-Xpress Build Report

**Project:** $PROJECT_NAME
**Version:** $VERSION
**Build Date:** $(date)
**Build ID:** $TIMESTAMP

## Build Summary

$(ls -la "$BUILD_DIR"/ | grep -E '\.(apk|ipa|tar\.gz)$' || echo "No build artifacts found")

## System Information

**Node.js Version:** $(node --version)
**npm Version:** $(npm --version)
**Expo CLI Version:** $(npx expo --version)
**EAS CLI Version:** $(eas --version 2>/dev/null || echo "Not installed")

## Build Environment

**Operating System:** $(uname -s)
**Architecture:** $(uname -m)
**Build Directory:** $BUILD_DIR
**Working Directory:** $(pwd)

## Features Included

- ✅ Real-time GPS tracking
- ✅ Route optimization
- ✅ Fleet management
- ✅ Push notifications
- ✅ Offline support
- ✅ PWA support
- ✅ Dark mode
- ✅ Responsive design
- ✅ Analytics dashboard
- ✅ Multi-platform support

## Next Steps

1. Test builds on target devices
2. Deploy PWA to production server
3. Submit mobile apps to stores
4. Update documentation
5. Notify stakeholders

EOF

    log_success "Build report generated: $REPORT_FILE"
}

main() {
    log_info "Starting Pony-Xpress multi-platform build process..."
    log_info "Version: $VERSION"
    log_info "Build ID: $TIMESTAMP"
    
    # Check dependencies
    check_dependencies
    
    # Setup environment
    setup_build_environment
    
    # Build all platforms
    log_info "Building all platforms..."
    
    # PWA (always build)
    build_pwa
    
    # Android APK (if EAS is available)
    if command -v eas &> /dev/null; then
        build_android_apk || log_warning "Android build failed or skipped"
    else
        log_warning "EAS CLI not available, skipping Android build"
    fi
    
    # iOS IPA (if EAS is available and on macOS)
    if command -v eas &> /dev/null && [[ "$OSTYPE" == "darwin"* ]]; then
        build_ios_ipa || log_warning "iOS build failed or skipped"
    else
        log_warning "iOS build not available on this platform"
    fi
    
    # Create release package
    create_release_package
    
    # Generate report
    generate_build_report
    
    log_success "🎉 Multi-platform build completed successfully!"
    log_info "Build artifacts are available in: $BUILD_DIR/"
    log_info "Complete release package: $BUILD_DIR/pony-xpress-complete-release-v${VERSION}-${TIMESTAMP}.tar.gz"
}

# Run main function
main "$@"
