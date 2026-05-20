import { BALANCES, COUNTRIES, EMPLOYEES } from '../data';
import type { Employee, LeaveBalance, LeaveRequest, LeaveRole, LeaveStatus, LeaveType } from '../types';

export function getCountryPolicy(countryCode: string) {
  return COUNTRIES[countryCode] || COUNTRIES.SG;
}

export function calculateEntitlement(countryCode: string, tenure: number, leaveType: LeaveType) {
  const policy = getCountryPolicy(countryCode);
  if (leaveType === 'medical') return policy.medical;
  if (leaveType === 'unpaid') return policy.unpaid;
  const tenureBonus = tenure >= 5 ? 4 : tenure >= 3 ? 2 : 0;
  return Math.min(policy.annual + tenureBonus, policy.annual + policy.maxTen);
}

export function getRemainingDays(employee: Employee, balance: LeaveBalance, leaveType: LeaveType) {
  const entitlement = calculateEntitlement(employee.countryCode, employee.tenure, leaveType);
  if (leaveType === 'annual') return entitlement + balance.carryForward - balance.annualUsed;
  if (leaveType === 'medical') return entitlement - balance.medicalUsed;
  return entitlement - balance.unpaidUsed;
}

export function validateBalance(requested: number, remaining: number) {
  if (!requested || requested <= 0) return { ok: false, reason: 'Enter a valid leave duration.' };
  if (requested > remaining) return { ok: false, reason: `Insufficient balance. ${remaining} day(s) remaining.` };
  return { ok: true, reason: 'Balance check passed.' };
}

export function buildApprovalChain(_orgChart: Employee[], submitterId: string) {
  const submitter = EMPLOYEES.find(employee => employee.id === submitterId) || EMPLOYEES[0];
  return {
    supervisorId: submitter.supervisorId || 'EMP-010',
    hrId: 'EMP-012',
    adminId: 'EMP-099',
  };
}

export function nextApprovalStatus(status: LeaveStatus): LeaveStatus {
  if (status === 'pending_supervisor') return 'pending_hr';
  if (status === 'pending_hr') return 'pending_admin';
  if (status === 'pending_admin') return 'approved';
  return status;
}

export function statusLabel(status: LeaveStatus) {
  return status
    .replace('pending_', 'Pending ')
    .replace(/\b\w/g, char => char.toUpperCase());
}

export function roleCanSeeRequest(role: LeaveRole, request: LeaveRequest) {
  if (role === 'Super Admin') return true;
  if (role === 'Admin') return request.status === 'pending_admin' || request.status === 'approved' || request.status === 'rejected';
  if (role === 'HR Manager') return request.status === 'pending_hr' || request.status === 'pending_admin' || request.status === 'approved' || request.status === 'rejected';
  if (role === 'Supervisor') return request.status === 'pending_supervisor';
  return false;
}

export function balanceFor(employeeId: string) {
  return BALANCES.find(balance => balance.employeeId === employeeId) || BALANCES[0];
}

export function leaveTypeLabel(type: LeaveType) {
  if (type === 'annual') return 'Annual Leave';
  if (type === 'medical') return 'Medical Leave';
  return 'Unpaid Leave';
}

export function leaveTypeLabelByCountry(type: LeaveType, countryPolicy: { leaveTypeNames?: Record<LeaveType, string> }) {
  return countryPolicy.leaveTypeNames?.[type] ?? leaveTypeLabel(type);
}

export function validateLeaveRequest(requested: number, remaining: number, from: Date | null, to: Date | null) {
  if (!from || !to) return { ok: false, reason: 'Select a valid date range.' };
  if (from > to) return { ok: false, reason: 'From date cannot be after To date.' };
  if (!requested || requested <= 0) return { ok: false, reason: 'Enter a valid leave duration.' };
  if (requested > remaining) return { ok: false, reason: `Insufficient balance. ${remaining} day(s) remaining.` };
  return { ok: true, reason: 'Ready to submit.' };
}
