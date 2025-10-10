import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIGHT_THEME, DARK_THEME, Theme, ThemeMode } from '../constants/Theme';

interface ThemeContextType {
  theme: Theme;
  themeMode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

const THEME_STORAGE_KEY = '@ponyxpress_theme_mode';

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);

  // Load saved theme preference on app start
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Auto-follow system theme if no preference is saved
  useEffect(() => {
    if (isLoading) return;
    
    // Only auto-follow system theme if user hasn't manually set a preference
    checkAutoFollowSystem();
  }, [systemColorScheme, isLoading]);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme) {
        setThemeMode(savedTheme as ThemeMode);
      } else {
        // No saved preference, follow system
        setThemeMode(systemColorScheme === 'dark' ? 'dark' : 'light');
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
      // Fallback to system theme
      setThemeMode(systemColorScheme === 'dark' ? 'dark' : 'light');
    } finally {
      setIsLoading(false);
    }
  };

  const checkAutoFollowSystem = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (!savedTheme && systemColorScheme) {
        // No manual preference, follow system
        setThemeMode(systemColorScheme === 'dark' ? 'dark' : 'light');
      }
    } catch (error) {
      console.error('Error checking auto-follow system:', error);
    }
  };

  const saveThemePreference = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeMode(mode);
    saveThemePreference(mode);
  };

  const toggleTheme = () => {
    const newMode = themeMode === 'light' ? 'dark' : 'light';
    setTheme(newMode);
  };

  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
  const isDark = themeMode === 'dark';

  const value: ThemeContextType = {
    theme,
    themeMode,
    isDark,
    toggleTheme,
    setTheme,
  };

  // Don't render children until theme is loaded
  if (isLoading) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Hook for getting theme-aware styles
export function useThemedStyles<T>(
  styleCreator: (theme: Theme) => T
): T {
  const { theme } = useTheme();
  return styleCreator(theme);
}

// Utility function to create theme-aware styles
export function createThemedStyles<T>(
  styleCreator: (theme: Theme) => T
) {
  return styleCreator;
}

// Common themed style patterns
export const commonThemedStyles = (theme: Theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  card: {
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    padding: 16,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme.colors === DARK_THEME.colors ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  text: {
    primary: {
      color: theme.colors.text.primary,
      fontSize: 16,
    },
    secondary: {
      color: theme.colors.text.secondary,
      fontSize: 14,
    },
    tertiary: {
      color: theme.colors.text.tertiary,
      fontSize: 12,
    },
  },
  button: {
    primary: {
      backgroundColor: theme.colors.button.primary,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    secondary: {
      backgroundColor: theme.colors.button.secondary,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
    },
  },
  input: {
    backgroundColor: theme.colors.background.secondary,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  separator: {
    height: 1,
    backgroundColor: theme.colors.border.secondary,
  },
  header: {
    backgroundColor: theme.colors.background.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.secondary,
  },
  modal: {
    backgroundColor: theme.colors.background.modal,
    borderRadius: 12,
    padding: 20,
  },
  overlay: {
    backgroundColor: theme.colors === DARK_THEME.colors ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.5)',
  },
});

// Status bar style helper
export function getStatusBarStyle(isDark: boolean): 'light-content' | 'dark-content' {
  return isDark ? 'light-content' : 'dark-content';
}

// Navigation theme helper
export function getNavigationTheme(theme: Theme) {
  return {
    dark: theme === DARK_THEME,
    colors: {
      primary: theme.colors.primary[500],
      background: theme.colors.background.primary,
      card: theme.colors.background.card,
      text: theme.colors.text.primary,
      border: theme.colors.border.primary,
      notification: theme.colors.status.error,
    },
  };
}
