import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Switch, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const SettingsScreen = ({ navigation }) => {
  const [settings, setSettings] = useState({
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    locationServices: true,
    darkMode: false,
    biometricAuth: true,
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', onPress: () => Alert.alert('Cache Cleared', 'App cache has been cleared.') }
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'This will reset all settings to default values. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSettings({
              pushNotifications: true,
              emailNotifications: true,
              smsNotifications: false,
              locationServices: true,
              darkMode: false,
              biometricAuth: true,
            });
            Alert.alert('Settings Reset', 'All settings have been reset to default values.');
          }
        }
      ]
    );
  };

  const SettingRow = ({ title, description, value, onValueChange, icon }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <Text style={styles.settingIcon}>{icon}</Text>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>{title}</Text>
          {description && (
            <Text style={styles.settingDescription}>{description}</Text>
          )}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.gray300, true: Colors.primary + '40' }}
        thumbColor={value ? Colors.primary : Colors.gray500}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>
            Customize your app experience and preferences
          </Text>

          {/* Notifications */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notifications</Text>
            <Card style={styles.sectionCard}>
              <SettingRow
                title="Push Notifications"
                description="Receive order updates and promotions"
                value={settings.pushNotifications}
                onValueChange={(value) => handleSettingChange('pushNotifications', value)}
                icon="🔔"
              />
              
              <SettingRow
                title="Email Notifications"
                description="Get receipts and important updates via email"
                value={settings.emailNotifications}
                onValueChange={(value) => handleSettingChange('emailNotifications', value)}
                icon="📧"
              />
              
              <SettingRow
                title="SMS Notifications"
                description="Receive text messages for urgent updates"
                value={settings.smsNotifications}
                onValueChange={(value) => handleSettingChange('smsNotifications', value)}
                icon="💬"
              />
            </Card>
          </View>

          {/* Privacy & Security */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Privacy & Security</Text>
            <Card style={styles.sectionCard}>
              <SettingRow
                title="Location Services"
                description="Allow app to access your location for better service"
                value={settings.locationServices}
                onValueChange={(value) => handleSettingChange('locationServices', value)}
                icon="📍"
              />
              
              <SettingRow
                title="Biometric Authentication"
                description="Use fingerprint or face ID for secure login"
                value={settings.biometricAuth}
                onValueChange={(value) => handleSettingChange('biometricAuth', value)}
                icon="🔐"
              />
            </Card>
          </View>

          {/* App Preferences */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App Preferences</Text>
            <Card style={styles.sectionCard}>
              <SettingRow
                title="Dark Mode"
                description="Use dark theme for better viewing in low light"
                value={settings.darkMode}
                onValueChange={(value) => handleSettingChange('darkMode', value)}
                icon="🌙"
              />
            </Card>
          </View>

          {/* Data & Storage */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data & Storage</Text>
            <Card style={styles.sectionCard}>
              <View style={styles.actionRow}>
                <View style={styles.actionLeft}>
                  <Text style={styles.actionIcon}>🗑️</Text>
                  <View style={styles.actionInfo}>
                    <Text style={styles.actionTitle}>Clear Cache</Text>
                    <Text style={styles.actionDescription}>Free up storage space</Text>
                  </View>
                </View>
                <Button
                  title="Clear"
                  onPress={handleClearCache}
                  variant="outline"
                  size="small"
                />
              </View>
            </Card>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Card style={styles.aboutCard}>
              <View style={styles.aboutRow}>
                <Text style={styles.aboutLabel}>App Version:</Text>
                <Text style={styles.aboutValue}>1.1.0</Text>
              </View>
              
              <View style={styles.aboutRow}>
                <Text style={styles.aboutLabel}>Build Number:</Text>
                <Text style={styles.aboutValue}>1</Text>
              </View>
              
              <View style={styles.aboutRow}>
                <Text style={styles.aboutLabel}>Last Updated:</Text>
                <Text style={styles.aboutValue}>January 2024</Text>
              </View>
            </Card>
          </View>

          {/* Reset Settings */}
          <View style={styles.resetSection}>
            <Button
              title="Reset All Settings"
              onPress={handleResetSettings}
              variant="outline"
              style={styles.resetButton}
              fullWidth
            />
          </View>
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
  content: {
    padding: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  sectionCard: {
    paddingVertical: Spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 20,
    marginRight: Spacing.lg,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  settingDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionIcon: {
    fontSize: 20,
    marginRight: Spacing.lg,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  actionDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  aboutCard: {
    backgroundColor: Colors.backgroundSecondary,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  aboutLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
  aboutValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  resetSection: {
    marginTop: Spacing.xl,
    paddingTop: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  resetButton: {
    borderColor: Colors.error,
  },
});

export default SettingsScreen;
