/**
 * ═══════════════════════════════════════════════════════
 * PORTAL RESPONSIVE ENGINE — Master Hook
 * ═══════════════════════════════════════════════════════
 * Unified source of truth for breakpoints, scaling, and
 * device detection across Web, Android, and iOS.
 */

import { useCallback, useMemo } from 'react';
import { useWindowDimensions, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── BREAKPOINTS ────────────────────────────────────────────────────────────
export const BP = {
  xs: 360,   // Small phones
  sm: 480,   // Large phones
  md: 768,   // Tablets
  lg: 1024,  // Small laptops
  xl: 1280,  // Desktop
  xxl: 1440, // Wide screen
  xxxl: 1920, // Ultra-wide displays
};

export type ResponsiveFn = <T>(
  xs: T, sm?: T, md?: T, lg?: T, xl?: T, xxl?: T, xxxl?: T
) => T;

export interface PortalResponsive {
  // Breakpoints
  isXs: boolean;
  isSm: boolean;
  isMd: boolean;
  isLg: boolean;
  isXl: boolean;
  isXxl: boolean;
  isXxxl: boolean;

  // Legacy Breakpoints (for backward compatibility)
  isMedium: boolean;
  isLarge: boolean;
  isXLarge: boolean;

  // Device categories
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isMobile: boolean; // Phone or Tablet
  isWide: boolean;
  isUltraWide: boolean;

  // Dimensions
  width: number;
  height: number;

  // Safe Area Insets
  insets: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };

  // Spacing & Layout
  gap: number;
  padding: number;
  cardRadius: number;
  sidebarWidth: number;
  collapsedSidebarWidth: number;

  // Legacy layout variables (for backward compatibility)
  px: number;
  showSplit: boolean;

  // Helper functions (backward-compatible: both function and object)
  r: ResponsiveFn;
  fontScale: ((base: number) => number) & {
    xs: number;
    sm: number;
    base: number;
    md: number;
    lg: number;
    xl: number;
  };
}

export function usePortalResponsive(): PortalResponsive {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Primary Breakpoint Detection
  const isXs = width < BP.sm;
  const isSm = width >= BP.sm && width < BP.md;
  const isMd = width >= BP.md && width < BP.lg;
  const isLg = width >= BP.lg && width < BP.xl;
  const isXl = width >= BP.xl && width < BP.xxl;
  const isXxl = width >= BP.xxl && width < BP.xxxl;
  const isXxxl = width >= BP.xxxl;

  // Original Breakpoints (for backward compatibility)
  const isMedium = width >= BP.md && width < BP.lg;
  const isLarge = width >= BP.lg && width < BP.xl;
  const isXLarge = width >= BP.xl;

  const isPhone = width < BP.md;
  const isTablet = width >= BP.md && width < BP.lg;
  const isDesktop = width >= BP.lg;
  const isMobile = width < BP.lg;
  const isWide = width >= BP.xl;
  const isUltraWide = width >= BP.xxl;

  // Master Responsive Helper (r function)
  const r = useCallback<ResponsiveFn>((xs, sm, md, lg, xl, xxl, xxxl) => {
    if (width >= BP.xxxl && xxxl !== undefined) return xxxl;
    if (width >= BP.xxl && xxl !== undefined) return xxl;
    if (width >= BP.xl && xl !== undefined) return xl;
    if (width >= BP.lg && lg !== undefined) return lg;
    if (width >= BP.md && md !== undefined) return md;
    if (width >= BP.sm && sm !== undefined) return sm;
    return xs;
  }, [width]);

  // Layout Tokens - Refined for sleeker, premium visual balance (do not too much padding/radius)
  const gap = useMemo(() => r(4, 6, 8, 10, 10, 10, 10), [r]);
  const padding = useMemo(() => r(6, 8, 10, 12, 12, 12, 12), [r]);
  const cardRadius = useMemo(() => r(3, 4, 4, 6, 6, 6, 6), [r]);
  const sidebarWidth = useMemo(() => r(240, 240, 240, 256, 264, 272, 280), [r]);
  const collapsedSidebarWidth = 56;

  const px = padding;
  const showSplit = !isPhone;

  // Font Scaling (supports both function invocation and property access for 100% backward-compatibility)
  const fontScale = useCallback((base: number) => {
    if (isXxxl) return base * 1.1;
    if (isXxl) return base * 1.05;
    if (isDesktop) return base * 1.0;
    if (isTablet) return base * 0.95;
    if (isPhone) return base * 0.9;
    return base;
  }, [isXxxl, isXxl, isDesktop, isTablet, isPhone]) as any;

  fontScale.xs = isXxxl ? 11 * 1.1 : isXxl ? 11 * 1.05 : isDesktop ? 11 : isTablet ? 11 * 0.95 : isPhone ? 11 * 0.9 : 11;
  fontScale.sm = isXxxl ? 13 * 1.1 : isXxl ? 13 * 1.05 : isDesktop ? 13 : isTablet ? 13 * 0.95 : isPhone ? 13 * 0.9 : 13;
  fontScale.base = isXxxl ? 15 * 1.1 : isXxl ? 15 * 1.05 : isDesktop ? 15 : isTablet ? 15 * 0.95 : isPhone ? 15 * 0.9 : 15;
  fontScale.md = isXxxl ? 17 * 1.1 : isXxl ? 17 * 1.05 : isDesktop ? 17 : isTablet ? 17 * 0.95 : isPhone ? 17 * 0.9 : 17;
  fontScale.lg = isXxxl ? 21 * 1.1 : isXxl ? 21 * 1.05 : isDesktop ? 21 : isTablet ? 21 * 0.95 : isPhone ? 21 * 0.9 : 21;
  fontScale.xl = isXxxl ? 25 * 1.1 : isXxl ? 25 * 1.05 : isDesktop ? 25 : isTablet ? 25 * 0.95 : isPhone ? 25 * 0.9 : 25;

  return {
    isXs, isSm, isMd, isLg, isXl, isXxl, isXxxl,
    isMedium, isLarge, isXLarge,
    isPhone, isTablet, isDesktop, isMobile, isWide, isUltraWide,
    width, height, insets,
    gap, padding, cardRadius, sidebarWidth, collapsedSidebarWidth,
    px, showSplit,
    r, fontScale,
  };
}
