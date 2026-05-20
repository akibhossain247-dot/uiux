import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

interface ContainerProps {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padded?: boolean;
  style?: any;
}

const MAX_WIDTHS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  full: '100%',
};

export default function Container({ 
  children, 
  size = 'xl', 
  padded = true,
  style 
}: ContainerProps) {
  const responsive = useResponsive();
  const maxWidth = MAX_WIDTHS[size];
  const paddingHorizontal = padded ? responsive.margin : 0;

  return (
    <View style={[
      styles.container,
      { 
        maxWidth,
        paddingHorizontal,
      },
      style
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginHorizontal: 'auto',
  },
});
