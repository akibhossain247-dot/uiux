import { MenuModule, PermMap } from '@/shared/api/menuApi';
import { PagedResponse } from './hr';

export interface UserMenuResponse {
  modules: MenuModule[];
  permMap: PermMap;
  fromCache: boolean;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  totalDepartments: number;
  pendingLeaves: number;
  attendanceToday: number;
  monthlyPayrollTotal: number;
}

export interface LazyLeaveRequestRow {
  requestId: number;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  status: string;
}

export interface LazySalaryRecordRow {
  salaryId: number;
  employeeName: string;
  netSalary: number;
  status: string;
}

export interface LazyAttendanceRow {
  attendanceId: number;
  employeeName: string;
  checkIn: string;
  checkOut?: string;
  status: string;
}
