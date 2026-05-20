import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';
import Container from './Container';

interface SectionProps {
  children: React.ReactNode;
  variant?: 'default' | 'alt' | 'dark';
  padded?: boolean;
  spaced?: boolean;
  withDivider?: boolean;
  style?: any;
}

const BACKGROUNDS = {
  default: '#07101F',
  alt: '#0C1A30',
  dark: '#050D1A',
};

export default function Section({ 
  children, 
  variant = 'default',
  padded = true,
  spaced = true,
  withDivider = false,
  style 
}: SectionProps) {
  const responsive = useResponsive();
  const paddingVertical = spaced ? (responsive.isMobile ? 60 : responsive.isTablet ? 80 : 100) : 0;

  return (
    <View style={[
      styles.section,
      { 
        backgroundColor: BACKGROUNDS[variant],
        paddingVertical,
        borderTopWidth: withDivider ? 1 : 0,
        borderTopColor: withDivider ? 'rgba(201,162,39,0.1)' : 'transparent',
      },
      style
    ]}>
      {padded ? (
        <Container size="xl" padded={padded}>
          {children}
        </Container>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
});
