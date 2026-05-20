import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { Employee, LeaveRequest } from '../types';
import DeptImpactChart from './DeptImpactChart';
import GlobalStatsHeader from './GlobalStatsHeader';
import LiveOperationsFeed from './LiveOperationsFeed';
import UpcomingLeaveCalendar from './UpcomingLeaveCalendar';

export default function LeaveDashboard({ requests, employees }: { requests: LeaveRequest[]; employees: Employee[] }) {
  const { width } = useWindowDimensions();
  const stacked = width < 980;
  return (
    <View style={styles.screen}>
      <GlobalStatsHeader requests={requests} />
      <View style={[styles.grid, { flexDirection: stacked ? 'column' : 'row' }]}>
        <LiveOperationsFeed requests={requests} employees={employees} />
        <View style={styles.side}>
          <DeptImpactChart requests={requests} employees={employees} />
          <UpcomingLeaveCalendar requests={requests} employees={employees} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: 10,
  },
  grid: {
    gap: 10,
    alignItems: 'stretch',
  },
  side: {
    flex: 1,
    minWidth: 290,
    gap: 10,
  },
});
