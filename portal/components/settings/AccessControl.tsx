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
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * ENTERPRISE ACCESS CONTROL & RBAC v13.0 — ULTRA PREMIUM EDITION
 * ═══════════════════════════════════════════════════════════════════════════
 * MODULE 02 — User Management · Access Control · RBAC · Projects
 * ═══════════════════════════════════════════════════════════════════════════
 */

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSIVE HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const { width: SW, height: SH } = Dimensions.get('window');
const IS_SMALL = SW < 380;
const IS_TABLET = SW >= 768;
const MODAL_W = IS_TABLET ? Math.min(700, SW - 64) : SW - 20;

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:5274';
const DEFAULT_TENANT_ID = 1;
const DEFAULT_COMPANY_ID = 1;
const PAGE_SIZE = 20;
const USE_MOCK = true;

type SubTab = 'modules' | 'forms' | 'users' | 'adminusers' | 'systemusers' | 'roles' | 'permissions' | 'projects';

const SUB_TABS: { id: SubTab; label: string; icon: string; color: string; group: string }[] = [
  { id: 'modules', label: 'Modules', icon: '📦', color: '#5B9BD5', group: 'Menu' },
  { id: 'forms', label: 'Forms', icon: '📝', color: '#A855F7', group: 'Menu' },
  { id: 'users', label: 'Users', icon: '👤', color: '#34D399', group: 'Users' },
  { id: 'adminusers', label: 'Admin Users', icon: '🔑', color: '#C9A84C', group: 'Users' },
  { id: 'systemusers', label: 'System Users', icon: '⚙️', color: '#F97316', group: 'Users' },
  { id: 'roles', label: 'Roles', icon: '🎭', color: '#EC4899', group: 'RBAC' },
  { id: 'permissions', label: 'Permissions', icon: '🛡️', color: '#EF4444', group: 'RBAC' },
  { id: 'projects', label: 'Projects', icon: '📊', color: '#8B5CF6', group: 'Projects' },
];

const MODULE_PERMS = ['canView', 'canCreate', 'canUpdate', 'canDelete', 'canExport', 'canImport', 'canApprove', 'canPrint'] as const;
const FORM_PERMS = ['canView', 'canCreate', 'canUpdate', 'canDelete', 'canApprove', 'canPrint', 'canExport', 'canImport'] as const;
const PERM_LABELS: Record<string, string> = {
  canView: 'VIEW', canCreate: 'CREATE', canUpdate: 'UPDATE', canDelete: 'DELETE',
  canExport: 'EXPORT', canImport: 'IMPORT', canApprove: 'APPROVE', canPrint: 'PRINT',
};
const PERM_COLORS: Record<string, string> = {
  canView: '#5B9BD5', canCreate: '#34D399', canUpdate: '#C9A84C', canDelete: '#EF4444',
  canExport: '#A855F7', canImport: '#F97316', canApprove: '#EC4899', canPrint: '#06B6D4',
};

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────────────────────────────
const MOCK_DATA: Record<string, any> = {
  modules: [
    { moduleId: 1, moduleCode: 'CORE', moduleName: 'Core Infrastructure', moduleDescription: 'Multi-tenancy and org structure', moduleIcon: 'building', moduleColor: '#C9A84C', isActive: true },
    { moduleId: 2, moduleCode: 'FIN', moduleName: 'Finance & Accounts', moduleDescription: 'GL, Accounts Payable/Receivable', moduleIcon: 'wallet', moduleColor: '#5B9BD5', isActive: true },
    { moduleId: 3, moduleCode: 'HRMS', moduleName: 'HR & Payroll', moduleDescription: 'Staff, Leave, and Tax', moduleIcon: 'users', moduleColor: '#34D399', isActive: true },
    { moduleId: 4, moduleCode: 'INV', moduleName: 'Inventory', moduleDescription: 'Stock and Warehouse management', moduleIcon: 'boxes', moduleColor: '#F97316', isActive: true },
  ],
  forms: [
    { formId: 1, moduleId: 1, formCode: 'TENANT', formName: 'Tenant Setup', formRoute: '/settings/tenants', isActive: true },
    { formId: 2, moduleId: 1, formCode: 'ACCESS', formName: 'Access Control', formRoute: '/settings/access', isActive: true },
    { formId: 3, moduleId: 2, formCode: 'GL', formName: 'General Ledger', formRoute: '/finance/gl', isActive: true },
    { formId: 4, moduleId: 3, formCode: 'STAFF', formName: 'Staff Registry', formRoute: '/hr/staff', isActive: true },
    { formId: 5, moduleId: 3, formCode: 'TAX', formName: 'Tax/CPF Calculator', formRoute: '/hr/tax', isActive: true },
  ],
  users: [
    { userId: 1, username: 'sajad.admin', email: 'sajad@spgroup.sg', firstName: 'Md Sajadul', lastName: 'Islam', jobTitle: 'Lead Developer', isActive: true },
    { userId: 2, username: 'james.lim', email: 'james.lim@spgroup.sg', firstName: 'James', lastName: 'Lim', jobTitle: 'HR Manager', isActive: true },
  ],
  adminusers: [
    { userId: 101, username: 'sys.admin', email: 'sysadmin@spgroup.sg', firstName: 'System', lastName: 'Admin', jobTitle: 'Infrastructure Lead', isActive: true },
  ],
  systemusers: [
    { userId: 201, username: 'api.service', email: 'service@spgroup.sg', firstName: 'API', lastName: 'Service', isSystem: true, isActive: true },
  ],
  roles: [
    { roleId: 1, roleCode: 'SUP_ADM', roleName: 'Super Administrator', roleDescription: 'Full system access', isSystem: true, isActive: true },
    { roleId: 2, roleCode: 'HR_MGR', roleName: 'HR Manager', roleDescription: 'Human resource management', isSystem: false, isActive: true },
    { roleId: 3, roleCode: 'FIN_EXE', roleName: 'Finance Executive', roleDescription: 'Financial reporting', isSystem: false, isActive: true },
  ],
  projects: [
    { projectId: 1, projectCode: 'PRJ-INFRA-001', projectName: 'Sentosa Infrastructure Development', projectType: 'Infrastructure', status: 'In Progress', progressPercentage: 65, budgetAmount: 50000000, budgetCurrency: 'SGD', projectManagerName: 'Thomas Chen', clientName: 'Sentosa Dev Corp', isActive: true },
    { projectId: 2, projectCode: 'PRJ-MFNG-002', projectName: 'Manufacturing Plant Upgrade Phase 2', projectType: 'Manufacturing', status: 'In Progress', progressPercentage: 45, budgetAmount: 15000000, budgetCurrency: 'SGD', projectManagerName: 'David Lee', clientName: 'Internal', isActive: true },
    { projectId: 3, projectCode: 'PRJ-DIGIT-003', projectName: 'Digital Transformation Initiative', projectType: 'IT & Digital', status: 'Planning', progressPercentage: 15, budgetAmount: 8000000, budgetCurrency: 'SGD', projectManagerName: 'Kevin Ong', clientName: 'Internal', isActive: true },
    { projectId: 4, projectCode: 'PRJ-SUPP-004', projectName: 'Supply Chain Optimization', projectType: 'Operations', status: 'Completed', progressPercentage: 100, budgetAmount: 5000000, budgetCurrency: 'SGD', projectManagerName: 'Sarah Tan', clientName: 'Internal', isActive: false },
  ],
  modulePerms: [
    { moduleId: 1, isActive: true, canView: true, canCreate: true, canUpdate: true, canDelete: true, canExport: true, canImport: true, canApprove: true, canPrint: true },
    { moduleId: 2, isActive: true, canView: true, canCreate: true, canUpdate: true, canDelete: true, canExport: true, canImport: true, canApprove: true, canPrint: true },
  ],
  formPerms: [
    { formId: 1, isActive: true, canView: true, canCreate: true, canUpdate: true, canDelete: true, canApprove: true, canPrint: true, canExport: true, canImport: true },
    { formId: 2, isActive: true, canView: true, canCreate: true, canUpdate: true, canDelete: true, canApprove: true, canPrint: true, canExport: true, canImport: true },
  ],
  roleUsers: [{ userId: 1, username: 'sajad.admin' }],
};

// ─────────────────────────────────────────────────────────────────────────────
// API LAYER
// ─────────────────────────────────────────────────────────────────────────────
async function apiFetch(url: string, options?: RequestInit): Promise<{ data: any; error: string | null; isDemoMode?: boolean }> {
  if (USE_MOCK) {
    const path = url.replace(BASE_URL, '');
    let mockResponse: any = null;
    if (path.includes('/menu/modules')) mockResponse = MOCK_DATA.modules;
    else if (path.includes('/menu/forms')) mockResponse = MOCK_DATA.forms;
    else if (path.includes('/users/users')) mockResponse = MOCK_DATA.users;
    else if (path.includes('/users/admin')) mockResponse = MOCK_DATA.adminusers;
    else if (path.includes('/users/system')) mockResponse = MOCK_DATA.systemusers;
    else if (path.includes('/users/roles')) mockResponse = MOCK_DATA.roles;
    else if (path.includes('/projects')) mockResponse = MOCK_DATA.projects;
    else if (path.includes('/users/access')) {
      if (path.includes('/modules')) mockResponse = MOCK_DATA.modulePerms;
      else if (path.includes('/forms')) mockResponse = MOCK_DATA.formPerms;
      else if (path.includes('/user/')) mockResponse = MOCK_DATA.roleUsers;
    }
    await new Promise(r => setTimeout(r, 500));
    return { data: mockResponse ?? [], error: null, isDemoMode: true };
  }
  try {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) }, ...options });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
    return { data: json?.data ?? json, error: null };
  } catch (e: any) {
    return { data: null, error: e.message ?? 'Network error' };
  }
}

function userEndpoint(kind: 'users' | 'admin' | 'system', tenantId: number, id?: number): string {
  const base = `${BASE_URL}/api/v1/users/${kind}`;
  return id !== undefined ? `${base}/${id}` : `${base}/tenant/${tenantId}`;
}
function roleEndpoint(tenantId: number, id?: number): string {
  return id !== undefined ? `${BASE_URL}/api/v1/users/roles/${id}` : `${BASE_URL}/api/v1/users/roles/tenant/${tenantId}`;
}
function moduleEndpoint(id?: number): string {
  const base = `${BASE_URL}/api/v1/menu/modules`;
  return id !== undefined ? `${base}/${id}` : base;
}
function formEndpoint(id?: number): string {
  const base = `${BASE_URL}/api/v1/menu/forms`;
  return id !== undefined ? `${base}/${id}` : base;
}
function projectEndpoint(tenantId: number, id?: number): string {
  const base = `${BASE_URL}/api/v1/tenants/${tenantId}/projects`;
  return id !== undefined ? `${base}/${id}` : base;
}
function accessEndpoint(tenantId: number, roleId: number, kind: 'modules' | 'forms', entityId?: number, action?: 'activate' | 'deactivate'): string {
  const base = `${BASE_URL}/api/v1/users/access/tenant/${tenantId}/role/${roleId}/${kind}`;
  return entityId !== undefined && action ? `${base}/${entityId}/${action}` : base;
}
function roleUserEndpoint(tenantId: number, userId: number, roleId: number): string {
  return `${BASE_URL}/api/v1/users/access/tenant/${tenantId}/user/${userId}/role/${roleId}`;
}
function userRolesEndpoint(tenantId: number, userId: number): string {
  return `${BASE_URL}/api/v1/users/access/tenant/${tenantId}/user/${userId}/roles`;
}
async function fetchPaged(url: string, page: number, search: string) {
  const params = `?page=${page}&pageSize=${PAGE_SIZE}${search ? `&search=${encodeURIComponent(search)}` : ''}`;
  return apiFetch(`${url}${params}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// FORM SCHEMAS
// ─────────────────────────────────────────────────────────────────────────────
type FieldDef = { label: string; key: string; type?: 'text' | 'number' | 'boolean' | 'email'; required?: boolean; section?: string };

const FORMS: Record<SubTab, FieldDef[]> = {
  modules: [
    { label: 'Module Code', key: 'moduleCode', required: true, section: 'Identity' },
    { label: 'Module Name', key: 'moduleName', required: true, section: 'Identity' },
    { label: 'Module Name (Local)', key: 'moduleNameLocal', section: 'Identity' },
    { label: 'Description', key: 'moduleDescription', section: 'Details' },
    { label: 'Icon (FA class)', key: 'moduleIcon', section: 'Details' },
    { label: 'Color (hex)', key: 'moduleColor', section: 'Details' },
    { label: 'API Base Path', key: 'apiBasePath', section: 'Details' },
    { label: 'Sort Order', key: 'sortOrder', type: 'number', section: 'Config' },
    { label: 'Is Visible', key: 'isVisible', type: 'boolean', section: 'Config' },
    { label: 'Is Active', key: 'isActive', type: 'boolean', section: 'Config' },
  ],
  forms: [
    { label: 'Module ID', key: 'moduleId', type: 'number', required: true, section: 'Identity' },
    { label: 'Form Code', key: 'formCode', required: true, section: 'Identity' },
    { label: 'Form Name', key: 'formName', required: true, section: 'Identity' },
    { label: 'Parent Form ID', key: 'parentFormId', type: 'number', section: 'Identity' },
    { label: 'Form Name (Local)', key: 'formNameLocal', section: 'Display' },
    { label: 'Description', key: 'formDescription', section: 'Display' },
    { label: 'Icon (FA class)', key: 'formIcon', section: 'Display' },
    { label: 'Sort Order', key: 'sortOrder', type: 'number', section: 'Display' },
    { label: 'Route', key: 'formRoute', required: true, section: 'API' },
    { label: 'API Endpoint', key: 'apiEndpoint', section: 'API' },
    { label: 'Is Visible', key: 'isVisible', type: 'boolean', section: 'Config' },
    { label: 'Is Active', key: 'isActive', type: 'boolean', section: 'Config' },
    { label: 'Requires Approval', key: 'requiresApproval', type: 'boolean', section: 'Config' },
  ],
  users: [
    { label: 'Username', key: 'username', required: true, section: 'Account' },
    { label: 'Email', key: 'email', type: 'email', required: true, section: 'Account' },
    { label: 'Password', key: 'password', required: true, section: 'Account' },
    { label: 'First Name', key: 'firstName', required: true, section: 'Profile' },
    { label: 'Last Name', key: 'lastName', required: true, section: 'Profile' },
    { label: 'Phone', key: 'phone', section: 'Profile' },
    { label: 'Employee ID', key: 'employeeId', section: 'Work' },
    { label: 'Job Title', key: 'jobTitle', section: 'Work' },
    { label: 'Department ID', key: 'departmentId', type: 'number', section: 'Work' },
    { label: 'Manager ID', key: 'managerId', type: 'number', section: 'Work' },
    { label: 'Is Active', key: 'isActive', type: 'boolean', section: 'Status' },
  ],
  adminusers: [
    { label: 'Username', key: 'username', required: true, section: 'Account' },
    { label: 'Email', key: 'email', type: 'email', required: true, section: 'Account' },
    { label: 'Password', key: 'password', required: true, section: 'Account' },
    { label: 'First Name', key: 'firstName', required: true, section: 'Profile' },
    { label: 'Last Name', key: 'lastName', required: true, section: 'Profile' },
    { label: 'Phone', key: 'phone', section: 'Profile' },
    { label: 'Employee ID', key: 'employeeId', section: 'Work' },
    { label: 'Job Title', key: 'jobTitle', section: 'Work' },
    { label: 'Department ID', key: 'departmentId', type: 'number', section: 'Work' },
    { label: 'Is Active', key: 'isActive', type: 'boolean', section: 'Status' },
  ],
  systemusers: [
    { label: 'Username', key: 'username', required: true, section: 'Account' },
    { label: 'Email', key: 'email', type: 'email', required: true, section: 'Account' },
    { label: 'Password', key: 'password', required: true, section: 'Account' },
    { label: 'First Name', key: 'firstName', required: true, section: 'Profile' },
    { label: 'Last Name', key: 'lastName', required: true, section: 'Profile' },
    { label: 'Phone', key: 'phone', section: 'Profile' },
    { label: 'Employee ID', key: 'employeeId', section: 'Work' },
    { label: 'Job Title', key: 'jobTitle', section: 'Work' },
    { label: 'Is Active', key: 'isActive', type: 'boolean', section: 'Status' },
    { label: 'Is System', key: 'isSystem', type: 'boolean', section: 'Status' },
  ],
  roles: [
    { label: 'Role Code', key: 'roleCode', required: true, section: 'Identity' },
    { label: 'Role Name', key: 'roleName', required: true, section: 'Identity' },
    { label: 'Role Description', key: 'roleDescription', section: 'Identity' },
    { label: 'Is System', key: 'isSystem', type: 'boolean', section: 'Config' },
    { label: 'Is Active', key: 'isActive', type: 'boolean', section: 'Config' },
  ],
  permissions: [],
  projects: [
    { label: 'Project Code', key: 'projectCode', required: true, section: 'Identity' },
    { label: 'Project Name', key: 'projectName', required: true, section: 'Identity' },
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
    { label: 'Is Active', key: 'isActive', type: 'boolean', section: 'Status' },
  ],
};

const ID_KEYS: Record<SubTab, string> = {
  modules: 'moduleId', forms: 'formId', users: 'userId', adminusers: 'userId', systemusers: 'userId',
  roles: 'roleId', permissions: 'roleId', projects: 'projectId',
};
const NAME_KEYS: Record<SubTab, string> = {
  modules: 'moduleName', forms: 'formName', users: 'username', adminusers: 'username', systemusers: 'username',
  roles: 'roleName', permissions: 'roleName', projects: 'projectName',
};
const CODE_KEYS: Record<SubTab, string> = {
  modules: 'moduleCode', forms: 'formCode', users: 'email', adminusers: 'email', systemusers: 'email',
  roles: 'roleCode', permissions: 'roleCode', projects: 'projectCode',
};

function listUrl(tab: SubTab, tenantId: number): string {
  switch (tab) {
    case 'modules': return moduleEndpoint();
    case 'forms': return formEndpoint();
    case 'users': return userEndpoint('users', tenantId);
    case 'adminusers': return userEndpoint('admin', tenantId);
    case 'systemusers': return userEndpoint('system', tenantId);
    case 'roles': return roleEndpoint(tenantId);
    case 'permissions': return roleEndpoint(tenantId);
    case 'projects': return projectEndpoint(tenantId);
  }
}

async function createItem(tab: SubTab, tenantId: number, body: Record<string, any>) {
  switch (tab) {
    case 'modules': return apiFetch(moduleEndpoint(), { method: 'POST', body: JSON.stringify(body) });
    case 'forms': return apiFetch(formEndpoint(), { method: 'POST', body: JSON.stringify(body) });
    case 'users': return apiFetch(userEndpoint('users', tenantId), { method: 'POST', body: JSON.stringify(body) });
    case 'adminusers': return apiFetch(userEndpoint('admin', tenantId), { method: 'POST', body: JSON.stringify(body) });
    case 'systemusers': return apiFetch(userEndpoint('system', tenantId), { method: 'POST', body: JSON.stringify(body) });
    case 'roles': return apiFetch(roleEndpoint(tenantId), { method: 'POST', body: JSON.stringify(body) });
    case 'projects': return apiFetch(projectEndpoint(tenantId), { method: 'POST', body: JSON.stringify(body) });
    default: return { data: null, error: 'Not supported' };
  }
}
async function updateItem(tab: SubTab, tenantId: number, id: number, body: Record<string, any>) {
  switch (tab) {
    case 'modules': return apiFetch(moduleEndpoint(id), { method: 'PUT', body: JSON.stringify(body) });
    case 'forms': return apiFetch(formEndpoint(id), { method: 'PUT', body: JSON.stringify(body) });
    case 'users': return apiFetch(userEndpoint('users', tenantId, id), { method: 'PUT', body: JSON.stringify(body) });
    case 'adminusers': return apiFetch(userEndpoint('admin', tenantId, id), { method: 'PUT', body: JSON.stringify(body) });
    case 'systemusers': return apiFetch(userEndpoint('system', tenantId, id), { method: 'PUT', body: JSON.stringify(body) });
    case 'roles': return apiFetch(roleEndpoint(tenantId, id), { method: 'PUT', body: JSON.stringify(body) });
    case 'projects': return apiFetch(projectEndpoint(tenantId, id), { method: 'PUT', body: JSON.stringify(body) });
    default: return { data: null, error: 'Not supported' };
  }
}
async function deleteItem(tab: SubTab, tenantId: number, id: number) {
  switch (tab) {
    case 'modules': return apiFetch(moduleEndpoint(id), { method: 'DELETE' });
    case 'forms': return apiFetch(formEndpoint(id), { method: 'DELETE' });
    case 'users': return apiFetch(userEndpoint('users', tenantId, id), { method: 'DELETE' });
    case 'adminusers': return apiFetch(userEndpoint('admin', tenantId, id), { method: 'DELETE' });
    case 'systemusers': return apiFetch(userEndpoint('system', tenantId, id), { method: 'DELETE' });
    case 'roles': return apiFetch(roleEndpoint(tenantId, id), { method: 'DELETE' });
    case 'projects': return apiFetch(projectEndpoint(tenantId, id), { method: 'DELETE' });
    default: return { data: null, error: 'Not supported' };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function AccessControl() {
  const { colors, typography } = usePortalTheme();
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('modules');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    fadeAnim.setValue(0); slideAnim.setValue(18);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [activeSubTab]);

  const activeTabCfg = SUB_TABS.find(t => t.id === activeSubTab)!;
  const groups = ['Menu', 'Users', 'RBAC', 'Projects'];

  return (
    <View style={[S.root, { backgroundColor: colors.bg }]}>

      {/* ══ HERO ══ */}
      <View style={[S.hero, { backgroundColor: colors.bgCard2, borderBottomColor: colors.border }]}>
        <View style={[S.heroAccentBar, { backgroundColor: activeTabCfg.color }]} />
        <View style={[S.heroOrb, { backgroundColor: `${activeTabCfg.color}15` }]} />

        <View style={S.heroInner}>
          <View style={S.heroRow}>
            <View style={[S.heroIconBox, { backgroundColor: `${activeTabCfg.color}1A`, borderColor: `${activeTabCfg.color}50` }]}>
              <Text style={S.heroIconText}>🛡️</Text>
            </View>
            <View style={S.heroTextBlock}>
              <Text style={[S.heroEyebrow, { color: activeTabCfg.color }]}>MODULE 02 · ACCESS CONTROL & RBAC</Text>
              <Text style={[S.heroHeading, { color: colors.textPrimary }]}>Enterprise Governance</Text>
              <Text style={[S.heroCaption, { color: colors.textMuted }]}>Modules · Forms · Users · Roles · Permissions · Projects</Text>
            </View>
          </View>

          <View style={S.statRow}>
            {[
              { label: 'Tenant', value: `#${DEFAULT_TENANT_ID}`, icon: '🌐', color: '#C9A84C' },
              { label: 'Section', value: activeTabCfg.label, icon: activeTabCfg.icon, color: activeTabCfg.color },
              { label: 'Group', value: activeTabCfg.group, icon: '📂', color: '#5B9BD5' },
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

      {/* ══ GROUPED TAB RAIL ══ */}
      <View style={[S.tabRail, { backgroundColor: colors.bgCard, borderBottomColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.tabRailContent}>
          {groups.map((group, gi) => {
            const groupTabs = SUB_TABS.filter(t => t.group === group);
            if (!groupTabs.length) return null;
            return (
              <View key={group} style={[S.tabGroup, gi > 0 ? { borderLeftWidth: 1, borderLeftColor: colors.border, paddingLeft: 14, marginLeft: 6 } : {}]}>
                <Text style={[S.tabGroupLabel, { color: colors.textMuted }]}>{group}</Text>
                <View style={S.tabGroupChips}>
                  {groupTabs.map(tab => {
                    const isActive = activeSubTab === tab.id;
                    return (
                      <TouchableOpacity
                        key={tab.id}
                        onPress={() => setActiveSubTab(tab.id)}
                        activeOpacity={0.72}
                        style={[
                          S.tabPill,
                          isActive
                            ? { backgroundColor: `${tab.color}20`, borderColor: tab.color }
                            : { backgroundColor: 'transparent', borderColor: colors.border },
                        ]}
                      >
                        <Text style={[S.tabPillIcon, { opacity: isActive ? 1 : 0.55 }]}>{tab.icon}</Text>
                        <Text style={[S.tabPillLabel, { color: isActive ? tab.color : colors.textMuted }]}>
                          {tab.label.toUpperCase()}
                        </Text>
                        {isActive && <View style={[S.tabDot, { backgroundColor: tab.color }]} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* ══ CONTENT ══ */}
      <Animated.View style={[S.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        {activeSubTab === 'permissions'
          ? <PermissionManager key="permissions" tenantId={DEFAULT_TENANT_ID} tabConfig={activeTabCfg} />
          : <EntityManager key={activeSubTab} tab={activeSubTab} tabConfig={activeTabCfg} tenantId={DEFAULT_TENANT_ID} />
        }
      </Animated.View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENTITY MANAGER
// ─────────────────────────────────────────────────────────────────────────────
function EntityManager({ tab, tabConfig, tenantId }: { tab: SubTab; tabConfig: typeof SUB_TABS[0]; tenantId: number }) {
  const { colors } = usePortalTheme();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [viewItem, setViewItem] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const idKey = ID_KEYS[tab], nameKey = NAME_KEYS[tab], codeKey = CODE_KEYS[tab];

  const load = useCallback(async (p = 1, q = search) => {
    setLoading(true); setError(null);
    const { data: res, error: err, isDemoMode: demo } = await fetchPaged(listUrl(tab, tenantId), p, q);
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

  const handleSave = async (formData: Record<string, any>) => {
    setActionLoading(true);
    const isEdit = editItem && editItem[idKey];
    const { error: err } = isEdit
      ? await updateItem(tab, tenantId, editItem[idKey], formData)
      : await createItem(tab, tenantId, formData);
    setActionLoading(false);
    if (err) { Alert.alert('Error', err); return; }
    setModalVisible(false); setEditItem(null); load(page);
  };

  const handleDelete = async (item: any) => {
    setActionLoading(true);
    const { error: err } = await deleteItem(tab, tenantId, item[idKey]);
    setActionLoading(false);
    if (err) { Alert.alert('Error', err); return; }
    setDeleteTarget(null); load(page);
  };

  const handleToggleStatus = async (item: any, val: boolean) => {
    const kind = tab === 'adminusers' ? 'admin' : tab === 'systemusers' ? 'system' : 'users';
    if (tab === 'adminusers' || tab === 'systemusers') {
      await apiFetch(`${BASE_URL}/api/v1/users/${kind}/${item[idKey]}/status?isActive=${val}`, { method: 'PATCH' });
    }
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
            onSubmitEditing={() => load(1, search)}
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
        <View style={S.toolbarRight}>
          {isDemoMode && (
            <View style={S.demoBadge}><Text style={S.demoBadgeText}>📡 DEMO</Text></View>
          )}
          <TouchableOpacity style={[S.iconBtn, { borderColor: colors.border, backgroundColor: colors.bg2 }]} onPress={() => load(page)}>
            <Text style={[S.iconBtnTxt, { color: colors.textMuted }]}>↻</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[S.addBtn, { backgroundColor: tabConfig.color }]} onPress={() => { setEditItem(null); setModalVisible(true); }}>
            <Text style={S.addBtnTxt}>＋ {IS_SMALL ? 'ADD' : tabConfig.label.toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── TABLE ── */}
      <View style={[S.tableCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[S.tableStripe, { backgroundColor: tabConfig.color }]} />
        <View style={[S.tableHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
          <Text style={[S.th, { width: C.id, color: tabConfig.color }]}>#</Text>
          <Text style={[S.th, { width: C.code, color: colors.textMuted }]}>CODE / EMAIL</Text>
          <Text style={[S.th, { flex: 1, color: colors.textMuted }]}>NAME</Text>
          {!IS_SMALL && <Text style={[S.th, { width: C.badge, color: colors.textMuted }]}>STATUS</Text>}
          {!IS_SMALL && <Text style={[S.th, { width: C.extra, color: colors.textMuted }]}>EXTRA</Text>}
          <Text style={[S.th, { width: C.actions, color: colors.textMuted, textAlign: 'right' }]}>ACTIONS</Text>
        </View>

        {loading ? <StateView loading color={tabConfig.color} message={`Loading ${tabConfig.label}…`} /> :
          error ? <StateView icon="⚠️" message={error} isError onRetry={() => load(page)} /> :
            data.length === 0 ? (
              <StateView icon={tabConfig.icon} message={`No ${tabConfig.label} found`}
                cta={`＋ Add First ${tabConfig.label}`} ctaColor={tabConfig.color}
                onCta={() => { setEditItem(null); setModalVisible(true); }} />
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {data.map((item, idx) => (
                  <EntityRow key={item[idKey] ?? idx} item={item} idx={idx} tab={tab}
                    idKey={idKey} nameKey={nameKey} codeKey={codeKey} tabConfig={tabConfig}
                    onView={() => setViewItem(item)}
                    onEdit={() => { setEditItem(item); setModalVisible(true); }}
                    onDelete={() => setDeleteTarget(item)}
                    onToggleStatus={handleToggleStatus} />
                ))}
              </ScrollView>
            )
        }
      </View>

      {!loading && !error && totalPages > 1 && (
        <PaginationBar page={page} totalPages={totalPages} onPrev={() => load(page - 1)} onNext={() => load(page + 1)} />
      )}

      <CrudModal visible={modalVisible} tab={tab} tabConfig={tabConfig} initialData={editItem}
        onClose={() => { setModalVisible(false); setEditItem(null); }} onSave={handleSave} loading={actionLoading} />
      <DeleteModal visible={!!deleteTarget} item={deleteTarget} nameKey={nameKey} tabConfig={tabConfig}
        loading={actionLoading} onCancel={() => setDeleteTarget(null)} onConfirm={() => handleDelete(deleteTarget)} />
      <ViewModal visible={!!viewItem} item={viewItem} tabConfig={tabConfig} onClose={() => setViewItem(null)} />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENTITY ROW
// ─────────────────────────────────────────────────────────────────────────────
const C = { id: 36, code: IS_SMALL ? 82 : 116, badge: 88, extra: IS_SMALL ? 0 : 96, actions: IS_SMALL ? 88 : 104 };

function EntityRow({ item, idx, tab, idKey, nameKey, codeKey, tabConfig, onView, onEdit, onDelete, onToggleStatus }: {
  item: any; idx: number; tab: SubTab; idKey: string; nameKey: string; codeKey: string;
  tabConfig: typeof SUB_TABS[0]; onView: () => void; onEdit: () => void; onDelete: () => void;
  onToggleStatus: (item: any, val: boolean) => void;
}) {
  const { colors, typography } = usePortalTheme();
  const isActive = item.isActive !== false;
  const rowBg = idx % 2 === 0 ? colors.bgCard : colors.bg2;

  const renderExtra = () => {
    if (tab === 'modules') return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={[S.colorDot, { backgroundColor: item.moduleColor ?? '#888' }]} />
        <Text style={[S.extraTxt, { color: colors.textMuted }]}>{item.sortOrder != null ? `#${item.sortOrder}` : '—'}</Text>
      </View>
    );
    if (tab === 'forms') return (
      <View style={[S.xBadge, { backgroundColor: item.requiresApproval ? '#EC489918' : colors.bg2, borderColor: item.requiresApproval ? '#EC4899' : colors.border }]}>
        <Text style={{ fontSize: 8, fontWeight: '800', color: item.requiresApproval ? '#EC4899' : colors.textMuted }}>
          {item.requiresApproval ? '🛡 APPR' : '🔓 OPEN'}
        </Text>
      </View>
    );
    if (tab === 'roles') return (
      <View style={[S.xBadge, { backgroundColor: item.isSystem ? '#C9A84C18' : colors.bg2, borderColor: item.isSystem ? '#C9A84C' : colors.border }]}>
        <Text style={{ fontSize: 8, fontWeight: '800', color: item.isSystem ? '#C9A84C' : colors.textMuted }}>
          {item.isSystem ? '⚙️ SYS' : '👤 CUST'}
        </Text>
      </View>
    );
    if (tab === 'projects') return (
      <View style={[S.xBadge, { backgroundColor: `${tabConfig.color}18`, borderColor: `${tabConfig.color}50` }]}>
        <Text style={{ fontSize: 8, fontWeight: '800', color: tabConfig.color }}>{item.progressPercentage ?? 0}%</Text>
      </View>
    );
    return <Text style={[S.extraTxt, { color: colors.textMuted }]} numberOfLines={1}>{item.jobTitle ?? item.employeeId ?? '—'}</Text>;
  };

  return (
    <View style={[S.tableRow, { backgroundColor: rowBg, borderBottomColor: colors.border }]}>
      <View style={[S.rowPip, { backgroundColor: `${tabConfig.color}${isActive ? '55' : '18'}` }]} />
      <Text style={[S.tdId, { width: C.id, color: tabConfig.color }]}>{item[idKey] ?? idx + 1}</Text>
      <View style={{ width: C.code, paddingRight: 8 }}>
        <View style={[S.codePill, { backgroundColor: `${tabConfig.color}14`, borderColor: `${tabConfig.color}38` }]}>
          <Text style={[S.codePillTxt, { color: tabConfig.color }]} numberOfLines={1}>{item[codeKey] ?? '—'}</Text>
        </View>
      </View>
      <Text style={[S.tdName, { flex: 1, color: colors.textPrimary }]} numberOfLines={1}>{item[nameKey] ?? '—'}</Text>
      {!IS_SMALL && (
        <View style={{ width: C.badge }}>
          <View style={[S.statusBadge, { backgroundColor: isActive ? '#10B98118' : '#F9731618', borderColor: isActive ? '#10B98150' : '#F9731650' }]}>
            <View style={[S.statusDot, { backgroundColor: isActive ? '#10B981' : '#F97316' }]} />
            <Text style={[S.statusTxt, { color: isActive ? '#10B981' : '#F97316' }]}>{isActive ? 'LIVE' : 'OFF'}</Text>
          </View>
        </View>
      )}
      {!IS_SMALL && <View style={{ width: C.extra }}>{renderExtra()}</View>}
      <View style={[S.actionGroup, { width: C.actions }]}>
        <TouchableOpacity style={[S.aBtn, { borderColor: colors.border }]} onPress={onView}><Text style={{ fontSize: 12 }}>👁</Text></TouchableOpacity>
        <TouchableOpacity style={[S.aBtn, { borderColor: '#5B9BD538', backgroundColor: '#5B9BD510' }]} onPress={onEdit}><Text style={{ fontSize: 12 }}>✏️</Text></TouchableOpacity>
        <TouchableOpacity style={[S.aBtn, { borderColor: '#EF444438', backgroundColor: '#EF444410' }]} onPress={onDelete}><Text style={{ fontSize: 12 }}>🗑</Text></TouchableOpacity>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PERMISSION MANAGER
// ─────────────────────────────────────────────────────────────────────────────
function PermissionManager({ tenantId, tabConfig }: { tenantId: number; tabConfig: typeof SUB_TABS[0] }) {
  const { colors, typography } = usePortalTheme();
  const [roles, setRoles] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [rolePermsM, setRolePermsM] = useState<any[]>([]);
  const [rolePermsF, setRolePermsF] = useState<any[]>([]);
  const [selectedRole, setSelectedRole] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [activePermTab, setActivePermTab] = useState<'modules' | 'forms'>('modules');
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set());
  const [assignModal, setAssignModal] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [roleUsers, setRoleUsers] = useState<any[]>([]);
  const [assignLoading, setAssignLoading] = useState(false);

  useEffect(() => { loadAll(); }, []);
  useEffect(() => { if (selectedRole) loadRolePerms(selectedRole.roleId); }, [selectedRole]);

  const loadAll = async () => {
    setLoading(true);
    const [rRes, mRes, fRes] = await Promise.all([
      apiFetch(`${roleEndpoint(tenantId)}?page=1&pageSize=100`),
      apiFetch(`${moduleEndpoint()}?page=1&pageSize=100`),
      apiFetch(`${formEndpoint()}?page=1&pageSize=100`),
    ]);
    setLoading(false);
    const rl = Array.isArray(rRes.data) ? rRes.data : (rRes.data?.items ?? []);
    const ml = Array.isArray(mRes.data) ? mRes.data : (mRes.data?.items ?? []);
    const fl = Array.isArray(fRes.data) ? fRes.data : (fRes.data?.items ?? []);
    setRoles(rl); setModules(ml); setForms(fl);
    if (rl.length > 0) setSelectedRole(rl[0]);
  };

  const loadRolePerms = async (roleId: number) => {
    const [mRes, fRes] = await Promise.all([
      apiFetch(accessEndpoint(tenantId, roleId, 'modules')),
      apiFetch(accessEndpoint(tenantId, roleId, 'forms')),
    ]);
    setRolePermsM(Array.isArray(mRes.data) ? mRes.data : []);
    setRolePermsF(Array.isArray(fRes.data) ? fRes.data : []);
  };

  const getModulePerm = (moduleId: number) => rolePermsM.find(p => p.moduleId === moduleId) ?? null;
  const getFormPerm = (formId: number) => rolePermsF.find(p => p.formId === formId) ?? null;

  const saveModulePerm = async (moduleId: number, perms: Record<string, boolean>) => {
    if (!selectedRole) return;
    setSaving(`module-${moduleId}`);
    await apiFetch(accessEndpoint(tenantId, selectedRole.roleId, 'modules'), { method: 'POST', body: JSON.stringify({ moduleId, ...perms }) });
    setSaving(null); loadRolePerms(selectedRole.roleId);
  };
  const saveFormPerm = async (formId: number, perms: Record<string, boolean>) => {
    if (!selectedRole) return;
    setSaving(`form-${formId}`);
    await apiFetch(accessEndpoint(tenantId, selectedRole.roleId, 'forms'), { method: 'POST', body: JSON.stringify({ formId, ...perms }) });
    setSaving(null); loadRolePerms(selectedRole.roleId);
  };
  const toggleModuleAccess = async (moduleId: number, activate: boolean) => {
    if (!selectedRole) return;
    setSaving(`module-${moduleId}`);
    await apiFetch(accessEndpoint(tenantId, selectedRole.roleId, 'modules', moduleId, activate ? 'activate' : 'deactivate'), { method: 'PUT' });
    setSaving(null); loadRolePerms(selectedRole.roleId);
  };
  const toggleFormAccess = async (formId: number, activate: boolean) => {
    if (!selectedRole) return;
    setSaving(`form-${formId}`);
    await apiFetch(accessEndpoint(tenantId, selectedRole.roleId, 'forms', formId, activate ? 'activate' : 'deactivate'), { method: 'PUT' });
    setSaving(null); loadRolePerms(selectedRole.roleId);
  };
  const openAssignModal = async () => {
    if (!selectedRole) return;
    setAssignLoading(true); setAssignModal(true);
    const [uRes, ruRes] = await Promise.all([
      apiFetch(`${userEndpoint('users', tenantId)}?page=1&pageSize=100`),
      apiFetch(userRolesEndpoint(tenantId, selectedRole.roleId)),
    ]);
    setUsers(Array.isArray(uRes.data) ? uRes.data : (uRes.data?.items ?? []));
    setRoleUsers(Array.isArray(ruRes.data) ? ruRes.data : []);
    setAssignLoading(false);
  };
  const handleAssignUser = async (userId: number) => { if (!selectedRole) return; await apiFetch(roleUserEndpoint(tenantId, userId, selectedRole.roleId), { method: 'POST' }); openAssignModal(); };
  const handleUnassignUser = async (userId: number) => { if (!selectedRole) return; await apiFetch(roleUserEndpoint(tenantId, userId, selectedRole.roleId), { method: 'DELETE' }); openAssignModal(); };
  const toggleModule = (id: number) => setExpandedModules(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  if (loading) return <StateView loading color={tabConfig.color} message="Loading RBAC data…" />;

  return (
    <View style={S.permWrap}>
      {/* ── ROLE SIDEBAR ── */}
      <View style={[S.roleSidebar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[S.sidebarHead, { borderBottomColor: colors.border, backgroundColor: `${tabConfig.color}08` }]}>
          <View style={[S.sidebarAccentBar, { backgroundColor: tabConfig.color }]} />
          <Text style={[S.sidebarTitle, { color: colors.textPrimary }]}>🎭 ROLES</Text>
          <TouchableOpacity style={[S.miniBtn, { borderColor: tabConfig.color, backgroundColor: `${tabConfig.color}15` }]}
            onPress={openAssignModal} disabled={!selectedRole}>
            <Text style={{ fontSize: 12 }}>👥</Text>
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          {roles.map(role => {
            const sel = selectedRole?.roleId === role.roleId;
            return (
              <TouchableOpacity key={role.roleId} onPress={() => setSelectedRole(role)}
                style={[S.roleItem, { backgroundColor: sel ? `${tabConfig.color}15` : 'transparent', borderLeftColor: sel ? tabConfig.color : 'transparent' }]}>
                <View style={[S.roleAvatar, { backgroundColor: `${tabConfig.color}${sel ? '40' : '18'}` }]}>
                  <Text style={{ fontSize: 13 }}>🎭</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[S.roleName, { color: sel ? colors.textPrimary : colors.textSecondary }]} numberOfLines={1}>{role.roleName}</Text>
                  <Text style={[S.roleCode, { color: sel ? tabConfig.color : colors.textMuted }]} numberOfLines={1}>{role.roleCode}</Text>
                </View>
                {role.isSystem && <View style={[S.xBadge, { backgroundColor: '#C9A84C18', borderColor: '#C9A84C40' }]}><Text style={{ fontSize: 7, fontWeight: '800', color: '#C9A84C' }}>SYS</Text></View>}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── PERMISSION PANEL ── */}
      <View style={[S.permPanel, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[S.permPanelHead, { borderBottomColor: colors.border, backgroundColor: `${tabConfig.color}06` }]}>
          <View style={{ flex: 1 }}>
            <Text style={[S.permPanelTitle, { color: colors.textPrimary }]}>{selectedRole ? selectedRole.roleName : 'Select a Role'}</Text>
            {selectedRole && <Text style={[S.permPanelSub, { color: tabConfig.color }]}>{selectedRole.roleCode} · PERMISSION MATRIX</Text>}
          </View>
          <View style={[S.permToggle, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
            {(['modules', 'forms'] as const).map(t => (
              <TouchableOpacity key={t} onPress={() => setActivePermTab(t)}
                style={[S.permToggleBtn, activePermTab === t ? { backgroundColor: tabConfig.color } : {}]}>
                <Text style={{ fontSize: 9, fontWeight: '800', color: activePermTab === t ? '#07101F' : colors.textMuted }}>
                  {t === 'modules' ? '📦 MODS' : '📝 FORMS'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {!selectedRole ? (
          <StateView icon="🎭" message="Select a role from the left panel" />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
            {activePermTab === 'modules' ? modules.map(mod => {
              const perm = getModulePerm(mod.moduleId);
              const isExp = expandedModules.has(mod.moduleId);
              const modForms = forms.filter(f => f.moduleId === mod.moduleId);
              const isSavingMod = saving === `module-${mod.moduleId}`;
              return (
                <View key={mod.moduleId} style={[S.modBlock, { borderBottomColor: colors.border }]}>
                  <View style={[S.modRow, { backgroundColor: colors.bg2 }]}>
                    <TouchableOpacity style={S.modExpBtn} onPress={() => toggleModule(mod.moduleId)}>
                      <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '700' }}>{isExp ? '▾' : '▸'}</Text>
                    </TouchableOpacity>
                    <View style={[S.modIconBox, { backgroundColor: `${mod.moduleColor ?? tabConfig.color}20` }]}>
                      <Text style={{ fontSize: 14 }}>📦</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[S.modName, { color: colors.textPrimary }]} numberOfLines={1}>{mod.moduleName}</Text>
                      <Text style={[S.modCode, { color: tabConfig.color }]}>{mod.moduleCode}</Text>
                    </View>
                    {perm && (
                      <TouchableOpacity onPress={() => toggleModuleAccess(mod.moduleId, !perm.isActive)} disabled={isSavingMod}
                        style={[S.togglePill, { borderColor: perm.isActive ? '#10B981' : '#F97316', backgroundColor: perm.isActive ? '#10B98118' : '#F9731618' }]}>
                        {isSavingMod
                          ? <ActivityIndicator size="small" color={tabConfig.color} />
                          : <Text style={{ fontSize: 9, fontWeight: '900', color: perm.isActive ? '#10B981' : '#F97316' }}>{perm.isActive ? '✓ ON' : '✕ OFF'}</Text>
                        }
                      </TouchableOpacity>
                    )}
                  </View>
                  <PermBitRow bits={MODULE_PERMS as unknown as string[]} current={perm ?? {}} isSaving={isSavingMod} onChange={p => saveModulePerm(mod.moduleId, p)} />
                  {isExp && modForms.map(form => {
                    const fp = getFormPerm(form.formId);
                    const isSavingForm = saving === `form-${form.formId}`;
                    return (
                      <View key={form.formId} style={[S.formPermRow, { borderTopColor: colors.border }]}>
                        <View style={S.formPermLabel}>
                          <Text style={{ color: colors.textMuted, fontSize: 11, marginRight: 4 }}>└─</Text>
                          <Text style={{ fontSize: 11 }}>📝</Text>
                          <View style={{ flex: 1, marginLeft: 6 }}>
                            <Text style={[S.formPermName, { color: colors.textSecondary }]} numberOfLines={1}>{form.formName}</Text>
                            <Text style={[S.formPermCode, { color: colors.textMuted }]}>{form.formCode}</Text>
                          </View>
                          {form.requiresApproval && <Text style={{ fontSize: 8, color: '#EC4899', fontWeight: '800' }}>🛡 APPR</Text>}
                          {fp && (
                            <TouchableOpacity onPress={() => toggleFormAccess(form.formId, !fp.isActive)} disabled={isSavingForm}
                              style={[S.togglePill, { borderColor: fp.isActive ? '#10B981' : '#F97316', backgroundColor: fp.isActive ? '#10B98118' : '#F9731618', marginLeft: 8 }]}>
                              {isSavingForm
                                ? <ActivityIndicator size="small" color={tabConfig.color} />
                                : <Text style={{ fontSize: 8, fontWeight: '900', color: fp.isActive ? '#10B981' : '#F97316' }}>{fp.isActive ? '✓ ON' : '✕ OFF'}</Text>
                              }
                            </TouchableOpacity>
                          )}
                        </View>
                        <PermBitRow bits={FORM_PERMS as unknown as string[]} current={fp ?? {}} isSaving={isSavingForm} compact onChange={p => saveFormPerm(form.formId, p)} />
                      </View>
                    );
                  })}
                </View>
              );
            }) : forms.map(form => {
              const fp = getFormPerm(form.formId);
              const isSavingForm = saving === `form-${form.formId}`;
              const parentMod = modules.find(m => m.moduleId === form.moduleId);
              return (
                <View key={form.formId} style={[S.modBlock, { borderBottomColor: colors.border }]}>
                  <View style={[S.modRow, { backgroundColor: colors.bg2 }]}>
                    <View style={[S.modIconBox, { backgroundColor: '#A855F718' }]}><Text style={{ fontSize: 14 }}>📝</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={[S.modName, { color: colors.textPrimary }]} numberOfLines={1}>{form.formName}</Text>
                      <Text style={[S.modCode, { color: '#A855F7' }]}>{form.formCode} · {parentMod?.moduleName ?? '—'}</Text>
                    </View>
                    {form.requiresApproval && (
                      <View style={[S.xBadge, { borderColor: '#EC4899', backgroundColor: '#EC489918' }]}>
                        <Text style={{ fontSize: 8, fontWeight: '800', color: '#EC4899' }}>🛡 APPR</Text>
                      </View>
                    )}
                    {fp && (
                      <TouchableOpacity onPress={() => toggleFormAccess(form.formId, !fp.isActive)} disabled={isSavingForm}
                        style={[S.togglePill, { borderColor: fp.isActive ? '#10B981' : '#F97316', backgroundColor: fp.isActive ? '#10B98118' : '#F9731618', marginLeft: 8 }]}>
                        {isSavingForm
                          ? <ActivityIndicator size="small" color={tabConfig.color} />
                          : <Text style={{ fontSize: 8, fontWeight: '900', color: fp.isActive ? '#10B981' : '#F97316' }}>{fp.isActive ? '✓ ON' : '✕ OFF'}</Text>
                        }
                      </TouchableOpacity>
                    )}
                  </View>
                  <PermBitRow bits={FORM_PERMS as unknown as string[]} current={fp ?? {}} isSaving={isSavingForm} onChange={p => saveFormPerm(form.formId, p)} />
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>

      <UserAssignModal visible={assignModal} role={selectedRole} users={users} roleUsers={roleUsers}
        loading={assignLoading} tabConfig={tabConfig} onClose={() => setAssignModal(false)}
        onAssign={handleAssignUser} onUnassign={handleUnassignUser} />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PERM BIT ROW
// ─────────────────────────────────────────────────────────────────────────────
function PermBitRow({ bits, current, isSaving, compact, onChange }: {
  bits: string[]; current: Record<string, any>; isSaving: boolean; compact?: boolean; onChange: (p: Record<string, boolean>) => void;
}) {
  const { colors } = usePortalTheme();
  const [local, setLocal] = useState<Record<string, boolean>>({});
  useEffect(() => { const init: Record<string, boolean> = {}; bits.forEach(b => { init[b] = !!current[b]; }); setLocal(init); }, [current]);
  const toggle = (bit: string) => { const u = { ...local, [bit]: !local[bit] }; setLocal(u); onChange(u); };
  return (
    <View style={[S.permBitRow, compact ? S.permBitRowCompact : {}]}>
      {bits.map(bit => {
        const active = !!local[bit];
        const color = PERM_COLORS[bit] ?? '#888';
        return (
          <TouchableOpacity key={bit} onPress={() => toggle(bit)} disabled={isSaving}
            style={[S.permBit, compact ? S.permBitCompact : {}, active ? { backgroundColor: `${color}20`, borderColor: color } : { backgroundColor: 'transparent', borderColor: colors.border }]}>
            <Text style={{ fontSize: compact ? 7 : 8, fontWeight: '900', color: active ? color : colors.textMuted }}>{PERM_LABELS[bit]}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// USER ASSIGN MODAL
// ─────────────────────────────────────────────────────────────────────────────
function UserAssignModal({ visible, role, users, roleUsers, loading, tabConfig, onClose, onAssign, onUnassign }: {
  visible: boolean; role: any; users: any[]; roleUsers: any[]; loading: boolean;
  tabConfig: typeof SUB_TABS[0]; onClose: () => void; onAssign: (id: number) => void; onUnassign: (id: number) => void;
}) {
  const { colors } = usePortalTheme();
  const assignedIds = new Set(roleUsers.map((u: any) => u.userId));
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SH * 0.5)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 75, friction: 12, useNativeDriver: true }),
      ]).start();
    } else {
      backdropAnim.setValue(0); slideAnim.setValue(SH * 0.5);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[S.overlay, { justifyContent: 'flex-end', opacity: backdropAnim }]}>
        <Animated.View style={[S.assignSheet, { backgroundColor: colors.bgCard, borderTopColor: `${tabConfig.color}55`, height: SH * 0.72, transform: [{ translateY: slideAnim }] }]}>
          <View style={[S.sheetHandle, { backgroundColor: colors.border }]} />
          <View style={[S.modalAccentBar, { backgroundColor: tabConfig.color }]} />

          <View style={[S.assignHead, { borderBottomColor: colors.border, backgroundColor: `${tabConfig.color}08` }]}>
            <View style={[S.assignHeadIcon, { backgroundColor: `${tabConfig.color}1A`, borderColor: `${tabConfig.color}40` }]}>
              <Text style={{ fontSize: 20 }}>👥</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[S.assignTitle, { color: colors.textPrimary }]}>Assign Users</Text>
              <Text style={[S.assignSub, { color: tabConfig.color }]}>ROLE · {role?.roleName}</Text>
            </View>
            <TouchableOpacity style={[S.closeBtn, { backgroundColor: colors.bg2, borderColor: colors.border }]} onPress={onClose}>
              <Text style={{ fontSize: 14, color: colors.textMuted, fontWeight: '700' }}>✕</Text>
            </TouchableOpacity>
          </View>

          {loading ? <StateView loading color={tabConfig.color} message="Loading users…" /> : (
            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {users.map((user: any) => {
                const assigned = assignedIds.has(user.userId);
                return (
                  <View key={user.userId} style={[S.assignRow, { borderBottomColor: colors.border, backgroundColor: colors.bgCard }]}>
                    <View style={[S.userAvatar, { backgroundColor: `${tabConfig.color}1A`, borderColor: `${tabConfig.color}35` }]}>
                      <Text style={{ fontSize: 16 }}>👤</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[S.userName, { color: colors.textPrimary }]}>{user.username}</Text>
                      <Text style={[S.userEmail, { color: colors.textMuted }]}>{user.email}</Text>
                    </View>
                    <TouchableOpacity
                      style={[S.assignChip, { backgroundColor: assigned ? '#EF444415' : `${tabConfig.color}15`, borderColor: assigned ? '#EF444455' : `${tabConfig.color}55` }]}
                      onPress={() => assigned ? onUnassign(user.userId) : onAssign(user.userId)}>
                      <Text style={{ fontSize: 10, fontWeight: '900', color: assigned ? '#EF4444' : tabConfig.color }}>
                        {assigned ? '✕ REMOVE' : '＋ ASSIGN'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
              <View style={{ height: 24 }} />
            </ScrollView>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CRUD MODAL — Ultra Responsive with Spring Animation + Section Groups
// ─────────────────────────────────────────────────────────────────────────────
function CrudModal({ visible, tab, tabConfig, initialData, onClose, onSave, loading }: {
  visible: boolean; tab: SubTab; tabConfig: typeof SUB_TABS[0]; initialData: any | null;
  onClose: () => void; onSave: (d: Record<string, any>) => void; loading: boolean;
}) {
  const { colors } = usePortalTheme();
  const isEdit = !!initialData;
  const fields = FORMS[tab];
  const [form, setForm] = useState<Record<string, any>>({});

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(60)).current;
  const scaleAnim = useRef(new Animated.Value(0.93)).current;

  useEffect(() => {
    const init: Record<string, any> = {};
    if (initialData) { Object.assign(init, initialData); }
    else { fields.forEach(f => { init[f.key] = f.type === 'boolean' ? false : ''; }); }
    setForm(init);
  }, [initialData, visible]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 260, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 82, friction: 12, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 82, friction: 12, useNativeDriver: true }),
      ]).start();
    } else {
      backdropAnim.setValue(0); slideAnim.setValue(60); scaleAnim.setValue(0.93);
    }
  }, [visible]);

  const sections = Array.from(new Set(fields.map(f => f.section ?? 'General')));

  const submit = () => {
    const payload: Record<string, any> = {};
    fields.forEach(f => {
      let v = form[f.key];
      if (f.type === 'number') v = v === '' || v === undefined ? null : Number(v);
      if (f.type === 'boolean') v = !!v;
      payload[f.key] = v;
    });
    onSave(payload);
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[S.overlay, { opacity: backdropAnim }]}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={S.overlayKAV}>
          <Animated.View style={[S.modalShell, {
            width: MODAL_W,
            maxHeight: SH * (IS_TABLET ? 0.88 : 0.92),
            backgroundColor: colors.bgCard,
            borderColor: `${tabConfig.color}55`,
            transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
          }]}>
            {/* Top accent */}
            <View style={[S.modalAccentBar, { backgroundColor: tabConfig.color }]} />

            {/* Header */}
            <View style={[S.modalHead, { borderBottomColor: colors.border, backgroundColor: `${tabConfig.color}07` }]}>
              <View style={[S.modalHeadIcon, { backgroundColor: `${tabConfig.color}1A`, borderColor: `${tabConfig.color}40` }]}>
                <Text style={{ fontSize: 22 }}>{tabConfig.icon}</Text>
              </View>
              <View style={S.modalHeadText}>
                <Text style={[S.modalTitle, { color: colors.textPrimary }]}>
                  {isEdit ? `Edit ${tabConfig.label}` : `New ${tabConfig.label}`}
                </Text>
                <Text style={[S.modalBadge, { color: tabConfig.color }]}>
                  {tab.toUpperCase()} · {isEdit ? 'UPDATE RECORD' : 'CREATE NEW'}
                </Text>
              </View>
              <TouchableOpacity style={[S.closeBtn, { backgroundColor: colors.bg2, borderColor: colors.border }]} onPress={onClose} disabled={loading}>
                <Text style={{ fontSize: 15, color: colors.textMuted, fontWeight: '700' }}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Scrollable form */}
            <ScrollView style={S.modalScroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false}>
              {sections.map(section => {
                const sFields = fields.filter(f => (f.section ?? 'General') === section);
                return (
                  <View key={section} style={S.formSection}>
                    <View style={[S.sectionHead, { borderBottomColor: `${tabConfig.color}28` }]}>
                      <View style={[S.sectionDot, { backgroundColor: tabConfig.color }]} />
                      <Text style={[S.sectionLabel, { color: tabConfig.color }]}>{section.toUpperCase()}</Text>
                    </View>
                    <View style={S.fieldGrid}>
                      {sFields.map(field => {
                        const isFull = field.type === 'boolean'
                          || ['Name', 'Description', 'Address', 'Route', 'Location', 'Endpoint'].some(k => field.key.includes(k) || field.label.includes(k));
                        return (
                          <View key={field.key} style={[S.fieldWrap, isFull ? S.fieldFull : S.fieldHalf]}>
                            <Text style={[S.fieldLabel, { color: colors.textMuted }]}>
                              {field.label.toUpperCase()}
                              {field.required && <Text style={{ color: '#EF4444' }}> *</Text>}
                            </Text>
                            {field.type === 'boolean' ? (
                              <View style={[S.switchRow, {
                                borderColor: form[field.key] ? `${tabConfig.color}55` : colors.border,
                                backgroundColor: form[field.key] ? `${tabConfig.color}0C` : colors.bg2,
                              }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                  <View style={[S.switchDot, { backgroundColor: form[field.key] ? tabConfig.color : colors.border }]} />
                                  <Text style={[S.switchTxt, { color: form[field.key] ? tabConfig.color : colors.textMuted }]}>
                                    {form[field.key] ? 'Enabled' : 'Disabled'}
                                  </Text>
                                </View>
                                <Switch value={!!form[field.key]} onValueChange={v => setForm(p => ({ ...p, [field.key]: v }))}
                                  trackColor={{ true: tabConfig.color, false: colors.border }} thumbColor="#FFF" ios_backgroundColor={colors.border} />
                              </View>
                            ) : (
                              <TextInput
                                value={form[field.key] !== null && form[field.key] !== undefined ? String(form[field.key]) : ''}
                                onChangeText={v => setForm(p => ({ ...p, [field.key]: v }))}
                                keyboardType={field.type === 'number' ? 'numeric' : field.type === 'email' ? 'email-address' : 'default'}
                                placeholder={field.label} placeholderTextColor={colors.textMuted}
                                secureTextEntry={field.key === 'password'} editable={!loading}
                                style={[S.textInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.bg2 }]}
                              />
                            )}
                          </View>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
              <View style={{ height: 8 }} />
            </ScrollView>

            {/* Footer */}
            <View style={[S.modalFoot, { borderTopColor: colors.border, backgroundColor: `${tabConfig.color}04` }]}>
              <TouchableOpacity style={[S.cancelBtn, { borderColor: colors.border }]} onPress={onClose} disabled={loading}>
                <Text style={[S.cancelBtnTxt, { color: colors.textMuted }]}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[S.saveBtn, { backgroundColor: tabConfig.color, opacity: loading ? 0.65 : 1 }]} onPress={submit} disabled={loading}>
                {loading
                  ? <ActivityIndicator size="small" color="#07101F" />
                  : <Text style={S.saveBtnTxt}>{isEdit ? '✓  UPDATE' : '✚  CREATE'}</Text>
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
  const { colors } = usePortalTheme();
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.86)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 90, friction: 11, useNativeDriver: true }),
      ]).start();
    } else { backdropAnim.setValue(0); scaleAnim.setValue(0.86); }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <Animated.View style={[S.overlay, { opacity: backdropAnim }]}>
        <Animated.View style={[S.deleteCard, {
          width: Math.min(MODAL_W, 390),
          backgroundColor: colors.bgCard,
          borderColor: '#EF444450',
          transform: [{ scale: scaleAnim }],
        }]}>
          <View style={[S.modalAccentBar, { backgroundColor: '#EF4444' }]} />
          <View style={[S.deleteIconRing, { backgroundColor: '#EF444412', borderColor: '#EF444428' }]}>
            <Text style={{ fontSize: 42 }}>⚠️</Text>
          </View>
          <Text style={[S.deleteTitle, { color: colors.textPrimary }]}>Confirm Delete</Text>
          <View style={[S.deleteNameBox, { backgroundColor: '#EF444410', borderColor: '#EF444430' }]}>
            <Text style={[S.deleteNameTxt, { color: '#EF4444' }]} numberOfLines={2}>{item?.[nameKey] ?? 'this record'}</Text>
          </View>
          <Text style={[S.deleteCaption, { color: colors.textMuted }]}>This action is permanent and cannot be undone.</Text>
          <View style={S.deleteActions}>
            <TouchableOpacity style={[S.cancelBtn, { borderColor: colors.border, flex: 1 }]} onPress={onCancel} disabled={loading}>
              <Text style={[S.cancelBtnTxt, { color: colors.textMuted }]}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[S.deleteBtn, { flex: 1, opacity: loading ? 0.65 : 1 }]} onPress={onConfirm} disabled={loading}>
              {loading ? <ActivityIndicator size="small" color="#FFF" /> : <Text style={S.deleteBtnTxt}>🗑  DELETE</Text>}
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
  const { colors } = usePortalTheme();
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SH * 0.5)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 270, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 76, friction: 12, useNativeDriver: true }),
      ]).start();
    } else { backdropAnim.setValue(0); slideAnim.setValue(SH * 0.5); }
  }, [visible]);

  if (!item) return null;
  const boolKeys = new Set(['isActive', 'isBaseCurrency', 'aiEnabled', 'gstRegistered', 'isCurrent', 'isTemperatureControlled', 'isAutomated', 'hasRackingSystem', 'isSystem', 'isVisible', 'requiresApproval']);
  const entries = Object.entries(item).filter(([k]) => !k.startsWith('_'));

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[S.overlay, { justifyContent: 'flex-end', opacity: backdropAnim }]}>
        <Animated.View style={[S.viewSheet, { backgroundColor: colors.bgCard, borderTopColor: `${tabConfig.color}55`, height: SH * (IS_TABLET ? 0.72 : 0.80), transform: [{ translateY: slideAnim }] }]}>
          <View style={[S.sheetHandle, { backgroundColor: colors.border }]} />
          <View style={[S.modalAccentBar, { backgroundColor: tabConfig.color }]} />

          <View style={[S.viewHead, { borderBottomColor: colors.border, backgroundColor: `${tabConfig.color}08` }]}>
            <View style={[S.viewHeadIcon, { backgroundColor: `${tabConfig.color}1A`, borderColor: `${tabConfig.color}40` }]}>
              <Text style={{ fontSize: 18 }}>{tabConfig.icon}</Text>
            </View>
            <View>
              <Text style={[S.viewTitle, { color: colors.textPrimary }]}>{tabConfig.label} Details</Text>
              <Text style={[S.viewBadge, { color: tabConfig.color }]}>FULL RECORD · {entries.length} FIELDS</Text>
            </View>
            <TouchableOpacity style={[S.closeBtn, { backgroundColor: colors.bg2, borderColor: colors.border, marginLeft: 'auto' }]} onPress={onClose}>
              <Text style={{ fontSize: 14, color: colors.textMuted, fontWeight: '700' }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            {entries.map(([k, v], idx) => {
              const isBool = boolKeys.has(k);
              return (
                <View key={k} style={[S.detailRow, { backgroundColor: idx % 2 === 0 ? colors.bgCard : colors.bg2, borderBottomColor: colors.border }]}>
                  <Text style={[S.detailKey, { color: colors.textMuted }]}>{k}</Text>
                  {isBool ? (
                    <View style={[S.boolBadge, { backgroundColor: v ? '#10B98112' : '#EF444412', borderColor: v ? '#10B98140' : '#EF444440' }]}>
                      <Text style={{ fontSize: 10, fontWeight: '900', color: v ? '#10B981' : '#EF4444' }}>{v ? '✓ YES' : '✕ NO'}</Text>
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
// SHARED
// ─────────────────────────────────────────────────────────────────────────────
function StateView({ icon, message, loading: spin, color, isError, cta, ctaColor, onRetry, onCta }: {
  icon?: string | null; message?: string; loading?: boolean; color?: string;
  isError?: boolean; cta?: string; ctaColor?: string; onRetry?: () => void; onCta?: () => void;
}) {
  const { colors } = usePortalTheme();
  return (
    <View style={S.stateBox}>
      {spin ? <ActivityIndicator size="large" color={color ?? '#888'} /> : icon ? <Text style={{ fontSize: 38 }}>{icon}</Text> : null}
      {message && <Text style={[S.stateTxt, { color: isError ? '#EF4444' : colors.textMuted }]}>{message}</Text>}
      {isError && onRetry && (
        <TouchableOpacity style={[S.retryBtn, { borderColor: color ?? '#EF4444' }]} onPress={onRetry}>
          <Text style={{ color: color ?? '#EF4444', fontWeight: '800', fontSize: 11, letterSpacing: 1 }}>↺ RETRY</Text>
        </TouchableOpacity>
      )}
      {cta && onCta && (
        <TouchableOpacity style={[S.addBtn, { backgroundColor: ctaColor ?? '#888', marginTop: 14 }]} onPress={onCta}>
          <Text style={S.addBtnTxt}>{cta}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function PaginationBar({ page, totalPages, onPrev, onNext }: { page: number; totalPages: number; onPrev: () => void; onNext: () => void }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[S.pagination, { borderTopColor: colors.border }]}>
      <TouchableOpacity disabled={page === 1} onPress={onPrev} style={[S.pageBtn, { borderColor: colors.border, opacity: page === 1 ? 0.35 : 1 }]}>
        <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>‹ Prev</Text>
      </TouchableOpacity>
      <View style={[S.pageCounter, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
        <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>{page} / {totalPages}</Text>
      </View>
      <TouchableOpacity disabled={page === totalPages} onPress={onNext} style={[S.pageBtn, { borderColor: colors.border, opacity: page === totalPages ? 0.35 : 1 }]}>
        <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>Next ›</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLESHEET
// ─────────────────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  root: { flex: 1 },

  // HERO
  hero: { borderBottomWidth: 1, overflow: 'hidden', position: 'relative' },
  heroAccentBar: { height: 3, width: '100%' },
  heroOrb: { position: 'absolute', width: 220, height: 220, borderRadius: 110, right: -60, top: -60 },
  heroInner: { padding: IS_SMALL ? 14 : 18, paddingTop: IS_SMALL ? 12 : 14 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  heroIconBox: { width: IS_SMALL ? 48 : 56, height: IS_SMALL ? 48 : 56, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  heroIconText: { fontSize: IS_SMALL ? 22 : 26 },
  heroTextBlock: { flex: 1 },
  heroEyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 2, marginBottom: 3 },
  heroHeading: { fontSize: IS_SMALL ? 18 : 22, fontWeight: '800', letterSpacing: -0.4 },
  heroCaption: { fontSize: IS_SMALL ? 10 : 12, marginTop: 3 },
  statRow: { flexDirection: 'row', gap: IS_SMALL ? 6 : 10 },
  statChip: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: IS_SMALL ? 10 : 14, paddingVertical: 9, borderRadius: 10, borderWidth: 1 },
  statChipIcon: { fontSize: IS_SMALL ? 14 : 16 },
  statChipLabel: { fontSize: 8, fontWeight: '700', letterSpacing: 0.8 },
  statChipValue: { fontSize: IS_SMALL ? 11 : 13, fontWeight: '800', marginTop: 1 },

  // TAB RAIL
  tabRail: { borderBottomWidth: 1 },
  tabRailContent: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 0, alignItems: 'flex-start' },
  tabGroup: { gap: 5, paddingRight: 14 },
  tabGroupLabel: { fontSize: 7, fontWeight: '900', letterSpacing: 1.5, paddingHorizontal: 4, marginBottom: 2 },
  tabGroupChips: { flexDirection: 'row', gap: 6 },
  tabPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  tabPillIcon: { fontSize: 12 },
  tabPillLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  tabDot: { width: 5, height: 5, borderRadius: 3, marginLeft: 2 },

  // CONTENT
  content: { flex: 1 },
  manager: { flex: 1, padding: IS_SMALL ? 10 : 14, gap: 10 },

  // TOOLBAR
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  searchWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 8, borderWidth: 1, paddingHorizontal: 11, paddingVertical: Platform.OS === 'ios' ? 9 : 7, gap: 8 },
  searchIcon: { fontSize: 14 },
  searchInput: { flex: 1, fontSize: 13, padding: 0, fontWeight: '500' },
  searchClear: { fontSize: 16, paddingHorizontal: 4 },
  toolbarRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  demoBadge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7, backgroundColor: '#F9731618', borderWidth: 1, borderColor: '#F9731650' },
  demoBadgeText: { fontSize: 8, fontWeight: '900', color: '#F97316', letterSpacing: 1 },
  iconBtn: { width: 38, height: 38, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  iconBtnTxt: { fontSize: 18 },
  addBtn: { paddingHorizontal: IS_SMALL ? 12 : 16, paddingVertical: 9, borderRadius: 9, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 },
  addBtnTxt: { color: '#07101F', fontWeight: '900', fontSize: 11, letterSpacing: 0.4 },

  // TABLE
  tableCard: { flex: 1, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  tableStripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  tableHead: { flexDirection: 'row', alignItems: 'center', paddingLeft: 18, paddingRight: 12, paddingVertical: 10, borderBottomWidth: 1 },
  th: { fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingLeft: 18, paddingRight: 12, paddingVertical: 12, borderBottomWidth: 1, position: 'relative' },
  rowPip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  tdId: { fontSize: 12, fontWeight: '800' },
  codePill: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 5, borderWidth: 1 },
  codePillTxt: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  tdName: { fontSize: IS_SMALL ? 12 : 13, fontWeight: '600', paddingRight: 4 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  statusDot: { width: 5, height: 5, borderRadius: 3 },
  statusTxt: { fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  extraTxt: { fontSize: 11, fontWeight: '500' },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  xBadge: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 5, borderWidth: 1 },
  actionGroup: { flexDirection: 'row', gap: 5, justifyContent: 'flex-end' },
  aBtn: { width: IS_SMALL ? 26 : 30, height: IS_SMALL ? 26 : 30, borderRadius: 7, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },

  // STATES
  stateBox: { alignItems: 'center', justifyContent: 'center', padding: 52, gap: 10, flex: 1 },
  stateTxt: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 4 },
  retryBtn: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 8, borderWidth: 1, marginTop: 10 },

  // PAGINATION
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1 },
  pageBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  pageCounter: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 7, borderWidth: 1 },

  // PERMISSION MANAGER
  permWrap: { flex: 1, flexDirection: 'row', padding: 14, gap: 12 },
  roleSidebar: { width: IS_TABLET ? 220 : 180, borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  sidebarHead: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden' },
  sidebarAccentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  sidebarTitle: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  miniBtn: { width: 28, height: 28, borderRadius: 7, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  roleItem: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, paddingVertical: 11, borderLeftWidth: 3 },
  roleAvatar: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  roleName: { fontSize: 12, fontWeight: '700' },
  roleCode: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5, marginTop: 1 },
  permPanel: { flex: 1, borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  permPanelHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  permPanelTitle: { fontSize: 16, fontWeight: '800' },
  permPanelSub: { fontSize: 9, fontWeight: '900', letterSpacing: 1.4, marginTop: 2 },
  permToggle: { flexDirection: 'row', borderRadius: 8, borderWidth: 1, overflow: 'hidden' },
  permToggleBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  modBlock: { borderBottomWidth: 1 },
  modRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 11 },
  modExpBtn: { width: 22, alignItems: 'center' },
  modIconBox: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  modName: { fontSize: 13, fontWeight: '700' },
  modCode: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5, marginTop: 1 },
  togglePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, minWidth: 44, alignItems: 'center' },
  permBitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 14, paddingBottom: 10, paddingTop: 6 },
  permBitRowCompact: { paddingLeft: 38 },
  permBit: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 5, borderWidth: 1 },
  permBitCompact: { paddingHorizontal: 5, paddingVertical: 3 },
  formPermRow: { borderTopWidth: 1, paddingBottom: 8 },
  formPermLabel: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, paddingLeft: 28 },
  formPermName: { fontSize: 12, fontWeight: '600' },
  formPermCode: { fontSize: 9, fontWeight: '700', marginTop: 1 },

  // MODALS SHARED
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'center', alignItems: 'center' },
  overlayKAV: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' },
  modalAccentBar: { height: 4, width: '100%' },
  closeBtn: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cancelBtn: { paddingVertical: 13, borderRadius: 10, borderWidth: 1.2, alignItems: 'center', justifyContent: 'center', minWidth: 88 },
  cancelBtnTxt: { fontWeight: '800', fontSize: 12, letterSpacing: 0.5 },
  saveBtn: { flex: 1, paddingVertical: 13, borderRadius: 10, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  saveBtnTxt: { color: '#07101F', fontWeight: '900', fontSize: 13, letterSpacing: 0.5 },

  // CRUD MODAL
  modalShell: { borderRadius: 20, borderWidth: 1.5, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 32, elevation: 24 },
  modalHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 16, borderBottomWidth: 1 },
  modalHeadIcon: { width: 46, height: 46, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  modalHeadText: { flex: 1 },
  modalTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  modalBadge: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, marginTop: 3 },
  modalScroll: { flex: 1 },
  formSection: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 8, borderBottomWidth: 1 },
  sectionDot: { width: 6, height: 6, borderRadius: 3 },
  sectionLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  fieldGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fieldWrap: {},
  fieldHalf: { width: IS_TABLET ? '31%' : '47%' },
  fieldFull: { width: '100%' },
  fieldLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1.1, marginBottom: 6, textTransform: 'uppercase' },
  textInput: { borderWidth: 1.2, borderRadius: 9, paddingHorizontal: 12, paddingVertical: Platform.OS === 'ios' ? 11 : 9, fontSize: 13, fontWeight: '500' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1.2, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 9 },
  switchDot: { width: 8, height: 8, borderRadius: 4 },
  switchTxt: { fontSize: 12, fontWeight: '700' },
  modalFoot: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1 },

  // DELETE MODAL
  deleteCard: { borderRadius: 22, borderWidth: 1.5, overflow: 'hidden', alignItems: 'center', paddingHorizontal: 28, paddingBottom: 24, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 30, elevation: 24 },
  deleteIconRing: { width: 84, height: 84, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginTop: 24, marginBottom: 16 },
  deleteTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3, marginBottom: 14, textAlign: 'center' },
  deleteNameBox: { width: '100%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1, marginBottom: 12, alignItems: 'center' },
  deleteNameTxt: { fontSize: 14, fontWeight: '800', textAlign: 'center', lineHeight: 20 },
  deleteCaption: { fontSize: 12, textAlign: 'center', lineHeight: 18, marginBottom: 24 },
  deleteActions: { flexDirection: 'row', gap: 10, width: '100%' },
  deleteBtn: { paddingVertical: 13, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EF4444', shadowColor: '#EF4444', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  deleteBtnTxt: { color: '#FFF', fontWeight: '900', fontSize: 13, letterSpacing: 0.5 },

  // VIEW SHEET
  viewSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 2, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 32, elevation: 24 },
  sheetHandle: { width: 44, height: 5, borderRadius: 2.5, alignSelf: 'center', marginTop: 12, marginBottom: 6 },
  viewHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1 },
  viewHeadIcon: { width: 40, height: 40, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  viewTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  viewBadge: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, marginTop: 3 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12, borderBottomWidth: 1, gap: 12 },
  detailKey: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, flex: 1, textTransform: 'uppercase' },
  detailVal: { fontSize: 13, fontWeight: '600', flex: 1.8, textAlign: 'right', flexWrap: 'wrap' },
  boolBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },

  // USER ASSIGN MODAL
  assignSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 2, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 32, elevation: 24 },
  assignHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1 },
  assignHeadIcon: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  assignTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  assignSub: { fontSize: 8, fontWeight: '900', letterSpacing: 1.4, marginTop: 3 },
  assignRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 13, borderBottomWidth: 1 },
  userAvatar: { width: 40, height: 40, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 13, fontWeight: '700' },
  userEmail: { fontSize: 10, marginTop: 2 },
  assignChip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 7, borderWidth: 1 },
});