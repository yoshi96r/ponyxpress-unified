#!/bin/bash

# 🚀 Quick Start Testing Script for Joshua
# This script helps you start testing all apps quickly

echo ""
echo "╔══════════════════════════════════════════════════════════════════════════════╗"
echo "║                                                                              ║"
echo "║           🚀 PonyXpress Testing Quick Start 🚀                               ║"
echo "║                                                                              ║"
echo "║         This script will help you test your apps                             ║"
echo "║                                                                              ║"
echo "╚══════════════════════════════════════════════════════════════════════════════╝"
echo ""

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "📍 Project directory: $SCRIPT_DIR"
echo ""

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "🔍 Checking prerequisites..."
echo ""

if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
else
    echo "✅ Node.js: $(node --version)"
fi

if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
else
    echo "✅ npm: $(npm --version)"
fi

if ! command_exists bun; then
    echo "⚠️  Bun is not installed. Installing bun..."
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
else
    echo "✅ Bun: $(bun --version)"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Menu
echo "What would you like to test?"
echo ""
echo "1. 🔧 Test Backend API (15 min)"
echo "2. 📱 Test Rider App (30 min)"
echo "3. 🚗 Test Driver App (30 min)"
echo "4. 🚀 Test Everything (open 3 terminals)"
echo "5. 📊 Check System Status"
echo "6. 📚 Open Documentation"
echo "7. ❌ Exit"
echo ""
read -p "Enter your choice (1-7): " choice

case $choice in
    1)
        echo ""
        echo "🔧 Starting Backend API..."
        echo ""
        echo "The backend will start on http://localhost:3001"
        echo ""
        echo "Test these endpoints:"
        echo "  • http://localhost:3001/api/pricing-plans"
        echo "  • http://localhost:3001/api/health"
        echo ""
        echo "Press Ctrl+C to stop the server"
        echo ""
        cd "$SCRIPT_DIR/backend"
        npm install
        npm start
        ;;
    
    2)
        echo ""
        echo "📱 Starting Rider App..."
        echo ""
        echo "Instructions:"
        echo "  1. Wait for QR code to appear"
        echo "  2. Open Expo Go app on your phone"
        echo "  3. Scan the QR code"
        echo "  4. Test all features (see TEST_APPS_NOW.md)"
        echo ""
        echo "Press Ctrl+C to stop the app"
        echo ""
        cd "$SCRIPT_DIR/rideshare"
        bun install
        bunx rork start -p k15q72s5a1utla63te7cn --tunnel
        ;;
    
    3)
        echo ""
        echo "🚗 Starting Driver App..."
        echo ""
        echo "Instructions:"
        echo "  1. Wait for QR code to appear"
        echo "  2. Open Expo Go app on your phone"
        echo "  3. Scan the QR code"
        echo "  4. Test driver features (see TEST_APPS_NOW.md)"
        echo ""
        echo "Press Ctrl+C to stop the app"
        echo ""
        cd "$SCRIPT_DIR"
        bun install
        bun start
        ;;
    
    4)
        echo ""
        echo "🚀 Testing Everything..."
        echo ""
        echo "This will open 3 terminal windows:"
        echo "  1. Backend API (port 3001)"
        echo "  2. Rider App (Expo)"
        echo "  3. Driver App (Expo)"
        echo ""
        echo "Opening terminals..."
        echo ""
        
        # Check if we're in a graphical environment
        if [ -n "$DISPLAY" ]; then
            # Try to open terminals based on what's available
            if command_exists gnome-terminal; then
                gnome-terminal -- bash -c "cd '$SCRIPT_DIR/backend' && npm install && npm start; exec bash"
                sleep 2
                gnome-terminal -- bash -c "cd '$SCRIPT_DIR/rideshare' && bun install && bunx rork start -p k15q72s5a1utla63te7cn --tunnel; exec bash"
                sleep 2
                gnome-terminal -- bash -c "cd '$SCRIPT_DIR' && bun install && bun start; exec bash"
                echo "✅ Opened 3 terminals!"
            elif command_exists xterm; then
                xterm -e "cd '$SCRIPT_DIR/backend' && npm install && npm start; exec bash" &
                sleep 2
                xterm -e "cd '$SCRIPT_DIR/rideshare' && bun install && bunx rork start -p k15q72s5a1utla63te7cn --tunnel; exec bash" &
                sleep 2
                xterm -e "cd '$SCRIPT_DIR' && bun install && bun start; exec bash" &
                echo "✅ Opened 3 terminals!"
            else
                echo "⚠️  Could not detect terminal emulator."
                echo ""
                echo "Please open 3 separate terminals manually and run:"
                echo ""
                echo "Terminal 1 - Backend:"
                echo "  cd $SCRIPT_DIR/backend"
                echo "  npm start"
                echo ""
                echo "Terminal 2 - Rider App:"
                echo "  cd $SCRIPT_DIR/rideshare"
                echo "  bunx rork start -p k15q72s5a1utla63te7cn --tunnel"
                echo ""
                echo "Terminal 3 - Driver App:"
                echo "  cd $SCRIPT_DIR"
                echo "  bun start"
            fi
        else
            echo "⚠️  No graphical environment detected."
            echo ""
            echo "Please open 3 separate terminals manually and run:"
            echo ""
            echo "Terminal 1 - Backend:"
            echo "  cd $SCRIPT_DIR/backend"
            echo "  npm start"
            echo ""
            echo "Terminal 2 - Rider App:"
            echo "  cd $SCRIPT_DIR/rideshare"
            echo "  bunx rork start -p k15q72s5a1utla63te7cn --tunnel"
            echo ""
            echo "Terminal 3 - Driver App:"
            echo "  cd $SCRIPT_DIR"
            echo "  bun start"
        fi
        ;;
    
    5)
        echo ""
        echo "📊 System Status Check"
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo ""
        
        # Check if backend is running
        if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
            echo "✅ Backend API: Running on port 3001"
        else
            echo "❌ Backend API: Not running"
        fi
        
        # Check if PostgreSQL is running
        if command_exists psql; then
            if psql -U pony_xpress_user -d pony_xpress_db -c "SELECT 1;" > /dev/null 2>&1; then
                echo "✅ PostgreSQL: Running"
            else
                echo "❌ PostgreSQL: Not running or not accessible"
            fi
        else
            echo "⚠️  PostgreSQL client not installed"
        fi
        
        # Check if landing page is running
        if curl -s http://localhost:8000 > /dev/null 2>&1; then
            echo "✅ Landing Page: Running on port 8000"
        else
            echo "❌ Landing Page: Not running"
        fi
        
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo ""
        
        # Check files
        echo "📁 Project Files:"
        echo ""
        
        if [ -d "$SCRIPT_DIR/backend" ]; then
            echo "✅ Backend directory exists"
        else
            echo "❌ Backend directory missing"
        fi
        
        if [ -d "$SCRIPT_DIR/rideshare" ]; then
            echo "✅ Rideshare (rider app) directory exists"
        else
            echo "❌ Rideshare directory missing"
        fi
        
        if [ -f "$SCRIPT_DIR/app.json" ]; then
            echo "✅ Driver app configuration exists"
        else
            echo "❌ Driver app configuration missing"
        fi
        
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo ""
        ;;
    
    6)
        echo ""
        echo "📚 Opening Documentation..."
        echo ""
        echo "Available guides:"
        echo ""
        echo "  📄 COMPLETE_DEPLOYMENT_ROADMAP.md - Full 4-6 week deployment plan"
        echo "  📄 TEST_APPS_NOW.md - Step-by-step testing guide"
        echo "  📄 APPLE_APP_STORE_SUBMISSION_GUIDE.md - iOS submission guide"
        echo "  📄 GOOGLE_PLAY_SUBMISSION_GUIDE.md - Android submission guide"
        echo "  📄 STRIPE_SETUP_GUIDE.md - Payment processing setup"
        echo "  📄 START_HERE_JOSHUA.md - Your personalized getting started guide"
        echo ""
        
        # Try to open with default text editor
        if command_exists xdg-open; then
            xdg-open "$SCRIPT_DIR/COMPLETE_DEPLOYMENT_ROADMAP.md" 2>/dev/null
            echo "✅ Opened COMPLETE_DEPLOYMENT_ROADMAP.md"
        elif command_exists open; then
            open "$SCRIPT_DIR/COMPLETE_DEPLOYMENT_ROADMAP.md"
            echo "✅ Opened COMPLETE_DEPLOYMENT_ROADMAP.md"
        else
            echo "Please open these files manually in your text editor:"
            echo "  $SCRIPT_DIR/COMPLETE_DEPLOYMENT_ROADMAP.md"
            echo "  $SCRIPT_DIR/TEST_APPS_NOW.md"
        fi
        echo ""
        ;;
    
    7)
        echo ""
        echo "👋 Goodbye! Good luck with your testing!"
        echo ""
        exit 0
        ;;
    
    *)
        echo ""
        echo "❌ Invalid choice. Please run the script again and choose 1-7."
        echo ""
        exit 1
        ;;
esac

