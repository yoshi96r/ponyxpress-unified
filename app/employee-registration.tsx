import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';

interface Department {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

interface EmployeeForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  employeeId: string;
  companyCode: string;
  departmentId: string;
  position: string;
  startDate: string;
  emergencyContact: string;
  emergencyPhone: string;
  licenseNumber?: string;
  certifications: string[];
}

export default function EmployeeRegistrationScreen() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [employeeForm, setEmployeeForm] = useState<EmployeeForm>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    employeeId: '',
    companyCode: '',
    departmentId: '',
    position: '',
    startDate: '',
    emergencyContact: '',
    emergencyPhone: '',
    licenseNumber: '',
    certifications: []
  });
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [loading, setLoading] = useState(false);

  const departments: Department[] = [
    {
      id: 'operations',
      name: 'Operations',
      description: 'Package handling, sorting, and warehouse operations',
      icon: 'cube',
      color: '#007AFF'
    },
    {
      id: 'delivery',
      name: 'Delivery & Drivers',
      description: 'Last-mile delivery and driver operations',
      icon: 'car',
      color: '#10B981'
    },
    {
      id: 'customer_service',
      name: 'Customer Service',
      description: 'Customer support and communication',
      icon: 'headset',
      color: '#8B5CF6'
    },
    {
      id: 'management',
      name: 'Management',
      description: 'Supervisory and administrative roles',
      icon: 'people',
      color: '#F59E0B'
    },
    {
      id: 'logistics',
      name: 'Logistics & Planning',
      description: 'Route planning and logistics coordination',
      icon: 'map',
      color: '#EF4444'
    },
    {
      id: 'maintenance',
      name: 'Fleet Maintenance',
      description: 'Vehicle maintenance and repair',
      icon: 'construct',
      color: '#6B7280'
    },
    {
      id: 'security',
      name: 'Security',
      description: 'Security and compliance operations',
      icon: 'shield',
      color: '#DC2626'
    },
    {
      id: 'it_support',
      name: 'IT Support',
      description: 'Technical support and system administration',
      icon: 'desktop',
      color: '#059669'
    }
  ];

  const handleInputChange = (field: keyof EmployeeForm, value: string) => {
    setEmployeeForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDepartmentSelect = (department: Department) => {
    setSelectedDepartment(department);
    setEmployeeForm(prev => ({
      ...prev,
      departmentId: department.id
    }));
  };

  const validateForm = () => {
    const required = ['firstName', 'lastName', 'email', 'phone', 'companyCode', 'departmentId'];
    const missing = required.filter(field => !employeeForm[field as keyof EmployeeForm]);
    
    if (missing.length > 0) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return false;
    }

    if (!employeeForm.email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Mock API call - replace with actual registration
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Registration Submitted',
        'Your employee registration has been submitted for approval. You will receive an email confirmation once your account is activated.',
        [
          { text: 'OK', onPress: () => router.replace('/login') }
        ]
      );
    } catch (error) {
      Alert.alert('Registration Failed', 'Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleScanQR = () => {
    Alert.alert(
      'Scan QR Code',
      'This feature would open the camera to scan a company QR code that auto-fills the company code and department information.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Camera', onPress: () => {
          // Mock QR scan result
          setEmployeeForm(prev => ({
            ...prev,
            companyCode: 'FAIRFLOW2024'
          }));
          Alert.alert('QR Code Scanned', 'Company code has been filled automatically.');
        }}
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Employee Registration</Text>
        <TouchableOpacity onPress={handleScanQR} style={styles.qrButton}>
          <Ionicons name="qr-code" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.inputLabel}>First Name *</Text>
              <TextInput
                style={styles.textInput}
                value={employeeForm.firstName}
                onChangeText={(value) => handleInputChange('firstName', value)}
                placeholder="John"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Last Name *</Text>
              <TextInput
                style={styles.textInput}
                value={employeeForm.lastName}
                onChangeText={(value) => handleInputChange('lastName', value)}
                placeholder="Smith"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address *</Text>
            <TextInput
              style={styles.textInput}
              value={employeeForm.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder="john.smith@company.com"
              placeholderTextColor={theme.colors.text.secondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Phone Number *</Text>
            <TextInput
              style={styles.textInput}
              value={employeeForm.phone}
              onChangeText={(value) => handleInputChange('phone', value)}
              placeholder="+1 (555) 123-4567"
              placeholderTextColor={theme.colors.text.secondary}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Company Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Company Code *</Text>
            <View style={styles.inputWithButton}>
              <TextInput
                style={[styles.textInput, styles.textInputWithButton]}
                value={employeeForm.companyCode}
                onChangeText={(value) => handleInputChange('companyCode', value)}
                placeholder="Enter company code"
                placeholderTextColor={theme.colors.text.secondary}
                autoCapitalize="characters"
              />
              <TouchableOpacity onPress={handleScanQR} style={styles.scanButton}>
                <Ionicons name="qr-code" size={20} color="#007AFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.helpText}>
              Get this code from your manager or scan the QR code they provided
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Employee ID</Text>
            <TextInput
              style={styles.textInput}
              value={employeeForm.employeeId}
              onChangeText={(value) => handleInputChange('employeeId', value)}
              placeholder="Optional employee ID"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>
        </View>

        {/* Department Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Department *</Text>
          <Text style={styles.sectionSubtitle}>Select your department or role</Text>
          
          <View style={styles.departmentsGrid}>
            {departments.map((department) => (
              <TouchableOpacity
                key={department.id}
                style={[
                  styles.departmentCard,
                  selectedDepartment?.id === department.id && styles.selectedDepartmentCard
                ]}
                onPress={() => handleDepartmentSelect(department)}
              >
                <View style={[styles.departmentIcon, { backgroundColor: department.color + '20' }]}>
                  <Ionicons name={department.icon as any} size={24} color={department.color} />
                </View>
                <Text style={[
                  styles.departmentName,
                  selectedDepartment?.id === department.id && styles.selectedDepartmentName
                ]}>
                  {department.name}
                </Text>
                <Text style={styles.departmentDescription}>{department.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Position Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Position Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Job Title/Position</Text>
            <TextInput
              style={styles.textInput}
              value={employeeForm.position}
              onChangeText={(value) => handleInputChange('position', value)}
              placeholder="e.g., Delivery Driver, Package Handler"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Start Date</Text>
            <TextInput
              style={styles.textInput}
              value={employeeForm.startDate}
              onChangeText={(value) => handleInputChange('startDate', value)}
              placeholder="MM/DD/YYYY"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          {selectedDepartment?.id === 'delivery' && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Driver's License Number</Text>
              <TextInput
                style={styles.textInput}
                value={employeeForm.licenseNumber}
                onChangeText={(value) => handleInputChange('licenseNumber', value)}
                placeholder="Required for delivery positions"
                placeholderTextColor={theme.colors.text.secondary}
              />
            </View>
          )}
        </View>

        {/* Emergency Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Contact</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Emergency Contact Name</Text>
            <TextInput
              style={styles.textInput}
              value={employeeForm.emergencyContact}
              onChangeText={(value) => handleInputChange('emergencyContact', value)}
              placeholder="Full name"
              placeholderTextColor={theme.colors.text.secondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Emergency Contact Phone</Text>
            <TextInput
              style={styles.textInput}
              value={employeeForm.emergencyPhone}
              onChangeText={(value) => handleInputChange('emergencyPhone', value)}
              placeholder="+1 (555) 123-4567"
              placeholderTextColor={theme.colors.text.secondary}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          onPress={handleSubmit} 
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          disabled={loading}
        >
          {loading ? (
            <Text style={styles.submitButtonText}>Submitting...</Text>
          ) : (
            <>
              <Ionicons name="person-add" size={24} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Submit Registration</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By registering, you agree to your company's terms of service and privacy policy.
          </Text>
        </View>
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
  qrButton: {
    padding: 8,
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
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  inputWithButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textInputWithButton: {
    flex: 1,
    marginRight: 8,
  },
  scanButton: {
    backgroundColor: '#007AFF20',
    padding: 12,
    borderRadius: 8,
  },
  helpText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  departmentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  departmentCard: {
    width: '48%',
    backgroundColor: theme.colors.background.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedDepartmentCard: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF10',
  },
  departmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  departmentName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  selectedDepartmentName: {
    color: '#007AFF',
  },
  departmentDescription: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    lineHeight: 16,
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
  submitButtonDisabled: {
    backgroundColor: '#007AFF80',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
