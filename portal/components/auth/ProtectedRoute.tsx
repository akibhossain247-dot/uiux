import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '@portal/context/AuthContext';
import { useRouter } from 'expo-router';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { authState } = useAuth();
  const router = useRouter();

  // ── Wait for session restore before making any decision ──────────────────
  React.useEffect(() => {
    if (!authState.isLoading && !authState.isAuthenticated) {
      router.replace('/login');
    }
  }, [authState.isLoading, authState.isAuthenticated]);

  // Show spinner while checking stored session
  if (authState.isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#C9A227" />
      </View>
    );
  }

  // Not authenticated — show nothing (redirect useEffect fires)
  if (!authState.isAuthenticated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#C9A227" />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F2EE',
  },
});