import { useMemo } from 'react';
import type { LeaveRequest, LeaveRole } from '../types';
import { roleCanSeeRequest } from '../utils/leaveLogic';

export function useApprovalQueue(role: LeaveRole, requests: LeaveRequest[]) {
  return useMemo(() => requests.filter(request => roleCanSeeRequest(role, request)), [requests, role]);
}
