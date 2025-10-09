import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import {
  Mail,
  Lock,
  Truck,
  Server,
  ChevronDown,
  Zap,
} from "lucide-react-native";
import { useAuth } from "@/providers/AuthProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { multiServerApiService } from "@/services/MultiServerApiService";
import { SERVER_CONFIGS, ServerConfig, getApiBaseUrl } from "@/config/servers";

export default function LoginScreen() {
  const [primaryField, setPrimaryField] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showServerSelector, setShowServerSelector] = useState(false);
  const [selectedServer, setSelectedServer] = useState<string>("usps");
  const [serverConfig, setServerConfig] = useState<ServerConfig>(
    SERVER_CONFIGS.usps,
  );
  const { setUser } = useAuth();

  useEffect(() => {
    loadLastUsedServer();
  }, []);

  const loadLastUsedServer = async () => {
    try {
      const lastServer = await AsyncStorage.getItem("last_successful_server");
      if (lastServer && SERVER_CONFIGS[lastServer]) {
        setSelectedServer(lastServer);
        setServerConfig(SERVER_CONFIGS[lastServer]);
      }
    } catch (error) {
      console.error("Failed to load last used server:", error);
    }
  };

  const handleServerSelect = (serverId: string) => {
    setSelectedServer(serverId);
    setServerConfig(SERVER_CONFIGS[serverId]);
    setShowServerSelector(false);
    setPrimaryField(""); // Clear field when switching servers
  };

  const handleLogin = async () => {
    if (!primaryField || !password) {
      Alert.alert(
        "Error",
        `Please enter your ${serverConfig.loginFields.primary.label} and password`,
      );
      return;
    }

    setLoading(true);
    try {
      // Prepare credentials based on server type
      const credentials = {
        [serverConfig.loginFields.primary.key]: primaryField,
        password,
      };

      // Attempt login using multi-server API service
      const result = await multiServerApiService.login(credentials);

      if (result.success && result.user && result.token) {
        // Store user data and server info
        await AsyncStorage.setItem("auth_token", result.token);
        await AsyncStorage.setItem("user_data", JSON.stringify(result.user));
        await AsyncStorage.setItem(
          "current_server",
          result.serverId || selectedServer,
        );

        setUser({
          ...result.user,
          serverInfo: {
            id: result.serverId || selectedServer,
            name: SERVER_CONFIGS[result.serverId || selectedServer].displayName,
          },
        });

        router.replace("/dashboard");
      } else {
        Alert.alert(
          "Login Failed",
          result.error || "Invalid credentials. Please try again.",
        );
      }
    } catch (error: any) {
      console.error("Login error:", error);
      Alert.alert(
        "Login Failed",
        error.message ||
          "Network error. Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Server Selector */}
          <View style={styles.serverSelector}>
            <TouchableOpacity
              style={[
                styles.serverButton,
                { backgroundColor: serverConfig.color },
              ]}
              onPress={() => setShowServerSelector(!showServerSelector)}
            >
              <Text style={styles.serverIcon}>{serverConfig.logo}</Text>
              <View style={styles.serverInfo}>
                <Text style={styles.serverName}>
                  {serverConfig.displayName}
                </Text>
                <Text style={styles.serverDescription}>
                  {serverConfig.description}
                </Text>
              </View>
              <ChevronDown size={20} color="#fff" />
            </TouchableOpacity>

            {showServerSelector && (
              <View style={styles.serverDropdown}>
                {Object.entries(SERVER_CONFIGS).map(([id, config]) => (
                  <TouchableOpacity
                    key={id}
                    style={[
                      styles.serverOption,
                      selectedServer === id && styles.serverOptionSelected,
                    ]}
                    onPress={() => handleServerSelect(id)}
                  >
                    <Text style={styles.serverOptionIcon}>{config.logo}</Text>
                    <View style={styles.serverOptionInfo}>
                      <Text style={styles.serverOptionName}>
                        {config.displayName}
                      </Text>
                      <Text style={styles.serverOptionDescription}>
                        {config.description}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.logoContainer}>
            <View
              style={[
                styles.logoCircle,
                { backgroundColor: serverConfig.color },
              ]}
            >
              <Text style={styles.logoEmoji}>{serverConfig.logo}</Text>
            </View>
            <Text style={[styles.title, { color: serverConfig.color }]}>
              {serverConfig.displayName}
            </Text>
            <Text style={styles.subtitle}>{serverConfig.description}</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              {serverConfig.loginFields.primary.type === "email" ? (
                <Mail size={20} color="#666" style={styles.inputIcon} />
              ) : (
                <Server size={20} color="#666" style={styles.inputIcon} />
              )}
              <TextInput
                style={styles.input}
                placeholder={serverConfig.loginFields.primary.placeholder}
                value={primaryField}
                onChangeText={setPrimaryField}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType={
                  serverConfig.loginFields.primary.type === "email"
                    ? "email-address"
                    : "default"
                }
                testID="primary-field-input"
              />
            </View>

            <View style={styles.inputContainer}>
              <Lock size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={serverConfig.loginFields.secondary.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                testID="password-input"
              />
            </View>

            <TouchableOpacity
              style={[
                styles.loginButton,
                { backgroundColor: serverConfig.color },
                loading && styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
              testID="login-button"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginButtonText}>
                  Sign In to {serverConfig.displayName}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.forgotPassword}>
              <Text
                style={[
                  styles.forgotPasswordText,
                  { color: serverConfig.color },
                ]}
              >
                Forgot Password?
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {selectedServer === "usps" ? "USPS" : "FairFlow"} © 2025
            </Text>
            <Text style={styles.versionText}>Unified Platform v2.0.0</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  serverSelector: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  serverButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serverIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  serverInfo: {
    flex: 1,
  },
  serverName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  serverDescription: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.9,
  },
  serverDropdown: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serverOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  serverOptionSelected: {
    backgroundColor: "#f8f9fa",
  },
  serverOptionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  serverOptionInfo: {
    flex: 1,
  },
  serverOptionName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  serverOptionDescription: {
    fontSize: 12,
    color: "#666",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  logoEmoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  formContainer: {
    paddingHorizontal: 30,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  loginButton: {
    borderRadius: 12,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  forgotPassword: {
    alignItems: "center",
    marginTop: 20,
  },
  forgotPasswordText: {
    fontSize: 14,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  footerText: {
    color: "#999",
    fontSize: 12,
    marginBottom: 4,
  },
  versionText: {
    color: "#999",
    fontSize: 10,
  },
});
