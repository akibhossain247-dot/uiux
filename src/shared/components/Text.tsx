// ═══════════════════════════════════════════════════════
// SP GROUP — TEXT COMPONENT
// display · h1-h4 · body · caption · gold-gradient
// ═══════════════════════════════════════════════════════

import React from 'react';
import { Text as RNText, StyleSheet, TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { fonts, fontSizes, fontWeights, lineHeights, letterSpacings } from '../theme/tokens';

type TextVariant = 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'caption' | 'mono' | 'gold';

interface TextProps {
  children: React.ReactNode;
  variant?: TextVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
  numberOfLines?: number;
  style?: TextStyle;
  onPress?: () => void;
}

export const Text: React.FC<TextProps> = ({
  children,
  variant = 'body',
  color,
  align = 'left',
  numberOfLines,
  style,
  onPress,
}) => {
  const { colors: themeColors, isDark } = useTheme();

  const getVariantStyle = (): TextStyle => {
    const baseColor = color || (isDark ? themeColors.textPrimary : themeColors.textPrimary);

    switch (variant) {
      case 'display':
        return {
          fontFamily: isDark ? fonts.display : fonts.displayPortal,
          fontSize: fontSizes['8xl'],
          fontWeight: fontWeights.bold,
          lineHeight: lineHeights.tight,
          letterSpacing: letterSpacings.tight,
          color: baseColor,
        };
      case 'h1':
        return {
          fontFamily: isDark ? fonts.display : fonts.displayPortal,
          fontSize: fontSizes['6xl'],
          fontWeight: fontWeights.bold,
          lineHeight: lineHeights.tight,
          color: baseColor,
        };
      case 'h2':
        return {
          fontFamily: isDark ? fonts.display : fonts.displayPortal,
          fontSize: fontSizes['5xl'],
          fontWeight: fontWeights.bold,
          lineHeight: lineHeights.normal,
          color: baseColor,
        };
      case 'h3':
        return {
          fontFamily: isDark ? fonts.display : fonts.displayPortal,
          fontSize: fontSizes['4xl'],
          fontWeight: fontWeights.semibold,
          lineHeight: lineHeights.normal,
          color: baseColor,
        };
      case 'h4':
        return {
          fontFamily: isDark ? fonts.display : fonts.displayPortal,
          fontSize: fontSizes['3xl'],
          fontWeight: fontWeights.semibold,
          lineHeight: lineHeights.normal,
          color: baseColor,
        };
      case 'body':
        return {
          fontFamily: isDark ? fonts.body : fonts.bodyPortal,
          fontSize: fontSizes.base,
          fontWeight: fontWeights.normal,
          lineHeight: lineHeights.relaxed,
          color: baseColor,
        };
      case 'caption':
        return {
          fontFamily: fonts.mono,
          fontSize: fontSizes.xs,
          fontWeight: fontWeights.medium,
          letterSpacing: letterSpacings.wide,
          color: baseColor,
        };
      case 'mono':
        return {
          fontFamily: fonts.mono,
          fontSize: fontSizes.sm,
          fontWeight: fontWeights.normal,
          color: baseColor,
        };
      case 'gold':
        return {
          fontFamily: isDark ? fonts.display : fonts.displayPortal,
          fontSize: fontSizes.lg,
          fontWeight: fontWeights.bold,
          color: themeColors.gold,
        };
      default:
        return {};
    }
  };

  return (
    <RNText
      style={[
        getVariantStyle(),
        align !== 'left' && { textAlign: align },
        style,
      ]}
      numberOfLines={numberOfLines}
      onPress={onPress}
    >
      {children}
    </RNText>
  );
};
