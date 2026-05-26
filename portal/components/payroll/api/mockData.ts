// ============================================================
// ENTERPRISE MOCK DATA - Payroll & HR Domain
// ============================================================

interface Employee {
  id: string;
  name: string;
  role: string;
  dept: string;
  companyId: string;
  status: 'Active' | 'Leave' | 'Terminated' | 'Onboarding';
  baseSalary: number;
  rates: {
    normalRate: number;
    otRate: number;
  };
}

export const COMPANIES = [
  { id: 'sunpower_holding', name: 'Sunpower Holdings Ltd' },
  { id: 'sunpower_construction', name: 'Sunpower Construction Pte Ltd' },
  { id: 'sunpower_tech', name: 'Sunpower Tech Solutions' },
  { id: 'sunpower_logistics', name: 'Sunpower Logistics Global' },
];

export const SISTER_COMPANIES = [
  { id: 'branch_sg', name: 'Singapore HQ' },
  { id: 'branch_my', name: 'Malaysia Branch' },
  { id: 'branch_th', name: 'Thailand Hub' },
  { id: 'branch_id', name: 'Indonesia Ops' },
];

export const DEPARTMENTS = [
  { id: 'it', name: 'Information Technology' },
  { id: 'hr', name: 'Human Resources' },
  { id: 'finance', name: 'Finance & Accounts' },
  { id: 'ops', name: 'Operations' },
  { id: 'sales', name: 'Sales & Marketing' },
  { id: 'engineering', name: 'Engineering' },
];

export const DESIGNATIONS = [
  { id: 'mgr', name: 'Manager' },
  { id: 'sr_eng', name: 'Senior Engineer' },
  { id: 'jr_eng', name: 'Junior Engineer' },
  { id: 'lead', name: 'Team Lead' },
  { id: 'exec', name: 'Executive' },
  { id: 'dir', name: 'Director' },
];

// Generate 200 Mock Employees
export const EMPLOYEES: Employee[] = Array.from({ length: 200 }).map((_, i) => ({
  id: `SPW-${202400 + i}`,
  name: [
    'Chris Peterson', 'Sarah Tan', 'Mohamed Ali', 'Elena Rodriguez', 'John Doe', 
    'Jane Smith', 'Michael Wong', 'David Lee', 'Rachel Lim', 'Kevin Ng',
    'Jessica Chen', 'Robert Taylor', 'Linda Brown', 'William Davies', 'Karen Evans'
  ][i % 15],
  role: DESIGNATIONS[i % DESIGNATIONS.length].name,
  dept: DEPARTMENTS[i % DEPARTMENTS.length].name,
  companyId: COMPANIES[i % COMPANIES.length].id,
  status: i % 12 === 0 ? 'Leave' : 'Active',
  baseSalary: 3500 + (i % 20) * 200,
  rates: {
    normalRate: 20 + (i % 10),
    otRate: 30 + (i % 10) * 1.5,
  }
}));

export const MOCK_ATTENDANCE: Record<string, { otNormalHours: number; otPublicHours: number; lates: number }> = {};
EMPLOYEES.forEach(emp => {
  MOCK_ATTENDANCE[emp.id] = {
    otNormalHours: Math.floor(Math.random() * 20),
    otPublicHours: Math.floor(Math.random() * 8),
    lates: Math.floor(Math.random() * 3),
  };
});

export const MOCK_ALLOWANCES: Record<string, { monthlyAllowance: number; transportAllowance: number; mealAllowance: number }> = {};
EMPLOYEES.forEach(emp => {
  MOCK_ALLOWANCES[emp.id] = {
    monthlyAllowance: 200 + (Math.random() * 300),
    transportAllowance: 100 + (Math.random() * 100),
    mealAllowance: 50 + (Math.random() * 50),
  };
});

export const MOCK_LOAN_MAP: Record<string, { loanDeduction: number; advanceRecovery: number; outstanding: number }> = {};
EMPLOYEES.forEach(emp => {
  MOCK_LOAN_MAP[emp.id] = {
    loanDeduction: Math.random() > 0.8 ? 500 : 0,
    advanceRecovery: Math.random() > 0.9 ? 200 : 0,
    outstanding: Math.random() > 0.8 ? 4500 : 0,
  };
});

export const MOCK_ARREARS = [
  { id: 'ARR-101', employeeId: EMPLOYEES[0].id, head: 'OT Pay', forMonth: 'Apr 2026', amount: 450, remaining: 450, rollovers: 1, status: 'pending', type: 'earning' },
  { id: 'ARR-102', employeeId: EMPLOYEES[5].id, head: 'Allowance', forMonth: 'Mar 2026', amount: 200, remaining: 100, rollovers: 2, status: 'rolled', type: 'earning' },
  { id: 'ARR-103', employeeId: EMPLOYEES[12].id, head: 'Unpaid Leave', forMonth: 'Apr 2026', amount: 320, remaining: 320, rollovers: 0, status: 'pending', type: 'deduction' },
];

export const MOCK_LOANS = [
  { id: 'L-2001', employeeId: EMPLOYEES[2].id, type: 'Personal Loan', originalAmount: 5000, outstanding: 2500, monthly: 500, status: 'active' },
  { id: 'L-2002', employeeId: EMPLOYEES[18].id, type: 'Laptop Purchase', originalAmount: 2400, outstanding: 400, monthly: 200, status: 'active' },
  { id: 'L-2003', employeeId: EMPLOYEES[45].id, type: 'Emergency Advance', originalAmount: 1000, outstanding: 0, monthly: 1000, status: 'closed' },
];

export const RUN_HISTORY = [
  { id: 'RUN-90821', period: 'May 2026', employees: 524, gross: 2450000, net: 1980000, status: 'Completed', runAt: '2026-05-12 14:30' },
  { id: 'RUN-90815', period: 'Apr 2026', employees: 518, gross: 2380000, net: 1920000, status: 'Completed', runAt: '2026-04-10 10:15' },
  { id: 'RUN-90792', period: 'Mar 2026', employees: 512, gross: 2350000, net: 1890000, status: 'Completed', runAt: '2026-03-11 16:45' },
];

export const SLIP_HISTORY = EMPLOYEES.slice(0, 50).map(e => ({
  id: e.id,
  name: e.name,
  email: `${e.name.toLowerCase().replace(' ', '.')}@sunpower.com`,
  status: Math.random() > 0.1 ? 'delivered' : 'failed',
  method: Math.random() > 0.5 ? 'email' : 'system',
  sentAt: '2026-05-14 09:00'
}));

export const CHART_TREND = [
  { month: 'Jan', gross: 2200000, net: 1750000 },
  { month: 'Feb', gross: 2150000, net: 1700000 },
  { month: 'Mar', gross: 2350000, net: 1890000 },
  { month: 'Apr', gross: 2380000, net: 1920000 },
  { month: 'May', gross: 2450000, net: 1980000 },
];

export const DEPT_COSTING = DEPARTMENTS.map(d => ({
  name: d.name,
  cost: 250000 + (Math.random() * 500000),
  headcount: 20 + Math.floor(Math.random() * 60)
}));

export const ACCOUNT_LINKS = [
  { id: 'xero', provider: 'Xero', status: 'connected', lastSync: '2026-05-19 18:42', autoSync: true },
  { id: 'sap', provider: 'SAP BusinessOne', status: 'connected', lastSync: '2026-05-20 09:15', autoSync: true },
  { id: 'quickbooks', provider: 'QuickBooks', status: 'disconnected', lastSync: '—', autoSync: false },
];
