import React, { useState, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Employee, LeaveRequest } from '../types';
import StatusBadge from '../shared/StatusBadge';
import { leaveTypeLabel } from '../utils/leaveLogic';
import { useLeaveHistory } from '../hooks/useLeaveHistory';
import { usePortalTheme } from '@portal/context/theme';
import { useCursorPagination } from '@portal/hooks/useCursorPagination';

export default function MyLeaveHistory({ employee, requests }: { employee: Employee; requests: LeaveRequest[] }) {
  const { colors, spacing, radius, radiusSm, shadows, typography } = usePortalTheme();
  const [filter, setFilter] = useState('all');
  const history = useLeaveHistory(employee.id, requests);
  
  const rows = useMemo(() => {
    return filter === 'all' ? history.rows : history.rows.filter(request => request.status === filter);
  }, [history.rows, filter]);

  // Highly optimized scroll virtualization helper to avoid memory and performance bottlenecks
  const { visibleItems: visibleRows, hasMore, loadMore } = useCursorPagination(rows, 6);

  const styles = useMemo(() => {
    return StyleSheet.create({
      card: {
        borderWidth: 1,
        overflow: 'hidden',
      },
      header: {
        padding: spacing.base,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.tight,
        flexWrap: 'wrap',
      },
      title: {
        fontSize: 13,
        fontWeight: '900',
        textTransform: 'uppercase',
        fontFamily: typography.fontTitle,
      },
      filters: {
        flexDirection: 'row',
        gap: spacing.tight / 2,
      },
      filter: {
        borderWidth: 1,
        borderRadius: radius,
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight / 2,
      },
      filterText: {
        fontSize: 9,
        fontWeight: '900',
        fontFamily: typography.fontMain,
      },
      table: {
        minWidth: 720,
      },
      row: {
        minHeight: 48,
        borderBottomWidth: 1,
        paddingHorizontal: spacing.base,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight,
      },
      cell: {
        fontSize: 12,
        fontWeight: '700',
        fontFamily: typography.fontMain,
      },
      id: { width: 86, fontFamily: typography.fontMono },
      type: { flex: 1 },
      days: { width: 60, textAlign: 'right', fontFamily: typography.fontMono },
      date: { flex: 1.2 },
      status: { width: 150, alignItems: 'flex-end' },
      loadMoreBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.tight,
        backgroundColor: colors.bg2,
      },
      loadMoreText: {
        fontSize: 11,
        fontWeight: '800',
        color: colors.gold,
        fontFamily: typography.fontMain,
      }
    });
  }, [colors, spacing, radius, typography]);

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
          {visibleRows.map(request => (
            <View key={request.id} style={[styles.row, { borderBottomColor: colors.border }]}>
              <Text style={[styles.cell, styles.id, { color: colors.textMuted }]}>{request.id}</Text>
              <Text style={[styles.cell, styles.type, { color: colors.textPrimary }]}>{leaveTypeLabel(request.leaveType)}</Text>
              <Text style={[styles.cell, styles.days, { color: colors.textSecondary }]}>{request.requestedDays}d</Text>
              <Text style={[styles.cell, styles.date, { color: colors.textSecondary }]}>{request.from} to {request.to}</Text>
              <View style={styles.status}><StatusBadge status={request.status} /></View>
            </View>
          ))}
          {hasMore && (
            <TouchableOpacity onPress={loadMore} style={styles.loadMoreBtn}>
              <Text style={styles.loadMoreText}>LOAD MORE HISTORY</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
