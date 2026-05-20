import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BalanceBar } from '../shared/LeaveShared';
import { calculateEntitlement } from '../utils/leaveLogic';
import type { Employee, LeaveBalance, LeaveType } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function LeaveBalanceCard({ employee, balance }: { employee: Employee; balance: LeaveBalance }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const items: Array<{ type: LeaveType; used: number; tone: string }> = [
    { type: 'annual', used: balance.annualUsed, tone: colors.gold },
    { type: 'medical', used: balance.medicalUsed, tone: colors.emerald },
    { type: 'unpaid', used: balance.unpaidUsed, tone: colors.sapphire },
  ];
  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Leave Balance</Text>
      {items.map(item => {
        const total = calculateEntitlement(employee.countryCode, employee.tenure, item.type);
        const label = item.type.charAt(0).toUpperCase() + item.type.slice(1);
        return (
          <View key={item.type} style={styles.item}>
            <View style={styles.top}>
              <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
              <Text style={[styles.value, { color: item.tone }]}>{Math.max(0, total - item.used)} / {total}</Text>
            </View>
            <BalanceBar used={item.used} total={total} tone={item.tone} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 12,
    gap: 11,
  },
  title: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  item: {
    gap: 6,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
  },
  value: {
    fontSize: 12,
    fontWeight: '900',
  },
});
