import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, EnhancedInput } from '../../components';
import { AppContext } from '../../context/AppContext';
import { validateField, ValidationRules } from '../../utils/validation';
import { authAPI } from '../../services/api';

const RegisterScreen = ({ navigation }) => {
  const { dispatch } = useContext(AppContext);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    const emailErrors = validateField(formData.email, ValidationRules.email);
    if (emailErrors.length > 0) {
      newErrors.email = emailErrors[0];
    }
    
    const phoneErrors = validateField(formData.phone, ValidationRules.phone);
    if (phoneErrors.length > 0) {
      newErrors.phone = phoneErrors[0];
    }
    
    const passwordErrors = validateField(formData.password, ValidationRules.password);
    if (passwordErrors.length > 0) {
      newErrors.password = passwordErrors[0];
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      const response = await authAPI.register(formData);
      
      dispatch({
        type: 'SET_USER',
        payload: response.data.user,
      });
      
      dispatch({
        type: 'SET_AUTH_TOKEN',
        payload: response.data.tokens.accessToken,
      });
      
      Alert.alert(
        'Welcome!',
        'Your account has been created successfully.',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error) {
      Alert.alert(
        'Registration Failed',
        error.message || 'Failed to create account. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = () => {
    navigation.navigate('Login');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>🚀</Text>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join FairFlow today</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.nameRow}>
            <EnhancedInput
              label="First Name"
              placeholder="First name"
              value={formData.firstName}
              onChangeText={(value) => updateField('firstName', value)}
              error={errors.firstName}
              style={styles.nameInput}
              required
            />
            <EnhancedInput
              label="Last Name"
              placeholder="Last name"
              value={formData.lastName}
              onChangeText={(value) => updateField('lastName', value)}
              error={errors.lastName}
              style={styles.nameInput}
              required
            />
          </View>
          
          <EnhancedInput
            label="Email"
            placeholder="Enter your email"
            value={formData.email}
            onChangeText={(value) => updateField('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            required
          />
          
          <EnhancedInput
            label="Phone"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChangeText={(value) => updateField('phone', value)}
            keyboardType="phone-pad"
            error={errors.phone}
            required
          />
          
          <View style={styles.passwordRow}>
            <EnhancedInput
              label="Password"
              placeholder="Password"
              value={formData.password}
              onChangeText={(value) => updateField('password', value)}
              secureTextEntry
              error={errors.password}
              style={styles.passwordInput}
              required
            />
            <EnhancedInput
              label="Confirm"
              placeholder="Confirm"
              value={formData.confirmPassword}
              onChangeText={(value) => updateField('confirmPassword', value)}
              secureTextEntry
              error={errors.confirmPassword}
              style={styles.passwordInput}
              required
            />
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={isLoading}
            disabled={!formData.firstName.trim() || !formData.lastName.trim() || 
                     !formData.email.trim() || !formData.password.trim()}
            style={styles.registerButton}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.signInText}>Already have an account?</Text>
          <Button
            title="Sign In"
            onPress={handleSignIn}
            variant="text"
            size="small"
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    maxHeight: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  logo: {
    fontSize: 28,
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    marginBottom: Spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  nameInput: {
    flex: 1,
  },
  passwordRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  passwordInput: {
    flex: 1,
  },
  actions: {
    marginBottom: Spacing.sm,
  },
  registerButton: {
    marginBottom: Spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginRight: Spacing.xs,
  },
});

export default RegisterScreen;
