import { useMemo } from 'react';
import type { Employee, EmployeeFilters } from '../types';

export function useEmployeeSearch(employees: Employee[], filters: EmployeeFilters) {
  return useMemo(() => {
    const query = (filters.query || '').trim().toLowerCase();
    return employees.filter(employee => {
      const text = `${employee.name} ${employee.countryCode} ${employee.department} ${employee.designation} ${employee.status}`.toLowerCase();
      if (query && !text.includes(query)) return false;
      if (filters.countryCode && filters.countryCode !== 'ALL' && employee.countryCode !== filters.countryCode) return false;
      if (filters.department && filters.department !== 'ALL' && employee.department !== filters.department) return false;
      if (filters.designation && filters.designation !== 'ALL' && employee.designation !== filters.designation) return false;
      if (filters.status && filters.status !== 'ALL' && employee.status !== filters.status) return false;
      return true;
    });
  }, [employees, filters]);
}
