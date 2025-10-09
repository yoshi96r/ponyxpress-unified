import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Fingerprint, Eye, Shield, Settings } from "lucide-react-native";
import * as LocalAuthentication from "expo-local-authentication";
import AsyncStorage from "@react-native-async-storage/async-storage";

type BiometricType = "fingerprint" | "face" | "iris" | "none";

export default function BiometricAuthScreen() {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [biometricType, setBiometricType] = useState<BiometricType>("none");
  const [isEnabled, setIsEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    checkBiometricSupport();
    loadSettings();
  }, []);

  const checkBiometricSupport = async () => {
    if (Platform.OS === "web") {
      setIsSupported(false);
      setLoading(false);
      return;
    }

    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const types =
        await LocalAuthentication.supportedAuthenticationTypesAsync();

      setIsSupported(compatible && enrolled);

      if (
        types.includes(
          LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
        )
      ) {
        setBiometricType("face");
      } else if (
        types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
      ) {
        setBiometricType("fingerprint");
      } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        setBiometricType("iris");
      }
    } catch (error) {
      console.error("Biometric check error:", error);
      setIsSupported(false);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const enabled = await AsyncStorage.getItem("biometric_enabled");
      setIsEnabled(enabled === "true");
    } catch (error) {
      console.error("Load settings error:", error);
    }
  };

  const toggleBiometric = async () => {
    if (!isSupported) {
      Alert.alert(
        "Not Supported",
        "Biometric authentication is not available on this device.",
      );
      return;
    }

    if (!isEnabled) {
      // Enable biometric
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: "Enable biometric authentication for USPS Driver App",
          cancelLabel: "Cancel",
          fallbackLabel: "Use PIN",
        });

        if (result.success) {
          await AsyncStorage.setItem("biometric_enabled", "true");
          setIsEnabled(true);
          Alert.alert(
            "Success",
            "Biometric authentication enabled successfully!",
          );
        } else {
          Alert.alert(
            "Failed",
            "Biometric authentication failed. Please try again.",
          );
        }
      } catch (error) {
        console.error("Biometric enable error:", error);
        Alert.alert("Error", "Failed to enable biometric authentication.");
      }
    } else {
      // Disable biometric
      Alert.alert(
        "Disable Biometric",
        "Are you sure you want to disable biometric authentication?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Disable",
            style: "destructive",
            onPress: async () => {
              await AsyncStorage.setItem("biometric_enabled", "false");
              setIsEnabled(false);
            },
          },
        ],
      );
    }
  };

  const testBiometric = async () => {
    if (!isEnabled) {
      Alert.alert(
        "Not Enabled",
        "Please enable biometric authentication first.",
      );
      return;
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Test biometric authentication",
        cancelLabel: "Cancel",
        fallbackLabel: "Use PIN",
      });

      if (result.success) {
        Alert.alert("Success", "Biometric authentication successful!");
      } else {
        Alert.alert("Failed", "Biometric authentication failed.");
      }
    } catch (error) {
      console.error("Biometric test error:", error);
      Alert.alert("Error", "Failed to test biometric authentication.");
    }
  };

  const getBiometricIcon = () => {
    switch (biometricType) {
      case "face":
        return <Eye size={48} color="#003F87" />;
      case "fingerprint":
        return <Fingerprint size={48} color="#003F87" />;
      case "iris":
        return <Eye size={48} color="#003F87" />;
      default:
        return <Shield size={48} color="#666" />;
    }
  };

  const getBiometricLabel = () => {
    switch (biometricType) {
      case "face":
        return "Face ID";
      case "fingerprint":
        return "Fingerprint";
      case "iris":
        return "Iris Scan";
      default:
        return "Biometric";
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Checking biometric support...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>{getBiometricIcon()}</View>
          <Text style={styles.title}>Biometric Authentication</Text>
          <Text style={styles.subtitle}>
            Secure your USPS Driver App with {getBiometricLabel().toLowerCase()}
          </Text>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Device Support:</Text>
            <Text
              style={[
                styles.statusValue,
                { color: isSupported ? "#4CAF50" : "#F44336" },
              ]}
            >
              {isSupported ? "Supported" : "Not Supported"}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Authentication Type:</Text>
            <Text style={styles.statusValue}>{getBiometricLabel()}</Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Current Status:</Text>
            <Text
              style={[
                styles.statusValue,
                { color: isEnabled ? "#4CAF50" : "#F44336" },
              ]}
            >
              {isEnabled ? "Enabled" : "Disabled"}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: isEnabled ? "#F44336" : "#003F87" },
              !isSupported && styles.disabledButton,
            ]}
            onPress={toggleBiometric}
            disabled={!isSupported}
          >
            <Text style={styles.actionButtonText}>
              {isEnabled ? "Disable" : "Enable"} Biometric Auth
            </Text>
          </TouchableOpacity>

          {isEnabled && (
            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={testBiometric}
            >
              <Text
                style={[styles.actionButtonText, styles.secondaryButtonText]}
              >
                Test Authentication
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Security Benefits</Text>
          <Text style={styles.infoText}>
            • Quick and secure app access{"\n"}• Protection of sensitive
            delivery data{"\n"}• Compliance with USPS security standards{"\n"}•
            Reduced risk of unauthorized access
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  statusCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  statusLabel: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  statusValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  actions: {
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: "#003F87",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#003F87",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButtonText: {
    color: "#003F87",
  },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
