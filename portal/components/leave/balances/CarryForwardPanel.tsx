import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Employee, LeaveBalance } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function CarryForwardPanel({ employees, balances }: { employees: Employee[]; balances: LeaveBalance[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Carry Forward Expiry</Text>
      {balances.filter(item => item.carryForward > 0).map(balance => {
        const employee = employees.find(item => item.id === balance.employeeId);
        return (
          <View key={balance.employeeId} style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{employee?.name}</Text>
            <Text style={[styles.days, { color: colors.gold }]}>{balance.carryForward}d</Text>
            <Text style={[styles.expiry, { color: colors.textMuted }]}>{balance.carryForwardExpiry}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: 1,
    padding: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  row: {
    minHeight: 38,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
  },
  days: {
    width: 44,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '900',
  },
  expiry: {
    width: 100,
    textAlign: 'right',
    fontSize: 10,
    fontWeight: '700',
  },
});
