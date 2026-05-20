export type LeaveRole = 'Employee' | 'Supervisor' | 'HR Manager' | 'Admin' | 'Super Admin';

export type LeaveType = 'annual' | 'medical' | 'unpaid';

export type LeaveStatus =
  | 'pending_supervisor'
  | 'pending_hr'
  | 'pending_admin'
  | 'approved'
  | 'rejected';

export interface CountryPolicy {
  code: string;
  name: string;
  advCap: number;
  maxDedPct: number;
  maxTen: number;
  interestFree: boolean;
  annual: number;
  medical: number;
  unpaid: number;
  legalRef: string;
  tags: string[];
  leaveTypeNames: Record<LeaveType, string>;
  specialLeaveExamples: string[];
  policyText: string;
}

export interface Employee {
  id: string;
  name: string;
  countryCode: string;
  department: string;
  designation: string;
  status: 'Active' | 'Probation' | 'Notice';
  role: LeaveRole;
  supervisorId?: string;
  tenure: number;
  avatarTone: string;
}

export interface LeaveBalance {
  employeeId: string;
  annualUsed: number;
  medicalUsed: number;
  unpaidUsed: number;
  carryForward: number;
  carryForwardExpiry: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: LeaveType;
  requestedDays: number;
  from: string;
  to: string;
  countryCode: string;
  status: LeaveStatus;
  stage: 1 | 2 | 3;
  reason: string;
  rejectReason?: string;
  submittedAt: string;
  updatedAt: string;
  approvalChain: {
    supervisorId: string;
    hrId: string;
    adminId: string;
  };
}

export interface AuditEvent {
  id: string;
  actorRole: LeaveRole;
  actorName: string;
  action: string;
  reason: string;
  timestamp: string;
}

export interface EmployeeFilters {
  query?: string;
  countryCode?: string;
  department?: string;
  designation?: string;
  status?: string;
}
