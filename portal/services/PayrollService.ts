import { apiClient } from '@/shared/api/apiClient';
import type { 
  SalaryRecord, 
  RunPayrollRequest, 
  BatchPayrollRequest, 
  BatchPayrollResult,
  ApproveBatchRequest,
  ArrearEntry,
  CreateArrearRequest
} from '@/types/payroll';
import type { PagedResponse } from '@/types/hr';

export class PayrollService {
  /**
   * Calculate salary for a single employee
   */
  static async calculateSalary(req: RunPayrollRequest) {
    return apiClient.post<number>('/api/payroll/calculate', req);
  }

  /**
   * Run batch payroll
   */
  static async runBatchPayroll(req: BatchPayrollRequest) {
    return apiClient.post<BatchPayrollResult[]>('/api/payroll/batch', req);
  }

  /**
   * Approve payroll batch
   */
  static async approveBatch(req: ApproveBatchRequest) {
    return apiClient.post<void>('/api/payroll/batch/approve', req);
  }

  /**
   * Get salary record by ID
   */
  static async getSalaryById(id: number) {
    return apiClient.get<SalaryRecord>(`/api/payroll/salary/${id}`);
  }

  /**
   * Get employee salary history
   */
  static async getEmployeeSalaryHistory(employeeId: number, params: { lastId?: number; pageSize?: number } = {}) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<SalaryRecord>>(`/api/payroll/salary/employee/${employeeId}?${query.toString()}`);
  }

  /**
   * Get monthly salary list
   */
  static async getMonthSalaries(year: number, month: number, params: { lastId?: number; pageSize?: number } = {}) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<SalaryRecord>>(`/api/payroll/salary/month/${year}/${month}?${query.toString()}`);
  }

  /**
   * Create an arrear entry
   */
  static async createArrear(req: CreateArrearRequest) {
    return apiClient.post<number>('/api/payroll/arrears', req);
  }

  /**
   * Get arrears for an employee
   */
  static async getEmployeeArrears(employeeId: number) {
    return apiClient.get<ArrearEntry[]>(`/api/payroll/arrears/employee/${employeeId}`);
  }

  /**
   * Get all tenant arrears (Paginated)
   */
  static async getTenantArrears(params: { lastId?: number; pageSize?: number } = {}) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<ArrearEntry>>(`/api/payroll/arrears?${query.toString()}`);
  }
}
