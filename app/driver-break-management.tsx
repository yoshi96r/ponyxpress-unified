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
import { Coffee, Pause, Clock, MapPin, CheckCircle } from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface BreakSession {
  id: string;
  type: "lunch" | "rest" | "personal" | "emergency";
  startTime: string;
  endTime?: string;
  duration?: number; // in minutes
  location: string;
  notes?: string;
  status: "active" | "completed";
}

const breakTypes = [
  {
    id: "lunch",
    label: "Lunch Break",
    icon: "🍽️",
    maxDuration: 60,
    color: "#10B981",
  },
  {
    id: "rest",
    label: "Rest Break",
    icon: "☕",
    maxDuration: 15,
    color: "#3B82F6",
  },
  {
    id: "personal",
    label: "Personal Break",
    icon: "🚻",
    maxDuration: 10,
    color: "#F59E0B",
  },
  {
    id: "emergency",
    label: "Emergency Break",
    icon: "🚨",
    maxDuration: 30,
    color: "#EF4444",
  },
];

export default function DriverBreakManagementScreen() {
  const { getItem, setItem } = useStorage();
  const [currentBreak, setCurrentBreak] = useState<BreakSession | null>(null);
  const [breakHistory, setBreakHistory] = useState<BreakSession[]>([]);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [currentLocation, setCurrentLocation] =
    useState<string>("Current Location");

  useEffect(() => {
    loadBreakData();
    getCurrentLocation();
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (currentBreak && currentBreak.status === "active") {
      interval = setInterval(() => {
        const startTime = new Date(currentBreak.startTime).getTime();
        const now = new Date().getTime();
        const elapsed = Math.floor((now - startTime) / 1000 / 60); // in minutes
        setElapsedTime(elapsed);
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [currentBreak]);

  const loadBreakData = async () => {
    try {
      const activeBreak = await getItem("active_break");
      const history = await getItem("break_history");

      if (activeBreak) {
        setCurrentBreak(JSON.parse(activeBreak));
      }

      if (history) {
        setBreakHistory(JSON.parse(history));
      }
    } catch (error) {
      console.error("Error loading break data:", error);
    }
  };

  const getCurrentLocation = () => {
    // Mock location for demo
    setCurrentLocation("Main St & 5th Ave");
  };

  const startBreak = async (type: string) => {
    try {
      if (currentBreak) {
        Alert.alert(
          "Break in Progress",
          "Please end your current break before starting a new one.",
        );
        return;
      }

      const breakSession: BreakSession = {
        id: `BRK_${Date.now()}`,
        type: type as BreakSession["type"],
        startTime: new Date().toISOString(),
        location: currentLocation,
        status: "active",
      };

      await setItem("active_break", JSON.stringify(breakSession));
      setCurrentBreak(breakSession);
      setElapsedTime(0);

      Alert.alert(
        "Break Started",
        `Your ${getBreakTypeLabel(type)} has started.`,
      );
    } catch (error) {
      console.error("Error starting break:", error);
      Alert.alert("Error", "Failed to start break. Please try again.");
    }
  };

  const endBreak = async () => {
    try {
      if (!currentBreak) {
        return;
      }

      const endTime = new Date().toISOString();
      const startTime = new Date(currentBreak.startTime).getTime();
      const endTimeMs = new Date(endTime).getTime();
      const duration = Math.floor((endTimeMs - startTime) / 1000 / 60); // in minutes

      const completedBreak: BreakSession = {
        ...currentBreak,
        endTime,
        duration,
        status: "completed",
      };

      // Add to history
      const updatedHistory = [...breakHistory, completedBreak];
      await setItem("break_history", JSON.stringify(updatedHistory));

      // Clear active break
      await setItem("active_break", "");

      setBreakHistory(updatedHistory);
      setCurrentBreak(null);
      setElapsedTime(0);

      Alert.alert("Break Ended", `Your break lasted ${duration} minutes.`);
    } catch (error) {
      console.error("Error ending break:", error);
      Alert.alert("Error", "Failed to end break. Please try again.");
    }
  };

  const getBreakTypeLabel = (type: string) => {
    const breakType = breakTypes.find((bt) => bt.id === type);
    return breakType ? breakType.label : type;
  };

  const getBreakTypeColor = (type: string) => {
    const breakType = breakTypes.find((bt) => bt.id === type);
    return breakType ? breakType.color : "#6B7280";
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getTodayBreaks = () => {
    const today = new Date().toDateString();
    return breakHistory.filter(
      (breakSession) =>
        new Date(breakSession.startTime).toDateString() === today,
    );
  };

  const getTotalBreakTime = () => {
    const todayBreaks = getTodayBreaks();
    return todayBreaks.reduce(
      (total, breakSession) => total + (breakSession.duration || 0),
      0,
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Current Break Status */}
        {currentBreak ? (
          <View style={[styles.statusCard, styles.activeBreak]}>
            <View style={styles.statusHeader}>
              <Pause size={32} color="#EF4444" />
              <View style={styles.statusText}>
                <Text style={styles.statusTitle}>Break in Progress</Text>
                <Text style={styles.statusSubtitle}>
                  {getBreakTypeLabel(currentBreak.type)} •{" "}
                  {formatTime(elapsedTime)}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.endBreakButton} onPress={endBreak}>
              <CheckCircle size={20} color="#FFFFFF" />
              <Text style={styles.endBreakButtonText}>End Break</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.statusCard, styles.readyForBreak]}>
            <View style={styles.statusHeader}>
              <Coffee size={32} color="#10B981" />
              <View style={styles.statusText}>
                <Text style={styles.statusTitle}>Ready for Break</Text>
                <Text style={styles.statusSubtitle}>
                  Select a break type to begin
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Break Statistics */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Break Summary</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{getTodayBreaks().length}</Text>
              <Text style={styles.statLabel}>Breaks Taken</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {formatTime(getTotalBreakTime())}
              </Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>
          </View>
        </View>

        {/* Current Location */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MapPin size={24} color="#003F87" />
            <Text style={styles.cardTitle}>Current Location</Text>
          </View>
          <Text style={styles.locationText}>{currentLocation}</Text>
        </View>

        {/* Break Type Selection */}
        {!currentBreak && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Start a Break</Text>
            <View style={styles.breakTypeGrid}>
              {breakTypes.map((breakType) => (
                <TouchableOpacity
                  key={breakType.id}
                  style={[
                    styles.breakTypeButton,
                    { borderColor: breakType.color },
                  ]}
                  onPress={() => startBreak(breakType.id)}
                >
                  <Text style={styles.breakTypeEmoji}>{breakType.icon}</Text>
                  <Text style={styles.breakTypeLabel}>{breakType.label}</Text>
                  <Text style={styles.breakTypeDuration}>
                    Max: {breakType.maxDuration}min
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Break History */}
        {breakHistory.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Clock size={24} color="#003F87" />
              <Text style={styles.cardTitle}>Recent Breaks</Text>
            </View>
            {breakHistory
              .slice(-5)
              .reverse()
              .map((breakSession) => (
                <View key={breakSession.id} style={styles.historyItem}>
                  <View style={styles.historyHeader}>
                    <View
                      style={[
                        styles.historyTypeIndicator,
                        {
                          backgroundColor: getBreakTypeColor(breakSession.type),
                        },
                      ]}
                    />
                    <Text style={styles.historyType}>
                      {getBreakTypeLabel(breakSession.type)}
                    </Text>
                    <Text style={styles.historyDuration}>
                      {formatTime(breakSession.duration || 0)}
                    </Text>
                  </View>
                  <Text style={styles.historyTime}>
                    {formatDateTime(breakSession.startTime)}
                  </Text>
                  <Text style={styles.historyLocation}>
                    {breakSession.location}
                  </Text>
                </View>
              ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activeBreak: {
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  readyForBreak: {
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  statusText: {
    marginLeft: 16,
    flex: 1,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  endBreakButton: {
    backgroundColor: "#EF4444",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  endBreakButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginLeft: 12,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#003F87",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  locationText: {
    fontSize: 16,
    color: "#1F2937",
    textAlign: "center",
    padding: 12,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
  },
  breakTypeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  breakTypeButton: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#F9FAFB",
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  breakTypeEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  breakTypeLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1F2937",
    textAlign: "center",
    marginBottom: 4,
  },
  breakTypeDuration: {
    fontSize: 12,
    color: "#6B7280",
  },
  historyItem: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  historyTypeIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  historyType: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1F2937",
    flex: 1,
  },
  historyDuration: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#003F87",
  },
  historyTime: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 2,
  },
  historyLocation: {
    fontSize: 12,
    color: "#9CA3AF",
  },
});
