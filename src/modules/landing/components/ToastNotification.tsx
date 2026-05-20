import React, { useState } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastNotificationProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export default function ToastNotification({ toasts, onRemove }: ToastNotificationProps) {
  return (
    <View style={styles.container}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={() => onRemove(toast.id)} />
      ))}
    </View>
  );
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
  const slideAnim = React.useRef(new Animated.Value(100)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Slide in
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        friction: 8,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss after 3.2 seconds
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 100,
          duration: 350,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onRemove();
      });
    }, 3200);

    return () => clearTimeout(timer);
  }, []);

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
  };

  const borderColors = {
    success: 'rgba(5,150,105,0.25)',
    error: 'rgba(239,68,68,0.25)',
    info: 'rgba(37,99,235,0.25)',
  };

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          transform: [{ translateX: slideAnim }],
          opacity: opacityAnim,
          borderColor: borderColors[toast.type],
        },
      ]}
    >
      <Text style={styles.icon}>{icons[toast.type]}</Text>
      <Text style={styles.message}>{toast.message}</Text>
    </Animated.View>
  );
}

// Toast Manager Hook
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return { toasts, showToast, removeToast };
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Platform.OS === 'web' ? 24 : 16,
    right: Platform.OS === 'web' ? 24 : 16,
    zIndex: 9999,
    gap: 8,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#0C1A30',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 12,
    minWidth: 220,
    ...Platform.select({
      web: {
        boxShadow: '0px 12px 36px rgba(0,0,0,0.3)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 36,
      },
    }),
    elevation: 8,
  },
  icon: {
    fontSize: 15,
  },
  message: {
    flex: 1,
    fontSize: 13,
    color: '#DDE6F5',
  },
});
