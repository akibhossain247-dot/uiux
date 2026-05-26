import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';
import type { MenuItemData, MenuModule } from '@/shared/api/menuApi';
import { findModuleForMenuId, findParentMenuId, findMenuAncestors } from '@portal/components/ModuleRegistry';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';

interface DynamicSidebarProps {
  modules: MenuModule[];
  activeMenuId?: string;
  collapsed?: boolean;
  onMenuSelect?: (menuId: string, path?: string) => void;
  onModuleSelect?: (moduleId: string) => void;
}

type ExpandedMenus = Record<string, boolean>;

function hasActiveMenu(menu: MenuItemData, activeMenuId?: string): boolean {
  if (!activeMenuId) return false;
  if (menu.id === activeMenuId) return true;
  return (menu.children || []).some(child => hasActiveMenu(child, activeMenuId));
}

function filterMenus(menus: MenuItemData[], query: string): MenuItemData[] {
  if (!query) return menus;
  const normalized = query.trim().toLowerCase();

  return menus
    .map(menu => {
      const childMatches = filterMenus(menu.children || [], normalized);
      const selfMatches = menu.label.toLowerCase().includes(normalized) || menu.id.toLowerCase().includes(normalized);

      if (selfMatches) return menu;
      if (childMatches.length > 0) return { ...menu, children: childMatches };
      return null;
    })
    .filter(Boolean) as MenuItemData[];
}

function getModuleAccent(module: MenuModule, colors: ReturnType<typeof usePortalTheme>['colors']) {
  const palette = [
    colors.gold,
    colors.emerald,
    colors.sapphire,
    colors.violet,
    colors.teal,
    colors.amber,
    colors.ruby,
  ];
  const source = `${module.moduleId}${module.moduleTitle}`;
  const hash = source.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

const MODULE_ICON_MAP: Record<string, string> = {
  dashboard_module: 'view-dashboard-outline',
  finance_module: 'cash-multiple',
  hr_staff_module: 'account-group-outline',
  hr_payroll_module: 'credit-card-outline',
  assets_module: 'office-building-outline',
  procurement_module: 'cart-outline',
  inventory_module: 'warehouse',
  projects_module: 'clipboard-text-outline',
  reports_module: 'chart-box-outline',
  users_module: 'account-cog-outline',
  theme_module: 'palette-outline',
};

const MENU_ICON_MAP: Record<string, string> = {
  dashboard: 'view-dashboard-outline',
  finance: 'cash-register',
  accounts_forms: 'file-document-edit-outline',
  ledger_entry: 'book-open-page-variant-outline',
  vouchers: 'receipt-text-outline',
  trial_balance: 'scale-balance',
  profit_loss: 'chart-line',
  balance_sheet: 'bank-outline',
  attendance_main: 'clock-check-outline',
  attendance_dashboard: 'monitor-dashboard',
  attendance_live: 'access-point',
  attendance_log: 'calendar-text-outline',
  attendance_timesheet: 'table-clock',
  leave_main: 'calendar-account-outline',
  leave_dashboard: 'view-dashboard-outline',
  leave_my_leave: 'calendar-edit',
  leave_approvals: 'account-check-outline',
  leave_balances: 'scale-balance',
  leave_admin: 'shield-crown-outline',
  staff: 'account-switch-outline',
  staff_entry: 'account-plus-outline',
  shift_roster: 'calendar-clock',
  loan_advance: 'cash-fast',
  allowance_deduction: 'scale-balance',
  tax_mgmt: 'bank-check',
  staff_performance_main: 'star-circle-outline',
  recruitment: 'account-search-outline',
  training: 'school-outline',
  payroll: 'credit-card-check-outline',
  assets: 'office-building-marker-outline',
  procurement: 'cart-check',
  inventory: 'package-variant-closed',
  warehouse: 'warehouse',
  projects: 'clipboard-text-clock-outline',
  reports: 'chart-box-outline',
  analytics_main: 'chart-timeline-variant',
  users: 'account-group-outline',
  access_control: 'shield-key-outline',
  user_roles: 'account-key-outline',
  system_config: 'cog-outline',
  theme_settings: 'palette-outline',
};

function resolveMenuIcon(item: MenuItemData): string {
  if (MENU_ICON_MAP[item.id]) return MENU_ICON_MAP[item.id];
  const source = `${item.id} ${item.label}`.toLowerCase();
  if (source.includes('dashboard')) return 'view-dashboard-outline';
  if (source.includes('report') || source.includes('audit')) return 'file-chart-outline';
  if (source.includes('user') || source.includes('staff') || source.includes('applicant')) return 'account-outline';
  if (source.includes('calendar') || source.includes('leave')) return 'calendar-month-outline';
  if (source.includes('payroll') || source.includes('salary') || source.includes('cash')) return 'cash-multiple';
  if (source.includes('asset')) return 'office-building-outline';
  if (source.includes('project') || source.includes('task')) return 'clipboard-check-outline';
  if (source.includes('setting') || source.includes('config')) return 'cog-outline';
  return 'hexagon-outline';
}

function HealthItem({ label, value, accent }: { label: string; value: string; accent: string }) {
  const { colors, typography } = usePortalTheme();

  return (
    <View style={[styles.healthItem, { backgroundColor: `${accent}10`, borderColor: `${accent}20` }]}>
      <Text style={[styles.healthLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
      <Text style={[styles.healthValue, { color: accent, fontFamily: typography.fontMono }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export default function DynamicSidebar({
  modules,
  activeMenuId,
  collapsed = false,
  onMenuSelect,
  onModuleSelect,
}: DynamicSidebarProps) {
  const {
    colors,
    typography,
    radiusSm,
    isDark,
  } = usePortalTheme();
  const { isPhone, insets } = useBreakpoint();
  const state = usePortalStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<ExpandedMenus>({});

  const sidebarGradient = isDark
    ? (['#080F1D', '#101B2F'] as const)
    : (['#FFFFFF', '#F9F7F2'] as const);

  useEffect(() => {
    if (!activeMenuId) return;
    const ancestors = findMenuAncestors(activeMenuId);
    setExpandedMenus(prev => ({ ...prev, ...ancestors }));
  }, [activeMenuId]);

  const filteredModules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return modules;

    return modules
      .map(module => {
        const moduleMatches =
          module.moduleTitle.toLowerCase().includes(query) || module.moduleId.toLowerCase().includes(query);
        const menus = moduleMatches ? module.menus : filterMenus(module.menus, query);
        return menus.length > 0 ? { ...module, menus } : null;
      })
      .filter(Boolean) as MenuModule[];
  }, [modules, searchQuery]);

  const activeModule = useMemo(() => findModuleForMenuId(activeMenuId || ''), [activeMenuId]);

  const toggleMenu = useCallback((menuId: string) => {
    setExpandedMenus(prev => ({ ...prev, [menuId]: !prev[menuId] }));
  }, []);

  const selectMenuItem = useCallback(
    (menuId: string, path?: string) => {
      state.setActiveTab(menuId);
      onMenuSelect?.(menuId, path);
    },
    [onMenuSelect, state],
  );

  const renderChildMenu = (item: MenuItemData, accent: string, depth = 0) => {
    const isActive = activeMenuId === item.id;
    const hasChildren = (item.children || []).length > 0;
    const isExpanded = Boolean(expandedMenus[item.id]) || searchQuery.length > 0;

    return (
      <View key={item.id}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.childItem,
            {
              paddingLeft: 24 + depth * 10,
              backgroundColor: isActive ? `${accent}10` : 'transparent',
            },
          ]}
          onPress={() => (hasChildren ? toggleMenu(item.id) : selectMenuItem(item.id, item.path))}
        >
          {isActive && <View style={[styles.childActiveIndicator, { backgroundColor: accent }]} />}
          <MaterialCommunityIcons
            name={resolveMenuIcon(item) as any}
            size={14}
            color={isActive ? accent : colors.textSecondary}
            style={styles.childIcon}
          />
          <Text
            style={[
              styles.childLabel,
              {
                color: isActive ? accent : colors.textSecondary,
                fontWeight: isActive ? '700' : '500',
              },
            ]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
          {hasChildren && (
            <MaterialCommunityIcons
              name={isExpanded ? 'chevron-down' : 'chevron-right'}
              size={14}
              color={colors.textMuted}
            />
          )}
        </TouchableOpacity>

        {hasChildren && isExpanded && (
          <View style={styles.childGroup}>
            {item.children!.map(child => renderChildMenu(child, accent, depth + 1))}
          </View>
        )}
      </View>
    );
  };

  const renderMainMenu = (menu: MenuItemData, module: MenuModule, accent: string) => {
    const hasChildren = (menu.children || []).length > 0;
    const isExpanded = Boolean(expandedMenus[menu.id]) || searchQuery.length > 0;
    const isActive = hasActiveMenu(menu, activeMenuId);
    
    return (
      <View key={menu.id} style={styles.menuBlock}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.mainMenuItem,
            {
              backgroundColor: isActive ? `${accent}08` : 'transparent',
              borderColor: isActive ? `${accent}20` : 'transparent',
              justifyContent: collapsed ? 'center' : 'flex-start',
            },
          ]}
          onPress={() => {
            if (hasChildren && !collapsed) {
              toggleMenu(menu.id);
              return;
            }
            selectMenuItem(menu.id, menu.path);
          }}
        >
          <View style={[styles.iconBox, { backgroundColor: isActive ? `${accent}15` : colors.bgHover }]}>
            <MaterialCommunityIcons name={resolveMenuIcon(menu) as any} size={18} color={isActive ? accent : colors.textSecondary} />
          </View>

          {!collapsed && (
            <>
              <View style={styles.menuTextCol}>
                <Text
                  style={[
                    styles.mainMenuLabel,
                    {
                      color: isActive ? colors.textPrimary : colors.textSecondary,
                      fontWeight: isActive ? '700' : '600',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {menu.label}
                </Text>
              </View>

              {hasChildren && (
                <MaterialCommunityIcons
                  name={isExpanded ? 'chevron-down' : 'chevron-right'}
                  size={16}
                  color={colors.textMuted}
                />
              )}
            </>
          )}
          
          {collapsed && isActive && <View style={[styles.collapsedActiveDot, { backgroundColor: accent }]} />}
        </TouchableOpacity>

        {hasChildren && isExpanded && !collapsed && (
          <View style={[styles.childrenWrap, { borderLeftColor: colors.border }]}>
            {menu.children!.map(child => renderChildMenu(child, accent))}
          </View>
        )}
      </View>
    );
  };

  const renderModule = (module: MenuModule) => {
    const accent = getModuleAccent(module, colors);
    const isModuleActive = activeModule?.moduleId === module.moduleId;

    return (
      <View key={module.moduleId} style={[styles.moduleSection, collapsed && { alignItems: 'center' }]}>
        {!collapsed && (
          <View style={styles.moduleHeader}>
            <Text style={[styles.moduleLabel, { color: colors.textMuted }]}>{module.moduleTitle}</Text>
            {isModuleActive && <View style={[styles.moduleActiveDot, { backgroundColor: accent }]} />}
          </View>
        )}
        {module.menus.map(menu => renderMainMenu(menu, module, accent))}
      </View>
    );
  };

  return (
    <LinearGradient
      colors={sidebarGradient}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={[styles.container, { borderRightColor: colors.border }]}
    >
      <View style={[styles.sidebarHeader, { paddingHorizontal: collapsed ? 8 : 16 }]}>
        <LinearGradient
          colors={[colors.gold, adjustColor(colors.gold, -0.2)] as any}
          style={[styles.logoIcon, { borderRadius: radiusSm - 2 }]}
        >
          <Text style={styles.logoText}>S&P</Text>
        </LinearGradient>
        {!collapsed && (
          <View style={styles.logoInfo}>
            <Text style={[styles.logoTitle, { color: colors.textPrimary }]} numberOfLines={1}>S&P Portal</Text>
            <Text style={[styles.logoSubtitle, { color: colors.gold }]}>ENTERPRISE v9.0</Text>
          </View>
        )}
      </View>

      {!collapsed && (
        <View style={styles.searchContainer}>
          <View style={[styles.searchWrapper, { backgroundColor: colors.bgHover, borderRadius: radiusSm - 2 }]}>
            <MaterialCommunityIcons name="magnify" size={16} color={colors.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Search..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      )}

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {filteredModules.map(renderModule)}
        
        {!collapsed && (
          <View style={[styles.footerInfo, { borderTopColor: colors.border }]}>
            <HealthItem label="SYNC" value="Active" accent={colors.emerald} />
            <HealthItem label="LATENCY" value="18ms" accent={colors.gold} />
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { 
        borderTopColor: colors.border, 
        paddingBottom: (Platform.OS !== 'web' ? insets.bottom : 0) + 12 
      }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.userBtn, { backgroundColor: colors.bgHover, borderRadius: radiusSm - 2 }]}
          onPress={() => state.setOverlay('isUserDropOpen', !state.isUserDropOpen)}
        >
          <View style={[styles.avatar, { backgroundColor: colors.gold, borderRadius: radiusSm - 4 }]}>
            <Text style={styles.avatarText}>{(state.user?.name || 'A').charAt(0)}</Text>
          </View>
          {!collapsed && (
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
                {state.user?.name || 'Administrator'}
              </Text>
              <Text style={[styles.userRole, { color: colors.textMuted }]} numberOfLines={1}>
                {state.user?.role || 'Super Admin'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

function adjustColor(hex: string, amount: number) { return hex; }

const styles = StyleSheet.create({
  container: { flex: 1, borderRightWidth: 1 },
  sidebarHeader: { height: 60, flexDirection: 'row', alignItems: 'center' },
  logoIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#07101F', fontSize: 13, fontWeight: '900' },
  logoInfo: { marginLeft: 10, flex: 1 },
  logoTitle: { fontSize: 14, fontWeight: '800' },
  logoSubtitle: { fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  searchContainer: { paddingHorizontal: 12, marginBottom: 10 },
  searchWrapper: { height: 34, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, gap: 8 },
  searchInput: { flex: 1, height: '100%', fontSize: 12, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}) },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 10, paddingBottom: 20 },
  moduleSection: { marginBottom: 15 },
  moduleHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, marginBottom: 6 },
  moduleLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase' },
  moduleActiveDot: { width: 4, height: 4, borderRadius: 2 },
  menuBlock: { marginBottom: 2 },
  mainMenuItem: { height: 38, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, borderRadius: 8, borderWidth: 1 },
  iconBox: { width: 26, height: 26, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  menuTextCol: { flex: 1, marginLeft: 10 },
  mainMenuLabel: { fontSize: 12 },
  collapsedActiveDot: { position: 'absolute', top: 6, right: 6, width: 6, height: 6, borderRadius: 3 },
  childrenWrap: { marginLeft: 21, borderLeftWidth: 1, paddingLeft: 4, marginTop: 2 },
  childItem: { height: 32, flexDirection: 'row', alignItems: 'center', borderRadius: 6, paddingRight: 8 },
  childActiveIndicator: { position: 'absolute', left: -5, width: 2, height: 16, borderRadius: 1 },
  childIcon: { marginRight: 8 },
  childLabel: { flex: 1, fontSize: 11.5 },
  childGroup: { marginTop: 1 },
  footerInfo: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, gap: 6 },
  healthItem: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6, borderWidth: 1 },
  healthLabel: { fontSize: 8, fontWeight: '800' },
  healthValue: { fontSize: 10, fontWeight: '700' },
  footer: { padding: 12, borderTopWidth: 1 },
  userBtn: { height: 42, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  avatar: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#07101F', fontSize: 13, fontWeight: '900' },
  userInfo: { flex: 1, marginLeft: 10 },
  userName: { fontSize: 12, fontWeight: '700' },
  userRole: { fontSize: 9, fontWeight: '600', textTransform: 'uppercase' },
});
