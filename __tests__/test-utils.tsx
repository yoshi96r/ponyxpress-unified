import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Test utilities for USPS Driver App
export const createTestQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
};

export const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = createTestQueryClient();
  
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        {children}
      </NavigationContainer>
    </QueryClientProvider>
  );
};

export const renderWithProviders = (ui: React.ReactElement) => {
  if (!ui) throw new Error('UI component is required');
  return render(ui, { wrapper: TestWrapper });
};

// Mock data generators
export const mockDriver = {
  id: '1',
  name: 'John Doe',
  employeeId: 'EMP001',
  route: 'ROUTE-001',
  vehicleId: 'TRUCK-001',
};

export const mockRoute = {
  id: '1',
  driverId: '1',
  date: '2025-01-15',
  stops: [
    {
      id: '1',
      address: '123 Main St, San Francisco, CA 94102',
      latitude: 37.7749,
      longitude: -122.4194,
      packages: [
        {
          id: '1',
          trackingNumber: '9400110897700000000001',
          status: 'out-for-delivery' as const,
          recipient: 'Jane Smith',
        },
      ],
    },
    {
      id: '2',
      address: '456 Oak Ave, San Francisco, CA 94103',
      latitude: 37.7849,
      longitude: -122.4094,
      packages: [
        {
          id: '2',
          trackingNumber: '9400110897700000000002',
          status: 'pending' as const,
          recipient: 'Bob Johnson',
        },
      ],
    },
  ],
};

export const mockLocation = {
  coords: {
    latitude: 37.7749,
    longitude: -122.4194,
    accuracy: 5,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
  },
  timestamp: Date.now(),
};

// Test helpers
export const mockFetch = (data: any, ok = true) => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok,
      json: () => Promise.resolve(data),
      text: () => Promise.resolve(JSON.stringify(data)),
    })
  ) as jest.Mock;
};

export const mockAsyncStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

// Custom matchers
expect.extend({
  toBeOnScreen(received: string) {
    if (!received || typeof received !== 'string') {
      throw new Error('testID must be a non-empty string');
    }
    const pass = screen.queryByTestId(received) !== null;
    return {
      message: () => `Expected element with testID "${received}" ${pass ? 'not ' : ''}to be on screen`,
      pass,
    };
  },
});

export { render, screen, fireEvent, waitFor };

// Placeholder test to prevent "Your test suite must contain at least one test" error
describe('Test Utils', () => {
  it('should export test utilities', () => {
    expect(createTestQueryClient).toBeDefined();
    expect(TestWrapper).toBeDefined();
    expect(renderWithProviders).toBeDefined();
    expect(mockDriver).toBeDefined();
    expect(mockRoute).toBeDefined();
    expect(mockLocation).toBeDefined();
  });
});