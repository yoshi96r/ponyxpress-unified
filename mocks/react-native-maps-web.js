// Web-compatible mock for react-native-maps
import React from 'react';
import { View, Text } from 'react-native';

// Mock MapView component for web
const MapView = ({ children, style, ...props }) => {
  return (
    <View style={[{ backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' }, style]}>
      <Text style={{ color: '#666', fontSize: 16 }}>
        Map View (Web Preview)
      </Text>
      <Text style={{ color: '#999', fontSize: 12, marginTop: 5 }}>
        Install the mobile app to see the interactive map
      </Text>
      {children}
    </View>
  );
};

// Mock Marker component
const Marker = ({ children, ...props }) => {
  return (
    <View style={{ position: 'absolute', top: '50%', left: '50%' }}>
      <Text style={{ fontSize: 20 }}>📍</Text>
      {children}
    </View>
  );
};

// Mock Callout component
const Callout = ({ children, ...props }) => {
  return (
    <View style={{ backgroundColor: 'white', padding: 8, borderRadius: 4, elevation: 2 }}>
      {children}
    </View>
  );
};

// Mock Polyline component
const Polyline = (props) => {
  return null; // Not visible on web
};

// Mock Circle component
const Circle = (props) => {
  return null; // Not visible on web
};

// Mock constants
const PROVIDER_GOOGLE = 'google';
const PROVIDER_DEFAULT = 'default';

// Export all components and constants
export default MapView;
export {
  MapView,
  Marker,
  Callout,
  Polyline,
  Circle,
  PROVIDER_GOOGLE,
  PROVIDER_DEFAULT,
};

// Also export as named exports for different import styles
module.exports = {
  default: MapView,
  MapView,
  Marker,
  Callout,
  Polyline,
  Circle,
  PROVIDER_GOOGLE,
  PROVIDER_DEFAULT,
};
