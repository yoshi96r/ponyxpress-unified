import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { Stack } from "expo-router";
import { experimentService, Experiment } from "@/services/ExperimentService";
import {
  FlaskConical,
  TrendingUp,
  TrendingDown,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  BarChart3,
  Settings,
} from "lucide-react-native";

interface ExperimentCardProps {
  experiment: Experiment;
  onToggle: (key: string, active: boolean) => void;
  onUpdateRollout: (key: string, percentage: number) => void;
}

function ExperimentCard({
  experiment,
  onToggle,
  onUpdateRollout,
}: ExperimentCardProps) {
  const [rolloutInput, setRolloutInput] = useState(
    experiment.rolloutPercentage.toString(),
  );
  const [analysis, setAnalysis] = useState<any>(null);

  useEffect(() => {
    const loadAnalysis = async () => {
      try {
        const analysisData = await experimentService.getExperimentAnalysis(
          experiment.key,
        );
        setAnalysis(analysisData);
      } catch (error) {
        console.error("Failed to load experiment analysis:", error);
      }
    };
    loadAnalysis();
  }, [experiment.key]);

  const handleRolloutUpdate = () => {
    const newPercentage = parseInt(rolloutInput) || 0;
    if (newPercentage !== experiment.rolloutPercentage) {
      onUpdateRollout(experiment.key, newPercentage);
    }
  };

  const getStatusColor = () => {
    if (!experiment.active) return "#666";
    if (analysis?.lift.timeSaved && analysis.lift.timeSaved > 0)
      return "#34C759";
    if (analysis?.lift.timeSaved && analysis.lift.timeSaved < -5)
      return "#FF3B30";
    return "#FF9500";
  };

  const getStatusIcon = () => {
    if (!experiment.active) return <XCircle size={16} color="#666" />;
    if (analysis?.lift.timeSaved && analysis.lift.timeSaved > 0)
      return <TrendingUp size={16} color="#34C759" />;
    if (analysis?.lift.timeSaved && analysis.lift.timeSaved < -5)
      return <TrendingDown size={16} color="#FF3B30" />;
    return <AlertTriangle size={16} color="#FF9500" />;
  };

  return (
    <View style={styles.experimentCard}>
      <View style={styles.experimentHeader}>
        <View style={styles.experimentTitle}>
          <FlaskConical size={20} color={getStatusColor()} />
          <Text style={styles.experimentName}>{experiment.name}</Text>
          {getStatusIcon()}
        </View>

        <Switch
          value={experiment.active}
          onValueChange={(active) => onToggle(experiment.key, active)}
          trackColor={{ false: "#ccc", true: "#34C759" }}
        />
      </View>

      <Text style={styles.experimentDescription}>{experiment.description}</Text>

      <View style={styles.experimentStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Rollout</Text>
          <Text style={styles.statValue}>{experiment.rolloutPercentage}%</Text>
        </View>

        {analysis && (
          <>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Sample Size</Text>
              <Text style={styles.statValue}>
                {analysis.control.count + analysis.treatment.count}
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Time Saved</Text>
              <Text
                style={[
                  styles.statValue,
                  {
                    color:
                      (analysis.lift.timeSaved ?? 0) > 0
                        ? "#34C759"
                        : "#FF3B30",
                  },
                ]}
              >
                {(analysis.lift.timeSaved ?? 0) > 0 ? "+" : ""}
                {(analysis.lift.timeSaved ?? 0).toFixed(1)}min
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Significance</Text>
              <Text
                style={[
                  styles.statValue,
                  { color: analysis.significance ? "#34C759" : "#FF9500" },
                ]}
              >
                {analysis.significance ? "Yes" : "No"}
              </Text>
            </View>
          </>
        )}
      </View>

      {analysis && (
        <View style={styles.variantComparison}>
          <View style={styles.variantItem}>
            <Text style={styles.variantLabel}>Control</Text>
            <Text style={styles.variantValue}>
              {analysis.control.avgTimeSaved.toFixed(1)}min avg
            </Text>
            <Text style={styles.variantCount}>
              {analysis.control.count} routes
            </Text>
          </View>

          <View style={styles.variantDivider} />

          <View style={styles.variantItem}>
            <Text style={styles.variantLabel}>Treatment</Text>
            <Text style={styles.variantValue}>
              {analysis.treatment.avgTimeSaved.toFixed(1)}min avg
            </Text>
            <Text style={styles.variantCount}>
              {analysis.treatment.count} routes
            </Text>
          </View>
        </View>
      )}

      <View style={styles.safetyGate}>
        <Text style={styles.safetyTitle}>Safety Gates</Text>
        <Text style={styles.safetyText}>
          Max travel time increase:{" "}
          {experiment.safetyGate.maxTravelTimeIncrease}%
        </Text>
        <Text style={styles.safetyText}>
          Auto-disable threshold:{" "}
          {(experiment.safetyGate.autoDisableThreshold * 100).toFixed(0)}%
        </Text>
        <Text style={styles.safetyText}>
          Min sample size: {experiment.safetyGate.minSampleSize}
        </Text>
      </View>

      <View style={styles.rolloutControls}>
        <Text style={styles.rolloutLabel}>Adjust Rollout:</Text>
        <View style={styles.rolloutInputContainer}>
          <TouchableOpacity
            style={styles.rolloutButton}
            onPress={() => {
              const newValue = Math.max(0, experiment.rolloutPercentage - 5);
              setRolloutInput(newValue.toString());
              onUpdateRollout(experiment.key, newValue);
            }}
          >
            <Text style={styles.rolloutButtonText}>-5%</Text>
          </TouchableOpacity>

          <Text style={styles.rolloutDisplay}>
            {experiment.rolloutPercentage}%
          </Text>

          <TouchableOpacity
            style={styles.rolloutButton}
            onPress={() => {
              const newValue = Math.min(100, experiment.rolloutPercentage + 5);
              setRolloutInput(newValue.toString());
              onUpdateRollout(experiment.key, newValue);
            }}
          >
            <Text style={styles.rolloutButtonText}>+5%</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default function AdminExperimentsScreen() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadExperiments();
  }, []);

  const loadExperiments = async () => {
    try {
      const allExperiments = await experimentService.getAllExperiments();
      setExperiments(allExperiments);
    } catch (error) {
      Alert.alert("Error", "Failed to load experiments");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleToggleExperiment = async (key: string, active: boolean) => {
    try {
      const experiment = experiments.find((e) => e.key === key);
      if (experiment) {
        experiment.active = active;
        experiment.updatedAt = new Date().toISOString();

        // In a real app, this would make an API call
        // For now, we'll just update the local state
        setExperiments([...experiments]);

        Alert.alert(
          "Success",
          `Experiment ${active ? "activated" : "deactivated"} successfully`,
        );
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update experiment");
    }
  };

  const handleUpdateRollout = async (key: string, percentage: number) => {
    try {
      const success = await experimentService.updateRollout(key, percentage);
      if (success) {
        await loadExperiments();
        Alert.alert("Success", `Rollout updated to ${percentage}%`);
      } else {
        Alert.alert("Error", "Failed to update rollout");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update rollout");
    }
  };

  const showOverallStats = async () => {
    try {
      const activeExperiments = experiments.filter((e) => e.active);
      const totalMetrics = await experimentService.getMetrics();

      Alert.alert(
        "Experiment Overview",
        `Active Experiments: ${activeExperiments.length}\n` +
          `Total Metrics Recorded: ${totalMetrics.length}\n` +
          `Last 24h Metrics: ${
            totalMetrics.filter(
              (m) =>
                Date.now() - new Date(m.timestamp).getTime() <
                24 * 60 * 60 * 1000,
            ).length
          }`,
      );
    } catch (error) {
      Alert.alert("Error", "Failed to load metrics");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading experiments...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "A/B Testing Dashboard",
          headerRight: () => (
            <TouchableOpacity onPress={showOverallStats}>
              <BarChart3 size={24} color="white" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.container}
        onScroll={() => {
          if (refreshing) {
            setRefreshing(true);
            loadExperiments();
          }
        }}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Active Experiments</Text>
          <Text style={styles.headerSubtitle}>
            Monitor and control A/B tests for route optimization
          </Text>
        </View>

        {experiments.length === 0 ? (
          <View style={styles.emptyState}>
            <FlaskConical size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No Experiments</Text>
            <Text style={styles.emptySubtitle}>
              No experiments are currently configured
            </Text>
          </View>
        ) : (
          experiments.map((experiment) => (
            <ExperimentCard
              key={experiment.key}
              experiment={experiment}
              onToggle={handleToggleExperiment}
              onUpdateRollout={handleUpdateRollout}
            />
          ))
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            💡 Experiments automatically disable if safety gates are triggered
          </Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  header: {
    backgroundColor: "white",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#333",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  experimentCard: {
    backgroundColor: "white",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  experimentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  experimentTitle: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  experimentName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#333",
    marginLeft: 8,
    marginRight: 8,
    flex: 1,
  },
  experimentDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
  },
  experimentStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#333",
  },
  variantComparison: {
    flexDirection: "row",
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  variantItem: {
    flex: 1,
    alignItems: "center",
  },
  variantDivider: {
    width: 1,
    backgroundColor: "#ddd",
    marginHorizontal: 12,
  },
  variantLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#666",
    marginBottom: 4,
  },
  variantValue: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#333",
    marginBottom: 2,
  },
  variantCount: {
    fontSize: 11,
    color: "#888",
  },
  safetyGate: {
    backgroundColor: "#FFF9E6",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  safetyTitle: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#B8860B",
    marginBottom: 6,
  },
  safetyText: {
    fontSize: 11,
    color: "#B8860B",
    marginBottom: 2,
  },
  rolloutControls: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 16,
  },
  rolloutLabel: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#333",
    marginBottom: 8,
  },
  rolloutInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  rolloutButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginHorizontal: 8,
  },
  rolloutButtonText: {
    color: "white",
    fontWeight: "600" as const,
    fontSize: 14,
  },
  rolloutDisplay: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#333",
    minWidth: 60,
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#333",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  footer: {
    padding: 20,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: "#888",
    textAlign: "center",
  },
});
