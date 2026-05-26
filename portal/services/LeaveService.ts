import { apiClient } from '@/shared/api/apiClient';
import type { 
  LeaveType, 
  LeaveBalance, 
  LeaveRequest, 
  SubmitLeaveRequest,
  ApproveLeaveRequest,
  RejectLeaveRequest
} from '@/types/leave';
import type { PagedResponse } from '@/types/hr';

export class LeaveService {
  /**
   * Get all active leave types for the tenant
   */
  static async getLeaveTypes() {
    return apiClient.get<LeaveType[]>('/api/leave/types');
  }

  /**
   * Get leave balances for an employee
   */
  static async getEmployeeBalances(employeeId: number, year?: number) {
    const url = year ? `/api/leave/balances/${employeeId}?year=${year}` : `/api/leave/balances/${employeeId}`;
    return apiClient.get<LeaveBalance[]>(url);
  }

  /**
   * Submit a leave request
   */
  static async submitLeaveRequest(req: SubmitLeaveRequest) {
    return apiClient.post<number>('/api/leave/requests', req);
  }

  /**
   * Get a leave request by ID
   */
  static async getLeaveRequestById(id: number) {
    return apiClient.get<LeaveRequest>(`/api/leave/requests/${id}`);
  }

  /**
   * List leave requests (Paginated)
   */
  static async listLeaveRequests(params: { status?: string; lastId?: number; pageSize?: number } = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<LeaveRequest>>(`/api/leave/requests?${query.toString()}`);
  }

  /**
   * Get leave requests for a specific employee
   */
  static async getEmployeeLeaveRequests(employeeId: number, params: { lastId?: number; pageSize?: number } = {}) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<LeaveRequest>>(`/api/leave/requests/employee/${employeeId}?${query.toString()}`);
  }

  /**
   * Approve a leave request
   */
  static async approveLeaveRequest(id: number, req: ApproveLeaveRequest = {}) {
    return apiClient.post<string>(`/api/leave/requests/${id}/approve`, req);
  }

  /**
   * Reject a leave request
   */
  static async rejectLeaveRequest(id: number, req: RejectLeaveRequest) {
    return apiClient.post<void>(`/api/leave/requests/${id}/reject`, req);
  }
}
