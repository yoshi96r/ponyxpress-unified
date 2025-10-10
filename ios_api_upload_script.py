#!/usr/bin/env python3
"""
iOS App Store Connect API Upload Script
Uploads .ipa file to App Store Connect using API keys
Linux compatible solution for iOS app submission
"""

import requests
import jwt
import time
import json
import os
from datetime import datetime, timedelta

# App Store Connect API Configuration
KEY_ID = "VJ7G42TK88"  # Updated with actual downloaded key
ISSUER_ID = "4a1eed53-6c86-44c6-88b2-3521aecaefef"
BUNDLE_ID = "com.ponyxpress.unified"
APP_NAME = "PonyXpress Unified Logistics"

# File paths
PRIVATE_KEY_PATH = "AuthKey_VJ7G42TK88.p8"  # Actual downloaded key file
IPA_FILE_PATH = "Pony-Xpress-v2.0.0.ipa"

def generate_jwt_token():
    """Generate JWT token for App Store Connect API authentication"""
    
    # Check if private key file exists
    if not os.path.exists(PRIVATE_KEY_PATH):
        print(f"❌ ERROR: Private key file not found: {PRIVATE_KEY_PATH}")
        print("📋 STEPS TO GET PRIVATE KEY:")
        print("1. Go to App Store Connect → Users and Access → Keys")
        print("2. Find your API key (VJ7G42TK88)")
        print("3. Click 'Download API Key'")
        print("4. Save as 'AuthKey_VJ7G42TK88.p8' in this directory")
        return None
    
    # Read private key
    with open(PRIVATE_KEY_PATH, 'r') as key_file:
        private_key = key_file.read()
    
    # JWT payload
    payload = {
        'iss': ISSUER_ID,
        'iat': int(time.time()),
        'exp': int(time.time()) + 1200,  # 20 minutes
        'aud': 'appstoreconnect-v1'
    }
    
    # Generate JWT token
    token = jwt.encode(
        payload,
        private_key,
        algorithm='ES256',
        headers={'kid': KEY_ID}
    )
    
    return token

def create_app_store_version():
    """Create new app store version"""
    
    token = generate_jwt_token()
    if not token:
        return None
    
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    
    # First, get the app ID
    apps_url = "https://api.appstoreconnect.apple.com/v1/apps"
    params = {'filter[bundleId]': BUNDLE_ID}
    
    response = requests.get(apps_url, headers=headers, params=params)
    
    if response.status_code != 200:
        print(f"❌ ERROR: Failed to get app info: {response.status_code}")
        print(f"Response: {response.text}")
        return None
    
    apps_data = response.json()
    
    if not apps_data['data']:
        print("❌ ERROR: App not found. Please create the app in App Store Connect first.")
        print("📋 STEPS TO CREATE APP:")
        print("1. Go to App Store Connect → My Apps")
        print("2. Click '+' → 'New App'")
        print("3. Platform: iOS")
        print(f"4. App Name: {APP_NAME}")
        print(f"5. Bundle ID: {BUNDLE_ID}")
        print("6. SKU: ponyxpress-unified-2024")
        return None
    
    app_id = apps_data['data'][0]['id']
    print(f"✅ Found app: {app_id}")
    
    return app_id

def upload_build():
    """Upload .ipa file using App Store Connect API"""
    
    print("🍎 STARTING iOS API UPLOAD")
    print("=" * 40)
    
    # Check if .ipa file exists
    if not os.path.exists(IPA_FILE_PATH):
        print(f"❌ ERROR: .ipa file not found: {IPA_FILE_PATH}")
        return False
    
    file_size = os.path.getsize(IPA_FILE_PATH)
    print(f"✅ Found .ipa file: {IPA_FILE_PATH} ({file_size:,} bytes)")
    
    # Generate JWT token
    token = generate_jwt_token()
    if not token:
        return False
    
    print("✅ JWT token generated successfully")
    
    # Get app ID
    app_id = create_app_store_version()
    if not app_id:
        return False
    
    print("🚀 UPLOAD PROCESS:")
    print("1. ✅ JWT token: Generated")
    print("2. ✅ App ID: Retrieved")
    print("3. ⏳ Build upload: Starting...")
    
    # Note: Full upload implementation requires additional API calls
    # This is a framework for the upload process
    
    print("📋 MANUAL COMPLETION REQUIRED:")
    print("The App Store Connect API requires multiple steps:")
    print("1. Create build record")
    print("2. Upload binary to Apple's servers")
    print("3. Process and validate build")
    print("")
    print("🎯 RECOMMENDATION: Use this for reference and complete via:")
    print("- Xcode (if available)")
    print("- Transporter app (Windows/macOS)")
    print("- Or proceed with Android submission first")
    
    return True

def main():
    """Main function"""
    
    print("🍎 iOS APP STORE CONNECT API UPLOAD")
    print("=" * 50)
    print(f"📱 App: {APP_NAME}")
    print(f"📦 Bundle ID: {BUNDLE_ID}")
    print(f"🔑 Key ID: {KEY_ID}")
    print(f"🆔 Issuer ID: {ISSUER_ID}")
    print("")

    # Check requirements
    print("📋 CHECKING REQUIREMENTS:")

    # Check for private key
    if os.path.exists(PRIVATE_KEY_PATH):
        print(f"✅ Private key: {PRIVATE_KEY_PATH}")
    else:
        print(f"❌ Private key: {PRIVATE_KEY_PATH} (MISSING)")
        print("")
        print("📥 TO DOWNLOAD PRIVATE KEY:")
        print("1. Go to https://appstoreconnect.apple.com")
        print("2. Navigate to Users and Access → Keys")
        print("3. Find API key: VJ7G42TK88")
        print("4. Click 'Download API Key'")
        print("5. Save as 'AuthKey_VJ7G42TK88.p8' in this directory")
        print("")
        return
    
    # Check for .ipa file
    if os.path.exists(IPA_FILE_PATH):
        file_size = os.path.getsize(IPA_FILE_PATH)
        print(f"✅ iOS build: {IPA_FILE_PATH} ({file_size:,} bytes)")
    else:
        print(f"❌ iOS build: {IPA_FILE_PATH} (MISSING)")
        return
    
    print("")
    
    # Attempt upload
    success = upload_build()
    
    if success:
        print("")
        print("🎉 iOS API UPLOAD FRAMEWORK READY!")
        print("📋 Next steps:")
        print("1. Download private key file")
        print("2. Create app in App Store Connect (if not exists)")
        print("3. Run this script for API upload")
        print("")
        print("🎯 ALTERNATIVE: Complete Android submission first")
        print("   Android has full web upload capability")

if __name__ == "__main__":
    main()
