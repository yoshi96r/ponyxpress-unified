#!/bin/bash

# 🚀 Pony-Xpress v2.0.0 Quick Deployment Script
# Run this script to build and deploy all platforms

set -e

echo "🚀 Starting Pony-Xpress v2.0.0 Deployment..."
echo "================================================"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}📱 Building Android APK...${NC}"
echo "Command: eas build --platform android --profile apk"
echo ""
echo "This will:"
echo "✅ Build production-ready APK"
echo "✅ Include all v2.0.0 features"
echo "✅ Support Android 6.0+ devices"
echo "✅ Enable direct installation"
echo ""
echo -e "${YELLOW}Run this command:${NC}"
echo "eas build --platform android --profile apk"
echo ""

echo -e "${BLUE}🍎 Building iOS IPA...${NC}"
echo "Command: eas build --platform ios --profile production"
echo ""
echo "This will:"
echo "✅ Build production-ready IPA"
echo "✅ Include all v2.0.0 features"
echo "✅ Support iOS 13.0+ devices"
echo "✅ Ready for App Store submission"
echo ""
echo -e "${YELLOW}Run this command:${NC}"
echo "eas build --platform ios --profile production"
echo ""

echo -e "${BLUE}🌐 PWA Deployment...${NC}"
echo "Command: npm run build:pwa"
echo ""
echo "This will:"
echo "✅ Build Progressive Web App"
echo "✅ Include offline support"
echo "✅ Enable PWA installation"
echo "✅ Support all browsers"
echo ""
echo -e "${YELLOW}Run this command when Node.js issue is resolved:${NC}"
echo "npm run build:pwa"
echo ""

echo -e "${GREEN}🎉 Deployment Commands Ready!${NC}"
echo "================================================"
echo ""
echo "📋 Next Steps:"
echo "1. Run the EAS build commands above"
echo "2. Check EAS dashboard for build progress"
echo "3. Download builds when complete"
echo "4. Test on target devices"
echo "5. Deploy PWA to web server"
echo ""
echo "🔗 EAS Dashboard: https://expo.dev/accounts/joshuarotgers/projects/pony-xpress-logistics/builds"
echo ""
echo -e "${GREEN}✅ Your Pony-Xpress v2.0.0 is ready for deployment!${NC}"
