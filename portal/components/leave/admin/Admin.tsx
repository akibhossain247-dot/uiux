import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { AuditEvent, Employee } from '../types';
import AuditLog from './AuditLog';
import BulkAdjustment from './BulkAdjustment';
import EmployeeSearch from './EmployeeSearch';
import PolicyManager from './PolicyManager';

export default function Admin({ employees, auditEvents }: { employees: Employee[]; auditEvents: AuditEvent[] }) {
  const { width } = useWindowDimensions();
  const stacked = width < 1080;
  return (
    <View style={[styles.grid, { flexDirection: stacked ? 'column' : 'row' }]}>
      <View style={styles.side}>
        <EmployeeSearch employees={employees} />
        <PolicyManager />
        <BulkAdjustment />
      </View>
      <AuditLog events={auditEvents} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 10,
    alignItems: 'stretch',
  },
  side: {
    flex: 0.9,
    minWidth: 310,
    gap: 10,
  },
});
