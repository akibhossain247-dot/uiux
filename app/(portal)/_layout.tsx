import { Stack } from 'expo-router';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';

export default function PortalLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="[module]" />
      </Stack>
    </ThemeProvider>
  );
}