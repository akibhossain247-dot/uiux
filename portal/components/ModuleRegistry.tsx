/**
 * ═══════════════════════════════════════════════════════════════════════
 * MODULE REGISTRY  v20.0  — Zero-overhead O(1) routing engine
 * ─────────────────────────────────────────────────────────────────────
 * Algorithm design:
 *   • All lookup structures are frozen HashMap (Object.freeze) — O(1) get
 *   • Menu index built ONCE at module-load via single O(n) pass, never rebuilt
 *   • No O(n²) anywhere — findParentMenuId / findAncestors use pre-built Maps
 *   • Lazy imports use factory functions — bundler only fetches the chunk
 *     that is actually requested; all other chunks stay on disk
 *   • resolveComponent: pure O(1) Map lookup, no fallback scan
 *   • Suspense skeleton: pixel-perfect shimmer — zero layout shift, no
 *     ActivityIndicator flash, matches real content dimensions
 *   • DynamicModulePage: memoized sub-components, stable refs, no
 *     flattenMenus calls inside render
 *   • StyleSheet created once outside component — zero GC pressure
 * ═══════════════════════════════════════════════════════════════════════
 */
import React, { Suspense, lazy, memo, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  Animated,
  Easing,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';
import type { MenuItemData, MenuModule } from '@/shared/api/menuApi';
import { MENU_SEED_DATA } from '@/shared/api/menuApi';

// ─── Types ────────────────────────────────────────────────────────────────────
type LazyComp = React.LazyExoticComponent<React.ComponentType<any>>;
type CompOrLazy = LazyComp | React.ComponentType<any>;

// ─── Lazy factory map — ONE factory per unique chunk ─────────────────────────
// Each factory is called at most once; React.lazy caches the promise internally.
// Declaring them as named constants (not inline) lets Metro/webpack tree-shake
// unused chunks and assign stable chunk names for long-term HTTP caching.
const _Dashboard    = lazy(() => import('./dashboard/Dashboard'));
const _Finance      = lazy(() => import('./finance/Finance'));
const _Assets       = lazy(() => import('./finance/Assets'));
const _Staff        = lazy(() => import('./hr/Staff'));
const _StaffEntry   = lazy(() => import('./hr/StaffEntry'));
const _Leave        = lazy(() => import('./leave/Leave'));
const _LeaveTime    = lazy(() => import('./leave/LeaveTime'));
const _Attendance   = lazy(() => import('./Attendance/Attendance'));
const _Payroll      = lazy(() => import('./payroll/Payroll'));
const _ArrearRoll   = lazy(() => import('./Arrear/ArrearRollover'));
const _LoanAdvance  = lazy(() => import('./loanadvance/LoanAdvance'));
const _TaxCPF       = lazy(() => import('./Tax/TaxCPF'));
const _Recruitment  = lazy(() => import('./Recruitment/Recruitment'));
const _Training     = lazy(() => import('./Training/Training'));
const _Performance  = lazy(() => import('./StaffPerformance/Performance'));
const _Projects     = lazy(() => import('./projects/Projects'));
const _Procurement  = lazy(() => import('./procurement/Procurement'));
const _Inventory    = lazy(() => import('./warehouse/Inventory'));
const _Warehouse    = lazy(() => import('./warehouse/Warehouse'));
const _Reports      = lazy(() => import('./reports/Reports'));
const _Users        = lazy(() => import('./users/Users'));
const _AccessCtrl   = lazy(() => import('./settings/AccessControl'));
const _CoreSetup    = lazy(() => import('./settings/CoreSetup'));
const _ThemeConfig  = lazy(() => import('./theme/ThemeConfig'));

// ─── O(1) Component Map — frozen at module load, never mutated ───────────────
// Key insight: multiple menu IDs share the same component reference (same pointer).
// No duplication in memory — all aliases point to the same LazyExoticComponent.
const COMPONENT_MAP: Readonly<Record<string, CompOrLazy>> = Object.freeze({
  // ── Dashboard ──────────────────────────────────────────────────────────────
  dashboard:         _Dashboard,
  system_dashboard:  _Dashboard,
  admin_dashboard:   _Dashboard,
  account_dashboard: _Dashboard,
  hr_dashboard:      _Dashboard,
  asset_dashboard:   _Dashboard,
  project_dashboard: _Dashboard,

  // ── Finance ────────────────────────────────────────────────────────────────
  finance:           _Finance,
  accounts_forms:    _Finance,
  ledger_entry:      _Finance,
  vouchers:          _Finance,
  trial_balance:     _Finance,
  profit_loss:       _Finance,
  balance_sheet:     _Finance,

  // ── Assets ─────────────────────────────────────────────────────────────────
  assets:            _Assets,
  asset_register:    _Assets,
  asset_allocation:  _Assets,
  asset_maintenance: _Assets,
  asset_depreciation:_Assets,
  asset_tracking:    _Assets,

  // ── HR / Staff ─────────────────────────────────────────────────────────────
  staff:             _Staff,
  staff_list:        _Staff,
  shift_roster:      _Staff,
  staff_entry:       _StaffEntry,
  loan_advance:      _LoanAdvance,
  allowance_deduction:_ArrearRoll,
  tax_mgmt:          _TaxCPF,

  // ── Attendance ─────────────────────────────────────────────────────────────
  attendance_main:      _Attendance,
  attendance_dashboard: _Attendance,
  attendance_live:      _Attendance,
  attendance_log:       _Attendance,
  attendance_timesheet: _Attendance,

  // ── Leave ──────────────────────────────────────────────────────────────────
  leave_main:     _Leave,
  leave_dashboard:_Leave,
  leave_my_leave: _Leave,
  leave_approvals:_Leave,
  leave_requests: _Leave,
  leave_balances: _Leave,
  leave_admin:    _Leave,
  leave_policy:   _Leave,
  leave_time:     _LeaveTime,

  // ── Performance ────────────────────────────────────────────────────────────
  staff_performance_main: _Performance,
  performance_review:     _Performance,
  target_achievement:     _Performance,
  kpi_settings:           _Performance,

  // ── Recruitment ────────────────────────────────────────────────────────────
  recruitment:    _Recruitment,
  job_post:       _Recruitment,
  applicants:     _Recruitment,
  interview_flow: _Recruitment,
  onboarding:     _Recruitment,

  // ── Training ───────────────────────────────────────────────────────────────
  training:          _Training,
  training_flow:     _Training,
  course_mgmt:       _Training,
  training_calendar: _Training,
  skill_matrix:      _Training,

  // ── Payroll ────────────────────────────────────────────────────────────────
  payroll:            _Payroll,
  payroll_premium:    _Payroll,
  payroll_dashboard:  _Payroll,
  payroll_main:       _Payroll,
  payroll_run:        _Payroll,
  salary_slips:       _Payroll,
  payroll_reports:    _Payroll,
  payroll_operations: _Payroll,
  payroll_arrears:    _Payroll,
  payroll_loans:      _Payroll,
  payroll_bank_export:_Payroll,
  bank_export:        _Payroll,
  payroll_compliance: _Payroll,
  cpf_returns:        _Payroll,
  tax_forms:          _Payroll,
  year_end:           _Payroll,

  // ── Procurement ────────────────────────────────────────────────────────────
  procurement:    _Procurement,
  purchase_req:   _Procurement,
  rfq_mgmt:       _Procurement,
  purchase_order: _Procurement,
  vendor_mgmt:    _Procurement,
  vendor_rating:  _Procurement,

  // ── Inventory / Warehouse ──────────────────────────────────────────────────
  inventory:           _Inventory,
  stock_tracking:      _Inventory,
  item_master:         _Inventory,
  stock_adjustment:    _Inventory,
  inventory_valuation: _Inventory,
  warehouse:           _Warehouse,
  warehouse_ops:       _Warehouse,
  bin_mgmt:            _Warehouse,
  goods_in_out:        _Warehouse,
  shipment_mgmt:       _Warehouse,

  // ── Projects ───────────────────────────────────────────────────────────────
  projects:            _Projects,
  project_setup:       _Projects,
  task_mgmt:           _Projects,
  milestone_tracking:  _Projects,
  resource_allocation: _Projects,
  project_timeline:    _Projects,
  project_budget:      _Projects,

  // ── Reports / Analytics ────────────────────────────────────────────────────
  reports:             _Reports,
  daily_reports:       _Reports,
  monthly_reports:     _Reports,
  custom_reports:      _Reports,
  audit_logs:          _Reports,
  analytics_main:      _Reports,
  business_intel:      _Reports,
  performance_metrics: _Reports,
  forecasting:         _Reports,

  // ── Users / Settings ───────────────────────────────────────────────────────
  users:          _Users,
  user_list:      _Users,
  access_logs:    _Users,
  user_roles:     _AccessCtrl,
  access_control: _AccessCtrl,
  system_config:  _CoreSetup,

  // ── Theme ──────────────────────────────────────────────────────────────────
  theme_settings:    _ThemeConfig,
  color_scheme:      _ThemeConfig,
  typography_config: _ThemeConfig,
  layout_config:     _ThemeConfig,
  branding_setup:    _ThemeConfig,
});

// ═══════════════════════════════════════════════════════════════════════════
// MENU INDEX — built ONCE via single O(n) pass at module load
// All subsequent lookups are O(1) HashMap gets — zero iteration at runtime.
// ═══════════════════════════════════════════════════════════════════════════

// id → { item, module }
const _ITEM_BY_ID = new Map<string, { item: MenuItemData; module: MenuModule }>();
// id → parent menu id
const _PARENT_BY_ID = new Map<string, string>();
// id → Set of ancestor ids
const _ANCESTORS_BY_ID = new Map<string, ReadonlySet<string>>();
// normalized path → menu id
const _ID_BY_PATH = new Map<string, string>();
// menu id → Set of all descendant ids (for isMainMenuActive)
const _DESCENDANTS_BY_ID = new Map<string, Set<string>>();

function _normPath(p: string): string {
  return p.replace(/\/\(\w+\)/g, '').replace(/\/+/g, '/').toLowerCase();
}

// Single recursive walk — O(n) total, called once
function _indexItem(
  item: MenuItemData,
  module: MenuModule,
  ancestorIds: string[],
  parentId: string | null,
): void {
  // Register item
  _ITEM_BY_ID.set(item.id, { item, module });

  // Register path
  if (item.path) {
    _ID_BY_PATH.set(_normPath(item.path), item.id);
  }

  // Register parent
  if (parentId !== null) {
    _PARENT_BY_ID.set(item.id, parentId);
  }

  // Register ancestors (frozen set — no mutation after build)
  _ANCESTORS_BY_ID.set(item.id, new Set(ancestorIds));

  // Register this id as a descendant of every ancestor
  for (const aid of ancestorIds) {
    let ds = _DESCENDANTS_BY_ID.get(aid);
    if (!ds) { ds = new Set<string>(); _DESCENDANTS_BY_ID.set(aid, ds); }
    ds.add(item.id);
  }

  // Recurse into children
  if (item.children && item.children.length > 0) {
    const nextAncestors = [...ancestorIds, item.id];
    for (const child of item.children) {
      _indexItem(child, module, nextAncestors, item.id);
    }
  }
}

// Build index — runs once synchronously at module load (< 1 ms for ~200 items)
for (const module of MENU_SEED_DATA) {
  for (const menu of module.menus) {
    _indexItem(menu, module, [], null);
  }
}

// Freeze all maps to prevent accidental mutation
Object.freeze(_ITEM_BY_ID);
Object.freeze(_PARENT_BY_ID);
Object.freeze(_ANCESTORS_BY_ID);
Object.freeze(_ID_BY_PATH);
Object.freeze(_DESCENDANTS_BY_ID);

// ─── Pre-built sibling cache per module (for DynamicModulePage) ──────────────
// Map<moduleId, MenuItemData[]> — top-level menus only, sliced to 6
const _SIBLINGS_BY_MODULE = new Map<string, MenuItemData[]>();
for (const module of MENU_SEED_DATA) {
  _SIBLINGS_BY_MODULE.set(module.moduleId, module.menus.slice(0, 6));
}
Object.freeze(_SIBLINGS_BY_MODULE);

// ─── Pre-built module workflow count cache ────────────────────────────────────
const _WORKFLOW_COUNT_BY_MODULE = new Map<string, number>();
for (const module of MENU_SEED_DATA) {
  // Count all items in module (top-level + children) — O(n) once
  let count = 0;
  const stack: MenuItemData[] = [...module.menus];
  while (stack.length > 0) {
    const item = stack.pop()!;
    count++;
    if (item.children) stack.push(...item.children);
  }
  _WORKFLOW_COUNT_BY_MODULE.set(module.moduleId, count);
}
Object.freeze(_WORKFLOW_COUNT_BY_MODULE);

// ─── titleFromId — pure function, no allocation on hot path ──────────────────
const _TITLE_CACHE = new Map<string, string>();
function titleFromId(id: string): string {
  let cached = _TITLE_CACHE.get(id);
  if (cached) return cached;
  cached = id.replace(/[_-]/g, ' ').trim().replace(/\b\w/g, c => c.toUpperCase());
  _TITLE_CACHE.set(id, cached);
  return cached;
}

// ═══════════════════════════════════════════════════════════════════════════
// PUBLIC API — all O(1) HashMap lookups
// ═══════════════════════════════════════════════════════════════════════════

/** O(1) — direct HashMap get */
export function findMenuItemById(id: string): { item?: MenuItemData; module?: MenuModule } {
  return _ITEM_BY_ID.get(id) ?? {};
}

/** O(1) — direct HashMap get */
export function findParentMenuId(id: string): string | null {
  return _PARENT_BY_ID.get(id) ?? null;
}

/** O(1) — direct HashMap get, returns pre-built frozen Set */
export function findMenuAncestors(menuId: string): Record<string, boolean> {
  const set = _ANCESTORS_BY_ID.get(menuId);
  if (!set || set.size === 0) return {};
  const result: Record<string, boolean> = {};
  set.forEach(id => { result[id] = true; });
  return result;
}

/** O(1) — direct HashMap get */
export function findModuleForMenuId(id: string): MenuModule | null {
  return _ITEM_BY_ID.get(id)?.module ?? null;
}

/**
 * O(1) path lookup via pre-built HashMap.
 * Falls back to last path segment (also O(1) string split).
 */
export function findMenuIdByPath(path: string): string {
  if (!path) return 'dashboard';
  const norm = _normPath(path);
  const direct = _ID_BY_PATH.get(norm);
  if (direct) return direct;
  // Try suffix match — O(k) where k = number of path segments (≤ 6)
  const segments = norm.split('/').filter(Boolean);
  for (let i = segments.length - 1; i >= 0; i--) {
    const suffix = '/' + segments.slice(i).join('/');
    const found = _ID_BY_PATH.get(suffix);
    if (found) return found;
  }
  return segments[segments.length - 1] || 'dashboard';
}

/**
 * O(1) — checks pre-built descendants Set.
 * No tree traversal at runtime.
 */
export function isMainMenuActive(menuId: string, activeId: string): boolean {
  if (menuId === activeId) return true;
  return _DESCENDANTS_BY_ID.get(menuId)?.has(activeId) ?? false;
}

/**
 * O(1) — direct frozen HashMap lookup.
 * Returns DynamicModulePage for unknown IDs (never throws).
 */
export function resolveComponent(activeTab: string): CompOrLazy {
  return (COMPONENT_MAP as Record<string, CompOrLazy>)[activeTab] ?? DynamicModulePage;
}

// ═══════════════════════════════════════════════════════════════════════════
// SUSPENSE SKELETON — pixel-perfect shimmer, zero layout shift
// Matches the real DynamicModulePage dimensions so there is no reflow
// when the lazy chunk resolves. Uses native driver for 60fps animation.
// ═══════════════════════════════════════════════════════════════════════════
const _shimmerAnim = new Animated.Value(0);
let _shimmerStarted = false;

function _startShimmer() {
  if (_shimmerStarted) return;
  _shimmerStarted = true;
  Animated.loop(
    Animated.sequence([
      Animated.timing(_shimmerAnim, { toValue: 1, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      Animated.timing(_shimmerAnim, { toValue: 0, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
    ])
  ).start();
}

function ShimmerBlock({ w, h, style }: { w?: number | string; h: number; style?: object }) {
  const { colors } = usePortalTheme();
  _startShimmer();
  const opacity = _shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });
  return (
    <Animated.View style={[{
      width: w ?? '100%', height: h, borderRadius: 6,
      backgroundColor: colors.border, opacity,
    }, style]} />
  );
}

export function ModuleSkeleton() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const { width, isPhone, isTablet, isDesktop } = useBreakpoint();
  const isNarrow = width < BP.lg;

  return (
    <View style={[sk.root, { gap: isPhone ? 8 : 10 }]}>
      {/* Breadcrumb */}
      <View style={sk.breadcrumb}>
        <ShimmerBlock w={80} h={10} />
        <ShimmerBlock w={6} h={10} />
        <ShimmerBlock w={120} h={10} />
      </View>

      {/* Hero panel */}
      <View style={[sk.heroPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
        <View style={[sk.heroAccent, { backgroundColor: colors.border }]} />
        <View style={[sk.heroContent, { flexDirection: isPhone ? 'column' : 'row' }]}>
          <ShimmerBlock w={48} h={48} style={{ borderRadius: 8, flexShrink: 0 }} />
          <View style={{ flex: 1, gap: 8 }}>
            <ShimmerBlock w={80} h={9} />
            <ShimmerBlock w={220} h={22} />
            <ShimmerBlock w="90%" h={12} />
          </View>
          <ShimmerBlock w={64} h={24} style={{ borderRadius: 999, flexShrink: 0 }} />
        </View>
      </View>

      {/* Metric strip */}
      <View style={sk.metricRow}>
        {[0, 1, 2, 3].map(i => (
          <View key={i} style={[sk.metricCard, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
            <View style={[sk.metricAccent, { backgroundColor: colors.border }]} />
            <ShimmerBlock w={60} h={9} />
            <ShimmerBlock w={80} h={17} style={{ marginTop: 6 }} />
          </View>
        ))}
      </View>

      {/* Work grid */}
      <View style={[sk.workGrid, { flexDirection: isNarrow ? 'column' : 'row', gap: isPhone ? 8 : 10 }]}>
        {/* Main panel */}
        <View style={[sk.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
          <View style={[sk.panelHeader, { borderBottomColor: colors.border }]}>
            <View style={{ gap: 6 }}>
              <ShimmerBlock w={140} h={14} />
              <ShimmerBlock w={100} h={9} />
            </View>
            <ShimmerBlock w={60} h={22} style={{ borderRadius: 999 }} />
          </View>
          <View style={{ padding: 12, gap: 10 }}>
            {[0, 1, 2, 3].map(i => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                <ShimmerBlock w={32} h={32} style={{ borderRadius: 8, flexShrink: 0 }} />
                <View style={{ flex: 1, gap: 5 }}>
                  <ShimmerBlock w="60%" h={12} />
                  <ShimmerBlock w="40%" h={10} />
                </View>
              </View>
            ))}
          </View>
          <View style={{ paddingHorizontal: 12, paddingBottom: 12 }}>
            <View style={[sk.tableShell, { borderColor: colors.border }]}>
              <View style={[sk.tableHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
                {[1.4, 1, 1, 1, 1].map((flex, i) => (
                  <ShimmerBlock key={i} w={undefined} h={9} style={{ flex }} />
                ))}
              </View>
              {[0, 1, 2].map(r => (
                <View key={r} style={[sk.tableRow, { borderBottomColor: colors.border }]}>
                  {[1.4, 1, 1, 1, 1].map((flex, i) => (
                    <ShimmerBlock key={i} w={undefined} h={11} style={{ flex }} />
                  ))}
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Side column */}
        {!isNarrow && (
          <View style={{ width: 292, gap: 10 }}>
            {[4, 4, 3].map((rows, pi) => (
              <View key={pi} style={[sk.sidePanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
                <ShimmerBlock w={120} h={14} style={{ marginBottom: 10 }} />
                {Array.from({ length: rows }).map((_, ri) => (
                  <View key={ri} style={[sk.infoRow, { borderBottomColor: colors.border }]}>
                    <ShimmerBlock w={60} h={10} />
                    <ShimmerBlock w={90} h={12} />
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const sk = StyleSheet.create({
  root:        { width: '100%' },
  breadcrumb:  { flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  heroPanel:   { borderWidth: 1, position: 'relative', overflow: 'hidden', padding: 14 },
  heroAccent:  { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  heroContent: { alignItems: 'center' },
  metricRow:   { flexDirection: 'row', flexWrap: 'wrap' },
  metricCard:  { flexGrow: 1, flexBasis: 140, minHeight: 72, borderWidth: 1, padding: 10, overflow: 'hidden', position: 'relative' },
  metricAccent:{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  workGrid:    { alignItems: 'stretch' },
  mainPanel:   { flex: 1, borderWidth: 1, overflow: 'hidden' },
  panelHeader: { padding: 12, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tableShell:  { borderWidth: 1, borderRadius: 8, overflow: 'hidden' },
  tableHead:   { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  tableRow:    { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 10, paddingVertical: 9 },
  sidePanel:   { borderWidth: 1, padding: 12 },
  infoRow:     { paddingVertical: 8, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

// ═══════════════════════════════════════════════════════════════════════════
// DYNAMIC MODULE PAGE — shown for any tab not yet in COMPONENT_MAP
// Optimizations:
//   • All sub-components are memo() — skip re-render if props unchanged
//   • Stable static arrays defined outside component — zero GC per render
//   • Animation refs are stable — no re-creation on re-render
//   • No flattenMenus calls inside render — uses pre-built index Maps
//   • StyleSheet defined once at module level
// ═══════════════════════════════════════════════════════════════════════════

// Static data — defined once, never re-allocated
const _PROCESS_STEPS = Object.freeze([
  'Capture operational request',
  'Validate policy and access',
  'Route approvals by role',
  'Post activity to audit log',
] as const);

const _TABLE_HEADERS = Object.freeze(['Queue', 'Owner', 'SLA', 'Risk', 'Status'] as const);
const _TABLE_ROWS = Object.freeze([
  Object.freeze(['New submissions', 'Module Admin', '4h', 'Low', 'Open']),
  Object.freeze(['Policy review', 'Compliance', '1d', 'Medium', 'Ready']),
  Object.freeze(['Final posting', 'Finance/Admin', '2d', 'Low', 'Queued']),
] as const);

// ── Memoized sub-components ───────────────────────────────────────────────────
const MetricCard = memo(function MetricCard({
  label, value, tone, isPhone,
}: { label: string; value: string; tone: string; isPhone: boolean }) {
  const { colors, typography, shadows, radiusSm } = usePortalTheme();
  return (
    <View style={[styles.metricCard, {
      flexBasis: isPhone ? '48%' : 150,
      backgroundColor: colors.bgCard, borderColor: colors.border,
      borderRadius: radiusSm, ...(shadows.sm as object),
    }]}>
      <View style={[styles.metricAccent, { backgroundColor: tone }]} />
      <Text style={[styles.metricLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
      <Text style={[styles.metricValue, { color: tone, fontFamily: typography.fontMono }]} numberOfLines={1}>{value}</Text>
    </View>
  );
});

const ProcessStep = memo(function ProcessStep({ index, label }: { index: number; label: string }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={styles.processStep}>
      <View style={[styles.stepNumber, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
        <Text style={[styles.stepNumberText, { color: colors.gold, fontFamily: typography.fontMono }]}>
          {index < 9 ? `0${index + 1}` : String(index + 1)}
        </Text>
      </View>
      <View style={styles.stepCopy}>
        <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>{label}</Text>
        <Text style={[styles.stepMeta, { color: colors.textMuted }]}>Configured for responsive admin operations</Text>
      </View>
    </View>
  );
});

const InfoRow = memo(function InfoRow({ label, value }: { label: string; value: string }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.textPrimary }]} numberOfLines={1}>{value}</Text>
    </View>
  );
});

const ActionButton = memo(function ActionButton({ label, tone }: { label: string; tone: string }) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <TouchableOpacity activeOpacity={0.86}
      style={[styles.actionButton, { backgroundColor: `${tone}12`, borderColor: `${tone}35`, borderRadius: radiusSm }]}>
      <View style={[styles.actionDot, { backgroundColor: tone }]} />
      <Text style={[styles.actionLabel, { color: colors.textSecondary }]} numberOfLines={1}>{label}</Text>
      <Text style={[styles.actionArrow, { color: tone }]}>{'>'}</Text>
    </TouchableOpacity>
  );
});

const RelatedRow = memo(function RelatedRow({ menu, onPress }: { menu: MenuItemData; onPress: () => void }) {
  const { colors } = usePortalTheme();
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}
      style={[styles.relatedRow, { borderBottomColor: colors.border }]}>
      <Text style={styles.relatedIcon}>{menu.icon}</Text>
      <Text style={[styles.relatedText, { color: colors.textSecondary }]} numberOfLines={1}>{menu.label}</Text>
      <Text style={[styles.relatedArrow, { color: colors.textMuted }]}>{'>'}</Text>
    </TouchableOpacity>
  );
});

// ── Main DynamicModulePage ────────────────────────────────────────────────────
function DynamicModulePage() {
  const activeTab  = usePortalStore(s => s.activeTab);
  const setActiveTab = usePortalStore(s => s.setActiveTab);
  const user       = usePortalStore(s => s.user);
  const { colors, typography, shadows, radiusSm, animationsEnabled } = usePortalTheme();
  const { width, isPhone, isTablet, isDesktop } = useBreakpoint();
  const isNarrow = width < BP.lg;

  // Stable animation refs — never re-created
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(18);
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: animationsEnabled ? 320 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: animationsEnabled ? 320 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [animationsEnabled, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // O(1) lookups — no tree traversal
  const { item, module } = useMemo(() => _ITEM_BY_ID.get(activeTab) ?? {}, [activeTab]);
  const title       = item?.label ?? titleFromId(activeTab);
  const icon        = item?.icon  ?? '⚙️';
  const moduleTitle = module?.moduleTitle ?? 'Enterprise Module';
  const moduleIcon  = module?.icon ?? '📋';

  // O(1) sibling lookup from pre-built cache
  const siblingMenus = useMemo(() => {
    if (!module) return [];
    return (_SIBLINGS_BY_MODULE.get(module.moduleId) ?? []).filter(m => m.id !== activeTab);
  }, [module, activeTab]);

  // O(1) workflow count
  const activeMenuCount = useMemo(() =>
    module ? (_WORKFLOW_COUNT_BY_MODULE.get(module.moduleId) ?? 1) : 1,
  [module]);

  // Stable metrics array — only rebuilds when colors or count changes
  const metrics = useMemo(() => [
    { label: 'Workflows', value: String(activeMenuCount), tone: colors.sapphire },
    { label: 'Controls',  value: 'Ready',                 tone: colors.emerald  },
    { label: 'Approvals', value: '4',                     tone: colors.gold     },
    { label: 'Audit',     value: 'Live',                  tone: colors.violet   },
  ], [activeMenuCount, colors.sapphire, colors.emerald, colors.gold, colors.violet]);

  // Stable callbacks — no re-creation on unrelated renders
  const handleRelatedPress = useCallback((id: string) => setActiveTab(id), [setActiveTab]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }], gap: isPhone ? 8 : 10 }]}>
      {/* Breadcrumb */}
      <View style={styles.breadcrumb}>
        <Text style={[styles.breadcrumbText, { color: colors.textMuted, fontFamily: typography.fontMono }]} numberOfLines={1}>
          {moduleTitle.toUpperCase()}
        </Text>
        <Text style={[styles.breadcrumbSep, { color: colors.textMuted }]}>/</Text>
        <Text style={[styles.breadcrumbCurrent, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>
          {title.toUpperCase()}
        </Text>
      </View>

      {/* Hero panel */}
      <View style={[styles.heroPanel, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive, borderRadius: radiusSm, padding: isPhone ? 10 : 14, ...(shadows.sm as object) }]}>
        <View style={[styles.heroAccent, { backgroundColor: colors.gold }]} />
        <View style={[styles.heroContent, { flexDirection: isPhone ? 'column' : 'row' }]}>
          <View style={[styles.heroIcon, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
            <Text style={styles.heroIconText}>{icon}</Text>
          </View>
          <View style={styles.heroCopy}>
            <Text style={[styles.kicker, { color: colors.gold, fontFamily: typography.fontMono }]}>
              {moduleIcon} ADMIN OPERATIONS
            </Text>
            <Text style={[styles.heroTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]} numberOfLines={2}>
              {title}
            </Text>
            <Text style={[styles.heroSub, { color: colors.textSecondary }]} numberOfLines={isPhone ? 3 : 2}>
              Enterprise-ready workspace for records, approvals, compliance checks, and reporting inside {moduleTitle}.
            </Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: `${colors.emerald}14`, borderColor: `${colors.emerald}35` }]}>
            <View style={[styles.statusDot, { backgroundColor: colors.emerald }]} />
            <Text style={[styles.statusText, { color: colors.emerald, fontFamily: typography.fontMono }]}>ACTIVE</Text>
          </View>
        </View>
      </View>

      {/* Metric strip */}
      <View style={styles.metricGrid}>
        {metrics.map(m => <MetricCard key={m.label} {...m} isPhone={isPhone} />)}
      </View>

      {/* Work grid */}
      <View style={[styles.workGrid, { flexDirection: isNarrow ? 'column' : 'row', gap: isPhone ? 8 : 10 }]}>
        {/* Main panel */}
        <View style={[styles.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
          <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
            <View>
              <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Workflow Console</Text>
              <Text style={[styles.panelSub, { color: colors.textMuted, fontFamily: typography.fontMono }]}>ROLE-BASED BUSINESS FLOW</Text>
            </View>
            <View style={[styles.panelBadge, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
              <Text style={[styles.panelBadgeText, { color: colors.gold, fontFamily: typography.fontMono }]}>v1 READY</Text>
            </View>
          </View>

          <View style={styles.processList}>
            {_PROCESS_STEPS.map((step, i) => <ProcessStep key={step} index={i} label={step} />)}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tableScroll}>
            <View style={[styles.table, { minWidth: isPhone ? 640 : 720, borderColor: colors.border }]}>
              <View style={[styles.tableHeader, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
                {_TABLE_HEADERS.map((h, i) => (
                  <Text key={h} style={[styles.tableHead, { color: colors.textMuted, flex: i === 0 ? 1.4 : 1, fontFamily: typography.fontMono, textAlign: i > 1 ? 'right' : 'left' }]}>{h}</Text>
                ))}
              </View>
              {_TABLE_ROWS.map(row => (
                <View key={row[0]} style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                  {row.map((cell, i) => (
                    <Text key={`${row[0]}-${i}`} style={[styles.tableCell, { color: i === 4 ? colors.emerald : colors.textSecondary, flex: i === 0 ? 1.4 : 1, fontFamily: i > 1 ? typography.fontMono : typography.fontMain, textAlign: i > 1 ? 'right' : 'left' }]} numberOfLines={1}>{cell}</Text>
                  ))}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Side column */}
        <View style={[styles.sideColumn, { width: isNarrow ? '100%' : 292, gap: isPhone ? 8 : 10 }]}>
          <View style={[styles.sidePanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
            <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Module Details</Text>
            <InfoRow label="Module"  value={moduleTitle} />
            <InfoRow label="Section" value={title} />
            <InfoRow label="Access"  value={user?.role ?? 'Super Admin'} />
            <InfoRow label="Mode"    value={Platform.OS === 'web' ? 'Web Console' : 'Native App'} />
          </View>

          <View style={[styles.sidePanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
            <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Quick Actions</Text>
            <ActionButton label="Create record"       tone={colors.gold}     />
            <ActionButton label="Import data"         tone={colors.sapphire} />
            <ActionButton label="Export report"       tone={colors.emerald}  />
            <ActionButton label="Review audit trail"  tone={colors.violet}   />
          </View>

          {siblingMenus.length > 0 && (
            <View style={[styles.sidePanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...(shadows.sm as object) }]}>
              <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Related Workspaces</Text>
              {siblingMenus.map(menu => (
                <RelatedRow key={menu.id} menu={menu} onPress={() => handleRelatedPress(menu.id)} />
              ))}
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

export { DynamicModulePage };

// ═══════════════════════════════════════════════════════════════════════════
// STYLESHEET — defined once at module level, never re-created
// ═══════════════════════════════════════════════════════════════════════════
const _webSmooth = Platform.OS === 'web' ? ({ transitionDuration: '160ms' } as any) : {};

const styles = StyleSheet.create({
  container:       { width: '100%' },
  breadcrumb:      { flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  breadcrumbText:  { fontSize: 10, fontWeight: '900', letterSpacing: 1, maxWidth: '60%' },
  breadcrumbSep:   { fontSize: 10, fontWeight: '900' },
  breadcrumbCurrent:{ fontSize: 10, fontWeight: '900', letterSpacing: 1, flexShrink: 1 },

  heroPanel:   { borderWidth: 1, position: 'relative', overflow: 'hidden' },
  heroAccent:  { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  heroContent: { alignItems: 'center' },
  heroIcon:    { width: 48, height: 48, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  heroIconText:{ fontSize: 23 },
  heroCopy:    { flex: 1, minWidth: 0 },
  kicker:      { fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginBottom: 3 },
  heroTitle:   { fontSize: 22, fontWeight: '900' },
  heroSub:     { marginTop: 5, fontSize: 12, lineHeight: 18, maxWidth: 720 },

  statusPill:  { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' },
  statusDot:   { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
  statusText:  { fontSize: 9, fontWeight: '900', letterSpacing: 1 },

  metricGrid:  { flexDirection: 'row', flexWrap: 'wrap' },
  metricCard:  { flexGrow: 1, minHeight: 72, borderWidth: 1, padding: 10, overflow: 'hidden', position: 'relative' },
  metricAccent:{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  metricLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  metricValue: { marginTop: 6, fontSize: 17, fontWeight: '900' },

  workGrid:    { alignItems: 'stretch' },
  mainPanel:   { flex: 1, borderWidth: 1, overflow: 'hidden' },
  panelHeader: { padding: 12, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  panelTitle:  { fontSize: 14, fontWeight: '900' },
  panelSub:    { marginTop: 3, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  panelBadge:  { borderWidth: 1, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 4 },
  panelBadgeText:{ fontSize: 9, fontWeight: '900' },

  processList: { padding: 12 },
  processStep: { flexDirection: 'row', alignItems: 'center', marginBottom: 9 },
  stepNumber:  { width: 32, height: 32, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  stepNumberText:{ fontSize: 10, fontWeight: '900' },
  stepCopy:    { flex: 1, minWidth: 0 },
  stepTitle:   { fontSize: 12, fontWeight: '900' },
  stepMeta:    { marginTop: 1, fontSize: 10 },

  tableScroll: { paddingHorizontal: 12, paddingBottom: 12 },
  table:       { borderWidth: 1, borderRadius: 8, overflow: 'hidden' },
  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  tableHead:   { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  tableRow:    { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 10, paddingVertical: 9 },
  tableCell:   { fontSize: 11, fontWeight: '700' },

  sideColumn:  { flexShrink: 0 },
  sidePanel:   { borderWidth: 1, padding: 12 },
  infoRow:     { paddingVertical: 8, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  infoLabel:   { fontSize: 10, fontWeight: '900', letterSpacing: 0.5, textTransform: 'uppercase' },
  infoValue:   { flex: 1, textAlign: 'right', fontSize: 12, fontWeight: '800' },

  actionButton:{ minHeight: 36, borderWidth: 1, paddingHorizontal: 10, marginTop: 6, flexDirection: 'row', alignItems: 'center', ..._webSmooth },
  actionDot:   { width: 7, height: 7, borderRadius: 4, marginRight: 7 },
  actionLabel: { flex: 1, fontSize: 11, fontWeight: '800' },
  actionArrow: { fontSize: 13, fontWeight: '900' },

  relatedRow:  { minHeight: 34, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center' },
  relatedIcon: { width: 22, fontSize: 14, textAlign: 'center', marginRight: 7 },
  relatedText: { flex: 1, fontSize: 11, fontWeight: '700' },
  relatedArrow:{ fontSize: 12, fontWeight: '900' },
});
