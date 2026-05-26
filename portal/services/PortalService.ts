import { apiClient } from '@/shared/api/apiClient';
import type { 
  UserMenuResponse, 
  DashboardStats, 
  LazyLeaveRequestRow,
  LazySalaryRecordRow,
  LazyAttendanceRow
} from '@/types/portalApi';
import type { PagedResponse } from '@/types/hr';

export class PortalService {
  /**
   * Get full menu + permission payload
   */
  static async getMenu(forceRebuild = false) {
    return apiClient.get<UserMenuResponse>(`/api/portal/menu?forceRebuild=${forceRebuild}`);
  }

  /**
   * Check a single page permission
   */
  static async checkPermission(itemKey: string, perm: string) {
    return apiClient.get<boolean>(`/api/portal/can/${itemKey}/${perm}`);
  }

  /**
   * Check UI element visibility
   */
  static async canSeeUi(itemKey: string, elementKey: string) {
    return apiClient.get<boolean>(`/api/portal/ui/${itemKey}/${elementKey}`);
  }

  /**
   * Get visible columns for a table
   */
  static async getVisibleColumns(tableKey: string) {
    return apiClient.get<Record<string, boolean>>(`/api/portal/columns/${tableKey}`);
  }

  /**
   * Get row filter type for a table
   */
  static async getRowFilter(itemKey: string, tableKey: string) {
    return apiClient.get<string>(`/api/portal/row-filter/${itemKey}/${tableKey}`);
  }

  /**
   * Dashboard Stats
   */
  static async getDashboardStats(companyId?: number) {
    const url = companyId ? `/api/portal/dashboard?companyId=${companyId}` : '/api/portal/dashboard';
    return apiClient.get<DashboardStats>(url);
  }

  /**
   * Lazy Leave Requests
   */
  static async getLazyLeaveRequests(params: { lastId?: number; pageSize?: number; status?: string; employeeId?: number } = {}) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());
    if (params.status) query.append('status', params.status);
    if (params.employeeId) query.append('employeeId', params.employeeId.toString());

    return apiClient.get<PagedResponse<LazyLeaveRequestRow>>(`/api/portal/lazy/leave-requests?${query.toString()}`);
  }

  /**
   * Lazy Salary Records
   */
  static async getLazySalaryRecords(year: number, month: number, params: { lastId?: number; pageSize?: number; departmentId?: number } = {}) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());
    if (params.departmentId) query.append('departmentId', params.departmentId.toString());

    return apiClient.get<PagedResponse<LazySalaryRecordRow>>(`/api/portal/lazy/salary-records/${year}/${month}?${query.toString()}`);
  }
}
