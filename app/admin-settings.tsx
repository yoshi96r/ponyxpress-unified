import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from "react-native";
import {
  Settings,
  Globe,
  Bell,
  Shield,
  Database,
  Truck,
  Users,
  MapPin,
  Clock,
  Zap,
  Mail,
  Phone,
  Save,
  RotateCcw,
  Download,
  Upload,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SystemSetting {
  id: string;
  name: string;
  description: string;
  type: "boolean" | "text" | "number" | "select";
  value: any;
  options?: string[];
  category:
    | "general"
    | "notifications"
    | "security"
    | "performance"
    | "integration";
}

export default function AdminSettingsScreen() {
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState<
    "general" | "notifications" | "security" | "performance" | "integration"
  >("general");
  const [hasChanges, setHasChanges] = useState(false);

  const [settings, setSettings] = useState<SystemSetting[]>([
    // General Settings
    {
      id: "company_name",
      name: "Company Name",
      description: "Display name for the organization",
      type: "text",
      value: "United States Postal Service",
      category: "general",
    },
    {
      id: "timezone",
      name: "Default Timezone",
      description: "System-wide timezone setting",
      type: "select",
      value: "America/New_York",
      options: [
        "America/New_York",
        "America/Chicago",
        "America/Denver",
        "America/Los_Angeles",
      ],
      category: "general",
    },
    {
      id: "language",
      name: "Default Language",
      description: "System default language",
      type: "select",
      value: "English",
      options: ["English", "Spanish", "French"],
      category: "general",
    },
    {
      id: "maintenance_mode",
      name: "Maintenance Mode",
      description: "Enable system maintenance mode",
      type: "boolean",
      value: false,
      category: "general",
    },

    // Notification Settings
    {
      id: "email_notifications",
      name: "Email Notifications",
      description: "Send system notifications via email",
      type: "boolean",
      value: true,
      category: "notifications",
    },
    {
      id: "sms_notifications",
      name: "SMS Notifications",
      description: "Send critical alerts via SMS",
      type: "boolean",
      value: true,
      category: "notifications",
    },
    {
      id: "notification_frequency",
      name: "Notification Frequency",
      description: "How often to send digest notifications",
      type: "select",
      value: "Daily",
      options: ["Real-time", "Hourly", "Daily", "Weekly"],
      category: "notifications",
    },
    {
      id: "alert_threshold",
      name: "Alert Threshold",
      description: "Minimum severity level for alerts",
      type: "select",
      value: "Medium",
      options: ["Low", "Medium", "High", "Critical"],
      category: "notifications",
    },

    // Security Settings
    {
      id: "session_timeout",
      name: "Session Timeout (minutes)",
      description: "Auto-logout inactive users after specified time",
      type: "number",
      value: 30,
      category: "security",
    },
    {
      id: "password_complexity",
      name: "Password Complexity",
      description: "Enforce strong password requirements",
      type: "boolean",
      value: true,
      category: "security",
    },
    {
      id: "two_factor_auth",
      name: "Two-Factor Authentication",
      description: "Require 2FA for admin accounts",
      type: "boolean",
      value: true,
      category: "security",
    },
    {
      id: "audit_logging",
      name: "Audit Logging",
      description: "Log all user actions and system events",
      type: "boolean",
      value: true,
      category: "security",
    },

    // Performance Settings
    {
      id: "cache_duration",
      name: "Cache Duration (hours)",
      description: "How long to cache data for better performance",
      type: "number",
      value: 24,
      category: "performance",
    },
    {
      id: "auto_optimization",
      name: "Auto Route Optimization",
      description: "Automatically optimize routes based on traffic",
      type: "boolean",
      value: true,
      category: "performance",
    },
    {
      id: "data_compression",
      name: "Data Compression",
      description: "Compress data to reduce bandwidth usage",
      type: "boolean",
      value: true,
      category: "performance",
    },
    {
      id: "background_sync",
      name: "Background Sync Interval (minutes)",
      description: "How often to sync data in background",
      type: "number",
      value: 15,
      category: "performance",
    },

    // Integration Settings
    {
      id: "gps_provider",
      name: "GPS Provider",
      description: "Primary GPS service provider",
      type: "select",
      value: "Google Maps",
      options: ["Google Maps", "Apple Maps", "OpenStreetMap"],
      category: "integration",
    },
    {
      id: "weather_api",
      name: "Weather API",
      description: "Weather service integration",
      type: "select",
      value: "OpenWeatherMap",
      options: ["OpenWeatherMap", "Weather.com", "AccuWeather"],
      category: "integration",
    },
    {
      id: "third_party_apis",
      name: "Third-Party API Access",
      description: "Allow integration with external services",
      type: "boolean",
      value: true,
      category: "integration",
    },
    {
      id: "webhook_notifications",
      name: "Webhook Notifications",
      description: "Send notifications to external webhooks",
      type: "boolean",
      value: false,
      category: "integration",
    },
  ]);

  const categories = [
    { id: "general", name: "General", icon: Settings, color: "#2196F3" },
    {
      id: "notifications",
      name: "Notifications",
      icon: Bell,
      color: "#FF9800",
    },
    { id: "security", name: "Security", icon: Shield, color: "#F44336" },
    { id: "performance", name: "Performance", icon: Zap, color: "#4CAF50" },
    { id: "integration", name: "Integration", icon: Globe, color: "#9C27B0" },
  ] as const;

  const updateSetting = (settingId: string, newValue: any) => {
    setSettings((prev) =>
      prev.map((setting) =>
        setting.id === settingId ? { ...setting, value: newValue } : setting,
      ),
    );
    setHasChanges(true);
  };

  const saveSettings = () => {
    // Simulate API call
    Alert.alert(
      "Settings Saved",
      "All system settings have been updated successfully.",
      [{ text: "OK", onPress: () => setHasChanges(false) }],
    );
  };

  const resetSettings = () => {
    Alert.alert(
      "Reset Settings",
      "Are you sure you want to reset all settings to default values?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            // Reset logic here
            setHasChanges(false);
          },
        },
      ],
    );
  };

  const exportSettings = () => {
    Alert.alert(
      "Export Settings",
      "Settings exported successfully to downloads folder.",
    );
  };

  const importSettings = () => {
    Alert.alert("Import Settings", "Select a settings file to import.");
  };

  const renderSetting = (setting: SystemSetting) => {
    switch (setting.type) {
      case "boolean":
        return (
          <View key={setting.id} style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingName}>{setting.name}</Text>
              <Text style={styles.settingDescription}>
                {setting.description}
              </Text>
            </View>
            <Switch
              value={setting.value}
              onValueChange={(value) => updateSetting(setting.id, value)}
              trackColor={{ false: "#E0E0E0", true: "#003F87" }}
              thumbColor={setting.value ? "#fff" : "#f4f3f4"}
            />
          </View>
        );

      case "text":
        return (
          <View key={setting.id} style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingName}>{setting.name}</Text>
              <Text style={styles.settingDescription}>
                {setting.description}
              </Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={setting.value}
              onChangeText={(value) => updateSetting(setting.id, value)}
              placeholder={setting.name}
            />
          </View>
        );

      case "number":
        return (
          <View key={setting.id} style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingName}>{setting.name}</Text>
              <Text style={styles.settingDescription}>
                {setting.description}
              </Text>
            </View>
            <TextInput
              style={styles.numberInput}
              value={setting.value.toString()}
              onChangeText={(value) =>
                updateSetting(setting.id, parseInt(value) || 0)
              }
              keyboardType="numeric"
              placeholder="0"
            />
          </View>
        );

      case "select":
        return (
          <View key={setting.id} style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingName}>{setting.name}</Text>
              <Text style={styles.settingDescription}>
                {setting.description}
              </Text>
            </View>
            <View style={styles.selectContainer}>
              {setting.options?.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.selectOption,
                    setting.value === option && styles.selectOptionActive,
                  ]}
                  onPress={() => updateSetting(setting.id, option)}
                >
                  <Text
                    style={[
                      styles.selectOptionText,
                      setting.value === option && styles.selectOptionTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  const filteredSettings = settings.filter(
    (setting) => setting.category === activeCategory,
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>System Settings</Text>
        <Text style={styles.headerSubtitle}>
          Configure system parameters and preferences
        </Text>
      </View>

      <View style={styles.categoryTabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryTab,
                  activeCategory === category.id && styles.categoryTabActive,
                ]}
                onPress={() => setActiveCategory(category.id)}
              >
                <IconComponent
                  size={20}
                  color={
                    activeCategory === category.id ? "#fff" : category.color
                  }
                />
                <Text
                  style={[
                    styles.categoryTabText,
                    activeCategory === category.id &&
                      styles.categoryTabTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={styles.settingsContainer}>
        <View style={styles.settingsSection}>
          {filteredSettings.map(renderSetting)}
        </View>
      </ScrollView>

      <View style={styles.actionBar}>
        <View style={styles.actionGroup}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={exportSettings}
          >
            <Download size={16} color="#666" />
            <Text style={styles.secondaryButtonText}>Export</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={importSettings}
          >
            <Upload size={16} color="#666" />
            <Text style={styles.secondaryButtonText}>Import</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={resetSettings}
          >
            <RotateCcw size={16} color="#666" />
            <Text style={styles.secondaryButtonText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, !hasChanges && styles.saveButtonDisabled]}
          onPress={saveSettings}
          disabled={!hasChanges}
        >
          <Save size={16} color="#fff" />
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  categoryTabs: {
    backgroundColor: "#fff",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  categoryTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    gap: 8,
  },
  categoryTabActive: {
    backgroundColor: "#003F87",
  },
  categoryTabText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  categoryTabTextActive: {
    color: "#fff",
  },
  settingsContainer: {
    flex: 1,
  },
  settingsSection: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  settingItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  settingInfo: {
    marginBottom: 12,
  },
  settingName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 18,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  numberInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
    width: 80,
    textAlign: "center",
  },
  selectContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  selectOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  selectOptionActive: {
    backgroundColor: "#003F87",
    borderColor: "#003F87",
  },
  selectOptionText: {
    fontSize: 14,
    color: "#666",
  },
  selectOptionTextActive: {
    color: "#fff",
  },
  actionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  actionGroup: {
    flexDirection: "row",
    gap: 12,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    gap: 6,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: "#666",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#003F87",
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: "#ccc",
  },
  saveButtonText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "bold",
  },
});
