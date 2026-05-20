import React from 'react';
import { View, Text, StyleSheet, Platform, Animated } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

interface SectionHeaderProps {
  label?: string;
  title: string;
  titleHighlight?: string;
  description?: string;
  align?: 'left' | 'center' | 'right';
  maxWidth?: number;
  animatedStyle?: any;
}

export default function SectionHeader({
  label,
  title,
  titleHighlight,
  description,
  align = 'center',
  maxWidth = 700,
  animatedStyle,
}: SectionHeaderProps) {
  const responsive = useResponsive();
  const { isMobile, isTablet } = responsive;

  const titleSize = isMobile ? 30 : isTablet ? 42 : 58;
  const titleLineHeight = isMobile ? 36 : isTablet ? 48 : 62;
  const descSize = isMobile ? 14 : isTablet ? 15 : 15.5;

  const alignmentStyles = {
    left: styles.alignLeft,
    center: styles.alignCenter,
    right: styles.alignRight,
  };

  return (
    <Animated.View 
      style={[
        styles.container,
        alignmentStyles[align],
        { maxWidth },
        animatedStyle,
      ]}
    >
      {label && (
        <View style={styles.label}>
          <View style={styles.labelLine} />
          <Text style={styles.labelText}>{label}</Text>
          <View style={styles.labelLine} />
        </View>
      )}

      <Text
        style={[
          styles.title,
          {
            fontSize: titleSize,
            lineHeight: titleLineHeight,
          },
        ]}
      >
        {title}
        {titleHighlight && (
          <Text style={styles.titleHighlight}>{titleHighlight}</Text>
        )}
      </Text>

      {description && (
        <Text
          style={[
            styles.description,
            { fontSize: descSize },
          ]}
        >
          {description}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 64,
  },
  alignLeft: {
    alignItems: 'flex-start',
  },
  alignCenter: {
    alignItems: 'center',
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  labelLine: {
    width: 28,
    height: 1,
    backgroundColor: '#C9A227',
  },
  labelText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10.5,
    fontWeight: '700',
    color: '#C9A227',
    letterSpacing: 2.5,
  },
  title: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  titleHighlight: {
    color: '#C9A227',
  },
  description: {
    color: '#6E90B8',
    lineHeight: 28,
    textAlign: 'center',
  },
});
