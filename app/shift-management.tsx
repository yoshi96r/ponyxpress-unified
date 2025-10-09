import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Clock,
  Play,
  Pause,
  Square,
  Coffee,
  AlertTriangle,
} from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface ShiftData {
  id: string;
  startTime: Date;
  endTime?: Date;
  breaks: {
    id: string;
    startTime: Date;
    endTime?: Date;
    type: "lunch" | "break" | "emergency";
  }[];
  status: "active" | "on_break" | "completed";
  totalHours: number;
  overtimeHours: number;
}

export default function ShiftManagementScreen() {
  const { getItem, setItem } = useStorage();
  const [currentShift, setCurrentShift] = useState<ShiftData | null>(null);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [autoBreakReminder, setAutoBreakReminder] = useState(true);

  useEffect(() => {
    loadCurrentShift();
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const loadCurrentShift = async () => {
    try {
      const shiftData = await getItem("current_shift");
      if (shiftData) {
        const shift = JSON.parse(shiftData);
        shift.startTime = new Date(shift.startTime);
        if (shift.endTime) shift.endTime = new Date(shift.endTime);
        shift.breaks = shift.breaks.map((b: any) => ({
          ...b,
          startTime: new Date(b.startTime),
          endTime: b.endTime ? new Date(b.endTime) : undefined,
        }));
        setCurrentShift(shift);
        setIsOnBreak(shift.status === "on_break");
      }
    } catch (error) {
      console.error("Failed to load shift data:", error);
    }
  };

  const startShift = async () => {
    const newShift: ShiftData = {
      id: Date.now().toString(),
      startTime: new Date(),
      breaks: [],
      status: "active",
      totalHours: 0,
      overtimeHours: 0,
    };

    setCurrentShift(newShift);
    await setItem("current_shift", JSON.stringify(newShift));
    console.log("✅ Shift started");
  };

  const endShift = async () => {
    if (!currentShift) return;

    Alert.alert("End Shift", "Are you sure you want to end your shift?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "End Shift",
        style: "destructive",
        onPress: async () => {
          const endTime = new Date();
          const totalHours =
            (endTime.getTime() - currentShift.startTime.getTime()) /
            (1000 * 60 * 60);
          const overtimeHours = Math.max(0, totalHours - 8);

          const completedShift = {
            ...currentShift,
            endTime,
            status: "completed" as const,
            totalHours,
            overtimeHours,
          };

          // Save to shift history
          const history = await getItem("shift_history");
          const shiftHistory = history ? JSON.parse(history) : [];
          shiftHistory.push(completedShift);
          await setItem("shift_history", JSON.stringify(shiftHistory));

          // Clear current shift
          await setItem("current_shift", "");
          setCurrentShift(null);
          setIsOnBreak(false);
          console.log("✅ Shift ended");
        },
      },
    ]);
  };

  const startBreak = async (
    type: "lunch" | "break" | "emergency" = "break",
  ) => {
    if (!currentShift) return;

    const newBreak = {
      id: Date.now().toString(),
      startTime: new Date(),
      type,
    };

    const updatedShift = {
      ...currentShift,
      breaks: [...currentShift.breaks, newBreak],
      status: "on_break" as const,
    };

    setCurrentShift(updatedShift);
    setIsOnBreak(true);
    await setItem("current_shift", JSON.stringify(updatedShift));
    console.log(`✅ ${type} break started`);
  };

  const endBreak = async () => {
    if (!currentShift || !isOnBreak) return;

    const currentBreakIndex = currentShift.breaks.findIndex((b) => !b.endTime);
    if (currentBreakIndex === -1) return;

    const updatedBreaks = [...currentShift.breaks];
    updatedBreaks[currentBreakIndex] = {
      ...updatedBreaks[currentBreakIndex],
      endTime: new Date(),
    };

    const updatedShift = {
      ...currentShift,
      breaks: updatedBreaks,
      status: "active" as const,
    };

    setCurrentShift(updatedShift);
    setIsOnBreak(false);
    await setItem("current_shift", JSON.stringify(updatedShift));
    console.log("✅ Break ended");
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDuration = (startTime: Date, endTime?: Date) => {
    const end = endTime || currentTime;
    const duration = (end.getTime() - startTime.getTime()) / (1000 * 60);
    const hours = Math.floor(duration / 60);
    const minutes = Math.floor(duration % 60);
    return `${hours}h ${minutes}m`;
  };

  const getCurrentBreak = () => {
    return currentShift?.breaks.find((b) => !b.endTime);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Current Shift Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Clock size={24} color="#003F87" />
            <Text style={styles.statusTitle}>
              {currentShift ? "Shift Active" : "No Active Shift"}
            </Text>
          </View>

          {currentShift ? (
            <View style={styles.shiftInfo}>
              <Text style={styles.shiftTime}>
                Started: {formatTime(currentShift.startTime)}
              </Text>
              <Text style={styles.shiftDuration}>
                Duration: {formatDuration(currentShift.startTime)}
              </Text>
              {isOnBreak && (
                <View style={styles.breakInfo}>
                  <Text style={styles.breakText}>
                    On {getCurrentBreak()?.type} break
                  </Text>
                  <Text style={styles.breakDuration}>
                    Break duration:{" "}
                    {getCurrentBreak() &&
                      formatDuration(getCurrentBreak()!.startTime)}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={styles.noShiftText}>
              Start your shift to begin tracking time
            </Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          {!currentShift ? (
            <TouchableOpacity style={styles.startButton} onPress={startShift}>
              <Play size={20} color="#fff" />
              <Text style={styles.startButtonText}>Start Shift</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.shiftActions}>
              {!isOnBreak ? (
                <>
                  <TouchableOpacity
                    style={styles.breakButton}
                    onPress={() => startBreak("break")}
                  >
                    <Pause size={20} color="#fff" />
                    <Text style={styles.breakButtonText}>Take Break</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.lunchButton}
                    onPress={() => startBreak("lunch")}
                  >
                    <Coffee size={20} color="#fff" />
                    <Text style={styles.lunchButtonText}>Lunch Break</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={styles.resumeButton}
                  onPress={endBreak}
                >
                  <Play size={20} color="#fff" />
                  <Text style={styles.resumeButtonText}>Resume Work</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.emergencyButton}
                onPress={() => startBreak("emergency")}
              >
                <AlertTriangle size={20} color="#fff" />
                <Text style={styles.emergencyButtonText}>Emergency Break</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.endButton} onPress={endShift}>
                <Square size={20} color="#fff" />
                <Text style={styles.endButtonText}>End Shift</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Break History */}
        {currentShift && currentShift.breaks.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Today's Breaks</Text>
            {currentShift.breaks.map((breakItem) => (
              <View key={breakItem.id} style={styles.breakHistoryItem}>
                <View style={styles.breakHistoryHeader}>
                  <Text style={styles.breakType}>
                    {breakItem.type.charAt(0).toUpperCase() +
                      breakItem.type.slice(1)}
                  </Text>
                  <Text style={styles.breakTime}>
                    {formatTime(breakItem.startTime)}
                    {breakItem.endTime && ` - ${formatTime(breakItem.endTime)}`}
                  </Text>
                </View>
                <Text style={styles.breakDurationText}>
                  Duration:{" "}
                  {formatDuration(breakItem.startTime, breakItem.endTime)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.settingsTitle}>Break Reminders</Text>
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>
              Remind me to take breaks every 2 hours
            </Text>
            <Switch
              value={autoBreakReminder}
              onValueChange={setAutoBreakReminder}
              trackColor={{ false: "#ccc", true: "#003F87" }}
            />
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
  content: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#003F87",
    marginLeft: 12,
  },
  shiftInfo: {
    gap: 8,
  },
  shiftTime: {
    fontSize: 16,
    color: "#333",
  },
  shiftDuration: {
    fontSize: 18,
    fontWeight: "600",
    color: "#003F87",
  },
  breakInfo: {
    backgroundColor: "#FFF3CD",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  breakText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#856404",
  },
  breakDuration: {
    fontSize: 14,
    color: "#856404",
    marginTop: 4,
  },
  noShiftText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  actionSection: {
    marginBottom: 24,
  },
  startButton: {
    backgroundColor: "#28A745",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  shiftActions: {
    gap: 12,
  },
  breakButton: {
    backgroundColor: "#FFC107",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  breakButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  lunchButton: {
    backgroundColor: "#17A2B8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  lunchButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  resumeButton: {
    backgroundColor: "#28A745",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  resumeButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  emergencyButton: {
    backgroundColor: "#DC3545",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  emergencyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  endButton: {
    backgroundColor: "#6C757D",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  endButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  historySection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 16,
  },
  breakHistoryItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 12,
    marginBottom: 12,
  },
  breakHistoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  breakType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  breakTime: {
    fontSize: 14,
    color: "#666",
  },
  breakDurationText: {
    fontSize: 14,
    color: "#666",
  },
  settingsSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingLabel: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
});
