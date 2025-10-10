import { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet, Text, TouchableOpacity, Image } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
import { useStorage } from "@/providers/StorageProvider";
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function IndexScreen() {
  const { setUser } = useAuth();
  const { getItem } = useStorage();
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isLoading, setIsLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const token = await getItem("auth_token");
      const userData = await getItem("user_data");

      if (token && userData) {
        const user = JSON.parse(userData);
        setUser(user);

        // Also save to UserService for compatibility with PermissionService
        await AsyncStorage.setItem('currentUser', userData);

        console.log("✅ User authenticated:", user.name);
        router.replace("/dashboard");
      } else {
        console.log("🔐 No auth found, showing splash screen");
        setShowSplash(true);
      }
    } catch (error) {
      console.error("❌ Auth check failed:", error);
      setError("Failed to check authentication status");
      setTimeout(() => {
        setShowSplash(true);
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBusinessRegistration = () => {
    router.push("/business-registration");
  };

  const handleEmployeeRegistration = () => {
    router.push("/employee-registration");
  };

  const handleExistingUserLogin = () => {
    router.push("/login");
  };

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <Text style={styles.subText}>Loading splash screen...</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading FairFlow...</Text>
      </View>
    );
  }

  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="flash" size={48} color="#007AFF" />
            <Text style={styles.logoText}>FairFlow</Text>
          </View>
          <Text style={styles.tagline}>Fast, Reliable, Everywhere</Text>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          <Text style={styles.welcomeTitle}>Welcome to FairFlow</Text>
          <Text style={styles.welcomeSubtitle}>
            The comprehensive logistics lifecycle management platform for businesses of all sizes.
          </Text>

          {/* Registration Options */}
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleBusinessRegistration}
            >
              <Ionicons name="business" size={24} color="#FFFFFF" />
              <View style={styles.buttonTextContainer}>
                <Text style={styles.primaryButtonText}>Register New Business</Text>
                <Text style={styles.buttonSubtext}>Set up your logistics operations</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleEmployeeRegistration}
            >
              <Ionicons name="people" size={24} color="#007AFF" />
              <View style={styles.buttonTextContainer}>
                <Text style={styles.secondaryButtonText}>Employee Registration</Text>
                <Text style={styles.buttonSubtext}>Join your company's logistics team</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color="#007AFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tertiaryButton}
              onPress={handleExistingUserLogin}
            >
              <Ionicons name="log-in" size={20} color="#007AFF" />
              <Text style={styles.tertiaryButtonText}>Already have an account? Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Trusted by logistics companies worldwide
          </Text>
          <View style={styles.featuresContainer}>
            <View style={styles.featureItem}>
              <Ionicons name="shield-checkmark" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.featureText}>Secure</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="flash" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.featureText}>Fast</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="globe" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.featureText}>Global</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#007AFF" />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.background.primary,
  },
  splashContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#007AFF',
    marginLeft: 12,
  },
  tagline: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  optionsContainer: {
    gap: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  tertiaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  buttonTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  tertiaryButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#007AFF',
    marginLeft: 8,
  },
  buttonSubtext: {
    fontSize: 14,
    color: '#FFFFFF80',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginLeft: 4,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#F44336",
    textAlign: "center",
    marginBottom: 10,
  },
  subText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: "center",
  },
});
