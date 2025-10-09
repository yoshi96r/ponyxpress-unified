import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';

const EnterpriseSplashScreen = ({ onLoadingComplete }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [progressAnim] = useState(new Animated.Value(0));
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    // Start the entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Simulate loading progress
    const loadingInterval = setInterval(() => {
      setLoadingProgress(prev => {
        const newProgress = prev + Math.random() * 15 + 5;
        if (newProgress >= 100) {
          clearInterval(loadingInterval);
          // Complete loading after a brief delay
          setTimeout(() => {
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }).start(() => {
              onLoadingComplete?.();
            });
          }, 500);
          return 100;
        }
        return newProgress;
      });
    }, 150);

    // Animate progress bar
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
    }).start();

    return () => clearInterval(loadingInterval);
  }, []);

  const { width, height } = Dimensions.get('window');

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
      {/* Background Gradient Effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Main Logo and Branding */}
      <View style={styles.logoContainer}>
        {/* Enterprise Logo */}
        <View style={styles.logoIcon}>
          <View style={styles.logoSymbol}>
            <View style={[styles.logoElement, styles.logoBox]} />
            <View style={[styles.logoElement, styles.logoTruck]} />
            <View style={[styles.logoElement, styles.logoRoute]} />
          </View>
        </View>
        
        {/* Brand Name */}
        <Text style={styles.brandName}>FairFlow</Text>
        
        {/* Professional Tagline */}
        <Text style={styles.tagline}>Complete Logistics Ecosystem</Text>
        
        {/* Enterprise Features */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureRow}>
            <View style={styles.featureDot} />
            <Text style={styles.featureText}>Warehouse Operations</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.featureDot} />
            <Text style={styles.featureText}>Fleet Management</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.featureDot} />
            <Text style={styles.featureText}>Route Optimization</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.featureDot} />
            <Text style={styles.featureText}>Returns Processing</Text>
          </View>
        </View>
      </View>

      {/* Loading Progress */}
      <View style={styles.loadingContainer}>
        <View style={styles.progressBarContainer}>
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
        
        <Text style={styles.loadingText}>
          {loadingProgress < 100 ? 'Initializing Platform...' : 'Ready'}
        </Text>
        
        <Text style={styles.loadingPercentage}>
          {Math.round(loadingProgress)}%
        </Text>
      </View>

      {/* Enterprise Footer */}
      <View style={styles.footer}>
        <Text style={styles.versionText}>Enterprise Edition v2.0</Text>
        <Text style={styles.copyrightText}>© 2024 FairFlow Logistics</Text>
      </View>

      {/* Decorative Elements */}
      <View style={styles.decorativeElements}>
        <View style={[styles.decorativeCircle, styles.circle1]} />
        <View style={[styles.decorativeCircle, styles.circle2]} />
        <View style={[styles.decorativeCircle, styles.circle3]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing['4xl'],
  },
  logoIcon: {
    marginBottom: Spacing.xl,
  },
  logoSymbol: {
    width: 120,
    height: 120,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoElement: {
    position: 'absolute',
    borderRadius: 8,
  },
  logoBox: {
    width: 40,
    height: 40,
    backgroundColor: Colors.primary,
    top: 20,
    left: 20,
  },
  logoTruck: {
    width: 35,
    height: 20,
    backgroundColor: '#1e40af',
    top: 50,
    right: 15,
    borderRadius: 4,
  },
  logoRoute: {
    width: 60,
    height: 4,
    backgroundColor: '#10b981',
    bottom: 25,
    left: 30,
    borderRadius: 2,
  },
  brandName: {
    fontSize: 42,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: Spacing.sm,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    color: '#475569',
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  featuresContainer: {
    alignItems: 'flex-start',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginRight: Spacing.sm,
  },
  featureText: {
    fontSize: Typography.fontSize.sm,
    color: '#64748b',
    fontWeight: Typography.fontWeight.medium,
  },
  loadingContainer: {
    alignItems: 'center',
    width: '80%',
    maxWidth: 300,
  },
  progressBarContainer: {
    width: '100%',
    marginBottom: Spacing.md,
  },
  progressBarBackground: {
    width: '100%',
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  loadingText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: '#475569',
    marginBottom: Spacing.xs,
  },
  loadingPercentage: {
    fontSize: Typography.fontSize.sm,
    color: '#94a3b8',
    fontWeight: Typography.fontWeight.medium,
  },
  footer: {
    position: 'absolute',
    bottom: Spacing.xl,
    alignItems: 'center',
  },
  versionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  copyrightText: {
    fontSize: Typography.fontSize.xs,
    color: '#94a3b8',
  },
  decorativeElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  decorativeCircle: {
    position: 'absolute',
    borderRadius: 50,
    opacity: 0.1,
  },
  circle1: {
    width: 100,
    height: 100,
    backgroundColor: Colors.primary,
    top: '10%',
    right: '10%',
  },
  circle2: {
    width: 60,
    height: 60,
    backgroundColor: '#10b981',
    bottom: '20%',
    left: '15%',
  },
  circle3: {
    width: 80,
    height: 80,
    backgroundColor: '#8b5cf6',
    top: '60%',
    right: '20%',
  },
});

export default EnterpriseSplashScreen;
