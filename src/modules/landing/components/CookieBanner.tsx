import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Animated, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const colors = {
  gold: '#C9A227',
  navy: '#07101F',
  navyDark: '#0C1A30',
  white: '#FFFFFF',
  muted: '#6E90B8',
};

/**
 * Small Compact Cookie Banner
 * - Clean minimal design
 * - Shows success message then hides
 */
interface CookieBannerProps {
  visible: boolean;
  onAccept: () => void;
}

export default function CookieBanner({ visible, onAccept }: CookieBannerProps) {
  const [accepted, setAccepted] = useState(false);
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    
    // Slide in from bottom
    Animated.spring(slideAnim, {
      toValue: 0,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();

    // Subtle glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, { toValue: 1, duration: 3000, useNativeDriver: false }),
        Animated.timing(glowPulse, { toValue: 0, duration: 3000, useNativeDriver: false }),
      ])
    ).start();
  }, [visible]);

  const handleAccept = () => {
    setAccepted(true);
    
    // Show success for 2 seconds then hide
    setTimeout(() => {
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 350,
        useNativeDriver: true,
      }).start(() => {
        onAccept();
      });
    }, 2000);
  };

  const glowOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY: slideAnim }] },
      ]}
    >
      {/* Glow Effect */}
      <Animated.View style={[styles.glow, { opacity: glowOpacity }]} />

      {/* Banner Content */}
      <View style={styles.content}>
        <Text style={styles.icon}>{accepted ? '✅' : '🍪'}</Text>
        <Text style={styles.text}>
          {accepted 
            ? 'Cookies accepted! Thank you.' 
            : 'We use cookies for best experience. '
          }
          {!accepted && <Text style={styles.link}>Privacy Policy</Text>}
        </Text>
        {!accepted && (
          <TouchableOpacity style={styles.btn} onPress={handleAccept}>
            <Text style={styles.btnText}>Accept</Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: isMobile ? 16 : 24,
    left: isMobile ? 16 : 48,
    right: isMobile ? 16 : 48,
    maxWidth: 400,
    zIndex: 8800,
  },
  glow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: 'rgba(201, 162, 39, 0.08)',
    borderRadius: 16,
  },
  content: {
    backgroundColor: colors.navyDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.15)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 16px 48px rgba(0, 0, 0, 0.5)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: 0.5,
        shadowRadius: 48,
      },
    }),
  },
  icon: {
    fontSize: 18,
    marginRight: 12,
  },
  text: {
    flex: 1,
    fontSize: 13,
    color: colors.muted,
    lineHeight: 20,
  },
  link: {
    color: colors.gold,
    textDecorationLine: 'underline',
  },
  btn: {
    backgroundColor: colors.gold,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginLeft: 16,
  },
  btnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
});

export { colors };