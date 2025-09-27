# 📦 USPS Driver Mobile App

> A production-ready React Native app for USPS drivers with offline-first delivery management, route optimization, and real-time package tracking.

## 🚀 Features

- **🔐 Secure Authentication** - Token-based auth with persistent sessions
- **📍 Route Management** - Interactive maps with optimized delivery routes  
- **📱 Barcode Scanning** - Quick package scanning with camera integration
- **✍️ Digital Signatures** - Capture delivery confirmations and signatures
- **📸 Proof of Delivery** - Photo capture for delivery verification
- **🔄 Offline-First** - Works without internet, syncs when connected
- **🗺️ GPS Tracking** - Real-time location tracking for route optimization
- **⚡ Background Sync** - Automatic data synchronization
- **🎨 Modern UI** - Clean, driver-friendly interface with large touch targets

## 🏗️ Architecture

### State Management
- **React Query** - Server state management and caching
- **Context Providers** - Local state management with `@nkzw/create-context-hook`
- **AsyncStorage** - Persistent local storage for offline data

### Key Providers
- **AuthProvider** - User authentication and session management
- **RouteProvider** - Route data and delivery management
- **SyncProvider** - Offline-first data synchronization

### Navigation
- **Expo Router** - File-based routing system
- **Stack Navigation** - Hierarchical screen navigation

## 📱 Screens

| Screen | Purpose | Key Features |
|--------|---------|--------------|
| **Login** | Driver authentication | Secure token-based login |
| **Dashboard** | Today's route overview | Route summary, progress tracking |
| **Map** | Interactive delivery map | GPS tracking, route visualization |
| **Scanner** | Package barcode scanning | Camera integration, validation |
| **Delivery Confirm** | Delivery verification | Photo capture, status updates |
| **Signature** | Digital signature capture | Touch-based signature pad |
| **Settings** | App configuration | Preferences, logout |

## 🛠️ Tech Stack

- **React Native 0.79** - Cross-platform mobile framework
- **Expo SDK 53** - Development platform and tools
- **TypeScript** - Type-safe JavaScript
- **React Query** - Server state management
- **Expo Router** - File-based navigation
- **Lucide React Native** - Beautiful icons
- **React Native Gesture Handler** - Touch interactions
- **Expo Location** - GPS and location services
- **Expo Barcode Scanner** - QR/barcode scanning
- **Expo Image Picker** - Camera and photo capture

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and Bun
- Expo CLI
- iOS Simulator or Android Emulator (optional)
- Physical device with Expo Go app

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd usps-driver-app

# Install dependencies
bun install

# Start development server
bun run start

# Start with web preview
bun run start-web
```

### Testing on Device

1. **iOS**: Download [Expo Go](https://apps.apple.com/app/expo-go/id982107779) from App Store
2. **Android**: Download [Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent) from Play Store
3. Scan the QR code from your development server

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Watch mode for development
npm run test:watch

# Generate coverage report
npm run test:coverage

# Type checking
npm run type-check
```

### Test Coverage
- **Unit Tests** - Provider logic and utilities
- **Component Tests** - Screen rendering and interactions
- **Integration Tests** - End-to-end user flows

## 📦 Build & Deployment

### Development Builds
```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Configure EAS
eas build:configure

# Build for development
eas build --profile development --platform ios
eas build --profile development --platform android
```

### Production Builds
```bash
# Build for production
eas build --profile production --platform ios
eas build --profile production --platform android

# Submit to app stores
eas submit --platform ios --latest
eas submit --platform android --latest
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## 🔧 Configuration

### Environment Variables
Create `.env` file with:
```
API_BASE_URL=https://your-api-endpoint.com
MAPBOX_ACCESS_TOKEN=your_mapbox_token
SENTRY_DSN=your_sentry_dsn
```

### App Configuration
Key settings in `app.json`:
- Bundle identifiers for iOS/Android
- Location permissions for GPS tracking
- Camera permissions for scanning
- Background location for route tracking

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Encrypted Storage** - Sensitive data protection
- **Permission Management** - Granular access controls
- **HTTPS Only** - Secure API communications
- **Data Validation** - Input sanitization and validation

## 📊 Performance Optimizations

- **Offline-First Architecture** - Works without internet
- **Lazy Loading** - Components loaded on demand
- **Image Optimization** - Compressed delivery photos
- **Background Sync** - Efficient data synchronization
- **Memory Management** - Optimized for long-running sessions

## 🔄 Offline Capabilities

### Data Synchronization
- **Queue System** - Actions queued when offline
- **Conflict Resolution** - Smart merge strategies
- **Retry Logic** - Automatic retry with exponential backoff
- **Status Tracking** - Visual sync status indicators

### Offline Features
- View assigned routes
- Scan packages
- Capture delivery photos
- Record signatures
- Update delivery status
- Navigate between stops

## 🗺️ Location Services

### GPS Features
- **Real-time Tracking** - Current driver location
- **Route Optimization** - Efficient stop ordering
- **Geofencing** - Automatic arrival detection
- **Background Location** - Tracking during deliveries

### Privacy & Battery
- Location only collected when on-duty
- Optimized polling intervals
- Battery usage monitoring
- User consent management

## 🎨 UI/UX Design

### Driver-Focused Design
- **Large Touch Targets** - Easy interaction while mobile
- **High Contrast** - Readable in various lighting
- **Voice Feedback** - Audio confirmations
- **Minimal Typing** - Scan-based interactions
- **Quick Actions** - One-tap common tasks

### Accessibility
- Screen reader support
- Voice navigation
- High contrast mode
- Large text support

## 🐛 Troubleshooting

### Common Issues

**App won't start:**
```bash
# Clear cache and restart
bunx expo start --clear
```

**Build failures:**
```bash
# Clean install
rm -rf node_modules
bun install
```

**Location not working:**
- Check device location permissions
- Ensure location services enabled
- Verify GPS signal strength

**Camera issues:**
- Check camera permissions
- Ensure adequate lighting
- Clean camera lens

## 📈 Monitoring & Analytics

### Error Tracking
- Crash reporting with Sentry
- Performance monitoring
- User session tracking

### Key Metrics
- Delivery completion rate
- Scan success rate
- Route efficiency
- App performance metrics

## 🤝 Contributing

### Development Workflow
1. Create feature branch
2. Implement changes with tests
3. Run linting and tests
4. Create pull request
5. Code review and merge

### Code Standards
- TypeScript strict mode
- ESLint configuration
- Prettier formatting
- Jest testing framework

## 📞 Support

### Getting Help
- Check [Expo Documentation](https://docs.expo.dev/)
- Review [React Native Docs](https://reactnative.dev/)
- Open GitHub issues for bugs
- Contact development team for urgent issues

### Feedback
- In-app feedback system
- Driver survey integration
- Performance monitoring alerts
- User experience analytics

---

**Built with ❤️ for USPS drivers using React Native + Expo**