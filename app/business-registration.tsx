import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Switch,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme, useThemedStyles } from '@/providers/ThemeProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface BusinessRegistration {
  id: string;
  companyName: string;
  businessType: 'courier' | 'field_service' | 'ecommerce' | 'custom';
  contactInfo: {
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  branding: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
    companyDescription: string;
  };
  verification: {
    businessLicense: string;
    taxId: string;
    insurancePolicy: string;
    verified: boolean;
  };
  settings: {
    timezone: string;
    currency: string;
    language: string;
    operatingHours: {
      start: string;
      end: string;
      days: string[];
    };
  };
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export default function BusinessRegistrationScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [currentStep, setCurrentStep] = useState(1);
  const [registration, setRegistration] = useState<BusinessRegistration>({
    id: '',
    companyName: '',
    businessType: 'courier',
    contactInfo: {
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States',
    },
    branding: {
      logo: '',
      primaryColor: '#007AFF',
      secondaryColor: '#5856D6',
      companyDescription: '',
    },
    verification: {
      businessLicense: '',
      taxId: '',
      insurancePolicy: '',
      verified: false,
    },
    settings: {
      timezone: 'America/New_York',
      currency: 'USD',
      language: 'en',
      operatingHours: {
        start: '09:00',
        end: '17:00',
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      },
    },
    status: 'draft',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const steps = [
    { id: 1, title: 'Company Info', icon: 'business' },
    { id: 2, title: 'Business Type', icon: 'layers' },
    { id: 3, title: 'Contact Details', icon: 'mail' },
    { id: 4, title: 'Branding', icon: 'color-palette' },
    { id: 5, title: 'Verification', icon: 'shield-checkmark' },
    { id: 6, title: 'Settings', icon: 'settings' },
    { id: 7, title: 'Review', icon: 'checkmark-circle' },
  ];

  const businessTypes = [
    {
      id: 'courier',
      name: 'Courier Service',
      description: 'Package delivery and courier services',
      icon: '📦',
      features: ['Package tracking', 'Route optimization', 'Proof of delivery'],
    },
    {
      id: 'field_service',
      name: 'Field Service',
      description: 'On-site service and maintenance',
      icon: '🔧',
      features: ['Service scheduling', 'Technician dispatch', 'Work order management'],
    },
    {
      id: 'ecommerce',
      name: 'E-commerce Delivery',
      description: 'Online retail fulfillment',
      icon: '🛒',
      features: ['Order integration', 'Customer notifications', 'Return management'],
    },
    {
      id: 'custom',
      name: 'Custom Solution',
      description: 'Build your own logistics flow',
      icon: '⚙️',
      features: ['Custom workflows', 'Flexible configuration', 'API integration'],
    },
  ];

  const updateRegistration = (updates: Partial<BusinessRegistration>) => {
    setRegistration(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateContactInfo = (updates: Partial<BusinessRegistration['contactInfo']>) => {
    setRegistration(prev => ({
      ...prev,
      contactInfo: { ...prev.contactInfo, ...updates },
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateBranding = (updates: Partial<BusinessRegistration['branding']>) => {
    setRegistration(prev => ({
      ...prev,
      branding: { ...prev.branding, ...updates },
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateVerification = (updates: Partial<BusinessRegistration['verification']>) => {
    setRegistration(prev => ({
      ...prev,
      verification: { ...prev.verification, ...updates },
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateSettings = (updates: Partial<BusinessRegistration['settings']>) => {
    setRegistration(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
      updatedAt: new Date().toISOString(),
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return registration.companyName.trim().length > 0;
      case 2:
        return registration.businessType !== '';
      case 3:
        return registration.contactInfo.email.includes('@') && 
               registration.contactInfo.phone.length > 0;
      case 4:
        return registration.branding.companyDescription.trim().length > 0;
      case 5:
        return registration.verification.businessLicense.length > 0 &&
               registration.verification.taxId.length > 0;
      case 6:
        return registration.settings.timezone !== '' &&
               registration.settings.currency !== '';
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length) {
        setCurrentStep(currentStep + 1);
      }
    } else {
      Alert.alert('Incomplete Information', 'Please fill in all required fields before continuing.');
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const submitRegistration = async () => {
    try {
      const finalRegistration = {
        ...registration,
        id: `business_${Date.now()}`,
        status: 'pending' as const,
        updatedAt: new Date().toISOString(),
      };

      // Save to AsyncStorage
      const existingRegistrations = await AsyncStorage.getItem('business_registrations');
      const registrations = existingRegistrations ? JSON.parse(existingRegistrations) : [];
      registrations.push(finalRegistration);
      await AsyncStorage.setItem('business_registrations', JSON.stringify(registrations));

      Alert.alert(
        'Registration Submitted',
        'Your business registration has been submitted for review. You will receive an email confirmation shortly.',
        [
          {
            text: 'Continue to Setup',
            onPress: () => router.push('/flow-builder'),
          },
        ]
      );
    } catch (error) {
      console.error('Error submitting registration:', error);
      Alert.alert('Error', 'Failed to submit registration. Please try again.');
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {steps.map((step, index) => (
        <View key={step.id} style={styles.stepItem}>
          <View style={[
            styles.stepCircle,
            currentStep >= step.id && styles.activeStepCircle,
            currentStep > step.id && styles.completedStepCircle,
          ]}>
            <Ionicons
              name={currentStep > step.id ? 'checkmark' : step.icon as any}
              size={16}
              color={currentStep >= step.id ? 'white' : theme.colors.text.tertiary}
            />
          </View>
          <Text style={[
            styles.stepTitle,
            currentStep >= step.id && styles.activeStepTitle,
          ]}>
            {step.title}
          </Text>
          {index < steps.length - 1 && (
            <View style={[
              styles.stepConnector,
              currentStep > step.id && styles.completedStepConnector,
            ]} />
          )}
        </View>
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepHeading}>Company Information</Text>
      <Text style={styles.stepDescription}>
        Let's start with basic information about your company
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Company Name *</Text>
        <TextInput
          style={styles.input}
          value={registration.companyName}
          onChangeText={(text) => updateRegistration({ companyName: text })}
          placeholder="Enter your company name"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Company Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={registration.branding.companyDescription}
          onChangeText={(text) => updateBranding({ companyDescription: text })}
          placeholder="Brief description of your business"
          multiline
          numberOfLines={3}
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepHeading}>Business Type</Text>
      <Text style={styles.stepDescription}>
        Choose the type that best describes your business model
      </Text>

      {businessTypes.map((type) => (
        <TouchableOpacity
          key={type.id}
          style={[
            styles.businessTypeCard,
            registration.businessType === type.id && styles.selectedBusinessType,
          ]}
          onPress={() => updateRegistration({ businessType: type.id as any })}
        >
          <View style={styles.businessTypeHeader}>
            <Text style={styles.businessTypeIcon}>{type.icon}</Text>
            <View style={styles.businessTypeInfo}>
              <Text style={styles.businessTypeName}>{type.name}</Text>
              <Text style={styles.businessTypeDescription}>{type.description}</Text>
            </View>
            {registration.businessType === type.id && (
              <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary[500]} />
            )}
          </View>
          <View style={styles.businessTypeFeatures}>
            {type.features.map((feature, index) => (
              <Text key={index} style={styles.featureText}>• {feature}</Text>
            ))}
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepHeading}>Contact Information</Text>
      <Text style={styles.stepDescription}>
        Provide your business contact details
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Email Address *</Text>
        <TextInput
          style={styles.input}
          value={registration.contactInfo.email}
          onChangeText={(text) => updateContactInfo({ email: text })}
          placeholder="business@company.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Phone Number *</Text>
        <TextInput
          style={styles.input}
          value={registration.contactInfo.phone}
          onChangeText={(text) => updateContactInfo({ phone: text })}
          placeholder="+1 (555) 123-4567"
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Business Address</Text>
        <TextInput
          style={styles.input}
          value={registration.contactInfo.address}
          onChangeText={(text) => updateContactInfo({ address: text })}
          placeholder="Street address"
        />
      </View>

      <View style={styles.inputRow}>
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>City</Text>
          <TextInput
            style={styles.input}
            value={registration.contactInfo.city}
            onChangeText={(text) => updateContactInfo({ city: text })}
            placeholder="City"
          />
        </View>
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>State</Text>
          <TextInput
            style={styles.input}
            value={registration.contactInfo.state}
            onChangeText={(text) => updateContactInfo({ state: text })}
            placeholder="State"
          />
        </View>
      </View>

      <View style={styles.inputRow}>
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>ZIP Code</Text>
          <TextInput
            style={styles.input}
            value={registration.contactInfo.zipCode}
            onChangeText={(text) => updateContactInfo({ zipCode: text })}
            placeholder="12345"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.inputHalf}>
          <Text style={styles.inputLabel}>Country</Text>
          <TextInput
            style={styles.input}
            value={registration.contactInfo.country}
            onChangeText={(text) => updateContactInfo({ country: text })}
            placeholder="Country"
          />
        </View>
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepHeading}>Branding & Appearance</Text>
      <Text style={styles.stepDescription}>
        Customize how your business appears in the platform
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Primary Brand Color</Text>
        <View style={styles.colorInputContainer}>
          <TextInput
            style={[styles.input, styles.colorInput]}
            value={registration.branding.primaryColor}
            onChangeText={(text) => updateBranding({ primaryColor: text })}
            placeholder="#007AFF"
          />
          <View style={[styles.colorPreview, { backgroundColor: registration.branding.primaryColor }]} />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Secondary Brand Color</Text>
        <View style={styles.colorInputContainer}>
          <TextInput
            style={[styles.input, styles.colorInput]}
            value={registration.branding.secondaryColor}
            onChangeText={(text) => updateBranding({ secondaryColor: text })}
            placeholder="#5856D6"
          />
          <View style={[styles.colorPreview, { backgroundColor: registration.branding.secondaryColor }]} />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Logo URL (Optional)</Text>
        <TextInput
          style={styles.input}
          value={registration.branding.logo}
          onChangeText={(text) => updateBranding({ logo: text })}
          placeholder="https://example.com/logo.png"
        />
      </View>

      <View style={styles.brandPreview}>
        <Text style={styles.previewTitle}>Preview</Text>
        <View style={[styles.previewCard, { borderColor: registration.branding.primaryColor }]}>
          <View style={[styles.previewHeader, { backgroundColor: registration.branding.primaryColor }]}>
            <Text style={styles.previewCompanyName}>{registration.companyName || 'Your Company'}</Text>
          </View>
          <Text style={styles.previewDescription}>
            {registration.branding.companyDescription || 'Your company description will appear here'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepHeading}>Document Verification</Text>
      <Text style={styles.stepDescription}>
        Upload required documents to verify your business
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Business License</Text>
        <TouchableOpacity style={styles.uploadButton}>
          <Ionicons name="cloud-upload" size={24} color={theme.colors.primary} />
          <Text style={styles.uploadButtonText}>Upload Business License</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Tax ID Document</Text>
        <TouchableOpacity style={styles.uploadButton}>
          <Ionicons name="cloud-upload" size={24} color={theme.colors.primary} />
          <Text style={styles.uploadButtonText}>Upload Tax ID Document</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Insurance Certificate</Text>
        <TouchableOpacity style={styles.uploadButton}>
          <Ionicons name="cloud-upload" size={24} color={theme.colors.primary} />
          <Text style={styles.uploadButtonText}>Upload Insurance Certificate</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.verificationNote}>
        <Ionicons name="information-circle" size={20} color={theme.colors.primary} />
        <Text style={styles.verificationNoteText}>
          Documents will be reviewed within 2-3 business days. You'll receive an email notification once verification is complete.
        </Text>
      </View>
    </View>
  );

  const renderStep6 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepHeading}>Platform Settings</Text>
      <Text style={styles.stepDescription}>
        Configure your platform preferences and notifications
      </Text>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Notifications</Text>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Email Notifications</Text>
          <Switch
            value={true}
            trackColor={{ false: '#767577', true: theme.colors.primary }}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>SMS Alerts</Text>
          <Switch
            value={false}
            trackColor={{ false: '#767577', true: theme.colors.primary }}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Push Notifications</Text>
          <Switch
            value={true}
            trackColor={{ false: '#767577', true: theme.colors.primary }}
          />
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Privacy</Text>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Public Business Profile</Text>
          <Switch
            value={true}
            trackColor={{ false: '#767577', true: theme.colors.primary }}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>Analytics Tracking</Text>
          <Switch
            value={true}
            trackColor={{ false: '#767577', true: theme.colors.primary }}
          />
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text style={styles.settingsSectionTitle}>Integrations</Text>

        <View style={styles.integrationItem}>
          <Ionicons name="logo-google" size={24} color="#4285F4" />
          <Text style={styles.integrationLabel}>Google Workspace</Text>
          <TouchableOpacity style={styles.connectButton}>
            <Text style={styles.connectButtonText}>Connect</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.integrationItem}>
          <Ionicons name="logo-microsoft" size={24} color="#00A4EF" />
          <Text style={styles.integrationLabel}>Microsoft 365</Text>
          <TouchableOpacity style={styles.connectButton}>
            <Text style={styles.connectButtonText}>Connect</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderStep7 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepHeading}>Review & Submit</Text>
      <Text style={styles.stepDescription}>
        Review your information before submitting your registration
      </Text>

      <View style={styles.reviewSection}>
        <Text style={styles.reviewSectionTitle}>Company Information</Text>
        <View style={styles.reviewItem}>
          <Text style={styles.reviewLabel}>Company Name:</Text>
          <Text style={styles.reviewValue}>{registration.companyName}</Text>
        </View>
        <View style={styles.reviewItem}>
          <Text style={styles.reviewLabel}>Business Type:</Text>
          <Text style={styles.reviewValue}>{registration.businessType}</Text>
        </View>
        <View style={styles.reviewItem}>
          <Text style={styles.reviewLabel}>Tax ID:</Text>
          <Text style={styles.reviewValue}>{registration.taxId}</Text>
        </View>
      </View>

      <View style={styles.reviewSection}>
        <Text style={styles.reviewSectionTitle}>Contact Information</Text>
        <View style={styles.reviewItem}>
          <Text style={styles.reviewLabel}>Email:</Text>
          <Text style={styles.reviewValue}>{registration.contactInfo.email}</Text>
        </View>
        <View style={styles.reviewItem}>
          <Text style={styles.reviewLabel}>Phone:</Text>
          <Text style={styles.reviewValue}>{registration.contactInfo.phone}</Text>
        </View>
        <View style={styles.reviewItem}>
          <Text style={styles.reviewLabel}>Address:</Text>
          <Text style={styles.reviewValue}>
            {registration.contactInfo.address}, {registration.contactInfo.city}, {registration.contactInfo.state} {registration.contactInfo.zipCode}
          </Text>
        </View>
      </View>

      <View style={styles.termsSection}>
        <View style={styles.termsCheckbox}>
          <Switch
            value={true}
            trackColor={{ false: '#767577', true: theme.colors.primary }}
          />
          <Text style={styles.termsText}>
            I agree to the Terms of Service and Privacy Policy
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.submitButton}>
        <Text style={styles.submitButtonText}>Submit Registration</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      case 6: return renderStep6();
      case 7: return renderStep7();
      default: return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>Business Registration</Text>
        <View style={styles.headerSpacer} />
      </View>

      {renderStepIndicator()}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderCurrentStep()}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={prevStep}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.nextButton, !validateStep(currentStep) && styles.disabledButton]}
          onPress={currentStep === steps.length ? submitRegistration : nextStep}
          disabled={!validateStep(currentStep)}
        >
          <Text style={styles.nextButtonText}>
            {currentStep === steps.length ? 'Submit' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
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
  },
  headerSpacer: {
    width: 24,
  },
  stepIndicator: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.card,
    paddingVertical: 16,
    paddingHorizontal: 8,
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
    position: 'relative',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeStepCircle: {
    backgroundColor: theme.colors.primary[500],
  },
  completedStepCircle: {
    backgroundColor: theme.colors.status.success,
  },
  stepTitle: {
    fontSize: 10,
    color: theme.colors.text.tertiary,
    textAlign: 'center',
  },
  activeStepTitle: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  stepConnector: {
    position: 'absolute',
    top: 16,
    left: '50%',
    right: '-50%',
    height: 2,
    backgroundColor: theme.colors.border.secondary,
    zIndex: -1,
  },
  completedStepConnector: {
    backgroundColor: theme.colors.status.success,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepContent: {
    marginBottom: 20,
  },
  stepHeading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginBottom: 24,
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
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputHalf: {
    flex: 1,
    marginRight: 8,
  },
  colorInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorInput: {
    flex: 1,
    marginRight: 12,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
  },
  businessTypeCard: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedBusinessType: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  businessTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  businessTypeIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  businessTypeInfo: {
    flex: 1,
  },
  businessTypeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  businessTypeDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  businessTypeFeatures: {
    paddingLeft: 44,
  },
  featureText: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
    marginBottom: 2,
  },
  brandPreview: {
    marginTop: 20,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  previewCard: {
    borderRadius: 12,
    borderWidth: 2,
    overflow: 'hidden',
  },
  previewHeader: {
    padding: 16,
  },
  previewCompanyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  previewDescription: {
    padding: 16,
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: theme.colors.background.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.secondary,
  },
  backButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    alignItems: 'center',
  },
  backButtonText: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  nextButton: {
    flex: 2,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.button.primary,
    alignItems: 'center',
  },
  nextButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  disabledButton: {
    backgroundColor: theme.colors.text.tertiary,
  },
  // Additional Step Styles
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 16,
    gap: 8,
  },
  uploadButtonText: {
    fontSize: 16,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  verificationNote: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary + '20',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginTop: 20,
  },
  verificationNoteText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  settingsSection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  settingsSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  integrationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  integrationLabel: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  connectButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  connectButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  reviewSection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  reviewSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  reviewItem: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  reviewLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    width: 120,
  },
  reviewValue: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  termsSection: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  termsCheckbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
