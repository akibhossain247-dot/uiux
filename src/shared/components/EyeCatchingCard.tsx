import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

interface EyeCatchingCardProps {
  icon?: string;
  iconBg?: string;
  title?: string;
  description?: string;
  tags?: string[];
  number?: string;
  onPress?: () => void;
  variant?: 'default' | 'gold' | 'blue' | 'green';
  style?: any;
  children?: React.ReactNode;
}

const VARIANT_STYLES = {
  default: {
    bg: 'rgba(255,255,255,0.025)',
    border: 'rgba(255,255,255,0.06)',
    hoverBg: 'rgba(255,255,255,0.04)',
  },
  gold: {
    bg: 'rgba(201,162,39,0.06)',
    border: 'rgba(201,162,39,0.15)',
    hoverBg: 'rgba(201,162,39,0.1)',
  },
  blue: {
    bg: 'rgba(37,99,235,0.06)',
    border: 'rgba(37,99,235,0.15)',
    hoverBg: 'rgba(37,99,235,0.1)',
  },
  green: {
    bg: 'rgba(5,150,105,0.06)',
    border: 'rgba(5,150,105,0.15)',
    hoverBg: 'rgba(5,150,105,0.1)',
  },
};

export default function EyeCatchingCard({
  icon,
  iconBg,
  title,
  description,
  tags = [],
  number,
  onPress,
  variant = 'default',
  style,
  children,
}: EyeCatchingCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const responsive = useResponsive();
  const isWeb = Platform.OS === 'web';

  const variantStyle = VARIANT_STYLES[variant];

  const CardWrapper = onPress ? TouchableOpacity : View;
  const webHoverProps = isWeb
    ? {
        onMouseEnter: () => setIsHovered(true),
        onMouseLeave: () => setIsHovered(false),
      }
    : {};

  return (
    <CardWrapper
      style={[
        styles.card,
        {
          backgroundColor: isHovered ? variantStyle.hoverBg : variantStyle.bg,
          borderColor: variantStyle.border,
          ...(isWeb && isHovered
            ? {
                transform: [{ translateY: -4 }],
                boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
              }
            : {}),
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      {...(webHoverProps as any)}
    >
      {number && <Text style={styles.number}>{number}</Text>}

      {icon && (
        <View style={[styles.iconContainer, { backgroundColor: iconBg || 'rgba(201,162,39,0.1)' }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
      )}

      {title ? <Text style={styles.title}>{title}</Text> : null}
      {description ? <Text style={styles.description}>{description}</Text> : null}

      {tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {tags.map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {children}

      {onPress && (
        <View style={styles.ctaRow}>
          <Text style={styles.ctaText}>Learn more →</Text>
        </View>
      )}
    </CardWrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }
      : {}),
  },
  number: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10.5,
    color: 'rgba(201,162,39,0.35)',
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 16,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  icon: {
    fontSize: 24,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  description: {
    fontSize: 13,
    color: '#6E90B8',
    lineHeight: 24,
    marginBottom: 18,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  tagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6E90B8',
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
  },
  ctaRow: {
    marginTop: 20,
  },
  ctaText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#C9A227',
  },
});
