#!/bin/bash

echo "🚀 PRODUCTION DEPLOYMENT CHECKLIST - PONYXPRESS UNIFIED PLATFORM"
echo "================================================================="
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print status
print_status() {
    if [ $1 -eq 0 ]; then
        echo "✅ $2"
    else
        echo "❌ $2"
    fi
}

echo "📋 CHECKING PRODUCTION READINESS..."
echo "===================================="

# Check if backend servers are running
echo ""
echo "🔧 Backend Server Status:"
USPS_STATUS=$(curl -s http://localhost:3002/api/usps/health 2>/dev/null | grep -o "healthy" || echo "")
FAIRFLOW_STATUS=$(curl -s http://localhost:3003/api/fairflow/health 2>/dev/null | grep -o "healthy" || echo "")
MAIN_STATUS=$(curl -s http://localhost:3000/api/health 2>/dev/null | grep -o "healthy" || echo "")

if [ "$USPS_STATUS" = "healthy" ]; then
    echo "✅ USPS Server (Port 3002): HEALTHY"
else
    echo "❌ USPS Server (Port 3002): NOT RESPONDING"
fi

if [ "$FAIRFLOW_STATUS" = "healthy" ]; then
    echo "✅ FairFlow Server (Port 3003): HEALTHY"
else
    echo "❌ FairFlow Server (Port 3003): NOT RESPONDING"
fi

if [ "$MAIN_STATUS" = "healthy" ]; then
    echo "✅ Main Server (Port 3000): HEALTHY"
else
    echo "❌ Main Server (Port 3000): NOT RESPONDING"
fi

# Check required files
echo ""
echo "📁 Required Files Check:"
files=(
    "fixed-backend-server.js"
    "test-credentials.json"
    "app.json"
    "eas.json"
    "package.json"
    "app-store-submission-guide.md"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file: EXISTS"
    else
        echo "❌ $file: MISSING"
    fi
done

# Check Node.js and npm
echo ""
echo "🔧 Development Environment:"
if command_exists node; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
else
    echo "❌ Node.js: NOT INSTALLED"
fi

if command_exists npm; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: $NPM_VERSION"
else
    echo "❌ npm: NOT INSTALLED"
fi

if command_exists expo; then
    EXPO_VERSION=$(expo --version)
    echo "✅ Expo CLI: $EXPO_VERSION"
else
    echo "❌ Expo CLI: NOT INSTALLED"
fi

if command_exists eas; then
    EAS_VERSION=$(eas --version)
    echo "✅ EAS CLI: $EAS_VERSION"
else
    echo "❌ EAS CLI: NOT INSTALLED"
fi

# Test authentication for all roles
echo ""
echo "🔐 Testing Authentication System:"
echo "Running comprehensive role testing..."

if [ -f "test-all-roles-comprehensive.js" ]; then
    node test-all-roles-comprehensive.js > /tmp/role_test_results.txt 2>&1
    SUCCESS_RATE=$(grep "Success Rate:" /tmp/role_test_results.txt | grep -o "[0-9]*\.[0-9]*%" || echo "0%")
    TOTAL_TESTS=$(grep "Total Tests:" /tmp/role_test_results.txt | grep -o "[0-9]*" | head -1 || echo "0")
    PASSED_TESTS=$(grep "Passed:" /tmp/role_test_results.txt | grep -o "[0-9]*" | head -1 || echo "0")
    
    echo "📊 Authentication Test Results:"
    echo "   Total Tests: $TOTAL_TESTS"
    echo "   Passed: $PASSED_TESTS"
    echo "   Success Rate: $SUCCESS_RATE"
    
    if [ "$SUCCESS_RATE" = "100.0%" ]; then
        echo "✅ All 37 roles authentication: WORKING"
    else
        echo "❌ Authentication issues detected"
    fi
else
    echo "❌ test-all-roles-comprehensive.js: NOT FOUND"
fi

echo ""
echo "📱 APP STORE SUBMISSION READINESS:"
echo "=================================="

# Check app.json configuration
if [ -f "app.json" ]; then
    BUNDLE_ID=$(grep -o '"bundleIdentifier": *"[^"]*"' app.json | cut -d'"' -f4)
    PACKAGE_NAME=$(grep -o '"package": *"[^"]*"' app.json | cut -d'"' -f4)
    APP_VERSION=$(grep -o '"version": *"[^"]*"' app.json | cut -d'"' -f4)
    
    echo "📱 iOS Configuration:"
    if [ "$BUNDLE_ID" = "com.ponyxpress.unified" ]; then
        echo "✅ Bundle ID: $BUNDLE_ID"
    else
        echo "❌ Bundle ID: $BUNDLE_ID (should be com.ponyxpress.unified)"
    fi
    
    echo "🤖 Android Configuration:"
    if [ "$PACKAGE_NAME" = "com.ponyxpress.unified" ]; then
        echo "✅ Package Name: $PACKAGE_NAME"
    else
        echo "❌ Package Name: $PACKAGE_NAME (should be com.ponyxpress.unified)"
    fi
    
    echo "📋 App Version: $APP_VERSION"
fi

# Check EAS configuration
if [ -f "eas.json" ]; then
    echo "✅ EAS Configuration: READY"
else
    echo "❌ EAS Configuration: MISSING"
fi

# Check assets
echo ""
echo "🎨 App Assets Check:"
assets=(
    "assets/images/icon.png"
    "assets/images/splash-icon.png"
    "assets/images/adaptive-icon.png"
    "assets/images/favicon.png"
)

for asset in "${assets[@]}"; do
    if [ -f "$asset" ]; then
        echo "✅ $asset: EXISTS"
    else
        echo "❌ $asset: MISSING"
    fi
done

echo ""
echo "🌐 PRODUCTION ENVIRONMENT CHECKLIST:"
echo "===================================="

echo "📋 Required Production Steps:"
echo "1. ⏳ Deploy backend to cloud infrastructure (AWS/GCP/Azure)"
echo "2. ⏳ Configure production domain and SSL certificates"
echo "3. ⏳ Set up production database with all 37 roles"
echo "4. ⏳ Implement monitoring and health checks"
echo "5. ⏳ Create production user accounts"
echo "6. ⏳ Configure load balancing and auto-scaling"
echo "7. ⏳ Set up backup and disaster recovery"
echo "8. ⏳ Perform security audit and penetration testing"

echo ""
echo "📱 APP STORE SUBMISSION STEPS:"
echo "=============================="

echo "🍎 iOS App Store:"
echo "1. ⏳ Create production build with EAS"
echo "2. ⏳ Upload to App Store Connect"
echo "3. ⏳ Complete app metadata and screenshots"
echo "4. ⏳ Submit for App Store review"
echo "5. ⏳ Monitor review status"

echo ""
echo "🤖 Google Play Store:"
echo "1. ⏳ Create production APK/AAB with EAS"
echo "2. ⏳ Upload to Google Play Console"
echo "3. ⏳ Complete store listing and assets"
echo "4. ⏳ Submit for Play Store review"
echo "5. ⏳ Monitor review status"

echo ""
echo "🎯 IMMEDIATE ACTION ITEMS:"
echo "========================="

if [ "$USPS_STATUS" = "healthy" ] && [ "$FAIRFLOW_STATUS" = "healthy" ] && [ "$MAIN_STATUS" = "healthy" ]; then
    echo "✅ Backend servers are operational - Ready for production deployment"
    echo ""
    echo "🚀 NEXT STEPS:"
    echo "1. Run: eas build --platform all --profile production"
    echo "2. Submit builds to app stores"
    echo "3. Deploy backend to production infrastructure"
    echo "4. Configure production domain and monitoring"
    echo "5. Launch user onboarding and marketing"
else
    echo "❌ Backend servers need to be started first"
    echo ""
    echo "🔧 START SERVERS:"
    echo "1. Run: node fixed-backend-server.js"
    echo "2. Verify all servers are healthy"
    echo "3. Re-run this checklist"
fi

echo ""
echo "📊 PRODUCTION READINESS SUMMARY:"
echo "==============================="

# Calculate overall readiness
READY_COUNT=0
TOTAL_COUNT=8

if [ "$USPS_STATUS" = "healthy" ]; then ((READY_COUNT++)); fi
if [ "$FAIRFLOW_STATUS" = "healthy" ]; then ((READY_COUNT++)); fi
if [ "$MAIN_STATUS" = "healthy" ]; then ((READY_COUNT++)); fi
if [ -f "fixed-backend-server.js" ]; then ((READY_COUNT++)); fi
if [ -f "test-credentials.json" ]; then ((READY_COUNT++)); fi
if [ -f "app.json" ]; then ((READY_COUNT++)); fi
if [ -f "eas.json" ]; then ((READY_COUNT++)); fi
if command_exists eas; then ((READY_COUNT++)); fi

READINESS_PERCENT=$((READY_COUNT * 100 / TOTAL_COUNT))

echo "📈 Overall Readiness: $READY_COUNT/$TOTAL_COUNT ($READINESS_PERCENT%)"

if [ $READINESS_PERCENT -ge 90 ]; then
    echo "🎉 EXCELLENT! Platform is ready for production deployment and app store submission!"
elif [ $READINESS_PERCENT -ge 70 ]; then
    echo "⚠️  GOOD! Minor issues need to be resolved before deployment."
else
    echo "❌ NEEDS WORK! Several critical issues must be fixed before deployment."
fi

echo ""
echo "🏆 PONYXPRESS UNIFIED PLATFORM - PRODUCTION DEPLOYMENT CHECKLIST COMPLETE"
echo "========================================================================="
