import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import { router } from "expo-router";
import {
  Package,
  MapPin,
  Clock,
  Navigation,
  Settings,
  CheckCircle,
  LogOut,
  Bell,
  Search,
  Truck,
  CloudRain,
  Fuel,
  Shield,
  Bot,
  Fingerprint,
  Mic,
  TrendingUp,
  Navigation2,
  MessageSquare,
  PenTool,
  BarChart3,
  Zap,
  Brain,
  Heart,
  ScanLine,
} from "lucide-react-native";
import { useAuth } from "@/providers/AuthProvider";
import { useRoute } from "@/providers/RouteProvider";
import { SafeAreaView } from "react-native-safe-area-context";
import SimulatorToggle from "@/components/SimulatorToggle";

export default function DashboardScreen() {
  const { user } = useAuth();
  const { currentRoute, loadRoute, stats } = useRoute();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    await loadRoute();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRoute();
    setRefreshing(false);
  };

  const startRoute = () => {
    if (!currentRoute || currentRoute.stops.length === 0) {
      Alert.alert("No Route", "No route assigned for today");
      return;
    }
    router.push("/map");
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Simulator Toggle */}
        <SimulatorToggle />

        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.userName}>{user?.name || "Driver"}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => {
                console.log("🔍 Testing profile navigation...");
                router.push("/profile");
              }}
            >
              <Settings size={24} color="#007AFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => router.push("/settings")}
            >
              <Settings size={24} color="#003F87" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.routeCard}>
          <View style={styles.routeHeader}>
            <Text style={styles.routeTitle}>Today&apos;s Route</Text>
            <Text style={styles.routeId}>
              {currentRoute?.name || "Route 42"}
            </Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Package size={24} color="#003F87" />
              <Text style={styles.statValue}>{stats.totalPackages}</Text>
              <Text style={styles.statLabel}>Packages</Text>
            </View>

            <View style={styles.statItem}>
              <MapPin size={24} color="#003F87" />
              <Text style={styles.statValue}>{stats.totalStops}</Text>
              <Text style={styles.statLabel}>Stops</Text>
            </View>

            <View style={styles.statItem}>
              <Clock size={24} color="#003F87" />
              <Text style={styles.statValue}>{stats.estimatedTime}</Text>
              <Text style={styles.statLabel}>Est. Time</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={startRoute}
            testID="start-route-button"
          >
            <Navigation size={20} color="#fff" />
            <Text style={styles.startButtonText}>Start Route</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Today&apos;s Progress</Text>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${stats.completionRate}%` },
              ]}
            />
          </View>

          <View style={styles.progressStats}>
            <View style={styles.progressStat}>
              <CheckCircle size={20} color="#4CAF50" />
              <Text style={styles.progressStatText}>
                {stats.delivered} Delivered
              </Text>
            </View>
            <View style={styles.progressStat}>
              <Package size={20} color="#FF9800" />
              <Text style={styles.progressStatText}>
                {stats.remaining} Remaining
              </Text>
            </View>
          </View>
        </View>

        {/* Core Features */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Core Features</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/scanner")}
            >
              <View style={styles.actionIcon}>
                <Package size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>Scan Package</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/map")}
            >
              <View style={styles.actionIcon}>
                <MapPin size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>View Map</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/live-tracking")}
            >
              <View style={styles.actionIcon}>
                <Navigation2 size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>Live Tracking</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/notification-center")}
            >
              <View style={styles.actionIcon}>
                <Bell size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>Notifications</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/route-planner")}
            >
              <View style={styles.actionIcon}>
                <Navigation size={28} color="#4CAF50" />
              </View>
              <Text style={styles.actionText}>Route Planner</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/analytics-dashboard")}
            >
              <View style={styles.actionIcon}>
                <BarChart3 size={28} color="#FF9800" />
              </View>
              <Text style={styles.actionText}>Analytics</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Driver Tools */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Driver Tools</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/driver-profile")}
            >
              <View style={styles.actionIcon}>
                <Settings size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>Driver Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/package-history")}
            >
              <View style={styles.actionIcon}>
                <Package size={28} color="#4CAF50" />
              </View>
              <Text style={styles.actionText}>Package History</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/driver-leaderboard")}
            >
              <View style={styles.actionIcon}>
                <TrendingUp size={28} color="#FF9800" />
              </View>
              <Text style={styles.actionText}>Leaderboard</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/training-center")}
            >
              <View style={styles.actionIcon}>
                <TrendingUp size={28} color="#9C27B0" />
              </View>
              <Text style={styles.actionText}>Training Center</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Vehicle & Safety */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Vehicle & Safety</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/vehicle-management")}
            >
              <View style={styles.actionIcon}>
                <Truck size={28} color="#2196F3" />
              </View>
              <Text style={styles.actionText}>Vehicle Management</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/incident-reporting")}
            >
              <View style={styles.actionIcon}>
                <Shield size={28} color="#F44336" />
              </View>
              <Text style={styles.actionText}>Incident Reporting</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/emergency")}
            >
              <View style={styles.actionIcon}>
                <Shield size={28} color="#F44336" />
              </View>
              <Text style={styles.actionText}>Emergency</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/vehicle-inspection")}
            >
              <View style={styles.actionIcon}>
                <Truck size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>Vehicle Check</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Communication */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Communication</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/customer-communication-enhanced")}
            >
              <View style={styles.actionIcon}>
                <MessageSquare size={28} color="#FF5722" />
              </View>
              <Text style={styles.actionText}>Customer Communication</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/notification-settings")}
            >
              <View style={styles.actionIcon}>
                <Bell size={28} color="#795548" />
              </View>
              <Text style={styles.actionText}>Notifications</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/help-support")}
            >
              <View style={styles.actionIcon}>
                <MessageSquare size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>Help & Support</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/ai-assistant")}
            >
              <View style={styles.actionIcon}>
                <Bot size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>AI Assistant</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Essential Features */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Essential Features</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/driver-checkin")}
            >
              <View style={styles.actionIcon}>
                <CheckCircle size={28} color="#10B981" />
              </View>
              <Text style={styles.actionText}>Check-In/Out</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/driver-break-management")}
            >
              <View style={styles.actionIcon}>
                <Clock size={28} color="#F59E0B" />
              </View>
              <Text style={styles.actionText}>Break Management</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/load-planning")}
            >
              <View style={styles.actionIcon}>
                <Package size={28} color="#3B82F6" />
              </View>
              <Text style={styles.actionText}>Load Planning</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/package-damage-report")}
            >
              <View style={styles.actionIcon}>
                <Shield size={28} color="#EF4444" />
              </View>
              <Text style={styles.actionText}>Damage Report</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/customer-feedback")}
            >
              <View style={styles.actionIcon}>
                <MessageSquare size={28} color="#8B5CF6" />
              </View>
              <Text style={styles.actionText}>Customer Feedback</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/photo-delivery-proof")}
            >
              <View style={styles.actionIcon}>
                <ScanLine size={28} color="#06B6D4" />
              </View>
              <Text style={styles.actionText}>Photo Proof</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Advanced Features */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Advanced Features</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/shift-management")}
            >
              <View style={styles.actionIcon}>
                <Clock size={28} color="#4CAF50" />
              </View>
              <Text style={styles.actionText}>Shift Management</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/package-management")}
            >
              <View style={styles.actionIcon}>
                <Package size={28} color="#FF9800" />
              </View>
              <Text style={styles.actionText}>Package Management</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/performance-metrics")}
            >
              <View style={styles.actionIcon}>
                <TrendingUp size={28} color="#2196F3" />
              </View>
              <Text style={styles.actionText}>Performance Metrics</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/driver-communication")}
            >
              <View style={styles.actionIcon}>
                <MessageSquare size={28} color="#9C27B0" />
              </View>
              <Text style={styles.actionText}>Team Communication</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/advanced-route-optimization")}
            >
              <View style={styles.actionIcon}>
                <Navigation2 size={28} color="#FF5722" />
              </View>
              <Text style={styles.actionText}>Advanced Route Optimization</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/delivery-tracking")}
            >
              <View style={styles.actionIcon}>
                <Truck size={28} color="#607D8B" />
              </View>
              <Text style={styles.actionText}>Delivery Tracking</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FairFlow Platform Features */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>🚀 FairFlow Platform</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={[styles.actionButton, styles.featuredButton]}
              onPress={() => router.push("/fairflow-features")}
            >
              <View style={styles.actionIcon}>
                <Zap size={28} color="#FF6B35" />
              </View>
              <Text style={styles.actionText}>All Features</Text>
              <Text style={styles.actionSubtext}>Complete Platform</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/service-tests")}
            >
              <View style={styles.actionIcon}>
                <Brain size={28} color="#4CAF50" />
              </View>
              <Text style={styles.actionText}>Service Tests</Text>
              <Text style={styles.actionSubtext}>System Health</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Additional Tools */}
        <View style={styles.futureIntegrations}>
          <Text style={styles.sectionTitle}>Additional Tools</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/package-search")}
            >
              <View style={styles.actionIcon}>
                <Search size={28} color="#607D8B" />
              </View>
              <Text style={styles.actionText}>Package Search</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/time-tracking")}
            >
              <View style={styles.actionIcon}>
                <Clock size={28} color="#009688" />
              </View>
              <Text style={styles.actionText}>Time Tracking</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/weather")}
            >
              <View style={styles.actionIcon}>
                <CloudRain size={28} color="#3F51B5" />
              </View>
              <Text style={styles.actionText}>Weather</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/fuel-tracking")}
            >
              <View style={styles.actionIcon}>
                <Fuel size={28} color="#FF9800" />
              </View>
              <Text style={styles.actionText}>Fuel Tracking</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/signature")}
            >
              <View style={styles.actionIcon}>
                <PenTool size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>Signature</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/end-of-day")}
            >
              <View style={styles.actionIcon}>
                <LogOut size={28} color="#003F87" />
              </View>
              <Text style={styles.actionText}>End of Day</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 14,
    color: "#666",
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  settingsButton: {
    padding: 8,
  },
  routeCard: {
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
  routeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  routeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  routeId: {
    fontSize: 14,
    color: "#666",
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  startButton: {
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  progressCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 16,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 4,
  },
  progressStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  progressStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressStatText: {
    fontSize: 14,
    color: "#666",
  },
  quickActions: {
    paddingHorizontal: 20,
  },
  futureIntegrations: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionButton: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
    textAlign: "center",
  },
  actionSubtext: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    marginTop: 2,
  },
  featuredButton: {
    borderWidth: 2,
    borderColor: "#FF6B35",
    backgroundColor: "#FFF8F6",
  },
});
