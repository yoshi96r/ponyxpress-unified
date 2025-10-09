/**
 * Responsive Layout Component
 * Handles different screen sizes and provides consistent navigation
 */

import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Platform,
  ScrollView,
  TouchableOpacity,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { 
  Menu, 
  X, 
  Home, 
  Package, 
  MapPin, 
  Navigation2, 
  Bell, 
  BarChart3, 
  Settings,
  User,
  Truck,
  Route,
  Calendar,
  Search
} from 'lucide-react-native';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  title?: string;
  showHeader?: boolean;
  showNavigation?: boolean;
  backgroundColor?: string;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  route: string;
  badge?: number;
}

const navigationItems: NavigationItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, route: '/dashboard' },
  { id: 'packages', label: 'Packages', icon: Package, route: '/package-management' },
  { id: 'tracking', label: 'Live Tracking', icon: Navigation2, route: '/live-tracking' },
  { id: 'routes', label: 'Routes', icon: Route, route: '/route-planner' },
  { id: 'vehicles', label: 'Fleet', icon: Truck, route: '/fleet-management' },
  { id: 'notifications', label: 'Notifications', icon: Bell, route: '/notification-center' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, route: '/analytics-dashboard' },
  { id: 'settings', label: 'Settings', icon: Settings, route: '/settings' },
];

export default function ResponsiveLayout({
  children,
  title,
  showHeader = true,
  showNavigation = true,
  backgroundColor = '#f5f5f5'
}: ResponsiveLayoutProps) {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [isWeb, setIsWeb] = useState(Platform.OS === 'web');
  const pathname = usePathname();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
      setIsTablet(window.width >= 768);
      
      // Auto-close sidebar on mobile when screen rotates
      if (window.width < 768) {
        setSidebarOpen(false);
      }
    });

    // Initial check
    setIsTablet(dimensions.width >= 768);

    return () => subscription?.remove();
  }, [dimensions.width]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const navigateToRoute = (route: string) => {
    router.push(route);
    if (!isTablet) {
      setSidebarOpen(false);
    }
  };

  const isActiveRoute = (route: string) => {
    return pathname === route || pathname.startsWith(route);
  };

  const renderNavigationItem = (item: NavigationItem) => {
    const IconComponent = item.icon;
    const isActive = isActiveRoute(item.route);

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.navItem,
          isActive && styles.navItemActive,
          isTablet && styles.navItemTablet
        ]}
        onPress={() => navigateToRoute(item.route)}
      >
        <View style={styles.navItemContent}>
          <IconComponent 
            size={isTablet ? 20 : 24} 
            color={isActive ? '#FFFFFF' : '#666666'} 
          />
          <Text style={[
            styles.navItemText,
            isActive && styles.navItemTextActive,
            isTablet && styles.navItemTextTablet
          ]}>
            {item.label}
          </Text>
          {item.badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderSidebar = () => (
    <View style={[
      styles.sidebar,
      isTablet ? styles.sidebarTablet : styles.sidebarMobile,
      sidebarOpen && styles.sidebarOpen
    ]}>
      <View style={styles.sidebarHeader}>
        <Text style={styles.sidebarTitle}>Pony-Xpress</Text>
        {!isTablet && (
          <TouchableOpacity onPress={toggleSidebar} style={styles.closeButton}>
            <X size={24} color="#003F87" />
          </TouchableOpacity>
        )}
      </View>
      
      <ScrollView style={styles.sidebarContent}>
        {navigationItems.map(renderNavigationItem)}
      </ScrollView>
      
      <View style={styles.sidebarFooter}>
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => navigateToRoute('/profile')}
        >
          <User size={20} color="#666666" />
          <Text style={styles.profileText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {!isTablet && (
          <TouchableOpacity onPress={toggleSidebar} style={styles.menuButton}>
            <Menu size={24} color="#003F87" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>{title || 'Pony-Xpress'}</Text>
      </View>
      
      <View style={styles.headerRight}>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => navigateToRoute('/search')}
        >
          <Search size={20} color="#003F87" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => navigateToRoute('/notification-center')}
        >
          <Bell size={20} color="#003F87" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBottomNavigation = () => {
    if (isTablet || !showNavigation) return null;

    const primaryItems = navigationItems.slice(0, 5);

    return (
      <View style={styles.bottomNav}>
        {primaryItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = isActiveRoute(item.route);

          return (
            <TouchableOpacity
              key={item.id}
              style={styles.bottomNavItem}
              onPress={() => navigateToRoute(item.route)}
            >
              <IconComponent 
                size={20} 
                color={isActive ? '#003F87' : '#666666'} 
              />
              <Text style={[
                styles.bottomNavText,
                isActive && styles.bottomNavTextActive
              ]}>
                {item.label}
              </Text>
              {item.badge && (
                <View style={styles.bottomNavBadge}>
                  <Text style={styles.bottomNavBadgeText}>{item.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#FFFFFF"
        translucent={false}
      />
      
      <View style={styles.layout}>
        {/* Sidebar for tablet/desktop */}
        {(isTablet || sidebarOpen) && renderSidebar()}
        
        {/* Overlay for mobile sidebar */}
        {sidebarOpen && !isTablet && (
          <TouchableOpacity 
            style={styles.overlay} 
            onPress={toggleSidebar}
            activeOpacity={1}
          />
        )}
        
        {/* Main content area */}
        <View style={[
          styles.mainContent,
          isTablet && styles.mainContentTablet
        ]}>
          {showHeader && renderHeader()}
          
          <View style={styles.contentArea}>
            {children}
          </View>
          
          {renderBottomNavigation()}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  layout: {
    flex: 1,
    flexDirection: 'row',
  },
  
  // Sidebar styles
  sidebar: {
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sidebarMobile: {
    position: 'absolute',
    left: -280,
    top: 0,
    bottom: 0,
    width: 280,
    zIndex: 1000,
  },
  sidebarTablet: {
    width: 240,
    position: 'relative',
  },
  sidebarOpen: {
    left: 0,
  },
  sidebarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#003F87',
  },
  closeButton: {
    padding: 4,
  },
  sidebarContent: {
    flex: 1,
    paddingVertical: 8,
  },
  sidebarFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  
  // Navigation item styles
  navItem: {
    marginHorizontal: 8,
    marginVertical: 2,
    borderRadius: 8,
  },
  navItemTablet: {
    marginHorizontal: 12,
  },
  navItemActive: {
    backgroundColor: '#003F87',
  },
  navItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  navItemText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  navItemTextTablet: {
    fontSize: 14,
  },
  navItemTextActive: {
    color: '#FFFFFF',
  },
  badge: {
    backgroundColor: '#FF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  // Profile button
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  profileText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  
  // Overlay
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
  },
  
  // Main content
  mainContent: {
    flex: 1,
  },
  mainContentTablet: {
    marginLeft: 0,
  },
  
  // Header styles
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003F87',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  
  // Content area
  contentArea: {
    flex: 1,
  },
  
  // Bottom navigation
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingVertical: 8,
    paddingHorizontal: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    position: 'relative',
  },
  bottomNavText: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
    textAlign: 'center',
  },
  bottomNavTextActive: {
    color: '#003F87',
    fontWeight: '600',
  },
  bottomNavBadge: {
    position: 'absolute',
    top: 4,
    right: 8,
    backgroundColor: '#FF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomNavBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
});
