// ============================================================
// DROPDOWN OPTIONS - Separate from main component
// ============================================================

import { COMPANIES, DEPARTMENTS, DESIGNATIONS } from './mockData';

export interface SelectOption {
  value: string;
  label: string;
}

// Period Options
export const periodOptions: SelectOption[] = [
  { value: '', label: 'All Periods' },
  { value: '2026-05', label: 'May 2026' },
  { value: '2026-04', label: 'April 2026' },
  { value: '2026-03', label: 'March 2026' },
  { value: '2026-02', label: 'February 2026' },
  { value: '2026-01', label: 'January 2026' },
];

// Company Options - only companies that have employees
export const getCompanyOptions = (employeeCompanyIds: string[]): SelectOption[] => {
  const companiesWithEmployees = [...new Set(employeeCompanyIds)];
  const options: SelectOption[] = [{ value: '', label: 'All Companies' }];
  COMPANIES.filter(c => companiesWithEmployees.includes(c.id)).forEach(c => {
    options.push({ value: c.id, label: c.name });
  });
  return options;
};

// Department Options
export const getDeptOptions = (): SelectOption[] => {
  const options: SelectOption[] = [{ value: '', label: 'All Departments' }];
  DEPARTMENTS.forEach(d => {
    options.push({ value: d.id, label: d.name });
  });
  return options;
};

// Designation Options
export const getDesignationOptions = (): SelectOption[] => {
  const options: SelectOption[] = [{ value: '', label: 'All Designations' }];
  DESIGNATIONS.forEach(d => {
    options.push({ value: d.id, label: d.name });
  });
  return options;
};

// Status Options
export const statusOptions: SelectOption[] = [
  { value: '', label: 'All Status' },
  { value: 'Active', label: 'Active' },
  { value: 'On Site', label: 'On Site' },
  { value: 'Leave', label: 'On Leave' },
  { value: 'Probation', label: 'Probation' },
];