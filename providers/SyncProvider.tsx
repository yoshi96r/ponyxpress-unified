import createContextHook from "@nkzw/create-context-hook";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useStorage } from "./StorageProvider";

interface SyncEvent {
  id: string;
  type: string;
  payload: any;
  timestamp: string;
  synced: boolean;
  attempts: number;
}

export const [SyncProvider, useSync] = createContextHook(() => {
  const { getItem, setItem } = useStorage();
  const [syncQueue, setSyncQueue] = useState<SyncEvent[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  const loadSyncQueue = useCallback(async () => {
    try {
      const stored = await getItem("sync_queue");
      if (stored) {
        setSyncQueue(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load sync queue:", error);
    }
  }, [getItem]);

  const saveSyncQueue = useCallback(
    async (queue: SyncEvent[]) => {
      try {
        if (!Array.isArray(queue)) {
          console.warn("Invalid queue data, skipping save");
          return;
        }
        await setItem("sync_queue", JSON.stringify(queue));
      } catch (error) {
        console.error("Failed to save sync queue:", error);
      }
    },
    [setItem],
  );

  const syncPendingEvents = useCallback(async () => {
    if (isSyncing) return;

    const pendingEvents = syncQueue.filter((e) => !e.synced && e.attempts < 5);
    if (pendingEvents.length === 0) return;

    setIsSyncing(true);
    let updatedQueue = [...syncQueue];

    for (const event of pendingEvents) {
      try {
        // Mock API call - replace with actual endpoint
        // For now, simulate successful sync to prevent infinite retries
        console.log("Syncing event:", event.type, event.id);

        // Simulate network delay
        await new Promise((resolve) => {
          if (typeof resolve === "function") {
            setTimeout(resolve, 100);
          }
        });

        // Mark as synced (mock success)
        updatedQueue = updatedQueue.map((e) =>
          e.id === event.id
            ? { ...e, synced: true, attempts: e.attempts + 1 }
            : e,
        );

        console.log(`✅ Event ${event.id} synced successfully`);
      } catch (error) {
        console.error("Sync failed for event:", event.id, error);
        // Increment attempts on network error
        updatedQueue = updatedQueue.map((e) =>
          e.id === event.id ? { ...e, attempts: e.attempts + 1 } : e,
        );
      }
    }

    setSyncQueue(updatedQueue);
    await saveSyncQueue(updatedQueue);
    setLastSyncTime(new Date());
    setIsSyncing(false);

    // Clean up synced events older than 24 hours
    try {
      const cutoffTime = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const cleanedQueue = updatedQueue.filter(
        (e) => !e.synced || new Date(e.timestamp) > cutoffTime,
      );
      if (cleanedQueue.length !== updatedQueue.length) {
        setSyncQueue(cleanedQueue);
        await saveSyncQueue(cleanedQueue);
      }
    } catch (error) {
      console.error("Failed to clean sync queue:", error);
    }
  }, [isSyncing, syncQueue, saveSyncQueue]);

  const addToSyncQueue = useCallback(
    async (type: string, payload: any) => {
      try {
        // Validate input
        if (!type || typeof type !== "string" || type.trim().length === 0) {
          console.warn("Invalid sync event type:", type);
          return;
        }

        if (type.length > 100) {
          console.warn("Sync event type too long:", type);
          return;
        }

        const sanitizedType = type.trim();

        const event: SyncEvent = {
          id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: sanitizedType,
          payload: payload || {},
          timestamp: new Date().toISOString(),
          synced: false,
          attempts: 0,
        };

        // Prevent queue overflow
        const maxQueueSize = 1000;
        let updatedQueue = [...syncQueue, event];
        if (updatedQueue.length > maxQueueSize) {
          console.warn("Sync queue overflow, removing oldest events");
          updatedQueue = updatedQueue.slice(-maxQueueSize);
        }

        setSyncQueue(updatedQueue);
        await saveSyncQueue(updatedQueue);

        console.log(
          `📤 Added event to sync queue: ${sanitizedType} (${event.id})`,
        );

        // Try to sync immediately (non-blocking)
        setTimeout(() => syncPendingEvents(), 100);
      } catch (error) {
        console.error("Failed to add event to sync queue:", error);
      }
    },
    [syncQueue, saveSyncQueue, syncPendingEvents],
  );

  const getPendingCount = useCallback(() => {
    return syncQueue.filter((e) => !e.synced).length;
  }, [syncQueue]);

  useEffect(() => {
    loadSyncQueue();
    // Set up periodic sync
    const interval = setInterval(() => {
      syncPendingEvents();
    }, 30000); // Sync every 30 seconds

    return () => {
      clearInterval(interval);
    };
  }, [loadSyncQueue, syncPendingEvents]);

  return useMemo(
    () => ({
      syncQueue,
      isSyncing,
      lastSyncTime,
      addToSyncQueue,
      syncPendingEvents,
      getPendingCount,
    }),
    [
      syncQueue,
      isSyncing,
      lastSyncTime,
      addToSyncQueue,
      syncPendingEvents,
      getPendingCount,
    ],
  );
});
