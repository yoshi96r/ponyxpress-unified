/**
 * PWA Service Worker Registration and Management
 * Handles service worker registration, updates, and offline functionality
 */

import { Platform } from 'react-native';

interface ServiceWorkerRegistration {
  installing?: ServiceWorker;
  waiting?: ServiceWorker;
  active?: ServiceWorker;
  addEventListener: (type: string, listener: EventListener) => void;
  removeEventListener: (type: string, listener: EventListener) => void;
  update: () => Promise<void>;
  unregister: () => Promise<boolean>;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

class PWAManager {
  private registration: ServiceWorkerRegistration | null = null;
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private isOnline: boolean = true;
  private updateAvailable: boolean = false;

  constructor() {
    if (Platform.OS === 'web') {
      this.init();
    }
  }

  private async init() {
    // Register service worker
    await this.registerServiceWorker();
    
    // Listen for install prompt
    this.setupInstallPrompt();
    
    // Listen for online/offline events
    this.setupNetworkListeners();
    
    // Check for updates periodically
    this.setupUpdateChecker();
  }

  /**
   * Register the service worker
   */
  private async registerServiceWorker(): Promise<void> {
    if ('serviceWorker' in navigator) {
      try {
        this.registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });

        console.log('PWA: Service Worker registered successfully');

        // Listen for updates
        this.registration.addEventListener('updatefound', () => {
          const newWorker = this.registration?.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                this.updateAvailable = true;
                this.notifyUpdateAvailable();
              }
            });
          }
        });

        // Listen for controlling service worker changes
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          window.location.reload();
        });

      } catch (error) {
        console.error('PWA: Service Worker registration failed:', error);
      }
    }
  }

  /**
   * Setup install prompt handling
   */
  private setupInstallPrompt(): void {
    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      console.log('PWA: Install prompt available');
    });

    window.addEventListener('appinstalled', () => {
      console.log('PWA: App installed successfully');
      this.deferredPrompt = null;
    });
  }

  /**
   * Setup network status listeners
   */
  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('PWA: Back online');
      this.syncOfflineData();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('PWA: Gone offline');
    });

    // Initial status
    this.isOnline = navigator.onLine;
  }

  /**
   * Setup periodic update checker
   */
  private setupUpdateChecker(): void {
    // Check for updates every 30 minutes
    setInterval(() => {
      if (this.registration) {
        this.registration.update();
      }
    }, 30 * 60 * 1000);
  }

  /**
   * Prompt user to install the PWA
   */
  public async promptInstall(): Promise<boolean> {
    if (!this.deferredPrompt) {
      return false;
    }

    try {
      await this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      
      this.deferredPrompt = null;
      return outcome === 'accepted';
    } catch (error) {
      console.error('PWA: Install prompt failed:', error);
      return false;
    }
  }

  /**
   * Check if PWA can be installed
   */
  public canInstall(): boolean {
    return this.deferredPrompt !== null;
  }

  /**
   * Check if app is running as PWA
   */
  public isInstalled(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches ||
           (window.navigator as any).standalone === true;
  }

  /**
   * Get network status
   */
  public getNetworkStatus(): boolean {
    return this.isOnline;
  }

  /**
   * Check if update is available
   */
  public isUpdateAvailable(): boolean {
    return this.updateAvailable;
  }

  /**
   * Apply pending update
   */
  public async applyUpdate(): Promise<void> {
    if (this.registration?.waiting) {
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  }

  /**
   * Notify user about available update
   */
  private notifyUpdateAvailable(): void {
    // You can customize this notification
    console.log('PWA: Update available');
    
    // Show notification or update UI
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Update Available', {
        body: 'A new version of Pony-Xpress is available. Refresh to update.',
        icon: '/icons/icon-192x192.png',
        tag: 'app-update',
      });
    }
  }

  /**
   * Sync offline data when back online
   */
  private async syncOfflineData(): Promise<void> {
    try {
      // Trigger background sync if supported
      if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register('background-sync');
      }
    } catch (error) {
      console.error('PWA: Background sync failed:', error);
    }
  }

  /**
   * Request notification permission
   */
  public async requestNotificationPermission(): Promise<NotificationPermission> {
    if ('Notification' in window) {
      return await Notification.requestPermission();
    }
    return 'denied';
  }

  /**
   * Show local notification
   */
  public showNotification(title: string, options?: NotificationOptions): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        ...options,
      });
    }
  }

  /**
   * Get app version from service worker
   */
  public async getAppVersion(): Promise<string> {
    if (this.registration?.active) {
      return new Promise((resolve) => {
        const messageChannel = new MessageChannel();
        messageChannel.port1.onmessage = (event) => {
          resolve(event.data.version || 'unknown');
        };
        this.registration!.active!.postMessage(
          { type: 'GET_VERSION' },
          [messageChannel.port2]
        );
      });
    }
    return 'unknown';
  }

  /**
   * Clear all caches
   */
  public async clearCaches(): Promise<void> {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
      console.log('PWA: All caches cleared');
    }
  }

  /**
   * Get cache usage
   */
  public async getCacheUsage(): Promise<{ used: number; quota: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return {
        used: estimate.usage || 0,
        quota: estimate.quota || 0,
      };
    }
    return { used: 0, quota: 0 };
  }
}

// Create singleton instance
export const pwaManager = new PWAManager();

// Export utility functions
export const isPWASupported = () => Platform.OS === 'web' && 'serviceWorker' in navigator;
export const isPWAInstalled = () => pwaManager.isInstalled();
export const canInstallPWA = () => pwaManager.canInstall();
export const installPWA = () => pwaManager.promptInstall();
export const isOnline = () => pwaManager.getNetworkStatus();
export const isUpdateAvailable = () => pwaManager.isUpdateAvailable();
export const applyUpdate = () => pwaManager.applyUpdate();

export default pwaManager;
