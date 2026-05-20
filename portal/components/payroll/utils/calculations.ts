// ============================================================
// PAYROLL UTILITIES - Utility functions for payroll calculations
// ============================================================

import type { Employee, PayrollInput, PayrollCalculation } from '../types';

// Helper functions for formatting
export const fmt = (v: number, sym = 'S$'): string =>
  `${sym}${Math.abs(v).toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fmtK = (v: number): string =>
  v >= 1000 ? `S$${(v / 1000).toFixed(1)}k` : fmt(v);

export const r2 = (n: number): number => Math.round(n * 100) / 100;
export const f2 = (n: number): number => Math.floor(n * 100) / 100;

// Calculate age from DOB
export function calcAge(dob: string): number {
  const b = new Date(dob);
  const t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) {
    a--;
  }
  return a;
}

// CPF Calculation based on age
export function getCPF(gross: number, dob: string): { employee: number; employer: number } {
  const age = calcAge(dob);
  const capped = Math.min(gross, 6800);
  let ee = 0.2;
  let er = 0.17;

  if (age >= 55 && age < 60) {
    ee = 0.15;
    er = 0.14;
  } else if (age >= 60 && age < 65) {
    ee = 0.115;
    er = 0.105;
  } else if (age >= 65 && age < 70) {
    ee = 0.075;
    er = 0.075;
  } else if (age >= 70) {
    ee = 0.05;
    er = 0.05;
  }

  return { employee: r2(capped * ee), employer: r2(capped * er) };
}

// SDL (Skill Development Levy) Calculation
export function calcSDL(gross: number): number {
  return gross <= 800 ? 2.0 : r2(Math.min(11.25, Math.max(2, gross * 0.0025)));
}

// Main Payroll Calculation
export function calcPayroll(emp: Employee, input: PayrollInput): PayrollCalculation {
  const { normalRate, otRate, phSundayRate } = emp.rates;

  const basicPay = r2(input.workingDays * input.workingHours * normalRate);
  const otNormalPay = r2(input.otNormalHours * otRate);
  const otSatPay = r2(input.otSatHours * otRate);
  const sunPhPay = r2(input.sunPhHours * phSundayRate);

  const grossSalary = r2(
    basicPay +
    otNormalPay +
    otSatPay +
    sunPhPay +
    (input.monthlyAllowance || 0) +
    (input.transportAllowance || 0) +
    (input.mealAllowance || 0) +
    (input.mcPay || 0) +
    (input.bonusAmount || 0)
  );

  const cpf = emp.country === 'SG' ? getCPF(grossSalary, emp.dob) : { employee: 0, employer: 0 };
  const sdl = emp.country === 'SG' ? calcSDL(grossSalary) : 0;

  const totalDeductions = r2(
    cpf.employee +
    (input.advanceRecovery || 0) +
    (input.loanDeduction || 0) +
    (input.otherDeductions || 0)
  );

  const netPay = r2(grossSalary - totalDeductions + (input.arrearsAdjustments || 0));
  const firstHalf = f2(netPay / 2);
  const secondHalf = r2(netPay - firstHalf);

  return {
    basicPay,
    otNormalPay,
    otSatPay,
    sunPhPay,
    grossSalary,
    cpfEmployee: cpf.employee,
    cpfEmployer: cpf.employer,
    sdl,
    totalDeductions,
    netPay,
    firstHalf,
    secondHalf,
    totalEmployerCost: r2(grossSalary + cpf.employer + sdl),
  };
}

// Build default input from employee
export function buildInput(emp: Employee, attendanceData?: any, loanData?: any, allowanceData?: any): PayrollInput {
  const att = attendanceData || { workingDays: 26, workingHours: 8, otNormalHours: 0, otSatHours: 0, sunPhHours: 0 };
  const loan = loanData || { loanDeduction: 0, advanceRecovery: 0 };
  const allow = allowanceData || { monthlyAllowance: 0, transportAllowance: 0, mealAllowance: 0 };

  return {
    workingDays: att.workingDays,
    workingHours: att.workingHours,
    otNormalHours: att.otNormalHours,
    otSatHours: att.otSatHours,
    sunPhHours: att.sunPhHours,
    monthlyAllowance: allow.monthlyAllowance,
    transportAllowance: allow.transportAllowance,
    mealAllowance: allow.mealAllowance,
    loanDeduction: loan.loanDeduction,
    advanceRecovery: loan.advanceRecovery,
    mcPay: 0,
    bonusAmount: 0,
    otherDeductions: 0,
    arrearsAdjustments: 0,
  };
}

// Design Tokens - Same as original but exported
export const T = {
  canvas: '#ffffff',
  surf: '#f8f9fb',
  surfHover: '#f1f3f8',
  border: '#dde1ea',
  borderLight: '#eef0f5',
  ink: '#111827',
  body: '#4b5563',
  hint: '#9ca3af',
  gold: '#d97706',
  goldDark: '#b45309',
  goldBg: '#fffbeb',
  goldBorder: '#fcd34d',
  green: '#059669',
  greenBg: '#ecfdf5',
  greenBorder: '#6ee7b7',
  red: '#dc2626',
  redBg: '#fef2f2',
  redBorder: '#fca5a5',
  blue: '#2563eb',
  blueBg: '#eff6ff',
  blueBorder: '#93c5fd',
  teal: '#0891b2',
  tealBg: '#ecfeff',
  tealBorder: '#67e8f9',
  purple: '#7c3aed',
  purpleBg: '#f5f3ff',
  purpleBorder: '#c4b5fd',
  orange: '#ea580c',
  orangeBg: '#fff7ed',
  orangeBorder: '#fdba74',
  dark: '#0f172a',
  darkSurf: '#1e293b',
  darkBorder: '#334155',
  darkText: '#e2e8f2',
  darkMuted: '#94a3b8',
};

// Status to Color mapping
export const STATUS_MAP: Record<string, string> = {
  Active: T.green,
  active: T.green,
  'On Site': T.blue,
  Leave: T.orange,
  Probation: T.purple,
  pending: T.orange,
  processing: T.blue,
  rolled: T.teal,
  settled: T.green,
  paid: T.green,
  approved: T.green,
  draft: T.body,
  failed: T.red,
  delivered: T.green,
  overdue: T.red,
  completed: T.teal,
  ready: T.green,
  synced: T.green,
  review: T.orange,
  staged: T.blue,
  GIRO: T.blue,
  PayNow: T.teal,
  Cash: T.green,
  Cheque: T.orange,
};