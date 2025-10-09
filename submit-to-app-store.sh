#!/bin/bash

# 🍎 PONY-XPRESS APP STORE SUBMISSION SCRIPT
# This script helps you submit your iOS app to the Apple App Store

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}🍎 PONY-XPRESS APP STORE SUBMISSION${NC}"
echo "=================================================="
echo ""

# Step 1: Check Apple Account Status
echo -e "${YELLOW}📋 STEP 1: Apple Account Status${NC}"
echo ""
echo "Your Apple account (joshua.rotgers@gmail.com) is currently locked."
echo ""
echo -e "${RED}⚠️  ACTION REQUIRED:${NC}"
echo "1. Go to: https://iforgot.apple.com"
echo "2. Enter: joshua.rotgers@gmail.com"
echo "3. Follow the reset process"
echo "4. Enable two-factor authentication"
echo ""
read -p "Press ENTER when your Apple account is unlocked..."
echo ""

# Step 2: Check Apple Developer Program
echo -e "${YELLOW}📋 STEP 2: Apple Developer Program${NC}"
echo ""
echo "Do you have an active Apple Developer Program membership?"
echo "Cost: $99/year"
echo "Enroll at: https://developer.apple.com/programs/"
echo ""
read -p "Do you have an active Apple Developer account? (y/n): " has_developer_account
echo ""

if [ "$has_developer_account" != "y" ]; then
    echo -e "${YELLOW}Please enroll in the Apple Developer Program first:${NC}"
    echo "1. Go to: https://developer.apple.com/programs/"
    echo "2. Click 'Enroll'"
    echo "3. Complete payment ($99/year)"
    echo "4. Wait for approval (usually instant)"
    echo ""
    read -p "Press ENTER when enrollment is complete..."
    echo ""
fi

# Step 3: Download IPA
echo -e "${YELLOW}📋 STEP 3: Download Your IPA File${NC}"
echo ""
echo "Downloading your iOS app build..."
echo ""

IPA_URL="https://expo.dev/artifacts/eas/d9KU5oBtwdfAGJsRxg1gKd.ipa"
IPA_FILE="Pony-Xpress-v2.0.0.ipa"

if [ -f "$IPA_FILE" ]; then
    echo -e "${GREEN}✅ IPA file already exists: $IPA_FILE${NC}"
else
    echo "Downloading from: $IPA_URL"
    curl -L -o "$IPA_FILE" "$IPA_URL"
    
    if [ -f "$IPA_FILE" ]; then
        echo -e "${GREEN}✅ IPA downloaded successfully!${NC}"
        ls -lh "$IPA_FILE"
    else
        echo -e "${RED}❌ Failed to download IPA${NC}"
        exit 1
    fi
fi
echo ""

# Step 4: Choose Upload Method
echo -e "${YELLOW}📋 STEP 4: Choose Upload Method${NC}"
echo ""
echo "How would you like to upload your app?"
echo ""
echo "1. EAS Submit (Automated - Recommended)"
echo "2. Transporter App (Manual - Mac only)"
echo "3. I'll do it manually later"
echo ""
read -p "Enter your choice (1-3): " upload_choice
echo ""

case $upload_choice in
    1)
        echo -e "${BLUE}🚀 Using EAS Submit...${NC}"
        echo ""
        echo "This will prompt you for your Apple ID credentials."
        echo "Make sure your account is unlocked and two-factor auth is ready."
        echo ""
        read -p "Press ENTER to continue..."
        
        # Run EAS submit
        eas submit --platform ios --latest
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅ Upload successful!${NC}"
        else
            echo -e "${RED}❌ Upload failed. Try Transporter app instead.${NC}"
        fi
        ;;
    2)
        echo -e "${BLUE}📦 Using Transporter App...${NC}"
        echo ""
        echo "Steps to upload with Transporter:"
        echo "1. Download Transporter from Mac App Store (free)"
        echo "2. Open Transporter app"
        echo "3. Sign in with: joshua.rotgers@gmail.com"
        echo "4. Drag and drop: $IPA_FILE"
        echo "5. Click 'Deliver'"
        echo ""
        echo "Your IPA file is ready at: $(pwd)/$IPA_FILE"
        echo ""
        read -p "Press ENTER when upload is complete..."
        ;;
    3)
        echo -e "${BLUE}📝 Manual Upload${NC}"
        echo ""
        echo "Your IPA file is ready at: $(pwd)/$IPA_FILE"
        echo ""
        echo "Upload it later using:"
        echo "- Transporter app (Mac App Store)"
        echo "- Xcode Organizer"
        echo "- EAS Submit: eas submit --platform ios --latest"
        ;;
esac
echo ""

# Step 5: App Store Connect Setup
echo -e "${YELLOW}📋 STEP 5: App Store Connect Setup${NC}"
echo ""
echo "Next steps in App Store Connect:"
echo ""
echo "1. Go to: https://appstoreconnect.apple.com"
echo "2. Click 'My Apps' → '+' → 'New App'"
echo "3. Fill out app information:"
echo "   - Name: Pony-Xpress: Package Tracking"
echo "   - Bundle ID: com.joshuarotgers.ponyxpresslogistics"
echo "   - SKU: ponyxpress-2024"
echo ""
echo "4. Complete metadata (see APPLE_APP_STORE_SUBMISSION_GUIDE.md)"
echo "5. Upload screenshots"
echo "6. Add demo account:"
echo "   - Username: admin"
echo "   - Password: ReviewAccess2024!"
echo ""
echo "7. Submit for review"
echo ""

# Step 6: Resources
echo -e "${YELLOW}📋 STEP 6: Helpful Resources${NC}"
echo ""
echo "Documentation:"
echo "- Complete Guide: APPLE_APP_STORE_SUBMISSION_GUIDE.md"
echo "- App Store Listing: APP_STORE_LISTING_CONTENT.md"
echo ""
echo "Support:"
echo "- Apple Developer: https://developer.apple.com/support/"
echo "- EAS Documentation: https://docs.expo.dev/submit/ios/"
echo ""
echo "Your App Details:"
echo "- iOS IPA: https://expo.dev/artifacts/eas/d9KU5oBtwdfAGJsRxg1gKd.ipa"
echo "- Demo Login: admin / ReviewAccess2024!"
echo "- Contact: joshua.rotgers@gmail.com / 651-367-9589"
echo ""

# Final Summary
echo "=================================================="
echo -e "${GREEN}🎉 SUBMISSION PREPARATION COMPLETE!${NC}"
echo ""
echo "Next Steps:"
echo "1. ✅ Unlock Apple account (if not done)"
echo "2. ✅ Enroll in Developer Program (if not done)"
echo "3. ✅ Upload IPA file"
echo "4. ✅ Complete App Store Connect listing"
echo "5. ✅ Submit for review"
echo ""
echo "Expected Timeline:"
echo "- Account setup: 5 minutes - 48 hours"
echo "- App listing: 30 minutes"
echo "- Review: 24-48 hours"
echo "- Total: 1-3 days to App Store!"
echo ""
echo -e "${BLUE}Your app is ready to revolutionize logistics! 🚀${NC}"
echo "=================================================="

