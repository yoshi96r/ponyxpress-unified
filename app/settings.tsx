import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { 
  User, 
  Bell, 
  Volume2, 
  Wifi, 
  Battery, 
  LogOut,
  ChevronRight,
  Moon,
  Shield,
  Sliders,
  FlaskConical,
  Truck,
  Search,
  WifiOff,
  HelpCircle,
  MapPin,
  Smartphone,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/AuthProvider';
import { useStorage } from '@/providers/StorageProvider';
import { HealthCheck } from '@/components/HealthCheck';

export default function SettingsScreen() {
  const { user, setUser } = useAuth();
  const { removeItem } = useStorage();

  const [soundEffects, setSoundEffects] = React.useState(true);
  const [autoSync, setAutoSync] = React.useState(true);
  const [batterySaver, setBatterySaver] = React.useState(false);
  const [darkMode, setDarkMode] = React.useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await removeItem('auth_token');
            await removeItem('user_data');
            setUser(null);
            router.replace('/login');
          },
        },
      ]
    );
  };

  interface SettingItemWithPress {
    icon: typeof User;
    label: string;
    value: string;
    onPress: () => void;
    toggle?: never;
    onValueChange?: never;
  }

  interface SettingItemWithToggle {
    icon: typeof User;
    label: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    toggle: true;
    onPress?: never;
  }

  type SettingItem = SettingItemWithPress | SettingItemWithToggle;

  const settingsSections: { title: string; items: SettingItem[] }[] = [
    {
      title: 'Account',
      items: [
        {
          icon: User,
          label: 'Profile',
          value: user?.name || 'John Driver',
          onPress: () => Alert.alert('Profile', 'Profile editing coming soon'),
        },
        {
          icon: Shield,
          label: 'Security',
          value: 'Password & PIN',
          onPress: () => Alert.alert('Security', 'Security settings coming soon'),
        },
      ],
    },
    {
      title: 'Driver Tools',
      items: [
        {
          icon: Bell,
          label: 'Notifications',
          value: 'Manage alerts & settings',
          onPress: () => router.push('/notifications'),
        },
        {
          icon: WifiOff,
          label: 'Offline Sync',
          value: 'Manage offline data',
          onPress: () => router.push('/offline-sync'),
        },
        {
          icon: Truck,
          label: 'Vehicle Inspection',
          value: 'Pre-trip safety check',
          onPress: () => router.push('/vehicle-inspection'),
        },
        {
          icon: Search,
          label: 'Package Search',
          value: 'Find packages in route',
          onPress: () => router.push('/package-search'),
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          value: 'Get help & contact support',
          onPress: () => router.push('/help-support'),
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: Volume2,
          label: 'Sound Effects',
          toggle: true,
          value: soundEffects,
          onValueChange: setSoundEffects,
        },
        {
          icon: Moon,
          label: 'Dark Mode',
          toggle: true,
          value: darkMode,
          onValueChange: setDarkMode,
        },
      ],
    },
    {
      title: 'Device & Location',
      items: [
        {
          icon: MapPin,
          label: 'Location Services',
          value: 'GPS & tracking settings',
          onPress: () => Alert.alert('Location', 'Location settings coming soon'),
        },
        {
          icon: Smartphone,
          label: 'Device Settings',
          value: 'Scanner & hardware',
          onPress: () => Alert.alert('Device', 'Device settings coming soon'),
        },
      ],
    },
    {
      title: 'Data & Performance',
      items: [
        {
          icon: Wifi,
          label: 'Auto-Sync',
          toggle: true,
          value: autoSync,
          onValueChange: setAutoSync,
        },
        {
          icon: Battery,
          label: 'Battery Saver',
          toggle: true,
          value: batterySaver,
          onValueChange: setBatterySaver,
        },
      ],
    },
    {
      title: 'Admin Tools',
      items: [
        {
          icon: Sliders,
          label: 'Algorithm Weights',
          value: 'Configure optimization',
          onPress: () => router.push('/admin-weights'),
        },
        {
          icon: FlaskConical,
          label: 'A/B Testing',
          value: 'Manage experiments',
          onPress: () => router.push('/admin-experiments'),
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.healthSection}>
          <HealthCheck />
        </View>
        {settingsSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <TouchableOpacity
                    key={itemIndex}
                    style={[
                      styles.settingItem,
                      itemIndex < section.items.length - 1 && styles.settingItemBorder,
                    ]}
                    onPress={item.onPress}
                    disabled={!!item.toggle}
                  >
                    <View style={styles.settingLeft}>
                      <View style={styles.iconContainer}>
                        <Icon size={20} color="#003F87" />
                      </View>
                      <Text style={styles.settingLabel}>{item.label}</Text>
                    </View>
                    
                    {item.toggle ? (
                      <Switch
                        value={item.value}
                        onValueChange={item.onValueChange}
                        trackColor={{ false: '#ddd', true: '#003F87' }}
                        thumbColor="#fff"
                      />
                    ) : (
                      <View style={styles.settingRight}>
                        <Text style={styles.settingValue}>{item.value}</Text>
                        <ChevronRight size={20} color="#999" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <LogOut size={20} color="#FF3B30" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.version}>Version 1.0.0</Text>
          <Text style={styles.copyright}>© 2025 USPS</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginLeft: 20,
    marginBottom: 8,
  },
  sectionContent: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E8F1FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    color: '#999',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 30,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingBottom: 20,
  },
  version: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  copyright: {
    fontSize: 12,
    color: '#999',
  },
  healthSection: {
    marginHorizontal: 20,
    marginTop: 10,
  },
});