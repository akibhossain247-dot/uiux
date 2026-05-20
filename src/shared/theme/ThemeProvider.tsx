// ═══════════════════════════════════════════════════════
// SP GROUP — THEME PROVIDER
// Wraps entire app with theme context
// ═══════════════════════════════════════════════════════

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useColorScheme, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors as lightColors } from './tokens';
import { shadows as allShadows } from './shadows';

// Separate light and dark shadows
const lightShadows = {
  sm: allShadows.sm,
  md: allShadows.md,
  lg: allShadows.lg,
  xl: allShadows.xl,
  gold: allShadows.gold,
  inner: allShadows.inner,
};

const darkShadows = {
  sm: allShadows.darkSm,
  md: allShadows.darkMd,
  lg: allShadows.darkLg,
  xl: allShadows.darkXl,
  gold: allShadows.darkGold,
  inner: allShadows.darkSm,
};

// Dark theme colors
const darkColors = {
  ...lightColors,
  bg: lightColors.darkBg,
  bg2: lightColors.darkBg2,
  bgCard: lightColors.darkBgCard,
  bgCard2: lightColors.darkBgCard2,
  bgHover: lightColors.darkBgHover,
  bgGlass: lightColors.darkBgGlass,
  bgStripe: 'rgba(255,255,255,0.015)',
  textPrimary: lightColors.darkTextPrimary,
  textSecondary: lightColors.darkTextSecondary,
  textMuted: lightColors.darkTextMuted,
  textXMuted: lightColors.darkTextXMuted,
  border: lightColors.darkBorder,
  borderBright: lightColors.darkBorderBright,
  borderActive: lightColors.darkBorderActive,
};

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  isDark: boolean;
  themeMode: ThemeMode;
  colors: typeof lightColors;
  shadows: typeof lightShadows;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  const isDark = themeMode === 'system' ? systemColorScheme === 'dark' : themeMode === 'dark';

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@theme_mode');
        if (savedTheme) {
          setThemeModeState(savedTheme as ThemeMode);
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      }
    };
    loadTheme();
  }, []);

  const setThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      await AsyncStorage.setItem('@theme_mode', mode);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  const toggleTheme = useCallback(() => {
    setThemeMode(isDark ? 'light' : 'dark');
  }, [isDark]);

  const value: ThemeContextType = {
    isDark,
    themeMode,
    colors: isDark ? darkColors : lightColors,
    shadows: isDark ? darkShadows : lightShadows,
    toggleTheme,
    setThemeMode,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
