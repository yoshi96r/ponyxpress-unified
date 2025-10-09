#!/bin/bash

# Pony-Xpress App Store Deployment Script
# This script builds and submits the app to both iOS App Store and Google Play Store

set -e  # Exit on error

echo "🚀 PONY-XPRESS APP STORE DEPLOYMENT"
echo "===================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
CURRENT_VERSION=$(grep -o '"version": "[^"]*"' app.json | cut -d'"' -f4)
IOS_BUILD_NUMBER=$(grep -o '"buildNumber": "[^"]*"' app.json | cut -d'"' -f4)
ANDROID_VERSION_CODE=$(grep -o '"versionCode": [0-9]*' app.json | awk '{print $2}')

echo -e "${BLUE}📋 Current App Configuration:${NC}"
echo "   Version: $CURRENT_VERSION"
echo "   iOS Build Number: $IOS_BUILD_NUMBER"
echo "   Android Version Code: $ANDROID_VERSION_CODE"
echo ""

# Check if user is logged in to EAS
echo -e "${BLUE}🔐 Checking EAS authentication...${NC}"
if ! eas whoami > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Not logged in to EAS. Please login:${NC}"
    eas login
fi

EAS_USER=$(eas whoami)
echo -e "${GREEN}✅ Logged in as: $EAS_USER${NC}"
echo ""

# Ask which platform to deploy
echo -e "${BLUE}📱 Which platform do you want to deploy?${NC}"
echo "   1) iOS only"
echo "   2) Android only"
echo "   3) Both iOS and Android"
echo ""
read -p "Enter your choice (1-3): " PLATFORM_CHOICE

# Ask if this is a new build or submit existing
echo ""
echo -e "${BLUE}🔨 Build or Submit?${NC}"
echo "   1) Build new version and submit"
echo "   2) Submit latest existing build"
echo ""
read -p "Enter your choice (1-2): " BUILD_CHOICE

echo ""
echo "===================================================="
echo ""

# Function to build iOS
build_ios() {
    echo -e "${BLUE}🍎 Building iOS app...${NC}"
    echo "   This will take 10-15 minutes..."
    echo ""
    
    eas build --platform ios --profile production --non-interactive
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ iOS build completed successfully!${NC}"
        return 0
    else
        echo -e "${RED}❌ iOS build failed!${NC}"
        return 1
    fi
}

# Function to submit iOS
submit_ios() {
    echo -e "${BLUE}🍎 Submitting iOS app to App Store...${NC}"
    echo ""
    
    eas submit --platform ios --latest --non-interactive
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ iOS app submitted to App Store Connect!${NC}"
        echo ""
        echo -e "${YELLOW}📝 Next steps for iOS:${NC}"
        echo "   1. Wait for Apple to process the build (5-10 minutes)"
        echo "   2. Go to: https://appstoreconnect.apple.com/apps/6753191189"
        echo "   3. Complete app metadata if needed"
        echo "   4. Submit for review"
        echo "   5. Wait for approval (24-48 hours)"
        return 0
    else
        echo -e "${RED}❌ iOS submission failed!${NC}"
        return 1
    fi
}

# Function to build Android
build_android() {
    echo -e "${BLUE}🤖 Building Android app...${NC}"
    echo "   This will take 10-15 minutes..."
    echo ""
    
    eas build --platform android --profile production --non-interactive
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Android build completed successfully!${NC}"
        return 0
    else
        echo -e "${RED}❌ Android build failed!${NC}"
        return 1
    fi
}

# Function to submit Android
submit_android() {
    echo -e "${BLUE}🤖 Submitting Android app to Google Play...${NC}"
    echo ""
    
    # Check if Google Service Account key is configured
    if [ ! -f "google-service-account.json" ]; then
        echo -e "${YELLOW}⚠️  Google Service Account key not found!${NC}"
        echo ""
        echo "To submit to Google Play automatically, you need:"
        echo "   1. Create a service account in Google Play Console"
        echo "   2. Download the JSON key file"
        echo "   3. Save it as 'google-service-account.json' in this directory"
        echo ""
        echo "For now, you can:"
        echo "   - Download the AAB file manually and upload to Google Play Console"
        echo "   - Or set up the service account and run this script again"
        echo ""
        read -p "Do you want to continue with manual upload? (y/n): " MANUAL_UPLOAD
        
        if [ "$MANUAL_UPLOAD" != "y" ]; then
            return 1
        fi
        
        echo ""
        echo -e "${BLUE}📥 Getting download URL for Android build...${NC}"
        eas build:list --platform android --limit 1
        echo ""
        echo -e "${YELLOW}📝 Manual upload steps:${NC}"
        echo "   1. Download the AAB file from the URL above"
        echo "   2. Go to: https://play.google.com/console"
        echo "   3. Select your app"
        echo "   4. Go to 'Production' → 'Create new release'"
        echo "   5. Upload the AAB file"
        echo "   6. Complete release notes and submit for review"
        return 0
    fi
    
    eas submit --platform android --latest --non-interactive
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Android app submitted to Google Play!${NC}"
        echo ""
        echo -e "${YELLOW}📝 Next steps for Android:${NC}"
        echo "   1. Go to: https://play.google.com/console"
        echo "   2. Review the release"
        echo "   3. Submit for review"
        echo "   4. Wait for approval (usually a few hours)"
        return 0
    else
        echo -e "${RED}❌ Android submission failed!${NC}"
        return 1
    fi
}

# Execute based on user choices
if [ "$BUILD_CHOICE" = "1" ]; then
    # Build new version
    case $PLATFORM_CHOICE in
        1)
            build_ios && submit_ios
            ;;
        2)
            build_android && submit_android
            ;;
        3)
            echo -e "${BLUE}🔨 Building both platforms...${NC}"
            echo ""
            
            # Build iOS
            if build_ios; then
                IOS_BUILD_SUCCESS=true
            else
                IOS_BUILD_SUCCESS=false
            fi
            
            echo ""
            
            # Build Android
            if build_android; then
                ANDROID_BUILD_SUCCESS=true
            else
                ANDROID_BUILD_SUCCESS=false
            fi
            
            echo ""
            echo "===================================================="
            echo -e "${BLUE}📊 Build Summary:${NC}"
            
            if [ "$IOS_BUILD_SUCCESS" = true ]; then
                echo -e "   iOS: ${GREEN}✅ Success${NC}"
            else
                echo -e "   iOS: ${RED}❌ Failed${NC}"
            fi
            
            if [ "$ANDROID_BUILD_SUCCESS" = true ]; then
                echo -e "   Android: ${GREEN}✅ Success${NC}"
            else
                echo -e "   Android: ${RED}❌ Failed${NC}"
            fi
            
            echo ""
            
            # Submit both if builds succeeded
            if [ "$IOS_BUILD_SUCCESS" = true ]; then
                submit_ios
                echo ""
            fi
            
            if [ "$ANDROID_BUILD_SUCCESS" = true ]; then
                submit_android
            fi
            ;;
        *)
            echo -e "${RED}❌ Invalid choice!${NC}"
            exit 1
            ;;
    esac
else
    # Submit existing build
    case $PLATFORM_CHOICE in
        1)
            submit_ios
            ;;
        2)
            submit_android
            ;;
        3)
            submit_ios
            echo ""
            submit_android
            ;;
        *)
            echo -e "${RED}❌ Invalid choice!${NC}"
            exit 1
            ;;
    esac
fi

echo ""
echo "===================================================="
echo -e "${GREEN}🎉 Deployment process complete!${NC}"
echo ""
echo -e "${BLUE}📱 App Store Links:${NC}"
echo "   iOS App Store Connect: https://appstoreconnect.apple.com/apps/6753191189"
echo "   Google Play Console: https://play.google.com/console"
echo ""
echo -e "${YELLOW}⏰ Typical Review Times:${NC}"
echo "   iOS: 24-48 hours"
echo "   Android: 2-8 hours"
echo ""
echo -e "${BLUE}📧 You will receive email notifications when:${NC}"
echo "   - Builds are processed"
echo "   - Apps are approved/rejected"
echo "   - Apps go live"
echo ""
echo "Good luck! 🚀"

