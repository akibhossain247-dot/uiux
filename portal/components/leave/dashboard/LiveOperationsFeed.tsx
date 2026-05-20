import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Employee, LeaveRequest } from '../types';
import StatusBadge from '../shared/StatusBadge';
import { leaveTypeLabel } from '../utils/leaveLogic';
import { usePortalTheme } from '@portal/context/theme';

export default function LiveOperationsFeed({ requests, employees }: { requests: LeaveRequest[]; employees: Employee[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Live Operations Feed</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {requests.map(request => {
          const employee = employees.find(item => item.id === request.employeeId);
          return (
            <View key={request.id} style={[styles.row, { borderBottomColor: colors.border }]}>
              <View style={[styles.dot, { backgroundColor: request.status === 'rejected' ? colors.ruby : request.status === 'approved' ? colors.emerald : colors.gold }]} />
              <View style={styles.copy}>
                <Text style={[styles.text, { color: colors.textPrimary }]} numberOfLines={1}>
                  {employee?.name || request.employeeId} requested {leaveTypeLabel(request.leaveType)}
                </Text>
                <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
                  {request.requestedDays} day(s) / {request.from} to {request.to} / {request.submittedAt}
                </Text>
              </View>
              <StatusBadge status={request.status} />
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    minHeight: 310,
    borderWidth: 1,
    overflow: 'hidden',
  },
  title: {
    padding: 12,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  row: {
    minHeight: 58,
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  text: {
    fontSize: 12,
    fontWeight: '800',
  },
  meta: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '600',
  },
});
