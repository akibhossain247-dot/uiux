import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Employee, LeaveRequest, LeaveRole } from '../types';
import AvatarRow from '../shared/AvatarRow';
import StatusBadge from '../shared/StatusBadge';
import { leaveTypeLabel } from '../utils/leaveLogic';
import { useApprovalQueue } from '../hooks/useApprovalQueue';
import { usePortalTheme } from '@portal/context/theme';

export default function ApprovalQueue({
  role,
  requests,
  employees,
  selectedId,
  onSelect,
}: {
  role: LeaveRole;
  requests: LeaveRequest[];
  employees: Employee[];
  selectedId?: string;
  onSelect: (request: LeaveRequest) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [filter, setFilter] = useState('all');
  const queue = useApprovalQueue(role, requests);
  const rows = filter === 'all' ? queue : queue.filter(request => request.status === filter);
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Approval Queue</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>Rows are scoped for {role}</Text>
        </View>
        <View style={styles.filters}>
          {['all', 'pending_supervisor', 'pending_hr', 'pending_admin'].map(item => (
            <TouchableOpacity key={item} onPress={() => setFilter(item)} style={[styles.filter, { borderColor: filter === item ? colors.borderActive : colors.border, backgroundColor: filter === item ? colors.goldUltra : colors.bgHover }]}>
              <Text style={[styles.filterText, { color: filter === item ? colors.gold : colors.textMuted }]}>{item.replace('pending_', '')}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.table}>
          {rows.map(request => {
            const employee = employees.find(item => item.id === request.employeeId) || employees[0];
            const selected = selectedId === request.id;
            return (
              <TouchableOpacity key={request.id} onPress={() => onSelect(request)} activeOpacity={0.86} style={[styles.row, { backgroundColor: selected ? colors.goldUltra : 'transparent', borderBottomColor: colors.border }]}>
                <Text style={[styles.id, { color: colors.textMuted }]}>{request.id}</Text>
                <View style={styles.employee}><AvatarRow employee={employee} /></View>
                <Text style={[styles.type, { color: colors.textPrimary }]}>{leaveTypeLabel(request.leaveType)}</Text>
                <Text style={[styles.days, { color: colors.textSecondary }]}>{request.requestedDays}d</Text>
                <View style={styles.status}><StatusBadge status={request.status} /></View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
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
  sub: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '700',
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
    textTransform: 'uppercase',
  },
  table: {
    minWidth: 760,
  },
  row: {
    minHeight: 56,
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  id: {
    width: 86,
    fontSize: 11,
    fontWeight: '900',
  },
  employee: {
    flex: 1.5,
  },
  type: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
  },
  days: {
    width: 52,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
  },
  status: {
    width: 160,
    alignItems: 'flex-end',
  },
});
