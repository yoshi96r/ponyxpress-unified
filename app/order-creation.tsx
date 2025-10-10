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

interface OrderForm {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription: string;
  packageWeight: string;
  packageDimensions: string;
  serviceType: 'standard' | 'express' | 'overnight' | 'same_day';
  deliveryInstructions: string;
  requireSignature: boolean;
  fragile: boolean;
  cashOnDelivery: boolean;
  codAmount: string;
  scheduledPickup: string;
  scheduledDelivery: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export default function OrderCreationScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [user, setUser] = useState<any>(null);
  const [orderForm, setOrderForm] = useState<OrderForm>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    pickupAddress: '',
    deliveryAddress: '',
    packageDescription: '',
    packageWeight: '',
    packageDimensions: '',
    serviceType: 'standard',
    deliveryInstructions: '',
    requireSignature: false,
    fragile: false,
    cashOnDelivery: false,
    codAmount: '',
    scheduledPickup: '',
    scheduledDelivery: '',
    priority: 'medium'
  });
  const [estimatedCost, setEstimatedCost] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
    calculateEstimate();
  }, [orderForm]);

  const loadUserData = async () => {
    const userData = await permissionService.getCurrentUser();
    setUser(userData);
    setLoading(false);
  };

  const calculateEstimate = () => {
    // Mock calculation - replace with actual pricing logic
    let baseCost = 0;
    switch (orderForm.serviceType) {
      case 'standard': baseCost = 8.99; break;
      case 'express': baseCost = 15.99; break;
      case 'overnight': baseCost = 19.99; break;
      case 'same_day': baseCost = 24.99; break;
    }

    const weight = parseFloat(orderForm.packageWeight) || 0;
    const weightCost = weight * 0.5;

    let priorityCost = 0;
    switch (orderForm.priority) {
      case 'high': priorityCost = 5.00; break;
      case 'urgent': priorityCost = 10.00; break;
    }

    const total = baseCost + weightCost + priorityCost;
    setEstimatedCost(total);
  };

  const handleInputChange = (field: keyof OrderForm, value: string | boolean) => {
    setOrderForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!orderForm.customerName || !orderForm.pickupAddress || !orderForm.deliveryAddress) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    Alert.alert(
      'Create Order',
      `Create order for ${orderForm.customerName}?\nEstimated cost: $${estimatedCost.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Create Order', onPress: () => {
          // Submit order to API
          Alert.alert('Success', 'Order created successfully!', [
            { text: 'OK', onPress: () => router.back() }
          ]);
        }}
      ]
    );
  };

  const handleSaveDraft = () => {
    Alert.alert('Draft Saved', 'Order has been saved as draft.');
  };

  const serviceTypes = [
    { value: 'standard', label: 'Standard (3-5 days)', cost: '$8.99' },
    { value: 'express', label: 'Express (1-2 days)', cost: '$15.99' },
    { value: 'overnight', label: 'Overnight', cost: '$19.99' },
    { value: 'same_day', label: 'Same Day', cost: '$24.99' }
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: '#10B981' },
    { value: 'medium', label: 'Medium', color: '#3B82F6' },
    { value: 'high', label: 'High', color: '#F59E0B' },
    { value: 'urgent', label: 'Urgent', color: '#EF4444' }
  ];

  if (!permissionService.hasPermission('order_management') && !permissionService.hasPermission('operations')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="create-outline" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Access Denied</Text>
          <Text style={styles.accessDeniedSubtext}>
            You don't have permission to create orders.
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
        <Text style={styles.title}>Create Order</Text>
        <TouchableOpacity onPress={handleSaveDraft} style={styles.draftButton}>
          <Ionicons name="bookmark" size={20} color="#007AFF" />
          <Text style={styles.draftButtonText}>Draft</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Customer Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Customer Name *</Text>
            <TextInput
              style={styles.textInput}
              value={orderForm.customerName}
              onChangeText={(value) => handleInputChange('customerName', value)}
              placeholder="Enter customer name"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.textInput}
              value={orderForm.customerEmail}
              onChangeText={(value) => handleInputChange('customerEmail', value)}
              placeholder="customer@example.com"
              placeholderTextColor={theme.colors.text.secondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput
              style={styles.textInput}
              value={orderForm.customerPhone}
              onChangeText={(value) => handleInputChange('customerPhone', value)}
              placeholder="+1 (555) 123-4567"
              placeholderTextColor={theme.colors.text.secondary}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Addresses */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Addresses</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Pickup Address *</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={orderForm.pickupAddress}
              onChangeText={(value) => handleInputChange('pickupAddress', value)}
              placeholder="Enter pickup address"
              placeholderTextColor={theme.colors.text.secondary}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Delivery Address *</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={orderForm.deliveryAddress}
              onChangeText={(value) => handleInputChange('deliveryAddress', value)}
              placeholder="Enter delivery address"
              placeholderTextColor={theme.colors.text.secondary}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Package Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Package Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={styles.textInput}
              value={orderForm.packageDescription}
              onChangeText={(value) => handleInputChange('packageDescription', value)}
              placeholder="Describe the package contents"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Weight (lbs)</Text>
              <TextInput
                style={styles.textInput}
                value={orderForm.packageWeight}
                onChangeText={(value) => handleInputChange('packageWeight', value)}
                placeholder="0.0"
                placeholderTextColor={theme.colors.text.secondary}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Dimensions</Text>
              <TextInput
                style={styles.textInput}
                value={orderForm.packageDimensions}
                onChangeText={(value) => handleInputChange('packageDimensions', value)}
                placeholder="L x W x H"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>
          </View>

          {/* Package Options */}
          <View style={styles.optionsContainer}>
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Fragile</Text>
              <Switch
                value={orderForm.fragile}
                onValueChange={(value) => handleInputChange('fragile', value)}
                trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                thumbColor={orderForm.fragile ? '#FFFFFF' : '#f4f3f4'}
              />
            </View>

            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Require Signature</Text>
              <Switch
                value={orderForm.requireSignature}
                onValueChange={(value) => handleInputChange('requireSignature', value)}
                trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                thumbColor={orderForm.requireSignature ? '#FFFFFF' : '#f4f3f4'}
              />
            </View>

            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Cash on Delivery</Text>
              <Switch
                value={orderForm.cashOnDelivery}
                onValueChange={(value) => handleInputChange('cashOnDelivery', value)}
                trackColor={{ false: theme.colors.border, true: '#007AFF' }}
                thumbColor={orderForm.cashOnDelivery ? '#FFFFFF' : '#f4f3f4'}
              />
            </View>
          </View>

          {orderForm.cashOnDelivery && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>COD Amount</Text>
              <TextInput
                style={styles.textInput}
                value={orderForm.codAmount}
                onChangeText={(value) => handleInputChange('codAmount', value)}
                placeholder="$0.00"
                placeholderTextColor={theme.colors.text.secondary}
                keyboardType="decimal-pad"
              />
            </View>
          )}
        </View>

        {/* Service Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Type</Text>
          {serviceTypes.map((service) => (
            <TouchableOpacity
              key={service.value}
              style={[
                styles.serviceOption,
                orderForm.serviceType === service.value && styles.selectedServiceOption
              ]}
              onPress={() => handleInputChange('serviceType', service.value)}
            >
              <View style={styles.serviceInfo}>
                <Text style={[
                  styles.serviceLabel,
                  orderForm.serviceType === service.value && styles.selectedServiceLabel
                ]}>
                  {service.label}
                </Text>
                <Text style={styles.serviceCost}>{service.cost}</Text>
              </View>
              <View style={[
                styles.radioButton,
                orderForm.serviceType === service.value && styles.selectedRadioButton
              ]}>
                {orderForm.serviceType === service.value && (
                  <View style={styles.radioButtonInner} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Priority */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority</Text>
          <View style={styles.priorityContainer}>
            {priorities.map((priority) => (
              <TouchableOpacity
                key={priority.value}
                style={[
                  styles.priorityOption,
                  { borderColor: priority.color },
                  orderForm.priority === priority.value && { backgroundColor: priority.color + '20' }
                ]}
                onPress={() => handleInputChange('priority', priority.value)}
              >
                <Text style={[
                  styles.priorityLabel,
                  { color: priority.color },
                  orderForm.priority === priority.value && styles.selectedPriorityLabel
                ]}>
                  {priority.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Delivery Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Instructions</Text>
          <TextInput
            style={[styles.textInput, styles.multilineInput]}
            value={orderForm.deliveryInstructions}
            onChangeText={(value) => handleInputChange('deliveryInstructions', value)}
            placeholder="Special delivery instructions..."
            placeholderTextColor={theme.colors.text.secondary}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Cost Estimate */}
        <View style={styles.section}>
          <View style={styles.costEstimate}>
            <Text style={styles.costLabel}>Estimated Cost</Text>
            <Text style={styles.costValue}>${estimatedCost.toFixed(2)}</Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>Create Order</Text>
        </TouchableOpacity>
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
  draftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  draftButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  optionsContainer: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  optionLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  serviceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedServiceOption: {
    borderColor: '#007AFF',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  selectedServiceLabel: {
    color: '#007AFF',
  },
  serviceCost: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRadioButton: {
    borderColor: '#007AFF',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  priorityLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  selectedPriorityLabel: {
    fontWeight: '700',
  },
  costEstimate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background.secondary,
    padding: 20,
    borderRadius: 12,
  },
  costLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  costValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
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
