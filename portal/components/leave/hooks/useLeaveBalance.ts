import { useMemo } from 'react';
import { EMPLOYEES } from '../data';
import type { LeaveBalance, LeaveType } from '../types';
import { calculateEntitlement, getRemainingDays } from '../utils/leaveLogic';

export function useLeaveBalance(employeeId: string, countryCode: string, balances: LeaveBalance[]) {
  return useMemo(() => {
    const employee = EMPLOYEES.find(item => item.id === employeeId) || EMPLOYEES[0];
    const balance = balances.find(item => item.employeeId === employeeId) || balances[0];
    const remaining = (leaveType: LeaveType) => getRemainingDays({ ...employee, countryCode }, balance, leaveType);
    return {
      balance,
      annualAllowed: calculateEntitlement(countryCode, employee.tenure, 'annual'),
      medicalAllowed: calculateEntitlement(countryCode, employee.tenure, 'medical'),
      unpaidAllowed: calculateEntitlement(countryCode, employee.tenure, 'unpaid'),
      annualRemaining: remaining('annual'),
      medicalRemaining: remaining('medical'),
      unpaidRemaining: remaining('unpaid'),
      remaining,
    };
  }, [balances, countryCode, employeeId]);
}
