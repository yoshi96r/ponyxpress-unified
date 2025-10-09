/**
 * Theme System for Pony-Xpress
 * Provides consistent colors, typography, and spacing across all platforms
 */

import { Platform, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Breakpoints for responsive design
export const BREAKPOINTS = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
  largeDesktop: 1440,
};

// Check device type
export const DEVICE_TYPE = {
  isMobile: screenWidth < BREAKPOINTS.tablet,
  isTablet: screenWidth >= BREAKPOINTS.tablet && screenWidth < BREAKPOINTS.desktop,
  isDesktop: screenWidth >= BREAKPOINTS.desktop,
  isWeb: Platform.OS === 'web',
  isIOS: Platform.OS === 'ios',
  isAndroid: Platform.OS === 'android',
};

// Color palette
const COLORS = {
  // Primary brand colors
  primary: {
    50: '#E3F2FD',
    100: '#BBDEFB',
    200: '#90CAF9',
    300: '#64B5F6',
    400: '#42A5F5',
    500: '#003F87', // Main brand color
    600: '#1E88E5',
    700: '#1976D2',
    800: '#1565C0',
    900: '#0D47A1',
  },
  
  // Secondary colors
  secondary: {
    50: '#FFF3E0',
    100: '#FFE0B2',
    200: '#FFCC80',
    300: '#FFB74D',
    400: '#FFA726',
    500: '#FF9800',
    600: '#FB8C00',
    700: '#F57C00',
    800: '#EF6C00',
    900: '#E65100',
  },
  
  // Status colors
  success: {
    50: '#E8F5E8',
    100: '#C8E6C9',
    200: '#A5D6A7',
    300: '#81C784',
    400: '#66BB6A',
    500: '#4CAF50',
    600: '#43A047',
    700: '#388E3C',
    800: '#2E7D32',
    900: '#1B5E20',
  },
  
  warning: {
    50: '#FFF8E1',
    100: '#FFECB3',
    200: '#FFE082',
    300: '#FFD54F',
    400: '#FFCA28',
    500: '#FFC107',
    600: '#FFB300',
    700: '#FFA000',
    800: '#FF8F00',
    900: '#FF6F00',
  },
  
  error: {
    50: '#FFEBEE',
    100: '#FFCDD2',
    200: '#EF9A9A',
    300: '#E57373',
    400: '#EF5350',
    500: '#F44336',
    600: '#E53935',
    700: '#D32F2F',
    800: '#C62828',
    900: '#B71C1C',
  },
  
  // Neutral colors
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
  
  // Special colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

// Light theme
export const LIGHT_THEME = {
  colors: {
    ...COLORS,
    
    // Background colors
    background: {
      primary: COLORS.white,
      secondary: COLORS.gray[50],
      tertiary: COLORS.gray[100],
      card: COLORS.white,
      modal: COLORS.white,
    },
    
    // Text colors
    text: {
      primary: COLORS.gray[900],
      secondary: COLORS.gray[700],
      tertiary: COLORS.gray[500],
      inverse: COLORS.white,
      link: COLORS.primary[500],
      disabled: COLORS.gray[400],
    },
    
    // Border colors
    border: {
      primary: COLORS.gray[300],
      secondary: COLORS.gray[200],
      focus: COLORS.primary[500],
      error: COLORS.error[500],
    },
    
    // Component colors
    button: {
      primary: COLORS.primary[500],
      secondary: COLORS.gray[100],
      success: COLORS.success[500],
      warning: COLORS.warning[500],
      error: COLORS.error[500],
    },
    
    // Status colors
    status: {
      success: COLORS.success[500],
      warning: COLORS.warning[500],
      error: COLORS.error[500],
      info: COLORS.primary[500],
    },
  },
};

// Dark theme
export const DARK_THEME = {
  colors: {
    ...COLORS,
    
    // Background colors
    background: {
      primary: COLORS.gray[900],
      secondary: COLORS.gray[800],
      tertiary: COLORS.gray[700],
      card: COLORS.gray[800],
      modal: COLORS.gray[800],
    },
    
    // Text colors
    text: {
      primary: COLORS.white,
      secondary: COLORS.gray[300],
      tertiary: COLORS.gray[400],
      inverse: COLORS.gray[900],
      link: COLORS.primary[300],
      disabled: COLORS.gray[600],
    },
    
    // Border colors
    border: {
      primary: COLORS.gray[600],
      secondary: COLORS.gray[700],
      focus: COLORS.primary[400],
      error: COLORS.error[400],
    },
    
    // Component colors
    button: {
      primary: COLORS.primary[600],
      secondary: COLORS.gray[700],
      success: COLORS.success[600],
      warning: COLORS.warning[600],
      error: COLORS.error[600],
    },
    
    // Status colors
    status: {
      success: COLORS.success[400],
      warning: COLORS.warning[400],
      error: COLORS.error[400],
      info: COLORS.primary[400],
    },
  },
};

// Typography
export const TYPOGRAPHY = {
  // Font families
  fontFamily: {
    regular: Platform.select({
      ios: 'System',
      android: 'Roboto',
      web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }),
    medium: Platform.select({
      ios: 'System',
      android: 'Roboto-Medium',
      web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }),
    bold: Platform.select({
      ios: 'System',
      android: 'Roboto-Bold',
      web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }),
    mono: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      web: 'Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    }),
  },
  
  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
  },
  
  // Line heights
  lineHeight: {
    xs: 16,
    sm: 20,
    base: 24,
    lg: 28,
    xl: 32,
    '2xl': 36,
    '3xl': 40,
    '4xl': 44,
    '5xl': 56,
    '6xl': 72,
  },
  
  // Font weights
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

// Spacing system (based on 4px grid)
export const SPACING = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
  32: 128,
  40: 160,
  48: 192,
  56: 224,
  64: 256,
};

// Border radius
export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  base: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
};

// Shadows
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 16,
  },
};

// Animation durations
export const ANIMATION = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  easing: {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
};

// Z-index layers
export const Z_INDEX = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modal: 1040,
  popover: 1050,
  tooltip: 1060,
  toast: 1070,
};

// Component sizes
export const COMPONENT_SIZES = {
  button: {
    sm: { height: 32, paddingHorizontal: 12, fontSize: TYPOGRAPHY.fontSize.sm },
    md: { height: 40, paddingHorizontal: 16, fontSize: TYPOGRAPHY.fontSize.base },
    lg: { height: 48, paddingHorizontal: 20, fontSize: TYPOGRAPHY.fontSize.lg },
  },
  input: {
    sm: { height: 32, paddingHorizontal: 12, fontSize: TYPOGRAPHY.fontSize.sm },
    md: { height: 40, paddingHorizontal: 16, fontSize: TYPOGRAPHY.fontSize.base },
    lg: { height: 48, paddingHorizontal: 20, fontSize: TYPOGRAPHY.fontSize.lg },
  },
  icon: {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    '2xl': 40,
  },
};

// Layout constants
export const LAYOUT = {
  headerHeight: DEVICE_TYPE.isWeb ? 64 : 56,
  tabBarHeight: DEVICE_TYPE.isIOS ? 83 : 56,
  sidebarWidth: DEVICE_TYPE.isTablet ? 240 : 280,
  maxContentWidth: 1200,
  containerPadding: DEVICE_TYPE.isMobile ? SPACING[4] : SPACING[6],
};

// Export default theme (light)
export const DEFAULT_THEME = LIGHT_THEME;

// Theme type for TypeScript
export type Theme = typeof LIGHT_THEME;
export type ThemeColors = Theme['colors'];
export type ThemeMode = 'light' | 'dark';
