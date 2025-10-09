import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Fuel,
  Plus,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  MapPin,
  X,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface FuelEntry {
  id: string;
  date: Date;
  gallons: number;
  pricePerGallon: number;
  totalCost: number;
  odometer: number;
  location: string;
  notes?: string;
}

interface FuelStats {
  totalGallons: number;
  totalCost: number;
  averageMPG: number;
  averagePricePerGallon: number;
  milesThisWeek: number;
  costThisWeek: number;
}

export default function FuelTrackingScreen() {
  const [fuelEntries, setFuelEntries] = useState<FuelEntry[]>([]);
  const [stats, setStats] = useState<FuelStats>({
    totalGallons: 0,
    totalCost: 0,
    averageMPG: 0,
    averagePricePerGallon: 0,
    milesThisWeek: 0,
    costThisWeek: 0,
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEntry, setNewEntry] = useState({
    gallons: "",
    pricePerGallon: "",
    odometer: "",
    location: "",
    notes: "",
  });

  useEffect(() => {
    loadFuelData();
  }, []);

  const loadFuelData = async () => {
    try {
      const stored = await AsyncStorage.getItem("fuel_entries");
      if (stored) {
        const entries = JSON.parse(stored).map((entry: any) => ({
          ...entry,
          date: new Date(entry.date),
        }));
        setFuelEntries(entries);
        calculateStats(entries);
      }
    } catch (error) {
      console.error("Failed to load fuel data:", error);
    }
  };

  const saveFuelData = async (entries: FuelEntry[]) => {
    try {
      await AsyncStorage.setItem("fuel_entries", JSON.stringify(entries));
    } catch (error) {
      console.error("Failed to save fuel data:", error);
    }
  };

  const calculateStats = (entries: FuelEntry[]) => {
    if (entries.length === 0) return;

    const sortedEntries = entries.sort(
      (a, b) => a.date.getTime() - b.date.getTime(),
    );
    const totalGallons = entries.reduce((sum, entry) => sum + entry.gallons, 0);
    const totalCost = entries.reduce((sum, entry) => sum + entry.totalCost, 0);
    const averagePricePerGallon = totalCost / totalGallons;

    // Calculate MPG
    let totalMiles = 0;
    let mpgCalculations = 0;
    for (let i = 1; i < sortedEntries.length; i++) {
      const miles = sortedEntries[i].odometer - sortedEntries[i - 1].odometer;
      if (miles > 0) {
        totalMiles += miles;
        mpgCalculations++;
      }
    }
    const averageMPG =
      mpgCalculations > 0
        ? totalMiles / (totalGallons - sortedEntries[0]?.gallons || 0)
        : 0;

    // This week stats
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const thisWeekEntries = entries.filter((entry) => entry.date >= oneWeekAgo);
    const costThisWeek = thisWeekEntries.reduce(
      (sum, entry) => sum + entry.totalCost,
      0,
    );

    let milesThisWeek = 0;
    if (thisWeekEntries.length > 1) {
      const sortedWeekEntries = thisWeekEntries.sort(
        (a, b) => a.odometer - b.odometer,
      );
      milesThisWeek =
        sortedWeekEntries[sortedWeekEntries.length - 1].odometer -
        sortedWeekEntries[0].odometer;
    }

    setStats({
      totalGallons,
      totalCost,
      averageMPG,
      averagePricePerGallon,
      milesThisWeek,
      costThisWeek,
    });
  };

  const addFuelEntry = () => {
    const gallons = parseFloat(newEntry.gallons);
    const pricePerGallon = parseFloat(newEntry.pricePerGallon);
    const odometer = parseInt(newEntry.odometer);

    if (!gallons || !pricePerGallon || !odometer || !newEntry.location) {
      console.log("Please fill in all required fields");
      return;
    }

    const entry: FuelEntry = {
      id: Date.now().toString(),
      date: new Date(),
      gallons,
      pricePerGallon,
      totalCost: gallons * pricePerGallon,
      odometer,
      location: newEntry.location,
      notes: newEntry.notes,
    };

    const updatedEntries = [...fuelEntries, entry];
    setFuelEntries(updatedEntries);
    calculateStats(updatedEntries);
    saveFuelData(updatedEntries);

    setNewEntry({
      gallons: "",
      pricePerGallon: "",
      odometer: "",
      location: "",
      notes: "",
    });
    setShowAddModal(false);
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getEfficiencyTrend = () => {
    if (fuelEntries.length < 2) return null;

    const recent = fuelEntries.slice(-3);
    const older = fuelEntries.slice(-6, -3);

    if (recent.length === 0 || older.length === 0) return null;

    const recentAvgMPG =
      recent.reduce((sum, entry, index, arr) => {
        if (index === 0) return sum;
        const miles = entry.odometer - arr[index - 1].odometer;
        return sum + miles / entry.gallons;
      }, 0) /
      (recent.length - 1);

    const olderAvgMPG =
      older.reduce((sum, entry, index, arr) => {
        if (index === 0) return sum;
        const miles = entry.odometer - arr[index - 1].odometer;
        return sum + miles / entry.gallons;
      }, 0) /
      (older.length - 1);

    return recentAvgMPG > olderAvgMPG ? "up" : "down";
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Stats Overview */}
        <View style={styles.statsCard}>
          <View style={styles.statsHeader}>
            <Text style={styles.sectionTitle}>Fuel Statistics</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddModal(true)}
            >
              <Plus size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Fuel size={24} color="#003F87" />
              <Text style={styles.statValue}>
                {stats.totalGallons.toFixed(1)}
              </Text>
              <Text style={styles.statLabel}>Total Gallons</Text>
            </View>

            <View style={styles.statItem}>
              <DollarSign size={24} color="#4CAF50" />
              <Text style={styles.statValue}>
                {formatCurrency(stats.totalCost)}
              </Text>
              <Text style={styles.statLabel}>Total Cost</Text>
            </View>

            <View style={styles.statItem}>
              <BarChart3 size={24} color="#FF9800" />
              <Text style={styles.statValue}>
                {stats.averageMPG.toFixed(1)}
              </Text>
              <Text style={styles.statLabel}>Avg MPG</Text>
            </View>

            <View style={styles.statItem}>
              <TrendingUp size={24} color="#2196F3" />
              <Text style={styles.statValue}>
                {formatCurrency(stats.averagePricePerGallon)}
              </Text>
              <Text style={styles.statLabel}>Avg Price/Gal</Text>
            </View>
          </View>
        </View>

        {/* This Week */}
        <View style={styles.weekCard}>
          <Text style={styles.sectionTitle}>This Week</Text>

          <View style={styles.weekStats}>
            <View style={styles.weekStat}>
              <MapPin size={20} color="#666" />
              <Text style={styles.weekStatValue}>{stats.milesThisWeek}</Text>
              <Text style={styles.weekStatLabel}>Miles Driven</Text>
            </View>

            <View style={styles.weekStat}>
              <DollarSign size={20} color="#666" />
              <Text style={styles.weekStatValue}>
                {formatCurrency(stats.costThisWeek)}
              </Text>
              <Text style={styles.weekStatLabel}>Fuel Cost</Text>
            </View>

            <View style={styles.weekStat}>
              {getEfficiencyTrend() === "up" ? (
                <TrendingUp size={20} color="#4CAF50" />
              ) : getEfficiencyTrend() === "down" ? (
                <TrendingDown size={20} color="#F44336" />
              ) : (
                <BarChart3 size={20} color="#666" />
              )}
              <Text style={styles.weekStatValue}>Efficiency</Text>
              <Text style={styles.weekStatLabel}>
                {getEfficiencyTrend() === "up"
                  ? "Improving"
                  : getEfficiencyTrend() === "down"
                    ? "Declining"
                    : "Stable"}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Entries */}
        <View style={styles.entriesCard}>
          <Text style={styles.sectionTitle}>Recent Fill-ups</Text>

          {fuelEntries
            .slice(-5)
            .reverse()
            .map((entry) => (
              <View key={entry.id} style={styles.entryItem}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryDate}>{formatDate(entry.date)}</Text>
                  <Text style={styles.entryCost}>
                    {formatCurrency(entry.totalCost)}
                  </Text>
                </View>

                <View style={styles.entryDetails}>
                  <Text style={styles.entryDetail}>
                    {entry.gallons.toFixed(2)} gal @{" "}
                    {formatCurrency(entry.pricePerGallon)}/gal
                  </Text>
                  <Text style={styles.entryDetail}>
                    Odometer: {entry.odometer.toLocaleString()} mi
                  </Text>
                </View>

                <View style={styles.entryLocation}>
                  <MapPin size={14} color="#666" />
                  <Text style={styles.locationText}>{entry.location}</Text>
                </View>

                {entry.notes && (
                  <Text style={styles.entryNotes}>{entry.notes}</Text>
                )}
              </View>
            ))}

          {fuelEntries.length === 0 && (
            <View style={styles.emptyState}>
              <Fuel size={48} color="#ccc" />
              <Text style={styles.emptyText}>No fuel entries yet</Text>
              <Text style={styles.emptySubtext}>
                Add your first fill-up to start tracking
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add Entry Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Fuel Entry</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Gallons *</Text>
              <TextInput
                style={styles.textInput}
                value={newEntry.gallons}
                onChangeText={(text) =>
                  setNewEntry({ ...newEntry, gallons: text })
                }
                placeholder="0.00"
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Price per Gallon *</Text>
              <TextInput
                style={styles.textInput}
                value={newEntry.pricePerGallon}
                onChangeText={(text) =>
                  setNewEntry({ ...newEntry, pricePerGallon: text })
                }
                placeholder="$0.00"
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Odometer Reading *</Text>
              <TextInput
                style={styles.textInput}
                value={newEntry.odometer}
                onChangeText={(text) =>
                  setNewEntry({ ...newEntry, odometer: text })
                }
                placeholder="Miles"
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Location *</Text>
              <TextInput
                style={styles.textInput}
                value={newEntry.location}
                onChangeText={(text) =>
                  setNewEntry({ ...newEntry, location: text })
                }
                placeholder="Gas station name or address"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newEntry.notes}
                onChangeText={(text) =>
                  setNewEntry({ ...newEntry, notes: text })
                }
                placeholder="Optional notes"
                multiline
                numberOfLines={3}
              />
            </View>

            {newEntry.gallons && newEntry.pricePerGallon && (
              <View style={styles.totalCost}>
                <Text style={styles.totalCostLabel}>Total Cost:</Text>
                <Text style={styles.totalCostValue}>
                  {formatCurrency(
                    parseFloat(newEntry.gallons || "0") *
                      parseFloat(newEntry.pricePerGallon || "0"),
                  )}
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowAddModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveButton} onPress={addFuelEntry}>
              <Text style={styles.saveButtonText}>Save Entry</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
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
  statsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  addButton: {
    backgroundColor: "#003F87",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statItem: {
    width: "48%",
    alignItems: "center",
    marginBottom: 20,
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
    textAlign: "center",
  },
  weekCard: {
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
  weekStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  weekStat: {
    alignItems: "center",
  },
  weekStatValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  weekStatLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  entriesCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  entryItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  entryDate: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  entryCost: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  entryDetails: {
    marginBottom: 8,
  },
  entryDetail: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  entryLocation: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
  },
  entryNotes: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  totalCost: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  totalCostLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  totalCostValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
    marginRight: 6,
  },
  cancelButtonText: {
    fontSize: 16,
    color: "#666",
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    backgroundColor: "#003F87",
    alignItems: "center",
    marginLeft: 6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
});
