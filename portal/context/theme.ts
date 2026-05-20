import { usePortalStore } from '@portal/context/PortalState';
import { Platform } from 'react-native';

/**
 * ═══════════════════════════════════════════════════════
 * PORTAL THEME ENGINE - Refined UI/UX v9.0
 * ═══════════════════════════════════════════════════════
 * Powered by Zustand state and CSS-variable equivalent tokens
 */

export const usePortalTheme = () => {
  const state = usePortalStore();
  const isDark = state.theme === 'dark';

  const colors = {
    // Core Backgrounds
    bg: isDark ? '#070C16' : '#F5F3EE',
    bg2: isDark ? '#0A1120' : '#EDEAE3',
    bgCard: isDark ? '#0E1628' : '#FFFFFF',
    bgCard2: isDark ? '#121E34' : '#FAF8F5',
    bgHover: isDark ? '#162036' : '#F2EFE8',
    bgGlass: isDark ? `rgba(14,22,40,${state.glassIntensity || 0.82})` : `rgba(255,255,255,${state.glassIntensity || 0.95})`,
    bgAlt: isDark ? '#0B1322' : '#F0EDE6',
    bgStripe: isDark ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.015)',
    
    // Text
    textPrimary: isDark ? '#F0EDE6' : '#1A1815',
    textSecondary: isDark ? '#9BA8BF' : '#4A4540',
    textMuted: isDark ? '#4E6080' : '#8B8578',
    textXMuted: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
    
    // Brand & Accents
    gold: state.accentColor || '#C9A227',
    goldLt: '#E8BE4A',
    goldDk: '#A07A10',
    goldGlow: isDark ? 'rgba(201,162,39,0.22)' : 'rgba(201,162,39,0.15)',
    goldUltra: isDark ? 'rgba(201,162,39,0.07)' : 'rgba(201,162,39,0.05)',
    goldSubtle: isDark ? 'rgba(201,162,39,0.04)' : 'rgba(201,162,39,0.03)',
    
    // Semantic Colors
    emerald: '#059669',
    emeraldGlow: 'rgba(5,150,105,0.2)',
    sapphire: '#2563EB',
    sapphireGlow: 'rgba(37,99,235,0.2)',
    ruby: '#DC2626',
    rubyGlow: 'rgba(220,38,38,0.2)',
    violet: '#7C3AED',
    violetGlow: 'rgba(124,58,237,0.2)',
    teal: '#0891B2',
    amber: '#D97706',
    
    // Borders
    border: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    borderBright: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)',
    borderActive: isDark ? 'rgba(201,162,39,0.4)' : 'rgba(201,162,39,0.3)',
    borderGlow: isDark ? 'rgba(201,162,39,0.2)' : 'rgba(201,162,39,0.15)',
  };

  const spacing = {
    tight: state.layoutDensity === 'compact' ? 8 : 12,
    base: state.layoutDensity === 'compact' ? 12 : 16,
    loose: state.layoutDensity === 'compact' ? 16 : 24,
    xl: state.layoutDensity === 'compact' ? 24 : 32,
  };

  const typography = {
    fontMain: Platform.OS === 'web' ? "'Outfit', sans-serif" : 'System',
    fontSerif: Platform.OS === 'web' ? "'DM Serif Display', serif" : 'System',
    fontMono: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'System',
    fontTitle: Platform.OS === 'web' ? "'Outfit', sans-serif" : 'System',
  };

  const shadows = {
    sm: Platform.OS === 'web' 
      ? { boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(80,70,60,0.08)' }
      : { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 2 },
    
    md: Platform.OS === 'web'
      ? { boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.4)' : '0 4px 16px rgba(80,70,60,0.12)' }
      : { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
      
    lg: Platform.OS === 'web'
      ? { boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.5)' : '0 8px 32px rgba(80,70,60,0.15)' }
      : { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 },
      
    xl: Platform.OS === 'web'
      ? { boxShadow: isDark ? '0 12px 48px rgba(0,0,0,0.6)' : '0 12px 48px rgba(80,70,60,0.18)' }
      : { shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.5, shadowRadius: 24, elevation: 12 },
      
    gold: Platform.OS === 'web'
      ? { boxShadow: `0 0 20px ${colors.goldGlow}` }
      : { shadowColor: colors.gold, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  };

  return {
    colors,
    typography,
    shadows,
    spacing,
    toggleTheme: state.toggleTheme,
    radius: state.radius,
    radiusSm: state.radius > 4 ? state.radius - 4 : 4,
    radiusXs: state.radius > 8 ? state.radius - 8 : 2,
    fontSize: state.fontSize,
    glassIntensity: state.glassIntensity,
    glowEnabled: state.glowEnabled,
    animationsEnabled: state.animationsEnabled,
    sidebarTheme: state.sidebarTheme,
    topHeaderTheme: state.topHeaderTheme,
    layoutDensity: state.layoutDensity,
    isDark,
  };
};
