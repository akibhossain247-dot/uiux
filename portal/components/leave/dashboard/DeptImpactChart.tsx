import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Employee, LeaveRequest } from '../types';
import { BalanceBar } from '../shared/LeaveShared';
import { usePortalTheme } from '@portal/context/theme';

export default function DeptImpactChart({ requests, employees }: { requests: LeaveRequest[]; employees: Employee[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const departments = Array.from(new Set(employees.map(employee => employee.department)));
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Department Impact</Text>
      <View style={styles.stack}>
        {departments.map(department => {
          const total = employees.filter(employee => employee.department === department).length;
          const away = requests.filter(request => {
            const employee = employees.find(item => item.id === request.employeeId);
            return employee?.department === department && request.status !== 'rejected';
          }).length;
          const tone = away / Math.max(total, 1) > 0.5 ? colors.ruby : away > 0 ? colors.gold : colors.emerald;
          return (
            <View key={department} style={styles.deptRow}>
              <View style={styles.deptTop}>
                <Text style={[styles.dept, { color: colors.textPrimary }]}>{department}</Text>
                <Text style={[styles.count, { color: colors.textMuted }]}>{away}/{total} away</Text>
              </View>
              <BalanceBar used={away} total={total} tone={tone} />
            </View>
          );
        })}
      </View>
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
    marginBottom: 12,
  },
  stack: {
    gap: 13,
  },
  deptRow: {
    gap: 6,
  },
  deptTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  dept: {
    fontSize: 12,
    fontWeight: '800',
  },
  count: {
    fontSize: 11,
    fontWeight: '700',
  },
});
