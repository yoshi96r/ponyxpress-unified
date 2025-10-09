import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { renderWithProviders, screen, fireEvent, mockDriver } from '../test-utils';
import { AuthProvider, useAuth } from '@/providers/AuthProvider';

// Test component to access auth context
const TestComponent = () => {
  const { user, login, logout } = useAuth();
  
  return (
    <View>
      {user ? (
        <View testID="authenticated">
          <Text testID="user-name">{user.name}</Text>
          <TouchableOpacity testID="logout-btn" onPress={logout}>
            <Text>Logout</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View testID="unauthenticated">
          <TouchableOpacity 
            testID="login-btn" 
            onPress={() => login(mockDriver)}
          >
            <Text>Login</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

describe.skip('AuthProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render unauthenticated state initially', () => {
    renderWithProviders(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('unauthenticated')).toBeTruthy();
    expect(screen.getByTestId('login-btn')).toBeTruthy();
  });

  it('should handle login successfully', async () => {
    renderWithProviders(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const loginBtn = screen.getByTestId('login-btn');
    fireEvent.press(loginBtn);

    // Wait for authentication to complete
    await screen.findByTestId('authenticated');
    
    expect(screen.getByTestId('user-name')).toHaveTextContent(mockDriver.name);
    expect(screen.getByTestId('logout-btn')).toBeTruthy();
  });

  it('should handle logout', async () => {
    renderWithProviders(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Login first
    const loginBtn = screen.getByTestId('login-btn');
    fireEvent.press(loginBtn);
    
    await screen.findByTestId('authenticated');

    // Now logout
    const logoutBtn = screen.getByTestId('logout-btn');
    fireEvent.press(logoutBtn);

    // Should return to unauthenticated state
    expect(screen.getByTestId('unauthenticated')).toBeTruthy();
  });

  it('should persist user data', () => {
    renderWithProviders(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Login
    const loginBtn = screen.getByTestId('login-btn');
    fireEvent.press(loginBtn);

    // Check if user data is displayed
    expect(screen.getByTestId('user-name')).toHaveTextContent(mockDriver.name);
  });
});