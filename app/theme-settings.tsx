import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';

export default function ThemeSettings() {
  const { theme, themeMode, isDark, toggleTheme, setTheme } = useTheme();
  const styles = useThemedStyles(createStyles);

  const handleThemeChange = (mode: 'light' | 'dark' | 'auto') => {
    if (mode === 'auto') {
      // For auto mode, we'll follow system preference
      Alert.alert(
        'Auto Theme',
        'This will follow your device\'s system theme setting.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Enable', 
            onPress: () => {
              // Clear saved preference to follow system
              setTheme('light'); // This will be overridden by system detection
            }
          }
        ]
      );
    } else {
      setTheme(mode);
    }
  };

  const renderThemeOption = (
    mode: 'light' | 'dark' | 'auto',
    title: string,
    description: string,
    icon: string
  ) => {
    const isSelected = themeMode === mode;
    
    return (
      <TouchableOpacity
        style={[styles.optionCard, isSelected && styles.selectedOption]}
        onPress={() => handleThemeChange(mode)}
      >
        <View style={styles.optionHeader}>
          <View style={styles.optionIcon}>
            <Ionicons 
              name={icon as any} 
              size={24} 
              color={isSelected ? theme.colors.primary[500] : theme.colors.text.secondary} 
            />
          </View>
          <View style={styles.optionContent}>
            <Text style={[styles.optionTitle, isSelected && styles.selectedText]}>
              {title}
            </Text>
            <Text style={styles.optionDescription}>
              {description}
            </Text>
          </View>
          <View style={styles.optionIndicator}>
            {isSelected && (
              <Ionicons 
                name="checkmark-circle" 
                size={20} 
                color={theme.colors.primary[500]} 
              />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderQuickToggle = () => (
    <View style={styles.quickToggleCard}>
      <View style={styles.quickToggleHeader}>
        <Ionicons 
          name={isDark ? "moon" : "sunny"} 
          size={24} 
          color={theme.colors.primary[500]} 
        />
        <Text style={styles.quickToggleTitle}>
          {isDark ? 'Dark Mode' : 'Light Mode'}
        </Text>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ 
            false: theme.colors.gray[300], 
            true: theme.colors.primary[200] 
          }}
          thumbColor={isDark ? theme.colors.primary[500] : theme.colors.gray[50]}
        />
      </View>
      <Text style={styles.quickToggleDescription}>
        Quickly switch between light and dark themes
      </Text>
    </View>
  );

  const renderPreview = () => (
    <View style={styles.previewCard}>
      <Text style={styles.previewTitle}>Theme Preview</Text>
      <View style={styles.previewContent}>
        <View style={styles.previewHeader}>
          <Text style={styles.previewHeaderText}>Sample Header</Text>
        </View>
        <View style={styles.previewBody}>
          <Text style={styles.previewPrimaryText}>Primary Text</Text>
          <Text style={styles.previewSecondaryText}>Secondary Text</Text>
          <View style={styles.previewButton}>
            <Text style={styles.previewButtonText}>Button</Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Theme Settings</Text>
      </View>

      <View style={styles.content}>
        {renderQuickToggle()}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Theme Options</Text>
          {renderThemeOption(
            'light',
            'Light Theme',
            'Clean and bright interface for daytime use',
            'sunny'
          )}
          {renderThemeOption(
            'dark',
            'Dark Theme',
            'Easy on the eyes for low-light environments',
            'moon'
          )}
          {renderThemeOption(
            'auto',
            'Auto Theme',
            'Automatically follows your device settings',
            'phone-portrait'
          )}
        </View>

        {renderPreview()}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Themes</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              Themes help reduce eye strain and improve readability in different lighting conditions. 
              Dark themes can also help save battery life on OLED displays.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: any) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    backgroundColor: theme.colors.primary[500],
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  quickToggleCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickToggleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickToggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
    marginLeft: 12,
  },
  quickToggleDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  optionCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: theme.colors.border.secondary,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedOption: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    marginRight: 12,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  selectedText: {
    color: theme.colors.primary[500],
  },
  optionDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  optionIndicator: {
    width: 24,
    alignItems: 'center',
  },
  previewCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  previewContent: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  previewHeader: {
    backgroundColor: theme.colors.primary[500],
    padding: 12,
  },
  previewHeaderText: {
    color: 'white',
    fontWeight: '600',
  },
  previewBody: {
    backgroundColor: theme.colors.background.secondary,
    padding: 12,
  },
  previewPrimaryText: {
    fontSize: 16,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  previewSecondaryText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  previewButton: {
    backgroundColor: theme.colors.button.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  previewButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary[500],
  },
  infoText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
});
