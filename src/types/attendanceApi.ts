import { PagedResponse } from './hr';

export interface AttendanceRecord {
  attendanceId: number;
  employeeId: number;
  employeeName: string;
  checkInTime: string;
  checkOutTime?: string;
  totalSeconds: number;
  status: string;
  fraudScore: number;
  isApproved: boolean;
}

export interface CheckInRequest {
  tenantId?: number;
  employeeId: number;
  latitude: number;
  longitude: number;
  deviceId: string;
  biometricScore?: number;
}

export interface CheckOutRequest {
  attendanceId: number;
  latitude: number;
  longitude: number;
}

export interface MonthlySummary {
  employeeId: number;
  year: number;
  month: number;
  totalPresent: number;
  totalLate: number;
  totalOvertime: number;
  totalWorkSeconds: number;
}

export interface OfficeLocation {
  locationId: number;
  locationName: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
}

export interface BulkApproveRequest {
  attendanceIds: number[];
}
