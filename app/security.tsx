import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

interface SecuritySettings {
  biometricEnabled: boolean;
  autoLockEnabled: boolean;
  autoLockTimeout: number; // minutes
  sessionTimeout: number; // minutes
  requirePasswordChange: boolean;
  twoFactorEnabled: boolean;
  loginNotifications: boolean;
  deviceTrustEnabled: boolean;
}

interface LoginSession {
  id: string;
  deviceName: string;
  location: string;
  timestamp: string;
  ipAddress: string;
  isCurrentSession: boolean;
}

export default function SecurityScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [settings, setSettings] = useState<SecuritySettings>({
    biometricEnabled: false,
    autoLockEnabled: true,
    autoLockTimeout: 5,
    sessionTimeout: 30,
    requirePasswordChange: false,
    twoFactorEnabled: false,
    loginNotifications: true,
    deviceTrustEnabled: true,
  });
  const [sessions, setSessions] = useState<LoginSession[]>([]);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [biometricSupported, setBiometricSupported] = useState(false);

  useEffect(() => {
    loadSecuritySettings();
    loadLoginSessions();
    checkBiometricSupport();
  }, []);

  const loadSecuritySettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('security_settings');
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading security settings:', error);
    }
  };

  const saveSecuritySettings = async (newSettings: SecuritySettings) => {
    try {
      await AsyncStorage.setItem('security_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving security settings:', error);
      Alert.alert('Error', 'Failed to save security settings');
    }
  };

  const loadLoginSessions = () => {
    // Mock login sessions data
    setSessions([
      {
        id: '1',
        deviceName: 'iPhone 15 Pro',
        location: 'New York, NY',
        timestamp: '2024-01-15 09:30 AM',
        ipAddress: '192.168.1.100',
        isCurrentSession: true,
      },
      {
        id: '2',
        deviceName: 'iPad Air',
        location: 'New York, NY',
        timestamp: '2024-01-14 02:15 PM',
        ipAddress: '192.168.1.101',
        isCurrentSession: false,
      },
      {
        id: '3',
        deviceName: 'Chrome Browser',
        location: 'Brooklyn, NY',
        timestamp: '2024-01-13 11:45 AM',
        ipAddress: '10.0.0.50',
        isCurrentSession: false,
      },
    ]);
  };

  const checkBiometricSupport = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricSupported(compatible && enrolled);
    } catch (error) {
      console.error('Error checking biometric support:', error);
      setBiometricSupported(false);
    }
  };

  const handleBiometricToggle = async (enabled: boolean) => {
    if (enabled && biometricSupported) {
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Enable biometric authentication',
          fallbackLabel: 'Use password',
        });
        
        if (result.success) {
          saveSecuritySettings({ ...settings, biometricEnabled: true });
        }
      } catch (error) {
        console.error('Biometric authentication error:', error);
        Alert.alert('Error', 'Failed to enable biometric authentication');
      }
    } else {
      saveSecuritySettings({ ...settings, biometricEnabled: false });
    }
  };

  const handlePasswordChange = () => {
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    
    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters long');
      return;
    }

    // In a real app, you would validate the current password and update it
    Alert.alert('Success', 'Password changed successfully');
    setShowPasswordModal(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const terminateSession = (sessionId: string) => {
    Alert.alert(
      'Terminate Session',
      'Are you sure you want to terminate this session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Terminate',
          style: 'destructive',
          onPress: () => {
            setSessions(sessions.filter(s => s.id !== sessionId));
            Alert.alert('Success', 'Session terminated successfully');
          }
        }
      ]
    );
  };

  const renderSecurityOption = (
    title: string,
    description: string,
    value: boolean,
    onToggle: (value: boolean) => void,
    icon: string,
    disabled: boolean = false
  ) => (
    <View style={[styles.optionContainer, disabled && styles.disabledOption]}>
      <View style={styles.optionIcon}>
        <Ionicons 
          name={icon as any} 
          size={24} 
          color={disabled ? theme.colors.text.tertiary : theme.colors.primary[500]} 
        />
      </View>
      <View style={styles.optionContent}>
        <Text style={[styles.optionTitle, disabled && styles.disabledText]}>
          {title}
        </Text>
        <Text style={styles.optionDescription}>
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        disabled={disabled}
        trackColor={{ 
          false: theme.colors.gray[300], 
          true: theme.colors.primary[200] 
        }}
        thumbColor={value ? theme.colors.primary[500] : theme.colors.gray[50]}
      />
    </View>
  );

  const renderSession = (session: LoginSession) => (
    <View key={session.id} style={styles.sessionItem}>
      <View style={styles.sessionInfo}>
        <View style={styles.sessionHeader}>
          <Text style={styles.sessionDevice}>{session.deviceName}</Text>
          {session.isCurrentSession && (
            <View style={styles.currentSessionBadge}>
              <Text style={styles.currentSessionText}>Current</Text>
            </View>
          )}
        </View>
        <Text style={styles.sessionLocation}>{session.location}</Text>
        <Text style={styles.sessionTime}>{session.timestamp}</Text>
        <Text style={styles.sessionIp}>IP: {session.ipAddress}</Text>
      </View>
      {!session.isCurrentSession && (
        <TouchableOpacity
          style={styles.terminateButton}
          onPress={() => terminateSession(session.id)}
        >
          <Ionicons name="close-circle" size={20} color={theme.colors.status.error} />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderPasswordModal = () => (
    <Modal
      visible={showPasswordModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowPasswordModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Change Password</Text>
          
          <TextInput
            style={styles.passwordInput}
            placeholder="Current Password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
          />
          
          <TextInput
            style={styles.passwordInput}
            placeholder="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
          
          <TextInput
            style={styles.passwordInput}
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />
          
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setShowPasswordModal(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveButton}
              onPress={handlePasswordChange}
            >
              <Text style={styles.modalSaveText}>Change Password</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Authentication</Text>
        <View style={styles.card}>
          {renderSecurityOption(
            'Biometric Authentication',
            biometricSupported 
              ? 'Use fingerprint or face recognition to unlock'
              : 'Biometric authentication not available on this device',
            settings.biometricEnabled,
            handleBiometricToggle,
            'finger-print',
            !biometricSupported
          )}
          
          {renderSecurityOption(
            'Two-Factor Authentication',
            'Add an extra layer of security to your account',
            settings.twoFactorEnabled,
            (value) => saveSecuritySettings({ ...settings, twoFactorEnabled: value }),
            'shield-checkmark'
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Session Management</Text>
        <View style={styles.card}>
          {renderSecurityOption(
            'Auto Lock',
            'Automatically lock the app when inactive',
            settings.autoLockEnabled,
            (value) => saveSecuritySettings({ ...settings, autoLockEnabled: value }),
            'lock-closed'
          )}
          
          {renderSecurityOption(
            'Login Notifications',
            'Get notified when someone signs into your account',
            settings.loginNotifications,
            (value) => saveSecuritySettings({ ...settings, loginNotifications: value }),
            'notifications'
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Password</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowPasswordModal(true)}
          >
            <Ionicons name="key" size={24} color={theme.colors.primary[500]} />
            <Text style={styles.actionButtonText}>Change Password</Text>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.text.tertiary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Sessions</Text>
        <View style={styles.card}>
          {sessions.map(renderSession)}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security Actions</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.dangerButton}>
            <Ionicons name="log-out" size={24} color={theme.colors.status.error} />
            <Text style={styles.dangerButtonText}>Sign Out All Devices</Text>
          </TouchableOpacity>
        </View>
      </View>

      {renderPasswordModal()}
    </ScrollView>
  );
}

const createStyles = (theme: any) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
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
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.secondary,
  },
  disabledOption: {
    opacity: 0.5,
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
    marginBottom: 2,
  },
  disabledText: {
    color: theme.colors.text.tertiary,
  },
  optionDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionButtonText: {
    fontSize: 16,
    color: theme.colors.text.primary,
    marginLeft: 12,
    flex: 1,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  dangerButtonText: {
    fontSize: 16,
    color: theme.colors.status.error,
    marginLeft: 12,
    fontWeight: '600',
  },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.secondary,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  sessionDevice: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  currentSessionBadge: {
    backgroundColor: theme.colors.status.success,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  currentSessionText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  sessionLocation: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  sessionTime: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  sessionIp: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
  terminateButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.background.modal,
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 20,
    textAlign: 'center',
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.secondary,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    alignItems: 'center',
  },
  modalCancelText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  modalSaveButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.button.primary,
    alignItems: 'center',
  },
  modalSaveText: {
    color: 'white',
    fontWeight: '600',
  },
});
