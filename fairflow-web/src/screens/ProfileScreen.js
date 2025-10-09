import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from '../components';

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    avatar: '👤',
    memberSince: 'January 2024',
    totalOrders: 42,
    rating: 4.8,
  });

  const [isLoggedIn, setIsLoggedIn] = useState(true);

  const profileOptions = [
    {
      id: 'edit-profile',
      title: 'Edit Profile',
      description: 'Update your personal information',
      icon: '✏️',
      screen: 'EditProfile',
    },
    {
      id: 'order-history',
      title: 'Order History',
      description: 'View your past orders and bookings',
      icon: '📋',
      screen: 'OrderHistory',
    },
    {
      id: 'saved-addresses',
      title: 'Saved Addresses',
      description: 'Manage your delivery addresses',
      icon: '📍',
      screen: 'SavedAddresses',
    },
    {
      id: 'payment-methods',
      title: 'Payment Methods',
      description: 'Manage your payment options',
      icon: '💳',
      screen: 'PaymentMethods',
    },
    {
      id: 'settings',
      title: 'Settings',
      description: 'App preferences and notifications',
      icon: '⚙️',
      screen: 'Settings',
    },
  ];

  const handleOptionPress = (option) => {
    navigation.navigate(option.screen);
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  const handleRegister = () => {
    navigation.navigate('Register');
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => {
            setIsLoggedIn(false);
            // In a real app, you would clear user data and tokens here
          }
        },
      ]
    );
  };

  const handleSupport = () => {
    Alert.alert(
      'Customer Support',
      'Contact us at:\n\nEmail: support@fairflow.com\nPhone: 1-800-FAIRFLOW\n\nOr visit our help center for FAQs and guides.',
      [{ text: 'OK' }]
    );
  };

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.authContainer}>
          <View style={styles.authHeader}>
            <Text style={styles.authIcon}>👤</Text>
            <Text style={styles.authTitle}>Welcome to FairFlow</Text>
            <Text style={styles.authSubtitle}>
              Sign in to access your profile and track your orders
            </Text>
          </View>

          <View style={styles.authButtons}>
            <Button
              title="Sign In"
              onPress={handleLogin}
              variant="primary"
              size="large"
              fullWidth
            />
            <Button
              title="Create Account"
              onPress={handleRegister}
              variant="outline"
              size="large"
              fullWidth
            />
          </View>

          <View style={styles.guestSection}>
            <Text style={styles.guestText}>
              Continue as guest to browse services
            </Text>
            <Button
              title="Browse Services"
              onPress={() => navigation.navigate('Services')}
              variant="ghost"
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* User Info */}
        <View style={styles.userSection}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>{user.avatar}</Text>
          </View>
          
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            <Text style={styles.userPhone}>{user.phone}</Text>
            <Text style={styles.memberSince}>Member since {user.memberSince}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{user.totalOrders}</Text>
            <Text style={styles.statLabel}>Total Orders</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{user.rating}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>⭐</Text>
            <Text style={styles.statLabel}>Premium</Text>
          </View>
        </View>

        {/* Profile Options */}
        <View style={styles.optionsSection}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          {profileOptions.map((option) => (
            <Card
              key={option.id}
              style={styles.optionCard}
              onPress={() => handleOptionPress(option)}
            >
              <View style={styles.optionContent}>
                <View style={styles.optionLeft}>
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>{option.title}</Text>
                    <Text style={styles.optionDescription}>{option.description}</Text>
                  </View>
                </View>
                <Text style={styles.optionArrow}>→</Text>
              </View>
            </Card>
          ))}
        </View>

        {/* Support & Info */}
        <View style={styles.supportSection}>
          <Text style={styles.sectionTitle}>Support & Information</Text>
          
          <Card style={styles.optionCard} onPress={handleSupport}>
            <View style={styles.optionContent}>
              <View style={styles.optionLeft}>
                <Text style={styles.optionIcon}>📞</Text>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Customer Support</Text>
                  <Text style={styles.optionDescription}>Get help with your orders</Text>
                </View>
              </View>
              <Text style={styles.optionArrow}>→</Text>
            </View>
          </Card>
          
          <View style={styles.appInfo}>
            <Text style={styles.appInfoText}>FairFlow v1.1.0</Text>
            <Text style={styles.appInfoText}>© 2024 FairFlow Technologies</Text>
          </View>
        </View>

        {/* Logout */}
        <View style={styles.logoutSection}>
          <Button
            title="Logout"
            onPress={handleLogout}
            variant="outline"
            style={styles.logoutButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  
  scrollView: {
    flex: 1,
  },
  
  // Auth Screen Styles
  authContainer: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  
  authHeader: {
    alignItems: 'center',
    marginBottom: Spacing['4xl'],
  },
  
  authIcon: {
    fontSize: 64,
    marginBottom: Spacing.xl,
  },
  
  authTitle: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  
  authSubtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  
  authButtons: {
    marginBottom: Spacing['3xl'],
  },
  
  guestSection: {
    alignItems: 'center',
  },
  
  guestText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  
  // Profile Screen Styles
  userSection: {
    flexDirection: 'row',
    padding: Spacing.xl,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  
  avatar: {
    fontSize: 40,
  },
  
  userInfo: {
    flex: 1,
  },
  
  userName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  
  userEmail: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
    marginBottom: Spacing.xs,
  },
  
  userPhone: {
    fontSize: Typography.fontSize.base,
    color: Colors.white,
    opacity: 0.9,
    marginBottom: Spacing.xs,
  },
  
  memberSince: {
    fontSize: Typography.fontSize.sm,
    color: Colors.white,
    opacity: 0.7,
  },
  
  statsSection: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingVertical: Spacing.xl,
  },
  
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  
  statNumber: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  
  statLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  
  optionsSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  supportSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.backgroundSecondary,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  
  optionCard: {
    marginBottom: Spacing.md,
  },
  
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  optionIcon: {
    fontSize: 24,
    marginRight: Spacing.lg,
  },
  
  optionText: {
    flex: 1,
  },
  
  optionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  
  optionDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  
  optionArrow: {
    fontSize: 18,
    color: Colors.gray400,
  },
  
  appInfo: {
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  
  appInfoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  
  logoutSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
  },
  
  logoutButton: {
    borderColor: Colors.error,
  },
});

export default ProfileScreen;
