// ═══════════════════════════════════════════════════════
// SP GROUP — TOAST NOTIFICATION SYSTEM
// ═══════════════════════════════════════════════════════

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

let toastId = 0;
let toastCallback: ((toast: Omit<Toast, 'id'>) => void) | null = null;

export const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
  if (toastCallback) {
    toastCallback({ message, type });
  }
};

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toastCallback = ({ message, type }) => {
      const id = ++toastId;
      setToasts(prev => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 2800);
    };
    return () => { toastCallback = null; };
  }, []);

  return { toasts };
};

interface ToastContainerProps {
  toasts: Toast[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map((toast, index) => (
        <ToastItem key={toast.id} toast={toast} index={index} />
      ))}
    </View>
  );
};

const ToastItem: React.FC<{ toast: Toast; index: number }> = ({ toast, index }) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const translateAnim = React.useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const icons = {
    success: 'checkmark-circle',
    error: 'close-circle',
    info: 'information-circle',
  };

  const colors = {
    success: { bg: '#065F46', border: '#34d399', text: '#34d399' },
    error: { bg: '#7F1D1D', border: '#F87171', text: '#F87171' },
    info: { bg: '#1E3A8A', border: '#60A5FA', text: '#60A5FA' },
  };

  const color = colors[toast.type];

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          opacity: fadeAnim,
          transform: [{ translateY: translateAnim }],
          top: 50 + index * 70,
          backgroundColor: color.bg,
          borderColor: color.border,
        },
      ]}
    >
      <Ionicons name={icons[toast.type] as any} size={20} color={color.text} />
      <Text style={[styles.message, { color: color.text }]}>{toast.message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    zIndex: 9999,
  },
  toast: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    ...Platform.select({
      web: {
        boxShadow: '0px 4px 8px rgba(0,0,0,0.3)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
      },
    }),
    minWidth: width * 0.6,
    maxWidth: width * 0.85,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
});
