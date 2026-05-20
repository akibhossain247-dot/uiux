import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import ProtectedRoute from '@portal/components/auth/ProtectedRoute';
import Portal from '@portal/components/Portal';

export default function PortalModulePage() {
  const { module } = useLocalSearchParams<{ module: string }>();

  // Guard against undefined module param — default to 'dashboard'
  const safeModule = module && module !== 'undefined' ? module : 'dashboard';

  return (
    <ProtectedRoute>
      <Portal initialRoute={safeModule} />
    </ProtectedRoute>
  );
}