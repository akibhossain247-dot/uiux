import { PagedResponse } from './hr';

export interface LeaveType {
  leaveTypeId: number;
  leaveTypeName: string;
  isPaid: boolean;
  carryForwardDays: number;
}

export interface LeaveBalance {
  leaveTypeId: number;
  leaveTypeName: string;
  totalDays: number;
  usedDays: number;
  pendingDays: number;
  availableDays: number;
}

export interface LeaveRequest {
  requestId: number;
  employeeId: number;
  employeeName: string;
  leaveTypeId: number;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  status: string;
  appliedAt: string;
}

export interface SubmitLeaveRequest {
  tenantId?: number;
  employeeId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface ApproveLeaveRequest {
  remarks?: string;
}

export interface RejectLeaveRequest {
  reason: string;
}
