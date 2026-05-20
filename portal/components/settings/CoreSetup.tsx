import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
  Easing,
  Modal,
  ActivityIndicator,
  Switch,
  Platform,
  KeyboardAvoidingView,
  Alert,
  Dimensions,
  StatusBar,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

/**
 * ═══════════════════════════════════════════════════════════════════════
 * CORE MULTI-TENANCY SETUP v13.0 — ULTRA EDITION · PREMIUM UI
 * ═══════════════════════════════════════════════════════════════════════
 * Full CRUD: Tenants · Companies · Sister Companies · Branches ·
 *            Departments · Plants · Warehouses · Currencies · Fiscal Years
 * ═══════════════════════════════════════════════════════════════════════
 */

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSIVE HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const IS_SMALL = SCREEN_W < 380;
const IS_TABLET = SCREEN_W >= 768;
const MODAL_W = IS_TABLET ? Math.min(680, SCREEN_W - 64) : SCREEN_W - 24;

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS & CONFIG
// ─────────────────────────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:5274';
const DEFAULT_TENANT_ID = 1;
const DEFAULT_COMPANY_ID = 1;
const PAGE_SIZE = 20;
const USE_MOCK = true;

type SubTab =
  | 'tenants'
  | 'companies'
  | 'sistercompanies'
  | 'branches'
  | 'departments'
  | 'plants'
  | 'warehouses'
  | 'currencies'
  | 'fiscalyears'
  | 'projects';

const SUB_TABS: { id: SubTab; label: string; icon: string; color: string }[] = [
  { id: 'tenants', label: 'Tenants', icon: '🌐', color: '#C9A84C' },
  { id: 'companies', label: 'Companies', icon: '🏢', color: '#5B9BD5' },
  { id: 'sistercompanies', label: 'Sister Co.', icon: '🤝', color: '#A855F7' },
  { id: 'branches', label: 'Branches', icon: '📍', color: '#34D399' },
  { id: 'departments', label: 'Departments', icon: '👥', color: '#F97316' },
  { id: 'plants', label: 'Plants', icon: '🏭', color: '#EF4444' },
  { id: 'warehouses', label: 'Warehouses', icon: '📦', color: '#06B6D4' },
  { id: 'currencies', label: 'Currencies', icon: '💱', color: '#84CC16' },
  { id: 'fiscalyears', label: 'Fiscal Years', icon: '📅', color: '#EC4899' },
  { id: 'projects', label: 'Projects', icon: '📊', color: '#8B5CF6' },
];

// ─────────────────────────────────────────────────────────────────────────────
// API LAYER
// ─────────────────────────────────────────────────────────────────────────────
function buildEndpoint(
  tab: SubTab,
  tenantId: number,
  _companyId?: number,
  id?: number | string
): string {
  const base = `${BASE_URL}/api/v1/tenants/${tenantId}`;
  const idSuffix = id !== undefined ? `/${id}` : '';
  switch (tab) {
    case 'tenants':
      return id !== undefined
        ? `${BASE_URL}/api/v1/tenants/${id}`
        : `${BASE_URL}/api/v1/tenants`;
    default:
      return `${base}/${tab}${idSuffix}`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────
const MOCK_DATA: Record<SubTab, any[]> = {
  tenants: [
    { tenantId: 1, tenantCode: 'SP-GLOBAL', tenantName: 'S&P Group Global', adminEmail: 'admin@spgroup.sg', adminName: 'System Admin', tenantType: 'Enterprise', subscriptionPlan: 'Ultra', maxUsers: 500, maxCompanies: 20, aiEnabled: true, countryCode: 'SG', isActive: true },
    { tenantId: 2, tenantCode: 'SP-ASIA', tenantName: 'S&P Asia Pacific', adminEmail: 'admin.apac@spgroup.sg', adminName: 'APAC Admin', tenantType: 'Regional', subscriptionPlan: 'Pro', maxUsers: 200, maxCompanies: 8, aiEnabled: true, countryCode: 'MY', isActive: true },
  ],
  companies: [
    { companyId: 1, companyCode: 'SPPL', companyName: 'SP Group Pte Ltd', legalName: 'SP Group Private Limited', uen: '199201382D', gstRegistered: true, companyType: 'Holding', email: 'corp@spgroup.sg', baseCurrencyCode: 'SGD', isActive: true },
    { companyId: 2, companyCode: 'SPPG', companyName: 'SP PowerGrid Ltd', legalName: 'SP PowerGrid Limited', uen: '200600689G', gstRegistered: true, companyType: 'Subsidiary', email: 'pg@spgroup.sg', baseCurrencyCode: 'SGD', isActive: true },
    { companyId: 3, companyCode: 'SPSV', companyName: 'SP Services Ltd', legalName: 'SP Services Limited', uen: '199302554N', gstRegistered: true, companyType: 'Subsidiary', email: 'sv@spgroup.sg', baseCurrencyCode: 'SGD', isActive: true },
  ],
  sistercompanies: [
    { sisterCompanyId: 1, sisterCompanyCode: 'SPH', sisterCompanyName: 'SingPower Holdings', companyId: 1, legalName: 'SingPower Holdings Pte Ltd', countryCode: 'SG', ownershipPercentage: 100, relationshipType: 'Parent', isActive: true },
    { sisterCompanyId: 2, sisterCompanyCode: 'SPD', sisterCompanyName: 'SP Digital Pte Ltd', companyId: 1, legalName: 'SP Digital Private Limited', countryCode: 'SG', ownershipPercentage: 80, relationshipType: 'Affiliate', isActive: true },
  ],
  branches: [
    { branchId: 1, branchCode: 'HQ-JUR', branchName: 'HQ – Jurong', companyId: 1, branchType: 'Headquarters', city: 'Jurong East', postalCode: '609917', countryCode: 'SG', phone: '+65 6823 8888', branchManagerName: 'CEO Office', isActive: true },
    { branchId: 2, branchCode: 'BR-WEST', branchName: 'West Branch', companyId: 1, branchType: 'Regional', city: 'Buona Vista', postalCode: '138628', countryCode: 'SG', phone: '+65 6823 8881', branchManagerName: 'James Lim', isActive: true },
    { branchId: 3, branchCode: 'BR-NORTH', branchName: 'North Branch', companyId: 1, branchType: 'Regional', city: 'Woodlands', postalCode: '738315', countryCode: 'SG', phone: '+65 6823 8882', branchManagerName: 'Sarah Tan', isActive: true },
  ],
  departments: [
    { departmentId: 1, departmentCode: 'CONST', departmentName: 'Construction', companyId: 1, departmentType: 'Operations', costCenterCode: 'CC-001', departmentHeadName: 'Ahmad Razak', annualBudget: 5000000, budgetCurrency: 'SGD', isActive: true },
    { departmentId: 2, departmentCode: 'FIN', departmentName: 'Finance', companyId: 1, departmentType: 'Support', costCenterCode: 'CC-002', departmentHeadName: 'Lim Wei Ming', annualBudget: 2000000, budgetCurrency: 'SGD', isActive: true },
    { departmentId: 3, departmentCode: 'HRAD', departmentName: 'HR & Admin', companyId: 1, departmentType: 'Support', costCenterCode: 'CC-003', departmentHeadName: 'Maria Santos', annualBudget: 1500000, budgetCurrency: 'SGD', isActive: true },
    { departmentId: 4, departmentCode: 'IT', departmentName: 'Information Technology', companyId: 1, departmentType: 'Support', costCenterCode: 'CC-004', departmentHeadName: 'Kevin Ong', annualBudget: 3000000, budgetCurrency: 'SGD', isActive: true },
  ],
  plants: [
    { plantId: 1, plantCode: 'PLT-JUR', plantName: 'Jurong Manufacturing Plant', companyId: 1, plantType: 'Manufacturing', city: 'Jurong Industrial', postalCode: '629680', countryCode: 'SG', plantManagerName: 'David Lee', productionCapacity: 5000, capacityUOM: 'MT/Month', shiftPattern: '3-Shift', isActive: true },
    { plantId: 2, plantCode: 'PLT-TUA', plantName: 'Tuas Production Facility', companyId: 1, plantType: 'Processing', city: 'Tuas', postalCode: '638516', countryCode: 'SG', plantManagerName: 'Nelson Tan', productionCapacity: 3000, capacityUOM: 'MT/Month', shiftPattern: '2-Shift', isActive: true },
  ],
  warehouses: [
    { warehouseId: 1, warehouseCode: 'WH-JUR01', warehouseName: 'Jurong Main Warehouse', companyId: 1, warehouseType: 'General', city: 'Jurong East', postalCode: '609134', warehouseManagerName: 'Patrick Lim', totalAreaSQM: 12000, storageCapacity: 8000, isTemperatureControlled: false, isAutomated: true, hasRackingSystem: true, isActive: true },
    { warehouseId: 2, warehouseCode: 'WH-COLD01', warehouseName: 'Cold Chain Facility', companyId: 1, warehouseType: 'Cold Storage', city: 'Tuas', postalCode: '638320', warehouseManagerName: 'Aileen Goh', totalAreaSQM: 4500, storageCapacity: 2000, isTemperatureControlled: true, isAutomated: false, hasRackingSystem: true, isActive: true },
  ],
  currencies: [
    { currencyId: 1, currencyCode: 'SGD', currencyName: 'Singapore Dollar', currencySymbol: 'S$', exchangeRateToBase: 1.0, companyId: 1, isBaseCurrency: true, isActive: true },
    { currencyId: 2, currencyCode: 'MYR', currencyName: 'Malaysian Ringgit', currencySymbol: 'RM', exchangeRateToBase: 3.52, companyId: 1, isBaseCurrency: false, isActive: true },
    { currencyId: 3, currencyCode: 'USD', currencyName: 'US Dollar', currencySymbol: '$', exchangeRateToBase: 0.74, companyId: 1, isBaseCurrency: false, isActive: true },
    { currencyId: 4, currencyCode: 'EUR', currencyName: 'Euro', currencySymbol: '€', exchangeRateToBase: 0.68, companyId: 1, isBaseCurrency: false, isActive: true },
  ],
  fiscalyears: [
    { fiscalYearId: 1, fiscalYearCode: 'FY2025', fiscalYearName: 'Financial Year 2025', startDate: '2025-01-01', endDate: '2025-12-31', yearNumber: 2025, companyId: 1, isCurrent: true, isActive: true },
    { fiscalYearId: 2, fiscalYearCode: 'FY2024', fiscalYearName: 'Financial Year 2024', startDate: '2024-01-01', endDate: '2024-12-31', yearNumber: 2024, companyId: 1, isCurrent: false, isActive: true },
    { fiscalYearId: 3, fiscalYearCode: 'FY2026', fiscalYearName: 'Financial Year 2026', startDate: '2026-01-01', endDate: '2026-12-31', yearNumber: 2026, companyId: 1, isCurrent: false, isActive: false },
  ],
  projects: [
    { projectId: 1, projectCode: 'PRJ-INFRA-001', projectName: 'Sentosa Infrastructure Development', companyId: 1, projectType: 'Infrastructure', startDate: '2025-01-15', endDate: '2026-12-31', budgetAmount: 50000000, budgetCurrency: 'SGD', projectManagerName: 'Thomas Chen', clientName: 'Sentosa Development Corporation', status: 'In Progress', progressPercentage: 65, location: 'Sentosa Island, SG', isActive: true },
    { projectId: 2, projectCode: 'PRJ-MFNG-002', projectName: 'Manufacturing Plant Upgrade Phase 2', companyId: 1, projectType: 'Manufacturing', startDate: '2025-03-01', endDate: '2025-10-31', budgetAmount: 15000000, budgetCurrency: 'SGD', projectManagerName: 'David Lee', clientName: 'Internal', status: 'In Progress', progressPercentage: 45, location: 'Jurong, SG', isActive: true },
    { projectId: 3, projectCode: 'PRJ-DIGIT-003', projectName: 'Digital Transformation Initiative', companyId: 1, projectType: 'IT & Digital', startDate: '2025-02-01', endDate: '2026-03-31', budgetAmount: 8000000, budgetCurrency: 'SGD', projectManagerName: 'Kevin Ong', clientName: 'Internal', status: 'Planning', progressPercentage: 15, location: 'Singapore', isActive: true },
    { projectId: 4, projectCode: 'PRJ-SUPP-004', projectName: 'Supply Chain Optimization', companyId: 1, projectType: 'Operations', startDate: '2024-06-01', endDate: '2025-05-31', budgetAmount: 5000000, budgetCurrency: 'SGD', projectManagerName: 'Sarah Tan', clientName: 'Internal', status: 'Completed', progressPercentage: 100, location: 'Singapore', isActive: false },
  ],
};

async function apiFetch(url: string, options?: RequestInit) {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
      ...options,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.message || `HTTP ${res.status}`);
    return { data: json?.data ?? json, error: null };
  } catch (e: any) {
    return { data: null, error: e.message || 'Network error' };
  }
}

async function fetchList(tab: SubTab, tenantId: number, page: number, search: string) {
  if (USE_MOCK) {
    let list: any[] = MOCK_DATA[tab] ?? [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(item =>
        Object.values(item).some(v => String(v).toLowerCase().includes(q))
      );
    }
    await new Promise(r => setTimeout(r, 400));
    return { data: list, error: null, isDemoMode: true };
  }
  const url = buildEndpoint(tab, tenantId);
  const params = `?page=${page}&pageSize=${PAGE_SIZE}${search ? `&search=${encodeURIComponent(search)}` : ''}`;
  const result = await apiFetch(`${url}${params}`);
  if (result.error) {
    let list: any[] = MOCK_DATA[tab] ?? [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(item =>
        Object.values(item).some(v => String(v).toLowerCase().includes(q))
      );
    }
    return { data: list, error: null, isDemoMode: true };
  }
  return { ...result, isDemoMode: false };
}

async function createEntity(tab: SubTab, tenantId: number, body: Record<string, any>) {
  if (USE_MOCK) { await new Promise(r => setTimeout(r, 700)); return { data: { ...body, id: Math.random() }, error: null }; }
  return apiFetch(buildEndpoint(tab, tenantId), { method: 'POST', body: JSON.stringify(body) });
}

async function updateEntity(tab: SubTab, tenantId: number, id: number | string, body: Record<string, any>) {
  if (USE_MOCK) { await new Promise(r => setTimeout(r, 700)); return { data: body, error: null }; }
  return apiFetch(buildEndpoint(tab, tenantId, DEFAULT_COMPANY_ID, id), { method: 'PUT', body: JSON.stringify(body) });
}

async function deleteEntity(tab: SubTab, tenantId: number, id: number | string) {
  if (USE_MOCK) { await new Promise(r => setTimeout(r, 700)); return { data: true, error: null }; }
  return apiFetch(buildEndpoint(tab, tenantId, DEFAULT_COMPANY_ID, id), { method: 'DELETE' });
}

// ─────────────────────────────────────────────────────────────────────────────
// FORM SCHEMAS
// ─────────────────────────────────────────────────────────────────────────────
const ENTITY_FORMS: Record<SubTab, { label: string; key: string; type?: 'text' | 'number' | 'boolean' | 'email'; required?: boolean; section?: string }[]> = {
  tenants: [
    { label: 'Tenant Code', key: 'tenantCode', required: true, section: 'Identity' },
    { label: 'Tenant Name', key: 'tenantName', required: true, section: 'Identity' },
    { label: 'Tenant Type', key: 'tenantType', section: 'Identity' },
    { label: 'Admin Name', key: 'adminName', required: true, section: 'Admin' },
    { label: 'Admin Email', key: 'adminEmail', type: 'email', required: true, section: 'Admin' },
    { label: 'Admin Phone', key: 'adminPhone', section: 'Admin' },
    { label: 'Support Email', key: 'supportEmail', type: 'email', section: 'Admin' },
    { label: 'Subscription Plan', key: 'subscriptionPlan', section: 'Limits' },
    { label: 'Max Users', key: 'maxUsers', type: 'number', section: 'Limits' },
    { label: 'Max Companies', key: 'maxCompanies', type: 'number', section: 'Limits' },
    { label: 'Max Storage (GB)', key: 'maxStorageGB', type: 'number', section: 'Limits' },
    { label: 'AI Enabled', key: 'aiEnabled', type: 'boolean', section: 'Features' },
    { label: 'Country Code', key: 'countryCode', section: 'Region' },
    { label: 'Website', key: 'website', section: 'Region' },
  ],
  companies: [
    { label: 'Company Code', key: 'companyCode', required: true, section: 'Identity' },
    { label: 'Company Name', key: 'companyName', required: true, section: 'Identity' },
    { label: 'Legal Name', key: 'legalName', section: 'Identity' },
    { label: 'Trading Name', key: 'tradingName', section: 'Identity' },
    { label: 'Company Type', key: 'companyType', section: 'Identity' },
    { label: 'UEN', key: 'uen', section: 'Legal' },
    { label: 'GST Reg No.', key: 'gstRegistrationNumber', section: 'Legal' },
    { label: 'GST Registered', key: 'gstRegistered', type: 'boolean', section: 'Legal' },
    { label: 'Incorporation Date', key: 'incorporationDate', section: 'Legal' },
    { label: 'Registered Address', key: 'registeredAddress', section: 'Contact' },
    { label: 'Email', key: 'email', type: 'email', section: 'Contact' },
    { label: 'Phone', key: 'phone', section: 'Contact' },
    { label: 'Website', key: 'website', section: 'Contact' },
    { label: 'FY End Month', key: 'financialYearEndMonth', type: 'number', section: 'Finance' },
    { label: 'Base Currency', key: 'baseCurrencyCode', section: 'Finance' },
  ],
  sistercompanies: [
    { label: 'Sister Co. Code', key: 'sisterCompanyCode', required: true, section: 'Identity' },
    { label: 'Sister Co. Name', key: 'sisterCompanyName', required: true, section: 'Identity' },
    { label: 'Company ID', key: 'companyId', type: 'number', required: true, section: 'Identity' },
    { label: 'Legal Name', key: 'legalName', section: 'Legal' },
    { label: 'UEN', key: 'uen', section: 'Legal' },
    { label: 'Registration Date', key: 'registrationDate', section: 'Legal' },
    { label: 'Country Code', key: 'countryCode', section: 'Details' },
    { label: 'Ownership %', key: 'ownershipPercentage', type: 'number', section: 'Details' },
    { label: 'Relationship Type', key: 'relationshipType', section: 'Details' },
  ],
  branches: [
    { label: 'Branch Code', key: 'branchCode', required: true, section: 'Identity' },
    { label: 'Branch Name', key: 'branchName', required: true, section: 'Identity' },
    { label: 'Company ID', key: 'companyId', type: 'number', required: true, section: 'Identity' },
    { label: 'Branch Type', key: 'branchType', section: 'Identity' },
    { label: 'Reg. Number', key: 'registrationNumber', section: 'Legal' },
    { label: 'Address', key: 'addressLine1', section: 'Location' },
    { label: 'City', key: 'city', section: 'Location' },
    { label: 'Postal Code', key: 'postalCode', section: 'Location' },
    { label: 'Country Code', key: 'countryCode', section: 'Location' },
    { label: 'Timezone', key: 'timezone', section: 'Location' },
    { label: 'Phone', key: 'phone', section: 'Contact' },
    { label: 'Email', key: 'email', type: 'email', section: 'Contact' },
    { label: 'Manager Name', key: 'branchManagerName', section: 'Contact' },
  ],
  departments: [
    { label: 'Dept. Code', key: 'departmentCode', required: true, section: 'Identity' },
    { label: 'Dept. Name', key: 'departmentName', required: true, section: 'Identity' },
    { label: 'Company ID', key: 'companyId', type: 'number', required: true, section: 'Identity' },
    { label: 'Dept. Type', key: 'departmentType', section: 'Identity' },
    { label: 'Parent Dept. ID', key: 'parentDepartmentId', type: 'number', section: 'Structure' },
    { label: 'Dept. Level', key: 'departmentLevel', type: 'number', section: 'Structure' },
    { label: 'Branch ID', key: 'branchId', type: 'number', section: 'Structure' },
    { label: 'Cost Center Code', key: 'costCenterCode', section: 'Finance' },
    { label: 'Annual Budget', key: 'annualBudget', type: 'number', section: 'Finance' },
    { label: 'Budget Currency', key: 'budgetCurrency', section: 'Finance' },
    { label: 'Head Name', key: 'departmentHeadName', section: 'Contact' },
    { label: 'Email', key: 'email', type: 'email', section: 'Contact' },
  ],
  plants: [
    { label: 'Plant Code', key: 'plantCode', required: true, section: 'Identity' },
    { label: 'Plant Name', key: 'plantName', required: true, section: 'Identity' },
    { label: 'Company ID', key: 'companyId', type: 'number', required: true, section: 'Identity' },
    { label: 'Branch ID', key: 'branchId', type: 'number', section: 'Identity' },
    { label: 'Plant Type', key: 'plantType', section: 'Identity' },
    { label: 'Address', key: 'addressLine1', section: 'Location' },
    { label: 'City', key: 'city', section: 'Location' },
    { label: 'Postal Code', key: 'postalCode', section: 'Location' },
    { label: 'Country Code', key: 'countryCode', section: 'Location' },
    { label: 'Phone', key: 'phone', section: 'Contact' },
    { label: 'Email', key: 'email', type: 'email', section: 'Contact' },
    { label: 'Manager Name', key: 'plantManagerName', section: 'Contact' },
    { label: 'Capacity', key: 'productionCapacity', type: 'number', section: 'Operations' },
    { label: 'Capacity UOM', key: 'capacityUOM', section: 'Operations' },
    { label: 'Shift Pattern', key: 'shiftPattern', section: 'Operations' },
  ],
  warehouses: [
    { label: 'WH Code', key: 'warehouseCode', required: true, section: 'Identity' },
    { label: 'WH Name', key: 'warehouseName', required: true, section: 'Identity' },
    { label: 'Company ID', key: 'companyId', type: 'number', required: true, section: 'Identity' },
    { label: 'WH Type', key: 'warehouseType', section: 'Identity' },
    { label: 'Plant ID', key: 'plantId', type: 'number', section: 'Identity' },
    { label: 'Branch ID', key: 'branchId', type: 'number', section: 'Identity' },
    { label: 'Address', key: 'addressLine1', section: 'Location' },
    { label: 'City', key: 'city', section: 'Location' },
    { label: 'Postal Code', key: 'postalCode', section: 'Location' },
    { label: 'Phone', key: 'phone', section: 'Contact' },
    { label: 'Email', key: 'email', type: 'email', section: 'Contact' },
    { label: 'Manager Name', key: 'warehouseManagerName', section: 'Contact' },
    { label: 'Area (sqm)', key: 'totalAreaSQM', type: 'number', section: 'Specs' },
    { label: 'Storage Cap.', key: 'storageCapacity', type: 'number', section: 'Specs' },
    { label: 'Temp Controlled', key: 'isTemperatureControlled', type: 'boolean', section: 'Features' },
    { label: 'Automated', key: 'isAutomated', type: 'boolean', section: 'Features' },
    { label: 'Racking System', key: 'hasRackingSystem', type: 'boolean', section: 'Features' },
  ],
  currencies: [
    { label: 'Currency Code', key: 'currencyCode', required: true, section: 'Identity' },
    { label: 'Currency Name', key: 'currencyName', required: true, section: 'Identity' },
    { label: 'Symbol', key: 'currencySymbol', required: true, section: 'Identity' },
    { label: 'Exchange Rate', key: 'exchangeRateToBase', type: 'number', section: 'Rate' },
    { label: 'Company ID', key: 'companyId', type: 'number', section: 'Rate' },
    { label: 'Is Base Currency', key: 'isBaseCurrency', type: 'boolean', section: 'Rate' },
  ],
  fiscalyears: [
    { label: 'FY Code', key: 'fiscalYearCode', required: true, section: 'Identity' },
    { label: 'FY Name', key: 'fiscalYearName', required: true, section: 'Identity' },
    { label: 'Year Number', key: 'yearNumber', type: 'number', section: 'Identity' },
    { label: 'Company ID', key: 'companyId', type: 'number', required: true, section: 'Identity' },
    { label: 'Start Date', key: 'startDate', required: true, section: 'Period' },
    { label: 'End Date', key: 'endDate', required: true, section: 'Period' },
    { label: 'Is Current', key: 'isCurrent', type: 'boolean', section: 'Period' },
  ],
  projects: [
    { label: 'Project Code', key: 'projectCode', required: true, section: 'Identity' },
    { label: 'Project Name', key: 'projectName', required: true, section: 'Identity' },
    { label: 'Company ID', key: 'companyId', type: 'number', required: true, section: 'Identity' },
    { label: 'Project Type', key: 'projectType', section: 'Identity' },
    { label: 'Status', key: 'status', section: 'Identity' },
    { label: 'Start Date', key: 'startDate', required: true, section: 'Schedule' },
    { label: 'End Date', key: 'endDate', required: true, section: 'Schedule' },
    { label: 'Progress %', key: 'progressPercentage', type: 'number', section: 'Schedule' },
    { label: 'Budget Amount', key: 'budgetAmount', type: 'number', section: 'Finance' },
    { label: 'Budget Currency', key: 'budgetCurrency', section: 'Finance' },
    { label: 'Project Manager', key: 'projectManagerName', section: 'Team' },
    { label: 'Client Name', key: 'clientName', section: 'Team' },
    { label: 'Location', key: 'location', section: 'Team' },
  ],
};

const ENTITY_ID_KEYS: Record<SubTab, string> = {
  tenants: 'tenantId', companies: 'companyId', sistercompanies: 'sisterCompanyId',
  branches: 'branchId', departments: 'departmentId', plants: 'plantId',
  warehouses: 'warehouseId', currencies: 'currencyId', fiscalyears: 'fiscalYearId', projects: 'projectId',
};
const ENTITY_NAME_KEYS: Record<SubTab, string> = {
  tenants: 'tenantName', companies: 'companyName', sistercompanies: 'sisterCompanyName',
  branches: 'branchName', departments: 'departmentName', plants: 'plantName',
  warehouses: 'warehouseName', currencies: 'currencyName', fiscalyears: 'fiscalYearName', projects: 'projectName',
};
const ENTITY_CODE_KEYS: Record<SubTab, string> = {
  tenants: 'tenantCode', companies: 'companyCode', sistercompanies: 'sisterCompanyCode',
  branches: 'branchCode', departments: 'departmentCode', plants: 'plantCode',
  warehouses: 'warehouseCode', currencies: 'currencyCode', fiscalyears: 'fiscalYearCode', projects: 'projectCode',
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function CoreSetup() {
  const { colors, typography, shadows } = usePortalTheme();
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('tenants');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const tabScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(18);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [activeSubTab]);

  const activeTabConfig = SUB_TABS.find(t => t.id === activeSubTab)!;

  return (
    <View style={[S.root, { backgroundColor: colors.bg }]}>

      {/* ══ HERO HEADER ══ */}
      <View style={[S.hero, { backgroundColor: colors.bgCard2, borderBottomColor: colors.border }]}>
        {/* Top gradient accent bar */}
        <View style={[S.heroAccentBar, { backgroundColor: activeTabConfig.color }]} />

        {/* Corner glow orb */}
        <View style={[S.heroOrb, { backgroundColor: `${activeTabConfig.color}18` }]} />

        <View style={S.heroInner}>
          {/* Title row */}
          <View style={S.heroRow}>
            <View style={[S.heroIconBox, { backgroundColor: `${activeTabConfig.color}1A`, borderColor: `${activeTabConfig.color}50` }]}>
              <Text style={S.heroIconText}>🏢</Text>
            </View>
            <View style={S.heroTextBlock}>
              <Text style={[S.heroEyebrow, { color: activeTabConfig.color }]}>
                MODULE 01 · CORE INFRASTRUCTURE
              </Text>
              <Text style={[S.heroHeading, { color: colors.textPrimary }]}>
                Multi-Tenancy Setup
              </Text>
              <Text style={[S.heroCaption, { color: colors.textMuted }]}>
                Corporate hierarchy · Global settings · Org structure
              </Text>
            </View>
          </View>

          {/* Stat chips */}
          <View style={S.statRow}>
            {[
              { label: 'Tenant', value: `#${DEFAULT_TENANT_ID}`, icon: '🌐', color: '#C9A84C' },
              { label: 'Company', value: `#${DEFAULT_COMPANY_ID}`, icon: '🏢', color: '#5B9BD5' },
              { label: 'Section', value: activeTabConfig.label, icon: activeTabConfig.icon, color: activeTabConfig.color },
            ].map((s, i) => (
              <View key={i} style={[S.statChip, { backgroundColor: `${s.color}12`, borderColor: `${s.color}35` }]}>
                <Text style={S.statChipIcon}>{s.icon}</Text>
                <View>
                  <Text style={[S.statChipLabel, { color: colors.textMuted }]}>{s.label}</Text>
                  <Text style={[S.statChipValue, { color: s.color }]}>{s.value}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* ══ TAB RAIL ══ */}
      <View style={[S.tabRail, { backgroundColor: colors.bgCard, borderBottomColor: colors.border }]}>
        <ScrollView
          ref={tabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={S.tabRailContent}
        >
          {SUB_TABS.map(tab => {
            const isActive = activeSubTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveSubTab(tab.id)}
                activeOpacity={0.7}
                style={[
                  S.tabPill,
                  isActive
                    ? { backgroundColor: `${tab.color}20`, borderColor: tab.color }
                    : { backgroundColor: 'transparent', borderColor: colors.border },
                ]}
              >
                <Text style={[S.tabPillIcon, { opacity: isActive ? 1 : 0.6 }]}>{tab.icon}</Text>
                <Text style={[S.tabPillLabel, { color: isActive ? tab.color : colors.textMuted }]}>
                  {tab.label.toUpperCase()}
                </Text>
                {isActive && <View style={[S.tabDot, { backgroundColor: tab.color }]} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ══ CONTENT ══ */}
      <Animated.View style={[S.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <EntityManager
          key={activeSubTab}
          tab={activeSubTab}
          tabConfig={activeTabConfig}
          tenantId={DEFAULT_TENANT_ID}
        />
      </Animated.View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENTITY MANAGER
// ─────────────────────────────────────────────────────────────────────────────
interface EntityManagerProps {
  tab: SubTab;
  tabConfig: typeof SUB_TABS[0];
  tenantId: number;
}

function EntityManager({ tab, tabConfig, tenantId }: EntityManagerProps) {
  const { colors, typography, shadows } = usePortalTheme();

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [viewItem, setViewItem] = useState<any | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const idKey = ENTITY_ID_KEYS[tab];
  const nameKey = ENTITY_NAME_KEYS[tab];
  const codeKey = ENTITY_CODE_KEYS[tab];

  const load = useCallback(async (p = 1, q = search) => {
    setLoading(true);
    setError(null);
    const { data: res, error: err, isDemoMode: demo } = await fetchList(tab, tenantId, p, q) as any;
    setLoading(false);
    if (err) { setError(err); return; }
    setIsDemoMode(!!demo);
    const list = Array.isArray(res) ? res : (res?.items ?? res?.list ?? []);
    const total = res?.totalPages ?? res?.total ?? 1;
    setData(list);
    setTotalPages(typeof total === 'number' ? Math.max(1, total) : 1);
    setPage(p);
  }, [tab, tenantId, search]);

  useEffect(() => { load(1, ''); }, [tab]);

  const handleSearch = () => load(1, search);

  const handleDelete = async (item: any) => {
    setActionLoading(true);
    const { error: err } = await deleteEntity(tab, tenantId, item[idKey]);
    setActionLoading(false);
    if (err) { Alert.alert('Error', err); return; }
    setDeleteConfirm(null);
    load(page);
  };

  const handleSave = async (formData: Record<string, any>) => {
    setActionLoading(true);
    let err: string | null = null;
    if (editItem && editItem[idKey]) {
      err = (await updateEntity(tab, tenantId, editItem[idKey], formData)).error;
    } else {
      err = (await createEntity(tab, tenantId, formData)).error;
    }
    setActionLoading(false);
    if (err) { Alert.alert('Error', err); return; }
    setModalVisible(false);
    setEditItem(null);
    load(page);
  };

  return (
    <View style={S.manager}>

      {/* ── TOOLBAR ── */}
      <View style={[S.toolbar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[S.searchWrap, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
          <Text style={S.searchIcon}>🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            placeholder={`Search ${tabConfig.label}…`}
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            style={[S.searchInput, { color: colors.textPrimary }]}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(''); load(1, ''); }}>
              <Text style={[S.searchClear, { color: colors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={S.toolbarActions}>
          {isDemoMode && (
            <View style={S.demoBadge}>
              <Text style={S.demoBadgeText}>📡 DEMO</Text>
            </View>
          )}
          <TouchableOpacity
            style={[S.iconBtn, { borderColor: colors.border, backgroundColor: colors.bg2 }]}
            onPress={() => load(page)}
          >
            <Text style={[S.iconBtnTxt, { color: colors.textMuted }]}>↻</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[S.addBtn, { backgroundColor: tabConfig.color }]}
            onPress={() => { setEditItem(null); setModalVisible(true); }}
          >
            <Text style={S.addBtnTxt}>＋ {IS_SMALL ? 'ADD' : `ADD ${tabConfig.label.toUpperCase()}`}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── TABLE CARD ── */}
      <View style={[S.tableCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>

        {/* Left accent stripe */}
        <View style={[S.tableStripe, { backgroundColor: tabConfig.color }]} />

        {/* Header */}
        <View style={[S.tableHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
          <Text style={[S.th, { width: COL.id, color: tabConfig.color }]}>#</Text>
          <Text style={[S.th, { width: COL.code, color: colors.textMuted }]}>CODE</Text>
          <Text style={[S.th, { flex: 1, color: colors.textMuted }]}>NAME</Text>
          {!IS_SMALL && <Text style={[S.th, { width: COL.status, color: colors.textMuted }]}>STATUS</Text>}
          <Text style={[S.th, { width: COL.actions, color: colors.textMuted, textAlign: 'right' }]}>ACTIONS</Text>
        </View>

        {/* Body */}
        {loading ? (
          <View style={S.stateBox}>
            <ActivityIndicator size="large" color={tabConfig.color} />
            <Text style={[S.stateText, { color: colors.textMuted }]}>Loading {tabConfig.label}…</Text>
          </View>
        ) : error ? (
          <View style={S.stateBox}>
            <Text style={S.stateEmoji}>⚠️</Text>
            <Text style={[S.stateText, { color: '#EF4444' }]}>{error}</Text>
            <TouchableOpacity
              style={[S.retryBtn, { borderColor: tabConfig.color }]}
              onPress={() => load(page)}
            >
              <Text style={{ color: tabConfig.color, fontWeight: '800', fontSize: 11, letterSpacing: 1 }}>↺ RETRY</Text>
            </TouchableOpacity>
          </View>
        ) : data.length === 0 ? (
          <View style={S.stateBox}>
            <Text style={S.stateEmoji}>{tabConfig.icon}</Text>
            <Text style={[S.stateText, { color: colors.textMuted }]}>No {tabConfig.label} found</Text>
            <TouchableOpacity
              style={[S.addBtn, { backgroundColor: tabConfig.color, marginTop: 14 }]}
              onPress={() => { setEditItem(null); setModalVisible(true); }}
            >
              <Text style={S.addBtnTxt}>＋ Add First {tabConfig.label.slice(0, -1)}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            {data.map((item, idx) => (
              <EntityRow
                key={item[idKey] ?? idx}
                item={item}
                idx={idx}
                idKey={idKey}
                nameKey={nameKey}
                codeKey={codeKey}
                tabConfig={tabConfig}
                onView={() => setViewItem(item)}
                onEdit={() => { setEditItem(item); setModalVisible(true); }}
                onDelete={() => setDeleteConfirm(item)}
              />
            ))}
          </ScrollView>
        )}
      </View>

      {/* ── PAGINATION ── */}
      {!loading && !error && totalPages > 1 && (
        <View style={[S.pagination, { borderTopColor: colors.border }]}>
          <TouchableOpacity
            disabled={page === 1}
            onPress={() => load(page - 1)}
            style={[S.pageBtn, { borderColor: colors.border, opacity: page === 1 ? 0.35 : 1 }]}
          >
            <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>‹ Prev</Text>
          </TouchableOpacity>
          <View style={[S.pageCounter, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
            <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>
              {page} / {totalPages}
            </Text>
          </View>
          <TouchableOpacity
            disabled={page === totalPages}
            onPress={() => load(page + 1)}
            style={[S.pageBtn, { borderColor: colors.border, opacity: page === totalPages ? 0.35 : 1 }]}
          >
            <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>Next ›</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* MODALS */}
      <CrudModal
        visible={modalVisible}
        tab={tab}
        tabConfig={tabConfig}
        initialData={editItem}
        onClose={() => { setModalVisible(false); setEditItem(null); }}
        onSave={handleSave}
        loading={actionLoading}
      />
      <DeleteModal
        visible={!!deleteConfirm}
        item={deleteConfirm}
        nameKey={nameKey}
        tabConfig={tabConfig}
        loading={actionLoading}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={() => handleDelete(deleteConfirm)}
      />
      <ViewModal
        visible={!!viewItem}
        item={viewItem}
        tabConfig={tabConfig}
        onClose={() => setViewItem(null)}
      />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENTITY ROW
// ─────────────────────────────────────────────────────────────────────────────
const COL = { id: 38, code: IS_SMALL ? 80 : 110, status: 92, actions: IS_SMALL ? 90 : 108 };

interface EntityRowProps {
  item: any; idx: number; idKey: string; nameKey: string; codeKey: string;
  tabConfig: typeof SUB_TABS[0];
  onView: () => void; onEdit: () => void; onDelete: () => void;
}

function EntityRow({ item, idx, idKey, nameKey, codeKey, tabConfig, onView, onEdit, onDelete }: EntityRowProps) {
  const { colors, typography } = usePortalTheme();
  const pressAnim = useRef(new Animated.Value(1)).current;
  const isActive = item.isActive !== false;

  const onPressIn = () => Animated.spring(pressAnim, { toValue: 0.985, useNativeDriver: true, speed: 60 }).start();
  const onPressOut = () => Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true, speed: 60 }).start();

  const rowBg = idx % 2 === 0 ? colors.bgCard : colors.bg2;

  return (
    <Animated.View
      style={[
        S.tableRow,
        { backgroundColor: rowBg, borderBottomColor: colors.border, transform: [{ scale: pressAnim }] },
      ]}
    >
      {/* Color left pip */}
      <View style={[S.rowPip, { backgroundColor: `${tabConfig.color}${isActive ? '60' : '20'}` }]} />

      {/* ID */}
      <Text style={[S.tdId, { width: COL.id, color: tabConfig.color }]}>
        {item[idKey] ?? idx + 1}
      </Text>

      {/* Code pill */}
      <View style={{ width: COL.code, paddingRight: 8 }}>
        <View style={[S.codePill, { backgroundColor: `${tabConfig.color}15`, borderColor: `${tabConfig.color}38` }]}>
          <Text style={[S.codePillText, { color: tabConfig.color }]} numberOfLines={1}>
            {item[codeKey] ?? '—'}
          </Text>
        </View>
      </View>

      {/* Name */}
      <Text style={[S.tdName, { flex: 1, color: colors.textPrimary }]} numberOfLines={1}>
        {item[nameKey] ?? '—'}
      </Text>

      {/* Status — hidden on very small screens */}
      {!IS_SMALL && (
        <View style={{ width: COL.status }}>
          <View style={[
            S.statusBadge,
            { backgroundColor: isActive ? '#10B98118' : '#F9731618', borderColor: isActive ? '#10B98155' : '#F9731655' }
          ]}>
            <View style={[S.statusDot, { backgroundColor: isActive ? '#10B981' : '#F97316' }]} />
            <Text style={[S.statusText, { color: isActive ? '#10B981' : '#F97316' }]}>
              {isActive ? 'LIVE' : 'OFF'}
            </Text>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={[S.actionGroup, { width: COL.actions }]}>
        <TouchableOpacity style={[S.aBtn, { borderColor: colors.border }]} onPress={onView} onPressIn={onPressIn} onPressOut={onPressOut}>
          <Text style={{ fontSize: 13 }}>👁</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[S.aBtn, { borderColor: '#5B9BD540', backgroundColor: '#5B9BD510' }]} onPress={onEdit} onPressIn={onPressIn} onPressOut={onPressOut}>
          <Text style={{ fontSize: 13 }}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[S.aBtn, { borderColor: '#EF444440', backgroundColor: '#EF444410' }]} onPress={onDelete} onPressIn={onPressIn} onPressOut={onPressOut}>
          <Text style={{ fontSize: 13 }}>🗑</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CRUD MODAL — Ultra Responsive
// ─────────────────────────────────────────────────────────────────────────────
interface CrudModalProps {
  visible: boolean; tab: SubTab; tabConfig: typeof SUB_TABS[0];
  initialData: any | null; onClose: () => void;
  onSave: (d: Record<string, any>) => void; loading: boolean;
}

function CrudModal({ visible, tab, tabConfig, initialData, onClose, onSave, loading }: CrudModalProps) {
  const { colors, typography } = usePortalTheme();
  const isEdit = !!initialData;
  const fields = ENTITY_FORMS[tab];
  const [form, setForm] = useState<Record<string, any>>({});

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(60)).current;
  const scaleAnim = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    const init: Record<string, any> = {};
    if (initialData) {
      Object.assign(init, initialData);
    } else {
      fields.forEach(f => {
        init[f.key] = f.type === 'boolean' ? false : '';
      });
    }
    setForm(init);
  }, [initialData, visible]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 12, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 12, useNativeDriver: true }),
      ]).start();
    } else {
      backdropAnim.setValue(0); slideAnim.setValue(60); scaleAnim.setValue(0.94);
    }
  }, [visible]);

  const sections = Array.from(new Set(fields.map(f => f.section ?? 'General')));

  const handleSubmit = () => {
    const payload: Record<string, any> = {};
    fields.forEach(f => {
      let v = form[f.key];
      if (f.type === 'number') v = v === '' || v === undefined ? null : Number(v);
      if (f.type === 'boolean') v = !!v;
      payload[f.key] = v;
    });
    onSave(payload);
  };

  const modalMaxH = SCREEN_H * (IS_TABLET ? 0.88 : 0.92);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[S.overlay, { opacity: backdropAnim }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={S.overlayKAV}
        >
          <Animated.View style={[
            S.modalShell,
            {
              width: MODAL_W,
              maxHeight: modalMaxH,
              backgroundColor: colors.bgCard,
              borderColor: `${tabConfig.color}60`,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}>

            {/* ▬ TOP ACCENT LINE */}
            <View style={[S.modalAccentBar, { backgroundColor: tabConfig.color }]} />

            {/* ▬ HEADER */}
            <View style={[S.modalHead, { borderBottomColor: colors.border, backgroundColor: `${tabConfig.color}07` }]}>
              <View style={[S.modalHeadIcon, { backgroundColor: `${tabConfig.color}1A`, borderColor: `${tabConfig.color}40` }]}>
                <Text style={{ fontSize: 22 }}>{tabConfig.icon}</Text>
              </View>
              <View style={S.modalHeadText}>
                <Text style={[S.modalTitle, { color: colors.textPrimary }]}>
                  {isEdit ? `Edit ${tabConfig.label}` : `New ${tabConfig.label}`}
                </Text>
                <Text style={[S.modalBadge, { color: tabConfig.color }]}>
                  {tab.toUpperCase()} · {isEdit ? 'UPDATE' : 'CREATE'}
                </Text>
              </View>
              <TouchableOpacity style={[S.modalClose, { backgroundColor: colors.bg2, borderColor: colors.border }]} onPress={onClose} disabled={loading}>
                <Text style={[{ fontSize: 16, color: colors.textMuted, fontWeight: '600' }]}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* ▬ SCROLLABLE FORM */}
            <ScrollView
              style={S.modalScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {sections.map(section => {
                const sectionFields = fields.filter(f => (f.section ?? 'General') === section);
                return (
                  <View key={section} style={S.formSection}>
                    {/* Section header */}
                    <View style={[S.sectionHeader, { borderBottomColor: `${tabConfig.color}30` }]}>
                      <View style={[S.sectionDot, { backgroundColor: tabConfig.color }]} />
                      <Text style={[S.sectionLabel, { color: tabConfig.color }]}>
                        {section.toUpperCase()}
                      </Text>
                    </View>

                    {/* Fields grid */}
                    <View style={S.fieldGrid}>
                      {sectionFields.map(field => {
                        const isFull = field.type === 'boolean'
                          || ['Name', 'Address', 'Description', 'Location', 'Website'].some(k => field.key.includes(k));

                        return (
                          <View key={field.key} style={[S.fieldWrap, isFull ? S.fieldFull : S.fieldHalf]}>
                            <Text style={[S.fieldLabel, { color: colors.textMuted }]}>
                              {field.label.toUpperCase()}
                              {field.required && <Text style={{ color: '#EF4444' }}> *</Text>}
                            </Text>

                            {field.type === 'boolean' ? (
                              <View style={[S.switchRow, {
                                borderColor: form[field.key] ? `${tabConfig.color}60` : colors.border,
                                backgroundColor: form[field.key] ? `${tabConfig.color}0C` : colors.bg2,
                              }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                  <View style={[S.switchIndicator, { backgroundColor: form[field.key] ? tabConfig.color : colors.border }]} />
                                  <Text style={[S.switchText, { color: form[field.key] ? tabConfig.color : colors.textMuted }]}>
                                    {form[field.key] ? 'Enabled' : 'Disabled'}
                                  </Text>
                                </View>
                                <Switch
                                  value={!!form[field.key]}
                                  onValueChange={v => setForm(p => ({ ...p, [field.key]: v }))}
                                  trackColor={{ true: tabConfig.color, false: colors.border }}
                                  thumbColor="#FFF"
                                  ios_backgroundColor={colors.border}
                                />
                              </View>
                            ) : (
                              <TextInput
                                value={form[field.key] !== null && form[field.key] !== undefined ? String(form[field.key]) : ''}
                                onChangeText={v => setForm(p => ({ ...p, [field.key]: v }))}
                                keyboardType={field.type === 'number' ? 'numeric' : field.type === 'email' ? 'email-address' : 'default'}
                                placeholder={field.label}
                                placeholderTextColor={colors.textMuted}
                                editable={!loading}
                                style={[S.textInput, {
                                  color: colors.textPrimary,
                                  borderColor: colors.border,
                                  backgroundColor: colors.bg2,
                                }]}
                              />
                            )}
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
              {/* Bottom breathing room */}
              <View style={{ height: 8 }} />
            </ScrollView>

            {/* ▬ FOOTER */}
            <View style={[S.modalFoot, { borderTopColor: colors.border, backgroundColor: `${tabConfig.color}05` }]}>
              <TouchableOpacity
                style={[S.cancelBtn, { borderColor: colors.border }]}
                onPress={onClose}
                disabled={loading}
              >
                <Text style={[S.cancelBtnTxt, { color: colors.textMuted }]}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[S.saveBtn, { backgroundColor: tabConfig.color, opacity: loading ? 0.65 : 1 }]}
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator size="small" color="#FFF" />
                  : (
                    <Text style={S.saveBtnTxt}>
                      {isEdit ? '✓  UPDATE' : '✚  CREATE'}
                    </Text>
                  )
                }
              </TouchableOpacity>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE MODAL
// ─────────────────────────────────────────────────────────────────────────────
function DeleteModal({ visible, item, nameKey, tabConfig, loading, onCancel, onConfirm }: {
  visible: boolean; item: any; nameKey: string; tabConfig: typeof SUB_TABS[0];
  loading: boolean; onCancel: () => void; onConfirm: () => void;
}) {
  const { colors, typography } = usePortalTheme();
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.88)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 90, friction: 11, useNativeDriver: true }),
      ]).start();
    } else {
      backdropAnim.setValue(0);
      scaleAnim.setValue(0.88);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <Animated.View style={[S.overlay, { opacity: backdropAnim }]}>
        <Animated.View style={[
          S.deleteCard,
          {
            width: Math.min(MODAL_W, 380),
            backgroundColor: colors.bgCard,
            borderColor: '#EF444455',
            transform: [{ scale: scaleAnim }],
          },
        ]}>
          {/* Red top bar */}
          <View style={[S.modalAccentBar, { backgroundColor: '#EF4444' }]} />

          <View style={[S.deleteIconRing, { backgroundColor: '#EF444415', borderColor: '#EF444430' }]}>
            <Text style={{ fontSize: 40 }}>⚠️</Text>
          </View>

          <Text style={[S.deleteTitle, { color: colors.textPrimary }]}>Confirm Delete</Text>

          <View style={[S.deleteNameBox, { backgroundColor: '#EF444410', borderColor: '#EF444430' }]}>
            <Text style={[S.deleteNameText, { color: '#EF4444' }]} numberOfLines={2}>
              {item?.[nameKey] ?? 'this record'}
            </Text>
          </View>

          <Text style={[S.deleteCaption, { color: colors.textMuted }]}>
            This action is permanent and cannot be undone.
          </Text>

          <View style={S.deleteActions}>
            <TouchableOpacity
              style={[S.cancelBtn, { borderColor: colors.border, flex: 1 }]}
              onPress={onCancel}
              disabled={loading}
            >
              <Text style={[S.cancelBtnTxt, { color: colors.textMuted }]}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[S.deleteBtn, { flex: 1, opacity: loading ? 0.65 : 1 }]}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator size="small" color="#FFF" />
                : <Text style={S.deleteBtnTxt}>🗑  DELETE</Text>
              }
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VIEW MODAL — Bottom Sheet
// ─────────────────────────────────────────────────────────────────────────────
function ViewModal({ visible, item, tabConfig, onClose }: {
  visible: boolean; item: any; tabConfig: typeof SUB_TABS[0]; onClose: () => void;
}) {
  const { colors, typography } = usePortalTheme();
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SCREEN_H * 0.5)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 75, friction: 12, useNativeDriver: true }),
      ]).start();
    } else {
      backdropAnim.setValue(0);
      slideAnim.setValue(SCREEN_H * 0.5);
    }
  }, [visible]);

  if (!item) return null;

  const boolKeys = new Set(['isActive', 'isBaseCurrency', 'aiEnabled', 'gstRegistered', 'isCurrent',
    'isTemperatureControlled', 'isAutomated', 'hasRackingSystem']);

  const entries = Object.entries(item).filter(([k]) => !k.startsWith('_'));
  const sheetH = IS_TABLET ? SCREEN_H * 0.75 : SCREEN_H * 0.82;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[S.overlay, { justifyContent: 'flex-end', opacity: backdropAnim }]}>
        <Animated.View style={[
          S.viewSheet,
          {
            height: sheetH,
            backgroundColor: colors.bgCard,
            borderTopColor: `${tabConfig.color}55`,
            transform: [{ translateY: slideAnim }],
          },
        ]}>
          {/* Handle bar */}
          <View style={[S.sheetHandle, { backgroundColor: colors.border }]} />

          {/* Header */}
          <View style={[S.viewHead, { borderBottomColor: colors.border, backgroundColor: `${tabConfig.color}08` }]}>
            <View style={[S.viewHeadIcon, { backgroundColor: `${tabConfig.color}1A`, borderColor: `${tabConfig.color}40` }]}>
              <Text style={{ fontSize: 20 }}>{tabConfig.icon}</Text>
            </View>
            <View>
              <Text style={[S.viewTitle, { color: colors.textPrimary }]}>
                {tabConfig.label.slice(0, -1)} Details
              </Text>
              <Text style={[S.viewBadge, { color: tabConfig.color }]}>
                FULL RECORD · {entries.length} FIELDS
              </Text>
            </View>
            <TouchableOpacity style={[S.modalClose, { backgroundColor: colors.bg2, borderColor: colors.border, marginLeft: 'auto' }]} onPress={onClose}>
              <Text style={{ fontSize: 15, color: colors.textMuted, fontWeight: '700' }}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} bounces={false}>
            {entries.map(([k, v], idx) => {
              const isBool = boolKeys.has(k);
              return (
                <View
                  key={k}
                  style={[
                    S.detailRow,
                    {
                      backgroundColor: idx % 2 === 0 ? colors.bgCard : colors.bg2,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[S.detailKey, { color: colors.textMuted }]}>{k}</Text>
                  {isBool ? (
                    <View style={[S.boolBadge, {
                      backgroundColor: v ? '#10B98115' : '#EF444415',
                      borderColor: v ? '#10B98140' : '#EF444440',
                    }]}>
                      <Text style={{ fontSize: 10, fontWeight: '800', color: v ? '#10B981' : '#EF4444' }}>
                        {v ? '✓ YES' : '✕ NO'}
                      </Text>
                    </View>
                  ) : (
                    <Text style={[S.detailVal, { color: colors.textPrimary }]} numberOfLines={3}>
                      {v === null || v === undefined ? '—' : String(v)}
                    </Text>
                  )}
                </View>
              );
            })}
            <View style={{ height: 32 }} />
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLESHEET
// ─────────────────────────────────────────────────────────────────────────────
const S = StyleSheet.create({

  // ── ROOT
  root: { flex: 1 },

  // ── HERO
  hero: {
    borderBottomWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  heroAccentBar: { height: 3, width: '100%' },
  heroOrb: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    right: -60,
    top: -60,
  },
  heroInner: { padding: IS_SMALL ? 14 : 18, paddingTop: IS_SMALL ? 12 : 14 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  heroIconBox: {
    width: IS_SMALL ? 48 : 56,
    height: IS_SMALL ? 48 : 56,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  heroIconText: { fontSize: IS_SMALL ? 22 : 26 },
  heroTextBlock: { flex: 1 },
  heroEyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 2, marginBottom: 3 },
  heroHeading: { fontSize: IS_SMALL ? 18 : 22, fontWeight: '800', letterSpacing: -0.4 },
  heroCaption: { fontSize: IS_SMALL ? 10 : 12, marginTop: 3 },
  statRow: { flexDirection: 'row', gap: IS_SMALL ? 6 : 10 },
  statChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: IS_SMALL ? 10 : 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  statChipIcon: { fontSize: IS_SMALL ? 14 : 16 },
  statChipLabel: { fontSize: 8, fontWeight: '700', letterSpacing: 0.8 },
  statChipValue: { fontSize: IS_SMALL ? 11 : 13, fontWeight: '800', marginTop: 1 },

  // ── TAB RAIL
  tabRail: { borderBottomWidth: 1 },
  tabRailContent: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 7,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  tabPillIcon: { fontSize: 13 },
  tabPillLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  tabDot: { width: 5, height: 5, borderRadius: 3, marginLeft: 2 },

  // ── CONTENT
  content: { flex: 1 },
  manager: { flex: 1, padding: IS_SMALL ? 10 : 14, gap: 10 },

  // ── TOOLBAR
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: Platform.OS === 'ios' ? 9 : 7,
    gap: 8,
  },
  searchIcon: { fontSize: 14 },
  searchInput: { flex: 1, fontSize: 13, padding: 0, fontWeight: '500' },
  searchClear: { fontSize: 16, paddingHorizontal: 4 },
  toolbarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  demoBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: '#F9731618',
    borderWidth: 1,
    borderColor: '#F9731650',
  },
  demoBadgeText: { fontSize: 8, fontWeight: '900', color: '#F97316', letterSpacing: 1 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnTxt: { fontSize: 18 },
  addBtn: {
    paddingHorizontal: IS_SMALL ? 12 : 16,
    paddingVertical: 9,
    borderRadius: 9,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  addBtnTxt: { color: '#07101F', fontWeight: '900', fontSize: 11, letterSpacing: 0.4 },

  // ── TABLE CARD
  tableCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tableStripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  tableHead: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  th: { fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    position: 'relative',
  },
  rowPip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  tdId: { fontSize: 12, fontWeight: '800' },
  codePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    borderWidth: 1,
  },
  codePillText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  tdName: { fontSize: IS_SMALL ? 12 : 13, fontWeight: '600', paddingRight: 4 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusDot: { width: 5, height: 5, borderRadius: 3 },
  statusText: { fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  actionGroup: { flexDirection: 'row', gap: 5, justifyContent: 'flex-end' },
  aBtn: {
    width: IS_SMALL ? 26 : 30,
    height: IS_SMALL ? 26 : 30,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── STATES
  stateBox: { alignItems: 'center', justifyContent: 'center', padding: 52, gap: 10 },
  stateEmoji: { fontSize: 40 },
  stateText: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 4 },
  retryBtn: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 8, borderWidth: 1, marginTop: 10 },

  // ── PAGINATION
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  pageBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  pageCounter: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 7, borderWidth: 1 },

  // ── MODALS SHARED
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.70)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayKAV: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAccentBar: { height: 4, width: '100%' },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cancelBtn: {
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 90,
  },
  cancelBtnTxt: { fontWeight: '800', fontSize: 12, letterSpacing: 0.5 },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  saveBtnTxt: { color: '#FFF', fontWeight: '900', fontSize: 13, letterSpacing: 0.5 },

  // ── CRUD MODAL
  modalShell: {
    borderRadius: 20,
    borderWidth: 1.5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 32,
    elevation: 24,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalHeadIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  modalHeadText: { flex: 1 },
  modalTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  modalBadge: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, marginTop: 3 },
  modalScroll: { flex: 1 },
  formSection: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  sectionDot: { width: 6, height: 6, borderRadius: 3 },
  sectionLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  fieldGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fieldWrap: {},
  fieldHalf: { width: IS_TABLET ? '31%' : '47%' },
  fieldFull: { width: '100%' },
  fieldLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1.1, marginBottom: 6, textTransform: 'uppercase' },
  textInput: {
    borderWidth: 1.2,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 11 : 9,
    fontSize: 13,
    fontWeight: '500',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.2,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  switchIndicator: { width: 8, height: 8, borderRadius: 4 },
  switchText: { fontSize: 12, fontWeight: '700' },
  modalFoot: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },

  // ── DELETE MODAL
  deleteCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 30,
    elevation: 24,
  },
  deleteIconRing: {
    width: 84,
    height: 84,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  deleteTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3, marginBottom: 14, textAlign: 'center' },
  deleteNameBox: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: 'center',
  },
  deleteNameText: { fontSize: 14, fontWeight: '800', textAlign: 'center', lineHeight: 20 },
  deleteCaption: { fontSize: 12, textAlign: 'center', lineHeight: 18, marginBottom: 24 },
  deleteActions: { flexDirection: 'row', gap: 10, width: '100%' },
  deleteBtn: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  deleteBtnTxt: { color: '#FFF', fontWeight: '900', fontSize: 13, letterSpacing: 0.5 },

  // ── VIEW SHEET
  viewSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 32,
    elevation: 24,
  },
  sheetHandle: { width: 44, height: 5, borderRadius: 2.5, alignSelf: 'center', marginTop: 12, marginBottom: 8 },
  viewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  viewHeadIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  viewTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  viewBadge: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, marginTop: 3 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  detailKey: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, flex: 1, textTransform: 'uppercase' },
  detailVal: { fontSize: 13, fontWeight: '600', flex: 1.8, textAlign: 'right', flexWrap: 'wrap' },
  boolBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
});