import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import {
  Navigation2,
  Package,
  MapPin,
  List,
  ChevronUp,
  SkipForward,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";
import { useRoute } from "@/providers/RouteProvider";
import * as Location from "expo-location";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function MapScreen() {
  const {
    currentRoute,
    currentStop,
    nextStop,
    currentStopIndex,
    skipToNextStop,
    goToPreviousStop,
  } = useRoute();
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [showStopsList, setShowStopsList] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Location permission is required for navigation",
      );
      return;
    }

    const currentLocation = await Location.getCurrentPositionAsync({});
    setLocation(currentLocation);
  };

  const handleScanPackage = () => {
    router.push("/scanner");
  };

  const handleNavigate = () => {
    Alert.alert("Navigation", "Opening device navigation...");
    // In production, use Linking to open native maps app
  };

  const handleSkipToNext = () => {
    Alert.alert(
      "Skip to Next Stop",
      "Are you sure you want to skip to the next stop? This will not mark the current stop as completed.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Skip",
          style: "destructive",
          onPress: () => {
            skipToNextStop();
            Alert.alert("Skipped", "Moved to next stop");
          },
        },
      ],
    );
  };

  const handleNextStop = () => {
    if (!nextStop) {
      Alert.alert("No Next Stop", "You have reached the end of your route.");
      return;
    }

    skipToNextStop();
    console.log(`[MapScreen] Moved to next stop: ${nextStop.address}`);
  };

  const handlePreviousStop = () => {
    goToPreviousStop();
    Alert.alert("Previous Stop", "Moved to previous stop");
  };

  return (
    <View style={styles.container}>
      {/* Map Placeholder */}
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <MapPin size={48} color="#4CAF50" />
          <Text style={styles.mapPlaceholderText}>OpenStreetMap Integration</Text>
          <Text style={styles.mapNote}>
            Using open-source OpenStreetMap with Nominatim geocoding
          </Text>
          <Text style={styles.mapSubNote}>
            Free, open-source mapping solution - no API keys required
          </Text>
        </View>
      </View>

      {/* Current Stop Card */}
      <View style={styles.bottomSheet}>
        <TouchableOpacity
          style={styles.dragHandle}
          onPress={() => setShowStopsList(!showStopsList)}
        >
          <View style={styles.dragBar} />
          <ChevronUp
            size={20}
            color="#666"
            style={showStopsList ? styles.chevronRotated : styles.chevronNormal}
          />
        </TouchableOpacity>

        <View style={styles.stopCard}>
          <View style={styles.stopHeader}>
            <Text style={styles.stopLabel}>Current Stop</Text>
            <Text style={styles.stopNumber}>
              {currentStop?.sequence || 1} of {currentRoute?.stops?.length || 0}
            </Text>
          </View>

          <Text style={styles.stopAddress}>
            {currentStop?.address || "123 Main Street, Anytown, USA 12345"}
          </Text>

          <View style={styles.packageInfo}>
            <Package size={20} color="#003F87" />
            <Text style={styles.packageCount}>
              {currentStop?.packages?.length || 3} packages
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.navigateButton}
              onPress={handleNavigate}
            >
              <Navigation2 size={20} color="#fff" />
              <Text style={styles.navigateButtonText}>Navigate</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.scanButton}
              onPress={handleScanPackage}
            >
              <Package size={20} color="#003F87" />
              <Text style={styles.scanButtonText}>Scan</Text>
            </TouchableOpacity>
          </View>

          {/* Prominent Next Stop Button */}
          <TouchableOpacity
            style={[
              styles.nextStopButton,
              !nextStop && styles.nextStopButtonDisabled,
            ]}
            onPress={handleNextStop}
            disabled={!nextStop}
            testID="next-stop-button"
          >
            <ChevronRight size={24} color={!nextStop ? "#ccc" : "#fff"} />
            <Text
              style={[
                styles.nextStopButtonText,
                !nextStop && styles.nextStopButtonTextDisabled,
              ]}
            >
              {nextStop ? "Next Stop" : "Route Complete"}
            </Text>
          </TouchableOpacity>

          {/* Stop Navigation Controls */}
          <View style={styles.stopControls}>
            <TouchableOpacity
              style={[
                styles.controlButton,
                currentStopIndex === 0 && styles.controlButtonDisabled,
              ]}
              onPress={handlePreviousStop}
              disabled={currentStopIndex === 0}
            >
              <ChevronLeft
                size={20}
                color={currentStopIndex === 0 ? "#ccc" : "#003F87"}
              />
              <Text
                style={[
                  styles.controlButtonText,
                  currentStopIndex === 0 && styles.controlButtonTextDisabled,
                ]}
              >
                Previous
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.skipButton}
              onPress={handleSkipToNext}
              testID="skip-to-next-button"
            >
              <SkipForward size={20} color="#FF6B35" />
              <Text style={styles.skipButtonText}>Skip to Next</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.controlButton,
                !nextStop && styles.controlButtonDisabled,
              ]}
              onPress={handleNextStop}
              disabled={!nextStop}
            >
              <Text
                style={[
                  styles.controlButtonText,
                  !nextStop && styles.controlButtonTextDisabled,
                ]}
              >
                Next
              </Text>
              <ChevronRight size={20} color={!nextStop ? "#ccc" : "#003F87"} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Next Stop Preview */}
        {nextStop && (
          <View style={styles.nextStopCard}>
            <Text style={styles.nextStopLabel}>Next Stop</Text>
            <Text style={styles.nextStopAddress}>{nextStop.address}</Text>
            <Text style={styles.nextStopDistance}>0.8 miles • 3 min</Text>
          </View>
        )}
      </View>

      {/* Stops List Modal */}
      {showStopsList && (
        <TouchableOpacity
          style={styles.stopsListOverlay}
          activeOpacity={1}
          onPress={() => setShowStopsList(false)}
        >
          <View style={styles.stopsList}>
            <View style={styles.stopsListHeader}>
              <Text style={styles.stopsListTitle}>All Stops</Text>
              <TouchableOpacity onPress={() => setShowStopsList(false)}>
                <Text style={styles.closeButton}>Close</Text>
              </TouchableOpacity>
            </View>
            {/* Stops list items would go here */}
          </View>
        </TouchableOpacity>
      )}

      {/* Floating Buttons */}
      <View style={styles.floatingButtons}>
        <TouchableOpacity
          style={styles.floatingSkipButton}
          onPress={handleSkipToNext}
          testID="floating-skip-button"
        >
          <SkipForward size={20} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => setShowStopsList(true)}
        >
          <List size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
  },
  mapPlaceholderText: {
    fontSize: 18,
    color: "#003F87",
    marginTop: 16,
    fontWeight: "bold",
  },
  mapNote: {
    fontSize: 14,
    color: "#4CAF50",
    marginTop: 8,
    textAlign: "center",
    fontWeight: '600',
  },
  mapSubNote: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    marginTop: 4,
    fontStyle: 'italic',
  },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    paddingBottom: Platform.OS === "ios" ? 20 : 0,
  },
  dragHandle: {
    alignItems: "center",
    paddingVertical: 12,
  },
  dragBar: {
    width: 40,
    height: 4,
    backgroundColor: "#ddd",
    borderRadius: 2,
    marginBottom: 8,
  },
  stopCard: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  stopHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  stopLabel: {
    fontSize: 14,
    color: "#666",
  },
  stopNumber: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "bold",
  },
  stopAddress: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  packageInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  packageCount: {
    fontSize: 16,
    color: "#666",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
  },
  navigateButton: {
    flex: 1,
    backgroundColor: "#003F87",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  navigateButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  scanButton: {
    flex: 1,
    backgroundColor: "#E8F1FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  scanButtonText: {
    color: "#003F87",
    fontSize: 16,
    fontWeight: "bold",
  },
  nextStopCard: {
    padding: 20,
    backgroundColor: "#f9f9f9",
  },
  nextStopLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  nextStopAddress: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  nextStopDistance: {
    fontSize: 12,
    color: "#666",
  },
  floatingButton: {
    position: "absolute",
    top: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#003F87",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  stopsListOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  stopsList: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.7,
    padding: 20,
  },
  stopsListHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  stopsListTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    fontSize: 16,
    color: "#003F87",
  },
  stopControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  controlButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#E8F1FF",
    gap: 4,
  },
  controlButtonDisabled: {
    backgroundColor: "#f5f5f5",
  },
  controlButtonText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "500",
  },
  controlButtonTextDisabled: {
    color: "#ccc",
  },
  skipButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#FFF4F0",
    borderWidth: 1,
    borderColor: "#FF6B35",
    gap: 6,
  },
  skipButtonText: {
    fontSize: 14,
    color: "#FF6B35",
    fontWeight: "bold",
  },
  chevronNormal: {
    transform: [{ rotate: "0deg" }],
  },
  chevronRotated: {
    transform: [{ rotate: "180deg" }],
  },
  floatingButtons: {
    position: "absolute",
    top: 20,
    right: 20,
    gap: 12,
  },
  floatingSkipButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FF6B35",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  nextStopButton: {
    backgroundColor: "#4CAF50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  nextStopButtonDisabled: {
    backgroundColor: "#e0e0e0",
  },
  nextStopButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  nextStopButtonTextDisabled: {
    color: "#999",
  },
});
