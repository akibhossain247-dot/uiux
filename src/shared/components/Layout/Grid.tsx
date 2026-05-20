import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

interface GridProps {
  children: React.ReactNode;
  columns?: number;
  gap?: number;
  style?: any;
}

export default function Grid({ 
  children, 
  columns,
  gap,
  style 
}: GridProps) {
  const responsive = useResponsive();
  const numColumns = columns || responsive.columns;
  const gutter = gap || responsive.gutter;

  return (
    <View style={[
      styles.grid,
      { 
        gap: gutter,
      },
      style
    ]}>
      {React.Children.map(children, (child) => (
        <View style={[
          styles.gridItem,
          { 
            width: `${100 / numColumns}%`,
            maxWidth: `${100 / numColumns}%`,
          }
        ]}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    flexShrink: 0,
  },
});
