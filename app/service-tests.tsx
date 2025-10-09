import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import {
  runServiceTests,
  testExperiments,
  testWeights,
  testTraffic,
} from "@/services/ServiceTests";
import { Play, CheckCircle, XCircle, Clock, Zap } from "lucide-react-native";

interface TestSummary {
  total: number;
  passed: number;
  failed: number;
  totalDuration: number;
}

export default function ServiceTestsScreen() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<TestSummary | null>(null);
  const [lastRun, setLastRun] = useState<Date | null>(null);

  const runAllTests = async () => {
    setRunning(true);
    setResults(null);

    try {
      console.log("🚀 Starting comprehensive service tests...");
      const testResults = await runServiceTests();
      setResults(testResults.summary);
      setLastRun(new Date());

      Alert.alert(
        "Tests Complete",
        `${testResults.summary.passed}/${testResults.summary.total} tests passed\n` +
          `Duration: ${testResults.summary.totalDuration}ms\n` +
          `Success Rate: ${((testResults.summary.passed / testResults.summary.total) * 100).toFixed(1)}%`,
        [{ text: "OK" }],
      );
    } catch (error) {
      Alert.alert("Test Error", String(error));
    } finally {
      setRunning(false);
    }
  };

  const runIndividualTest = async (
    testName: string,
    testFn: () => Promise<any>,
  ) => {
    setRunning(true);

    try {
      console.log(`🧪 Running ${testName} tests...`);
      const testResults = await testFn();
      const passed = testResults.filter((r: any) => r.passed).length;
      const total = testResults.length;

      Alert.alert(
        `${testName} Tests Complete`,
        `${passed}/${total} tests passed`,
        [{ text: "OK" }],
      );
    } catch (error) {
      Alert.alert("Test Error", String(error));
    } finally {
      setRunning(false);
    }
  };

  const getStatusColor = () => {
    if (!results) return "#6B7280";
    if (results.failed === 0) return "#10B981";
    if (results.passed > results.failed) return "#F59E0B";
    return "#EF4444";
  };

  const getStatusIcon = () => {
    if (!results) return <Clock size={20} color="#6B7280" />;
    if (results.failed === 0) return <CheckCircle size={20} color="#10B981" />;
    if (results.passed > results.failed)
      return <XCircle size={20} color="#F59E0B" />;
    return <XCircle size={20} color="#EF4444" />;
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: "Service Tests",
          headerStyle: { backgroundColor: "#1F2937" },
          headerTintColor: "white",
        }}
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Enterprise Services Test Suite</Text>
          <Text style={styles.subtitle}>
            Validate ExperimentService, WeightsService, and TrafficService
            functionality
          </Text>
        </View>

        {results && (
          <View style={styles.resultsCard}>
            <View style={styles.resultsHeader}>
              {getStatusIcon()}
              <Text style={styles.resultsTitle}>Last Test Results</Text>
            </View>

            <View style={styles.metricsGrid}>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>{results.total}</Text>
                <Text style={styles.metricLabel}>Total Tests</Text>
              </View>

              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: "#10B981" }]}>
                  {results.passed}
                </Text>
                <Text style={styles.metricLabel}>Passed</Text>
              </View>

              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: "#EF4444" }]}>
                  {results.failed}
                </Text>
                <Text style={styles.metricLabel}>Failed</Text>
              </View>

              <View style={styles.metric}>
                <Text style={styles.metricValue}>
                  {results.totalDuration}ms
                </Text>
                <Text style={styles.metricLabel}>Duration</Text>
              </View>
            </View>

            <View style={styles.successRate}>
              <Text style={styles.successRateLabel}>Success Rate</Text>
              <Text
                style={[styles.successRateValue, { color: getStatusColor() }]}
              >
                {((results.passed / results.total) * 100).toFixed(1)}%
              </Text>
            </View>

            {lastRun && (
              <Text style={styles.timestamp}>
                Last run: {lastRun.toLocaleTimeString()}
              </Text>
            )}
          </View>
        )}

        <View style={styles.testButtons}>
          <TouchableOpacity
            style={[styles.primaryButton, running && styles.disabledButton]}
            onPress={runAllTests}
            disabled={running}
          >
            {running ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Play size={20} color="white" />
            )}
            <Text style={styles.primaryButtonText}>
              {running ? "Running Tests..." : "Run All Tests"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Individual Service Tests</Text>

          <TouchableOpacity
            style={[styles.secondaryButton, running && styles.disabledButton]}
            onPress={() =>
              runIndividualTest("ExperimentService", testExperiments)
            }
            disabled={running}
          >
            <Zap size={16} color="#007AFF" />
            <Text style={styles.secondaryButtonText}>Test Experiments</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, running && styles.disabledButton]}
            onPress={() => runIndividualTest("WeightsService", testWeights)}
            disabled={running}
          >
            <Zap size={16} color="#007AFF" />
            <Text style={styles.secondaryButtonText}>Test Weights</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, running && styles.disabledButton]}
            onPress={() => runIndividualTest("TrafficService", testTraffic)}
            disabled={running}
          >
            <Zap size={16} color="#007AFF" />
            <Text style={styles.secondaryButtonText}>Test Traffic</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>What These Tests Cover</Text>

          <View style={styles.testCategory}>
            <Text style={styles.categoryTitle}>🔬 ExperimentService</Text>
            <Text style={styles.categoryDescription}>
              • Deterministic A/B assignment{"\n"}• Metrics recording & analysis
              {"\n"}• Safety gate functionality{"\n"}• Rollout percentage
              updates
            </Text>
          </View>

          <View style={styles.testCategory}>
            <Text style={styles.categoryTitle}>⚖️ WeightsService</Text>
            <Text style={styles.categoryDescription}>
              • Weight validation rules{"\n"}• Hierarchical resolution (driver →
              region → global){"\n"}• Configuration history & rollback{"\n"}•
              Recommendation engine
            </Text>
          </View>

          <View style={styles.testCategory}>
            <Text style={styles.categoryTitle}>🚗 TrafficService</Text>
            <Text style={styles.categoryDescription}>
              • Matrix generation with fallbacks{"\n"}• Caching functionality
              {"\n"}• Large dataset clustering{"\n"}• Route calculation accuracy
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            💡 Check the console for detailed test output and debugging
            information
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    lineHeight: 22,
  },
  resultsCard: {
    backgroundColor: "white",
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginLeft: 8,
  },
  metricsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  metric: {
    alignItems: "center",
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  successRate: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    marginBottom: 8,
  },
  successRateLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  successRateValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
  timestamp: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
  },
  testButtons: {
    padding: 16,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007AFF",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  secondaryButtonText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  infoCard: {
    backgroundColor: "white",
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 16,
  },
  testCategory: {
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  categoryDescription: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 18,
  },
});
