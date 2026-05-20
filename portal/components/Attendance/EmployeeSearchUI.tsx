// ─────────────────────────────────────────────────────────────────────────────
// useEmployeeSearch.ts — High-Performance Employee Search Engine v2
// Multi-dimensional: Name · Country · Dept · Designation · Status · Project
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useMemo, useCallback } from 'react';
import { Employee } from '../../../src/types/attendance';

export interface SearchFilters {
  query: string;
  country: string;
  department: string;
  designation: string;
  status: string;
  company: string;
  project: string;
  branch: string;
}

export const INITIAL_FILTERS: SearchFilters = {
  query: '',
  country: 'All Countries',
  department: 'All Departments',
  designation: 'All Designations',
  status: 'All Statuses',
  company: 'All Companies',
  project: 'All Projects',
  branch: 'All Branches',
};

export function useEmployeeSearch(initialEmployees: Employee[]) {
  const [employees] = useState<Employee[]>(initialEmployees);
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState<keyof Employee | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const resetFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const updateFilter = useCallback(<K extends keyof SearchFilters>(key: K, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleSort = useCallback((key: keyof Employee) => {
    setSortBy(prev => { if (prev === key) { setSortAsc(a => !a); return key; } setSortAsc(true); return key; });
  }, []);

  // ─── Filtered + sorted employees ─────────────────────────────────────────
  const filteredEmployees = useMemo(() => {
    let result = employees.filter(emp => {
      if (filters.query) {
        const q = filters.query.toLowerCase();
        if (!(emp.name.toLowerCase().includes(q) || emp.id.toLowerCase().includes(q) || emp.designation.toLowerCase().includes(q))) return false;
      }
      if (filters.country !== 'All Countries' && emp.country !== filters.country) return false;
      if (filters.department !== 'All Departments' && emp.department !== filters.department) return false;
      if (filters.designation !== 'All Designations' && emp.designation !== filters.designation) return false;
      if (filters.status !== 'All Statuses' && emp.status !== filters.status) return false;
      if (filters.company !== 'All Companies' && emp.company !== filters.company) return false;
      if (filters.project !== 'All Projects' && emp.project !== filters.project) return false;
      if (filters.branch !== 'All Branches' && emp.branch !== filters.branch) return false;
      return true;
    });

    if (sortBy) {
      result = [...result].sort((a, b) => {
        const av = String(a[sortBy] ?? '');
        const bv = String(b[sortBy] ?? '');
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    return result;
  }, [employees, filters, sortBy, sortAsc]);

  // ─── Dynamic metadata for filter dropdowns ────────────────────────────────
  const metadata = useMemo(() => ({
    countries: ['All Countries', ...new Set(employees.map(e => e.country))].sort(),
    departments: ['All Departments', ...new Set(employees.map(e => e.department))].sort(),
    designations: ['All Designations', ...new Set(employees.map(e => e.designation))].sort(),
    statuses: ['All Statuses', 'Present', 'Late', 'Absent', 'Overtime', 'Half Day', 'WFH', 'On Leave'],
    companies: ['All Companies', ...new Set(employees.map(e => e.company))].sort(),
    projects: ['All Projects', ...new Set(employees.map(e => e.project))].sort(),
    branches: ['All Branches', ...new Set(employees.map(e => e.branch))].sort(),
  }), [employees]);

  // ─── KPI summary ─────────────────────────────────────────────────────────
  const summary = useMemo(() => ({
    total: filteredEmployees.length,
    present: filteredEmployees.filter(e => e.status === 'Present').length,
    absent: filteredEmployees.filter(e => e.status === 'Absent').length,
    late: filteredEmployees.filter(e => e.status === 'Late').length,
    overtime: filteredEmployees.filter(e => e.status === 'Overtime').length,
    wfh: filteredEmployees.filter(e => e.status === 'WFH').length,
    onLeave: filteredEmployees.filter(e => e.status === 'On Leave').length,
    attendanceRate: filteredEmployees.length > 0
      ? Math.round((filteredEmployees.filter(e => e.status !== 'Absent').length / filteredEmployees.length) * 100)
      : 0,
  }), [filteredEmployees]);

  const hasActiveFilters = useMemo(() =>
    Object.entries(filters).some(([k, v]) => k !== 'query' && v !== INITIAL_FILTERS[k as keyof SearchFilters])
    || filters.query !== '',
    [filters]);

  return {
    filters, updateFilter, resetFilters,
    filteredEmployees, metadata, summary,
    totalCount: employees.length, filteredCount: filteredEmployees.length,
    hasActiveFilters, sortBy, sortAsc, toggleSort,
  };
}