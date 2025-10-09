import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  MapPin,
  Shield,
  Users,
  AlertTriangle,
  Settings,
  Eye,
} from "lucide-react-native";

interface GeofenceZone {
  id: string;
  name: string;
  type: "delivery" | "restricted" | "priority";
  status: "active" | "inactive";
  radius: number;
  address: string;
  violations: number;
}

const mockGeofences: GeofenceZone[] = [
  {
    id: "1",
    name: "Downtown Distribution Center",
    type: "delivery",
    status: "active",
    radius: 500,
    address: "123 Main St, Downtown",
    violations: 0,
  },
  {
    id: "2",
    name: "Airport Restricted Zone",
    type: "restricted",
    status: "active",
    radius: 1000,
    address: "Airport Perimeter Rd",
    violations: 3,
  },
  {
    id: "3",
    name: "Hospital Priority Zone",
    type: "priority",
    status: "active",
    radius: 200,
    address: "456 Medical Center Dr",
    violations: 1,
  },
];

export default function AdminGeofencingScreen() {
  const insets = useSafeAreaInsets();
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const getZoneColor = (type: GeofenceZone["type"]) => {
    switch (type) {
      case "delivery":
        return "#10B981";
      case "restricted":
        return "#EF4444";
      case "priority":
        return "#F59E0B";
      default:
        return "#6B7280";
    }
  };

  const getZoneIcon = (type: GeofenceZone["type"]) => {
    switch (type) {
      case "delivery":
        return <MapPin size={20} color="#10B981" />;
      case "restricted":
        return <Shield size={20} color="#EF4444" />;
      case "priority":
        return <AlertTriangle size={20} color="#F59E0B" />;
      default:
        return <MapPin size={20} color="#6B7280" />;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Geofencing Management</Text>
          <Text style={styles.subtitle}>Monitor and manage delivery zones</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Active Zones</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>4</Text>
            <Text style={styles.statLabel}>Violations Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>98%</Text>
            <Text style={styles.statLabel}>Compliance Rate</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Geofence Zones</Text>
          {mockGeofences.map((zone) => (
            <TouchableOpacity
              key={zone.id}
              style={[
                styles.zoneCard,
                selectedZone === zone.id && styles.zoneCardSelected,
              ]}
              onPress={() =>
                setSelectedZone(selectedZone === zone.id ? null : zone.id)
              }
            >
              <View style={styles.zoneHeader}>
                <View style={styles.zoneInfo}>
                  {getZoneIcon(zone.type)}
                  <View style={styles.zoneDetails}>
                    <Text style={styles.zoneName}>{zone.name}</Text>
                    <Text style={styles.zoneAddress}>{zone.address}</Text>
                  </View>
                </View>
                <View style={styles.zoneStatus}>
                  <View
                    style={[
                      styles.statusIndicator,
                      {
                        backgroundColor:
                          zone.status === "active" ? "#10B981" : "#EF4444",
                      },
                    ]}
                  />
                  <Text style={styles.statusText}>{zone.status}</Text>
                </View>
              </View>

              <View style={styles.zoneMetrics}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Radius</Text>
                  <Text style={styles.metricValue}>{zone.radius}m</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Type</Text>
                  <Text
                    style={[
                      styles.metricValue,
                      { color: getZoneColor(zone.type) },
                    ]}
                  >
                    {zone.type}
                  </Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Violations</Text>
                  <Text
                    style={[
                      styles.metricValue,
                      { color: zone.violations > 0 ? "#EF4444" : "#10B981" },
                    ]}
                  >
                    {zone.violations}
                  </Text>
                </View>
              </View>

              {selectedZone === zone.id && (
                <View style={styles.zoneActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Eye size={16} color="#003F87" />
                    <Text style={styles.actionText}>View on Map</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Settings size={16} color="#003F87" />
                    <Text style={styles.actionText}>Configure</Text>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Violations</Text>
          {[
            {
              driver: "John Smith",
              zone: "Airport Restricted Zone",
              time: "2 hours ago",
            },
            {
              driver: "Sarah Johnson",
              zone: "Hospital Priority Zone",
              time: "4 hours ago",
            },
            {
              driver: "Mike Davis",
              zone: "Airport Restricted Zone",
              time: "6 hours ago",
            },
          ].map((violation, index) => (
            <View key={`violation-${index}`} style={styles.violationCard}>
              <View style={styles.violationHeader}>
                <Users size={16} color="#EF4444" />
                <Text style={styles.violationDriver}>{violation.driver}</Text>
                <Text style={styles.violationTime}>{violation.time}</Text>
              </View>
              <Text style={styles.violationZone}>
                Violated: {violation.zone}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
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
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  statsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#003F87",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center" as const,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 16,
  },
  zoneCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  zoneCardSelected: {
    borderWidth: 2,
    borderColor: "#003F87",
  },
  zoneHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  zoneInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
    gap: 12,
  },
  zoneDetails: {
    flex: 1,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 4,
  },
  zoneAddress: {
    fontSize: 14,
    color: "#6B7280",
  },
  zoneStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: "#6B7280",
    textTransform: "capitalize" as const,
  },
  zoneMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  metric: {
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1F2937",
  },
  zoneActions: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    gap: 6,
  },
  actionText: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "600" as const,
  },
  violationCard: {
    backgroundColor: "#FEE2E2",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  violationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  violationDriver: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#DC2626",
    flex: 1,
  },
  violationTime: {
    fontSize: 12,
    color: "#991B1B",
  },
  violationZone: {
    fontSize: 12,
    color: "#7F1D1D",
    marginLeft: 24,
  },
});
