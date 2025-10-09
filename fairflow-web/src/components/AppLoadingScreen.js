import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, Platform } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';

const AppLoadingScreen = ({ onLoadingComplete, isVisible = true }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));
  const [progressAnim] = useState(new Animated.Value(0));
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('Initializing Platform...');

  const loadingSteps = [
    'Initializing Platform...',
    'Loading Logistics Modules...',
    'Connecting to Fleet Systems...',
    'Preparing Warehouse Operations...',
    'Optimizing Routes...',
    'Ready for Enterprise Use'
  ];

  useEffect(() => {
    if (!isVisible) return;

    // Start the entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Simulate realistic loading progress with steps
    let stepIndex = 0;
    const loadingInterval = setInterval(() => {
      setLoadingProgress(prev => {
        const increment = Math.random() * 12 + 8; // 8-20% increments
        const newProgress = Math.min(prev + increment, 100);
        
        // Update loading step based on progress
        const progressStepIndex = Math.floor((newProgress / 100) * (loadingSteps.length - 1));
        if (progressStepIndex !== stepIndex && progressStepIndex < loadingSteps.length) {
          stepIndex = progressStepIndex;
          setCurrentStep(loadingSteps[progressStepIndex]);
        }
        
        if (newProgress >= 100) {
          clearInterval(loadingInterval);
          setCurrentStep(loadingSteps[loadingSteps.length - 1]);
          
          // Complete loading after showing "Ready" state
          setTimeout(() => {
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }).start(() => {
              onLoadingComplete?.();
            });
          }, 800);
          return 100;
        }
        return newProgress;
      });
    }, 200);

    // Animate progress bar
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 4000,
      useNativeDriver: false,
    }).start();

    return () => clearInterval(loadingInterval);
  }, [isVisible]);

  if (!isVisible) return null;

  const { width, height } = Dimensions.get('window');
  const isWeb = Platform.OS === 'web';

  return (
    <Animated.View 
      style={[
        styles.container, 
        { 
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }
      ]}
    >
      {/* Background with subtle gradient effect */}
      <View style={styles.backgroundOverlay} />
      
      {/* Main Content Container */}
      <View style={styles.contentContainer}>
        
        {/* Enterprise Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoSymbol}>
            {/* Modern geometric logo representing logistics */}
            <View style={[styles.logoElement, styles.packageBox]} />
            <View style={[styles.logoElement, styles.truckElement]} />
            <View style={[styles.logoElement, styles.routeLine]} />
            <View style={[styles.logoElement, styles.connectionDot1]} />
            <View style={[styles.logoElement, styles.connectionDot2]} />
          </View>
        </View>
        
        {/* Brand Identity */}
        <View style={styles.brandContainer}>
          <Text style={styles.brandName}>FairFlow</Text>
          <Text style={styles.brandTagline}>Complete Logistics Ecosystem</Text>
        </View>
        
        {/* Enterprise Features Showcase */}
        <View style={styles.featuresShowcase}>
          <View style={styles.featureGrid}>
            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>📦</View>
              <Text style={styles.featureLabel}>Warehouse</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>🚚</View>
              <Text style={styles.featureLabel}>Fleet</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>🛣️</View>
              <Text style={styles.featureLabel}>Routes</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>↩️</View>
              <Text style={styles.featureLabel}>Returns</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Loading Progress Section */}
      <View style={styles.loadingSection}>
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBackground}>
            <Animated.View 
              style={[
                styles.progressBarFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', `${Math.min(loadingProgress, 100)}%`],
                  }),
                }
              ]}
            />
          </View>
        </View>
        
        <Text style={styles.loadingStepText}>{currentStep}</Text>
        <Text style={styles.progressPercentage}>{Math.round(loadingProgress)}%</Text>
      </View>

      {/* Enterprise Footer */}
      <View style={styles.enterpriseFooter}>
        <View style={styles.badgeContainer}>
          <View style={styles.enterpriseBadge}>
            <Text style={styles.badgeText}>ENTERPRISE</Text>
          </View>
          <View style={styles.secureBadge}>
            <Text style={styles.badgeText}>SECURE</Text>
          </View>
        </View>
        
        <Text style={styles.versionText}>Enterprise Edition v2.0</Text>
        <Text style={styles.copyrightText}>© 2024 FairFlow Logistics Platform</Text>
      </View>

      {/* Subtle Decorative Elements */}
      <View style={styles.decorativeLayer}>
        <View style={[styles.decorativeShape, styles.shape1]} />
        <View style={[styles.decorativeShape, styles.shape2]} />
        <View style={[styles.decorativeShape, styles.shape3]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    position: 'relative',
  },
  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(248, 250, 252, 0.95)',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  logoContainer: {
    marginBottom: Spacing['3xl'],
  },
  logoSymbol: {
    width: 140,
    height: 140,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoElement: {
    position: 'absolute',
    borderRadius: 8,
  },
  packageBox: {
    width: 50,
    height: 50,
    backgroundColor: Colors.primary,
    top: 30,
    left: 30,
    borderRadius: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  truckElement: {
    width: 45,
    height: 25,
    backgroundColor: '#1e40af',
    top: 55,
    right: 20,
    borderRadius: 6,
  },
  routeLine: {
    width: 80,
    height: 6,
    backgroundColor: '#10b981',
    bottom: 30,
    left: 30,
    borderRadius: 3,
  },
  connectionDot1: {
    width: 8,
    height: 8,
    backgroundColor: '#10b981',
    borderRadius: 4,
    bottom: 27,
    left: 45,
  },
  connectionDot2: {
    width: 8,
    height: 8,
    backgroundColor: '#10b981',
    borderRadius: 4,
    bottom: 27,
    right: 35,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  brandName: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: Spacing.sm,
    letterSpacing: -1.5,
    textAlign: 'center',
  },
  brandTagline: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.medium,
    color: '#475569',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  featuresShowcase: {
    marginTop: Spacing.xl,
  },
  featureGrid: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  featureItem: {
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 12,
    minWidth: 70,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIcon: {
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  featureLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: '#64748b',
    textAlign: 'center',
  },
  loadingSection: {
    alignItems: 'center',
    width: '85%',
    maxWidth: 350,
    marginBottom: Spacing.xl,
  },
  progressContainer: {
    width: '100%',
    marginBottom: Spacing.lg,
  },
  progressBarBackground: {
    width: '100%',
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  loadingStepText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: '#475569',
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  progressPercentage: {
    fontSize: Typography.fontSize.sm,
    color: '#94a3b8',
    fontWeight: Typography.fontWeight.medium,
  },
  enterpriseFooter: {
    alignItems: 'center',
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  enterpriseBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  secureBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  badgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: '#64748b',
  },
  versionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  copyrightText: {
    fontSize: Typography.fontSize.xs,
    color: '#94a3b8',
    textAlign: 'center',
  },
  decorativeLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  decorativeShape: {
    position: 'absolute',
    borderRadius: 50,
    opacity: 0.06,
  },
  shape1: {
    width: 120,
    height: 120,
    backgroundColor: Colors.primary,
    top: '8%',
    right: '8%',
  },
  shape2: {
    width: 80,
    height: 80,
    backgroundColor: '#10b981',
    bottom: '25%',
    left: '10%',
  },
  shape3: {
    width: 100,
    height: 100,
    backgroundColor: '#8b5cf6',
    top: '65%',
    right: '15%',
  },
});

export default AppLoadingScreen;
