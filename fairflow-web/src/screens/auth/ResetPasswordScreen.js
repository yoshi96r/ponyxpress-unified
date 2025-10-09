import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card, EnhancedInput } from '../../components';
import { validateField, ValidationRules, getPasswordStrength } from '../../utils/validation';
import { authAPI } from '../../services/api';

const ResetPasswordScreen = ({ navigation, route }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(null);
  
  const { token } = route.params || {};

  useEffect(() => {
    if (!token) {
      Alert.alert(
        'Invalid Link',
        'This password reset link is invalid or has expired.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    }
  }, [token, navigation]);

  useEffect(() => {
    if (password) {
      setPasswordStrength(getPasswordStrength(password));
    } else {
      setPasswordStrength(null);
    }
  }, [password]);

  const validateForm = () => {
    const newErrors = {};
    
    const passwordErrors = validateField(password, ValidationRules.password);
    if (passwordErrors.length > 0) {
      newErrors.password = passwordErrors[0];
    }
    
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      await authAPI.resetPassword(token, password);
      
      Alert.alert(
        'Success',
        'Your password has been reset successfully!',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error) {
      Alert.alert(
        'Error',
        error.message || 'Failed to reset password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getStrengthColor = (strength) => {
    switch (strength) {
      case 'Weak': return Colors.error;
      case 'Fair': return Colors.warning;
      case 'Good': return Colors.info;
      case 'Strong': return Colors.success;
      default: return Colors.textSecondary;
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Enter your new password below
          </Text>
        </View>

        <View style={styles.form}>
          <EnhancedInput
            label="New Password"
            placeholder="Enter new password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            required
          />
          
          {passwordStrength && (
            <View style={styles.passwordStrength}>
              <Text style={styles.strengthLabel}>Password Strength:</Text>
              <Text style={[
                styles.strengthText,
                { color: getStrengthColor(passwordStrength.strength) }
              ]}>
                {passwordStrength.strength}
              </Text>
              
              {passwordStrength.feedback.length > 0 && (
                <View style={styles.feedback}>
                  {passwordStrength.feedback.map((item, index) => (
                    <Text key={index} style={styles.feedbackText}>
                      • {item}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          )}
          
          <EnhancedInput
            label="Confirm Password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            error={errors.confirmPassword}
            required
          />
        </View>

        <View style={styles.actions}>
          <Button
            title="Reset Password"
            onPress={handleResetPassword}
            loading={isLoading}
            disabled={!password.trim() || !confirmPassword.trim()}
            style={styles.resetButton}
          />
          
          <Button
            title="Back to Login"
            onPress={() => navigation.navigate('Login')}
            variant="outline"
            style={styles.backButton}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Password requirements:
          </Text>
          <Text style={styles.requirementText}>
            • At least 8 characters long
          </Text>
          <Text style={styles.requirementText}>
            • Contains uppercase and lowercase letters
          </Text>
          <Text style={styles.requirementText}>
            • Contains at least one number
          </Text>
          <Text style={styles.requirementText}>
            • Contains at least one special character
          </Text>
        </View>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  card: {
    padding: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    marginBottom: Spacing.xl,
  },
  passwordStrength: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  strengthLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  strengthText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: Spacing.sm,
  },
  feedback: {
    marginTop: Spacing.xs,
  },
  feedbackText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  actions: {
    marginBottom: Spacing.lg,
  },
  resetButton: {
    marginBottom: Spacing.md,
  },
  backButton: {
    marginBottom: Spacing.md,
  },
  footer: {
    alignItems: 'flex-start',
  },
  footerText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  requirementText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
});

export default ResetPasswordScreen;
