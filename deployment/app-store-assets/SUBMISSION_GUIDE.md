# App Store Submission Guide

## Pre-Submission Checklist

### iOS App Store
- [ ] App icon (1024x1024 PNG)
- [ ] iPhone screenshots (6.7", 6.5", 5.5")
- [ ] iPad screenshots (12.9", 11")
- [ ] App description and keywords
- [ ] Privacy policy URL
- [ ] Support URL
- [ ] Age rating questionnaire
- [ ] Export compliance information
- [ ] Release build (.ipa file)
- [ ] App Store Connect metadata

### Google Play Store
- [ ] App icon (512x512 PNG)
- [ ] Feature graphic (1024x500 PNG)
- [ ] Phone screenshots (minimum 2)
- [ ] Tablet screenshots (minimum 1)
- [ ] App description (short and full)
- [ ] Privacy policy URL
- [ ] Content rating questionnaire
- [ ] Release build (.aab file)
- [ ] Google Play Console metadata

## Build Commands

### Development Build
```bash
eas build --platform all --profile development
```

### Production Build
```bash
# iOS
eas build --platform ios --profile production

# Android AAB (Play Store)
eas build --platform android --profile production-aab

# Android APK (Testing)
eas build --platform android --profile production
```

### Submit to Stores
```bash
# iOS App Store
eas submit --platform ios --profile production

# Google Play Store
eas submit --platform android --profile production
```

## Testing Checklist

- [ ] Test on physical iOS devices
- [ ] Test on physical Android devices
- [ ] Verify all features work correctly
- [ ] Test server switching functionality
- [ ] Verify authentication flows
- [ ] Test offline capabilities
- [ ] Performance testing under load
- [ ] Security testing

## Post-Submission

1. Monitor app store review status
2. Respond to reviewer feedback promptly
3. Prepare for potential rejections
4. Plan marketing and launch strategy
5. Set up analytics and monitoring
6. Prepare customer support resources

## Support Resources

- Expo Documentation: https://docs.expo.dev/
- Apple App Store Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Google Play Policy: https://play.google.com/about/developer-content-policy/
