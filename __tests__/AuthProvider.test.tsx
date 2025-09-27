/* eslint-env jest */
import React from 'react';
import { Text, View } from 'react-native';
import { render } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '../providers/AuthProvider';

// Test component to access auth context
const TestComponent = () => {
  const { user, isAuthenticated } = useAuth();
  return (
    <View>
      {isAuthenticated ? (
        <Text testID="authenticated">Logged in</Text>
      ) : (
        <Text testID="not-authenticated">Not logged in</Text>
      )}
      {user && <Text testID="user-name">{user.name}</Text>}
    </View>
  );
};

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </QueryClientProvider>
  );
  
  Wrapper.displayName = 'TestWrapper';
  return Wrapper;
};



describe('AuthProvider', () => {
  it('should render children', () => {
    const Wrapper = createWrapper();
    const { getByTestId } = render(
      <Wrapper>
        <TestComponent />
      </Wrapper>
    );

    expect(getByTestId('not-authenticated')).toBeTruthy();
  });

  it('should provide auth context', () => {
    const Wrapper = createWrapper();
    const { getByTestId } = render(
      <Wrapper>
        <TestComponent />
      </Wrapper>
    );

    // Initially not authenticated
    expect(getByTestId('not-authenticated')).toBeTruthy();
  });
});