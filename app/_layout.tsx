import '../src/ssr-polyfill';
import React from 'react';
import { Stack } from 'expo-router';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { AuthProvider } from '@portal/context/AuthContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// ─── ROOT LAYOUT ─────────────────────────────────────────────────────────────

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(portal)" />
          </Stack>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}