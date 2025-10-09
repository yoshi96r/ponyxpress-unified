#!/bin/bash

# Production Build Scripts for PonyXpress

echo "🚀 Building PonyXpress for Production..."

# iOS Production Build
echo "📱 Building iOS production version..."
eas build --platform ios --profile production

# Android Production Build (AAB for Play Store)
echo "🤖 Building Android production version..."
eas build --platform android --profile production-aab

# Android APK Build (for testing)
echo "📦 Building Android APK for testing..."
eas build --platform android --profile production

echo "✅ All builds completed!"
echo "📋 Next steps:"
echo "1. Download builds from Expo dashboard"
echo "2. Test builds on physical devices"
echo "3. Submit to app stores using EAS Submit"
echo "4. Monitor submission status"

# Submit to app stores (uncomment when ready)
# echo "📤 Submitting to App Store..."
# eas submit --platform ios --profile production
# echo "📤 Submitting to Play Store..."
# eas submit --platform android --profile production
