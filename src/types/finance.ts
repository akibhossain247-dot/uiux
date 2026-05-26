import { PagedResponse } from './hr';

export interface ChartOfAccount {
  accountId: number;
  accountCode: string;
  accountName: string;
  accountType: string;
  balance: number;
  currency: string;
}

export interface JournalEntry {
  entryId: number;
  entryDate: string;
  reference: string;
  description: string;
  status: string;
  totalDebit: number;
  totalCredit: number;
}

export interface JournalLine {
  accountId: number;
  debit: number;
  credit: number;
  description?: string;
}

export interface CreateJournalEntryRequest {
  tenantId?: number;
  companyId?: number;
  entryDate: string;
  reference: string;
  description: string;
  lines: JournalLine[];
}

export interface ReverseJournalRequest {
  reason: string;
}

export interface PlSummary {
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
  revenueByAccount: Record<string, number>;
  expenseByAccount: Record<string, number>;
}

export interface Voucher {
  voucherId: number;
  voucherNumber: string;
  voucherDate: string;
  voucherType: string;
  amount: number;
  status: string;
}

export interface FixedAsset {
  assetId: number;
  assetName: string;
  assetCode: string;
  purchaseDate: string;
  purchaseValue: number;
  currentValue: number;
  depreciationRate: number;
  status: string;
}

export interface RunDepreciationRequest {
  year: number;
  month: number;
}
