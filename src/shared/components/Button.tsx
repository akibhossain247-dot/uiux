// ═══════════════════════════════════════════════════════
// SP GROUP — BUTTON COMPONENT
// primary · secondary · ghost · danger · loading
// ═══════════════════════════════════════════════════════

import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { colors, fontWeights, fontSizes } from '../theme/tokens';
import { borderRadius } from '../theme/spacing';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  onPress,
  style,
  textStyle,
  leftIcon,
  rightIcon,
}) => {
  const { colors: themeColors, isDark } = useTheme();

  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: themeColors.gold,
          borderColor: 'transparent',
        };
      case 'secondary':
        return {
          backgroundColor: isDark ? themeColors.navy2 : themeColors.bg2,
          borderColor: themeColors.border,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
        };
      case 'danger':
        return {
          backgroundColor: themeColors.ruby,
          borderColor: 'transparent',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderColor: themeColors.gold,
        };
      default:
        return {};
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseTextColor = variant === 'primary' || variant === 'danger'
      ? isDark ? themeColors.navy : themeColors.white
      : themeColors.gold;

    switch (size) {
      case 'sm':
        return { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: baseTextColor };
      case 'lg':
        return { fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: baseTextColor };
      default:
        return { fontSize: fontSizes.md, fontWeight: fontWeights.semibold, color: baseTextColor };
    }
  };

  const getSizeStyles = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return { paddingVertical: 8, paddingHorizontal: 16, borderRadius: borderRadius.sm };
      case 'lg':
        return { paddingVertical: 16, paddingHorizontal: 32, borderRadius: borderRadius.lg };
      default:
        return { paddingVertical: 12, paddingHorizontal: 24, borderRadius: borderRadius.base };
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getVariantStyles(),
        getSizeStyles(),
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? themeColors.navy : themeColors.gold} />
      ) : (
        <>
          {leftIcon && leftIcon}
          <Text style={[getTextStyle(), textStyle]}>{children}</Text>
          {rightIcon && rightIcon}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
});
