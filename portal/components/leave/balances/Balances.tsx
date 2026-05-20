import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { Employee, LeaveBalance } from '../types';
import CarryForwardPanel from './CarryForwardPanel';
import CountryEntitlement from './CountryEntitlement';
import EmployeeLedger from './EmployeeLedger';
import LeaveTypeSummary from './LeaveTypeSummary';

export default function Balances({ employees, balances }: { employees: Employee[]; balances: LeaveBalance[] }) {
  const { width } = useWindowDimensions();
  const stacked = width < 1080;
  return (
    <View style={styles.screen}>
      <LeaveTypeSummary balances={balances} />
      <View style={[styles.grid, { flexDirection: stacked ? 'column' : 'row' }]}>
        <EmployeeLedger employees={employees} balances={balances} />
        <View style={styles.side}>
          <CarryForwardPanel employees={employees} balances={balances} />
          <CountryEntitlement />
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
  side: {
    flex: 0.8,
    minWidth: 300,
    gap: 10,
  },
});
