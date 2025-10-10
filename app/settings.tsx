import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from "react-native";
import { router } from "expo-router";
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
  Settings,
  Building,
  Grid,
  FileText,
  GitBranch,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/providers/AuthProvider";
import { useStorage } from "@/providers/StorageProvider";
import { HealthCheck } from "@/components/HealthCheck";
import { useTheme, useThemedStyles } from "@/providers/ThemeProvider";

export default function SettingsScreen() {
  const { user, setUser } = useAuth();
  const { removeItem } = useStorage();
  const { theme, isDark, toggleTheme } = useTheme();
  const styles = useThemedStyles(createStyles);

  const [soundEffects, setSoundEffects] = React.useState(true);
  const [autoSync, setAutoSync] = React.useState(true);
  const [batterySaver, setBatterySaver] = React.useState(false);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await removeItem("auth_token");
          await removeItem("user_data");
          setUser(null);
          router.replace("/login");
        },
      },
    ]);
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
      title: "Account",
      items: [
        {
          icon: User,
          label: "Profile",
          value: user?.name || "John Driver",
          onPress: () => {
            console.log("🔍 Profile button pressed - navigating to /profile");
            try {
              router.push("/profile");
              console.log("✅ Profile navigation successful");
            } catch (error) {
              console.error("❌ Profile navigation failed:", error);
              Alert.alert("Navigation Error", "Failed to open profile screen");
            }
          },
        },
        {
          icon: Shield,
          label: "Security",
          value: "Password & PIN",
          onPress: () => router.push("/security"),
        },
      ],
    },
    {
      title: "Driver Tools",
      items: [
        {
          icon: Bell,
          label: "Notifications",
          value: "Manage alerts & settings",
          onPress: () => router.push("/notifications"),
        },
        {
          icon: WifiOff,
          label: "Offline Sync",
          value: "Manage offline data",
          onPress: () => router.push("/offline-sync"),
        },
        {
          icon: Truck,
          label: "Vehicle Inspection",
          value: "Pre-trip safety check",
          onPress: () => router.push("/vehicle-inspection"),
        },
        {
          icon: Search,
          label: "Package Search",
          value: "Find packages in route",
          onPress: () => router.push("/package-search"),
        },
        {
          icon: HelpCircle,
          label: "Help & Support",
          value: "Get help & contact support",
          onPress: () => router.push("/help-support"),
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          icon: Volume2,
          label: "Sound Effects",
          toggle: true,
          value: soundEffects,
          onValueChange: setSoundEffects,
        },
        {
          icon: Moon,
          label: "Theme Settings",
          value: isDark ? "Dark Mode" : "Light Mode",
          onPress: () => router.push("/theme-settings"),
        },
      ],
    },
    {
      title: "Device & Location",
      items: [
        {
          icon: MapPin,
          label: "Location Services",
          value: "GPS & tracking settings",
          onPress: () =>
            Alert.alert("Location", "Location settings coming soon"),
        },
        {
          icon: Smartphone,
          label: "Device Settings",
          value: "Scanner & hardware",
          onPress: () => Alert.alert("Device", "Device settings coming soon"),
        },
      ],
    },
    {
      title: "Data & Performance",
      items: [
        {
          icon: Wifi,
          label: "Auto-Sync",
          toggle: true,
          value: autoSync,
          onValueChange: setAutoSync,
        },
        {
          icon: Battery,
          label: "Battery Saver",
          toggle: true,
          value: batterySaver,
          onValueChange: setBatterySaver,
        },
      ],
    },
    {
      title: "Business Management",
      items: [
        {
          icon: Settings,
          label: "Admin CRUD",
          value: "Manage entities",
          onPress: () => router.push("/admin-crud"),
        },
        {
          icon: Building,
          label: "Business Config",
          value: "Configure businesses",
          onPress: () => router.push("/business-config"),
        },
        {
          icon: Grid,
          label: "Department Features",
          value: "Role-based features",
          onPress: () => router.push("/department-features"),
        },
        {
          icon: FileText,
          label: "Business Registration",
          value: "Register new business",
          onPress: () => router.push("/business-registration"),
        },
        {
          icon: GitBranch,
          label: "Flow Builder",
          value: "Custom workflows",
          onPress: () => router.push("/flow-builder"),
        },
        {
          icon: MapPin,
          label: "Service Zones",
          value: "Coverage areas",
          onPress: () => router.push("/service-zones"),
        },
        {
          icon: GitBranch,
          label: "Logistics Lifecycle",
          value: "Complete feature overview",
          onPress: () => router.push("/logistics-lifecycle"),
        },
      ],
    },
    {
      title: "Admin Tools",
      items: [
        {
          icon: Sliders,
          label: "Algorithm Weights",
          value: "Configure optimization",
          onPress: () => router.push("/admin-weights"),
        },
        {
          icon: FlaskConical,
          label: "A/B Testing",
          value: "Manage experiments",
          onPress: () => router.push("/admin-experiments"),
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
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
                      itemIndex < section.items.length - 1 &&
                        styles.settingItemBorder,
                    ]}
                    onPress={item.onPress}
                    disabled={!!item.toggle}
                  >
                    <View style={styles.settingLeft}>
                      <View style={styles.iconContainer}>
                        <Icon size={20} color={theme.colors.primary[500]} />
                      </View>
                      <Text style={styles.settingLabel}>{item.label}</Text>
                    </View>

                    {item.toggle ? (
                      <Switch
                        value={item.value}
                        onValueChange={item.onValueChange}
                        trackColor={{
                          false: theme.colors.gray[300],
                          true: theme.colors.primary[200]
                        }}
                        thumbColor={item.value ? theme.colors.primary[500] : theme.colors.gray[50]}
                      />
                    ) : (
                      <View style={styles.settingRight}>
                        <Text style={styles.settingValue}>{item.value}</Text>
                        <ChevronRight size={20} color={theme.colors.text.tertiary} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color={theme.colors.status.error} />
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

const createStyles = (theme: any) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    marginLeft: 20,
    marginBottom: 8,
  },
  sectionContent: {
    backgroundColor: theme.colors.background.card,
    marginHorizontal: 20,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.secondary,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: theme.colors.primary[100],
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  settingRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.background.card,
    marginHorizontal: 20,
    marginTop: 30,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.status.error,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.status.error,
  },
  footer: {
    alignItems: "center",
    marginTop: 30,
    paddingBottom: 20,
  },
  version: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  copyright: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  healthSection: {
    marginHorizontal: 20,
    marginTop: 10,
  },
});
