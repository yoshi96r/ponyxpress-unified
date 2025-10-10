import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet, StatusBar } from "react-native";
import { AuthProvider } from "@/providers/AuthProvider";
import { RouteProvider } from "@/providers/RouteProvider";
import { SyncProvider } from "@/providers/SyncProvider";
import { AnalyticsProvider } from "@/providers/AnalyticsProvider";
import { RouteOptimizationProvider } from "@/providers/RouteOptimizationProvider";
import { StorageProvider } from "@/providers/StorageProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import ThemeProvider, { useTheme, useStatusBarStyle } from "@/providers/ThemeProvider";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000,
    },
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

function ThemedRootLayoutNav() {
  const { theme, isDark } = useTheme();
  const statusBarStyle = useStatusBarStyle();

  return (
    <>
      <StatusBar barStyle={statusBarStyle} backgroundColor={theme.colors.background.primary} />
      <Stack
        screenOptions={{
          headerBackTitle: "Back",
          headerStyle: {
            backgroundColor: theme.colors.primary[500],
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "bold" as const,
            color: "#fff",
          },
          headerShadowVisible: true,
        }}
      >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="dashboard" options={{ title: "Today's Route" }} />
      <Stack.Screen name="map" options={{ title: "Delivery Map" }} />
      <Stack.Screen name="scanner" options={{ title: "Scan Package" }} />
      <Stack.Screen
        name="delivery-confirm"
        options={{ title: "Confirm Delivery" }}
      />
      <Stack.Screen name="signature" options={{ title: "Capture Signature" }} />
      <Stack.Screen
        name="basic-performance"
        options={{ title: "Basic Performance Analytics" }}
      />
      <Stack.Screen
        name="route-insights"
        options={{ title: "Route Insights" }}
      />
      <Stack.Screen
        name="admin-weights"
        options={{ title: "Algorithm Weights" }}
      />
      <Stack.Screen
        name="admin-experiments"
        options={{ title: "A/B Testing" }}
      />
      <Stack.Screen name="end-of-day" options={{ title: "End of Day" }} />
      <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
      <Stack.Screen name="offline-sync" options={{ title: "Offline Sync" }} />
      <Stack.Screen name="help-support" options={{ title: "Help & Support" }} />
      <Stack.Screen
        name="vehicle-inspection"
        options={{ title: "Vehicle Inspection" }}
      />
      <Stack.Screen
        name="package-search"
        options={{ title: "Package Search" }}
      />
      <Stack.Screen name="time-tracking" options={{ title: "Time Tracking" }} />
      <Stack.Screen name="weather" options={{ title: "Weather" }} />
      <Stack.Screen name="fuel-tracking" options={{ title: "Fuel Tracking" }} />
      <Stack.Screen name="emergency" options={{ title: "Emergency" }} />
      <Stack.Screen
        name="biometric-auth"
        options={{ title: "Biometric Authentication" }}
      />
      <Stack.Screen
        name="voice-commands"
        options={{ title: "Voice Commands" }}
      />
      <Stack.Screen name="ai-assistant" options={{ title: "AI Assistant" }} />
      <Stack.Screen
        name="predictive-analytics"
        options={{ title: "Predictive Analytics" }}
      />
      <Stack.Screen name="smart-routing" options={{ title: "Smart Routing" }} />
      <Stack.Screen
        name="customer-communication"
        options={{ title: "Customer Communication" }}
      />
      <Stack.Screen
        name="digital-signature"
        options={{ title: "Digital Signature" }}
      />
      <Stack.Screen
        name="inventory-management"
        options={{ title: "Inventory Management" }}
      />
      <Stack.Screen
        name="driver-training"
        options={{ title: "Driver Training" }}
      />
      <Stack.Screen
        name="basic-compliance-tracking"
        options={{ title: "Basic Compliance Tracking" }}
      />
      <Stack.Screen
        name="fleet-communication"
        options={{ title: "Fleet Communication" }}
      />
      <Stack.Screen
        name="advanced-analytics"
        options={{ title: "Advanced Analytics" }}
      />
      <Stack.Screen
        name="real-time-tracking"
        options={{ title: "Real-time Tracking" }}
      />
      <Stack.Screen
        name="basic-route-optimization"
        options={{ title: "Basic Route Optimization" }}
      />
      <Stack.Screen
        name="advanced-package-tracking"
        options={{ title: "Advanced Package Tracking" }}
      />
      <Stack.Screen
        name="driver-performance-dashboard"
        options={{ title: "Performance Dashboard" }}
      />
      <Stack.Screen
        name="smart-delivery-insights"
        options={{ title: "Smart Insights" }}
      />
      <Stack.Screen
        name="admin-dashboard"
        options={{ title: "Admin Dashboard" }}
      />
      <Stack.Screen
        name="admin-drivers"
        options={{ title: "Driver Management" }}
      />
      <Stack.Screen
        name="admin-fleet"
        options={{ title: "Fleet Management" }}
      />
      <Stack.Screen
        name="admin-analytics"
        options={{ title: "Analytics Dashboard" }}
      />
      <Stack.Screen
        name="admin-settings"
        options={{ title: "System Settings" }}
      />
      <Stack.Screen
        name="admin-security"
        options={{ title: "Security Center" }}
      />
      <Stack.Screen
        name="admin-alerts"
        options={{ title: "Alert Management" }}
      />
      <Stack.Screen
        name="admin-performance"
        options={{ title: "Performance Insights" }}
      />
      <Stack.Screen name="admin-geofencing" options={{ title: "Geofencing" }} />
      <Stack.Screen name="admin-time" options={{ title: "Time Management" }} />
      <Stack.Screen name="admin-costs" options={{ title: "Cost Analysis" }} />
      <Stack.Screen name="admin-health" options={{ title: "System Health" }} />
      <Stack.Screen name="admin-data" options={{ title: "Data Management" }} />
      <Stack.Screen name="admin-ai" options={{ title: "AI Configuration" }} />
      <Stack.Screen name="admin-kpi" options={{ title: "KPI Dashboard" }} />
      <Stack.Screen
        name="admin-global"
        options={{ title: "Global Settings" }}
      />
      <Stack.Screen name="admin-access" options={{ title: "Access Control" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
      <Stack.Screen name="service-tests" options={{ title: "Service Tests" }} />
      <Stack.Screen name="executive-dashboard" options={{ title: "Executive Dashboard" }} />
      <Stack.Screen name="management-dashboard" options={{ title: "Management Dashboard" }} />
      <Stack.Screen name="driver-dashboard" options={{ title: "Driver Dashboard" }} />
      <Stack.Screen name="profile" options={{ title: "Profile" }} />
      <Stack.Screen name="security" options={{ title: "Security" }} />
      <Stack.Screen name="theme-settings" options={{ title: "Theme Settings" }} />
      <Stack.Screen
        name="fairflow-features"
        options={{ title: "FairFlow Features" }}
      />
      <Stack.Screen
        name="driver-wellness"
        options={{ title: "Driver Wellness" }}
      />
      <Stack.Screen
        name="advanced-scanner"
        options={{ title: "Advanced Scanner" }}
      />
      <Stack.Screen
        name="smart-route-optimization"
        options={{ title: "Smart Route Optimization" }}
      />
      <Stack.Screen
        name="voice-assistant"
        options={{ title: "Voice Assistant" }}
      />
      <Stack.Screen
        name="driver-profile"
        options={{ title: "Driver Profile" }}
      />
      <Stack.Screen
        name="package-history"
        options={{ title: "Package History" }}
      />
      <Stack.Screen name="route-planner" options={{ title: "Route Planner" }} />
      <Stack.Screen
        name="driver-leaderboard"
        options={{ title: "Driver Leaderboard" }}
      />
      <Stack.Screen
        name="training-center"
        options={{ title: "Training Center" }}
      />
      <Stack.Screen
        name="customer-communication-enhanced"
        options={{ title: "Customer Communication" }}
      />
      <Stack.Screen
        name="vehicle-management"
        options={{ title: "Vehicle Management" }}
      />
      <Stack.Screen
        name="incident-reporting"
        options={{ title: "Incident Reporting" }}
      />
      <Stack.Screen
        name="analytics-dashboard"
        options={{ title: "Analytics Dashboard" }}
      />
      <Stack.Screen
        name="notification-settings"
        options={{ title: "Notification Settings" }}
      />
      <Stack.Screen
        name="shift-management"
        options={{ title: "Shift Management" }}
      />
      <Stack.Screen
        name="package-management"
        options={{ title: "Package Management" }}
      />
      <Stack.Screen
        name="driver-performance-metrics"
        options={{ title: "Driver Performance Metrics" }}
      />
      <Stack.Screen
        name="driver-communication"
        options={{ title: "Team Communication" }}
      />
      <Stack.Screen
        name="advanced-route-optimization"
        options={{ title: "Advanced Route Optimization" }}
      />
      <Stack.Screen
        name="delivery-tracking"
        options={{ title: "Delivery Tracking" }}
      />
      <Stack.Screen
        name="photo-delivery-proof"
        options={{ title: "Photo Delivery Proof" }}
      />
      <Stack.Screen name="gps-tracking" options={{ title: "GPS Tracking" }} />
      <Stack.Screen
        name="package-sorting"
        options={{ title: "Package Sorting" }}
      />
      <Stack.Screen
        name="route-optimization-advanced"
        options={{ title: "Advanced Route Optimization" }}
      />
      <Stack.Screen
        name="fleet-management"
        options={{ title: "Fleet Management" }}
      />
      <Stack.Screen
        name="driver-checkin"
        options={{ title: "Driver Check-In" }}
      />
      <Stack.Screen
        name="package-damage-report"
        options={{ title: "Package Damage Report" }}
      />
      <Stack.Screen
        name="customer-feedback"
        options={{ title: "Customer Feedback" }}
      />
      <Stack.Screen
        name="driver-break-management"
        options={{ title: "Break Management" }}
      />
      <Stack.Screen name="load-planning" options={{ title: "Load Planning" }} />

      {/* Admin & Configuration Screens */}
      <Stack.Screen name="admin-crud" options={{ title: "Admin CRUD Management" }} />
      <Stack.Screen name="business-config" options={{ title: "Business Configuration" }} />
      <Stack.Screen name="department-features" options={{ title: "Department Features" }} />
      <Stack.Screen name="logistics-lifecycle" options={{ title: "Logistics Lifecycle" }} />

      {/* Business Setup & Customization */}
      <Stack.Screen name="business-registration" options={{ title: "Business Registration" }} />
      <Stack.Screen name="employee-registration" options={{ title: "Employee Registration" }} />
      <Stack.Screen name="flow-builder" options={{ title: "Business Flow Builder" }} />
      <Stack.Screen name="service-zones" options={{ title: "Service Zones" }} />
      <Stack.Screen name="fleet-setup" options={{ title: "Fleet Management Setup" }} />
      <Stack.Screen name="rate-config" options={{ title: "Rate Configuration" }} />
      <Stack.Screen name="custom-branding" options={{ title: "Custom Branding" }} />

      {/* Order & Dispatch Lifecycle */}
      <Stack.Screen name="order-creation" options={{ title: "Order Creation" }} />
      <Stack.Screen name="order-validation" options={{ title: "Order Validation" }} />
      <Stack.Screen name="smart-dispatch" options={{ title: "Smart Dispatch" }} />
      <Stack.Screen name="driver-notifications" options={{ title: "Driver Notifications" }} />
      <Stack.Screen name="live-tracking" options={{ title: "Live Tracking" }} />

      {/* Pickup & Delivery Operations */}
      <Stack.Screen name="driver-mobile" options={{ title: "Driver Mobile App" }} />
      <Stack.Screen name="package-scanning" options={{ title: "Package Scanning" }} />
      <Stack.Screen name="proof-of-delivery" options={{ title: "Proof of Delivery" }} />
      <Stack.Screen name="exception-handling" options={{ title: "Exception Handling" }} />

      {/* Payments & Billing */}
      <Stack.Screen name="customer-billing" options={{ title: "Customer Billing" }} />
      <Stack.Screen name="driver-payouts" options={{ title: "Driver Payouts" }} />
      <Stack.Screen name="cost-analytics" options={{ title: "Cost Analytics" }} />
      <Stack.Screen name="payment-gateway" options={{ title: "Payment Gateway" }} />

      {/* Analytics & Insights */}
      <Stack.Screen name="performance-analytics" options={{ title: "Performance Analytics" }} />
      <Stack.Screen name="predictive-insights" options={{ title: "Predictive Insights" }} />
      <Stack.Screen name="sla-tracking" options={{ title: "SLA Tracking" }} />

      {/* Integration & Extensibility */}
      <Stack.Screen name="api-webhooks" options={{ title: "API & Webhooks" }} />
      <Stack.Screen name="plugin-marketplace" options={{ title: "Plugin Marketplace" }} />
      <Stack.Screen name="workflow-editor" options={{ title: "Workflow Editor" }} />
      <Stack.Screen name="custom-reports" options={{ title: "Custom Reports" }} />

      {/* Security & Compliance */}
      <Stack.Screen name="access-control" options={{ title: "Access Control" }} />
      <Stack.Screen name="audit-logs" options={{ title: "Audit Logs" }} />
      <Stack.Screen name="compliance-tracking" options={{ title: "Compliance Tracking" }} />
      <Stack.Screen name="disaster-recovery" options={{ title: "Disaster Recovery" }} />
    </Stack>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={styles.container}>
            <StorageProvider>
              <AuthProvider>
                <AnalyticsProvider>
                  <RouteOptimizationProvider>
                    <RouteProvider>
                      <SyncProvider>
                        <ThemedRootLayoutNav />
                      </SyncProvider>
                    </RouteProvider>
                  </RouteOptimizationProvider>
                </AnalyticsProvider>
              </AuthProvider>
            </StorageProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
