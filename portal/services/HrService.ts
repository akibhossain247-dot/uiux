import { apiClient } from '@/shared/api/apiClient';
import type { 
  EmployeeListDto, 
  EmployeeRecord, 
  CreateEmployeeRequest, 
  UpdateEmployeeStatusRequest,
  PositionRecord,
  PagedResponse
} from '@/types/hr';

export class HrService {
  /**
   * List employees with keyset pagination
   */
  static async getEmployees(params: {
    lastId?: number;
    pageSize?: number;
    search?: string;
    deptId?: number;
    branchId?: number;
    status?: string;
  }) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());
    if (params.search) query.append('search', params.search);
    if (params.deptId) query.append('deptId', params.deptId.toString());
    if (params.branchId) query.append('branchId', params.branchId.toString());
    if (params.status) query.append('status', params.status);

    return apiClient.get<PagedResponse<EmployeeListDto>>(`/api/hr/employees?${query.toString()}`);
  }

  /**
   * Get employee by ID
   */
  static async getEmployeeById(employeeId: number) {
    return apiClient.get<EmployeeRecord>(`/api/hr/employees/${employeeId}`);
  }

  /**
   * Create new employee
   */
  static async createEmployee(req: CreateEmployeeRequest) {
    return apiClient.post<number>('/api/hr/employees', req);
  }

  /**
   * Update employee status
   */
  static async updateStatus(employeeId: number, req: UpdateEmployeeStatusRequest) {
    return apiClient.patch<void>(`/api/hr/employees/${employeeId}/status`, req);
  }

  /**
   * Toggle employee active status
   */
  static async toggleActive(employeeId: number, isActive: boolean) {
    return apiClient.patch<void>(`/api/hr/employees/${employeeId}/toggle-active?isActive=${isActive}`);
  }

  /**
   * Bulk toggle employees active status
   */
  static async bulkToggle(employeeIds: number[], isActive: boolean) {
    return apiClient.post<number>('/api/hr/employees/bulk-toggle', { employeeIds, isActive });
  }

  /**
   * Soft delete employee
   */
  static async deleteEmployee(employeeId: number) {
    return apiClient.delete<void>(`/api/hr/employees/${employeeId}`);
  }

  /**
   * Get positions
   */
  static async getPositions(companyId?: number) {
    const url = companyId ? `/api/hr/positions?companyId=${companyId}` : '/api/hr/positions';
    return apiClient.get<PositionRecord[]>(url);
  }
}
