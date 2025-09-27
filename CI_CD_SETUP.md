# 🚀 USPS Driver App - Advanced CI/CD Setup

## 🎯 What This Pipeline Does

Your enhanced CI/CD pipeline now includes:

### 🔍 Quality Checks
- **TypeScript validation** - Catches type errors before build
- **ESLint** - Code quality and consistency
- **Jest tests** with coverage reporting
- **Bundle analysis** - Tracks app size over time
- **Security audits** - Identifies vulnerable dependencies

### 📱 Smart Building
- **Preview builds** on every PR with download links
- **Production builds** on main branch pushes
- **Manual triggers** via GitHub Actions UI
- **Platform-specific builds** (iOS/Android or both)
- **Environment-specific configs** (preview vs production)

### 🏪 Store Submission
- **Automatic TestFlight** submission (iOS)
- **Play Store Internal Track** submission (Android)
- **Team notifications** via Slack
- **Release tracking** with Sentry integration

### 📊 Monitoring & Analytics
- **Sentry crash reporting** integration
- **Bundle size tracking** over time
- **Performance monitoring** setup
- **Automated cleanup** of old builds

## 🔧 Required GitHub Secrets

Add these secrets to your GitHub repository settings:

### Core Secrets
```
EXPO_TOKEN=your_expo_access_token
```

### Environment URLs
```
PREVIEW_API_URL=https://api-preview.yourapp.com
PRODUCTION_API_URL=https://api.yourapp.com
```

### Monitoring & Analytics
```
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
SENTRY_AUTH_TOKEN=your_sentry_auth_token
SENTRY_ORG=your-sentry-org
SENTRY_PROJECT=your-sentry-project
ANALYTICS_KEY=your_analytics_key
CODECOV_TOKEN=your_codecov_token
```

### Team Notifications
```
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/your/webhook/url
```

## 🚀 How to Use

### Automatic Triggers
- **Push to `main`** → Production build + store submission (if commit contains `[release]` or `[submit]`)
- **Open PR** → Preview builds for both platforms with download links
- **Push to `develop`** → Quality checks only

### Manual Triggers
1. Go to **Actions** tab in GitHub
2. Select **🚀 USPS Driver App CI/CD**
3. Click **Run workflow**
4. Choose:
   - Build type: `preview` or `production`
   - Platform: `ios`, `android`, or `all`

### Release Process
1. Merge features to `develop`
2. Create PR from `develop` → `main`
3. Review preview builds
4. Merge to `main`
5. For store submission, commit with `[release]` in message

## 📈 Advanced Features

### PR Comments
Every PR gets automatic comments with:
- ✅ Build status
- 📱 Download links for preview builds
- 📊 Test results and coverage

### Slack Notifications
Team gets notified when:
- 🚀 Builds are submitted to stores
- ❌ Builds fail
- 📊 Performance metrics change

### Sentry Integration
- 🐛 Automatic crash reporting
- 📊 Performance monitoring
- 🔄 Release tracking with commit info

## 🛠 Next Steps

1. **Set up secrets** in GitHub repository settings
2. **Configure Sentry** project for crash reporting
3. **Set up Slack webhook** for team notifications
4. **Test the pipeline** with a small PR

## 🎮 Pro Tips

- Use `[skip ci]` in commit messages to skip builds
- Use `[release]` to trigger store submissions
- Manual workflow dispatch for emergency builds
- All builds are cached for faster execution

Your USPS Driver app now has enterprise-level CI/CD! 🎉