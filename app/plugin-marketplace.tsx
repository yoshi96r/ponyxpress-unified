import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, TextInput, Modal, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface Plugin {
  id: string;
  name: string;
  description: string;
  category: 'integration' | 'analytics' | 'automation' | 'communication' | 'utility';
  version: string;
  author: string;
  rating: number;
  downloads: number;
  price: number;
  isPremium: boolean;
  isInstalled: boolean;
  isActive: boolean;
  icon: string;
  screenshots: string[];
  features: string[];
  requirements: string[];
  lastUpdated: string;
}

interface InstalledPlugin {
  id: string;
  name: string;
  version: string;
  status: 'active' | 'inactive' | 'error' | 'updating';
  installedDate: string;
  lastUsed?: string;
  settings: { [key: string]: any };
}

interface PluginCategory {
  name: string;
  description: string;
  icon: string;
  count: number;
}

export default function PluginMarketplace() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [installedPlugins, setInstalledPlugins] = useState<InstalledPlugin[]>([]);
  const [categories, setCategories] = useState<PluginCategory[]>([]);
  const [activeTab, setActiveTab] = useState<'marketplace' | 'installed' | 'categories' | 'develop'>('marketplace');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlugin, setSelectedPlugin] = useState<Plugin | null>(null);
  const [showPluginModal, setShowPluginModal] = useState(false);

  useEffect(() => {
    loadUserData();
    loadPlugins();
    loadInstalledPlugins();
    loadCategories();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadPlugins = async () => {
    // Mock plugins data
    const mockPlugins: Plugin[] = [
      {
        id: 'PLG-001',
        name: 'Slack Integration',
        description: 'Real-time notifications and updates via Slack channels',
        category: 'communication',
        version: '2.1.0',
        author: 'PonyXpress Team',
        rating: 4.8,
        downloads: 15420,
        price: 0,
        isPremium: false,
        isInstalled: true,
        isActive: true,
        icon: '📱',
        screenshots: [],
        features: [
          'Real-time delivery notifications',
          'Order status updates',
          'Driver alerts',
          'Custom channel routing'
        ],
        requirements: ['Slack workspace', 'Admin permissions'],
        lastUpdated: '2024-01-10T00:00:00Z'
      },
      {
        id: 'PLG-002',
        name: 'Advanced Analytics Pro',
        description: 'Enhanced analytics with AI-powered insights and custom dashboards',
        category: 'analytics',
        version: '3.2.1',
        author: 'Analytics Solutions Inc',
        rating: 4.9,
        downloads: 8750,
        price: 29.99,
        isPremium: true,
        isInstalled: false,
        isActive: false,
        icon: '📊',
        screenshots: [],
        features: [
          'Custom dashboard builder',
          'AI-powered predictions',
          'Advanced reporting',
          'Data export tools',
          'Real-time metrics'
        ],
        requirements: ['Premium subscription', 'Analytics permissions'],
        lastUpdated: '2024-01-12T00:00:00Z'
      },
      {
        id: 'PLG-003',
        name: 'Route Optimizer AI',
        description: 'Machine learning-powered route optimization for maximum efficiency',
        category: 'automation',
        version: '1.5.2',
        author: 'RouteAI Technologies',
        rating: 4.7,
        downloads: 12300,
        price: 49.99,
        isPremium: true,
        isInstalled: true,
        isActive: false,
        icon: '🗺️',
        screenshots: [],
        features: [
          'AI route optimization',
          'Traffic pattern analysis',
          'Fuel cost reduction',
          'Dynamic rerouting',
          'Performance analytics'
        ],
        requirements: ['GPS tracking', 'Route management permissions'],
        lastUpdated: '2024-01-08T00:00:00Z'
      },
      {
        id: 'PLG-004',
        name: 'SMS Notifications',
        description: 'Send automated SMS notifications to customers and drivers',
        category: 'communication',
        version: '1.8.0',
        author: 'MessageFlow',
        rating: 4.5,
        downloads: 22100,
        price: 9.99,
        isPremium: true,
        isInstalled: false,
        isActive: false,
        icon: '💬',
        screenshots: [],
        features: [
          'Automated SMS alerts',
          'Custom message templates',
          'Delivery confirmations',
          'Multi-language support'
        ],
        requirements: ['SMS service provider', 'Communication permissions'],
        lastUpdated: '2024-01-05T00:00:00Z'
      },
      {
        id: 'PLG-005',
        name: 'Inventory Sync',
        description: 'Synchronize inventory across multiple platforms and warehouses',
        category: 'integration',
        version: '2.0.3',
        author: 'SyncTech Solutions',
        rating: 4.6,
        downloads: 6890,
        price: 19.99,
        isPremium: true,
        isInstalled: false,
        isActive: false,
        icon: '📦',
        screenshots: [],
        features: [
          'Real-time inventory sync',
          'Multi-platform support',
          'Automated stock updates',
          'Low stock alerts'
        ],
        requirements: ['Inventory management system', 'API access'],
        lastUpdated: '2024-01-15T00:00:00Z'
      },
      {
        id: 'PLG-006',
        name: 'Backup & Recovery',
        description: 'Automated backup and disaster recovery for your logistics data',
        category: 'utility',
        version: '1.3.1',
        author: 'DataGuard Pro',
        rating: 4.4,
        downloads: 4560,
        price: 0,
        isPremium: false,
        isInstalled: true,
        isActive: true,
        icon: '💾',
        screenshots: [],
        features: [
          'Automated daily backups',
          'Cloud storage integration',
          'One-click recovery',
          'Data encryption'
        ],
        requirements: ['Cloud storage account', 'Admin permissions'],
        lastUpdated: '2024-01-03T00:00:00Z'
      }
    ];
    setPlugins(mockPlugins);
  };

  const loadInstalledPlugins = async () => {
    // Mock installed plugins data
    const mockInstalledPlugins: InstalledPlugin[] = [
      {
        id: 'PLG-001',
        name: 'Slack Integration',
        version: '2.1.0',
        status: 'active',
        installedDate: '2024-01-01T00:00:00Z',
        lastUsed: '2024-01-15T14:30:00Z',
        settings: {
          webhookUrl: 'https://hooks.slack.com/services/***',
          defaultChannel: '#logistics',
          enableNotifications: true
        }
      },
      {
        id: 'PLG-003',
        name: 'Route Optimizer AI',
        version: '1.5.2',
        status: 'inactive',
        installedDate: '2024-01-05T00:00:00Z',
        lastUsed: '2024-01-10T09:15:00Z',
        settings: {
          optimizationLevel: 'aggressive',
          considerTraffic: true,
          fuelCostWeight: 0.7
        }
      },
      {
        id: 'PLG-006',
        name: 'Backup & Recovery',
        version: '1.3.1',
        status: 'active',
        installedDate: '2023-12-15T00:00:00Z',
        lastUsed: '2024-01-15T02:00:00Z',
        settings: {
          backupFrequency: 'daily',
          retentionDays: 30,
          cloudProvider: 'aws'
        }
      }
    ];
    setInstalledPlugins(mockInstalledPlugins);
  };

  const loadCategories = async () => {
    // Mock categories data
    const mockCategories: PluginCategory[] = [
      {
        name: 'Integration',
        description: 'Connect with external systems and APIs',
        icon: '🔗',
        count: 15
      },
      {
        name: 'Analytics',
        description: 'Advanced reporting and data analysis tools',
        icon: '📊',
        count: 8
      },
      {
        name: 'Automation',
        description: 'Workflow automation and AI-powered tools',
        icon: '🤖',
        count: 12
      },
      {
        name: 'Communication',
        description: 'Messaging and notification systems',
        icon: '💬',
        count: 10
      },
      {
        name: 'Utility',
        description: 'System utilities and maintenance tools',
        icon: '🛠️',
        count: 6
      }
    ];
    setCategories(mockCategories);
  };

  if (!permissionService.hasPermission('plugin_marketplace')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="extension-puzzle" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Plugin Marketplace Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>This feature requires plugin marketplace permissions</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'integration': return 'link';
      case 'analytics': return 'analytics';
      case 'automation': return 'cog';
      case 'communication': return 'chatbubbles';
      case 'utility': return 'build';
      default: return 'extension-puzzle';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#34C759';
      case 'inactive': return '#8E8E93';
      case 'error': return '#FF3B30';
      case 'updating': return '#FF9500';
      default: return theme.colors.text.secondary;
    }
  };

  const handlePluginAction = (pluginId: string, action: 'install' | 'uninstall' | 'activate' | 'deactivate' | 'update') => {
    const plugin = plugins.find(p => p.id === pluginId);
    if (!plugin) return;

    switch (action) {
      case 'install':
        if (plugin.isPremium && plugin.price > 0) {
          Alert.alert(
            'Purchase Plugin',
            `Install ${plugin.name} for $${plugin.price}?`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Purchase',
                onPress: () => {
                  setPlugins(prev => prev.map(p => 
                    p.id === pluginId ? { ...p, isInstalled: true, isActive: true } : p
                  ));
                  Alert.alert('Plugin Installed', `${plugin.name} has been installed and activated`);
                }
              }
            ]
          );
        } else {
          setPlugins(prev => prev.map(p => 
            p.id === pluginId ? { ...p, isInstalled: true, isActive: true } : p
          ));
          Alert.alert('Plugin Installed', `${plugin.name} has been installed and activated`);
        }
        break;
      case 'uninstall':
        Alert.alert(
          'Uninstall Plugin',
          `Are you sure you want to uninstall ${plugin.name}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Uninstall',
              style: 'destructive',
              onPress: () => {
                setPlugins(prev => prev.map(p => 
                  p.id === pluginId ? { ...p, isInstalled: false, isActive: false } : p
                ));
                setInstalledPlugins(prev => prev.filter(ip => ip.id !== pluginId));
                Alert.alert('Plugin Uninstalled', `${plugin.name} has been uninstalled`);
              }
            }
          ]
        );
        break;
      case 'activate':
        setPlugins(prev => prev.map(p => 
          p.id === pluginId ? { ...p, isActive: true } : p
        ));
        setInstalledPlugins(prev => prev.map(ip => 
          ip.id === pluginId ? { ...ip, status: 'active' } : ip
        ));
        Alert.alert('Plugin Activated', `${plugin.name} has been activated`);
        break;
      case 'deactivate':
        setPlugins(prev => prev.map(p => 
          p.id === pluginId ? { ...p, isActive: false } : p
        ));
        setInstalledPlugins(prev => prev.map(ip => 
          ip.id === pluginId ? { ...ip, status: 'inactive' } : ip
        ));
        Alert.alert('Plugin Deactivated', `${plugin.name} has been deactivated`);
        break;
      case 'update':
        setInstalledPlugins(prev => prev.map(ip => 
          ip.id === pluginId ? { ...ip, status: 'updating' } : ip
        ));
        setTimeout(() => {
          setInstalledPlugins(prev => prev.map(ip => 
            ip.id === pluginId ? { ...ip, status: 'active' } : ip
          ));
          Alert.alert('Plugin Updated', `${plugin.name} has been updated to the latest version`);
        }, 2000);
        break;
    }
  };

  const filteredPlugins = plugins.filter(plugin => {
    const matchesCategory = selectedCategory === 'all' || plugin.category === selectedCategory;
    const matchesSearch = plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plugin.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const renderMarketplace = () => (
    <ScrollView style={styles.marketplaceContainer}>
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={theme.colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search plugins..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={theme.colors.text.secondary}
          />
        </View>
      </View>

      <View style={styles.categoryFilter}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[
              styles.categoryFilterButton,
              selectedCategory === 'all' && styles.categoryFilterButtonActive
            ]}
            onPress={() => setSelectedCategory('all')}
          >
            <Text style={[
              styles.categoryFilterText,
              { color: selectedCategory === 'all' ? '#FFFFFF' : theme.colors.text.primary }
            ]}>
              All
            </Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.name.toLowerCase()}
              style={[
                styles.categoryFilterButton,
                selectedCategory === category.name.toLowerCase() && styles.categoryFilterButtonActive
              ]}
              onPress={() => setSelectedCategory(category.name.toLowerCase())}
            >
              <Text style={[
                styles.categoryFilterText,
                { color: selectedCategory === category.name.toLowerCase() ? '#FFFFFF' : theme.colors.text.primary }
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.pluginsGrid}>
        {filteredPlugins.map((plugin) => (
          <View key={plugin.id} style={styles.pluginCard}>
            <View style={styles.pluginHeader}>
              <View style={styles.pluginIcon}>
                <Text style={styles.pluginIconText}>{plugin.icon}</Text>
              </View>
              <View style={styles.pluginInfo}>
                <Text style={styles.pluginName}>{plugin.name}</Text>
                <Text style={styles.pluginAuthor}>by {plugin.author}</Text>
                <View style={styles.pluginMeta}>
                  <View style={styles.pluginRating}>
                    <Ionicons name="star" size={12} color="#FF9500" />
                    <Text style={styles.ratingText}>{plugin.rating}</Text>
                  </View>
                  <Text style={styles.downloadCount}>{plugin.downloads.toLocaleString()} downloads</Text>
                </View>
              </View>
              {plugin.isPremium && (
                <View style={styles.premiumBadge}>
                  <Text style={styles.premiumText}>PRO</Text>
                </View>
              )}
            </View>

            <Text style={styles.pluginDescription}>{plugin.description}</Text>

            <View style={styles.pluginPrice}>
              {plugin.price === 0 ? (
                <Text style={styles.freeText}>Free</Text>
              ) : (
                <Text style={styles.priceText}>${plugin.price}</Text>
              )}
            </View>

            <View style={styles.pluginActions}>
              {!plugin.isInstalled ? (
                <TouchableOpacity
                  style={[styles.actionButton, styles.installButton]}
                  onPress={() => handlePluginAction(plugin.id, 'install')}
                >
                  <Text style={styles.actionButtonText}>
                    {plugin.price === 0 ? 'Install' : 'Purchase'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.installedActions}>
                  {plugin.isActive ? (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.deactivateButton]}
                      onPress={() => handlePluginAction(plugin.id, 'deactivate')}
                    >
                      <Text style={styles.actionButtonText}>Deactivate</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.activateButton]}
                      onPress={() => handlePluginAction(plugin.id, 'activate')}
                    >
                      <Text style={styles.actionButtonText}>Activate</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.actionButton, styles.uninstallButton]}
                    onPress={() => handlePluginAction(plugin.id, 'uninstall')}
                  >
                    <Text style={styles.actionButtonText}>Uninstall</Text>
                  </TouchableOpacity>
                </View>
              )}
              <TouchableOpacity
                style={[styles.actionButton, styles.detailsButton]}
                onPress={() => {
                  setSelectedPlugin(plugin);
                  setShowPluginModal(true);
                }}
              >
                <Text style={styles.detailsButtonText}>Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderInstalled = () => (
    <ScrollView style={styles.installedContainer}>
      <View style={styles.installedHeader}>
        <Text style={styles.sectionTitle}>Installed Plugins</Text>
        <Text style={styles.installedSubtitle}>{installedPlugins.length} plugins installed</Text>
      </View>

      {installedPlugins.map((installedPlugin) => {
        const plugin = plugins.find(p => p.id === installedPlugin.id);
        return (
          <View key={installedPlugin.id} style={styles.installedPluginCard}>
            <View style={styles.installedPluginHeader}>
              <View style={styles.installedPluginInfo}>
                <Text style={styles.installedPluginName}>{installedPlugin.name}</Text>
                <Text style={styles.installedPluginVersion}>v{installedPlugin.version}</Text>
                <Text style={styles.installedDate}>
                  Installed: {new Date(installedPlugin.installedDate).toLocaleDateString()}
                </Text>
                {installedPlugin.lastUsed && (
                  <Text style={styles.lastUsed}>
                    Last used: {new Date(installedPlugin.lastUsed).toLocaleDateString()}
                  </Text>
                )}
              </View>
              <View style={styles.installedPluginStatus}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(installedPlugin.status) }]}>
                  <Text style={styles.statusText}>{installedPlugin.status.toUpperCase()}</Text>
                </View>
              </View>
            </View>

            <View style={styles.installedPluginActions}>
              {installedPlugin.status === 'active' ? (
                <TouchableOpacity
                  style={[styles.actionButton, styles.deactivateButton]}
                  onPress={() => handlePluginAction(installedPlugin.id, 'deactivate')}
                >
                  <Ionicons name="pause" size={16} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Deactivate</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.actionButton, styles.activateButton]}
                  onPress={() => handlePluginAction(installedPlugin.id, 'activate')}
                >
                  <Ionicons name="play" size={16} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Activate</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.actionButton, styles.updateButton]}
                onPress={() => handlePluginAction(installedPlugin.id, 'update')}
              >
                <Ionicons name="refresh" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Update</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.settingsButton]}
              >
                <Ionicons name="settings" size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Settings</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {installedPlugins.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="extension-puzzle-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.emptyStateText}>No Plugins Installed</Text>
          <Text style={styles.emptyStateSubtext}>Browse the marketplace to find and install plugins</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderDevelopment = () => {
    const [selectedTemplate, setSelectedTemplate] = useState('basic');
    const [pluginName, setPluginName] = useState('');
    const [pluginDescription, setPluginDescription] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('logistics');

    const templates = [
      {
        id: 'basic',
        name: 'Basic Plugin',
        description: 'Simple plugin template with basic functionality',
        features: ['Event hooks', 'Settings panel', 'Basic UI components'],
      },
      {
        id: 'dashboard',
        name: 'Dashboard Widget',
        description: 'Create custom dashboard widgets and analytics',
        features: ['Custom charts', 'Data visualization', 'Real-time updates'],
      },
      {
        id: 'integration',
        name: 'API Integration',
        description: 'Connect with external services and APIs',
        features: ['HTTP client', 'Authentication', 'Data mapping'],
      },
      {
        id: 'workflow',
        name: 'Workflow Extension',
        description: 'Extend workflow capabilities with custom actions',
        features: ['Custom actions', 'Triggers', 'Conditions'],
      },
    ];

    const categories = [
      { id: 'logistics', name: 'Logistics & Shipping' },
      { id: 'analytics', name: 'Analytics & Reporting' },
      { id: 'integration', name: 'Integrations' },
      { id: 'automation', name: 'Automation' },
      { id: 'ui', name: 'User Interface' },
      { id: 'utility', name: 'Utilities' },
    ];

    const generatePlugin = () => {
      if (!pluginName || !pluginDescription) {
        Alert.alert('Error', 'Please fill in plugin name and description');
        return;
      }

      Alert.alert(
        'Plugin Generated',
        `Plugin "${pluginName}" has been generated successfully! Check your development environment for the generated files.`,
        [{ text: 'OK' }]
      );

      // Reset form
      setPluginName('');
      setPluginDescription('');
      setSelectedTemplate('basic');
      setSelectedCategory('logistics');
    };

    return (
      <ScrollView style={styles.developContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.developSection}>
          <Text style={styles.sectionTitle}>Plugin Development Kit</Text>
          <Text style={styles.sectionSubtitle}>
            Create custom plugins to extend FairFlow's functionality
          </Text>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.formSectionTitle}>Plugin Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Plugin Name</Text>
            <TextInput
              style={styles.textInput}
              value={pluginName}
              onChangeText={setPluginName}
              placeholder="My Awesome Plugin"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={pluginDescription}
              onChangeText={setPluginDescription}
              placeholder="Describe what your plugin does..."
              placeholderTextColor={theme.colors.text.secondary}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryChip,
                    selectedCategory === category.id && styles.selectedCategoryChip
                  ]}
                  onPress={() => setSelectedCategory(category.id)}
                >
                  <Text style={[
                    styles.categoryChipText,
                    selectedCategory === category.id && styles.selectedCategoryChipText
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.formSectionTitle}>Plugin Template</Text>
          <Text style={styles.formSectionSubtitle}>
            Choose a template to get started quickly
          </Text>

          {templates.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={[
                styles.templateCard,
                selectedTemplate === template.id && styles.selectedTemplateCard
              ]}
              onPress={() => setSelectedTemplate(template.id)}
            >
              <View style={styles.templateHeader}>
                <View style={styles.templateInfo}>
                  <Text style={styles.templateName}>{template.name}</Text>
                  <Text style={styles.templateDescription}>{template.description}</Text>
                </View>
                <View style={[
                  styles.templateRadio,
                  selectedTemplate === template.id && styles.selectedTemplateRadio
                ]}>
                  {selectedTemplate === template.id && (
                    <View style={styles.templateRadioInner} />
                  )}
                </View>
              </View>

              <View style={styles.templateFeatures}>
                <Text style={styles.featuresTitle}>Includes:</Text>
                {template.features.map((feature, index) => (
                  <View key={index} style={styles.featureItem}>
                    <Ionicons name="checkmark" size={16} color="#34C759" />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.formSection}>
          <Text style={styles.formSectionTitle}>Development Resources</Text>

          <View style={styles.resourceGrid}>
            <TouchableOpacity style={styles.resourceCard}>
              <Ionicons name="book" size={24} color={theme.colors.primary} />
              <Text style={styles.resourceTitle}>Documentation</Text>
              <Text style={styles.resourceDescription}>Complete API reference and guides</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resourceCard}>
              <Ionicons name="code-slash" size={24} color={theme.colors.primary} />
              <Text style={styles.resourceTitle}>Code Examples</Text>
              <Text style={styles.resourceDescription}>Sample plugins and snippets</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resourceCard}>
              <Ionicons name="people" size={24} color={theme.colors.primary} />
              <Text style={styles.resourceTitle}>Community</Text>
              <Text style={styles.resourceDescription}>Developer forums and support</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resourceCard}>
              <Ionicons name="flask" size={24} color={theme.colors.primary} />
              <Text style={styles.resourceTitle}>Testing Tools</Text>
              <Text style={styles.resourceDescription}>Debug and test your plugins</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.generateButton} onPress={generatePlugin}>
          <Ionicons name="construct" size={20} color="#FFFFFF" />
          <Text style={styles.generateButtonText}>Generate Plugin</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderCategories = () => (
    <ScrollView style={styles.categoriesContainer}>
      <View style={styles.categoriesHeader}>
        <Text style={styles.sectionTitle}>Plugin Categories</Text>
        <Text style={styles.categoriesSubtitle}>Explore plugins by category</Text>
      </View>

      {categories.map((category) => (
        <TouchableOpacity
          key={category.name}
          style={styles.categoryCard}
          onPress={() => {
            setSelectedCategory(category.name.toLowerCase());
            setActiveTab('marketplace');
          }}
        >
          <View style={styles.categoryIcon}>
            <Text style={styles.categoryIconText}>{category.icon}</Text>
          </View>
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryName}>{category.name}</Text>
            <Text style={styles.categoryDescription}>{category.description}</Text>
            <Text style={styles.categoryCount}>{category.count} plugins available</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderPluginModal = () => (
    <Modal
      visible={showPluginModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowPluginModal(false)}
    >
      {selectedPlugin && (
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedPlugin.name}</Text>
            <TouchableOpacity onPress={() => setShowPluginModal(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.pluginDetailHeader}>
              <View style={styles.pluginDetailIcon}>
                <Text style={styles.pluginDetailIconText}>{selectedPlugin.icon}</Text>
              </View>
              <View style={styles.pluginDetailInfo}>
                <Text style={styles.pluginDetailName}>{selectedPlugin.name}</Text>
                <Text style={styles.pluginDetailAuthor}>by {selectedPlugin.author}</Text>
                <Text style={styles.pluginDetailVersion}>Version {selectedPlugin.version}</Text>
              </View>
            </View>

            <Text style={styles.pluginDetailDescription}>{selectedPlugin.description}</Text>

            <View style={styles.featuresSection}>
              <Text style={styles.featuresSectionTitle}>Features</Text>
              {selectedPlugin.features.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            <View style={styles.requirementsSection}>
              <Text style={styles.requirementsSectionTitle}>Requirements</Text>
              {selectedPlugin.requirements.map((requirement, index) => (
                <View key={index} style={styles.requirementItem}>
                  <Ionicons name="information-circle" size={16} color="#007AFF" />
                  <Text style={styles.requirementText}>{requirement}</Text>
                </View>
              ))}
            </View>

            <View style={styles.pluginStats}>
              <View style={styles.pluginStat}>
                <Ionicons name="star" size={16} color="#FF9500" />
                <Text style={styles.pluginStatText}>{selectedPlugin.rating} rating</Text>
              </View>
              <View style={styles.pluginStat}>
                <Ionicons name="download" size={16} color="#007AFF" />
                <Text style={styles.pluginStatText}>{selectedPlugin.downloads.toLocaleString()} downloads</Text>
              </View>
              <View style={styles.pluginStat}>
                <Ionicons name="calendar" size={16} color="#8E8E93" />
                <Text style={styles.pluginStatText}>
                  Updated {new Date(selectedPlugin.lastUpdated).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            {!selectedPlugin.isInstalled ? (
              <TouchableOpacity
                style={styles.modalInstallButton}
                onPress={() => {
                  handlePluginAction(selectedPlugin.id, 'install');
                  setShowPluginModal(false);
                }}
              >
                <Text style={styles.modalInstallButtonText}>
                  {selectedPlugin.price === 0 ? 'Install Free' : `Purchase for $${selectedPlugin.price}`}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.modalInstalledActions}>
                <Text style={styles.installedText}>✓ Installed</Text>
                {selectedPlugin.isActive ? (
                  <TouchableOpacity
                    style={styles.modalDeactivateButton}
                    onPress={() => {
                      handlePluginAction(selectedPlugin.id, 'deactivate');
                      setShowPluginModal(false);
                    }}
                  >
                    <Text style={styles.modalDeactivateButtonText}>Deactivate</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.modalActivateButton}
                    onPress={() => {
                      handlePluginAction(selectedPlugin.id, 'activate');
                      setShowPluginModal(false);
                    }}
                  >
                    <Text style={styles.modalActivateButtonText}>Activate</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </View>
      )}
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Plugin Marketplace</Text>
        <TouchableOpacity style={styles.myPluginsButton}>
          <Ionicons name="extension-puzzle" size={20} color="#FFFFFF" />
          <Text style={styles.myPluginsButtonText}>My Plugins</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {[
          { key: 'marketplace', label: 'Marketplace', icon: 'storefront' },
          { key: 'installed', label: 'Installed', icon: 'checkmark-circle' },
          { key: 'categories', label: 'Categories', icon: 'grid' },
          { key: 'develop', label: 'Develop', icon: 'code' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={20} 
              color={activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === tab.key ? theme.colors.accent : theme.colors.text.secondary }
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'marketplace' && renderMarketplace()}
      {activeTab === 'installed' && renderInstalled()}
      {activeTab === 'categories' && renderCategories()}
      {activeTab === 'develop' && renderDevelopment()}

      {renderPluginModal()}
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: theme.colors.accent,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  myPluginsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#5856D6',
    borderRadius: 8,
    gap: 4,
  },
  myPluginsButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  marketplaceContainer: {
    flex: 1,
    padding: 16,
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  categoryFilter: {
    marginBottom: 24,
  },
  categoryFilterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  categoryFilterButtonActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  categoryFilterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  pluginsGrid: {
    gap: 16,
  },
  pluginCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  pluginHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  pluginIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: theme.colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pluginIconText: {
    fontSize: 24,
  },
  pluginInfo: {
    flex: 1,
  },
  pluginName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  pluginAuthor: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  pluginMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  pluginRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  downloadCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  premiumBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  pluginDescription: {
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
    marginBottom: 12,
  },
  pluginPrice: {
    marginBottom: 16,
  },
  freeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  pluginActions: {
    gap: 8,
  },
  installedActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  installButton: {
    backgroundColor: '#34C759',
  },
  activateButton: {
    backgroundColor: '#007AFF',
  },
  deactivateButton: {
    backgroundColor: '#FF9500',
  },
  uninstallButton: {
    backgroundColor: '#FF3B30',
  },
  detailsButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  detailsButtonText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  installedContainer: {
    flex: 1,
    padding: 16,
  },
  installedHeader: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  installedSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  installedPluginCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  installedPluginHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  installedPluginInfo: {
    flex: 1,
  },
  installedPluginName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  installedPluginVersion: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  installedDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  lastUsed: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  installedPluginStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  installedPluginActions: {
    flexDirection: 'row',
    gap: 8,
  },
  updateButton: {
    backgroundColor: '#FF9500',
  },
  settingsButton: {
    backgroundColor: '#8E8E93',
  },
  categoriesContainer: {
    flex: 1,
    padding: 16,
  },
  categoriesHeader: {
    marginBottom: 24,
  },
  categoriesSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 16,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: theme.colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconText: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  categoryDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  categoryCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  developContainer: {
    flex: 1,
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  comingSoonSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  pluginDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  pluginDetailIcon: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: theme.colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pluginDetailIconText: {
    fontSize: 32,
  },
  pluginDetailInfo: {
    flex: 1,
  },
  pluginDetailName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  pluginDetailAuthor: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  pluginDetailVersion: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  pluginDetailDescription: {
    fontSize: 16,
    color: theme.colors.text.primary,
    lineHeight: 24,
    marginBottom: 24,
  },
  featuresSection: {
    marginBottom: 24,
  },
  featuresSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  requirementsSection: {
    marginBottom: 24,
  },
  requirementsSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  pluginStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  pluginStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pluginStatText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  modalActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  modalInstallButton: {
    paddingVertical: 16,
    backgroundColor: '#34C759',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalInstallButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalInstalledActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  installedText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
  },
  modalActivateButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  modalActivateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  modalDeactivateButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#FF9500',
    borderRadius: 8,
  },
  modalDeactivateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // Development Styles
  developContainer: {
    flex: 1,
    padding: 16,
  },
  developSection: {
    marginBottom: 24,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  formSection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  formSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  formSectionSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.primary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background.primary,
  },
  selectedCategoryChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryChipText: {
    fontSize: 12,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  selectedCategoryChipText: {
    color: '#FFFFFF',
  },
  templateCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: theme.colors.background.primary,
  },
  selectedTemplateCard: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  templateDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  templateRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  selectedTemplateRadio: {
    borderColor: theme.colors.primary,
  },
  templateRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary,
  },
  templateFeatures: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 12,
  },
  featuresTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  featureText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  resourceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  resourceCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.colors.background.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  resourceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  resourceDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
    marginBottom: 32,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
