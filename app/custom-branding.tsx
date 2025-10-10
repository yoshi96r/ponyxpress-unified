import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  TextInput,
  Image,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface BrandingConfig {
  companyName: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  faviconUrl: string;
  customDomain: string;
  emailSignature: string;
  footerText: string;
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  whiteLabel: boolean;
  customCss: string;
}

export default function CustomBrandingScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [brandingConfig, setBrandingConfig] = useState<BrandingConfig>({
    companyName: 'FairFlow',
    tagline: 'Fast, Reliable, Everywhere',
    primaryColor: '#007AFF',
    secondaryColor: '#5856D6',
    accentColor: '#FF9500',
    logoUrl: 'https://example.com/logo.png',
    faviconUrl: 'https://example.com/favicon.ico',
    customDomain: 'delivery.yourcompany.com',
    emailSignature: 'Best regards,\nThe FairFlow Team',
    footerText: '© 2024 FairFlow. All rights reserved.',
    socialMedia: {
      facebook: 'https://facebook.com/fairflow',
      twitter: 'https://twitter.com/fairflow',
      instagram: 'https://instagram.com/fairflow',
      linkedin: 'https://linkedin.com/company/fairflow'
    },
    whiteLabel: false,
    customCss: ''
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadBrandingConfig();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadBrandingConfig = () => {
    // Mock data - replace with actual API call
    setLoading(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setBrandingConfig(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };

  const handleSocialMediaChange = (platform: string, value: string) => {
    setBrandingConfig(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [platform]: value
      }
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    Alert.alert(
      'Save Changes',
      'Are you sure you want to save the branding changes?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => {
          // Save to API
          setHasChanges(false);
          Alert.alert('Success', 'Branding configuration saved successfully.');
        }}
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      'Reset to Default',
      'This will reset all branding to default values. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => {
          // Reset to default values
          loadBrandingConfig();
          setHasChanges(false);
          Alert.alert('Reset Complete', 'Branding has been reset to default values.');
        }}
      ]
    );
  };

  const handlePreview = () => {
    Alert.alert('Preview', 'Branding preview functionality would be implemented here.');
  };

  const colorPresets = [
    { name: 'Blue', primary: '#007AFF', secondary: '#5856D6', accent: '#FF9500' },
    { name: 'Green', primary: '#10B981', secondary: '#059669', accent: '#F59E0B' },
    { name: 'Purple', primary: '#8B5CF6', secondary: '#7C3AED', accent: '#EC4899' },
    { name: 'Red', primary: '#EF4444', secondary: '#DC2626', accent: '#F97316' },
    { name: 'Teal', primary: '#14B8A6', secondary: '#0D9488', accent: '#06B6D4' },
  ];

  if (!permissionService.hasPermission('branding_management') && !permissionService.hasPermission('admin')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="color-palette-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access branding configuration.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Custom Branding</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handlePreview} style={styles.previewButton}>
            <Ionicons name="eye" size={20} color="#007AFF" />
          </TouchableOpacity>
          {hasChanges && (
            <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
              <Ionicons name="checkmark" size={20} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Company Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Company Name</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.companyName}
              onChangeText={(value) => handleInputChange('companyName', value)}
              placeholder="Enter company name"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tagline</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.tagline}
              onChangeText={(value) => handleInputChange('tagline', value)}
              placeholder="Enter company tagline"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Custom Domain</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.customDomain}
              onChangeText={(value) => handleInputChange('customDomain', value)}
              placeholder="delivery.yourcompany.com"
              placeholderTextColor={theme.colors.text.secondary}
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Color Scheme */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color Scheme</Text>
          
          <View style={styles.colorPresets}>
            <Text style={styles.inputLabel}>Quick Presets</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetScroll}>
              {colorPresets.map((preset, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.colorPreset}
                  onPress={() => {
                    handleInputChange('primaryColor', preset.primary);
                    handleInputChange('secondaryColor', preset.secondary);
                    handleInputChange('accentColor', preset.accent);
                  }}
                >
                  <View style={[styles.colorSwatch, { backgroundColor: preset.primary }]} />
                  <Text style={styles.presetName}>{preset.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.colorInputs}>
            <View style={styles.colorInputGroup}>
              <Text style={styles.inputLabel}>Primary Color</Text>
              <View style={styles.colorInputContainer}>
                <View style={[styles.colorPreview, { backgroundColor: brandingConfig.primaryColor }]} />
                <TextInput
                  style={styles.colorInput}
                  value={brandingConfig.primaryColor}
                  onChangeText={(value) => handleInputChange('primaryColor', value)}
                  placeholder="#007AFF"
                  placeholderTextColor={theme.colors.text.secondary}
                />
              </View>
            </View>

            <View style={styles.colorInputGroup}>
              <Text style={styles.inputLabel}>Secondary Color</Text>
              <View style={styles.colorInputContainer}>
                <View style={[styles.colorPreview, { backgroundColor: brandingConfig.secondaryColor }]} />
                <TextInput
                  style={styles.colorInput}
                  value={brandingConfig.secondaryColor}
                  onChangeText={(value) => handleInputChange('secondaryColor', value)}
                  placeholder="#5856D6"
                  placeholderTextColor={theme.colors.text.secondary}
                />
              </View>
            </View>

            <View style={styles.colorInputGroup}>
              <Text style={styles.inputLabel}>Accent Color</Text>
              <View style={styles.colorInputContainer}>
                <View style={[styles.colorPreview, { backgroundColor: brandingConfig.accentColor }]} />
                <TextInput
                  style={styles.colorInput}
                  value={brandingConfig.accentColor}
                  onChangeText={(value) => handleInputChange('accentColor', value)}
                  placeholder="#FF9500"
                  placeholderTextColor={theme.colors.text.secondary}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Logo & Assets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Logo & Assets</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Logo URL</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.logoUrl}
              onChangeText={(value) => handleInputChange('logoUrl', value)}
              placeholder="https://example.com/logo.png"
              placeholderTextColor={theme.colors.text.secondary}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Favicon URL</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.faviconUrl}
              onChangeText={(value) => handleInputChange('faviconUrl', value)}
              placeholder="https://example.com/favicon.ico"
              placeholderTextColor={theme.colors.text.secondary}
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Social Media */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Social Media Links</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Facebook</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.socialMedia.facebook}
              onChangeText={(value) => handleSocialMediaChange('facebook', value)}
              placeholder="https://facebook.com/yourcompany"
              placeholderTextColor={theme.colors.text.secondary}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Twitter</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.socialMedia.twitter}
              onChangeText={(value) => handleSocialMediaChange('twitter', value)}
              placeholder="https://twitter.com/yourcompany"
              placeholderTextColor={theme.colors.text.secondary}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Instagram</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.socialMedia.instagram}
              onChangeText={(value) => handleSocialMediaChange('instagram', value)}
              placeholder="https://instagram.com/yourcompany"
              placeholderTextColor={theme.colors.text.secondary}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>LinkedIn</Text>
            <TextInput
              style={styles.textInput}
              value={brandingConfig.socialMedia.linkedin}
              onChangeText={(value) => handleSocialMediaChange('linkedin', value)}
              placeholder="https://linkedin.com/company/yourcompany"
              placeholderTextColor={theme.colors.text.secondary}
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* White Label Option */}
        <View style={styles.section}>
          <View style={styles.switchContainer}>
            <View style={styles.switchInfo}>
              <Text style={styles.switchLabel}>White Label Mode</Text>
              <Text style={styles.switchDescription}>
                Remove FairFlow branding and use only your company branding
              </Text>
            </View>
            <Switch
              value={brandingConfig.whiteLabel}
              onValueChange={(value) => {
                setBrandingConfig(prev => ({ ...prev, whiteLabel: value }));
                setHasChanges(true);
              }}
              trackColor={{ false: theme.colors.border, true: '#007AFF' }}
              thumbColor={brandingConfig.whiteLabel ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Footer */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Footer & Legal</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Footer Text</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={brandingConfig.footerText}
              onChangeText={(value) => handleInputChange('footerText', value)}
              placeholder="© 2024 Your Company. All rights reserved."
              placeholderTextColor={theme.colors.text.secondary}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Signature</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={brandingConfig.emailSignature}
              onChangeText={(value) => handleInputChange('emailSignature', value)}
              placeholder="Best regards,&#10;The Team"
              placeholderTextColor={theme.colors.text.secondary}
              multiline
              numberOfLines={4}
            />
          </View>
        </View>

        {/* Reset Button */}
        <View style={styles.section}>
          <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
            <Ionicons name="refresh" size={20} color="#EF4444" />
            <Text style={styles.resetButtonText}>Reset to Default</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewButton: {
    padding: 8,
    marginRight: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  colorPresets: {
    marginBottom: 16,
  },
  presetScroll: {
    marginTop: 8,
  },
  colorPreset: {
    alignItems: 'center',
    marginRight: 16,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 4,
  },
  presetName: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  colorInputs: {
    gap: 12,
  },
  colorInputGroup: {
    marginBottom: 12,
  },
  colorInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorPreview: {
    width: 32,
    height: 32,
    borderRadius: 6,
    marginRight: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  colorInput: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
  },
  switchInfo: {
    flex: 1,
    marginRight: 16,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background.secondary,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  resetButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
