// ═══════════════════════════════════════════════════════
// SP GROUP — RESPONSIVE SECTION WRAPPER
// Auto-applies responsive padding, animations, and reveal effects
// ═══════════════════════════════════════════════════════

import React, { useRef, useEffect, useState } from 'react';
import { View, Animated, Platform, ViewStyle, StyleProp } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

interface ResponsiveSectionProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  id?: string;
  // Animation options
  animateOnScroll?: boolean;
  animationType?: 'fade' | 'slideUp' | 'slideLeft' | 'slideRight' | 'scale';
  animationDuration?: number;
  animationDelay?: number;
  // Responsive options
  useResponsivePadding?: boolean;
  customPadding?: number;
  maxWidth?: number;
}

export default function ResponsiveSection({
  children,
  style,
  id,
  animateOnScroll = true,
  animationType = 'slideUp',
  animationDuration = 800,
  animationDelay = 0,
  useResponsivePadding = true,
  customPadding,
  maxWidth = 1320,
}: ResponsiveSectionProps) {
  const responsive = useResponsive();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (!animateOnScroll || Platform.OS !== 'web') {
      // If not animating on scroll, just show immediately
      fadeAnim.setValue(1);
      slideAnim.setValue(1);
      scaleAnim.setValue(1);
      return;
    }

    // Use IntersectionObserver for web
    const element = document.getElementById(id || '');
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setTimeout(() => {
              // Run animation based on type
              switch (animationType) {
                case 'fade':
                  Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: animationDuration,
                    useNativeDriver: true,
                  }).start();
                  break;
                case 'slideUp':
                  Animated.parallel([
                    Animated.timing(fadeAnim, {
                      toValue: 1,
                      duration: animationDuration,
                      useNativeDriver: true,
                    }),
                    Animated.timing(slideAnim, {
                      toValue: 1,
                      duration: animationDuration,
                      useNativeDriver: true,
                    }),
                  ]).start();
                  break;
                case 'slideLeft':
                case 'slideRight':
                  Animated.parallel([
                    Animated.timing(fadeAnim, {
                      toValue: 1,
                      duration: animationDuration,
                      useNativeDriver: true,
                    }),
                    Animated.timing(slideAnim, {
                      toValue: 1,
                      duration: animationDuration,
                      useNativeDriver: true,
                    }),
                  ]).start();
                  break;
                case 'scale':
                  Animated.parallel([
                    Animated.timing(fadeAnim, {
                      toValue: 1,
                      duration: animationDuration,
                      useNativeDriver: true,
                    }),
                    Animated.timing(scaleAnim, {
                      toValue: 1,
                      duration: animationDuration,
                      useNativeDriver: true,
                    }),
                  ]).start();
                  break;
              }
              setHasAnimated(true);
            }, animationDelay);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -100px 0px' }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [id, animateOnScroll, animationType, animationDuration, animationDelay, hasAnimated]);

  // Calculate responsive padding
  const paddingHorizontal = customPadding || (useResponsivePadding ? responsive.margin : 24);

  // Get transform based on animation type
  const getTransform = () => {
    const transforms: any[] = [];

    if (animationType === 'slideUp') {
      const translateY = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [40, 0],
      });
      transforms.push({ translateY });
    } else if (animationType === 'slideLeft') {
      const translateX = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-40, 0],
      });
      transforms.push({ translateX });
    } else if (animationType === 'slideRight') {
      const translateX = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [40, 0],
      });
      transforms.push({ translateX });
    }

    if (animationType === 'scale') {
      transforms.push({ scale: scaleAnim });
    }

    return transforms;
  };

  return (
    <Animated.View
      id={id}
      style={[
        {
          paddingHorizontal,
          maxWidth,
          marginHorizontal: 'auto',
          opacity: fadeAnim,
          transform: getTransform(),
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
