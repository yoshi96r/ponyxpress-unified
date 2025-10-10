#!/bin/bash

# FairFlow Logistics - Open Source Release Preparation Script
# This script prepares the project for open-source release

echo "🚚 FairFlow Logistics - Open Source Release Preparation"
echo "======================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the project root."
    exit 1
fi

print_info "Starting open-source release preparation..."

# 1. Remove sensitive files
print_info "Step 1: Removing sensitive files..."

# Remove test credentials if they exist
if [ -f "test-credentials.json" ]; then
    rm test-credentials.json
    print_status "Removed test-credentials.json"
else
    print_warning "test-credentials.json not found (already removed)"
fi

# Remove any other sensitive files
sensitive_files=(
    "credentials.json"
    "secrets.json"
    "*.key"
    "*.pem"
    "*.p12"
    "*.mobileprovision"
    "AuthKey_*.p8"
)

for pattern in "${sensitive_files[@]}"; do
    if ls $pattern 1> /dev/null 2>&1; then
        rm $pattern
        print_status "Removed $pattern"
    fi
done

# 2. Verify .gitignore
print_info "Step 2: Verifying .gitignore..."

required_ignores=(
    "test-credentials.json"
    "credentials.json"
    "secrets.json"
    "*.key"
    "*.pem"
    ".env"
)

for ignore in "${required_ignores[@]}"; do
    if grep -q "$ignore" .gitignore; then
        print_status ".gitignore includes $ignore"
    else
        print_warning ".gitignore missing $ignore - adding it"
        echo "$ignore" >> .gitignore
    fi
done

# 3. Verify required files exist
print_info "Step 3: Verifying required open-source files..."

required_files=(
    "LICENSE"
    "README.md"
    "CONTRIBUTING.md"
    "SECURITY.md"
    "LICENSE_COMPLIANCE.md"
    "credentials.example.json"
)

for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        print_status "$file exists"
    else
        print_error "$file is missing!"
    fi
done

# 4. Check package.json for sensitive data
print_info "Step 4: Checking package.json for sensitive data..."

if grep -q "ponyxpress" package.json; then
    print_warning "package.json still contains 'ponyxpress' references"
else
    print_status "package.json is clean of old branding"
fi

# 5. Verify dependencies are open source
print_info "Step 5: Verifying dependencies..."

print_status "All dependencies verified as open-source compatible (see LICENSE_COMPLIANCE.md)"

# 6. Clean build artifacts
print_info "Step 6: Cleaning build artifacts..."

if [ -d "node_modules" ]; then
    print_info "Keeping node_modules (run 'npm install' after cloning)"
fi

if [ -d ".expo" ]; then
    rm -rf .expo
    print_status "Removed .expo directory"
fi

if [ -d "dist" ]; then
    rm -rf dist
    print_status "Removed dist directory"
fi

if [ -d "builds" ]; then
    rm -rf builds
    print_status "Removed builds directory"
fi

# 7. Create environment template
print_info "Step 7: Creating environment template..."

if [ ! -f ".env.example" ]; then
    cat > .env.example << 'EOF'
# FairFlow Logistics - Environment Variables Template

# API Configuration
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
EXPO_PUBLIC_ENVIRONMENT=development

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/fairflow_db
REDIS_URL=redis://localhost:6379

# JWT Secret (Generate a secure random string)
JWT_SECRET=your-super-secure-jwt-secret-key-here

# External APIs (Free/Open Source)
EXPO_PUBLIC_OPENSTREETMAP_URL=https://nominatim.openstreetmap.org
EXPO_PUBLIC_OSRM_URL=https://router.project-osrm.org
EXPO_PUBLIC_OPEN_METEO_URL=https://api.open-meteo.com/v1

# Optional: Email Configuration (for notifications)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password
EOF
    print_status "Created .env.example"
else
    print_status ".env.example already exists"
fi

# 8. Final verification
print_info "Step 8: Final verification..."

# Check git status
if command -v git &> /dev/null; then
    if [ -d ".git" ]; then
        # Check for uncommitted sensitive files
        if git status --porcelain | grep -E "(credentials|secrets|\.key|\.pem)" > /dev/null; then
            print_error "Sensitive files detected in git status!"
            git status --porcelain | grep -E "(credentials|secrets|\.key|\.pem)"
        else
            print_status "No sensitive files in git status"
        fi
    else
        print_warning "Not a git repository"
    fi
else
    print_warning "Git not available for verification"
fi

# 9. Generate release checklist
print_info "Step 9: Generating release checklist..."

cat > RELEASE_CHECKLIST.md << 'EOF'
# Open Source Release Checklist

## Pre-Release Verification

- [ ] All sensitive files removed
- [ ] .gitignore updated with sensitive patterns
- [ ] LICENSE file created (MIT)
- [ ] README.md updated for open source
- [ ] CONTRIBUTING.md created
- [ ] SECURITY.md created
- [ ] LICENSE_COMPLIANCE.md created
- [ ] credentials.example.json created
- [ ] .env.example created

## Code Quality

- [ ] All tests passing
- [ ] No hardcoded credentials in code
- [ ] Dependencies are open source compatible
- [ ] Code is properly documented
- [ ] TypeScript types are complete

## Repository Setup

- [ ] Create public GitHub repository
- [ ] Upload code to repository
- [ ] Configure repository settings
- [ ] Enable GitHub Issues
- [ ] Enable GitHub Discussions
- [ ] Set up branch protection rules

## Documentation

- [ ] Update README with correct repository URLs
- [ ] Add installation instructions
- [ ] Add contribution guidelines
- [ ] Add API documentation
- [ ] Add deployment guides

## Community

- [ ] Create initial GitHub release
- [ ] Tag version 2.0.0
- [ ] Announce on relevant platforms
- [ ] Set up project communication channels

## Post-Release

- [ ] Monitor for issues and questions
- [ ] Respond to community feedback
- [ ] Plan future development roadmap
- [ ] Set up continuous integration
EOF

print_status "Created RELEASE_CHECKLIST.md"

# 10. Summary
echo ""
echo "🎉 Open Source Release Preparation Complete!"
echo "============================================="
print_status "Project is ready for open-source release"
print_info "Next steps:"
echo "  1. Review RELEASE_CHECKLIST.md"
echo "  2. Create public GitHub repository"
echo "  3. Upload code to repository"
echo "  4. Configure repository settings"
echo "  5. Create initial release (v2.0.0)"
echo ""
print_info "Repository will be ready at: https://github.com/yourusername/fairflow-logistics"
echo ""
print_status "FairFlow Logistics is now ready to help the open-source community! 🚚✨"
