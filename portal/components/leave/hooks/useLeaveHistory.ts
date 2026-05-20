import { useMemo } from 'react';
import type { LeaveRequest } from '../types';

export function useLeaveHistory(employeeId: string, requests: LeaveRequest[], page = 1, pageSize = 8) {
  return useMemo(() => {
    const rows = requests.filter(request => request.employeeId === employeeId);
    const start = (page - 1) * pageSize;
    return {
      rows: rows.slice(start, start + pageSize),
      total: rows.length,
      page,
      pageSize,
    };
  }, [employeeId, page, pageSize, requests]);
}
