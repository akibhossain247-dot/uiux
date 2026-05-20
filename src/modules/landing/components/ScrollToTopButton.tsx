import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useScrollToTop } from '@react-navigation/native';

interface ScrollToTopButtonProps {
  scrollY: number | Animated.Value;
  scrollViewRef?: React.RefObject<any>;
  onPress?: () => void;
}

export default function ScrollToTopButton({ scrollY, scrollViewRef, onPress }: ScrollToTopButtonProps) {
  const [visible, setVisible] = useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    let scrollValue = 0;
    
    if (scrollY instanceof Animated.Value) {
      const listener = scrollY.addListener(({ value }) => {
        scrollValue = value;
        if (value > 400 && !visible) {
          setVisible(true);
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
              toValue: 1,
              useNativeDriver: true,
              friction: 8,
            }),
          ]).start();
        } else if (value <= 400 && visible) {
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
              toValue: 0.8,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start(() => setVisible(false));
        }
      });
      
      return () => {
        scrollY.removeListener(listener);
      };
    } else {
      scrollValue = scrollY;
      if (scrollY > 400 && !visible) {
        setVisible(true);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            friction: 8,
          }),
        ]).start();
      } else if (scrollY <= 400 && visible) {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => setVisible(false));
      }
    }
  }, [scrollY]);

  const handlePress = () => {
    if (Platform.OS === 'web' && scrollViewRef?.current) {
      // Scroll the ScrollView to top
      scrollViewRef.current.scrollTo({ x: 0, y: 0, animated: true });
    } else if (Platform.OS !== 'web') {
      // For native, try window scroll if available
      if (typeof window !== 'undefined' && window.scrollTo) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    onPress?.();
    // Animate out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.button}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <Ionicons name="arrow-up" size={20} color="#0A1628" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Platform.OS === 'web' ? 32 : 24,
    right: Platform.OS === 'web' ? 28 : 20,
    zIndex: 8000,
  },
  button: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#C9A227',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0px 8px 28px rgba(201,162,39,0.22)',
        cursor: 'pointer' as any,
      },
      default: {
        shadowColor: '#C9A227',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 28,
      },
    }),
    elevation: 8,
  },
});
