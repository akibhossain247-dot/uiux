// ============================================================
// PAYROLL TYPES - TypeScript type definitions for payroll
// ============================================================

// Company & Organization Types
export interface Company {
  id: string;
  name: string;
  country: string;
  reg: string;
  industry: string;
  count: number;
}

export interface SisterCompany {
  id: string;
  name: string;
  parentId: string;
  country: string;
}

export interface Department {
  id: string;
  companyId: string;
  name: string;
}

export interface Designation {
  id: string;
  deptId: string;
  name: string;
  level: 'junior' | 'mid' | 'senior' | 'lead' | 'manager';
}

// Employee Types
export interface EmployeeRate {
  normalRate: number;
  otRate: number;
  phSundayRate: number;
  workingHoursPerDay: number;
  workingDaysPerMonth: number;
}

export interface Employee {
  id: string;
  name: string;
  dept: string;
  deptId: string;
  designationId: string;
  role: string;
  companyId: string;
  sisterCompanyId: string;
  country: string;
  dob: string;
  joinDate: string;
  baseSalary: number;
  status: 'Active' | 'On Site' | 'Leave' | 'Probation';
  paymentMode: 'GIRO' | 'PayNow' | 'Cash' | 'Cheque' | 'Bank Transfer';
  bankName: string;
  email: string;
  rates: EmployeeRate;
}

// Attendance & Payroll Input Types
export interface AttendanceData {
  workingDays: number;
  workingHours: number;
  otNormalHours: number;
  otSatHours: number;
  sunPhHours: number;
  presentDays: number;
  absentDays: number;
  attendanceRate: number;
}

export interface LoanData {
  loanDeduction: number;
  advanceRecovery: number;
}

export interface AllowanceData {
  monthlyAllowance: number;
  transportAllowance: number;
  mealAllowance: number;
}

export interface PayrollInput {
  workingDays: number;
  workingHours: number;
  otNormalHours: number;
  otSatHours: number;
  sunPhHours: number;
  monthlyAllowance: number;
  transportAllowance: number;
  mealAllowance: number;
  loanDeduction: number;
  advanceRecovery: number;
  mcPay: number;
  bonusAmount: number;
  otherDeductions: number;
  arrearsAdjustments: number;
}

// Payroll Calculation Result Types
export interface PayrollCalculation {
  basicPay: number;
  otNormalPay: number;
  otSatPay: number;
  sunPhPay: number;
  grossSalary: number;
  cpfEmployee: number;
  cpfEmployer: number;
  sdl: number;
  totalDeductions: number;
  netPay: number;
  firstHalf: number;
  secondHalf: number;
  totalEmployerCost: number;
}

export interface PayrollRecord {
  emp: Employee;
  input: PayrollInput;
  calc: PayrollCalculation;
}

// Arrears Types
export interface Arrear {
  id: string;
  employeeId: string;
  head: string;
  type: 'earning' | 'deduction';
  amount: number;
  remaining: number;
  settled: number;
  forMonth: string;
  status: 'pending' | 'processing' | 'rolled' | 'settled';
  reason: string;
  rollovers: number;
}

// Loans Types
export interface Loan {
  id: string;
  employeeId: string;
  type: 'Staff Loan' | 'Salary Advance' | 'Equipment Loan' | 'Emergency Advance';
  originalAmount: number;
  outstanding: number;
  monthly: number;
  status: 'active' | 'overdue' | 'completed';
  nextDue: string;
  purpose: string;
}

// Run History Types
export interface RunHistory {
  id: string;
  period: string;
  runAt: string;
  runBy: string;
  employees: number;
  gross: number;
  net: number;
  cpf: number;
  sdl: number;
  status: 'paid' | 'draft';
}

// Salary Slip Types
export interface SlipHistory {
  id: string;
  employeeId: string;
  name: string;
  period: string;
  sentAt: string;
  email: string;
  method: 'Email';
  status: 'delivered' | 'failed' | 'pending';
}

// Chart Data Types
export interface ChartTrendData {
  month: string;
  gross: number;
  net: number;
  headcount: number;
}

export interface DepartmentData {
  name: string;
  gross: number;
  count: number;
}

export interface PaymentModeData {
  name: string;
  value: number;
}

// GL Entry Types
export interface GLEntry {
  code: string;
  name: string;
  debit: number;
  credit: number;
  status: 'ready' | 'posted';
}

// Payment Operation Types
export interface PaymentBatch {
  id: string;
  mode: 'GIRO' | 'PayNow' | 'Cash' | 'Cheque' | 'Bank Transfer';
  bankName: string;
  bankAccount: string;
  count: number;
  totalAmount: number;
  status: 'staged' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface StagedPayment {
  id: string;
  employeeId: string;
  name: string;
  amount: number;
  mode: 'GIRO' | 'PayNow' | 'Cash' | 'Cheque' | 'Bank Transfer';
  bankName: string;
  bankAccount: string;
  reference: string;
  status: 'pending' | 'ready' | 'sent';
}

// Filter Types
export interface PayrollFilters {
  companyId: string;
  sisterCompanyId: string;
  deptId: string;
  designationId: string;
  employeeId: string;
  status: string;
  search: string;
}

// Integration Types
export interface AccountLink {
  id: string;
  provider: 'Xero' | 'QuickBooks' | 'SAP' | 'Oracle' | 'Tally';
  lastSync: string;
  status: 'connected' | 'disconnected';
  autoSync: boolean;
}

// Design Tokens
export interface DesignTokens {
  canvas: string;
  surf: string;
  surfHover: string;
  border: string;
  borderLight: string;
  ink: string;
  body: string;
  hint: string;
  gold: string;
  goldDark: string;
  goldBg: string;
  goldBorder: string;
  green: string;
  greenBg: string;
  greenBorder: string;
  red: string;
  redBg: string;
  redBorder: string;
  blue: string;
  blueBg: string;
  blueBorder: string;
  teal: string;
  tealBg: string;
  tealBorder: string;
  purple: string;
  purpleBg: string;
  purpleBorder: string;
  orange: string;
  orangeBg: string;
  orangeBorder: string;
  dark: string;
  darkSurf: string;
  darkBorder: string;
  darkText: string;
  darkMuted: string;
}

// ============== APPROVAL SYSTEM TYPES ==============
export type ApprovalStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected';

export interface PayrollRunBatch {
  id: string;
  period: string;
  runAt: string;
  runBy: string;
  employeeIds: string[];
  employeeCount: number;
  totalGross: number;
  totalNet: number;
  totalCPF: number;
  status: ApprovalStatus;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  notes?: string;
}