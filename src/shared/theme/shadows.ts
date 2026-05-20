// ═══════════════════════════════════════════════════════
// SP GROUP — SHADOW SYSTEM
// Extracted from Portal HTML CSS variables
// Web-compatible using boxShadow
// ═══════════════════════════════════════════════════════

import { colors } from './tokens';
import { Platform } from 'react-native';

// Helper to create web-compatible shadows
const createShadow = (shadowColor: string, x: number, y: number, opacity: number, radius: number) => {
  if (Platform.OS === 'web') {
    const hexColor = shadowColor === '#000' ? 'rgba(0,0,0,' : shadowColor;
    const boxShadow = `${x}px ${y}px ${radius}px ${hexColor}${opacity})`;
    return { boxShadow };
  }
  return {
    shadowColor,
    shadowOffset: { width: x, height: y },
    shadowOpacity: opacity,
    shadowRadius: radius,
  };
};

export const shadows = {
  // Light theme shadows
  sm: {
    ...createShadow('#000', 0, 1, 0.06, 3),
    elevation: 1,
  },
  md: {
    ...createShadow('#000', 0, 4, 0.07, 12),
    elevation: 3,
  },
  lg: {
    ...createShadow('#000', 0, 8, 0.10, 28),
    elevation: 5,
  },
  xl: {
    ...createShadow('#000', 0, 16, 0.12, 48),
    elevation: 8,
  },
  gold: {
    ...createShadow(colors.gold, 0, 4, 0.18, 20),
    elevation: 4,
  },
  inner: {
    ...createShadow('#000', 0, 1, 0.05, 3),
    elevation: 1,
  },

  // Dark theme shadows
  darkSm: {
    ...createShadow('#000', 0, 2, 0.3, 6),
    elevation: 2,
  },
  darkMd: {
    ...createShadow('#000', 0, 4, 0.4, 14),
    elevation: 4,
  },
  darkLg: {
    ...createShadow('#000', 0, 8, 0.5, 32),
    elevation: 6,
  },
  darkXl: {
    ...createShadow('#000', 0, 16, 0.65, 56),
    elevation: 10,
  },
  darkGold: {
    ...createShadow(colors.gold, 0, 0, 0.18, 24),
    elevation: 5,
  },
};
