import React, { useState } from 'react';
import { View, Text, StyleSheet, Animated, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AnnouncementBannerProps {
  message?: string;
  onClose?: () => void;
}

export default function AnnouncementBanner({ message, onClose }: AnnouncementBannerProps) {
  const [visible, setVisible] = useState(true);
  const slideAnim = React.useRef(new Animated.Value(-100)).current;

  React.useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      friction: 8,
    }).start();
  }, []);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      onClose?.();
    });
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.message}>
        ✦ S&P GROUP OF COMPANIES PTE. LTD. · Singapore · Construction & Management Consultancy · ACRA Registered · UEN 202445619R
      </Text>
      <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
        <Ionicons name="close" size={14} color="#060F1A" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 10001,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 9,
    backgroundColor: '#C9A227',
    gap: 12,
  },
  message: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#060F1A',
    letterSpacing: 0.6,
    fontFamily: Platform.OS === 'web' ? 'DM Sans, sans-serif' : undefined,
    flex: 1,
    textAlign: 'center',
  },
  closeBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
