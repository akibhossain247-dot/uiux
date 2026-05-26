import { usePortalStore } from '@portal/context/PortalState';
import { Platform } from 'react-native';
import { usePortalResponsive } from '@portal/hooks/usePortalResponsive';

/**
 * ═══════════════════════════════════════════════════════
 * PORTAL THEME ENGINE - SUPER ADVANCED v11.0
 * ═══════════════════════════════════════════════════════
 * Logic-driven premium UI tokens
 */

export const hexToRgba = (hex: string, alpha: number) => {
  try {
    const cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
      const r = parseInt(cleanHex[0] + cleanHex[0], 16);
      const g = parseInt(cleanHex[1] + cleanHex[1], 16);
      const b = parseInt(cleanHex[2] + cleanHex[2], 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  } catch (e) {
    return `rgba(201,162,39,${alpha})`;
  }
};

export const adjustColorBrightness = (hex: string, percent: number) => {
  try {
    const cleanHex = hex.replace('#', '');
    let r = 0, g = 0, b = 0;
    if (cleanHex.length === 3) {
      r = parseInt(cleanHex[0] + cleanHex[0], 16);
      g = parseInt(cleanHex[1] + cleanHex[1], 16);
      b = parseInt(cleanHex[2] + cleanHex[2], 16);
    } else {
      r = parseInt(cleanHex.substring(0, 2), 16);
      g = parseInt(cleanHex.substring(2, 4), 16);
      b = parseInt(cleanHex.substring(4, 6), 16);
    }
    r = Math.min(255, Math.max(0, Math.round(r + (percent > 0 ? (255 - r) * percent : r * percent))));
    g = Math.min(255, Math.max(0, Math.round(g + (percent > 0 ? (255 - g) * percent : g * percent))));
    b = Math.min(255, Math.max(0, Math.round(b + (percent > 0 ? (255 - b) * percent : b * percent))));
    const rStr = r.toString(16).padStart(2, '0');
    const gStr = g.toString(16).padStart(2, '0');
    const bStr = b.toString(16).padStart(2, '0');
    return `#${rStr}${gStr}${bStr}`;
  } catch (e) {
    return hex;
  }
};

export const usePortalTheme = () => {
  const state = usePortalStore();
  const { gap, padding, cardRadius, isPhone, isTablet } = usePortalResponsive();
  
  const isDark = state.theme === 'dark';
  const accentColor = state.accentColor || '#C9A227';

  const colors = {
    bg: isDark ? '#070C16' : '#F5F3EE',
    bg2: isDark ? '#0A1120' : '#EDEAE3',
    bgCard: isDark ? '#0E1628' : '#FFFFFF',
    bgCard2: isDark ? '#121E34' : '#FAF8F5',
    bgHover: isDark ? '#162036' : '#F2EFE8',
    bgGlass: isDark ? `rgba(14,22,40,${state.glassIntensity || 0.82})` : `rgba(255,255,255,${state.glassIntensity || 0.95})`,
    bgAlt: isDark ? '#0B1322' : '#F0EDE6',
    
    textPrimary: isDark ? '#F0EDE6' : '#1A1815',
    textSecondary: isDark ? '#9BA8BF' : '#4A4540',
    textMuted: isDark ? '#4E6080' : '#8B8578',
    textXMuted: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
    
    gold: accentColor,
    goldLt: adjustColorBrightness(accentColor, 0.2),
    goldDk: adjustColorBrightness(accentColor, -0.2),
    goldGlow: hexToRgba(accentColor, isDark ? 0.22 : 0.15),
    goldUltra: hexToRgba(accentColor, isDark ? 0.07 : 0.05),
    
    emerald: '#059669',
    sapphire: '#2563EB',
    ruby: '#DC2626',
    teal: '#0891B2',
    
    border: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    borderBright: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)',
    borderActive: hexToRgba(accentColor, isDark ? 0.4 : 0.3),
  };

  const spacing = {
    tight: state.layoutDensity === 'ultra-compact' ? gap * 0.3 : 
           state.layoutDensity === 'compact' ? gap * 0.5 : gap * 0.7,
    base: state.layoutDensity === 'ultra-compact' ? gap * 0.6 : 
          state.layoutDensity === 'compact' ? gap : gap * 1.2,
    loose: state.layoutDensity === 'ultra-compact' ? padding * 0.8 : 
           state.layoutDensity === 'compact' ? padding : padding * 1.3,
    ultraLoose: state.layoutDensity === 'ultra-relaxed' ? padding * 1.6 : padding * 1.3,
  };

  const typography = {
    fontMain: Platform.OS === 'web' ? "'Outfit', sans-serif" : 'System',
    fontSerif: Platform.OS === 'web' ? "'DM Serif Display', serif" : 'System',
    fontMono: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'System',
    fontWeight: state.fontWeightScale === 'bold' ? '700' : state.fontWeightScale === 'light' ? '300' : '400',
    lineHeight: state.lineHeightScale === 'tight' ? 1.2 : state.lineHeightScale === 'loose' ? 1.6 : 1.4,
    letterSpacing: state.letterSpacingScale === 'tight' ? '-0.02em' : state.letterSpacingScale === 'wide' ? '0.04em' : '0.01em',
  };

  const shadowOp = state.cardShadowIntensity === 'none' ? 0 
    : state.cardShadowIntensity === 'soft' ? 0.12 
    : state.cardShadowIntensity === 'deep' ? 0.4 : 0.25;

  const shadows = {
    sm: Platform.OS === 'web' 
      ? { boxShadow: `0 2px 8px rgba(0,0,0,${shadowOp})` }
      : { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: shadowOp, shadowRadius: 4, elevation: 2 },
    lg: Platform.OS === 'web'
      ? { boxShadow: `0 8px 32px rgba(0,0,0,${shadowOp + 0.1})` }
      : { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: shadowOp + 0.1, shadowRadius: 16, elevation: 8 },
    xl: Platform.OS === 'web'
      ? { boxShadow: `0 12px 48px rgba(0,0,0,${shadowOp + 0.2})` }
      : { shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: shadowOp + 0.2, shadowRadius: 24, elevation: 12 },
  };

  return {
    colors,
    typography,
    shadows,
    spacing,
    radius: state.radius,
    radiusSm: cardRadius,
    radiusXs: 4,
    fontSize: state.fontSize,
    borderThickness: state.borderThickness || 1,
    headerStyle: state.headerStyle || 'gradient',
    sidebarBgStyle: state.sidebarBgStyle || 'mesh',
    isDark,
    isPhone,
    isTablet,
  };
};
