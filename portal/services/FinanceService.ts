import { apiClient } from '@/shared/api/apiClient';
import type { 
  ChartOfAccount, 
  JournalEntry, 
  CreateJournalEntryRequest, 
  ReverseJournalRequest,
  PlSummary,
  Voucher,
  FixedAsset,
  RunDepreciationRequest
} from '@/types/finance';
import type { PagedResponse } from '@/types/hr';

export class FinanceService {
  /**
   * Get chart of accounts
   */
  static async getAccounts(companyId?: number) {
    const url = companyId ? `/api/finance/accounts?companyId=${companyId}` : '/api/finance/accounts';
    return apiClient.get<ChartOfAccount[]>(url);
  }

  /**
   * Get a single account by ID
   */
  static async getAccountById(id: number) {
    return apiClient.get<ChartOfAccount>(`/api/finance/accounts/${id}`);
  }

  /**
   * Create a journal entry
   */
  static async createJournal(req: CreateJournalEntryRequest) {
    return apiClient.post<number>('/api/finance/journals', req);
  }

  /**
   * Post a journal entry
   */
  static async postJournal(id: number) {
    return apiClient.post<void>(`/api/finance/journals/${id}/post`);
  }

  /**
   * Reverse a posted journal entry
   */
  static async reverseJournal(id: number, req: ReverseJournalRequest) {
    return apiClient.post<number>(`/api/finance/journals/${id}/reverse`, req);
  }

  /**
   * Get a journal entry by ID
   */
  static async getJournalById(id: number) {
    return apiClient.get<JournalEntry>(`/api/finance/journals/${id}`);
  }

  /**
   * List journal entries (Paginated)
   */
  static async listJournals(params: { 
    companyId?: number; 
    fromDate?: string; 
    toDate?: string; 
    status?: string; 
    lastId?: number; 
    pageSize?: number;
  } = {}) {
    const query = new URLSearchParams();
    if (params.companyId) query.append('companyId', params.companyId.toString());
    if (params.fromDate) query.append('fromDate', params.fromDate);
    if (params.toDate) query.append('toDate', params.toDate);
    if (params.status) query.append('status', params.status);
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<JournalEntry>>(`/api/finance/journals?${query.toString()}`);
  }

  /**
   * P&L Summary
   */
  static async getPlSummary(params: { companyId?: number; fromDate?: string; toDate?: string } = {}) {
    const query = new URLSearchParams();
    if (params.companyId) query.append('companyId', params.companyId.toString());
    if (params.fromDate) query.append('fromDate', params.fromDate);
    if (params.toDate) query.append('toDate', params.toDate);

    return apiClient.get<PlSummary>(`/api/finance/pl-summary?${query.toString()}`);
  }

  /**
   * List vouchers (Paginated)
   */
  static async listVouchers(params: { status?: string; lastId?: number; pageSize?: number } = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<Voucher>>(`/api/finance/vouchers?${query.toString()}`);
  }

  /**
   * List fixed assets (Paginated)
   */
  static async listAssets(params: { status?: string; lastId?: number; pageSize?: number } = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.lastId) query.append('lastId', params.lastId.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());

    return apiClient.get<PagedResponse<FixedAsset>>(`/api/finance/assets?${query.toString()}`);
  }

  /**
   * Run monthly depreciation
   */
  static async runDepreciation(req: RunDepreciationRequest) {
    return apiClient.post<number>('/api/finance/assets/depreciation', req);
  }
}
