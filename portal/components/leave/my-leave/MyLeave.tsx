import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { Employee, LeaveBalance, LeaveRequest } from '../types';
import LeaveApplicationForm from './LeaveApplicationForm';
import LeaveBalanceCard from './LeaveBalanceCard';
import LeaveCountryRules from './LeaveCountryRules';
import MyLeaveHistory from './MyLeaveHistory';
import { useCountryPolicy } from '../hooks/useCountryPolicy';

export default function MyLeave({
  employee,
  balance,
  requests,
  onSubmit,
}: {
  employee: Employee;
  balance: LeaveBalance;
  requests: LeaveRequest[];
  onSubmit: (request: LeaveRequest) => void;
}) {
  const { width } = useWindowDimensions();
  const stacked = width < 1020;
  const policy = useCountryPolicy(employee.countryCode);
  return (
    <View style={styles.screen}>
      <View style={[styles.grid, { flexDirection: stacked ? 'column' : 'row' }]}>
        <View style={styles.main}>
          <LeaveApplicationForm employee={employee} balance={balance} onSubmit={onSubmit} />
          <MyLeaveHistory employee={employee} requests={requests} />
        </View>
        <View style={[styles.side, { width: stacked ? '100%' : 360 }]}> 
          <LeaveBalanceCard employee={employee} balance={balance} />
          <LeaveCountryRules policy={policy} />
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
  },
  main: {
    flex: 2,
    gap: 10,
    minWidth: 0,
  },
  side: {
    flex: 1,
    minWidth: 290,
    maxWidth: 420,
  },
});
