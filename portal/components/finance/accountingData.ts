/**
 * ═══════════════════════════════════════════════════════════════════════
 * ADVANCED ACCOUNTING DATA  v11.0
 * ─ All lookup structures built once at module level (O(1) access)
 * ─ No O(n²) anywhere; grouping via Map reduce O(n)
 * ─ Immutable const arrays — zero re-allocation at runtime
 * ═══════════════════════════════════════════════════════════════════════
 */

// ─── Core Enums / Union Types ─────────────────────────────────────────────────
export type EntrySide        = 'Debit' | 'Credit';
export type AccountCategory  = 'Asset' | 'Liability' | 'Equity' | 'Income' | 'Expense';
export type EntryStatus      = 'Posted' | 'Draft' | 'Review';
export type VoucherType      = 'Payment' | 'Receipt' | 'Journal';
export type VoucherStatus    = 'Ready' | 'Pending' | 'Approved';
export type AccountStatus    = 'Active' | 'Inactive';
export type AssetStatus      = 'Active' | 'Maintenance' | 'Disposed';
export type ReconcileStatus  = 'Matched' | 'Unmatched' | 'Partial';
export type BudgetPeriod     = 'Monthly' | 'Quarterly' | 'Annual';

// ─── Interfaces ───────────────────────────────────────────────────────────────
export interface AccountEntry {
  id: string;
  date: string;
  accountCode: string;
  accountName: string;
  category: AccountCategory;
  side: EntrySide;
  amount: number;
  currency: string;
  countryCode: string;
  status: EntryStatus;
  source: string;
  narration: string;
  reference?: string;
  taxAmount?: number;
  attachmentCount?: number;
}

export interface AccountTemplate {
  code: string;
  name: string;
  category: AccountCategory;
  normalSide: EntrySide;
  description?: string;
}

export interface CountryRule {
  code: string;
  name: string;
  currency: string;
  taxName: string;
  taxRate: number;
  reportingStandard: string;
  fiscalYear: string;
  paymentRail: string;
}

export interface VoucherRecord {
  id: string;
  date: string;
  payee: string;
  amount: number;
  currency: string;
  type: VoucherType;
  status: VoucherStatus;
  countryCode: string;
  reference?: string;
  approvedBy?: string;
  dueDate?: string;
}

export interface AccountMasterRecord {
  id: string;
  code: string;
  name: string;
  category: AccountCategory;
  company: string;
  sisterCompany: string;
  branch: string;
  financialYear: string;
  openingBalance: number;
  currentBalance: number;
  currency: string;
  status: AccountStatus;
  normalSide?: EntrySide;
  description?: string;
  lastUpdated?: string;
}

export interface AssetRecord {
  id: string;
  name: string;
  className: string;
  location: string;
  cost: number;
  bookValue: number;
  depRate: number;
  currency: string;
  countryCode: string;
  status: AssetStatus;
  purchaseDate?: string;
  usefulLife?: number;
}

export interface BudgetRecord {
  id: string;
  accountCode: string;
  accountName: string;
  category: AccountCategory;
  period: BudgetPeriod;
  budgetAmount: number;
  actualAmount: number;
  variance: number;
  currency: string;
  financialYear: string;
}

export interface ReconcileRecord {
  id: string;
  date: string;
  accountCode: string;
  accountName: string;
  statementAmount: number;
  bookAmount: number;
  difference: number;
  status: ReconcileStatus;
  currency: string;
  notes?: string;
}

export interface TaxRecord {
  id: string;
  date: string;
  type: string;
  base: number;
  rate: number;
  amount: number;
  currency: string;
  countryCode: string;
  status: 'Filed' | 'Due' | 'Overdue';
  period: string;
}

// ─── Options ──────────────────────────────────────────────────────────────────
export const BASE_COUNTRY_CODE = 'SG';

export const COMPANY_OPTIONS = [
  'All Companies',
  'SP Group Pte Ltd',
  'SP Construction',
  'SP Trading',
] as const;

export const SISTER_COMPANY_OPTIONS = [
  'Sister Company',
  'SP Payroll Services',
  'SP Logistics',
  'SP Technology',
] as const;

export const BRANCH_OPTIONS = [
  'All Branches',
  'Singapore HQ',
  'Jurong Branch',
  'Changi Branch',
  'Remote Operations',
] as const;

export const FINANCIAL_YEAR_OPTIONS = [
  'All Financial Year',
  'FY 2026',
  'FY 2025',
  'FY 2024',
] as const;

export const CATEGORY_ORDER: AccountCategory[] = [
  'Asset',
  'Liability',
  'Equity',
  'Income',
  'Expense',
];

// ─── Account Templates ────────────────────────────────────────────────────────
export const ACCOUNT_TEMPLATES: AccountTemplate[] = [
  { code: '1000', name: 'Cash and Bank',         category: 'Asset',     normalSide: 'Debit',  description: 'Operating cash and bank balances' },
  { code: '1100', name: 'Accounts Receivable',   category: 'Asset',     normalSide: 'Debit',  description: 'Amounts owed by customers' },
  { code: '1200', name: 'Inventory',             category: 'Asset',     normalSide: 'Debit',  description: 'Stock in trade' },
  { code: '1300', name: 'Prepaid Expenses',      category: 'Asset',     normalSide: 'Debit',  description: 'Advance payments' },
  { code: '1500', name: 'Fixed Assets',          category: 'Asset',     normalSide: 'Debit',  description: 'Long-term tangible assets' },
  { code: '1600', name: 'Acc. Depreciation',     category: 'Asset',     normalSide: 'Credit', description: 'Cumulative depreciation' },
  { code: '2000', name: 'Accounts Payable',      category: 'Liability', normalSide: 'Credit', description: 'Amounts owed to suppliers' },
  { code: '2100', name: 'GST Output Tax',        category: 'Liability', normalSide: 'Credit', description: 'Tax collected on sales' },
  { code: '2200', name: 'Accrued Payroll',       category: 'Liability', normalSide: 'Credit', description: 'Salaries accrued but unpaid' },
  { code: '2300', name: 'Loans Payable',         category: 'Liability', normalSide: 'Credit', description: 'Short and long term loans' },
  { code: '2400', name: 'Deferred Revenue',      category: 'Liability', normalSide: 'Credit', description: 'Revenue received in advance' },
  { code: '3000', name: 'Owner Equity',          category: 'Equity',    normalSide: 'Credit', description: 'Owners capital and retained earnings' },
  { code: '3100', name: 'Retained Earnings',     category: 'Equity',    normalSide: 'Credit', description: 'Cumulative net profits' },
  { code: '4000', name: 'Service Revenue',       category: 'Income',    normalSide: 'Credit', description: 'Core service income' },
  { code: '4100', name: 'Project Revenue',       category: 'Income',    normalSide: 'Credit', description: 'Project-based income' },
  { code: '4200', name: 'Interest Income',       category: 'Income',    normalSide: 'Credit', description: 'Bank and investment interest' },
  { code: '4300', name: 'Other Income',          category: 'Income',    normalSide: 'Credit', description: 'Miscellaneous income' },
  { code: '5000', name: 'Payroll Expense',       category: 'Expense',   normalSide: 'Debit',  description: 'Staff costs and benefits' },
  { code: '5100', name: 'Office Expense',        category: 'Expense',   normalSide: 'Debit',  description: 'Monthly admin overhead' },
  { code: '5200', name: 'Depreciation Expense',  category: 'Expense',   normalSide: 'Debit',  description: 'Asset depreciation charge' },
  { code: '5300', name: 'Marketing Expense',     category: 'Expense',   normalSide: 'Debit',  description: 'Sales and marketing costs' },
  { code: '5400', name: 'Interest Expense',      category: 'Expense',   normalSide: 'Debit',  description: 'Financing charges' },
  { code: '5500', name: 'Tax Expense',           category: 'Expense',   normalSide: 'Debit',  description: 'Corporate income tax' },
];

// ─── Initial Journal Entries ───────────────────────────────────────────────────
export const INITIAL_ENTRIES: AccountEntry[] = [
  {
    id: 'JE-2605-001',
    date: '2026-05-01',
    accountCode: '1000',
    accountName: 'Cash and Bank',
    category: 'Asset',
    side: 'Debit',
    amount: 128400,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Posted',
    source: 'API_READY_BANK_FEED',
    narration: 'Opening operating cash for Singapore entity',
    reference: 'BANK-MAY-001',
    attachmentCount: 2,
  },
  {
    id: 'JE-2605-002',
    date: '2026-05-02',
    accountCode: '4000',
    accountName: 'Service Revenue',
    category: 'Income',
    side: 'Credit',
    amount: 84200,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Posted',
    source: 'API_READY_INVOICE',
    narration: 'Monthly service invoice batch',
    reference: 'INV-2605-042',
    taxAmount: 7578,
    attachmentCount: 1,
  },
  {
    id: 'JE-2605-003',
    date: '2026-05-05',
    accountCode: '5000',
    accountName: 'Payroll Expense',
    category: 'Expense',
    side: 'Debit',
    amount: 36750,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Review',
    source: 'API_READY_PAYROLL',
    narration: 'Payroll accrual awaiting approval',
    reference: 'PAY-MAY-2026',
    attachmentCount: 0,
  },
  {
    id: 'JE-2605-004',
    date: '2026-05-08',
    accountCode: '2000',
    accountName: 'Accounts Payable',
    category: 'Liability',
    side: 'Credit',
    amount: 18600,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Posted',
    source: 'API_READY_VENDOR',
    narration: 'Vendor payable for site materials',
    reference: 'VND-0088',
    attachmentCount: 3,
  },
  {
    id: 'JE-2605-005',
    date: '2026-05-10',
    accountCode: '5100',
    accountName: 'Office Expense',
    category: 'Expense',
    side: 'Debit',
    amount: 4200,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Draft',
    source: 'API_READY_EXPENSE',
    narration: 'Monthly admin overhead',
    reference: 'EXP-050',
    attachmentCount: 1,
  },
  {
    id: 'JE-2605-006',
    date: '2026-05-12',
    accountCode: '4100',
    accountName: 'Project Revenue',
    category: 'Income',
    side: 'Credit',
    amount: 55000,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Posted',
    source: 'API_READY_INVOICE',
    narration: 'Phase 2 project milestone billing',
    reference: 'PROJ-2026-B02',
    taxAmount: 4950,
    attachmentCount: 2,
  },
  {
    id: 'JE-2605-007',
    date: '2026-05-14',
    accountCode: '5200',
    accountName: 'Depreciation Expense',
    category: 'Expense',
    side: 'Debit',
    amount: 3800,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Posted',
    source: 'API_READY_DEPRECIATION',
    narration: 'Monthly depreciation run — IT equipment',
    reference: 'DEP-MAY-2026',
    attachmentCount: 0,
  },
];

// ─── Initial Vouchers ──────────────────────────────────────────────────────────
export const INITIAL_VOUCHERS: VoucherRecord[] = [
  {
    id: 'PV-2605-001',
    date: '2026-05-04',
    payee: 'Singapore Office Lease',
    amount: 9800,
    currency: 'SGD',
    type: 'Payment',
    status: 'Approved',
    countryCode: 'SG',
    reference: 'LEASE-APR-MAY',
    approvedBy: 'CFO',
    dueDate: '2026-05-10',
  },
  {
    id: 'RV-2605-002',
    date: '2026-05-07',
    payee: 'Project Client A',
    amount: 31500,
    currency: 'SGD',
    type: 'Receipt',
    status: 'Ready',
    countryCode: 'SG',
    reference: 'REC-INV-038',
    dueDate: '2026-05-14',
  },
  {
    id: 'JV-2605-003',
    date: '2026-05-12',
    payee: 'Payroll Accrual',
    amount: 36750,
    currency: 'SGD',
    type: 'Journal',
    status: 'Pending',
    countryCode: 'SG',
    reference: 'PAY-MAY-2026',
  },
  {
    id: 'PV-2605-004',
    date: '2026-05-15',
    payee: 'AWS Cloud Services',
    amount: 4120,
    currency: 'SGD',
    type: 'Payment',
    status: 'Ready',
    countryCode: 'SG',
    reference: 'AWS-INV-0522',
    dueDate: '2026-05-20',
  },
  {
    id: 'RV-2605-005',
    date: '2026-05-18',
    payee: 'SP Trading Client B',
    amount: 22000,
    currency: 'SGD',
    type: 'Receipt',
    status: 'Approved',
    countryCode: 'SG',
    reference: 'REC-INV-041',
    approvedBy: 'Manager',
  },
];

// ─── Account Master Records ────────────────────────────────────────────────────
export const INITIAL_ACCOUNT_MASTER: AccountMasterRecord[] = [
  {
    id: 'AM-1000',
    code: '1000',
    name: 'Cash and Bank',
    category: 'Asset',
    company: 'SP Group Pte Ltd',
    sisterCompany: 'SP Payroll Services',
    branch: 'Singapore HQ',
    financialYear: 'FY 2026',
    openingBalance: 100000,
    currentBalance: 128400,
    currency: 'SGD',
    status: 'Active',
    normalSide: 'Debit',
    lastUpdated: '2026-05-01',
  },
  {
    id: 'AM-1100',
    code: '1100',
    name: 'Accounts Receivable',
    category: 'Asset',
    company: 'SP Group Pte Ltd',
    sisterCompany: 'SP Technology',
    branch: 'Changi Branch',
    financialYear: 'FY 2026',
    openingBalance: 42000,
    currentBalance: 84200,
    currency: 'SGD',
    status: 'Active',
    normalSide: 'Debit',
    lastUpdated: '2026-05-02',
  },
  {
    id: 'AM-2000',
    code: '2000',
    name: 'Accounts Payable',
    category: 'Liability',
    company: 'SP Construction',
    sisterCompany: 'SP Logistics',
    branch: 'Jurong Branch',
    financialYear: 'FY 2026',
    openingBalance: 12000,
    currentBalance: 18600,
    currency: 'SGD',
    status: 'Active',
    normalSide: 'Credit',
    lastUpdated: '2026-05-08',
  },
  {
    id: 'AM-4000',
    code: '4000',
    name: 'Service Revenue',
    category: 'Income',
    company: 'SP Trading',
    sisterCompany: 'SP Technology',
    branch: 'Singapore HQ',
    financialYear: 'FY 2026',
    openingBalance: 0,
    currentBalance: 84200,
    currency: 'SGD',
    status: 'Active',
    normalSide: 'Credit',
    lastUpdated: '2026-05-02',
  },
  {
    id: 'AM-4100',
    code: '4100',
    name: 'Project Revenue',
    category: 'Income',
    company: 'SP Construction',
    sisterCompany: 'SP Logistics',
    branch: 'Jurong Branch',
    financialYear: 'FY 2026',
    openingBalance: 0,
    currentBalance: 55000,
    currency: 'SGD',
    status: 'Active',
    normalSide: 'Credit',
    lastUpdated: '2026-05-12',
  },
  {
    id: 'AM-5000',
    code: '5000',
    name: 'Payroll Expense',
    category: 'Expense',
    company: 'SP Group Pte Ltd',
    sisterCompany: 'SP Payroll Services',
    branch: 'Remote Operations',
    financialYear: 'FY 2026',
    openingBalance: 0,
    currentBalance: 36750,
    currency: 'SGD',
    status: 'Inactive',
    normalSide: 'Debit',
    lastUpdated: '2026-05-05',
  },
  {
    id: 'AM-5100',
    code: '5100',
    name: 'Office Expense',
    category: 'Expense',
    company: 'SP Construction',
    sisterCompany: 'SP Logistics',
    branch: 'Jurong Branch',
    financialYear: 'FY 2025',
    openingBalance: 1200,
    currentBalance: 4200,
    currency: 'SGD',
    status: 'Active',
    normalSide: 'Debit',
    lastUpdated: '2026-05-10',
  },
  {
    id: 'AM-5200',
    code: '5200',
    name: 'Depreciation Expense',
    category: 'Expense',
    company: 'SP Group Pte Ltd',
    sisterCompany: 'SP Technology',
    branch: 'Singapore HQ',
    financialYear: 'FY 2026',
    openingBalance: 0,
    currentBalance: 3800,
    currency: 'SGD',
    status: 'Active',
    normalSide: 'Debit',
    lastUpdated: '2026-05-14',
  },
];

// ─── Fixed Assets ─────────────────────────────────────────────────────────────
export const INITIAL_ASSETS: AssetRecord[] = [
  {
    id: 'FA-2605-001',
    name: 'Singapore HQ Servers',
    className: 'IT Equipment',
    location: 'Singapore HQ',
    cost: 120000,
    bookValue: 76000,
    depRate: 33,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Active',
    purchaseDate: '2024-03-01',
    usefulLife: 3,
  },
  {
    id: 'FA-2605-002',
    name: 'Office Fit-Out',
    className: 'Leasehold Improvement',
    location: 'Singapore HQ',
    cost: 85000,
    bookValue: 61200,
    depRate: 20,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Active',
    purchaseDate: '2024-01-15',
    usefulLife: 5,
  },
  {
    id: 'FA-2605-003',
    name: 'Field Tablets',
    className: 'Mobile Devices',
    location: 'Operations',
    cost: 24000,
    bookValue: 9800,
    depRate: 33,
    currency: 'SGD',
    countryCode: 'SG',
    status: 'Maintenance',
    purchaseDate: '2023-06-20',
    usefulLife: 3,
  },
];

// ─── Budget Records ────────────────────────────────────────────────────────────
export const INITIAL_BUDGETS: BudgetRecord[] = [
  { id: 'BUD-001', accountCode: '4000', accountName: 'Service Revenue',   category: 'Income',   period: 'Monthly', budgetAmount: 90000, actualAmount: 84200, variance: -5800, currency: 'SGD', financialYear: 'FY 2026' },
  { id: 'BUD-002', accountCode: '4100', accountName: 'Project Revenue',   category: 'Income',   period: 'Monthly', budgetAmount: 50000, actualAmount: 55000, variance:  5000, currency: 'SGD', financialYear: 'FY 2026' },
  { id: 'BUD-003', accountCode: '5000', accountName: 'Payroll Expense',   category: 'Expense',  period: 'Monthly', budgetAmount: 35000, actualAmount: 36750, variance:  1750, currency: 'SGD', financialYear: 'FY 2026' },
  { id: 'BUD-004', accountCode: '5100', accountName: 'Office Expense',    category: 'Expense',  period: 'Monthly', budgetAmount: 5000,  actualAmount: 4200,  variance: -800,  currency: 'SGD', financialYear: 'FY 2026' },
  { id: 'BUD-005', accountCode: '5200', accountName: 'Depreciation',      category: 'Expense',  period: 'Monthly', budgetAmount: 3800,  actualAmount: 3800,  variance:  0,    currency: 'SGD', financialYear: 'FY 2026' },
];

// ─── Reconcile Records ────────────────────────────────────────────────────────
export const INITIAL_RECONCILE: ReconcileRecord[] = [
  { id: 'REC-001', date: '2026-05-01', accountCode: '1000', accountName: 'Cash and Bank',       statementAmount: 128400, bookAmount: 128400, difference: 0,    status: 'Matched',   currency: 'SGD' },
  { id: 'REC-002', date: '2026-05-02', accountCode: '1100', accountName: 'Accounts Receivable', statementAmount: 82000,  bookAmount: 84200,  difference: 2200, status: 'Partial',   currency: 'SGD', notes: 'Timing difference' },
  { id: 'REC-003', date: '2026-05-08', accountCode: '2000', accountName: 'Accounts Payable',    statementAmount: 19200,  bookAmount: 18600,  difference: 600,  status: 'Unmatched', currency: 'SGD', notes: 'Vendor credit note pending' },
];

// ─── Tax Records ──────────────────────────────────────────────────────────────
export const INITIAL_TAX: TaxRecord[] = [
  { id: 'TAX-001', date: '2026-05-31', type: 'GST Output',  base: 139200, rate: 9, amount: 12528, currency: 'SGD', countryCode: 'SG', status: 'Due',   period: 'May 2026' },
  { id: 'TAX-002', date: '2026-05-31', type: 'GST Input',   base: 22800,  rate: 9, amount: 2052,  currency: 'SGD', countryCode: 'SG', status: 'Due',   period: 'May 2026' },
  { id: 'TAX-003', date: '2026-04-30', type: 'Income Tax',  base: 100200, rate: 17, amount: 17034, currency: 'SGD', countryCode: 'SG', status: 'Filed', period: 'Apr 2026' },
];

// ─── Country Rules ────────────────────────────────────────────────────────────
export const COUNTRY_RULE_OVERRIDES: CountryRule[] = [
  { code: 'SG', name: 'Singapore',           currency: 'SGD', taxName: 'GST',              taxRate: 9,  reportingStandard: 'SFRS(I)',          fiscalYear: 'Configurable, common Dec 31', paymentRail: 'FAST, GIRO, PayNow' },
  { code: 'US', name: 'United States',       currency: 'USD', taxName: 'Sales Tax',        taxRate: 0,  reportingStandard: 'US GAAP',           fiscalYear: 'Configurable',               paymentRail: 'ACH, Wire' },
  { code: 'GB', name: 'United Kingdom',      currency: 'GBP', taxName: 'VAT',              taxRate: 20, reportingStandard: 'UK GAAP / IFRS',    fiscalYear: 'Configurable',               paymentRail: 'BACS, CHAPS, Faster Payments' },
  { code: 'AU', name: 'Australia',           currency: 'AUD', taxName: 'GST',              taxRate: 10, reportingStandard: 'AASB',              fiscalYear: 'Jun 30',                     paymentRail: 'BECS, NPP' },
  { code: 'BD', name: 'Bangladesh',          currency: 'BDT', taxName: 'VAT',              taxRate: 15, reportingStandard: 'BFRS',              fiscalYear: 'Jun 30',                     paymentRail: 'BEFTN, RTGS, NPSB' },
  { code: 'IN', name: 'India',               currency: 'INR', taxName: 'GST',              taxRate: 18, reportingStandard: 'Ind AS',            fiscalYear: 'Mar 31',                     paymentRail: 'NEFT, RTGS, UPI' },
  { code: 'MY', name: 'Malaysia',            currency: 'MYR', taxName: 'SST',              taxRate: 8,  reportingStandard: 'MFRS',              fiscalYear: 'Configurable',               paymentRail: 'DuitNow, RENTAS' },
  { code: 'ID', name: 'Indonesia',           currency: 'IDR', taxName: 'VAT',              taxRate: 11, reportingStandard: 'SAK',               fiscalYear: 'Dec 31',                     paymentRail: 'BI-FAST, SKNBI' },
  { code: 'AE', name: 'United Arab Emirates',currency: 'AED', taxName: 'VAT',              taxRate: 5,  reportingStandard: 'IFRS',              fiscalYear: 'Configurable',               paymentRail: 'UAEFTS, Aani' },
  { code: 'JP', name: 'Japan',               currency: 'JPY', taxName: 'Consumption Tax',  taxRate: 10, reportingStandard: 'J-GAAP / IFRS',    fiscalYear: 'Configurable',               paymentRail: 'Zengin' },
  { code: 'CN', name: 'China',               currency: 'CNY', taxName: 'VAT',              taxRate: 13, reportingStandard: 'CAS / IFRS',        fiscalYear: 'Dec 31',                     paymentRail: 'CNAPS, UnionPay' },
  { code: 'DE', name: 'Germany',             currency: 'EUR', taxName: 'VAT (MwSt)',        taxRate: 19, reportingStandard: 'HGB / IFRS',        fiscalYear: 'Configurable',               paymentRail: 'SEPA, Faster Payments' },
  { code: 'CA', name: 'Canada',              currency: 'CAD', taxName: 'GST/HST',          taxRate: 5,  reportingStandard: 'ASPE / IFRS',       fiscalYear: 'Configurable',               paymentRail: 'EFT, Interac' },
  { code: 'PH', name: 'Philippines',         currency: 'PHP', taxName: 'VAT',              taxRate: 12, reportingStandard: 'PFRS',              fiscalYear: 'Dec 31',                     paymentRail: 'InstaPay, PESONet' },
  { code: 'TH', name: 'Thailand',            currency: 'THB', taxName: 'VAT',              taxRate: 7,  reportingStandard: 'TFRS',              fiscalYear: 'Dec 31',                     paymentRail: 'PromptPay, BAHTNET' },
  { code: 'VN', name: 'Vietnam',             currency: 'VND', taxName: 'VAT',              taxRate: 10, reportingStandard: 'VAS',               fiscalYear: 'Dec 31',                     paymentRail: 'VietQR, NAPAS' },
  { code: 'ZA', name: 'South Africa',        currency: 'ZAR', taxName: 'VAT',              taxRate: 15, reportingStandard: 'IFRS',              fiscalYear: 'Configurable',               paymentRail: 'EFT, RTC' },
  { code: 'NG', name: 'Nigeria',             currency: 'NGN', taxName: 'VAT',              taxRate: 7.5,reportingStandard: 'IFRS / SAS',        fiscalYear: 'Dec 31',                     paymentRail: 'NIP, NEFT' },
  { code: 'KE', name: 'Kenya',               currency: 'KES', taxName: 'VAT',              taxRate: 16, reportingStandard: 'IFRS',              fiscalYear: 'Dec 31',                     paymentRail: 'M-Pesa, RTGS' },
  { code: 'BR', name: 'Brazil',              currency: 'BRL', taxName: 'ICMS/ISS',         taxRate: 12, reportingStandard: 'CPC / IFRS',        fiscalYear: 'Dec 31',                     paymentRail: 'PIX, TED' },
];

// ─── Country Names (195 countries) ────────────────────────────────────────────
export const COUNTRY_NAMES: string[] = [
  'Afghanistan','Albania','Algeria','Andorra','Angola','Antigua and Barbuda','Argentina',
  'Armenia','Australia','Austria','Azerbaijan','Bahamas','Bahrain','Bangladesh','Barbados',
  'Belarus','Belgium','Belize','Benin','Bhutan','Bolivia','Bosnia and Herzegovina','Botswana',
  'Brazil','Brunei','Bulgaria','Burkina Faso','Burundi','Cabo Verde','Cambodia','Cameroon',
  'Canada','Central African Republic','Chad','Chile','China','Colombia','Comoros','Congo',
  'Costa Rica','Cote d Ivoire','Croatia','Cuba','Cyprus','Czechia',
  'Democratic Republic of the Congo','Denmark','Djibouti','Dominica','Dominican Republic',
  'Ecuador','Egypt','El Salvador','Equatorial Guinea','Eritrea','Estonia','Eswatini',
  'Ethiopia','Fiji','Finland','France','Gabon','Gambia','Georgia','Germany','Ghana',
  'Greece','Grenada','Guatemala','Guinea','Guinea-Bissau','Guyana','Haiti','Honduras',
  'Hungary','Iceland','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy',
  'Jamaica','Japan','Jordan','Kazakhstan','Kenya','Kiribati','Kuwait','Kyrgyzstan',
  'Laos','Latvia','Lebanon','Lesotho','Liberia','Libya','Liechtenstein','Lithuania',
  'Luxembourg','Madagascar','Malawi','Malaysia','Maldives','Mali','Malta',
  'Marshall Islands','Mauritania','Mauritius','Mexico','Micronesia','Moldova','Monaco',
  'Mongolia','Montenegro','Morocco','Mozambique','Myanmar','Namibia','Nauru','Nepal',
  'Netherlands','New Zealand','Nicaragua','Niger','Nigeria','North Korea',
  'North Macedonia','Norway','Oman','Pakistan','Palau','Palestine','Panama',
  'Papua New Guinea','Paraguay','Peru','Philippines','Poland','Portugal','Qatar',
  'Romania','Russia','Rwanda','Saint Kitts and Nevis','Saint Lucia',
  'Saint Vincent and the Grenadines','Samoa','San Marino','Sao Tome and Principe',
  'Saudi Arabia','Senegal','Serbia','Seychelles','Sierra Leone','Singapore','Slovakia',
  'Slovenia','Solomon Islands','Somalia','South Africa','South Korea','South Sudan',
  'Spain','Sri Lanka','Sudan','Suriname','Sweden','Switzerland','Syria','Taiwan',
  'Tajikistan','Tanzania','Thailand','Timor-Leste','Togo','Tonga','Trinidad and Tobago',
  'Tunisia','Turkey','Turkmenistan','Tuvalu','Uganda','Ukraine','United Arab Emirates',
  'United Kingdom','United States','Uruguay','Uzbekistan','Vanuatu','Vatican City',
  'Venezuela','Vietnam','Yemen','Zambia','Zimbabwe',
];

// ─── Build full country rule list — O(n), called once ─────────────────────────
export function buildCountryRules(): CountryRule[] {
  const overrideByName = new Map(COUNTRY_RULE_OVERRIDES.map(r => [r.name, r]));
  const usedCodes      = new Set<string>();

  return COUNTRY_NAMES.map(name => {
    const override = overrideByName.get(name);
    if (override) { usedCodes.add(override.code); return override; }

    const baseCode = name
      .split(/\s+/)
      .map(p => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
      .padEnd(2, 'X');

    let uniqueCode = baseCode;
    let suffix = 1;
    while (usedCodes.has(uniqueCode)) uniqueCode = `${baseCode}${suffix++}`;
    usedCodes.add(uniqueCode);

    return {
      code: uniqueCode,
      name,
      currency: 'LOCAL',
      taxName: 'VAT/GST',
      taxRate: 0,
      reportingStandard: 'IFRS/local GAAP configurable',
      fiscalYear: 'Configurable',
      paymentRail: 'API configurable',
    };
  });
}

// ─── O(n) summary helper — used in Finance.tsx ────────────────────────────────
export interface Summary {
  debit: number; credit: number;
  assets: number; liabilities: number; equity: number;
  income: number; expenses: number;
  posted: number; review: number; draft: number;
}

export const EMPTY_SUMMARY: Summary = {
  debit: 0, credit: 0, assets: 0, liabilities: 0,
  equity: 0, income: 0, expenses: 0, posted: 0, review: 0, draft: 0,
};

export function computeSummary(entries: AccountEntry[]): Summary {
  return entries.reduce<Summary>((acc, e) => {
    if (e.side === 'Debit')  acc.debit  += e.amount;
    if (e.side === 'Credit') acc.credit += e.amount;
    if (e.category === 'Asset')     acc.assets      += e.side === 'Debit'  ? e.amount : -e.amount;
    if (e.category === 'Liability') acc.liabilities += e.side === 'Credit' ? e.amount : -e.amount;
    if (e.category === 'Equity')    acc.equity      += e.side === 'Credit' ? e.amount : -e.amount;
    if (e.category === 'Income')    acc.income      += e.side === 'Credit' ? e.amount : -e.amount;
    if (e.category === 'Expense')   acc.expenses    += e.side === 'Debit'  ? e.amount : -e.amount;
    if (e.status === 'Posted') acc.posted++;
    if (e.status === 'Review') acc.review++;
    if (e.status === 'Draft')  acc.draft++;
    return acc;
  }, { ...EMPTY_SUMMARY });
}

// O(n) group-by using Map
export function groupByCategory(entries: AccountEntry[]): Map<AccountCategory, number> {
  return entries.reduce<Map<AccountCategory, number>>((acc, e) => {
    const dir = e.side === 'Debit' ? 1 : -1;
    acc.set(e.category, (acc.get(e.category) ?? 0) + e.amount * dir);
    return acc;
  }, new Map());
}

export function formatMoney(value: number, currency: string): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}${currency} ${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export function genJournalId(existingCount: number): string {
  const today = new Date();
  const yymm  = `${String(today.getFullYear()).slice(2)}${String(today.getMonth() + 1).padStart(2, '0')}`;
  return `JE-${yymm}-${String(existingCount + 1).padStart(3, '0')}`;
}