import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import {
  Users,
  Truck,
  Package,
  BarChart3,
  Settings,
  Shield,
  AlertTriangle,
  TrendingUp,
  MapPin,
  Clock,
  DollarSign,
  Activity,
  Database,
  Zap,
  Brain,
  Target,
  Globe,
  Lock,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface AdminStats {
  totalDrivers: number;
  activeRoutes: number;
  totalPackages: number;
  deliveryRate: number;
  avgDeliveryTime: string;
  fuelEfficiency: number;
  customerSatisfaction: number;
  systemUptime: number;
}

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState<AdminStats>({
    totalDrivers: 156,
    activeRoutes: 89,
    totalPackages: 2847,
    deliveryRate: 94.2,
    avgDeliveryTime: "2.4h",
    fuelEfficiency: 87.3,
    customerSatisfaction: 4.6,
    systemUptime: 99.8,
  });
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const adminActions = [
    {
      title: "Driver Management",
      icon: Users,
      route: "/admin-drivers",
      color: "#4CAF50",
      description: "Manage drivers, schedules, and performance",
    },
    {
      title: "Fleet Management",
      icon: Truck,
      route: "/admin-fleet",
      color: "#2196F3",
      description: "Vehicle tracking, maintenance, and assignments",
    },
    {
      title: "Route Analytics",
      icon: BarChart3,
      route: "/admin-analytics",
      color: "#FF9800",
      description: "Performance metrics and route optimization",
    },
    {
      title: "System Settings",
      icon: Settings,
      route: "/admin-settings",
      color: "#9C27B0",
      description: "Configure system parameters and preferences",
    },
    {
      title: "Security Center",
      icon: Shield,
      route: "/admin-security",
      color: "#F44336",
      description: "Security logs, access control, and monitoring",
    },
    {
      title: "Alert Management",
      icon: AlertTriangle,
      route: "/admin-alerts",
      color: "#FF5722",
      description: "System alerts, notifications, and incidents",
    },
    {
      title: "Performance Insights",
      icon: TrendingUp,
      route: "/admin-performance",
      color: "#607D8B",
      description: "Deep dive into operational performance",
    },
    {
      title: "Geofencing",
      icon: MapPin,
      route: "/admin-geofencing",
      color: "#795548",
      description: "Manage delivery zones and boundaries",
    },
    {
      title: "Time Management",
      icon: Clock,
      route: "/admin-time",
      color: "#3F51B5",
      description: "Schedule optimization and time tracking",
    },
    {
      title: "Cost Analysis",
      icon: DollarSign,
      route: "/admin-costs",
      color: "#4CAF50",
      description: "Financial metrics and cost optimization",
    },
    {
      title: "System Health",
      icon: Activity,
      route: "/admin-health",
      color: "#E91E63",
      description: "Monitor system performance and health",
    },
    {
      title: "Data Management",
      icon: Database,
      route: "/admin-data",
      color: "#00BCD4",
      description: "Database management and data analytics",
    },
    {
      title: "AI Configuration",
      icon: Brain,
      route: "/admin-ai",
      color: "#673AB7",
      description: "Configure AI models and machine learning",
    },
    {
      title: "KPI Dashboard",
      icon: Target,
      route: "/admin-kpi",
      color: "#FF6F00",
      description: "Key performance indicators and goals",
    },
    {
      title: "Global Settings",
      icon: Globe,
      route: "/admin-global",
      color: "#1976D2",
      description: "Multi-region and global configurations",
    },
    {
      title: "Access Control",
      icon: Lock,
      route: "/admin-access",
      color: "#D32F2F",
      description: "User permissions and role management",
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Admin Dashboard</Text>
            <Text style={styles.subtitle}>System Overview & Management</Text>
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Users size={24} color="#4CAF50" />
            <Text style={styles.metricValue}>{stats.totalDrivers}</Text>
            <Text style={styles.metricLabel}>Active Drivers</Text>
          </View>

          <View style={styles.metricCard}>
            <MapPin size={24} color="#2196F3" />
            <Text style={styles.metricValue}>{stats.activeRoutes}</Text>
            <Text style={styles.metricLabel}>Active Routes</Text>
          </View>

          <View style={styles.metricCard}>
            <Package size={24} color="#FF9800" />
            <Text style={styles.metricValue}>{stats.totalPackages}</Text>
            <Text style={styles.metricLabel}>Total Packages</Text>
          </View>

          <View style={styles.metricCard}>
            <TrendingUp size={24} color="#9C27B0" />
            <Text style={styles.metricValue}>{stats.deliveryRate}%</Text>
            <Text style={styles.metricLabel}>Delivery Rate</Text>
          </View>
        </View>

        {/* Performance Overview */}
        <View style={styles.performanceCard}>
          <Text style={styles.sectionTitle}>System Performance</Text>

          <View style={styles.performanceGrid}>
            <View style={styles.performanceItem}>
              <Clock size={20} color="#666" />
              <Text style={styles.performanceLabel}>Avg Delivery Time</Text>
              <Text style={styles.performanceValue}>
                {stats.avgDeliveryTime}
              </Text>
            </View>

            <View style={styles.performanceItem}>
              <Truck size={20} color="#666" />
              <Text style={styles.performanceLabel}>Fuel Efficiency</Text>
              <Text style={styles.performanceValue}>
                {stats.fuelEfficiency}%
              </Text>
            </View>

            <View style={styles.performanceItem}>
              <Users size={20} color="#666" />
              <Text style={styles.performanceLabel}>Customer Satisfaction</Text>
              <Text style={styles.performanceValue}>
                {stats.customerSatisfaction}/5
              </Text>
            </View>

            <View style={styles.performanceItem}>
              <Activity size={20} color="#666" />
              <Text style={styles.performanceLabel}>System Uptime</Text>
              <Text style={styles.performanceValue}>{stats.systemUptime}%</Text>
            </View>
          </View>
        </View>

        {/* Admin Actions */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Administrative Functions</Text>

          <View style={styles.actionGrid}>
            {adminActions.map((action, index) => {
              const IconComponent = action.icon;
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.actionCard}
                  onPress={() => router.push(action.route as any)}
                >
                  <View
                    style={[
                      styles.actionIcon,
                      { backgroundColor: `${action.color}20` },
                    ]}
                  >
                    <IconComponent size={28} color={action.color} />
                  </View>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionDescription}>
                    {action.description}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStatsCard}>
          <Text style={styles.sectionTitle}>Quick Statistics</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>2,847</Text>
              <Text style={styles.statText}>Packages Today</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>156</Text>
              <Text style={styles.statText}>Active Drivers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>89</Text>
              <Text style={styles.statText}>Routes in Progress</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>94.2%</Text>
              <Text style={styles.statText}>On-Time Delivery</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>4.6/5</Text>
              <Text style={styles.statText}>Customer Rating</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>$12.4K</Text>
              <Text style={styles.statText}>Daily Revenue</Text>
            </View>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 4,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  metricCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  performanceCard: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  performanceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  performanceItem: {
    width: "48%",
    alignItems: "center",
    marginBottom: 16,
  },
  performanceLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  performanceValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginTop: 4,
  },
  actionsSection: {
    paddingHorizontal: 20,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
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
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 11,
    color: "#666",
    lineHeight: 16,
  },
  quickStatsCard: {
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
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
  },
  statText: {
    fontSize: 11,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
});
