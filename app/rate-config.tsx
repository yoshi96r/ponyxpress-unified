import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  TextInput,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface RateConfig {
  id: string;
  name: string;
  description: string;
  baseRate: number;
  perMileRate: number;
  perMinuteRate: number;
  minimumCharge: number;
  maximumCharge?: number;
  isActive: boolean;
  serviceType: 'standard' | 'express' | 'overnight' | 'same_day';
  zones: string[];
}

interface Surcharge {
  id: string;
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  condition: string;
  isActive: boolean;
}

export default function RateConfigScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [rateConfigs, setRateConfigs] = useState<RateConfig[]>([]);
  const [surcharges, setSurcharges] = useState<Surcharge[]>([]);
  const [selectedTab, setSelectedTab] = useState<'rates' | 'surcharges'>('rates');
  const [editingRate, setEditingRate] = useState<RateConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    loadRateConfigs();
    loadSurcharges();
  }, []);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
  };

  const loadRateConfigs = () => {
    // Mock data - replace with actual API call
    setRateConfigs([
      {
        id: '1',
        name: 'Standard Delivery',
        description: 'Regular delivery service within 3-5 business days',
        baseRate: 5.99,
        perMileRate: 0.75,
        perMinuteRate: 0.25,
        minimumCharge: 8.99,
        maximumCharge: 49.99,
        isActive: true,
        serviceType: 'standard',
        zones: ['Zone A', 'Zone B', 'Zone C']
      },
      {
        id: '2',
        name: 'Express Delivery',
        description: 'Fast delivery service within 1-2 business days',
        baseRate: 12.99,
        perMileRate: 1.25,
        perMinuteRate: 0.50,
        minimumCharge: 15.99,
        maximumCharge: 89.99,
        isActive: true,
        serviceType: 'express',
        zones: ['Zone A', 'Zone B']
      },
      {
        id: '3',
        name: 'Same Day Delivery',
        description: 'Ultra-fast delivery within the same day',
        baseRate: 19.99,
        perMileRate: 2.00,
        perMinuteRate: 0.75,
        minimumCharge: 24.99,
        maximumCharge: 149.99,
        isActive: true,
        serviceType: 'same_day',
        zones: ['Zone A']
      },
      {
        id: '4',
        name: 'Overnight Delivery',
        description: 'Next business day delivery service',
        baseRate: 15.99,
        perMileRate: 1.50,
        perMinuteRate: 0.60,
        minimumCharge: 19.99,
        maximumCharge: 99.99,
        isActive: false,
        serviceType: 'overnight',
        zones: ['Zone A', 'Zone B', 'Zone C']
      }
    ]);
  };

  const loadSurcharges = () => {
    // Mock data - replace with actual API call
    setSurcharges([
      {
        id: '1',
        name: 'Fuel Surcharge',
        type: 'percentage',
        value: 3.5,
        condition: 'Applied when fuel prices exceed $4.00/gallon',
        isActive: true
      },
      {
        id: '2',
        name: 'Weekend Delivery',
        type: 'fixed',
        value: 5.00,
        condition: 'Applied for Saturday and Sunday deliveries',
        isActive: true
      },
      {
        id: '3',
        name: 'Holiday Surcharge',
        type: 'percentage',
        value: 10.0,
        condition: 'Applied during major holidays',
        isActive: true
      },
      {
        id: '4',
        name: 'Remote Area Fee',
        type: 'fixed',
        value: 8.50,
        condition: 'Applied for deliveries outside standard zones',
        isActive: false
      }
    ]);
    setLoading(false);
  };

  const handleToggleRate = (rateId: string) => {
    setRateConfigs(rateConfigs.map(rate => 
      rate.id === rateId ? { ...rate, isActive: !rate.isActive } : rate
    ));
  };

  const handleToggleSurcharge = (surchargeId: string) => {
    setSurcharges(surcharges.map(surcharge => 
      surcharge.id === surchargeId ? { ...surcharge, isActive: !surcharge.isActive } : surcharge
    ));
  };

  const handleEditRate = (rate: RateConfig) => {
    Alert.alert(
      'Edit Rate Configuration',
      `Edit "${rate.name}" configuration?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Edit', onPress: () => {
          // Navigate to edit screen or show modal
          Alert.alert('Edit Mode', 'Rate editing functionality would be implemented here.');
        }}
      ]
    );
  };

  const handleDeleteRate = (rate: RateConfig) => {
    Alert.alert(
      'Delete Rate Configuration',
      `Are you sure you want to delete "${rate.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          setRateConfigs(rateConfigs.filter(r => r.id !== rate.id));
          Alert.alert('Success', 'Rate configuration deleted successfully.');
        }}
      ]
    );
  };

  const getServiceTypeColor = (type: string) => {
    switch (type) {
      case 'standard': return '#10B981';
      case 'express': return '#3B82F6';
      case 'overnight': return '#8B5CF6';
      case 'same_day': return '#EF4444';
      default: return theme.colors.text.secondary;
    }
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  if (!permissionService.hasPermission('rate_management') && !permissionService.hasPermission('pricing')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="pricetag-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to access rate configuration.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Rate Configuration</Text>
        <TouchableOpacity onPress={() => Alert.alert('Add Rate', 'Add new rate functionality would be implemented here.')} style={styles.addButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Rate</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'rates' && styles.activeTab]}
          onPress={() => setSelectedTab('rates')}
        >
          <Text style={[styles.tabText, selectedTab === 'rates' && styles.activeTabText]}>
            Rate Plans
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'surcharges' && styles.activeTab]}
          onPress={() => setSelectedTab('surcharges')}
        >
          <Text style={[styles.tabText, selectedTab === 'surcharges' && styles.activeTabText]}>
            Surcharges
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'rates' ? (
          // Rate Plans Tab
          <View>
            {rateConfigs.map((rate) => (
              <View key={rate.id} style={styles.rateItem}>
                <View style={styles.rateHeader}>
                  <View style={styles.rateInfo}>
                    <Text style={styles.rateName}>{rate.name}</Text>
                    <View style={[styles.serviceTypeBadge, { backgroundColor: getServiceTypeColor(rate.serviceType) }]}>
                      <Text style={styles.serviceTypeText}>{rate.serviceType.replace('_', ' ').toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.rateActions}>
                    <Switch
                      value={rate.isActive}
                      onValueChange={() => handleToggleRate(rate.id)}
                      trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                      thumbColor={rate.isActive ? '#FFFFFF' : '#f4f3f4'}
                    />
                    <TouchableOpacity
                      onPress={() => handleEditRate(rate)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="pencil" size={16} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDeleteRate(rate)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="trash" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.rateDescription}>{rate.description}</Text>

                <View style={styles.rateDetails}>
                  <View style={styles.rateRow}>
                    <Text style={styles.rateLabel}>Base Rate:</Text>
                    <Text style={styles.rateValue}>{formatCurrency(rate.baseRate)}</Text>
                  </View>
                  <View style={styles.rateRow}>
                    <Text style={styles.rateLabel}>Per Mile:</Text>
                    <Text style={styles.rateValue}>{formatCurrency(rate.perMileRate)}</Text>
                  </View>
                  <View style={styles.rateRow}>
                    <Text style={styles.rateLabel}>Per Minute:</Text>
                    <Text style={styles.rateValue}>{formatCurrency(rate.perMinuteRate)}</Text>
                  </View>
                  <View style={styles.rateRow}>
                    <Text style={styles.rateLabel}>Minimum:</Text>
                    <Text style={styles.rateValue}>{formatCurrency(rate.minimumCharge)}</Text>
                  </View>
                  {rate.maximumCharge && (
                    <View style={styles.rateRow}>
                      <Text style={styles.rateLabel}>Maximum:</Text>
                      <Text style={styles.rateValue}>{formatCurrency(rate.maximumCharge)}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.zonesList}>
                  <Text style={styles.zonesLabel}>Service Zones:</Text>
                  <View style={styles.zones}>
                    {rate.zones.map((zone, index) => (
                      <View key={index} style={styles.zoneTag}>
                        <Text style={styles.zoneText}>{zone}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          // Surcharges Tab
          <View>
            {surcharges.map((surcharge) => (
              <View key={surcharge.id} style={styles.surchargeItem}>
                <View style={styles.surchargeHeader}>
                  <View style={styles.surchargeInfo}>
                    <Text style={styles.surchargeName}>{surcharge.name}</Text>
                    <View style={[styles.typeBadge, { backgroundColor: surcharge.type === 'percentage' ? '#3B82F6' : '#10B981' }]}>
                      <Text style={styles.typeText}>
                        {surcharge.type === 'percentage' ? `${surcharge.value}%` : formatCurrency(surcharge.value)}
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={surcharge.isActive}
                    onValueChange={() => handleToggleSurcharge(surcharge.id)}
                    trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                    thumbColor={surcharge.isActive ? '#FFFFFF' : '#f4f3f4'}
                  />
                </View>

                <Text style={styles.surchargeCondition}>{surcharge.condition}</Text>

                <View style={styles.surchargeDetails}>
                  <Text style={styles.surchargeType}>
                    Type: {surcharge.type === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                  </Text>
                  <Text style={styles.surchargeValue}>
                    Value: {surcharge.type === 'percentage' ? `${surcharge.value}%` : formatCurrency(surcharge.value)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    margin: 20,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: theme.colors.background.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  rateItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  rateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  rateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rateName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginRight: 8,
  },
  serviceTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  serviceTypeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  rateActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  rateDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  rateDetails: {
    marginBottom: 12,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  rateLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  rateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  zonesList: {
    marginTop: 8,
  },
  zonesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  zones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  zoneTag: {
    backgroundColor: '#007AFF20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 4,
  },
  zoneText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '500',
  },
  surchargeItem: {
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  surchargeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  surchargeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  surchargeName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginRight: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  surchargeCondition: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  surchargeDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  surchargeType: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  surchargeValue: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
