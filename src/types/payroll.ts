import { PagedResponse } from './hr';

export interface SalaryRecord {
  salaryId: number;
  employeeId: number;
  employeeName: string;
  salaryMonth: number;
  salaryYear: number;
  baseSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: string;
  paymentDate?: string;
}

export interface RunPayrollRequest {
  employeeId: number;
  salaryMonth: number;
  salaryYear: number;
}

export interface BatchPayrollRequest {
  tenantId?: number;
  departmentId?: number;
  salaryMonth: number;
  salaryYear: number;
}

export interface BatchPayrollResult {
  employeeId: number;
  employeeName: string;
  salaryId?: number;
  status: 'Success' | 'Failed';
  message?: string;
}

export interface ApproveBatchRequest {
  salaryMonth: number;
  salaryYear: number;
  paymentDate: string;
}

export interface ArrearEntry {
  arrearId: number;
  employeeId: number;
  employeeName: string;
  amount: number;
  reason: string;
  arrearMonth: number;
  arrearYear: number;
  status: string;
}

export interface CreateArrearRequest {
  tenantId?: number;
  employeeId: number;
  amount: number;
  reason: string;
  arrearMonth: number;
  arrearYear: number;
}
