import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Navigation,
  MapPin,
  Clock,
  Zap,
  TrendingUp,
  Settings,
  RefreshCw,
  Route,
  Target,
  Gauge,
} from "lucide-react-native";
import { useRoute } from "@/providers/RouteProvider";

interface OptimizationSettings {
  prioritizeExpress: boolean;
  avoidTraffic: boolean;
  minimizeDistance: boolean;
  considerTimeWindows: boolean;
  balanceWorkload: boolean;
}

interface OptimizationResult {
  originalDistance: number;
  optimizedDistance: number;
  timeSaved: number;
  fuelSaved: number;
  efficiency: number;
  reorderedStops: number[];
}

export default function RouteOptimizationScreen() {
  const { currentRoute, stats } = useRoute();
  const [settings, setSettings] = useState<OptimizationSettings>({
    prioritizeExpress: true,
    avoidTraffic: true,
    minimizeDistance: true,
    considerTimeWindows: false,
    balanceWorkload: true,
  });
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const optimizeRoute = async () => {
    if (!currentRoute) {
      Alert.alert("No Route", "No route available to optimize");
      return;
    }

    setOptimizing(true);

    // Simulate optimization algorithm
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const mockResult: OptimizationResult = {
      originalDistance: 45.2,
      optimizedDistance: 38.7,
      timeSaved: 35,
      fuelSaved: 2.3,
      efficiency: 85.6,
      reorderedStops: [1, 3, 2, 5, 4, 7, 6, 8],
    };

    setResult(mockResult);
    setOptimizing(false);
  };

  const applyOptimization = () => {
    Alert.alert(
      "Apply Optimization",
      "This will reorder your route stops. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Apply",
          onPress: () => {
            Alert.alert("Success", "Route has been optimized!");
            setResult(null);
          },
        },
      ],
    );
  };

  const resetOptimization = () => {
    setResult(null);
  };

  const updateSetting = (key: keyof OptimizationSettings, value: boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Navigation size={24} color="#003F87" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Route Optimization</Text>
            <Text style={styles.headerSubtitle}>AI-powered route planning</Text>
          </View>
        </View>

        {/* Current Route Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>Current Route</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <MapPin size={20} color="#003F87" />
              <Text style={styles.statValue}>{stats.totalStops}</Text>
              <Text style={styles.statLabel}>Stops</Text>
            </View>
            <View style={styles.statItem}>
              <Clock size={20} color="#003F87" />
              <Text style={styles.statValue}>{stats.estimatedTime}</Text>
              <Text style={styles.statLabel}>Est. Time</Text>
            </View>
            <View style={styles.statItem}>
              <Route size={20} color="#003F87" />
              <Text style={styles.statValue}>45.2</Text>
              <Text style={styles.statLabel}>Miles</Text>
            </View>
            <View style={styles.statItem}>
              <Gauge size={20} color="#003F87" />
              <Text style={styles.statValue}>72%</Text>
              <Text style={styles.statLabel}>Efficiency</Text>
            </View>
          </View>
        </View>

        {/* Optimization Settings */}
        <View style={styles.settingsCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Optimization Settings</Text>
            <TouchableOpacity
              onPress={() => setShowAdvanced(!showAdvanced)}
              style={styles.advancedToggle}
            >
              <Settings size={16} color="#003F87" />
              <Text style={styles.advancedText}>Advanced</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingsList}>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Zap size={20} color="#FF9800" />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Prioritize Express</Text>
                  <Text style={styles.settingDescription}>
                    Deliver express packages first
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.prioritizeExpress}
                onValueChange={(value) =>
                  updateSetting("prioritizeExpress", value)
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Navigation size={20} color="#4CAF50" />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Avoid Traffic</Text>
                  <Text style={styles.settingDescription}>
                    Use real-time traffic data
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.avoidTraffic}
                onValueChange={(value) => updateSetting("avoidTraffic", value)}
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Target size={20} color="#2196F3" />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Minimize Distance</Text>
                  <Text style={styles.settingDescription}>
                    Shortest total route distance
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.minimizeDistance}
                onValueChange={(value) =>
                  updateSetting("minimizeDistance", value)
                }
                trackColor={{ false: "#e0e0e0", true: "#003F87" }}
              />
            </View>

            {showAdvanced && (
              <>
                <View style={styles.settingItem}>
                  <View style={styles.settingInfo}>
                    <Clock size={20} color="#9C27B0" />
                    <View style={styles.settingText}>
                      <Text style={styles.settingTitle}>Time Windows</Text>
                      <Text style={styles.settingDescription}>
                        Consider delivery time constraints
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={settings.considerTimeWindows}
                    onValueChange={(value) =>
                      updateSetting("considerTimeWindows", value)
                    }
                    trackColor={{ false: "#e0e0e0", true: "#003F87" }}
                  />
                </View>

                <View style={styles.settingItem}>
                  <View style={styles.settingInfo}>
                    <TrendingUp size={20} color="#FF5722" />
                    <View style={styles.settingText}>
                      <Text style={styles.settingTitle}>Balance Workload</Text>
                      <Text style={styles.settingDescription}>
                        Distribute packages evenly
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={settings.balanceWorkload}
                    onValueChange={(value) =>
                      updateSetting("balanceWorkload", value)
                    }
                    trackColor={{ false: "#e0e0e0", true: "#003F87" }}
                  />
                </View>
              </>
            )}
          </View>
        </View>

        {/* Optimization Results */}
        {result && (
          <View style={styles.resultsCard}>
            <Text style={styles.cardTitle}>Optimization Results</Text>

            <View style={styles.improvementStats}>
              <View style={styles.improvementItem}>
                <Text style={styles.improvementValue}>
                  -
                  {(result.originalDistance - result.optimizedDistance).toFixed(
                    1,
                  )}{" "}
                  mi
                </Text>
                <Text style={styles.improvementLabel}>Distance Saved</Text>
              </View>
              <View style={styles.improvementItem}>
                <Text style={styles.improvementValue}>
                  {result.timeSaved} min
                </Text>
                <Text style={styles.improvementLabel}>Time Saved</Text>
              </View>
              <View style={styles.improvementItem}>
                <Text style={styles.improvementValue}>
                  ${result.fuelSaved.toFixed(2)}
                </Text>
                <Text style={styles.improvementLabel}>Fuel Saved</Text>
              </View>
              <View style={styles.improvementItem}>
                <Text style={styles.improvementValue}>
                  {result.efficiency}%
                </Text>
                <Text style={styles.improvementLabel}>Efficiency</Text>
              </View>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={applyOptimization}
              >
                <Text style={styles.applyButtonText}>Apply Optimization</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetOptimization}
              >
                <RefreshCw size={16} color="#666" />
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Optimize Button */}
        <TouchableOpacity
          style={[
            styles.optimizeButton,
            optimizing && styles.optimizeButtonDisabled,
          ]}
          onPress={optimizeRoute}
          disabled={optimizing}
        >
          {optimizing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Zap size={20} color="#fff" />
          )}
          <Text style={styles.optimizeButtonText}>
            {optimizing ? "Optimizing Route..." : "Optimize Route"}
          </Text>
        </TouchableOpacity>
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
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  statsCard: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  settingsCard: {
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
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  advancedToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  advancedText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "500",
  },
  settingsList: {
    gap: 16,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  settingDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  resultsCard: {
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
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
  },
  improvementStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  improvementItem: {
    alignItems: "center",
  },
  improvementValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  improvementLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
  },
  applyButton: {
    flex: 1,
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    gap: 4,
  },
  resetButtonText: {
    color: "#666",
    fontSize: 14,
  },
  optimizeButton: {
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  optimizeButtonDisabled: {
    backgroundColor: "#ccc",
  },
  optimizeButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
