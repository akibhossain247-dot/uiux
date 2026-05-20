// ═══════════════════════════════════════════════════════
// SP GROUP — RESPONSIVE CARD COMPONENT
// Auto-responsive card with hover effects
// ═══════════════════════════════════════════════════════

import React from 'react';
import { View, StyleSheet, Platform, TouchableOpacity, ViewStyle, StyleProp } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

interface ResponsiveCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'outlined' | 'glass';
  hover?: boolean;
}

export default function ResponsiveCard({ 
  children, 
  style, 
  onPress,
  variant = 'default',
  hover = true 
}: ResponsiveCardProps) {
  const responsive = useResponsive();
  const isWeb = Platform.OS === 'web';

  const getCardStyle = () => {
    const baseStyle: any = {
      padding: responsive.isMobile ? 16 : responsive.isTablet ? 20 : 24,
      borderRadius: responsive.isMobile ? 12 : 16,
      backgroundColor: 'rgba(255,255,255,0.03)',
    };

    switch (variant) {
      case 'elevated':
        baseStyle.backgroundColor = 'rgba(255,255,255,0.05)';
        if (isWeb) {
          baseStyle.boxShadow = '0 4px 24px rgba(0,0,0,0.3)';
        }
        break;
      case 'outlined':
        baseStyle.borderWidth = 1;
        baseStyle.borderColor = 'rgba(201,162,39,0.2)';
        break;
      case 'glass':
        if (isWeb) {
          baseStyle.backdropFilter = 'blur(12px)';
          baseStyle.backgroundColor = 'rgba(255,255,255,0.05)';
        }
        break;
    }

    return baseStyle;
  };

  const CardWrapper = onPress ? TouchableOpacity : View;

  return (
    <CardWrapper
      style={[getCardStyle(), style]}
      onPress={onPress}
      activeOpacity={onPress ? 0.8 : 1}
      {...(hover && isWeb && onPress ? ({ className: 'hover-lift' } as any) : {})}
    >
      {children}
    </CardWrapper>
  );
}
