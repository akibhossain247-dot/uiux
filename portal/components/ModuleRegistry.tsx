import React from 'react';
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
import type { MenuItemData, MenuModule } from '@/shared/api/menuApi';
import { MENU_SEED_DATA } from '@/shared/api/menuApi';

import Dashboard from './dashboard/Dashboard';
import Projects from './projects/Projects';
import Finance from './finance/Finance';
import Staff from './hr/Staff';
import StaffEntry from './hr/StaffEntry';
import LeaveTime from './leave/LeaveTime';
import ArrearRollover from './Arrear/ArrearRollover';
import LoanAdvance from './loanadvance/LoanAdvance';
import TaxCPF from './Tax/TaxCPF';
import Recruitment from './Recruitment/Recruitment';
import Training from './Training/Training';
import Attendance from './Attendance/Attendance';
import AttendanceDashboard from './Attendance/AttendanceDashboard';
import AttendanceLive from './Attendance/AttendanceLive';
import AttendanceLog from './Attendance/AttendanceLog';
import AttendanceTimesheet from './Attendance/AttendanceTimesheet';
import Leave from './leave/Leave';
import PayrollDashboard from './payroll/PayrollDashboard';
import Payroll from './payroll/Payroll';
import PayrollPremium from './payroll/PayrollPremium';

import Procurement from './procurement/Procurement';
import Warehouse from './warehouse/Warehouse';
import Inventory from './warehouse/Inventory';
import Reports from './reports/Reports';
import Users from './users/Users';
import Performance from './StaffPerformance/Performance';
import Assets from './finance/Assets';
import ThemeConfig from './theme/ThemeConfig';
import AccessControl from './settings/AccessControl';
import CoreSetup from './settings/CoreSetup';

const COMPONENT_MAP: Record<string, React.ComponentType<any>> = {
  dashboard: Dashboard,
  system_dashboard: Dashboard,
  admin_dashboard: Dashboard,
  account_dashboard: Dashboard,
  hr_dashboard: Dashboard,
  asset_dashboard: Dashboard,
  project_dashboard: Dashboard,

  finance: Finance,
  accounts_forms: Finance,
  ledger_entry: Finance,
  vouchers: Finance,
  trial_balance: Finance,
  profit_loss: Finance,
  balance_sheet: Finance,

  staff: Staff,
  staff_entry: StaffEntry,
  staff_list: Staff,
  shift_roster: Staff,
  loan_advance: LoanAdvance,
  allowance_deduction: ArrearRollover,
  tax_mgmt: TaxCPF,

  attendance_main: Attendance,
  attendance_dashboard: () => <Attendance forcedTab="dashboard" />,
  attendance_live: () => <Attendance forcedTab="live" />,
  attendance_log: () => <Attendance forcedTab="log" />,
  attendance_timesheet: () => <Attendance forcedTab="timesheet" />,

  leave_main: Leave,
  leave_dashboard: Leave,
  leave_my_leave: Leave,
  leave_approvals: Leave,
  leave_requests: Leave,
  leave_balances: Leave,
  leave_admin: Leave,
  leave_policy: Leave,
  leave_time: LeaveTime,

  staff_performance_main: Performance,
  performance_review: Performance,
  target_achievement: Performance,
  kpi_settings: Performance,

  recruitment: Recruitment,
  job_post: Recruitment,
  applicants: Recruitment,
  interview_flow: Recruitment,
  onboarding: Recruitment,

  training: Training,
  training_flow: () => <Training forcedTab="training_flow" />,
  course_mgmt: () => <Training forcedTab="course_mgmt" />,
  training_calendar: () => <Training forcedTab="training_calendar" />,
  skill_matrix: () => <Training forcedTab="skill_matrix" />,

  payroll: Payroll,
  payroll_premium: Payroll,
  payroll_run: Payroll,
  salary_slips: Payroll,
  payroll_bank_export: Payroll,
  bank_export: Payroll,
  payroll_reports: Payroll,
  payroll_arrears: Payroll,
  payroll_loans: Payroll,
  payroll_dashboard: Payroll,

  assets: Assets,
  asset_register: Assets,
  asset_allocation: Assets,
  asset_maintenance: Assets,
  asset_depreciation: Assets,
  asset_tracking: Assets,

  procurement: Procurement,
  purchase_req: Procurement,
  rfq_mgmt: Procurement,
  purchase_order: Procurement,
  vendor_mgmt: Procurement,
  vendor_rating: Procurement,

  inventory: Inventory,
  stock_tracking: Inventory,
  item_master: Inventory,
  stock_adjustment: Inventory,
  inventory_valuation: Inventory,
  warehouse: Warehouse,
  warehouse_ops: Warehouse,
  bin_mgmt: Warehouse,
  goods_in_out: Warehouse,
  shipment_mgmt: Warehouse,

  projects: Projects,
  project_setup: Projects,
  task_mgmt: Projects,
  milestone_tracking: Projects,
  resource_allocation: Projects,
  project_timeline: Projects,
  project_budget: Projects,

  reports: Reports,
  daily_reports: Reports,
  monthly_reports: Reports,
  custom_reports: Reports,
  audit_logs: Reports,
  analytics_main: Reports,
  business_intel: Reports,
  performance_metrics: Reports,
  forecasting: Reports,

  users: Users,
  user_list: Users,
  user_roles: AccessControl,
  access_control: AccessControl,
  access_logs: Users,
  system_config: CoreSetup,

  theme_settings: ThemeConfig,
  color_scheme: ThemeConfig,
  typography_config: ThemeConfig,
  layout_config: ThemeConfig,
  branding_setup: ThemeConfig,
};

function titleFromId(id: string) {
  return id
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, char => char.toUpperCase());
}

// Pre-flatten the menu structure for efficient lookup
const FLAT_MENU_ITEMS: { item: MenuItemData; module: MenuModule }[] = MENU_SEED_DATA.flatMap(module => 
  flattenMenus(module.menus).map(item => ({ item, module }))
);

function flattenMenus(menus: MenuItemData[]): MenuItemData[] {
  const result: MenuItemData[] = [];
  menus.forEach(menu => {
    result.push(menu);
    if (menu.children && menu.children.length > 0) {
      result.push(...flattenMenus(menu.children));
    }
  });
  return result;
}

export function findMenuItemById(id: string): { item?: MenuItemData; module?: MenuModule } {
  const found = FLAT_MENU_ITEMS.find(entry => entry.item.id === id);
  return found ? { item: found.item, module: found.module } : {};
}

export function findParentMenuId(id: string): string | null {
  for (const module of MENU_SEED_DATA) {
    for (const menu of module.menus) {
      if (menu.id === id) return menu.id;
      const flatChildren = flattenMenus(menu.children || []);
      if (flatChildren.some(child => child.id === id)) return menu.id;
    }
  }
  return null;
}

export function findModuleForMenuId(id: string): MenuModule | null {
  const found = FLAT_MENU_ITEMS.find(entry => entry.item.id === id);
  return found ? found.module : null;
}

export function isMainMenuActive(menuId: string, activeId: string): boolean {
  const { item } = findMenuItemById(menuId);
  if (!item) return false;
  if (item.id === activeId) return true;
  return flattenMenus(item.children || []).some(child => child.id === activeId);
}

export function resolveComponent(activeTab: string): React.ComponentType<any> {
  return COMPONENT_MAP[activeTab] || DynamicModulePage;
}

function DynamicModulePage() {
  const state = usePortalStore();
  const { colors, typography, shadows, radiusSm, animationsEnabled } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isPhone = width < 560;
  const isNarrow = width < 980;

  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(18)).current;

  React.useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(18);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: animationsEnabled ? 360 : 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: animationsEnabled ? 360 : 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [animationsEnabled, fadeAnim, slideAnim, state.activeTab]);

  const { item, module } = findMenuItemById(state.activeTab);
  const title = item?.label || titleFromId(state.activeTab);
  const icon = item?.icon || '#';
  const moduleTitle = module?.moduleTitle || 'Enterprise Module';
  const moduleIcon = module?.icon || '#';
  const siblingMenus = module ? flattenMenus(module.menus).filter(menu => menu.id !== state.activeTab).slice(0, 6) : [];
  const activeMenuCount = module ? flattenMenus(module.menus).length : 1;

  const metrics = [
    { label: 'Workflows', value: String(activeMenuCount), tone: colors.sapphire },
    { label: 'Controls', value: 'Ready', tone: colors.emerald },
    { label: 'Approvals', value: '4', tone: colors.gold },
    { label: 'Audit', value: 'Live', tone: colors.violet },
  ];

  const process = [
    'Capture operational request',
    'Validate policy and access',
    'Route approvals by role',
    'Post activity to audit log',
  ];

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          gap: isPhone ? 8 : 10,
        },
      ]}
    >
      <View style={styles.breadcrumb}>
        <Text style={[styles.breadcrumbText, { color: colors.textMuted, fontFamily: typography.fontMono }]} numberOfLines={1}>
          {moduleTitle.toUpperCase()}
        </Text>
        <Text style={[styles.breadcrumbSep, { color: colors.textMuted }]}>/</Text>
        <Text style={[styles.breadcrumbCurrent, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>
          {title.toUpperCase()}
        </Text>
      </View>

      <View
        style={[
          styles.heroPanel,
          {
            backgroundColor: colors.bgCard2,
            borderColor: colors.borderActive,
            borderRadius: radiusSm,
            padding: isPhone ? 10 : 14,
            ...shadows.sm,
          },
        ]}
      >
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

      <View style={styles.metricGrid}>
        {metrics.map(metric => (
          <MetricCard key={metric.label} metric={metric} isPhone={isPhone} />
        ))}
      </View>

      <View style={[styles.workGrid, { flexDirection: isNarrow ? 'column' : 'row', gap: isPhone ? 8 : 10 }]}>
        <View style={[styles.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
            <View>
              <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Workflow Console</Text>
              <Text style={[styles.panelSub, { color: colors.textMuted, fontFamily: typography.fontMono }]}>
                ROLE-BASED BUSINESS FLOW
              </Text>
            </View>
            <View style={[styles.panelBadge, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
              <Text style={[styles.panelBadgeText, { color: colors.gold, fontFamily: typography.fontMono }]}>v1 READY</Text>
            </View>
          </View>

          <View style={styles.processList}>
            {process.map((step, index) => (
              <ProcessStep key={step} index={index} label={step} />
            ))}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tableScroll}>
            <View style={[styles.table, { minWidth: isPhone ? 640 : 720, borderColor: colors.border }]}>
              <View style={[styles.tableHeader, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
                {['Queue', 'Owner', 'SLA', 'Risk', 'Status'].map((header, index) => (
                  <Text
                    key={header}
                    style={[
                      styles.tableHead,
                      {
                        color: colors.textMuted,
                        flex: index === 0 ? 1.4 : 1,
                        fontFamily: typography.fontMono,
                        textAlign: index > 1 ? 'right' : 'left',
                      },
                    ]}
                  >
                    {header}
                  </Text>
                ))}
              </View>
              {[
                ['New submissions', 'Module Admin', '4h', 'Low', 'Open'],
                ['Policy review', 'Compliance', '1d', 'Medium', 'Ready'],
                ['Final posting', 'Finance/Admin', '2d', 'Low', 'Queued'],
              ].map(row => (
                <View key={row[0]} style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                  {row.map((cell, index) => (
                    <Text
                      key={cell}
                      style={[
                        styles.tableCell,
                        {
                          color: index === 4 ? colors.emerald : colors.textSecondary,
                          flex: index === 0 ? 1.4 : 1,
                          fontFamily: index > 1 ? typography.fontMono : typography.fontMain,
                          textAlign: index > 1 ? 'right' : 'left',
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {cell}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={[styles.sideColumn, { width: isNarrow ? '100%' : 292, gap: isPhone ? 8 : 10 }]}>
          <View style={[styles.sidePanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
            <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Module Details</Text>
            <InfoRow label="Module" value={moduleTitle} />
            <InfoRow label="Section" value={title} />
            <InfoRow label="Access" value={state.user?.role || 'Super Admin'} />
            <InfoRow label="Mode" value={Platform.OS === 'web' ? 'Web Console' : 'Native App'} />
          </View>

          <View style={[styles.sidePanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
            <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Quick Actions</Text>
            <ActionButton label="Create record" tone={colors.gold} />
            <ActionButton label="Import data" tone={colors.sapphire} />
            <ActionButton label="Export report" tone={colors.emerald} />
            <ActionButton label="Review audit trail" tone={colors.violet} />
          </View>

          {siblingMenus.length > 0 && (
            <View style={[styles.sidePanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
              <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Related Workspaces</Text>
              {siblingMenus.map(menu => (
                <TouchableOpacity
                  key={menu.id}
                  activeOpacity={0.85}
                  onPress={() => state.setActiveTab(menu.id)}
                  style={[styles.relatedRow, { borderBottomColor: colors.border }]}
                >
                  <Text style={styles.relatedIcon}>{menu.icon}</Text>
                  <Text style={[styles.relatedText, { color: colors.textSecondary }]} numberOfLines={1}>
                    {menu.label}
                  </Text>
                  <Text style={[styles.relatedArrow, { color: colors.textMuted }]}>{'>'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

function MetricCard({ metric, isPhone }: { metric: { label: string; value: string; tone: string }; isPhone: boolean }) {
  const { colors, typography, shadows, radiusSm } = usePortalTheme();

  return (
    <View
      style={[
        styles.metricCard,
        {
          flexBasis: isPhone ? '48%' : 150,
          backgroundColor: colors.bgCard,
          borderColor: colors.border,
          borderRadius: radiusSm,
          ...shadows.sm,
        },
      ]}
    >
      <View style={[styles.metricAccent, { backgroundColor: metric.tone }]} />
      <Text style={[styles.metricLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{metric.label}</Text>
      <Text style={[styles.metricValue, { color: metric.tone, fontFamily: typography.fontMono }]} numberOfLines={1}>
        {metric.value}
      </Text>
    </View>
  );
}

function ProcessStep({ index, label }: { index: number; label: string }) {
  const { colors, typography } = usePortalTheme();

  return (
    <View style={styles.processStep}>
      <View style={[styles.stepNumber, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
        <Text style={[styles.stepNumberText, { color: colors.gold, fontFamily: typography.fontMono }]}>
          {String(index + 1).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.stepCopy}>
        <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>{label}</Text>
        <Text style={[styles.stepMeta, { color: colors.textMuted }]}>Configured for responsive admin operations</Text>
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { colors, typography } = usePortalTheme();

  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.textPrimary }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function ActionButton({ label, tone }: { label: string; tone: string }) {
  const { colors, radiusSm } = usePortalTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      style={[styles.actionButton, { backgroundColor: `${tone}12`, borderColor: `${tone}35`, borderRadius: radiusSm }]}
    >
      <View style={[styles.actionDot, { backgroundColor: tone }]} />
      <Text style={[styles.actionLabel, { color: colors.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.actionArrow, { color: tone }]}>{'>'}</Text>
    </TouchableOpacity>
  );
}

export { DynamicModulePage };

const webSmooth = Platform.OS === 'web' ? ({ transitionDuration: '160ms' } as any) : {};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minWidth: 0,
  },
  breadcrumbText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    maxWidth: '60%',
  },
  breadcrumbSep: {
    fontSize: 10,
    fontWeight: '900',
  },
  breadcrumbCurrent: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    flexShrink: 1,
  },
  heroPanel: {
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  heroAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  heroContent: {
    alignItems: 'center',
    gap: 10,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIconText: {
    fontSize: 23,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
  },
  heroSub: {
    marginTop: 5,
    fontSize: 12,
    lineHeight: 18,
    maxWidth: 720,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricCard: {
    flexGrow: 1,
    minHeight: 72,
    borderWidth: 1,
    padding: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  metricAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  metricValue: {
    marginTop: 6,
    fontSize: 17,
    fontWeight: '900',
  },
  workGrid: {
    alignItems: 'stretch',
  },
  mainPanel: {
    flex: 1,
    borderWidth: 1,
    overflow: 'hidden',
  },
  panelHeader: {
    padding: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  panelTitle: {
    fontSize: 14,
    fontWeight: '900',
  },
  panelSub: {
    marginTop: 3,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  panelBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  panelBadgeText: {
    fontSize: 9,
    fontWeight: '900',
  },
  processList: {
    padding: 12,
    gap: 9,
  },
  processStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 10,
    fontWeight: '900',
  },
  stepCopy: {
    flex: 1,
    minWidth: 0,
  },
  stepTitle: {
    fontSize: 12,
    fontWeight: '900',
  },
  stepMeta: {
    marginTop: 1,
    fontSize: 10,
  },
  tableScroll: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tableHead: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  tableCell: {
    fontSize: 11,
    fontWeight: '700',
  },
  sideColumn: {
    flexShrink: 0,
  },
  sidePanel: {
    borderWidth: 1,
    padding: 12,
  },
  infoRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  infoValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '800',
  },
  actionButton: {
    minHeight: 36,
    borderWidth: 1,
    paddingHorizontal: 10,
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    ...webSmooth,
  },
  actionDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  actionLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '800',
  },
  actionArrow: {
    fontSize: 13,
    fontWeight: '900',
  },
  relatedRow: {
    minHeight: 34,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  relatedIcon: {
    width: 22,
    fontSize: 14,
    textAlign: 'center',
  },
  relatedText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
  },
  relatedArrow: {
    fontSize: 12,
    fontWeight: '900',
  },
});
