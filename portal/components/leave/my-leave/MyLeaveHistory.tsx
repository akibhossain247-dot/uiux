import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Employee, LeaveRequest } from '../types';
import StatusBadge from '../shared/StatusBadge';
import { leaveTypeLabel } from '../utils/leaveLogic';
import { useLeaveHistory } from '../hooks/useLeaveHistory';
import { usePortalTheme } from '@portal/context/theme';

export default function MyLeaveHistory({ employee, requests }: { employee: Employee; requests: LeaveRequest[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [filter, setFilter] = useState('all');
  const history = useLeaveHistory(employee.id, requests);
  const rows = filter === 'all' ? history.rows : history.rows.filter(request => request.status === filter);
  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>My Leave History</Text>
        <View style={styles.filters}>
          {['all', 'approved', 'rejected'].map(item => (
            <TouchableOpacity key={item} onPress={() => setFilter(item)} style={[styles.filter, { backgroundColor: filter === item ? colors.goldUltra : colors.bgHover, borderColor: filter === item ? colors.borderActive : colors.border }]}>
              <Text style={[styles.filterText, { color: filter === item ? colors.gold : colors.textMuted }]}>{item.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.table}>
          {rows.map(request => (
            <View key={request.id} style={[styles.row, { borderBottomColor: colors.border }]}>
              <Text style={[styles.cell, styles.id, { color: colors.textMuted }]}>{request.id}</Text>
              <Text style={[styles.cell, styles.type, { color: colors.textPrimary }]}>{leaveTypeLabel(request.leaveType)}</Text>
              <Text style={[styles.cell, styles.days, { color: colors.textSecondary }]}>{request.requestedDays}d</Text>
              <Text style={[styles.cell, styles.date, { color: colors.textSecondary }]}>{request.from} to {request.to}</Text>
              <View style={styles.status}><StatusBadge status={request.status} /></View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  filters: {
    flexDirection: 'row',
    gap: 5,
  },
  filter: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  filterText: {
    fontSize: 9,
    fontWeight: '900',
  },
  table: {
    minWidth: 720,
  },
  row: {
    minHeight: 48,
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cell: {
    fontSize: 12,
    fontWeight: '700',
  },
  id: { width: 86 },
  type: { flex: 1 },
  days: { width: 60, textAlign: 'right' },
  date: { flex: 1.2 },
  status: { width: 150, alignItems: 'flex-end' },
});
