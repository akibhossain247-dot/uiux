// ═══════════════════════════════════════════════════════
// SP GROUP — SECTION HEADER COMPONENT
// Reusable gold label + title pattern
// ═══════════════════════════════════════════════════════

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

interface SectionHeaderProps {
  label: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
}

export function SectionHeader({ label, title, subtitle, align = 'center', light = false }: SectionHeaderProps) {
  return (
    <View style={[styles.container, align === 'center' && styles.center]}>
      <Text style={[styles.label, light && styles.labelLight]}>{label}</Text>
      <Text style={[styles.title, light && styles.titleLight, align === 'center' && styles.titleCenter]}>
        {title}
      </Text>
      {subtitle && (
        <Text style={[styles.subtitle, light && styles.subtitleLight, align === 'center' && styles.subtitleCenter]}>
          {subtitle}
        </Text>
      )}
      <View style={[styles.divider, align === 'center' && styles.dividerCenter]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: isMobile ? 40 : 56,
  },
  center: {
    alignItems: 'center',
  },
  label: {
    fontFamily: 'JetBrainsMono-Regular',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
    color: '#C9A227',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  labelLight: {
    color: '#6E90B8',
  },
  title: {
    fontFamily: 'CormorantGaramond-Bold',
    fontSize: isMobile ? 32 : 48,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 1.1,
    marginBottom: 16,
  },
  titleLight: {
    color: '#0E0C0A',
  },
  titleCenter: {
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#6E90B8',
    lineHeight: 1.6,
    maxWidth: 600,
    marginBottom: 20,
  },
  subtitleLight: {
    color: '#44403A',
  },
  subtitleCenter: {
    textAlign: 'center',
  },
  divider: {
    width: 60,
    height: 2,
    backgroundColor: '#C9A227',
  },
  dividerCenter: {
    alignSelf: 'center',
  },
});
