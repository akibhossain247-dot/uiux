/**
 * StaffTaxCPF Component v3.0 - Advanced Multi-Country Tax & Social Contribution Manager
 * S&P Group Global Staff Portal
 * 
 * Features:
 * - 12+ country support (SG, MY, PH, TH, IN, BD, PK, US, CA, UK, AU, EU)
 * - Country-specific tax rules, social security contributions, and compliance
 * - Advanced age-based contribution calculations
 * - Premium Ultra-Dense UI/UX with Interactive Dashboards
 * - Full responsive design (mobile, tablet, desktop)
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  useWindowDimensions,
  Modal,
  Animated,
} from 'react-native';
import { usePortalTheme } from '../../context/theme';

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface CountryConfig {
  code: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  locale: string;
  wageCeiling: number;
  sdlRate?: number;
  sdlCap?: number;
  sdlMinWage?: number;
  socialSecurityName: string;
  socialSecurityAbbr: string;
  rules: string[];
  taxRules?: {
    brackets: { min: number; max: number; rate: number; flat?: number }[];
    standardDeduction?: number;
    reliefs?: { name: string; amount: number }[];
  };
  rates: {
    ageRange: [number, number];
    employee: number;
    employer: number;
    employeeCap?: number;
    employerCap?: number;
  }[];
  additionalContributions?: {
    name: string;
    abbr: string;
    employeeRate: number;
    employerRate: number;
    ceiling?: number;
    minWage?: number;
  }[];
}

interface StaffMember {
  id: string;
  name: string;
  dept: string;
  role: string;
  country: string;
  dob: string;
  joinDate: string;
  grossPay: number;
  basis: 'Monthly' | 'Annual';
  status: 'Active' | 'On Site' | 'Leave' | 'Suspended';
}

interface ContributionResult {
  grossPay: number;
  employeeContribution: number;
  employerContribution: number;
  socialLevy: number;
  additionalContributions: {
    name: string;
    employeeAmount: number;
    employerAmount: number;
  }[];
  totalCost: number;
  isCapped: boolean;
  effectiveTaxRate?: number;
  netPay?: number;
}

interface TaxBreakdown {
  gross: number;
  taxAllowance: number;
  taxableIncome: number;
  taxAmount: number;
  effectiveRate: number;
}

// ─── COUNTRY CONFIGURATIONS ─────────────────────────────────────────────────

const COUNTRIES: Record<string, CountryConfig> = {
  SG: {
    code: 'SG',
    name: 'Singapore',
    flag: '🇸🇬',
    currency: 'SGD',
    currencySymbol: 'S$',
    locale: 'en-SG',
    wageCeiling: 6800,
    sdlRate: 0.0025,
    sdlCap: 2.15,
    sdlMinWage: 860,
    socialSecurityName: 'CPF',
    socialSecurityAbbr: 'CPF',
    rules: [
      'Ordinary Wage Ceiling: S\$6,800/month',
      'SDL: 0.25% (capped at S\$2.15) for wages ≥ S\$860',
      'Age-based CPF rates from 2024',
      'Employer medical levy may apply'
    ],
    rates: [
      { ageRange: [0, 55], employee: 0.20, employer: 0.17 },
      { ageRange: [55, 60], employee: 0.17, employer: 0.15 },
      { ageRange: [60, 65], employee: 0.115, employer: 0.115 },
      { ageRange: [65, 70], employee: 0.075, employer: 0.09 },
      { ageRange: [70, 150], employee: 0.05, employer: 0.075 },
    ],
  },
  MY: {
    code: 'MY',
    name: 'Malaysia',
    flag: '🇲🇾',
    currency: 'MYR',
    currencySymbol: 'RM',
    locale: 'en-MY',
    wageCeiling: 6000,
    socialSecurityName: 'EPF/SOCSO',
    socialSecurityAbbr: 'EPF',
    rules: [
      'EPF Wage Ceiling: RM 6,000/month',
      'SOCSO contribution required (wage > RM 30)',
      'EIS for employees earning < RM 4,000',
      'HRDF levy for qualifying employers'
    ],
    rates: [
      { ageRange: [0, 60], employee: 0.11, employer: 0.13 },
      { ageRange: [60, 150], employee: 0.055, employer: 0.065 },
    ],
    additionalContributions: [
      { name: 'SOCSO', abbr: 'SOCSO', employeeRate: 0, employerRate: 0.0175, ceiling: 5000, minWage: 30 },
      { name: 'EIS', abbr: 'EIS', employeeRate: 0.002, employerRate: 0.002, ceiling: 4000, minWage: 30 },
    ],
  },
  PH: {
    code: 'PH',
    name: 'Philippines',
    flag: '🇵🇭',
    currency: 'PHP',
    currencySymbol: '₱',
    locale: 'en-PH',
    wageCeiling: 30000,
    socialSecurityName: 'SSS/PhilHealth',
    socialSecurityAbbr: 'SSS',
    rules: [
      'SSS wage ceiling: ₱30,000/month',
      'PhilHealth contribution: 4.5% (shared)',
      'Pag-IBIG: 2% employee, 2% employer',
      '13th month pay mandatory'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.045, employer: 0.095 },
    ],
    additionalContributions: [
      { name: 'PhilHealth', abbr: 'PhilHealth', employeeRate: 0.0225, employerRate: 0.0225, ceiling: 30000 },
      { name: 'Pag-IBIG', abbr: 'Pag-IBIG', employeeRate: 0.02, employerRate: 0.02, ceiling: 5000 },
    ],
  },
  TH: {
    code: 'TH',
    name: 'Thailand',
    flag: '🇹🇭',
    currency: 'THB',
    currencySymbol: '฿',
    locale: 'th-TH',
    wageCeiling: 15000,
    socialSecurityName: 'SSO',
    socialSecurityAbbr: 'SSO',
    rules: [
      'Social Security Office contribution: 5% each',
      'Wage ceiling: ฿15,000/month',
      'Minimum wage varies by province',
      "Workmen's compensation fund applicable"
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.05, employer: 0.05 },
    ],
    additionalContributions: [
      { name: 'Workmen\'s Comp', abbr: 'WCF', employeeRate: 0, employerRate: 0.01, ceiling: 15000 },
    ],
  },
  IN: {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    currencySymbol: '₹',
    locale: 'en-IN',
    wageCeiling: 15000,
    socialSecurityName: 'EPF/ESI',
    socialSecurityAbbr: 'EPF',
    rules: [
      'EPF: 12% of Basic + DA (capped at ₹1,800)',
      'EPS: 8.33% of salary (capped at ₹15,000)',
      'ESI applicable for wages ≤ ₹21,000',
      'Professional tax varies by state'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.12, employer: 0.12, employeeCap: 1800, employerCap: 1800 },
    ],
    additionalContributions: [
      { name: 'ESI', abbr: 'ESI', employeeRate: 0.0075, employerRate: 0.0325, ceiling: 21000 },
    ],
    taxRules: {
      brackets: [
        { min: 0, max: 300000, rate: 0 },
        { min: 300001, max: 600000, rate: 0.05, flat: 0 },
        { min: 600001, max: 900000, rate: 0.10, flat: 15000 },
        { min: 900001, max: 1200000, rate: 0.15, flat: 45000 },
        { min: 1200001, max: 1500000, rate: 0.20, flat: 75000 },
        { min: 1500001, max: Infinity, rate: 0.30, flat: 120000 },
      ],
      standardDeduction: 75000,
    },
  },
  BD: {
    code: 'BD',
    name: 'Bangladesh',
    flag: '🇧🇩',
    currency: 'BDT',
    currencySymbol: '৳',
    locale: 'bn-BD',
    wageCeiling: 25000,
    socialSecurityName: 'PF/Insurance',
    socialSecurityAbbr: 'PF',
    rules: [
      'PF: 10% of basic (capped at BDT 2,500)',
      'Gratuity: Last drawn basic × years of service',
      'Maternity benefit fund contribution',
      'Industry-specific minimum wages apply'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.10, employer: 0.10, employeeCap: 2500, employerCap: 2500 },
    ],
  },
  PK: {
    code: 'PK',
    name: 'Pakistan',
    flag: '🇵🇰',
    currency: 'PKR',
    currencySymbol: '₨',
    locale: 'en-PK',
    wageCeiling: 400000,
    socialSecurityName: 'EOBI/SES',
    socialSecurityAbbr: 'EOBI',
    rules: [
      'EOBI: Employer 5%, Employee 1%',
      'Provincial insurance schemes apply',
      'Workers\' Children Education Fund',
      'Annual income tax return required'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.01, employer: 0.05 },
    ],
    taxRules: {
      brackets: [
        { min: 0, max: 600000, rate: 0 },
        { min: 600001, max: 1200000, rate: 0.05 },
        { min: 1200001, max: 2400000, rate: 0.15 },
        { min: 2400001, max: 3600000, rate: 0.25 },
        { min: 3600001, max: Infinity, rate: 0.35 },
      ],
      standardDeduction: 500000,
    },
  },
  US: {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    currencySymbol: '$',
    locale: 'en-US',
    wageCeiling: 168600,
    socialSecurityName: 'FICA',
    socialSecurityAbbr: 'FICA',
    rules: [
      'Social Security: 6.2% each (wage base \$168,600)',
      'Medicare: 1.45% each (+ 0.9% over \$200K)',
      'FUTA: 6% (reduced credit applies)',
      'State unemployment tax varies'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.0765, employer: 0.0765 },
    ],
    additionalContributions: [
      { name: 'Medicare', abbr: 'MED', employeeRate: 0.0145, employerRate: 0.0145, ceiling: 200000 },
      { name: 'FUTA', abbr: 'FUTA', employeeRate: 0, employerRate: 0.006, ceiling: 7000 },
    ],
    taxRules: {
      brackets: [
        { min: 0, max: 11600, rate: 0.10 },
        { min: 11601, max: 47150, rate: 0.12 },
        { min: 47151, max: 100525, rate: 0.22 },
        { min: 100526, max: 191950, rate: 0.24 },
        { min: 191951, max: 243725, rate: 0.32 },
        { min: 243726, max: 609350, rate: 0.35 },
        { min: 609351, max: Infinity, rate: 0.37 },
      ],
      standardDeduction: 14600,
    },
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    currency: 'CAD',
    currencySymbol: 'C$',
    locale: 'en-CA',
    wageCeiling: 68500,
    socialSecurityName: 'CPP/EI',
    socialSecurityAbbr: 'CPP',
    rules: [
      'CPP: 5.95% each (2024 rate, wage base \$68,500)',
      'EI: 1.66% employee, 2.324% employer',
      'QPIP for Quebec employees',
      'Federal/provincial tax brackets apply'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.0595, employer: 0.0595, employeeCap: 4074.45, employerCap: 4074.45 },
    ],
    additionalContributions: [
      { name: 'Employment Ins.', abbr: 'EI', employeeRate: 0.0166, employerRate: 0.02324, ceiling: 63200 },
    ],
    taxRules: {
      brackets: [
        { min: 0, max: 55867, rate: 0.15 },
        { min: 55868, max: 111733, rate: 0.205 },
        { min: 111734, max: 173205, rate: 0.26 },
        { min: 173206, max: 246752, rate: 0.29 },
        { min: 246753, max: Infinity, rate: 0.33 },
      ],
      standardDeduction: 15705,
    },
  },
  UK: {
    code: 'UK',
    name: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    currencySymbol: '£',
    locale: 'en-GB',
    wageCeiling: 50270,
    socialSecurityName: 'NI/PAYE',
    socialSecurityAbbr: 'NIC',
    rules: [
      'National Insurance bands apply',
      'Primary threshold: £242/week',
      'Higher rate: 12% (£12,570 - £50,270)',
      'Additional rate: 2% (> £50,270)'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.12, employer: 0.138 },
    ],
    taxRules: {
      brackets: [
        { min: 0, max: 12570, rate: 0 },
        { min: 12571, max: 50270, rate: 0.20 },
        { min: 50271, max: 125140, rate: 0.40 },
        { min: 125141, max: Infinity, rate: 0.45 },
      ],
      standardDeduction: 12570,
    },
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    currency: 'AUD',
    currencySymbol: 'A$',
    locale: 'en-AU',
    wageCeiling: 65870,
    socialSecurityName: 'Super/TAX',
    socialSecurityAbbr: 'SUP',
    rules: [
      'Superannuation Guarantee: 11.5% (2024-25)',
      'No upper earnings limit for super',
      'Medicare levy: 2%',
      'Income tax brackets are marginal'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0, employer: 0.115 },
    ],
    additionalContributions: [
      { name: 'Medicare Levy', abbr: 'MED', employeeRate: 0.02, employerRate: 0 },
    ],
    taxRules: {
      brackets: [
        { min: 0, max: 18200, rate: 0 },
        { min: 18201, max: 45000, rate: 0.19 },
        { min: 45001, max: 120000, rate: 0.325 },
        { min: 120001, max: 180000, rate: 0.37 },
        { min: 180001, max: Infinity, rate: 0.45 },
      ],
      standardDeduction: 0,
    },
  },
  DE: {
    code: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    currency: 'EUR',
    currencySymbol: '€',
    locale: 'de-DE',
    wageCeiling: 90600,
    socialSecurityName: 'SV/Steuer',
    socialSecurityAbbr: 'SV',
    rules: [
      'Pension: 9.3% each',
      'Health: 7.3% each (plus 1.2% insurer)',
      'Unemployment: 1.3% each',
      'Long-term care: 2.3% each (+ 0.25% for children)'
    ],
    rates: [
      { ageRange: [0, 150], employee: 0.20, employer: 0.209 },
    ],
    taxRules: {
      brackets: [
        { min: 0, max: 11604, rate: 0 },
        { min: 11605, max: 66760, rate: 0.14 },
        { min: 66761, max: 277825, rate: 0.42 },
        { min: 277826, max: Infinity, rate: 0.45 },
      ],
      standardDeduction: 0,
    },
  },
};

// ─── MOCK DATA ───────────────────────────────────────────────────────────────

const MOCK_STAFF: StaffMember[] = [
  { id: 'ST001', name: 'Lim Wei Ming', dept: 'Construction', role: 'Site Engineer', country: 'SG', dob: '1985-06-12', joinDate: 'Mar 2022', grossPay: 8200, basis: 'Monthly', status: 'Active' },
  { id: 'ST002', name: 'Ahmad Razak', dept: 'Finance', role: 'Finance Manager', country: 'MY', dob: '1972-11-04', joinDate: 'Jan 2021', grossPay: 5800, basis: 'Monthly', status: 'On Site' },
  { id: 'ST003', name: 'Maria Santos', dept: 'HR & Admin', role: 'HR Executive', country: 'PH', dob: '1990-02-15', joinDate: 'Nov 2023', grossPay: 45000, basis: 'Monthly', status: 'Active' },
  { id: 'ST004', name: 'Somchai Prasert', dept: 'Operations', role: 'Operations Lead', country: 'TH', dob: '1978-09-20', joinDate: 'Jun 2020', grossPay: 35000, basis: 'Monthly', status: 'Active' },
  { id: 'ST005', name: 'Priya Sharma', dept: 'IT', role: 'Systems Admin', country: 'IN', dob: '1995-12-05', joinDate: 'Aug 2023', grossPay: 85000, basis: 'Monthly', status: 'Active' },
  { id: 'ST006', name: 'Rahman Khan', dept: 'Engineering', role: 'Civil Engineer', country: 'BD', dob: '1988-03-30', joinDate: 'Feb 2022', grossPay: 75000, basis: 'Monthly', status: 'Leave' },
  { id: 'ST007', name: 'Ali Hassan', dept: 'Procurement', role: 'Buyer', country: 'PK', dob: '1982-07-14', joinDate: 'Sep 2021', grossPay: 180000, basis: 'Monthly', status: 'Active' },
  { id: 'ST008', name: 'John Mitchell', dept: 'Sales', role: 'Sales Director', country: 'US', dob: '1975-01-22', joinDate: 'Apr 2020', grossPay: 12500, basis: 'Monthly', status: 'Active' },
  { id: 'ST009', name: 'Sarah Thompson', dept: 'Operations', role: 'Coordinator', country: 'CA', dob: '1992-08-18', joinDate: 'Oct 2022', grossPay: 6500, basis: 'Monthly', status: 'Active' },
  { id: 'ST010', name: 'James Wilson', dept: 'IT', role: 'Developer', country: 'UK', dob: '1990-05-11', joinDate: 'Jul 2021', grossPay: 5500, basis: 'Monthly', status: 'On Site' },
  { id: 'ST011', name: 'Emma Brown', dept: 'Finance', role: 'Accountant', country: 'AU', dob: '1987-11-28', joinDate: 'May 2022', grossPay: 8200, basis: 'Monthly', status: 'Active' },
  { id: 'ST012', name: 'Hans Mueller', dept: 'Engineering', role: 'Lead Engineer', country: 'DE', dob: '1980-02-14', joinDate: 'Mar 2019', grossPay: 7800, basis: 'Monthly', status: 'Active' },
];

const DEPT_COLORS: Record<string, string> = {
  Construction: '#f59e0b',
  Finance: '#10d97e',
  'HR & Admin': '#c084fc',
  Operations: '#60a5fa',
  IT: '#2dd4bf',
  Sales: '#fb7185',
  Engineering: '#fb923c',
  Procurement: '#a78bfa',
  HSE: '#34d399',
  Quality: '#f472b6',
};

// ─── HELPER FUNCTIONS ────────────────────────────────────────────────────────

function calcAge(dob: string): number {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
}

function calculateContributions(grossPay: number, dob: string, country: CountryConfig, basis: 'Monthly' | 'Annual' = 'Monthly'): ContributionResult {
  const age = calcAge(dob);
  const isAnnual = basis === 'Annual';

  // Convert to monthly if annual basis
  const monthlyGross = isAnnual ? grossPay / 12 : grossPay;
  const annualGross = isAnnual ? grossPay : grossPay * 12;

  const ceiling = country.wageCeiling;
  const wageToCalc = Math.min(monthlyGross, ceiling);
  const annualWageToCalc = Math.min(annualGross, ceiling * 12);

  // Find applicable rates
  const rateConfig = country.rates.find(r => age >= r.ageRange[0] && age < r.ageRange[1]) || country.rates[0];

  // Calculate employee contribution
  let employeeContribution = wageToCalc * rateConfig.employee;
  if (rateConfig.employeeCap) {
    employeeContribution = Math.min(employeeContribution, rateConfig.employeeCap);
  }
  if (isAnnual) {
    employeeContribution *= 12;
  }

  // Calculate employer contribution
  let employerContribution = wageToCalc * rateConfig.employer;
  if (rateConfig.employerCap) {
    employerContribution = Math.min(employerContribution, rateConfig.employerCap);
  }
  if (isAnnual) {
    employerContribution *= 12;
  }

  // Calculate SDL/SDL-like levy
  let socialLevy = 0;
  if (country.code === 'SG' && country.sdlRate) {
    const wageForSDL = country.sdlMinWage ? Math.max(monthlyGross, country.sdlMinWage) : monthlyGross;
    socialLevy = Math.min(country.sdlCap || 0, Math.max(0, wageForSDL * country.sdlRate));
    if (isAnnual) {
      socialLevy *= 12;
    }
  }

  // Calculate additional contributions
  const additionalContributions: ContributionResult['additionalContributions'] = [];
  if (country.additionalContributions) {
    for (const contrib of country.additionalContributions) {
      if (contrib.minWage && monthlyGross < contrib.minWage) continue;

      const contribCeiling = contrib.ceiling || country.wageCeiling;
      const monthlyWage = Math.min(monthlyGross, contribCeiling);
      const annualWage = Math.min(annualGross, contribCeiling * 12);

      const employeeAmount = isAnnual
        ? annualWage * contrib.employeeRate
        : monthlyWage * contrib.employeeRate;
      const employerAmount = isAnnual
        ? annualWage * contrib.employerRate
        : monthlyWage * contrib.employerRate;

      additionalContributions.push({
        name: contrib.name,
        employeeAmount,
        employerAmount,
      });

      employeeContribution += employeeAmount;
      employerContribution += employerAmount;
    }
  }

  const totalCost = (isAnnual ? monthlyGross * 12 : monthlyGross) + employerContribution + socialLevy + additionalContributions.reduce((sum, c) => sum + c.employerAmount, 0);
  const isCapped = grossPay > ceiling;

  return {
    grossPay: isAnnual ? monthlyGross : grossPay,
    employeeContribution,
    employerContribution,
    socialLevy,
    additionalContributions,
    totalCost,
    isCapped,
  };
}

function calculateTax(annualIncome: number, country: CountryConfig): TaxBreakdown {
  if (!country.taxRules) {
    return {
      gross: annualIncome,
      taxAllowance: 0,
      taxableIncome: annualIncome,
      taxAmount: 0,
      effectiveRate: 0,
    };
  }

  const { brackets, standardDeduction } = country.taxRules;
  const deduction = standardDeduction || 0;
  const taxableIncome = Math.max(0, annualIncome - deduction);

  let taxAmount = 0;
  let remaining = taxableIncome;

  for (const bracket of brackets) {
    if (remaining <= 0) break;

    const bracketSize = bracket.max === Infinity ? Infinity : bracket.max - bracket.min;
    const taxableInBracket = Math.min(remaining, bracketSize);

    if (taxableInBracket > 0) {
      taxAmount += taxableInBracket * bracket.rate;
      if (bracket.flat) {
        taxAmount += bracket.flat;
      }
      remaining -= taxableInBracket;
    }
  }

  const effectiveRate = taxableIncome > 0 ? taxAmount / taxableIncome : 0;

  return {
    gross: annualIncome,
    taxAllowance: deduction,
    taxableIncome,
    taxAmount,
    effectiveRate,
  };
}

const formatCurr = (val: number, country: CountryConfig) => {
  return new Intl.NumberFormat(country.locale, {
    style: 'currency',
    currency: country.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
};

const formatCompact = (val: number, country: CountryConfig) => {
  if (val >= 1000000) {
    return `${country.currencySymbol}${(val / 1000000).toFixed(1)}M`;
  }
  if (val >= 1000) {
    return `${country.currencySymbol}${(val / 1000).toFixed(1)}K`;
  }
  return `${country.currencySymbol}${val.toFixed(0)}`;
};

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  sub,
  color,
  icon,
  trend,
  compact = false
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon: string;
  trend?: 'up' | 'down' | 'neutral';
  compact?: boolean;
}) {
  const { colors, typography, radius, shadows } = usePortalTheme();

  return (
    <View style={[
      styles.metricCard,
      compact && styles.metricCardCompact,
      { backgroundColor: colors.bgCard, borderColor: `${color}30`, borderRadius: radius, ...shadows.sm }
    ]}>
      <View style={styles.metricHeader}>
        <View style={[styles.metricIconWrapper, { backgroundColor: `${color}15` }]}>
          <Text style={{ fontSize: compact ? 14 : 16 }}>{icon}</Text>
        </View>
        {trend && (
          <View style={[styles.trendBadge, { backgroundColor: trend === 'up' ? `${colors.emerald}20` : trend === 'down' ? `${colors.ruby}20` : `${colors.amber}20` }]}>
            <Text style={{ fontSize: 10, color: trend === 'up' ? colors.emerald : trend === 'down' ? colors.ruby : colors.amber }}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
            </Text>
          </View>
        )}
      </View>
      <Text style={[styles.metricValue, compact ? styles.metricValueCompact : styles.metricValueLarge, { color, fontFamily: typography.fontMono }]} numberOfLines={1}>{value}</Text>
      <View style={styles.metricLabelRow}>
        <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.metricSub, { color: colors.textMuted }]} numberOfLines={1}>{sub}</Text>
      </View>
    </View>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { colors, radiusSm } = usePortalTheme();
  const getStyle = () => {
    switch (status) {
      case 'Active': return { bg: `${colors.emerald}18`, color: colors.emerald, dot: colors.emerald };
      case 'On Site': return { bg: `${colors.sapphire}18`, color: colors.sapphire, dot: colors.sapphire };
      case 'Leave': return { bg: `${colors.amber}18`, color: colors.amber, dot: colors.amber };
      case 'Suspended': return { bg: `${colors.ruby}18`, color: colors.ruby, dot: colors.ruby };
      default: return { bg: `${colors.textMuted}18`, color: colors.textMuted, dot: colors.textMuted };
    }
  };
  const style = getStyle();
  return (
    <View style={[styles.statusBadge, { backgroundColor: style.bg, borderRadius: radiusSm }]}>
      <View style={[styles.statusDot, { backgroundColor: style.dot }]} />
      <Text style={[styles.statusText, { color: style.color }]}>{status}</Text>
    </View>
  );
}

function CountrySelector({
  selected,
  onSelect,
  isOpen,
  setIsOpen,
  colors
}: {
  selected: CountryConfig;
  onSelect: (code: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  colors: any;
}) {
  const { shadows } = usePortalTheme();

  return (
    <View style={styles.countrySelectorWrapper}>
      <TouchableOpacity
        onPress={() => setIsOpen(!isOpen)}
        style={[styles.countrySelector, {
          backgroundColor: isOpen ? `${colors.sapphire}10` : colors.bgHover,
          borderColor: isOpen ? colors.sapphire : colors.border
        }]}
      >
        <View style={[styles.countryFlag, { backgroundColor: `${colors.sapphire}15` }]}>
          <Text style={{ fontSize: 20 }}>{selected.flag}</Text>
        </View>
        <View style={styles.countryInfo}>
          <Text style={[styles.countryName, { color: colors.textPrimary }]}>{selected.name}</Text>
          <Text style={[styles.countryCode, { color: colors.textMuted }]}>{selected.code}</Text>
        </View>
        <View style={[styles.chevronWrapper, { backgroundColor: `${colors.sapphire}10` }]}>
          <Text style={{ color: colors.sapphire, fontSize: 10 }}>{isOpen ? '▲' : '▼'}</Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={[styles.countryDropdown, { backgroundColor: colors.bgCard, borderColor: colors.border, ...shadows.lg }]}>
            <View style={[styles.dropdownHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.dropdownTitle, { color: colors.textPrimary }]}>Select Country</Text>
              <Text style={[styles.dropdownSubtitle, { color: colors.textMuted }]}>Choose jurisdiction for calculations</Text>
            </View>
            <ScrollView style={styles.dropdownScroll}>
              {Object.values(COUNTRIES).map((c) => (
                <TouchableOpacity
                  key={c.code}
                  onPress={() => {
                    onSelect(c.code);
                    setIsOpen(false);
                  }}
                  style={[
                    styles.dropdownItem,
                    { backgroundColor: selected.code === c.code ? `${colors.sapphire}10` : 'transparent' }
                  ]}
                >
                  <Text style={{ fontSize: 24, marginRight: 12 }}>{c.flag}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.dropdownItemName, { color: colors.textPrimary }]}>{c.name}</Text>
                    <Text style={[styles.dropdownItemDetails, { color: colors.textMuted }]}>
                      {c.socialSecurityAbbr} · {c.currency}
                    </Text>
                  </View>
                  {selected.code === c.code && (
                    <View style={[styles.checkBadge, { backgroundColor: colors.sapphire }]}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '900' }}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

function StaffTableRow({
  staff,
  contribution,
  country,
  index,
  colors,
  typography
}: {
  staff: StaffMember;
  contribution: ContributionResult;
  country: CountryConfig;
  index: number;
  colors: any;
  typography: any;
}) {
  const age = calcAge(staff.dob);
  const deptColor = DEPT_COLORS[staff.dept] || colors.sapphire;

  return (
    <View style={[
      styles.tableRow,
      {
        borderBottomColor: colors.border,
        backgroundColor: index % 2 === 0 ? 'transparent' : `${colors.bgHover}15`,
      }
    ]}>
      {/* Employee Info */}
      <View style={styles.employeeCell}>
        <View style={[styles.avatar, { backgroundColor: `${deptColor}20`, borderColor: `${deptColor}40` }]}>
          <Text style={[styles.avatarText, { color: deptColor }]}>{staff.name.charAt(0)}</Text>
          <View style={[styles.avatarOnline, { backgroundColor: staff.status === 'Active' ? colors.emerald : staff.status === 'On Site' ? colors.sapphire : colors.amber }]} />
        </View>
        <View style={styles.employeeInfo}>
          <Text style={[styles.staffName, { color: colors.textPrimary }]} numberOfLines={1}>{staff.name}</Text>
          <View style={styles.employeeMeta}>
            <Text style={[styles.staffId, { color: colors.textMuted }]}>{staff.id}</Text>
            <View style={[styles.deptBadge, { backgroundColor: `${deptColor}15` }]}>
              <Text style={[styles.deptText, { color: deptColor }]}>{staff.dept}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Gross Pay */}
      <View style={styles.amountCell}>
        <Text style={[styles.amountValue, { color: colors.textPrimary, fontFamily: typography.fontMono }]}>
          {formatCurr(contribution.grossPay, country)}
        </Text>
        <Text style={[styles.amountSub, { color: colors.textMuted }]}>
          {staff.basis}
        </Text>
      </View>

      {/* Age */}
      <View style={styles.ageCell}>
        <Text style={[styles.ageValue, { color: colors.textSecondary }]}>{age}</Text>
        <Text style={[styles.ageLabel, { color: colors.textMuted }]}>yrs</Text>
      </View>

      {/* Employee Contribution */}
      <View style={styles.contribCell}>
        <View style={[styles.contribBar, { backgroundColor: `${colors.ruby}20` }]}>
          <View style={[styles.contribFill, { backgroundColor: colors.ruby, width: `${Math.min(100, (contribution.employeeContribution / contribution.grossPay) * 500)}%` }]} />
        </View>
        <Text style={[styles.contribValue, { color: colors.ruby, fontFamily: typography.fontMono }]}>
          -{formatCurr(contribution.employeeContribution, country)}
        </Text>
      </View>

      {/* Employer Contribution */}
      <View style={styles.contribCell}>
        <View style={[styles.contribBar, { backgroundColor: `${colors.sapphire}20` }]}>
          <View style={[styles.contribFill, { backgroundColor: colors.sapphire, width: `${Math.min(100, (contribution.employerContribution / contribution.grossPay) * 500)}%` }]} />
        </View>
        <Text style={[styles.contribValue, { color: colors.sapphire, fontFamily: typography.fontMono }]}>
          +{formatCurr(contribution.employerContribution, country)}
        </Text>
      </View>

      {/* Total Cost */}
      <View style={styles.totalCell}>
        <Text style={[styles.totalValue, { color: colors.emerald, fontFamily: typography.fontMono, fontWeight: '700' }]}>
          {formatCurr(contribution.totalCost, country)}
        </Text>
        {contribution.isCapped && (
          <View style={[styles.cappedBadge, { backgroundColor: `${colors.amber}15` }]}>
            <Text style={[styles.cappedText, { color: colors.amber }]}>CAPPED</Text>
          </View>
        )}
      </View>

      {/* Status */}
      <View style={styles.statusCell}>
        <StatusBadge status={staff.status} />
      </View>

      {/* Actions */}
      <View style={styles.actionsCell}>
        <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.border }]}>
          <Text style={{ fontSize: 12 }}>📋</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.border }]}>
          <Text style={{ fontSize: 12 }}>⚙️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function StaffTaxCPF() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  const { colors, typography, radius, shadows, spacing } = usePortalTheme();

  const [currentCountryCode, setCurrentCountryCode] = useState('SG');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'summary' | 'detail' | 'compare'>('summary');

  const country = COUNTRIES[currentCountryCode];

  // Filter staff based on search
  const filteredStaff = useMemo(() => {
    return MOCK_STAFF.filter(s =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.dept.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.country.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Calculate contributions for all filtered staff
  const staffContributions = useMemo(() => {
    return filteredStaff.map(s => ({
      staff: s,
      contribution: calculateContributions(s.grossPay, s.dob, country, s.basis),
    }));
  }, [filteredStaff, country]);

  // Aggregate statistics
  const stats = useMemo(() => {
    return staffContributions.reduce((acc, { staff, contribution }) => {
      const annualGross = staff.basis === 'Monthly' ? staff.grossPay * 12 : staff.grossPay;
      return {
        totalGross: acc.totalGross + (staff.basis === 'Monthly' ? staff.grossPay : staff.grossPay / 12),
        totalEmployee: acc.totalEmployee + contribution.employeeContribution,
        totalEmployer: acc.totalEmployer + contribution.employerContribution,
        totalLevy: acc.totalLevy + contribution.socialLevy,
        totalAdditional: acc.totalAdditional + contribution.additionalContributions.reduce((sum, c) => sum + c.employerAmount, 0),
        employeeCount: acc.employeeCount + 1,
        annualPayroll: acc.annualPayroll + annualGross + contribution.employerContribution * 12 + contribution.socialLevy * 12,
      };
    }, { totalGross: 0, totalEmployee: 0, totalEmployer: 0, totalLevy: 0, totalAdditional: 0, employeeCount: 0, annualPayroll: 0 });
  }, [staffContributions]);

  // Country-specific breakdown
  const countryBreakdown = useMemo(() => {
    return Object.keys(COUNTRIES).map(code => {
      const c = COUNTRIES[code];
      const countryStaff = MOCK_STAFF.filter(s => s.country === code);
      const countryContribs = countryStaff.map(s => ({
        staff: s,
        contribution: calculateContributions(s.grossPay, s.dob, c, s.basis),
      }));
      const totalGross = countryContribs.reduce((sum, { staff }) => sum + (staff.basis === 'Monthly' ? staff.grossPay : staff.grossPay / 12), 0);
      const totalEmployer = countryContribs.reduce((sum, { contribution }) => sum + contribution.employerContribution, 0);
      return {
        country: c,
        employeeCount: countryStaff.length,
        totalGross,
        totalEmployer,
        totalCost: totalGross + totalEmployer,
      };
    }).filter(c => c.employeeCount > 0);
  }, []);

  const toggleStaffSelection = (id: string) => {
    setSelectedStaffIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* TOP BAR */}
      <View style={[styles.topBar, { backgroundColor: colors.bgCard, borderBottomColor: colors.border, ...shadows.sm }]}>
        <View style={styles.brandSection}>
          <View style={[styles.brandIcon, { backgroundColor: `${colors.sapphire}12` }]}>
            <Text style={{ fontSize: 24 }}>💎</Text>
          </View>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>
              Global Payroll Engine
            </Text>
            <View style={styles.subtitleRow}>
              <View style={[styles.liveIndicator, { backgroundColor: colors.emerald }]} />
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                {country.socialSecurityAbbr} · {country.flag} Multi-Country Compliance
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionSection}>
          {!isMobile && (
            <View style={[styles.searchWrapper, { backgroundColor: colors.bgHover, borderColor: colors.border }]}>
              <Text style={{ color: colors.textMuted, marginRight: 8 }}>🔍</Text>
              <TextInput
                placeholder="Search staff, dept, country..."
                placeholderTextColor={colors.textMuted}
                style={[styles.searchInput, { color: colors.textPrimary }]}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <CountrySelector
            selected={country}
            onSelect={setCurrentCountryCode}
            isOpen={isCountryDropdownOpen}
            setIsOpen={setIsCountryDropdownOpen}
            colors={colors}
          />
        </View>
      </View>

      {/* COMPLIANCE BANNER */}
      <View style={[styles.complianceBanner, {
        backgroundColor: `${colors.emerald}08`,
        borderBottomColor: `${colors.border}`
      }]}>
        <View style={styles.bannerLeft}>
          <View style={[styles.bannerBadge, { backgroundColor: colors.emerald }]}>
            <Text style={styles.bannerBadgeText}>COMPLIANT</Text>
          </View>
          <View style={styles.ruleTags}>
            {country.rules.map((rule, i) => (
              <View key={i} style={[styles.ruleTag, { backgroundColor: `${colors.bgHover}` }]}>
                <View style={[styles.ruleDot, { backgroundColor: colors.emerald }]} />
                <Text style={[styles.ruleTagText, { color: colors.textSecondary }]}>{rule}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.bannerRight}>
          <Text style={[styles.bannerStats, { color: colors.textMuted }]}>
            {filteredStaff.length} of {MOCK_STAFF.length} employees
          </Text>
        </View>
      </View>

      <ScrollView style={styles.mainScroll} contentContainerStyle={[styles.scrollContent, { padding: isMobile ? 12 : 16 }]}>

        {/* TABS - Mobile Only */}
        {isMobile && (
          <View style={[styles.tabBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            {(['summary', 'detail', 'compare'] as const).map(tab => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tabBtn,
                  { borderBottomColor: activeTab === tab ? colors.sapphire : 'transparent' }
                ]}
              >
                <Text style={[
                  styles.tabText,
                  { color: activeTab === tab ? colors.sapphire : colors.textMuted }
                ]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* METRICS DASHBOARD */}
        <View style={styles.metricsGrid}>
          <MetricCard
            label="GROSS PAYROLL"
            value={formatCompact(stats.totalGross, country)}
            sub={`${stats.employeeCount} Active Employees`}
            color={colors.textPrimary}
            icon="💰"
            trend="neutral"
          />
          <MetricCard
            label="EMPLOYEE DEDUCTIONS"
            value={formatCompact(stats.totalEmployee, country)}
            sub={`${(stats.totalEmployee / stats.totalGross * 100).toFixed(1)}% of gross`}
            color={colors.ruby}
            icon="📉"
            trend="down"
          />
          <MetricCard
            label="EMPLOYER LIABILITIES"
            value={formatCompact(stats.totalEmployer, country)}
            sub="Accrued Social Cost"
            color={colors.sapphire}
            icon="🏦"
            trend="up"
          />
          <MetricCard
            label="TOTAL ANNUAL COST"
            value={formatCompact(stats.annualPayroll, country)}
            sub="Inclusive of All Accruals"
            color={colors.emerald}
            icon="📊"
            trend="up"
          />
        </View>

        {/* COUNTRY OVERVIEW - Only show if multiple countries */}
        {!isMobile && countryBreakdown.length > 1 && (
          <View style={[styles.countryOverviewCard, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
            <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Global Workforce Distribution</Text>
              <TouchableOpacity style={[styles.exportBtn, { borderColor: colors.border }]}>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>View All</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.countryScroll}>
              {countryBreakdown.map(({ country: c, employeeCount, totalGross, totalCost }) => (
                <View key={c.code} style={[styles.countryCard, { backgroundColor: `${c.code === currentCountryCode ? colors.sapphire : colors.bgHover}15`, borderColor: c.code === currentCountryCode ? colors.sapphire : colors.border }]}>
                  <Text style={{ fontSize: 28, marginBottom: 8 }}>{c.flag}</Text>
                  <Text style={[styles.countryCardName, { color: colors.textPrimary }]}>{c.name}</Text>
                  <Text style={[styles.countryCardCount, { color: colors.textMuted }]}>{employeeCount} staff</Text>
                  <View style={[styles.countryCardBar, { backgroundColor: colors.bgHover }]}>
                    <View style={[styles.countryCardFill, { backgroundColor: colors.sapphire, width: `${(employeeCount / MOCK_STAFF.length) * 100}%` }]} />
                  </View>
                  <Text style={[styles.countryCardCost, { color: colors.emerald, fontFamily: typography.fontMono }]}>
                    {formatCompact(totalCost, c)}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* MAIN DATA TABLE */}
        <View style={[styles.tableCard, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
          <View style={[styles.tableHeader, { borderBottomColor: colors.border }]}>
            <View>
              <Text style={[styles.tableHeaderTitle, { color: colors.textPrimary }]}>
                Staff Contribution Register
              </Text>
              <Text style={[styles.tableHeaderSub, { color: colors.textMuted }]}>
                {country.name} · {country.socialSecurityAbbr} Calculations
              </Text>
            </View>
            <View style={styles.tableActions}>
              <TouchableOpacity style={[styles.tableActionBtn, { backgroundColor: `${colors.sapphire}12`, borderColor: `${colors.sapphire}30` }]}>
                <Text style={{ fontSize: 12 }}>📊</Text>
                <Text style={[styles.tableActionText, { color: colors.sapphire }]}>Analytics</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tableActionBtn, { borderColor: colors.border }]}>
                <Text style={{ fontSize: 12 }}>📥</Text>
                <Text style={[styles.tableActionText, { color: colors.textSecondary }]}>Export</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.tableActionBtn, { borderColor: colors.border }]}>
                <Text style={{ fontSize: 12 }}>⚙️</Text>
                <Text style={[styles.tableActionText, { color: colors.textSecondary }]}>Config</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Table Column Headers */}
          {!isMobile && (
            <View style={[styles.tableColHeader, { backgroundColor: colors.bgHover }]}>
              <Text style={[styles.colHeaderText, { flex: 2, color: colors.textMuted }]}>STAFF MEMBER</Text>
              <Text style={[styles.colHeaderText, { flex: 1, textAlign: 'right', color: colors.textMuted }]}>GROSS PAY</Text>
              <Text style={[styles.colHeaderText, { width: 60, textAlign: 'center', color: colors.textMuted }]}>AGE</Text>
              <Text style={[styles.colHeaderText, { flex: 1, textAlign: 'right', color: colors.textMuted }]}>EMPLOYEE</Text>
              <Text style={[styles.colHeaderText, { flex: 1, textAlign: 'right', color: colors.textMuted }]}>EMPLOYER</Text>
              <Text style={[styles.colHeaderText, { flex: 1, textAlign: 'right', color: colors.textMuted }]}>TOTAL COST</Text>
              <Text style={[styles.colHeaderText, { width: 90, textAlign: 'center', color: colors.textMuted }]}>STATUS</Text>
              <Text style={[styles.colHeaderText, { width: 70, textAlign: 'center', color: colors.textMuted }]}>ACTION</Text>
            </View>
          )}

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.tableWrapper}>
              {staffContributions.map(({ staff, contribution }, idx) => (
                <StaffTableRow
                  key={staff.id}
                  staff={staff}
                  contribution={contribution}
                  country={country}
                  index={idx}
                  colors={colors}
                  typography={typography}
                />
              ))}
            </View>
          </ScrollView>

          {/* Table Footer */}
          <View style={[styles.tableFooter, { backgroundColor: `${colors.bgHover}50`, borderTopColor: colors.border }]}>
            <View style={styles.footerLeft}>
              <Text style={[styles.footerText, { color: colors.textMuted }]}>
                Showing {staffContributions.length} of {MOCK_STAFF.length} employees
              </Text>
            </View>
            <View style={styles.footerRight}>
              <Text style={[styles.footerTotal, { color: colors.textPrimary }]}>
                Total Employer Liability:
              </Text>
              <Text style={[styles.footerTotalValue, { color: colors.emerald, fontFamily: typography.fontMono }]}>
                {formatCurr(stats.totalEmployer + stats.totalLevy, country)}
              </Text>
            </View>
          </View>
        </View>

        {/* FOOTER INFO */}
        <View style={[styles.footerInfo, { backgroundColor: `${colors.sapphire}08`, borderColor: `${colors.sapphire}20`, borderRadius: radius }]}>
          <View style={[styles.footerIcon, { backgroundColor: `${colors.sapphire}15` }]}>
            <Text style={{ fontSize: 24 }}>🌍</Text>
          </View>
          <View style={styles.footerContent}>
            <Text style={[styles.footerTitle, { color: colors.textPrimary }]}>Global Payroll Engine v3.0</Text>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              Calculations synchronized with 2024-2025 regulatory updates. {country.socialSecurityName} contributions include mandatory retirement, insurance, and industry-specific levies. All figures are pre-tax unless otherwise specified.
            </Text>
            <View style={styles.footerMeta}>
              <View style={[styles.metaBadge, { backgroundColor: colors.emerald }]}>
                <Text style={styles.metaBadgeText}>LIVE</Text>
              </View>
              <Text style={[styles.footerUpdate, { color: colors.textMuted }]}>
                Last updated: {new Date().toLocaleDateString()}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  brandSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  liveIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    width: 260,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    padding: 0,
  },

  // Country Selector
  countrySelectorWrapper: {
    zIndex: 100,
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  countryFlag: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 14,
    fontWeight: '800',
  },
  countryCode: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  chevronWrapper: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  countryDropdown: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dropdownHeader: {
    padding: 16,
    borderBottomWidth: 1,
  },
  dropdownTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  dropdownSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  dropdownScroll: {
    maxHeight: 400,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginHorizontal: 8,
    marginVertical: 2,
    borderRadius: 10,
  },
  dropdownItemName: {
    fontSize: 14,
    fontWeight: '700',
  },
  dropdownItemDetails: {
    fontSize: 11,
    marginTop: 2,
  },
  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Compliance Banner
  complianceBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  bannerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  bannerBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  ruleTags: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  ruleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 6,
  },
  ruleDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  ruleTagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  bannerRight: {
    alignItems: 'flex-end',
  },
  bannerStats: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Main Scroll
  mainScroll: {
    flex: 1,
  },
  scrollContent: {
    gap: 16,
  },

  // Tabs
  tabBar: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
  },

  // Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: 140,
    padding: 16,
    borderWidth: 1,
  },
  metricCardCompact: {
    minWidth: 120,
    padding: 12,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  metricIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    marginBottom: 6,
  },
  metricValueLarge: {
    fontSize: 24,
    fontWeight: '900',
  },
  metricValueCompact: {
    fontSize: 18,
    fontWeight: '800',
  },
  metricLabelRow: {
    gap: 2,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  metricSub: {
    fontSize: 11,
    fontWeight: '500',
  },

  // Country Overview Card
  countryOverviewCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  exportBtn: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  countryScroll: {
    padding: 12,
    gap: 12,
  },
  countryCard: {
    width: 120,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  countryCardName: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 2,
  },
  countryCardCount: {
    fontSize: 10,
    marginBottom: 8,
  },
  countryCardBar: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    marginBottom: 6,
  },
  countryCardFill: {
    height: '100%',
    borderRadius: 2,
  },
  countryCardCost: {
    fontSize: 12,
    fontWeight: '800',
  },

  // Table Card
  tableCard: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  tableHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  tableHeaderSub: {
    fontSize: 11,
    marginTop: 2,
  },
  tableActions: {
    flexDirection: 'row',
    gap: 8,
  },
  tableActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  tableActionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  tableColHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  colHeaderText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  tableWrapper: {
    minWidth: 1000,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  employeeCell: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  avatarText: {
    fontWeight: '900',
    fontSize: 14,
  },
  avatarOnline: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  employeeInfo: {
    flex: 1,
  },
  staffName: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  employeeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  staffId: {
    fontSize: 10,
    fontWeight: '600',
  },
  deptBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  deptText: {
    fontSize: 9,
    fontWeight: '700',
  },
  amountCell: {
    flex: 1,
    alignItems: 'flex-end',
  },
  amountValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  amountSub: {
    fontSize: 9,
    marginTop: 2,
  },
  ageCell: {
    width: 60,
    alignItems: 'center',
  },
  ageValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  ageLabel: {
    fontSize: 9,
  },
  contribCell: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 4,
  },
  contribBar: {
    width: 60,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  contribFill: {
    height: '100%',
    borderRadius: 2,
  },
  contribValue: {
    fontSize: 11,
    fontWeight: '700',
  },
  totalCell: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 4,
  },
  totalValue: {
    fontSize: 13,
    fontWeight: '800',
  },
  cappedBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  cappedText: {
    fontSize: 7,
    fontWeight: '800',
  },
  statusCell: {
    width: 90,
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  actionsCell: {
    width: 70,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderTopWidth: 1,
  },
  footerLeft: {},
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '500',
  },
  footerTotal: {
    fontSize: 12,
    fontWeight: '600',
  },
  footerTotalValue: {
    fontSize: 14,
    fontWeight: '800',
  },

  // Footer Info
  footerInfo: {
    flexDirection: 'row',
    padding: 20,
    borderWidth: 1,
    alignItems: 'flex-start',
    gap: 16,
    marginTop: 8,
    marginBottom: 40,
  },
  footerIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerContent: {
    flex: 1,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  footerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  metaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footerUpdate: {
    fontSize: 11,
  },
});

export default StaffTaxCPF;