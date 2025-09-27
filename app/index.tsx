import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';
import { useStorage } from '@/providers/StorageProvider';

export default function IndexScreen() {
  const { setUser } = useAuth();
  const { getItem } = useStorage();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = await getItem('auth_token');
      const userData = await getItem('user_data');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        setUser(user);
        console.log('✅ User authenticated:', user.name);
        router.replace('/dashboard');
      } else {
        console.log('🔐 No auth found, redirecting to login');
        router.replace('/login');
      }
    } catch (error) {
      console.error('❌ Auth check failed:', error);
      setError('Failed to check authentication status');
      setTimeout(() => {
        router.replace('/login');
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <Text style={styles.subText}>Redirecting to login...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#003F87" />
      <Text style={styles.loadingText}>Loading USPS Driver App...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 10,
  },
  subText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});