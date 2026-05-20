import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Employee, LeaveRequest } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function UpcomingLeaveCalendar({ requests, employees }: { requests: LeaveRequest[]; employees: Employee[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const upcoming = requests.filter(request => request.status !== 'rejected').slice(0, 5);
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Upcoming Leave Calendar</Text>
      <View style={styles.days}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
          <View key={day} style={[styles.day, { backgroundColor: index < upcoming.length ? colors.goldUltra : colors.bgHover, borderColor: index < upcoming.length ? colors.borderActive : colors.border }]}>
            <Text style={[styles.dayName, { color: colors.textMuted }]}>{day}</Text>
            <Text style={[styles.dayNum, { color: index < upcoming.length ? colors.gold : colors.textPrimary }]}>{18 + index}</Text>
          </View>
        ))}
      </View>
      <View style={styles.list}>
        {upcoming.map(request => {
          const employee = employees.find(item => item.id === request.employeeId);
          return (
            <View key={request.id} style={[styles.item, { borderBottomColor: colors.border }]}>
              <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>{employee?.name}</Text>
              <Text style={[styles.date, { color: colors.textMuted }]}>{request.from} / {request.requestedDays}d</Text>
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
  days: {
    flexDirection: 'row',
    gap: 5,
  },
  day: {
    flex: 1,
    minWidth: 35,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },
  dayName: {
    fontSize: 9,
    fontWeight: '800',
  },
  dayNum: {
    marginTop: 3,
    fontSize: 14,
    fontWeight: '900',
  },
  list: {
    marginTop: 10,
  },
  item: {
    minHeight: 35,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  name: {
    flex: 1,
    fontSize: 11,
    fontWeight: '800',
  },
  date: {
    fontSize: 10,
    fontWeight: '700',
  },
});
