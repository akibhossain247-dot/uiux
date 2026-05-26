import React, { createContext, useContext, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';

/**
 * ═══════════════════════════════════════════════════════
 * PORTAL THEME PROVIDER — premium bridge
 * ═══════════════════════════════════════════════════════
 * Unifies Zustand state with React Context for standard
 * theme consumption and real-time CSS injection.
 */

interface ThemeContextType {
  theme: ReturnType<typeof usePortalTheme>;
  isDark: boolean;
  accentColor: string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = usePortalTheme();
  const { isDark, colors } = theme;
  const accentColor = usePortalStore(s => s.accentColor);

  // ── CSS Variable Injection (Web Only) ──
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const root = document.documentElement;
    const tokens = {
      '--portal-bg': colors.bg,
      '--portal-bg-card': colors.bgCard,
      '--portal-accent': colors.gold,
      '--portal-accent-glow': colors.goldGlow,
      '--portal-text': colors.textPrimary,
      '--portal-border': colors.border,
      '--portal-radius': `${theme.radius}px`,
    };

    Object.entries(tokens).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });

    // Update body background for seamless transitions
    document.body.style.backgroundColor = colors.bg;
  }, [colors, theme.radius]);

  const value = useMemo(() => ({
    theme,
    isDark,
    accentColor,
  }), [theme, isDark, accentColor]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Fallback to direct hook if Provider is missing
    return usePortalTheme();
  }
  return context.theme;
};
