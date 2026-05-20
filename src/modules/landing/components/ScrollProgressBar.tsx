import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, StyleSheet, Platform } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ScrollProgressBarProps {
  scrollY: Animated.Value;
  containerHeight?: number;
  contentHeight?: number;
  showDots?: boolean;
}

/**
 * Premium Animated Scroll Progress Bar
 * - Animated background dots
 * - Glowing progress indicator
 * - Modern pulse animation
 * - Trail effect on scroll
 */
export default function PremiumScrollProgressBar({
  scrollY,
  containerHeight = 0,
  contentHeight = 0,
  showDots = true,
}: ScrollProgressBarProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;
  const trailProgress = useRef(new Animated.Value(0)).current;

  // Create animated background dots
  const dots = useRef(
    Array.from({ length: 25 }, (_, i) => ({
      id: i,
      x: Math.random() * screenWidth,
      y: Math.random() * 60,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.3 + 0.1,
      speed: Math.random() * 2000 + 3000,
      direction: Math.random() > 0.5 ? 1 : -1,
    }))
  ).current;

  useEffect(() => {
    if (contentHeight > containerHeight && containerHeight > 0) {
      const scrollRange = contentHeight - containerHeight;

      scrollY.addListener(({ value }) => {
        const progressValue = Math.min(value / scrollRange, 1);
        progress.setValue(progressValue);
        
        // Trail animation follows with slight delay
        Animated.timing(trailProgress, {
          toValue: progressValue,
          duration: 200,
          useNativeDriver: false,
        }).start();
      });
    }

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [scrollY, containerHeight, contentHeight]);

  const widthInterpolation = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const trailWidthInterpolation = trailProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const glowOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });

  const progressWidth = widthInterpolation;

  return (
    <View style={styles.container}>
      {/* Background Layer with Dots */}
      {showDots && (
        <View style={styles.dotsBackground}>
          {dots.map((dot) => (
            <AnimatedDot
              key={dot.id}
              x={dot.x}
              y={dot.y}
              size={dot.size}
              baseOpacity={dot.opacity}
              speed={dot.speed}
              direction={dot.direction}
            />
          ))}
        </View>
      )}

      {/* Progress Track */}
      <View style={styles.track}>
        {/* Trail Effect */}
        <Animated.View
          style={[
            styles.trail,
            { width: trailWidthInterpolation },
          ]}
        />

        {/* Main Progress Bar */}
        <Animated.View
          style={[
            styles.progressBar,
            { width: progressWidth },
          ]}
        >
          {/* Glow Effect */}
          <Animated.View style={[styles.glow, { opacity: glowOpacity }]} />
          
          {/* Animated Dots on Progress */}
          <View style={styles.progressDots}>
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
          </View>
        </Animated.View>

        {/* Shine Effect */}
        <Animated.View style={styles.shine} />
      </View>

      {/* Top Glow Line */}
      <Animated.View style={[styles.topGlowLine, { opacity: glowOpacity }]} />
    </View>
  );
}

// Animated Dot Component
function AnimatedDot({ 
  x, 
  y, 
  size, 
  baseOpacity, 
  speed, 
  direction 
}: {
  x: number;
  y: number;
  size: number;
  baseOpacity: number;
  speed: number;
  direction: number;
}) {
  const translateX = useRef(new Animated.Value(x)).current;
  const translateY = useRef(new Animated.Value(y)).current;
  const opacity = useRef(new Animated.Value(baseOpacity)).current;

  useEffect(() => {
    // Horizontal animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: x + direction * 50,
          duration: speed,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: x,
          duration: speed,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Vertical animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: y + 20,
          duration: speed * 0.7,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: y,
          duration: speed * 0.7,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Opacity pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: baseOpacity + 0.2,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: baseOpacity,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [
            { translateX },
            { translateY },
          ],
          opacity,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    zIndex: 10000,
    backgroundColor: 'rgba(5, 10, 18, 0.9)',
    overflow: 'hidden',
  },
  dotsBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dot: {
    position: 'absolute',
    backgroundColor: 'rgba(201, 162, 39, 0.4)',
  },
  track: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  trail: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
  },
  progressBar: {
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: -4,
    left: 0,
    right: 0,
    bottom: -4,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
    borderRadius: 4,
  },
  progressDots: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#C9A227',
    marginRight: 2,
    ...Platform.select({
      web: {
        boxShadow: '0px 0px 8px rgba(201, 162, 39, 0.6)',
      },
      default: {
        shadowColor: '#C9A227',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
      },
    }),
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  topGlowLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.5)',
  },
});

export {};