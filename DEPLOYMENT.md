# USPS Driver App - Deployment Guide

## 🚀 CI/CD Pipeline Setup

This guide will help you set up automated builds and deployments for your USPS Driver app.

### Prerequisites

1. **EAS Account**: Sign up at [expo.dev](https://expo.dev)
2. **GitHub Repository**: Push your code to GitHub
3. **Apple Developer Account** (for iOS builds)
4. **Google Play Console Account** (for Android builds)

### Step 1: EAS Setup

```bash
# Install EAS CLI globally
npm install -g @expo/eas-cli

# Login to your Expo account
eas login

# Initialize EAS in your project
eas build:configure
```

### Step 2: GitHub Secrets Configuration

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

#### Required Secrets:
- `EXPO_TOKEN`: Your Expo access token (get from expo.dev/accounts/[username]/settings/access-tokens)

#### For iOS Submission (optional):
- `APPLE_ID`: Your Apple ID email
- `APPLE_APP_SPECIFIC_PASSWORD`: App-specific password from Apple ID settings
- `APPLE_TEAM_ID`: Your Apple Developer Team ID

#### For Android Submission (optional):
- `GOOGLE_SERVICE_ACCOUNT_KEY`: Base64 encoded service account JSON

### Step 3: EAS Configuration

The `eas.json` file should be configured with these profiles:

```json
{
  \"cli\": { \"version\": \">= 12.0.0\" },
  \"build\": {
    \"development\": {
      \"developmentClient\": true,
      \"distribution\": \"internal\"
    },
    \"preview\": {
      \"distribution\": \"internal\",
      \"ios\": { \"simulator\": true },
      \"android\": { \"buildType\": \"apk\" }
    },
    \"production\": {
      \"ios\": { \"resourceClass\": \"m-medium\" },
      \"android\": { \"resourceClass\": \"medium\" }
    }
  }
}
```

### Step 4: Manual Build Commands

```bash
# Development builds (for testing with Expo Go)
eas build --profile development --platform ios
eas build --profile development --platform android

# Preview builds (for internal testing)
eas build --profile preview --platform ios
eas build --profile preview --platform android

# Production builds (for app stores)
eas build --profile production --platform ios
eas build --profile production --platform android
```

### Step 5: Automated Deployment Triggers

The CI/CD pipeline will automatically:

1. **On Pull Requests**: Run tests and create preview builds
2. **On Main Branch**: Run tests and create production builds
3. **On Commit with `[release]`**: Submit to app stores

### Step 6: App Store Submission

#### iOS (TestFlight):
```bash
eas submit --platform ios --latest
```

#### Android (Play Store Internal):
```bash
eas submit --platform android --latest
```

## 📱 Testing Strategy

### Unit Tests
```bash
npm test                 # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report
```

### Manual QA Checklist

#### Authentication Flow:
- [ ] Login with valid credentials
- [ ] Login with invalid credentials shows error
- [ ] Auto-login on app restart
- [ ] Logout clears stored data

#### Route Management:
- [ ] Dashboard shows today's route
- [ ] Map displays all stops
- [ ] Navigation to individual stops works
- [ ] Route optimization functions correctly

#### Package Scanning:
- [ ] Barcode scanner opens camera
- [ ] Valid barcodes are recognized
- [ ] Invalid barcodes show error
- [ ] Scanned packages update status

#### Delivery Confirmation:
- [ ] Photo capture works
- [ ] Signature capture works
- [ ] Delivery confirmation saves locally
- [ ] Offline deliveries sync when online

#### Offline Functionality:
- [ ] App works without internet
- [ ] Actions queue for later sync
- [ ] Sync occurs when connection restored
- [ ] No data loss during offline usage

### Performance Testing:
- [ ] App starts in < 3 seconds
- [ ] Route with 100+ stops loads smoothly
- [ ] Battery usage is reasonable during 8-hour shift
- [ ] Memory usage stays stable

## 🔧 Environment Configuration

### Development
```bash
# Start development server
npm start

# Start with web support
npm run start-web
```

### Production Environment Variables

Create `.env.production` with:
```
API_BASE_URL=https://your-production-api.com
MAPBOX_ACCESS_TOKEN=your_mapbox_token
SENTRY_DSN=your_sentry_dsn
```

## 📊 Monitoring & Analytics

### Error Tracking
- **Sentry**: Crash reporting and error tracking
- **Expo Insights**: Performance monitoring

### Analytics
- **Expo Analytics**: Basic usage metrics
- **Custom Events**: Track delivery completion rates, scan success rates

## 🔒 Security Checklist

- [ ] All API calls use HTTPS
- [ ] JWT tokens have proper expiration
- [ ] Sensitive data is encrypted in AsyncStorage
- [ ] Location data is only collected when on-duty
- [ ] Camera permissions are properly requested
- [ ] Background location usage is justified and minimal

## 📋 Release Process

1. **Feature Development**: Work on feature branches
2. **Testing**: Create PR → automated tests + preview builds
3. **Code Review**: Team reviews code and tests preview build
4. **Merge**: Merge to main → production builds created
5. **Release**: Add `[release]` to commit message → auto-submit to stores
6. **Monitor**: Watch crash reports and user feedback

## 🆘 Troubleshooting

### Common Build Issues:

**iOS Build Fails:**
- Check Apple Developer account status
- Verify bundle identifier is unique
- Ensure certificates are valid

**Android Build Fails:**
- Check package name is unique
- Verify keystore configuration
- Ensure all permissions are declared

**EAS Submit Fails:**
- Verify app store credentials
- Check app metadata requirements
- Ensure build is compatible with store requirements

### Getting Help:
- [Expo Documentation](https://docs.expo.dev/)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [GitHub Issues](https://github.com/your-repo/issues)

---

## Next Steps After Deployment

1. **Beta Testing**: Distribute to internal drivers via TestFlight/Play Console
2. **Feedback Collection**: Implement in-app feedback system
3. **Performance Monitoring**: Set up alerts for crashes and performance issues
4. **Iterative Improvement**: Regular updates based on driver feedback
5. **Scale Planning**: Prepare for increased user load