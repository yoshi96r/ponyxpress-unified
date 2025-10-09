import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
} from "react-native";
import { Stack } from "expo-router";
import {
  weightsService,
  AlgorithmWeights,
  WeightConfiguration,
} from "@/services/WeightsService";
import {
  Settings,
  Save,
  RotateCcw,
  TrendingUp,
  AlertTriangle,
} from "lucide-react-native";

type ScopeType = "global" | "region" | "driver";
type ScopeString = "global" | `region:${string}` | `driver:${string}`;

interface WeightEditorProps {
  scope: string;
  weights: AlgorithmWeights;
  onWeightsChange: (weights: AlgorithmWeights) => void;
  onSave: () => void;
  loading?: boolean;
}

function WeightEditor({
  scope,
  weights,
  onWeightsChange,
  onSave,
  loading,
}: WeightEditorProps) {
  const [validation, setValidation] = useState<{
    valid: boolean;
    errors: string[];
  }>({ valid: true, errors: [] });

  useEffect(() => {
    const result = weightsService.validateWeights(weights);
    setValidation(result);
  }, [weights]);

  const updateWeight = (key: keyof AlgorithmWeights, value: string) => {
    const numValue = parseFloat(value) || 0;
    onWeightsChange({ ...weights, [key]: numValue });
  };

  const getRecommendations = () => {
    const recs = weightsService.getWeightRecommendations(scope);
    Alert.alert("Weight Recommendations", recs.reasoning.join("\n\n"), [
      { text: "Cancel", style: "cancel" },
      {
        text: "Apply Recommendations",
        onPress: () => onWeightsChange(recs.recommended),
      },
    ]);
  };

  return (
    <View style={styles.editorContainer}>
      <View style={styles.editorHeader}>
        <Text style={styles.scopeTitle}>{scope}</Text>
        <TouchableOpacity
          onPress={getRecommendations}
          style={styles.recommendButton}
        >
          <TrendingUp size={16} color="#007AFF" />
          <Text style={styles.recommendText}>Recommendations</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weightsGrid}>
        {Object.entries(weights).map(([key, value]) => (
          <View key={key} style={styles.weightItem}>
            <Text style={styles.weightLabel}>
              {key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
            </Text>
            <TextInput
              style={[
                styles.weightInput,
                !validation.valid && styles.weightInputError,
              ]}
              value={value.toString()}
              onChangeText={(text) =>
                updateWeight(key as keyof AlgorithmWeights, text)
              }
              keyboardType="numeric"
              placeholder="0.00"
            />
          </View>
        ))}
      </View>

      {!validation.valid && (
        <View style={styles.validationErrors}>
          <AlertTriangle size={16} color="#FF3B30" />
          <Text style={styles.errorText}>{validation.errors.join(", ")}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.saveButton,
          (!validation.valid || loading) && styles.saveButtonDisabled,
        ]}
        onPress={onSave}
        disabled={!validation.valid || loading}
      >
        {loading ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Save size={16} color="white" />
        )}
        <Text style={styles.saveButtonText}>
          {loading ? "Saving..." : "Save Configuration"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function AdminWeightsScreen() {
  const [selectedScope, setSelectedScope] = useState<ScopeString>("global");
  const [scopeType, setScopeType] = useState<ScopeType>("global");
  const [scopeId, setScopeId] = useState<string>("");
  const [weights, setWeights] = useState<AlgorithmWeights>({
    travel_time: 0.45,
    travel_distance: 0.2,
    priority_violations: -0.15,
    ai_confidence: 0.1,
    risk_penalty: -0.1,
  });
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<WeightConfiguration[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadConfiguration();
  }, [selectedScope]);

  const loadConfiguration = async () => {
    setLoading(true);
    try {
      const config = weightsService.getWeightConfiguration(selectedScope);
      if (config) {
        setWeights(config.weights);
      } else {
        // Load effective weights (with inheritance)
        const parts = selectedScope.split(":");
        const effectiveWeights = await weightsService.getEffectiveWeights({
          driverId: parts[0] === "driver" ? parts[1] : undefined,
          regionId: parts[0] === "region" ? parts[1] : undefined,
        });
        setWeights(effectiveWeights);
      }

      const configHistory =
        weightsService.getConfigurationHistory(selectedScope);
      setHistory(configHistory);
    } catch (error) {
      Alert.alert("Error", "Failed to load configuration");
    } finally {
      setLoading(false);
    }
  };

  const saveConfiguration = async () => {
    setLoading(true);
    try {
      await weightsService.saveWeightConfiguration({
        scope: selectedScope,
        weights,
        active: true,
        description: `Updated weights for ${selectedScope}`,
      });

      Alert.alert("Success", "Weight configuration saved successfully");
      loadConfiguration(); // Reload to get updated history
    } catch (error) {
      Alert.alert("Error", "Failed to save configuration");
    } finally {
      setLoading(false);
    }
  };

  const rollbackToVersion = async (version: number) => {
    Alert.alert(
      "Rollback Configuration",
      `Are you sure you want to rollback to version ${version}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Rollback",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              const success = await weightsService.rollbackConfiguration(
                selectedScope,
                version,
              );
              if (success) {
                Alert.alert(
                  "Success",
                  "Configuration rolled back successfully",
                );
                loadConfiguration();
              } else {
                Alert.alert("Error", "Failed to rollback configuration");
              }
            } catch (error) {
              Alert.alert("Error", "Failed to rollback configuration");
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const updateScope = () => {
    if (scopeType === "global") {
      setSelectedScope("global");
    } else if (scopeId.trim()) {
      const newScope = `${scopeType}:${scopeId.trim()}` as ScopeString;
      setSelectedScope(newScope);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "Algorithm Weights Admin",
          headerRight: () => (
            <TouchableOpacity onPress={() => setShowHistory(!showHistory)}>
              <Settings size={24} color="white" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.container}>
        <View style={styles.scopeSelector}>
          <Text style={styles.sectionTitle}>Scope Configuration</Text>

          <View style={styles.scopeTypeContainer}>
            {(["global", "region", "driver"] as ScopeType[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.scopeTypeButton,
                  scopeType === type && styles.scopeTypeButtonActive,
                ]}
                onPress={() => setScopeType(type)}
              >
                <Text
                  style={[
                    styles.scopeTypeText,
                    scopeType === type && styles.scopeTypeTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {scopeType !== "global" && (
            <TextInput
              style={styles.scopeIdInput}
              placeholder={`Enter ${scopeType} ID`}
              value={scopeId}
              onChangeText={setScopeId}
              onBlur={updateScope}
            />
          )}

          {scopeType === "global" && selectedScope !== "global" && (
            <TouchableOpacity
              style={styles.updateScopeButton}
              onPress={() => setSelectedScope("global")}
            >
              <Text style={styles.updateScopeText}>Switch to Global</Text>
            </TouchableOpacity>
          )}
        </View>

        <WeightEditor
          scope={selectedScope}
          weights={weights}
          onWeightsChange={setWeights}
          onSave={saveConfiguration}
          loading={loading}
        />

        {showHistory && history.length > 0 && (
          <View style={styles.historyContainer}>
            <Text style={styles.sectionTitle}>Configuration History</Text>
            {history.map((config) => (
              <View key={config.id} style={styles.historyItem}>
                <View style={styles.historyHeader}>
                  <Text style={styles.historyVersion}>v{config.version}</Text>
                  <Text style={styles.historyDate}>
                    {new Date(config.updatedAt).toLocaleDateString()}
                  </Text>
                  {config.active && (
                    <View style={styles.activeTag}>
                      <Text style={styles.activeTagText}>ACTIVE</Text>
                    </View>
                  )}
                </View>

                {config.description && (
                  <Text style={styles.historyDescription}>
                    {config.description}
                  </Text>
                )}

                <View style={styles.historyWeights}>
                  {Object.entries(config.weights).map(([key, value]) => (
                    <Text key={key} style={styles.historyWeight}>
                      {key}: {value.toFixed(3)}
                    </Text>
                  ))}
                </View>

                {!config.active && (
                  <TouchableOpacity
                    style={styles.rollbackButton}
                    onPress={() => rollbackToVersion(config.version)}
                  >
                    <RotateCcw size={14} color="#007AFF" />
                    <Text style={styles.rollbackText}>Rollback</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scopeSelector: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold" as const,
    marginBottom: 16,
    color: "#333",
  },
  scopeTypeContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  scopeTypeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  scopeTypeButtonActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  scopeTypeText: {
    color: "#666",
    fontWeight: "500" as const,
  },
  scopeTypeTextActive: {
    color: "white",
  },
  scopeIdInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
  },
  updateScopeButton: {
    marginTop: 8,
    paddingVertical: 8,
    alignItems: "center",
  },
  updateScopeText: {
    color: "#007AFF",
    fontWeight: "500" as const,
  },
  editorContainer: {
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
  editorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  scopeTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#333",
  },
  recommendButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  recommendText: {
    color: "#007AFF",
    marginLeft: 4,
    fontSize: 12,
  },
  weightsGrid: {
    gap: 12,
  },
  weightItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  weightLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#333",
  },
  weightInput: {
    width: 80,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    textAlign: "right",
    fontSize: 14,
  },
  weightInputError: {
    borderColor: "#FF3B30",
  },
  validationErrors: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    padding: 8,
    backgroundColor: "#FFF2F2",
    borderRadius: 6,
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 12,
    marginLeft: 6,
    flex: 1,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  saveButtonDisabled: {
    backgroundColor: "#ccc",
  },
  saveButtonText: {
    color: "white",
    fontWeight: "600" as const,
    marginLeft: 6,
  },
  historyContainer: {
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
  historyItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 12,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  historyVersion: {
    fontWeight: "bold" as const,
    color: "#333",
  },
  historyDate: {
    color: "#666",
    fontSize: 12,
    marginLeft: 8,
  },
  activeTag: {
    backgroundColor: "#34C759",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  activeTagText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold" as const,
  },
  historyDescription: {
    color: "#666",
    fontSize: 12,
    marginBottom: 8,
  },
  historyWeights: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  historyWeight: {
    fontSize: 11,
    color: "#888",
    backgroundColor: "#f8f8f8",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  rollbackButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    alignSelf: "flex-start",
  },
  rollbackText: {
    color: "#007AFF",
    fontSize: 12,
    marginLeft: 4,
  },
});
