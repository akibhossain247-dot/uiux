// ============================================================
// PAYROLL DASHBOARD - Simple dashboard wrapper
// ============================================================

import React from 'react';
import { View, Text } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

export default function PayrollDashboard() {
  const { colors } = usePortalTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg2, padding: 16 }}>
      <View style={{ backgroundColor: colors.bgCard, borderRadius: 12, padding: 20, borderWidth: 1, borderColor: colors.border }}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 }}>
          📊 Payroll Dashboard
        </Text>
        <Text style={{ fontSize: 14, color: colors.textSecondary }}>
          Welcome to the Payroll module. Use the navigation above to access different sections.
        </Text>
      </View>
    </View>
  );
}