/**
 * ═══════════════════════════════════════════════════════
 * PORTAL RESPONSIVE HOOK — Advanced Breakpoint System
 * ═══════════════════════════════════════════════════════
 * Portal-specific responsive utilities with sidebar-aware
 * breakpoints and font scaling.
 */

import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize, Platform, useWindowDimensions } from 'react-native';

const BREAKPOINTS = {
  phone: 0,
  tablet: 480,
  medium: 768,
  large: 1024,
  xlarge: 1440,
};

export interface PortalResponsive {
  // Device type
  isPhone: boolean;
  isTablet: boolean;
  isMedium: boolean;
  isLarge: boolean;
  isXLarge: boolean;
  isMobile: boolean; // phone or tablet

  // Dimensions
  width: number;
  height: number;

  // Sidebar dimensions
  sidebarWidth: number;
  collapsedSidebarWidth: number;

  // Font scale
  fontScale: {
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

  const isPhone = width < BREAKPOINTS.tablet;
  const isTablet = width >= BREAKPOINTS.tablet && width < BREAKPOINTS.medium;
  const isMedium = width >= BREAKPOINTS.medium && width < BREAKPOINTS.large;
  const isLarge = width >= BREAKPOINTS.large && width < BREAKPOINTS.xlarge;
  const isXLarge = width >= BREAKPOINTS.xlarge;
  const isMobile = width < BREAKPOINTS.medium;

  // Sidebar widths
  const sidebarWidth = isPhone ? 260 : isTablet ? 260 : isMedium ? 272 : isLarge ? 272 : 272;
  const collapsedSidebarWidth = 64;

  // Font scale based on breakpoint
  const getScale = (base: number): number => {
    if (isPhone) return base * 0.85;
    if (isTablet) return base * 0.9;
    if (isMedium) return base * 0.95;
    return base;
  };

  return {
    isPhone,
    isTablet,
    isMedium,
    isLarge,
    isXLarge,
    isMobile,
    width,
    height,
    sidebarWidth,
    collapsedSidebarWidth,
    fontScale: {
      xs: getScale(11),
      sm: getScale(13),
      base: getScale(15),
      md: getScale(17),
      lg: getScale(21),
      xl: getScale(25),
    },
  };
}
