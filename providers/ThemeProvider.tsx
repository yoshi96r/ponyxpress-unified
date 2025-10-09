/**
 * Theme Provider for Pony-Xpress
 * Manages theme state and provides theme context to all components
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Appearance, ColorSchemeName } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LIGHT_THEME, DARK_THEME, Theme, ThemeMode } from "../constants/Theme";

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
  initialTheme?: ThemeMode;
}

const THEME_STORAGE_KEY = "pony_xpress_theme_mode";

export function ThemeProvider({ children, initialTheme }: ThemeProviderProps) {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    // Default to system preference or light theme
    const systemColorScheme = Appearance.getColorScheme();
    return initialTheme || (systemColorScheme === "dark" ? "dark" : "light");
  });

  const [isLoading, setIsLoading] = useState(true);

  // Load saved theme preference on mount
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Listen to system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      // Only auto-switch if user hasn't manually set a preference
      if (!isLoading) {
        loadThemePreference().then((savedTheme) => {
          if (!savedTheme && colorScheme) {
            setThemeMode(colorScheme === "dark" ? "dark" : "light");
          }
        });
      }
    });

    return () => subscription.remove();
  }, [isLoading]);

  const loadThemePreference = async (): Promise<ThemeMode | null> => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme && (savedTheme === "light" || savedTheme === "dark")) {
        setThemeMode(savedTheme);
        return savedTheme;
      }
      return null;
    } catch (error) {
      console.error("Error loading theme preference:", error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const saveThemePreference = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.error("Error saving theme preference:", error);
    }
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeMode(mode);
    saveThemePreference(mode);
  };

  const toggleTheme = () => {
    const newMode = themeMode === "light" ? "dark" : "light";
    setTheme(newMode);
  };

  const theme = themeMode === "dark" ? DARK_THEME : LIGHT_THEME;
  const isDark = themeMode === "dark";

  const contextValue: ThemeContextType = {
    theme,
    themeMode,
    isDark,
    toggleTheme,
    setTheme,
  };

  // Don't render children until theme is loaded
  if (isLoading) {
    return null; // Or a loading spinner
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook to use theme context
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

// Hook to get theme-aware styles
export function useThemedStyles<T>(styleFactory: (theme: Theme) => T): T {
  const { theme } = useTheme();
  return styleFactory(theme);
}

// Higher-order component for theme-aware components
export function withTheme<P extends object>(
  Component: React.ComponentType<P & { theme: Theme }>,
) {
  return function ThemedComponent(props: P) {
    const { theme } = useTheme();
    return <Component {...props} theme={theme} />;
  };
}

// Utility function to create theme-aware styles
export function createThemedStyles<T>(styleFactory: (theme: Theme) => T) {
  return styleFactory;
}

// Theme-aware color helper
export function useThemeColor(lightColor: string, darkColor: string): string {
  const { isDark } = useTheme();
  return isDark ? darkColor : lightColor;
}

// Status bar style helper
export function useStatusBarStyle(): "light-content" | "dark-content" {
  const { isDark } = useTheme();
  return isDark ? "light-content" : "dark-content";
}

export default ThemeProvider;
