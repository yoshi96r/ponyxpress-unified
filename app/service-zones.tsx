import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ServiceZone {
  id: string;
  name: string;
  description: string;
  type: 'city' | 'region' | 'postal_code' | 'custom';
  boundaries: {
    center: { lat: number; lng: number };
    radius?: number; // for circular zones
    coordinates?: Array<{ lat: number; lng: number }>; // for polygon zones
  };
  coverage: {
    postalCodes: string[];
    cities: string[];
    states: string[];
  };
  pricing: {
    baseRate: number;
    perMileRate: number;
    minimumCharge: number;
    surcharges: Array<{
      name: string;
      type: 'percentage' | 'fixed';
      value: number;
      condition: string;
    }>;
  };
  serviceLevel: {
    standardDelivery: boolean;
    expressDelivery: boolean;
    sameDay: boolean;
    nextDay: boolean;
    scheduled: boolean;
  };
  operatingHours: {
    monday: { start: string; end: string; active: boolean };
    tuesday: { start: string; end: string; active: boolean };
    wednesday: { start: string; end: string; active: boolean };
    thursday: { start: string; end: string; active: boolean };
    friday: { start: string; end: string; active: boolean };
    saturday: { start: string; end: string; active: boolean };
    sunday: { start: string; end: string; active: boolean };
  };
  assignedDrivers: string[];
  assignedVehicles: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ServiceZonesScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [zones, setZones] = useState<ServiceZone[]>([]);
  const [selectedZone, setSelectedZone] = useState<ServiceZone | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'coverage' | 'pricing' | 'schedule' | 'assignments'>('overview');

  useEffect(() => {
    loadZones();
  }, []);

  const loadZones = async () => {
    try {
      const stored = await AsyncStorage.getItem('service_zones');
      if (stored) {
        setZones(JSON.parse(stored));
      } else {
        // Load default zones
        const defaultZones = getDefaultZones();
        setZones(defaultZones);
        await AsyncStorage.setItem('service_zones', JSON.stringify(defaultZones));
      }
    } catch (error) {
      console.error('Error loading zones:', error);
    }
  };

  const getDefaultZones = (): ServiceZone[] => [
    {
      id: 'downtown',
      name: 'Downtown District',
      description: 'Central business district with high-density deliveries',
      type: 'city',
      boundaries: {
        center: { lat: 40.7128, lng: -74.0060 },
        radius: 5000 // 5km radius
      },
      coverage: {
        postalCodes: ['10001', '10002', '10003', '10004', '10005'],
        cities: ['New York'],
        states: ['NY']
      },
      pricing: {
        baseRate: 15.00,
        perMileRate: 2.50,
        minimumCharge: 10.00,
        surcharges: [
          { name: 'Rush Hour', type: 'percentage', value: 25, condition: 'peak_hours' },
          { name: 'Weekend', type: 'fixed', value: 5.00, condition: 'weekend' }
        ]
      },
      serviceLevel: {
        standardDelivery: true,
        expressDelivery: true,
        sameDay: true,
        nextDay: true,
        scheduled: true
      },
      operatingHours: {
        monday: { start: '08:00', end: '18:00', active: true },
        tuesday: { start: '08:00', end: '18:00', active: true },
        wednesday: { start: '08:00', end: '18:00', active: true },
        thursday: { start: '08:00', end: '18:00', active: true },
        friday: { start: '08:00', end: '18:00', active: true },
        saturday: { start: '09:00', end: '17:00', active: true },
        sunday: { start: '10:00', end: '16:00', active: false }
      },
      assignedDrivers: ['driver1', 'driver2'],
      assignedVehicles: ['vehicle1', 'vehicle2'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'suburbs',
      name: 'Suburban Areas',
      description: 'Residential areas with standard delivery requirements',
      type: 'region',
      boundaries: {
        center: { lat: 40.7589, lng: -73.9851 },
        radius: 15000 // 15km radius
      },
      coverage: {
        postalCodes: ['10010', '10011', '10012', '10013', '10014', '10015'],
        cities: ['Queens', 'Brooklyn', 'Bronx'],
        states: ['NY']
      },
      pricing: {
        baseRate: 12.00,
        perMileRate: 2.00,
        minimumCharge: 8.00,
        surcharges: [
          { name: 'Distance', type: 'percentage', value: 15, condition: 'over_10_miles' }
        ]
      },
      serviceLevel: {
        standardDelivery: true,
        expressDelivery: false,
        sameDay: false,
        nextDay: true,
        scheduled: true
      },
      operatingHours: {
        monday: { start: '09:00', end: '17:00', active: true },
        tuesday: { start: '09:00', end: '17:00', active: true },
        wednesday: { start: '09:00', end: '17:00', active: true },
        thursday: { start: '09:00', end: '17:00', active: true },
        friday: { start: '09:00', end: '17:00', active: true },
        saturday: { start: '10:00', end: '16:00', active: true },
        sunday: { start: '10:00', end: '16:00', active: false }
      },
      assignedDrivers: ['driver3', 'driver4'],
      assignedVehicles: ['vehicle3', 'vehicle4'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const saveZones = async (newZones: ServiceZone[]) => {
    try {
      await AsyncStorage.setItem('service_zones', JSON.stringify(newZones));
      setZones(newZones);
    } catch (error) {
      console.error('Error saving zones:', error);
      Alert.alert('Error', 'Failed to save service zone');
    }
  };

  const createNewZone = () => {
    const newZone: ServiceZone = {
      id: `zone_${Date.now()}`,
      name: 'New Service Zone',
      description: '',
      type: 'city',
      boundaries: {
        center: { lat: 40.7128, lng: -74.0060 },
        radius: 5000
      },
      coverage: {
        postalCodes: [],
        cities: [],
        states: []
      },
      pricing: {
        baseRate: 10.00,
        perMileRate: 2.00,
        minimumCharge: 5.00,
        surcharges: []
      },
      serviceLevel: {
        standardDelivery: true,
        expressDelivery: false,
        sameDay: false,
        nextDay: true,
        scheduled: false
      },
      operatingHours: {
        monday: { start: '09:00', end: '17:00', active: true },
        tuesday: { start: '09:00', end: '17:00', active: true },
        wednesday: { start: '09:00', end: '17:00', active: true },
        thursday: { start: '09:00', end: '17:00', active: true },
        friday: { start: '09:00', end: '17:00', active: true },
        saturday: { start: '09:00', end: '17:00', active: false },
        sunday: { start: '09:00', end: '17:00', active: false }
      },
      assignedDrivers: [],
      assignedVehicles: [],
      active: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setSelectedZone(newZone);
    setShowModal(true);
  };

  const saveZone = async () => {
    if (!selectedZone) return;

    if (!selectedZone.name.trim()) {
      Alert.alert('Error', 'Please enter a zone name');
      return;
    }

    const updatedZones = selectedZone.name === 'New Service Zone' && !zones.find(z => z.id === selectedZone.id)
      ? [...zones, selectedZone]
      : zones.map(z => z.id === selectedZone.id ? selectedZone : z);

    await saveZones(updatedZones);
    setShowModal(false);
    Alert.alert('Success', 'Service zone saved successfully');
  };

  const deleteZone = (zoneId: string) => {
    Alert.alert(
      'Delete Zone',
      'Are you sure you want to delete this service zone?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedZones = zones.filter(z => z.id !== zoneId);
            await saveZones(updatedZones);
            Alert.alert('Success', 'Service zone deleted');
          }
        }
      ]
    );
  };

  const updateZone = (updates: Partial<ServiceZone>) => {
    if (selectedZone) {
      setSelectedZone({
        ...selectedZone,
        ...updates,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const renderZoneCard = (zone: ServiceZone) => (
    <TouchableOpacity
      key={zone.id}
      style={styles.zoneCard}
      onPress={() => {
        setSelectedZone(zone);
        setShowModal(true);
      }}
    >
      <View style={styles.zoneHeader}>
        <View style={styles.zoneInfo}>
          <Text style={styles.zoneName}>{zone.name}</Text>
          <Text style={styles.zoneDescription}>{zone.description}</Text>
          <Text style={styles.zoneType}>{zone.type.replace('_', ' ').toUpperCase()}</Text>
        </View>
        <View style={styles.zoneStatus}>
          <View style={[styles.statusBadge, { backgroundColor: zone.active ? theme.colors.status.success : theme.colors.text.tertiary }]}>
            <Text style={styles.statusText}>{zone.active ? 'ACTIVE' : 'INACTIVE'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.zoneStats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{zone.coverage.postalCodes.length}</Text>
          <Text style={styles.statLabel}>Postal Codes</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>${zone.pricing.baseRate}</Text>
          <Text style={styles.statLabel}>Base Rate</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{zone.assignedDrivers.length}</Text>
          <Text style={styles.statLabel}>Drivers</Text>
        </View>
      </View>

      <View style={styles.serviceLevel}>
        {zone.serviceLevel.sameDay && (
          <View style={styles.serviceBadge}>
            <Text style={styles.serviceBadgeText}>Same Day</Text>
          </View>
        )}
        {zone.serviceLevel.expressDelivery && (
          <View style={styles.serviceBadge}>
            <Text style={styles.serviceBadgeText}>Express</Text>
          </View>
        )}
        {zone.serviceLevel.scheduled && (
          <View style={styles.serviceBadge}>
            <Text style={styles.serviceBadgeText}>Scheduled</Text>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteZone(zone.id)}
      >
        <Ionicons name="trash" size={16} color={theme.colors.status.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderTabContent = () => {
    if (!selectedZone) return null;

    switch (activeTab) {
      case 'overview':
        return (
          <View style={styles.tabContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Zone Name</Text>
              <TextInput
                style={styles.input}
                value={selectedZone.name}
                onChangeText={(text) => updateZone({ name: text })}
                placeholder="Enter zone name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={selectedZone.description}
                onChangeText={(text) => updateZone({ description: text })}
                placeholder="Describe this service zone"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Zone Type</Text>
              <View style={styles.typeSelector}>
                {['city', 'region', 'postal_code', 'custom'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeOption,
                      selectedZone.type === type && styles.selectedType
                    ]}
                    onPress={() => updateZone({ type: type as any })}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      selectedZone.type === type && styles.selectedTypeText
                    ]}>
                      {type.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.switchGroup}>
              <Text style={styles.switchLabel}>Active Zone</Text>
              <Switch
                value={selectedZone.active}
                onValueChange={(value) => updateZone({ active: value })}
                trackColor={{ 
                  false: theme.colors.gray[300], 
                  true: theme.colors.primary[200] 
                }}
                thumbColor={selectedZone.active ? theme.colors.primary[500] : theme.colors.gray[50]}
              />
            </View>
          </View>
        );

      case 'coverage':
        return (
          <View style={styles.tabContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Postal Codes (comma separated)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={selectedZone.coverage.postalCodes.join(', ')}
                onChangeText={(text) => updateZone({
                  coverage: {
                    ...selectedZone.coverage,
                    postalCodes: text.split(',').map(code => code.trim()).filter(code => code)
                  }
                })}
                placeholder="10001, 10002, 10003"
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Cities (comma separated)</Text>
              <TextInput
                style={styles.input}
                value={selectedZone.coverage.cities.join(', ')}
                onChangeText={(text) => updateZone({
                  coverage: {
                    ...selectedZone.coverage,
                    cities: text.split(',').map(city => city.trim()).filter(city => city)
                  }
                })}
                placeholder="New York, Brooklyn, Queens"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>States (comma separated)</Text>
              <TextInput
                style={styles.input}
                value={selectedZone.coverage.states.join(', ')}
                onChangeText={(text) => updateZone({
                  coverage: {
                    ...selectedZone.coverage,
                    states: text.split(',').map(state => state.trim()).filter(state => state)
                  }
                })}
                placeholder="NY, NJ, CT"
              />
            </View>

            <View style={styles.mapContainer}>
              <View style={styles.mapHeader}>
                <Text style={styles.mapTitle}>Interactive Zone Map</Text>
                <View style={styles.mapControls}>
                  <TouchableOpacity style={styles.mapControlButton}>
                    <Ionicons name="add" size={20} color={theme.colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.mapControlButton}>
                    <Ionicons name="remove" size={20} color={theme.colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.mapControlButton}>
                    <Ionicons name="locate" size={20} color={theme.colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.mapView}>
                <View style={styles.mapGrid}>
                  {/* Simulated map grid */}
                  {Array.from({ length: 8 }, (_, row) => (
                    <View key={row} style={styles.mapRow}>
                      {Array.from({ length: 8 }, (_, col) => (
                        <TouchableOpacity
                          key={col}
                          style={[
                            styles.mapCell,
                            (row === 2 && col >= 2 && col <= 5) ||
                            (row === 3 && col >= 1 && col <= 6) ||
                            (row === 4 && col >= 1 && col <= 6) ||
                            (row === 5 && col >= 2 && col <= 5)
                              ? styles.selectedMapCell
                              : null
                          ]}
                        />
                      ))}
                    </View>
                  ))}
                </View>

                <View style={styles.mapOverlay}>
                  <View style={styles.zoneMarker}>
                    <Ionicons name="location" size={16} color="#FFFFFF" />
                    <Text style={styles.zoneMarkerText}>Zone A</Text>
                  </View>
                </View>
              </View>

              <View style={styles.mapLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: theme.colors.primary + '40' }]} />
                  <Text style={styles.legendText}>Selected Area</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#34C759' }]} />
                  <Text style={styles.legendText}>Active Zone</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#FF3B30' }]} />
                  <Text style={styles.legendText}>Restricted Area</Text>
                </View>
              </View>

              <View style={styles.mapActions}>
                <TouchableOpacity style={styles.mapActionButton}>
                  <Ionicons name="brush" size={16} color={theme.colors.primary} />
                  <Text style={styles.mapActionText}>Draw Zone</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.mapActionButton}>
                  <Ionicons name="trash" size={16} color="#FF3B30" />
                  <Text style={[styles.mapActionText, { color: '#FF3B30' }]}>Clear</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.mapActionButton, styles.saveMapButton]}>
                  <Ionicons name="save" size={16} color="#FFFFFF" />
                  <Text style={[styles.mapActionText, { color: '#FFFFFF' }]}>Save Zone</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );

      case 'pricing':
        return (
          <View style={styles.tabContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Base Rate ($)</Text>
              <TextInput
                style={styles.input}
                value={selectedZone.pricing.baseRate.toString()}
                onChangeText={(text) => updateZone({
                  pricing: {
                    ...selectedZone.pricing,
                    baseRate: parseFloat(text) || 0
                  }
                })}
                placeholder="10.00"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Per Mile Rate ($)</Text>
              <TextInput
                style={styles.input}
                value={selectedZone.pricing.perMileRate.toString()}
                onChangeText={(text) => updateZone({
                  pricing: {
                    ...selectedZone.pricing,
                    perMileRate: parseFloat(text) || 0
                  }
                })}
                placeholder="2.00"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Minimum Charge ($)</Text>
              <TextInput
                style={styles.input}
                value={selectedZone.pricing.minimumCharge.toString()}
                onChangeText={(text) => updateZone({
                  pricing: {
                    ...selectedZone.pricing,
                    minimumCharge: parseFloat(text) || 0
                  }
                })}
                placeholder="5.00"
                keyboardType="numeric"
              />
            </View>

            <Text style={styles.sectionTitle}>Surcharges</Text>
            {selectedZone.pricing.surcharges.map((surcharge, index) => (
              <View key={index} style={styles.surchargeCard}>
                <Text style={styles.surchargeName}>{surcharge.name}</Text>
                <Text style={styles.surchargeValue}>
                  {surcharge.type === 'percentage' ? `${surcharge.value}%` : `$${surcharge.value}`}
                </Text>
                <Text style={styles.surchargeCondition}>{surcharge.condition}</Text>
              </View>
            ))}
          </View>
        );

      default:
        return (
          <View style={styles.tabContent}>
            <Text style={styles.comingSoonText}>Coming Soon</Text>
          </View>
        );
    }
  };

  const renderModal = () => (
    <Modal visible={showModal} animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowModal(false)}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {selectedZone?.name === 'New Service Zone' ? 'Create Zone' : 'Edit Zone'}
          </Text>
          <TouchableOpacity onPress={saveZone}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabContainer}>
          {['overview', 'coverage', 'pricing', 'schedule', 'assignments'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab as any)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView style={styles.modalContent}>
          {renderTabContent()}
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Service Zones</Text>
        <TouchableOpacity style={styles.createButton} onPress={createNewZone}>
          <Ionicons name="add" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.description}>
          <Text style={styles.descriptionTitle}>Define Service Areas</Text>
          <Text style={styles.descriptionText}>
            Create and manage delivery zones with custom pricing, coverage areas, and service levels.
          </Text>
        </View>

        {zones.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="location-outline" size={64} color={theme.colors.text.tertiary} />
            <Text style={styles.emptyStateTitle}>No Service Zones</Text>
            <Text style={styles.emptyStateText}>
              Create your first service zone to define coverage areas
            </Text>
          </View>
        ) : (
          zones.map(renderZoneCard)
        )}
      </ScrollView>

      {renderModal()}
    </View>
  );
}

const createStyles = (theme: any) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    backgroundColor: theme.colors.primary[500],
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  description: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  zoneCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  zoneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  zoneInfo: {
    flex: 1,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  zoneDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  zoneType: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
    fontWeight: '500',
  },
  zoneStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  zoneStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.secondary,
    marginBottom: 12,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  serviceLevel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  serviceBadge: {
    backgroundColor: theme.colors.primary[100],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  serviceBadgeText: {
    fontSize: 10,
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  deleteButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: theme.colors.primary[500],
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.card,
    paddingVertical: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  tabText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary[500],
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background.secondary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: theme.colors.background.secondary,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedType: {
    backgroundColor: theme.colors.primary[500],
  },
  typeOptionText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textTransform: 'capitalize',
  },
  selectedTypeText: {
    color: 'white',
    fontWeight: '600',
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  switchLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  mapPlaceholder: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginTop: 20,
  },
  mapPlaceholderText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginTop: 12,
  },
  mapPlaceholderSubtext: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
    marginTop: 4,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 12,
    marginTop: 8,
  },
  surchargeCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  surchargeName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  surchargeValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.primary[500],
    marginBottom: 2,
  },
  surchargeCondition: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
  comingSoonText: {
    textAlign: 'center',
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 40,
  },
  // Interactive Map Styles
  mapContainer: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  mapControls: {
    flexDirection: 'row',
    gap: 8,
  },
  mapControlButton: {
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapView: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: 8,
    padding: 16,
    position: 'relative',
    marginBottom: 16,
  },
  mapGrid: {
    flexDirection: 'column',
  },
  mapRow: {
    flexDirection: 'row',
  },
  mapCell: {
    width: 20,
    height: 20,
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 0.5,
    borderColor: theme.colors.border.secondary,
  },
  selectedMapCell: {
    backgroundColor: theme.colors.primary[500] + '40',
  },
  mapOverlay: {
    position: 'absolute',
    top: 40,
    left: 80,
  },
  zoneMarker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  zoneMarkerText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  mapLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  mapActions: {
    flexDirection: 'row',
    gap: 8,
  },
  mapActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    paddingVertical: 12,
    gap: 6,
  },
  saveMapButton: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },
  mapActionText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
});
