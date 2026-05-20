// ═══════════════════════════════════════════════════════
// SP GROUP — CARD COMPONENT
// shadow · flat · pressable · gold-border
// ═══════════════════════════════════════════════════════

import React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type CardVariant = 'default' | 'flat' | 'pressable' | 'gold';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  onPress?: () => void;
  style?: ViewStyle;
  padding?: number;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  onPress,
  style,
  padding = 20,
}) => {
  const { colors: themeColors, shadows, isDark } = useTheme();

  const getVariantStyles = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      backgroundColor: themeColors.bgCard,
      borderRadius: 14,
      padding,
    };

    switch (variant) {
      case 'flat':
        return {
          ...baseStyle,
          borderWidth: 1,
          borderColor: themeColors.border,
        };
      case 'pressable':
        return {
          ...baseStyle,
          ...shadows.md,
        };
      case 'gold':
        return {
          ...baseStyle,
          ...shadows.gold,
          borderWidth: 1,
          borderColor: themeColors.gold,
        };
      default:
        return {
          ...baseStyle,
          ...shadows.lg,
        };
    }
  };

  if (onPress || variant === 'pressable') {
    return (
      <TouchableOpacity
        style={[getVariantStyles(), style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[getVariantStyles(), style]}>
      {children}
    </View>
  );
};
