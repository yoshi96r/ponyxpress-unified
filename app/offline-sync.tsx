import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  Wifi,
  WifiOff,
  Upload,
  Download,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  Database,
  Trash2,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";

interface SyncItem {
  id: string;
  type: "delivery" | "signature" | "photo" | "route_update";
  data: any;
  timestamp: string;
  status: "pending" | "syncing" | "completed" | "failed";
  retryCount: number;
  size: number; // in bytes
}

interface SyncStats {
  totalItems: number;
  pendingItems: number;
  completedItems: number;
  failedItems: number;
  totalSize: number;
  lastSyncTime: string | null;
}

export default function OfflineSyncScreen() {
  const [isOnline, setIsOnline] = useState(true);
  const [syncItems, setSyncItems] = useState<SyncItem[]>([]);
  const [stats, setStats] = useState<SyncStats>({
    totalItems: 0,
    pendingItems: 0,
    completedItems: 0,
    failedItems: 0,
    totalSize: 0,
    lastSyncTime: null,
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);

  useEffect(() => {
    loadSyncData();
    setupNetworkListener();
    loadSettings();
  }, []);

  const setupNetworkListener = () => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected ?? false);

      if (state.isConnected && autoSyncEnabled) {
        // Auto-sync when connection is restored
        setTimeout(() => {
          syncPendingItems();
        }, 2000);
      }
    });

    return unsubscribe;
  };

  const loadSettings = async () => {
    try {
      const autoSync = await AsyncStorage.getItem("auto_sync_enabled");
      if (autoSync !== null) {
        setAutoSyncEnabled(JSON.parse(autoSync));
      }
    } catch (error) {
      console.error("Failed to load sync settings:", error);
    }
  };

  const loadSyncData = async () => {
    try {
      const stored = await AsyncStorage.getItem("sync_queue");
      const lastSync = await AsyncStorage.getItem("last_sync_time");

      if (stored) {
        const items: SyncItem[] = JSON.parse(stored);
        setSyncItems(items);
        updateStats(items, lastSync);
      } else {
        // Mock data for demo
        const mockItems: SyncItem[] = [
          {
            id: "1",
            type: "delivery",
            data: {
              packageId: "9400110897700000000001",
              status: "delivered",
              timestamp: new Date().toISOString(),
            },
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            status: "pending",
            retryCount: 0,
            size: 1024,
          },
          {
            id: "2",
            type: "signature",
            data: {
              packageId: "9400110897700000000002",
              signatureData: "base64_signature_data",
            },
            timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
            status: "pending",
            retryCount: 1,
            size: 15360,
          },
          {
            id: "3",
            type: "photo",
            data: {
              packageId: "9400110897700000000003",
              photoData: "base64_photo_data",
            },
            timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
            status: "failed",
            retryCount: 3,
            size: 204800,
          },
          {
            id: "4",
            type: "delivery",
            data: {
              packageId: "9400110897700000000004",
              status: "delivered",
              timestamp: new Date().toISOString(),
            },
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            status: "completed",
            retryCount: 0,
            size: 1024,
          },
        ];
        setSyncItems(mockItems);
        updateStats(mockItems, lastSync);
        await AsyncStorage.setItem("sync_queue", JSON.stringify(mockItems));
      }
    } catch (error) {
      console.error("Failed to load sync data:", error);
    }
  };

  const updateStats = (items: SyncItem[], lastSyncTime: string | null) => {
    const totalItems = items.length;
    const pendingItems = items.filter(
      (item) => item.status === "pending",
    ).length;
    const completedItems = items.filter(
      (item) => item.status === "completed",
    ).length;
    const failedItems = items.filter((item) => item.status === "failed").length;
    const totalSize = items.reduce((sum, item) => sum + item.size, 0);

    setStats({
      totalItems,
      pendingItems,
      completedItems,
      failedItems,
      totalSize,
      lastSyncTime,
    });
  };

  const syncPendingItems = async () => {
    if (!isOnline) {
      Alert.alert(
        "No Connection",
        "Please check your internet connection and try again.",
      );
      return;
    }

    setIsSyncing(true);

    try {
      const pendingItems = syncItems.filter(
        (item) => item.status === "pending" || item.status === "failed",
      );

      for (const item of pendingItems) {
        try {
          // Update item status to syncing
          const updatedItems = syncItems.map((syncItem) =>
            syncItem.id === item.id
              ? { ...syncItem, status: "syncing" as const }
              : syncItem,
          );
          setSyncItems(updatedItems);

          // Simulate API call
          await new Promise((resolve) =>
            setTimeout(resolve, 1000 + Math.random() * 2000),
          );

          // Randomly fail some items for demo
          const shouldFail = Math.random() < 0.2 && item.retryCount < 3;

          if (shouldFail) {
            throw new Error("Sync failed");
          }

          // Mark as completed
          const completedItems = syncItems.map((syncItem) =>
            syncItem.id === item.id
              ? { ...syncItem, status: "completed" as const }
              : syncItem,
          );
          setSyncItems(completedItems);
        } catch (error) {
          // Mark as failed and increment retry count
          const failedItems = syncItems.map((syncItem) =>
            syncItem.id === item.id
              ? {
                  ...syncItem,
                  status: "failed" as const,
                  retryCount: syncItem.retryCount + 1,
                }
              : syncItem,
          );
          setSyncItems(failedItems);
        }
      }

      // Update last sync time
      const now = new Date().toISOString();
      await AsyncStorage.setItem("last_sync_time", now);

      // Save updated sync queue
      await AsyncStorage.setItem("sync_queue", JSON.stringify(syncItems));

      updateStats(syncItems, now);
    } catch (error) {
      console.error("Sync failed:", error);
      Alert.alert(
        "Sync Failed",
        "Some items could not be synced. They will be retried automatically.",
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const retryFailedItems = async () => {
    const failedItems = syncItems.filter((item) => item.status === "failed");

    if (failedItems.length === 0) {
      Alert.alert("No Failed Items", "There are no failed items to retry.");
      return;
    }

    // Reset failed items to pending
    const updatedItems = syncItems.map((item) =>
      item.status === "failed" ? { ...item, status: "pending" as const } : item,
    );

    setSyncItems(updatedItems);
    await AsyncStorage.setItem("sync_queue", JSON.stringify(updatedItems));

    // Start sync
    syncPendingItems();
  };

  const clearCompletedItems = async () => {
    Alert.alert(
      "Clear Completed Items",
      "This will remove all successfully synced items from the queue. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          onPress: async () => {
            const filteredItems = syncItems.filter(
              (item) => item.status !== "completed",
            );
            setSyncItems(filteredItems);
            await AsyncStorage.setItem(
              "sync_queue",
              JSON.stringify(filteredItems),
            );
            updateStats(filteredItems, stats.lastSyncTime);
          },
        },
      ],
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock size={16} color="#FF9800" />;
      case "syncing":
        return <RefreshCw size={16} color="#2196F3" />;
      case "completed":
        return <CheckCircle size={16} color="#4CAF50" />;
      case "failed":
        return <AlertCircle size={16} color="#F44336" />;
      default:
        return <Clock size={16} color="#999" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "delivery":
        return <CheckCircle size={16} color="#4CAF50" />;
      case "signature":
        return <Upload size={16} color="#2196F3" />;
      case "photo":
        return <Upload size={16} color="#FF9800" />;
      case "route_update":
        return <RefreshCw size={16} color="#9C27B0" />;
      default:
        return <Database size={16} color="#666" />;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Offline Sync</Text>
        <View style={styles.connectionStatus}>
          {isOnline ? (
            <Wifi size={20} color="#4CAF50" />
          ) : (
            <WifiOff size={20} color="#F44336" />
          )}
          <Text
            style={[
              styles.connectionText,
              { color: isOnline ? "#4CAF50" : "#F44336" },
            ]}
          >
            {isOnline ? "Online" : "Offline"}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* Stats Overview */}
        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>Sync Status</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.pendingItems}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.completedItems}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.failedItems}</Text>
              <Text style={styles.statLabel}>Failed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {formatFileSize(stats.totalSize)}
              </Text>
              <Text style={styles.statLabel}>Total Size</Text>
            </View>
          </View>

          {stats.lastSyncTime && (
            <Text style={styles.lastSyncText}>
              Last sync: {formatTimestamp(stats.lastSyncTime)}
            </Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsCard}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.primaryButton,
              (!isOnline || isSyncing) && styles.disabledButton,
            ]}
            onPress={syncPendingItems}
            disabled={!isOnline || isSyncing}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <RefreshCw size={20} color="#fff" />
            )}
            <Text style={styles.actionButtonText}>
              {isSyncing ? "Syncing..." : "Sync Now"}
            </Text>
          </TouchableOpacity>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={retryFailedItems}
              disabled={stats.failedItems === 0}
            >
              <Upload size={16} color="#003F87" />
              <Text style={styles.secondaryButtonText}>Retry Failed</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={clearCompletedItems}
              disabled={stats.completedItems === 0}
            >
              <Trash2 size={16} color="#003F87" />
              <Text style={styles.secondaryButtonText}>Clear Completed</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sync Queue */}
        <View style={styles.queueCard}>
          <Text style={styles.cardTitle}>
            Sync Queue ({syncItems.length} items)
          </Text>

          {syncItems.length === 0 ? (
            <View style={styles.emptyState}>
              <Database size={48} color="#ccc" />
              <Text style={styles.emptyTitle}>No Items in Queue</Text>
              <Text style={styles.emptyMessage}>
                All your data is synced! New items will appear here when you
                work offline.
              </Text>
            </View>
          ) : (
            syncItems.map((item) => {
              // Safety check for item properties
              const itemType = item?.type || 'unknown';
              const itemStatus = item?.status || 'unknown';

              return (
                <View key={item?.id || Math.random().toString()} style={styles.queueItem}>
                  <View style={styles.itemHeader}>
                    <View style={styles.itemType}>
                      {getTypeIcon(itemType)}
                      <Text style={styles.itemTypeText}>
                        {itemType.replace("_", " ").toUpperCase()}
                      </Text>
                    </View>
                  <View style={styles.itemStatus}>
                    {getStatusIcon(itemStatus)}
                    <Text
                      style={[
                        styles.itemStatusText,
                        {
                          color:
                            itemStatus === "completed"
                              ? "#4CAF50"
                              : itemStatus === "failed"
                                ? "#F44336"
                                : itemStatus === "syncing"
                                  ? "#2196F3"
                                  : "#FF9800",
                        },
                      ]}
                    >
                      {itemStatus.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.itemDetails}>
                  <Text style={styles.itemTime}>
                    Created: {formatTimestamp(item.timestamp)}
                  </Text>
                  <Text style={styles.itemSize}>
                    Size: {formatFileSize(item.size)}
                  </Text>
                  {item.retryCount > 0 && (
                    <Text style={styles.retryCount}>
                      Retries: {item.retryCount}
                    </Text>
                  )}
                </View>
              </View>
            );
            })
          )}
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  connectionStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  connectionText: {
    fontSize: 14,
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  statsCard: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  lastSyncText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
  },
  actionsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: "#003F87",
    marginBottom: 12,
  },
  secondaryButton: {
    backgroundColor: "#E8F1FF",
    borderWidth: 1,
    borderColor: "#003F87",
    flex: 1,
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButtonText: {
    color: "#003F87",
    fontSize: 14,
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  queueCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    lineHeight: 20,
  },
  queueItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingVertical: 12,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  itemType: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  itemTypeText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#666",
  },
  itemStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  itemStatusText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  itemDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemTime: {
    fontSize: 11,
    color: "#999",
  },
  itemSize: {
    fontSize: 11,
    color: "#999",
  },
  retryCount: {
    fontSize: 11,
    color: "#F44336",
    fontWeight: "500",
  },
});
