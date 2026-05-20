// ─────────────────────────────────────────────────────────────────────────────
// useEmployeeSearch.ts — High-Performance Employee Search Engine v3
// Multi-Dim Filtering · Sort · Pagination · Export · Branch · On-Leave
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useMemo, useCallback } from 'react';
import { Employee, EmployeeStatus } from '../../../src/types/attendance';

export interface SearchFilters {
  query: string;
  country: string;
  department: string;
  designation: string;
  status: string;
  company: string;
  project: string;
  branch: string;
  punchMethod: string;
  contractType: string;
  shiftPattern: string;
  fraudRisk: 'All' | 'Clean' | 'Suspicious' | 'Blocked';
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
  punchMethod: 'All Methods',
  contractType: 'All Contracts',
  shiftPattern: 'All Shifts',
  fraudRisk: 'All',
};

export type SortKey = keyof Employee | 'attendanceRate' | 'fraudScore' | 'biometricScore';

export function useEmployeeSearch(initialEmployees: Employee[]) {
  const [employees] = useState<Employee[]>(initialEmployees);
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  }, []);

  const updateFilter = useCallback(<K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  const toggleSort = useCallback((key: SortKey) => {
    setSortBy(prev => {
      if (prev === key) { setSortAsc(a => !a); return key; }
      setSortAsc(true);
      return key;
    });
  }, []);

  // ─── Full filtered + sorted list ─────────────────────────────────────────────
  const filteredEmployees = useMemo(() => {
    let result = employees.filter(emp => {
      // Full-text search
      if (filters.query) {
        const q = filters.query.toLowerCase();
        const match =
          emp.name.toLowerCase().includes(q) ||
          emp.id.toLowerCase().includes(q) ||
          emp.designation.toLowerCase().includes(q) ||
          emp.department.toLowerCase().includes(q) ||
          emp.branch.toLowerCase().includes(q);
        if (!match) return false;
      }
      // Exact filters
      if (filters.country !== 'All Countries' && emp.country !== filters.country) return false;
      if (filters.department !== 'All Departments' && emp.department !== filters.department) return false;
      if (filters.designation !== 'All Designations' && emp.designation !== filters.designation) return false;
      if (filters.status !== 'All Statuses' && emp.status !== filters.status) return false;
      if (filters.company !== 'All Companies' && emp.company !== filters.company) return false;
      if (filters.project !== 'All Projects' && emp.project !== filters.project) return false;
      if (filters.branch !== 'All Branches' && emp.branch !== filters.branch) return false;
      if (filters.punchMethod !== 'All Methods' && emp.punchMethod !== filters.punchMethod) return false;
      if (filters.contractType !== 'All Contracts' && emp.contractType !== filters.contractType) return false;
      if (filters.shiftPattern !== 'All Shifts' && emp.shiftPattern !== filters.shiftPattern) return false;
      // Fraud risk filter
      if (filters.fraudRisk !== 'All') {
        const fs = emp.fraudScore ?? 0;
        if (filters.fraudRisk === 'Clean' && fs > 50) return false;
        if (filters.fraudRisk === 'Suspicious' && (fs <= 50 || fs > 80)) return false;
        if (filters.fraudRisk === 'Blocked' && fs <= 80) return false;
      }
      return true;
    });

    // Sort
    result = [...result].sort((a, b) => {
      const av = String((a as any)[sortBy] ?? '');
      const bv = String((b as any)[sortBy] ?? '');
      const cmp = isNaN(Number(av)) || isNaN(Number(bv))
        ? av.localeCompare(bv)
        : Number(av) - Number(bv);
      return sortAsc ? cmp : -cmp;
    });

    return result;
  }, [employees, filters, sortBy, sortAsc]);

  // ─── Paginated slice ──────────────────────────────────────────────────────────
  const pagedEmployees = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredEmployees.slice(start, start + pageSize);
  }, [filteredEmployees, page, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));

  // ─── Dynamic metadata for dropdowns ──────────────────────────────────────────
  const metadata = useMemo(() => ({
    countries:     ['All Countries', ...new Set(employees.map(e => e.country))].sort(),
    departments:   ['All Departments', ...new Set(employees.map(e => e.department))].sort(),
    designations:  ['All Designations', ...new Set(employees.map(e => e.designation))].sort(),
    statuses:      ['All Statuses', 'Present', 'Late', 'Absent', 'Overtime', 'Half Day', 'WFH', 'On Leave'],
    companies:     ['All Companies', ...new Set(employees.map(e => e.company))].sort(),
    projects:      ['All Projects', ...new Set(employees.map(e => e.project))].sort(),
    branches:      ['All Branches', ...new Set(employees.map(e => e.branch))].sort(),
    punchMethods:  ['All Methods', ...new Set(employees.map(e => e.punchMethod).filter(Boolean))].sort() as string[],
    contractTypes: ['All Contracts', ...new Set(employees.map(e => e.contractType).filter(Boolean))].sort() as string[],
    shiftPatterns: ['All Shifts', ...new Set(employees.map(e => e.shiftPattern).filter(Boolean))].sort() as string[],
    fraudRisks:    ['All', 'Clean', 'Suspicious', 'Blocked'] as const,
  }), [employees]);

  // ─── Summary KPIs ─────────────────────────────────────────────────────────────
  const summary = useMemo(() => {
    const total = filteredEmployees.length;
    const present = filteredEmployees.filter(e => e.status === 'Present').length;
    const absent = filteredEmployees.filter(e => e.status === 'Absent').length;
    const late = filteredEmployees.filter(e => e.status === 'Late').length;
    const overtime = filteredEmployees.filter(e => e.status === 'Overtime').length;
    const wfh = filteredEmployees.filter(e => e.status === 'WFH').length;
    const halfDay = filteredEmployees.filter(e => e.status === 'Half Day').length;
    const onLeave = filteredEmployees.filter(e => e.status === 'On Leave').length;
    const fraudFlagged = filteredEmployees.filter(e => (e.fraudScore ?? 0) > 50).length;
    const biometricVerified = filteredEmployees.filter(e => e.biometricStatus === 'Verified').length;
    const attendanceRate = total > 0
      ? Math.round(((present + late + overtime + wfh + halfDay) / total) * 100)
      : 0;
    const avgBiometric = total > 0
      ? Math.round(filteredEmployees.reduce((s, e) => s + (e.biometricScore ?? 0), 0) / total)
      : 0;

    return {
      total, present, absent, late, overtime, wfh, halfDay, onLeave,
      fraudFlagged, biometricVerified, attendanceRate, avgBiometric,
    };
  }, [filteredEmployees]);

  // ─── Department breakdown ─────────────────────────────────────────────────────
  const deptBreakdown = useMemo(() => {
    const map = new Map<string, { total: number; present: number }>();
    filteredEmployees.forEach(e => {
      const curr = map.get(e.department) ?? { total: 0, present: 0 };
      map.set(e.department, {
        total: curr.total + 1,
        present: curr.present + (e.status !== 'Absent' && e.status !== 'On Leave' ? 1 : 0),
      });
    });
    return Array.from(map.entries())
      .map(([dept, data]) => ({
        dept,
        total: data.total,
        present: data.present,
        rate: Math.round((data.present / data.total) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [filteredEmployees]);

  const hasActiveFilters = useMemo(() =>
    Object.entries(filters).some(([k, v]) => v !== INITIAL_FILTERS[k as keyof SearchFilters]),
    [filters]);

  // ─── CSV Export ───────────────────────────────────────────────────────────────
  const exportCSV = useCallback(() => {
    const headers = ['ID', 'Name', 'Dept', 'Designation', 'Status', 'Clock In', 'Clock Out', 'GPS Accuracy', 'Fraud Score', 'Biometric'];
    const rows = filteredEmployees.map(e => [
      e.id, e.name, e.department, e.designation, e.status,
      e.clockIn ?? '--', e.clockOut ?? '--',
      `${e.gpsAccuracy}m`, `${e.fraudScore ?? 0}`, e.biometricStatus ?? '--',
    ]);
    return [headers, ...rows].map(r => r.join(',')).join('\n');
  }, [filteredEmployees]);

  return {
    filters, updateFilter, resetFilters,
    filteredEmployees, pagedEmployees,
    metadata, summary, deptBreakdown,
    hasActiveFilters,
    totalCount: employees.length,
    filteredCount: filteredEmployees.length,
    sortBy, sortAsc, toggleSort,
    page, setPage, totalPages, pageSize,
    exportCSV,
  };
}