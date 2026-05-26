// ═══════════════════════════════════════════════════════
// SP GROUP — ADVANCED RESPONSIVE UTILITY SYSTEM
// Full cross-platform support: Web, Android, iOS
// ═══════════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize, Platform } from 'react-native';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface ResponsiveState {
  // Breakpoint detection
  breakpoint: Breakpoint;
  isXS: boolean;  // < 640px (Small phones)
  isSM: boolean;  // 640-767px (Large phones)
  isMD: boolean;  // 768-1023px (Tablets)
  isLG: boolean;  // 1024-1279px (Laptops)
  isXL: boolean;  // 1280-1535px (Desktops)
  is2XL: boolean; // ≥ 1536px (Large desktops)
  
  // Device type
  isMobile: boolean;  // < 768px
  isTablet: boolean;  // 768-1023px
  isDesktop: boolean; // ≥ 1024px
  
  // Dimensions
  width: number;
  height: number;
  
  // Grid system
  columns: number;
  gutter: number;
  margin: number;
  
  // Spacing scale
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    '2xl': number;
  };
  
  // Typography scale
  fontScale: number;
  
  // Platform
  isWeb: boolean;
  isAndroid: boolean;
  isIOS: boolean;
}

// Breakpoint thresholds
const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

export function useResponsive(): ResponsiveState {
  const [dimensions, setDimensions] = useState(() => ({
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  }));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }: { window: ScaledSize }) => {
      setDimensions({ width: window.width, height: window.height });
    });

    return () => subscription?.remove();
  }, []);

  const { width, height } = dimensions;

  // Determine breakpoint
  let breakpoint: Breakpoint = 'xs';
  if (width >= BREAKPOINTS['2xl']) breakpoint = '2xl';
  else if (width >= BREAKPOINTS.xl) breakpoint = 'xl';
  else if (width >= BREAKPOINTS.lg) breakpoint = 'lg';
  else if (width >= BREAKPOINTS.md) breakpoint = 'md';
  else if (width >= BREAKPOINTS.sm) breakpoint = 'sm';

  // Calculate responsive values
  const getColumns = (): number => {
    if (width >= BREAKPOINTS['2xl']) return 4;
    if (width >= BREAKPOINTS.lg) return 3;
    if (width >= BREAKPOINTS.sm) return 2;
    return 1;
  };

  const getGutter = (): number => {
    if (width >= BREAKPOINTS.lg) return 20;
    if (width >= BREAKPOINTS.sm) return 16;
    return 12;
  };

  const getMargin = (): number => {
    if (width >= BREAKPOINTS['2xl']) return 64;
    if (width >= BREAKPOINTS.xl) return 48;
    if (width >= BREAKPOINTS.lg) return 36;
    if (width >= BREAKPOINTS.md) return 24;
    if (width >= BREAKPOINTS.sm) return 16;
    return 12;
  };

  const getSpacing = () => {
    const scale = width >= BREAKPOINTS.lg ? 1 : width >= BREAKPOINTS.md ? 0.9 : 0.8;
    return {
      xs: Math.round(3 * scale),
      sm: Math.round(6 * scale),
      md: Math.round(12 * scale),
      lg: Math.round(18 * scale),
      xl: Math.round(24 * scale),
      '2xl': Math.round(36 * scale),
    };
  };

  const getFontScale = (): number => {
    if (width >= BREAKPOINTS['2xl']) return 1.15;
    if (width >= BREAKPOINTS.xl) return 1.1;
    if (width >= BREAKPOINTS.lg) return 1.0;
    if (width >= BREAKPOINTS.md) return 0.95;
    return 0.9;
  };

  return {
    breakpoint,
    isXS: breakpoint === 'xs',
    isSM: breakpoint === 'sm',
    isMD: breakpoint === 'md',
    isLG: breakpoint === 'lg',
    isXL: breakpoint === 'xl',
    is2XL: breakpoint === '2xl',
    isMobile: width < BREAKPOINTS.md,
    isTablet: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
    isDesktop: width >= BREAKPOINTS.lg,
    width,
    height,
    columns: getColumns(),
    gutter: getGutter(),
    margin: getMargin(),
    spacing: getSpacing(),
    fontScale: getFontScale(),
    isWeb: Platform.OS === 'web',
    isAndroid: Platform.OS === 'android',
    isIOS: Platform.OS === 'ios',
  };
}

// Helper to create responsive styles
export const createResponsiveStyle = (
  base: any,
  breakpoints: Partial<Record<Breakpoint, any>> = {}
) => {
  return [base, ...Object.values(breakpoints).filter(Boolean)];
};

// Responsive font size calculator
export const responsiveFontSize = (
  baseSize: number,
  state: ResponsiveState
): number => {
  return Math.round(baseSize * state.fontScale);
};

// Responsive spacing calculator
export const responsiveSpacing = (
  baseSpacing: number,
  state: ResponsiveState
): number => {
  const scale = state.width >= BREAKPOINTS.lg ? 1 : 
                state.width >= BREAKPOINTS.md ? 0.85 : 0.75;
  return Math.round(baseSpacing * scale);
};
