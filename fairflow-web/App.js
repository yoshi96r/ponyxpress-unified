import React, { useState, useEffect } from 'react';
import { AppProvider } from './src/context/AppContext';
import { RealTimeProvider } from './src/context/RealTimeContext';
import AppNavigator from './src/navigation/AppNavigator';
import AppLoadingScreen from './src/components/AppLoadingScreen';
import apiClient from './src/services/apiClient';
import websocketService from './src/services/websocketService';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    // Initialize app with real backend services
    const initializeApp = async () => {
      try {
        // Initialize API client with stored tokens
        await apiClient.initialize();

        // Initialize WebSocket connection if user is authenticated
        if (apiClient.token) {
          await websocketService.connect();
        }

        // Simulate loading time for enterprise features
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsAppReady(true);
      } catch (error) {
        console.error('App initialization error:', error);
        setIsAppReady(true); // Continue even if there's an error
      }
    };

    initializeApp();
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <AppLoadingScreen
        onLoadingComplete={handleLoadingComplete}
        isVisible={isLoading}
      />
    );
  }

  return (
    <AppProvider>
      <RealTimeProvider>
        <AppNavigator />
      </RealTimeProvider>
    </AppProvider>
  );
}
