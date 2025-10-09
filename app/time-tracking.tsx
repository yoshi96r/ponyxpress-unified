import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Clock,
  Play,
  Pause,
  Coffee,
  Utensils,
  AlertCircle,
  CheckCircle,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface TimeEntry {
  id: string;
  type: "work" | "break" | "lunch";
  startTime: Date;
  endTime?: Date;
  duration?: number;
}

export default function TimeTrackingScreen() {
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [totalWorkTime, setTotalWorkTime] = useState(0);
  const [totalBreakTime, setTotalBreakTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    loadTimeEntries();
    const interval = setInterval(() => {
      if (currentEntry && !currentEntry.endTime) {
        const elapsed = Date.now() - currentEntry.startTime.getTime();
        setElapsedTime(elapsed);
      }
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [currentEntry]);

  const loadTimeEntries = async () => {
    try {
      const stored = await AsyncStorage.getItem("time_entries");
      if (stored) {
        const entries = JSON.parse(stored).map((entry: any) => ({
          ...entry,
          startTime: new Date(entry.startTime),
          endTime: entry.endTime ? new Date(entry.endTime) : undefined,
        }));
        setTimeEntries(entries);
        calculateTotals(entries);

        // Check for active entry
        const active = entries.find((entry: TimeEntry) => !entry.endTime);
        if (active) {
          setCurrentEntry(active);
        }
      }
    } catch (error) {
      console.error("Failed to load time entries:", error);
    }
  };

  const saveTimeEntries = async (entries: TimeEntry[]) => {
    try {
      await AsyncStorage.setItem("time_entries", JSON.stringify(entries));
    } catch (error) {
      console.error("Failed to save time entries:", error);
    }
  };

  const calculateTotals = (entries: TimeEntry[]) => {
    let workTime = 0;
    let breakTime = 0;

    entries.forEach((entry) => {
      if (entry.duration) {
        if (entry.type === "work") {
          workTime += entry.duration;
        } else {
          breakTime += entry.duration;
        }
      }
    });

    setTotalWorkTime(workTime);
    setTotalBreakTime(breakTime);
  };

  const startTimer = (type: "work" | "break" | "lunch") => {
    if (currentEntry) {
      Alert.alert("Timer Active", "Please stop the current timer first.");
      return;
    }

    const newEntry: TimeEntry = {
      id: Date.now().toString(),
      type,
      startTime: new Date(),
    };

    setCurrentEntry(newEntry);
    const updatedEntries = [...timeEntries, newEntry];
    setTimeEntries(updatedEntries);
    saveTimeEntries(updatedEntries);
  };

  const stopTimer = () => {
    if (!currentEntry) return;

    const endTime = new Date();
    const duration = endTime.getTime() - currentEntry.startTime.getTime();

    const completedEntry = {
      ...currentEntry,
      endTime,
      duration,
    };

    const updatedEntries = timeEntries.map((entry) =>
      entry.id === currentEntry.id ? completedEntry : entry,
    );

    setTimeEntries(updatedEntries);
    setCurrentEntry(null);
    setElapsedTime(0);
    calculateTotals(updatedEntries);
    saveTimeEntries(updatedEntries);
  };

  const formatTime = (milliseconds: number) => {
    const hours = Math.floor(milliseconds / (1000 * 60 * 60));
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const getTimerColor = (type: string) => {
    switch (type) {
      case "work":
        return "#4CAF50";
      case "break":
        return "#FF9800";
      case "lunch":
        return "#2196F3";
      default:
        return "#666";
    }
  };

  const checkOvertimeAlert = () => {
    const eightHours = 8 * 60 * 60 * 1000;
    if (totalWorkTime > eightHours) {
      return (
        <View style={styles.alertCard}>
          <AlertCircle size={20} color="#FF5722" />
          <Text style={styles.alertText}>
            Overtime: {formatTime(totalWorkTime - eightHours)}
          </Text>
        </View>
      );
    }
    return null;
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Current Timer */}
        <View style={styles.timerCard}>
          <Text style={styles.sectionTitle}>Current Activity</Text>

          {currentEntry ? (
            <View style={styles.activeTimer}>
              <View
                style={[
                  styles.timerIcon,
                  { backgroundColor: getTimerColor(currentEntry.type) },
                ]}
              >
                <Clock size={32} color="#fff" />
              </View>
              <Text style={styles.timerType}>
                {currentEntry.type.charAt(0).toUpperCase() +
                  currentEntry.type.slice(1)}
              </Text>
              <Text style={styles.timerTime}>{formatTime(elapsedTime)}</Text>
              <TouchableOpacity style={styles.stopButton} onPress={stopTimer}>
                <Pause size={20} color="#fff" />
                <Text style={styles.stopButtonText}>Stop</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.inactiveTimer}>
              <Text style={styles.inactiveText}>No active timer</Text>
              <Text style={styles.inactiveSubtext}>
                Start tracking your time
              </Text>
            </View>
          )}
        </View>

        {/* Timer Controls */}
        <View style={styles.controlsCard}>
          <Text style={styles.sectionTitle}>Start Timer</Text>

          <View style={styles.buttonGrid}>
            <TouchableOpacity
              style={[styles.timerButton, { backgroundColor: "#4CAF50" }]}
              onPress={() => startTimer("work")}
              disabled={!!currentEntry}
            >
              <Play size={24} color="#fff" />
              <Text style={styles.buttonText}>Work</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.timerButton, { backgroundColor: "#FF9800" }]}
              onPress={() => startTimer("break")}
              disabled={!!currentEntry}
            >
              <Coffee size={24} color="#fff" />
              <Text style={styles.buttonText}>Break</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.timerButton, { backgroundColor: "#2196F3" }]}
              onPress={() => startTimer("lunch")}
              disabled={!!currentEntry}
            >
              <Utensils size={24} color="#fff" />
              <Text style={styles.buttonText}>Lunch</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Daily Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Today&apos;s Summary</Text>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatTime(totalWorkTime)}
              </Text>
              <Text style={styles.summaryLabel}>Work Time</Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatTime(totalBreakTime)}
              </Text>
              <Text style={styles.summaryLabel}>Break Time</Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {formatTime(totalWorkTime + totalBreakTime)}
              </Text>
              <Text style={styles.summaryLabel}>Total Time</Text>
            </View>
          </View>

          {checkOvertimeAlert()}
        </View>

        {/* Recent Entries */}
        <View style={styles.historyCard}>
          <Text style={styles.sectionTitle}>Recent Entries</Text>

          {timeEntries
            .slice(-5)
            .reverse()
            .map((entry) => (
              <View key={entry.id} style={styles.entryItem}>
                <View
                  style={[
                    styles.entryDot,
                    { backgroundColor: getTimerColor(entry.type) },
                  ]}
                />
                <View style={styles.entryContent}>
                  <Text style={styles.entryType}>
                    {entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}
                  </Text>
                  <Text style={styles.entryTime}>
                    {entry.startTime.toLocaleTimeString()} -{" "}
                    {entry.endTime?.toLocaleTimeString() || "Active"}
                  </Text>
                </View>
                <View style={styles.entryDuration}>
                  {entry.duration ? (
                    <View style={styles.durationContainer}>
                      <CheckCircle size={16} color="#4CAF50" />
                      <Text style={styles.durationText}>
                        {formatTime(entry.duration)}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.activeText}>Active</Text>
                  )}
                </View>
              </View>
            ))}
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
  timerCard: {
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
  activeTimer: {
    alignItems: "center",
  },
  timerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  timerType: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  timerTime: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 20,
    fontFamily: "monospace",
  },
  stopButton: {
    backgroundColor: "#FF5722",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  stopButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  inactiveTimer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  inactiveText: {
    fontSize: 18,
    color: "#666",
    marginBottom: 4,
  },
  inactiveSubtext: {
    fontSize: 14,
    color: "#999",
  },
  controlsCard: {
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
  buttonGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timerButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    gap: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  summaryCard: {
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
  summaryGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#003F87",
    fontFamily: "monospace",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3E0",
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  alertText: {
    color: "#FF5722",
    fontSize: 14,
    fontWeight: "500",
  },
  historyCard: {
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
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  entryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  entryContent: {
    flex: 1,
  },
  entryType: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  entryTime: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  entryDuration: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  durationText: {
    fontSize: 12,
    color: "#4CAF50",
    fontFamily: "monospace",
  },
  activeText: {
    fontSize: 12,
    color: "#FF9800",
    fontWeight: "500",
  },
  durationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
