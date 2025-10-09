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
  Database,
  HardDrive,
  Upload,
  Download,
  Archive,
  Trash2,
} from "lucide-react-native";

interface DataSource {
  id: string;
  name: string;
  type: "database" | "file" | "api";
  size: string;
  lastBackup: string;
  status: "active" | "syncing" | "error";
}

const mockDataSources: DataSource[] = [
  {
    id: "1",
    name: "Route Database",
    type: "database",
    size: "2.3GB",
    lastBackup: "2 hours ago",
    status: "active",
  },
  {
    id: "2",
    name: "Driver Records",
    type: "database",
    size: "456MB",
    lastBackup: "1 hour ago",
    status: "active",
  },
  {
    id: "3",
    name: "Package Tracking",
    type: "api",
    size: "1.8GB",
    lastBackup: "30 min ago",
    status: "syncing",
  },
  {
    id: "4",
    name: "System Logs",
    type: "file",
    size: "892MB",
    lastBackup: "4 hours ago",
    status: "error",
  },
];

export default function AdminDataScreen() {
  const insets = useSafeAreaInsets();
  const [selectedSource, setSelectedSource] = useState<string | null>(null);

  const getStatusColor = (status: DataSource["status"]) => {
    switch (status) {
      case "active":
        return "#10B981";
      case "syncing":
        return "#F59E0B";
      case "error":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  const getTypeIcon = (type: DataSource["type"]) => {
    switch (type) {
      case "database":
        return <Database size={20} color="#003F87" />;
      case "file":
        return <HardDrive size={20} color="#8B5CF6" />;
      case "api":
        return <Upload size={20} color="#10B981" />;
      default:
        return <Database size={20} color="#6B7280" />;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Data Management</Text>
          <Text style={styles.subtitle}>Monitor and manage system data</Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Database size={24} color="#003F87" />
            <Text style={styles.statValue}>5.4GB</Text>
            <Text style={styles.statLabel}>Total Data</Text>
          </View>
          <View style={styles.statCard}>
            <Archive size={24} color="#10B981" />
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Backups Today</Text>
          </View>
          <View style={styles.statCard}>
            <Upload size={24} color="#F59E0B" />
            <Text style={styles.statValue}>98%</Text>
            <Text style={styles.statLabel}>Sync Success</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Sources</Text>
          {mockDataSources.map((source) => (
            <TouchableOpacity
              key={source.id}
              style={[
                styles.sourceCard,
                selectedSource === source.id && styles.sourceCardSelected,
              ]}
              onPress={() =>
                setSelectedSource(
                  selectedSource === source.id ? null : source.id,
                )
              }
            >
              <View style={styles.sourceHeader}>
                <View style={styles.sourceInfo}>
                  {getTypeIcon(source.type)}
                  <View style={styles.sourceDetails}>
                    <Text style={styles.sourceName}>{source.name}</Text>
                    <Text style={styles.sourceType}>{source.type}</Text>
                  </View>
                </View>
                <View style={styles.sourceStatus}>
                  <View
                    style={[
                      styles.statusIndicator,
                      { backgroundColor: getStatusColor(source.status) },
                    ]}
                  />
                  <Text style={styles.statusText}>{source.status}</Text>
                </View>
              </View>

              <View style={styles.sourceMetrics}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Size</Text>
                  <Text style={styles.metricValue}>{source.size}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Last Backup</Text>
                  <Text style={styles.metricValue}>{source.lastBackup}</Text>
                </View>
              </View>

              {selectedSource === source.id && (
                <View style={styles.sourceActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Archive size={16} color="#003F87" />
                    <Text style={styles.actionText}>Backup Now</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Download size={16} color="#003F87" />
                    <Text style={styles.actionText}>Export</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.dangerButton]}
                  >
                    <Trash2 size={16} color="#EF4444" />
                    <Text style={[styles.actionText, { color: "#EF4444" }]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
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
  statsGrid: {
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
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#1F2937",
    marginTop: 8,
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
  sourceCard: {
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
  sourceCardSelected: {
    borderWidth: 2,
    borderColor: "#003F87",
  },
  sourceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sourceInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sourceDetails: {
    flex: 1,
  },
  sourceName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1F2937",
    marginBottom: 2,
  },
  sourceType: {
    fontSize: 12,
    color: "#6B7280",
    textTransform: "capitalize" as const,
  },
  sourceStatus: {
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
  sourceMetrics: {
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
  sourceActions: {
    flexDirection: "row",
    gap: 8,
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
  dangerButton: {
    backgroundColor: "#FEE2E2",
  },
  actionText: {
    fontSize: 12,
    color: "#003F87",
    fontWeight: "600" as const,
  },
});
