import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, TouchableOpacity, Animated } from 'react-native';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');
const isMobile = width < 768;

const colors = {
  gold: '#C9A227',
  navy: '#07101F',
  navyDark: '#050A12',
  white: '#FFFFFF',
  muted: '#6E90B8',
  lightMuted: '#8BA7C8',
};

/**
 * Premium CTA Section with Animated Background Dots
 * - Ultra-premium editorial aesthetic
 * - Animated floating dots background
 * - High-contrast card with accent glows
 * - Staggered entrance animations
 */
export default function PremiumCTASection() {
  const router = useRouter();
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;
  
  // Create animated dots
  const dots = useRef(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: new Animated.Value(Math.random() * width),
      y: new Animated.Value(Math.random() * height * 0.6),
      size: Math.random() * 4 + 2,
      opacity: new Animated.Value(Math.random() * 0.3 + 0.1),
      speed: Math.random() * 2000 + 3000,
      color: Math.random() > 0.5 ? 'gold' : 'blue',
    }))
  ).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: false,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Animate each dot
    dots.forEach((dot, index) => {
      const randomX = Math.random() > 0.5 ? 1 : -1;
      const randomY = Math.random() > 0.5 ? 1 : -1;

      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(dot.x, {
              toValue: (dot.x as any)._value + randomX * 80,
              duration: dot.speed,
              useNativeDriver: true,
            }),
            Animated.timing(dot.x, {
              toValue: (dot.x as any)._value,
              duration: dot.speed,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(dot.y, {
              toValue: (dot.y as any)._value + randomY * 60,
              duration: dot.speed * 0.8,
              useNativeDriver: true,
            }),
            Animated.timing(dot.y, {
              toValue: (dot.y as any)._value,
              duration: dot.speed * 0.8,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();
    });
  }, []);

  const cardGlowOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  return (
    <View style={styles.container}>
      {/* Animated Background Layer */}
      <View style={styles.backgroundLayer}>
        {/* Main Glow Orbs */}
        <Animated.View style={[styles.glowOrb1, { opacity: cardGlowOpacity }]} />
        <View style={styles.glowOrb2} />
        <View style={styles.gridPattern} />
        
        {/* Animated Floating Dots */}
        {dots.map((dot) => (
          <Animated.View
            key={dot.id}
            style={[
              styles.dot,
              {
                width: dot.size,
                height: dot.size,
                borderRadius: dot.size / 2,
                backgroundColor: dot.color === 'gold' 
                  ? 'rgba(201, 162, 39, 0.4)' 
                  : 'rgba(110, 144, 184, 0.3)',
                transform: [
                  { translateX: dot.x },
                  { translateY: dot.y },
                ],
                opacity: dot.opacity,
              },
            ]}
          />
        ))}
      </View>

      {/* Content */}
      <Animated.View
        style={[
          styles.inner,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* CTA Card */}
        <View style={styles.ctaCard}>
          {/* Card Glow */}
          <Animated.View style={[styles.cardGlow, { opacity: glowPulse }]} />
          
          {/* Top Accent Line */}
          <View style={styles.topAccent}>
            <View style={styles.accentLine} />
            <View style={styles.accentDot} />
            <View style={styles.accentLine} />
          </View>

          {/* Badge */}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>S&P GROUP</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>
            Ready to Build{' '}
            <Text style={styles.titleHighlight}>Something Great</Text>
            <Text style={styles.titleDot}>?</Text>
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            Whether you're looking to partner with us, join our team, or simply learn more — we're ready to connect.
          </Text>

          {/* Buttons */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => router.push('/login' as any)}
              activeOpacity={0.9}
            >
              <View style={styles.btnPrimaryGlow} />
              <View style={styles.btnPrimaryContent}>
                <Text style={styles.btnPrimaryText}>Get In Touch</Text>
                <Text style={styles.btnPrimaryArrow}>→</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.btnSecondary} 
              activeOpacity={0.8}
            >
              <Text style={styles.btnSecondaryText}>View Open Positions</Text>
              <Text style={styles.btnSecondaryArrow}>→</Text>
            </TouchableOpacity>
          </View>

          {/* Bottom Decorative Line */}
          <View style={styles.bottomLine}>
            <View style={styles.bottomLineDot} />
          </View>
        </View>
      </Animated.View>

      {/* Floating Decorations */}
      <View style={styles.decorations}>
        <View style={styles.decoDot1} />
        <View style={styles.decoDot2} />
        <View style={styles.decoLine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.navy,
    position: 'relative',
    overflow: 'hidden',
    paddingVertical: isMobile ? 80 : 140,
    paddingHorizontal: isMobile ? 20 : 60,
  },

  // Background Layer
  backgroundLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  glowOrb1: {
    position: 'absolute',
    top: -150,
    left: '20%',
    width: 500,
    height: 300,
    backgroundColor: 'rgba(201, 162, 39, 0.08)',
    borderRadius: 250,
  },
  glowOrb2: {
    position: 'absolute',
    bottom: -100,
    right: -100,
    width: 400,
    height: 250,
    backgroundColor: 'rgba(110, 144, 184, 0.05)',
    borderRadius: 200,
  },
  gridPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.015)',
  },

  // Animated Dots
  dot: {
    position: 'absolute',
  },

  // Inner Content
  inner: {
    maxWidth: 900,
    marginHorizontal: 'auto',
    position: 'relative',
    zIndex: 1,
  },

  // CTA Card
  ctaCard: {
    position: 'relative',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    paddingVertical: isMobile ? 48 : 72,
    paddingHorizontal: isMobile ? 28 : 56,
    alignItems: 'center',
    overflow: 'hidden',
  },
  cardGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(201, 162, 39, 0.05)',
    borderRadius: 28,
  },

  // Top Accent
  topAccent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  accentLine: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },
  accentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
    marginHorizontal: 16,
  },

  // Badge
  badge: {
    backgroundColor: 'rgba(201, 162, 39, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.25)',
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  badgeText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 2.5,
  },

  // Title
  title: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: isMobile ? 32 : 54,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -0.5,
    marginBottom: 16,
    textAlign: 'center',
  },
  titleHighlight: {
    color: colors.gold,
  },
  titleDot: {
    color: colors.gold,
  },

  // Description
  description: {
    fontSize: 15,
    color: colors.muted,
    maxWidth: 500,
    lineHeight: 26,
    marginBottom: 36,
    textAlign: 'center',
  },

  // Buttons
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  btnPrimary: {
    position: 'relative',
    marginRight: isMobile ? 0 : 16,
    marginBottom: isMobile ? 16 : 0,
  },
  btnPrimaryGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
    borderRadius: 14,
    opacity: 0,
  },
  btnPrimaryContent: {
    backgroundColor: colors.gold,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnPrimaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
    marginRight: 10,
  },
  btnPrimaryArrow: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.navy,
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
    marginRight: 8,
  },
  btnSecondaryArrow: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.lightMuted,
  },

  // Bottom Line
  bottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
  },
  bottomLineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },

  // Decorations
  decorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  decoDot1: {
    position: 'absolute',
    top: '25%',
    right: '8%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(201, 162, 39, 0.25)',
  },
  decoDot2: {
    position: 'absolute',
    bottom: '35%',
    left: '5%',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(110, 144, 184, 0.25)',
  },
  decoLine: {
    position: 'absolute',
    top: '50%',
    left: '10%',
    width: 30,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
    transform: [{ rotate: '-45deg' }],
  },
});

export { colors };
