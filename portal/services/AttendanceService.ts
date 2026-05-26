import { apiClient } from '@/shared/api/apiClient';
import type { 
  AttendanceRecord, 
  CheckInRequest, 
  CheckOutRequest, 
  MonthlySummary,
  OfficeLocation,
  BulkApproveRequest
} from '@/types/attendanceApi';
import type { PagedResponse } from '@/types/hr';

export class AttendanceService {
  /**
   * GPS check-in
   */
  static async checkIn(req: CheckInRequest) {
    return apiClient.post<number>('/api/attendance/checkin', req);
  }

  /**
   * GPS check-out
   */
  static async checkOut(req: CheckOutRequest) {
    return apiClient.post<void>('/api/attendance/checkout', req);
  }

  /**
   * Get attendance record by ID
   */
  static async getAttendanceById(id: number) {
    return apiClient.get<AttendanceRecord>(`/api/attendance/${id}`);
  }

  /**
   * Get today's attendance record for an employee
   */
  static async getTodayRecord(employeeId: number) {
    return apiClient.get<AttendanceRecord | null>(`/api/attendance/today/${employeeId}`);
  }

  /**
   * List attendance records (Paginated)
   */
  static async listAttendanceRecords(params: { 
    lastId?: number; 
    pageSize?: number;
    fromDate?: string;
    toDate?: string;
    employeeId?: number;
  } = {}) {
    const query = new URLSearchParams();
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());
    if (params.fromDate) query.append('fromDate', params.fromDate);
    if (params.toDate) query.append('toDate', params.toDate);
    if (params.employeeId) query.append('employeeId', params.employeeId.toString());

    return apiClient.get<PagedResponse<AttendanceRecord>>(`/api/attendance?${query.toString()}`);
  }

  /**
   * Monthly timesheet summary
   */
  static async getMonthlySummary(employeeId: number, year: number, month: number) {
    return apiClient.get<MonthlySummary>(`/api/attendance/summary/${employeeId}/${year}/${month}`);
  }

  /**
   * Bulk approve attendance records
   */
  static async bulkApprove(attendanceIds: number[]) {
    return apiClient.post<number>('/api/attendance/bulk-approve', { attendanceIds });
  }

  /**
   * Get office locations
   */
  static async getLocations() {
    return apiClient.get<OfficeLocation[]>('/api/attendance/locations');
  }
}
