import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, EnhancedInput } from '../../components';
import { AppContext } from '../../context/AppContext';
import { validateField, ValidationRules } from '../../utils/validation';
import apiClient from '../../services/apiClient';
import websocketService from '../../services/websocketService';

const LoginScreen = ({ navigation }) => {
  const { dispatch } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    const emailErrors = validateField(email, ValidationRules.email);
    if (emailErrors.length > 0) {
      newErrors.email = emailErrors[0];
    }
    
    const passwordErrors = validateField(password, ValidationRules.password);
    if (passwordErrors.length > 0) {
      newErrors.password = passwordErrors[0];
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      const response = await apiClient.login(email, password);

      dispatch({
        type: 'SET_USER',
        payload: response.user,
      });

      dispatch({
        type: 'SET_AUTH_TOKEN',
        payload: response.token,
      });

      // Initialize WebSocket connection for real-time updates
      await websocketService.connect();
      if (response.user.id) {
        websocketService.subscribeToUser(response.user.id);
      }

      navigation.navigate('Home');
    } catch (error) {
      Alert.alert(
        'Login Failed',
        error.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleSignUp = () => {
    navigation.navigate('Register');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>🚀</Text>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>
        </View>

        <View style={styles.form}>
          <EnhancedInput
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            required
          />
          
          <EnhancedInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            required
          />
        </View>

        <View style={styles.actions}>
          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={isLoading}
            disabled={!email.trim() || !password.trim()}
            style={styles.loginButton}
          />
          
          <Button
            title="Forgot Password?"
            onPress={handleForgotPassword}
            variant="text"
            size="small"
            style={styles.forgotButton}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.signUpText}>Don't have an account?</Text>
          <Button
            title="Sign Up"
            onPress={handleSignUp}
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
    marginBottom: Spacing.md,
  },
  logo: {
    fontSize: 32,
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: Typography.fontSize.xl,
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
    marginBottom: Spacing.md,
  },
  actions: {
    marginBottom: Spacing.md,
  },
  loginButton: {
    marginBottom: Spacing.sm,
  },
  forgotButton: {
    alignSelf: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signUpText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginRight: Spacing.xs,
  },
});

export default LoginScreen;
