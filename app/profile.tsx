import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Switch,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  employeeId: string;
  phone?: string;
  department?: string;
  startDate?: string;
  avatar?: string;
  preferences: {
    notifications: boolean;
    darkMode: boolean;
    language: string;
    autoSync: boolean;
  };
}

export default function ProfileScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("🔍 ProfileScreen mounted - starting to load profile");
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      console.log("🔍 Loading profile data...");
      const currentUser = await permissionService.getCurrentUser();
      console.log("🔍 Current user from permission service:", currentUser);

      if (currentUser) {
        // Load additional profile data from storage
        const savedProfile = await AsyncStorage.getItem(`profile_${currentUser.id}`);
        const profileData = savedProfile ? JSON.parse(savedProfile) : {};
        console.log("🔍 Saved profile data:", profileData);

        const newProfile = {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role,
          employeeId: currentUser.id,
          phone: profileData.phone || '',
          department: profileData.department || 'Operations',
          startDate: profileData.startDate || '2024-01-01',
          avatar: profileData.avatar,
          preferences: {
            notifications: profileData.preferences?.notifications ?? true,
            darkMode: isDark,
            language: profileData.preferences?.language || 'English',
            autoSync: profileData.preferences?.autoSync ?? true,
          }
        };

        console.log("✅ Profile loaded successfully:", newProfile);
        setProfile(newProfile);
      } else {
        console.log("❌ No current user found");
      }
    } catch (error) {
      console.error('❌ Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!profile) return;
    
    try {
      await AsyncStorage.setItem(`profile_${profile.id}`, JSON.stringify(profile));
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  const updatePreference = (key: keyof UserProfile['preferences'], value: any) => {
    if (!profile) return;
    
    setProfile({
      ...profile,
      preferences: {
        ...profile.preferences,
        [key]: value
      }
    });

    // Handle special cases
    if (key === 'darkMode' && value !== isDark) {
      toggleTheme();
    }
  };

  const renderProfileHeader = () => (
    <View style={styles.headerCard}>
      <View style={styles.avatarContainer}>
        {profile?.avatar ? (
          <Image source={{ uri: profile.avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={40} color={theme.colors.text.secondary} />
          </View>
        )}
        <TouchableOpacity style={styles.editAvatarButton}>
          <Ionicons name="camera" size={16} color="white" />
        </TouchableOpacity>
      </View>
      <View style={styles.profileInfo}>
        <Text style={styles.profileName}>{profile?.name}</Text>
        <Text style={styles.profileRole}>{permissionService.getRoleDisplayName()}</Text>
        <Text style={styles.profileEmail}>{profile?.email}</Text>
      </View>
      <TouchableOpacity 
        style={styles.editButton}
        onPress={() => setIsEditing(!isEditing)}
      >
        <Ionicons 
          name={isEditing ? "checkmark" : "pencil"} 
          size={20} 
          color={theme.colors.primary[500]} 
        />
      </TouchableOpacity>
    </View>
  );

  const renderProfileField = (
    label: string,
    value: string,
    key: keyof UserProfile,
    editable: boolean = true
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {isEditing && editable ? (
        <TextInput
          style={styles.fieldInput}
          value={value}
          onChangeText={(text) => setProfile(prev => prev ? { ...prev, [key]: text } : null)}
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      ) : (
        <Text style={styles.fieldValue}>{value || 'Not set'}</Text>
      )}
    </View>
  );

  const renderPreferenceSwitch = (
    label: string,
    description: string,
    key: keyof UserProfile['preferences'],
    value: boolean
  ) => (
    <View style={styles.preferenceContainer}>
      <View style={styles.preferenceInfo}>
        <Text style={styles.preferenceLabel}>{label}</Text>
        <Text style={styles.preferenceDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={(newValue) => updatePreference(key, newValue)}
        trackColor={{ 
          false: theme.colors.gray[300], 
          true: theme.colors.primary[200] 
        }}
        thumbColor={value ? theme.colors.primary[500] : theme.colors.gray[50]}
      />
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionGrid}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/theme-settings')}
        >
          <Ionicons name="color-palette" size={24} color={theme.colors.primary[500]} />
          <Text style={styles.actionText}>Theme Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/notification-settings')}
        >
          <Ionicons name="notifications" size={24} color={theme.colors.primary[500]} />
          <Text style={styles.actionText}>Notifications</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/security')}
        >
          <Ionicons name="shield-checkmark" size={24} color={theme.colors.primary[500]} />
          <Text style={styles.actionText}>Security</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/help-support')}
        >
          <Ionicons name="help-circle" size={24} color={theme.colors.primary[500]} />
          <Text style={styles.actionText}>Help & Support</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load profile</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadProfile}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {renderProfileHeader()}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.card}>
          {renderProfileField('Full Name', profile.name, 'name')}
          {renderProfileField('Email', profile.email, 'email', false)}
          {renderProfileField('Phone', profile.phone || '', 'phone')}
          {renderProfileField('Employee ID', profile.employeeId, 'employeeId', false)}
          {renderProfileField('Department', profile.department || '', 'department')}
          {renderProfileField('Start Date', profile.startDate || '', 'startDate')}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          {renderPreferenceSwitch(
            'Push Notifications',
            'Receive notifications for deliveries and updates',
            'notifications',
            profile.preferences.notifications
          )}
          {renderPreferenceSwitch(
            'Dark Mode',
            'Use dark theme for better visibility in low light',
            'darkMode',
            profile.preferences.darkMode
          )}
          {renderPreferenceSwitch(
            'Auto Sync',
            'Automatically sync data when connected',
            'autoSync',
            profile.preferences.autoSync
          )}
        </View>
      </View>

      {renderQuickActions()}

      {isEditing && (
        <View style={styles.saveButtonContainer}>
          <TouchableOpacity style={styles.saveButton} onPress={saveProfile}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={() => {
              setIsEditing(false);
              loadProfile(); // Reset changes
            }}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const createStyles = (theme: any) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: theme.colors.status.error,
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: theme.colors.button.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: 'white',
    fontWeight: '600',
  },
  headerCard: {
    backgroundColor: theme.colors.background.card,
    margin: 16,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: theme.colors.primary[500],
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 14,
    color: theme.colors.primary[500],
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  editButton: {
    padding: 8,
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  card: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  fieldInput: {
    fontSize: 16,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.background.secondary,
  },
  preferenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.secondary,
  },
  preferenceInfo: {
    flex: 1,
  },
  preferenceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  preferenceDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginTop: 8,
    textAlign: 'center',
  },
  saveButtonContainer: {
    margin: 16,
    gap: 12,
  },
  saveButton: {
    backgroundColor: theme.colors.button.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  cancelButtonText: {
    color: theme.colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
