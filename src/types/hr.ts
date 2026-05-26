export interface EmployeeListDto {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  department: string;
  position: string;
  status: string;
  isActive: boolean;
  joinDate: string;
}

export interface EmployeeRecord extends EmployeeListDto {
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  bankName: string;
  bankAccount: string;
  baseSalary: number;
}

export interface CreateEmployeeRequest {
  fullName: string;
  employeeCode: string;
  departmentId: number;
  positionId: number;
  email: string;
  phone: string;
  joinDate: string;
  baseSalary: number;
}

export interface UpdateEmployeeStatusRequest {
  newStatus: string;
  reason: string;
  effectiveDate: string;
}

export interface PositionRecord {
  positionId: number;
  title: string;
  departmentId: number;
}

export interface PagedResponse<T> {
  items: T[];
  hasNextPage: boolean;
  nextCursor: number | string | null;
  pageSize: number;
  returnedCount: number;
}
