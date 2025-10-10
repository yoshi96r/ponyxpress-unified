#!/bin/bash

# FairFlow Logistics - Apple App Store Deployment Setup Script
# This script prepares your environment for iOS deployment

echo "🚀 Setting up FairFlow Logistics for Apple App Store deployment..."

# Step 1: Install EAS CLI (if not already installed)
echo "📦 Installing EAS CLI..."
npm install -g @expo/eas-cli

# Step 2: Login to Expo (you'll need to enter your credentials)
echo "🔐 Logging into Expo..."
echo "Please run: eas login"
echo "Enter your Expo account credentials when prompted"

# Step 3: Configure EAS for your Apple Developer account
echo "🍎 Configuring Apple Developer account..."
echo "Please run: eas device:create"
echo "This will help you register your iOS devices for testing"

# Step 4: Build the iOS app
echo "🔨 Building iOS app for production..."
echo "Please run: eas build --platform ios --profile production"

# Step 5: Submit to App Store
echo "📤 Submitting to App Store..."
echo "Please run: eas submit --platform ios"

echo "✅ Setup script complete!"
echo ""
echo "🔑 IMPORTANT: You'll need to provide your Apple Developer credentials during the process:"
echo "- Apple ID: joshrotgersyoshi@icloud.com"
echo "- Team ID: 76B8ZM8NH9"
echo "- App Store Connect API Key (if using API)"
echo ""
echo "📋 Next steps:"
echo "1. Run: chmod +x deployment-setup.sh"
echo "2. Run: ./deployment-setup.sh"
echo "3. Follow the prompts to complete deployment"
