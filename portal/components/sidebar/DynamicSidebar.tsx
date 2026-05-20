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
import { findModuleForMenuId, findParentMenuId } from '@portal/components/ModuleRegistry';

interface DynamicSidebarProps {
  modules: MenuModule[];
  activeMenuId?: string;
  collapsed?: boolean;
  onMenuSelect?: (menuId: string, path?: string) => void;
  onModuleSelect?: (moduleId: string) => void;
}

type ExpandedMenus = Record<string, boolean>;
type IconName = string;

const BREAKPOINTS = {
  phone: 480,
  tablet: 768,
  desktop: 1180,
};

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

const MODULE_ICON_MAP: Record<string, IconName> = {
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

const MENU_ICON_MAP: Record<string, IconName> = {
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

function resolveMenuIcon(item: MenuItemData): IconName {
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
    <View style={[styles.healthItem, { backgroundColor: `${accent}12`, borderColor: `${accent}30` }]}>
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
    shadows,
    sidebarTheme,
    topHeaderTheme,
    layoutDensity,
    isDark,
  } = usePortalTheme();
  const { width } = useWindowDimensions();
  const state = usePortalStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<ExpandedMenus>({});

  const isPhone = width < BREAKPOINTS.phone;
  const isTablet = width >= BREAKPOINTS.phone && width < BREAKPOINTS.tablet;
  const effectiveCollapsed = collapsed;
  const compactDensity = layoutDensity === 'compact' || isPhone;
  const sidebarGradient = isDark
    ? (['#080F1D', '#101B2F', '#080D18'] as const)
    : (['#FFFFFF', '#F8F4EC', '#FFFFFF'] as const);

  useEffect(() => {
    if (!activeMenuId) return;
    const parentId = findParentMenuId(activeMenuId);
    if (parentId) {
      setExpandedMenus(prev => ({ ...prev, [parentId]: true }));
    }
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
          activeOpacity={0.82}
          style={[
            styles.childItem,
            {
              paddingLeft: 25 + depth * 9,
              borderLeftColor: isActive ? accent : colors.border,
              backgroundColor: isActive ? `${accent}12` : 'transparent',
            },
          ]}
          onPress={() => (hasChildren ? toggleMenu(item.id) : selectMenuItem(item.id, item.path))}
        >
          <MaterialCommunityIcons
            name={resolveMenuIcon(item) as any}
            size={15}
            color={isActive ? accent : colors.textMuted}
            style={styles.childIcon}
          />
          <Text
            style={[
              styles.childLabel,
              {
                color: isActive ? accent : colors.textSecondary,
                fontWeight: isActive ? '800' : '600',
              },
            ]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
          {hasChildren && (
            <MaterialCommunityIcons
              name={isExpanded ? 'chevron-down' : 'chevron-right'}
              size={16}
              color={isActive ? accent : colors.textMuted}
              style={styles.chevronIcon}
            />
          )}
          {isActive && <View style={[styles.activeDot, { backgroundColor: accent }]} />}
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
    const childCount = menu.children?.length || 0;
    const itemHeight = compactDensity ? 32 : 35;

    return (
      <View key={menu.id} style={styles.menuBlock}>
        <TouchableOpacity
          activeOpacity={0.86}
          accessibilityRole="button"
          style={[
            styles.mainMenuItem,
            {
              minHeight: itemHeight,
              borderColor: isActive ? `${accent}55` : 'transparent',
              backgroundColor: isActive ? `${accent}12` : 'transparent',
              justifyContent: effectiveCollapsed ? 'center' : 'flex-start',
            },
          ]}
          onPress={() => {
            if (hasChildren && !effectiveCollapsed) {
              toggleMenu(menu.id);
              return;
            }
            selectMenuItem(menu.id, menu.path);
          }}
        >
          {isActive && <View style={[styles.activeBar, { backgroundColor: accent }]} />}
          {isActive && <View style={[styles.activeWash, { backgroundColor: `${accent}10` }]} />}

          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: isActive ? `${accent}18` : colors.bgHover,
                borderColor: isActive ? `${accent}40` : colors.border,
                marginRight: effectiveCollapsed ? 0 : 7,
              },
            ]}
          >
            <MaterialCommunityIcons name={resolveMenuIcon(menu) as any} size={16} color={isActive ? accent : colors.textSecondary} />
          </View>

          {!effectiveCollapsed && (
            <>
              <View style={styles.menuTextCol}>
                <Text
                  style={[
                    styles.mainMenuLabel,
                    {
                      color: isActive ? accent : colors.textPrimary,
                      fontFamily: typography.fontMain,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {menu.label}
                </Text>
                {hasChildren && (
                  <Text style={[styles.menuMeta, { color: colors.textMuted, fontFamily: typography.fontMono }]}>
                    {childCount} workspace{childCount === 1 ? '' : 's'}
                  </Text>
                )}
              </View>

              {menu.badge && (
                <View style={[styles.badge, { backgroundColor: `${accent}14`, borderColor: `${accent}35` }]}>
                  <Text style={[styles.badgeText, { color: accent, fontFamily: typography.fontMono }]}>{menu.badge}</Text>
                </View>
              )}

              {hasChildren && (
                <MaterialCommunityIcons
                  name={isExpanded ? 'chevron-down' : 'chevron-right'}
                  size={16}
                  color={isActive ? accent : colors.textMuted}
                  style={styles.chevronIcon}
                />
              )}
            </>
          )}

          {effectiveCollapsed && isActive && <View style={[styles.collapsedSignal, { backgroundColor: accent }]} />}
        </TouchableOpacity>

        {hasChildren && isExpanded && !effectiveCollapsed && (
          <View style={[styles.childrenWrap, { borderLeftColor: `${accent}22` }]}>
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
      <View
        key={module.moduleId}
        style={[
          styles.moduleSection,
          effectiveCollapsed && styles.collapsedModuleSection,
          isModuleActive && !effectiveCollapsed && { backgroundColor: `${accent}06` },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onModuleSelect?.(module.moduleId)}
          style={[
            styles.moduleTitleRow,
            effectiveCollapsed && styles.collapsedModuleTitle,
            {
              borderColor: isModuleActive ? `${accent}35` : 'transparent',
            },
          ]}
        >
          <View style={[styles.moduleIcon, { backgroundColor: `${accent}16`, borderColor: `${accent}35` }]}>
            <MaterialCommunityIcons
              name={(MODULE_ICON_MAP[module.moduleId] || 'folder-star-outline') as any}
              size={16}
              color={accent}
            />
          </View>

          {!effectiveCollapsed && (
            <>
              <View style={styles.moduleTitleText}>
                <Text
                  style={[
                    styles.moduleLabel,
                    {
                      color: isModuleActive ? accent : colors.textMuted,
                      fontFamily: typography.fontMono,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {module.moduleTitle}
                </Text>
              </View>
              <View style={[styles.modulePulse, { backgroundColor: isModuleActive ? accent : colors.borderBright }]} />
            </>
          )}
        </TouchableOpacity>

        {module.menus.map(menu => renderMainMenu(menu, module, accent))}
      </View>
    );
  };

  return (
    <LinearGradient
      colors={sidebarGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        {
          backgroundColor: topHeaderTheme === 'glass' ? colors.bgGlass : colors.bgCard,
          borderRightColor: sidebarTheme === 'premium' ? colors.borderActive : colors.border,
        },
        sidebarTheme === 'premium' && shadows.md,
      ]}
    >
      <View style={[styles.sidebarHalo, { backgroundColor: colors.goldGlow }]} />
      <View
        style={[
          styles.sidebarHeader,
          {
            borderBottomColor: colors.border,
            paddingHorizontal: effectiveCollapsed ? 6 : 9,
            paddingVertical: compactDensity ? 6 : 7,
          },
        ]}
      >
        <LinearGradient
          colors={[colors.goldLt, colors.gold, colors.goldDk] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.logoIcon, { borderRadius: radiusSm }]}
        >
          <Text style={styles.logoText}>S&P</Text>
        </LinearGradient>

        {!effectiveCollapsed && (
          <View style={styles.logoInfo}>
            <Text style={[styles.logoTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]} numberOfLines={1}>
              S&P Admin
            </Text>
            <View style={styles.statusRow}>
              <View style={[styles.liveDot, { backgroundColor: colors.emerald }]} />
              <Text style={[styles.logoSubtitle, { color: colors.gold, fontFamily: typography.fontMono }]}>
                ENTERPRISE COMMAND
              </Text>
            </View>
          </View>
        )}

        {!effectiveCollapsed && !isPhone && (
          <View style={[styles.headerStatusPill, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
            <Text style={[styles.headerStatusText, { color: colors.gold, fontFamily: typography.fontMono }]}>LIVE</Text>
          </View>
        )}
      </View>

      {!effectiveCollapsed && (
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchInputWrapper,
              {
                backgroundColor: colors.bgHover,
                borderColor: searchQuery ? colors.borderActive : colors.borderBright,
                borderRadius: radiusSm,
              },
            ]}
          >
            <MaterialCommunityIcons name="magnify" size={16} color={colors.gold} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder={isTablet ? 'Search workspace' : 'Search workflow, page, or menu'}
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearch}>
                <MaterialCommunityIcons name="close" size={14} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      <ScrollView
        style={styles.modulesList}
        contentContainerStyle={[
          styles.modulesContent,
          { paddingHorizontal: effectiveCollapsed ? 5 : 7, paddingBottom: effectiveCollapsed ? 7 : 10 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {filteredModules.length > 0 ? (
          filteredModules.map(renderModule)
        ) : (
          <View style={[styles.emptyState, { borderColor: colors.border, backgroundColor: colors.bgHover }]}>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No module found</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>Try another keyword or clear search.</Text>
          </View>
        )}

        {!effectiveCollapsed && (
          <View style={[styles.systemMonitor, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>
              COMMAND HEALTH
            </Text>
            <View style={styles.healthGrid}>
              <HealthItem label="ERP" value="Stable" accent={colors.emerald} />
              <HealthItem label="API" value="24 ms" accent={colors.sapphire} />
              <HealthItem label="SYNC" value="Live" accent={colors.gold} />
            </View>
          </View>
        )}

        {!effectiveCollapsed && (
          <View style={[styles.quickSettings, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>
              INTERFACE
            </Text>
            <TouchableOpacity
              activeOpacity={0.86}
              style={[
                styles.quickButton,
                { backgroundColor: colors.bgHover, borderColor: colors.border, borderRadius: radiusSm },
              ]}
              onPress={() => state.setOverlay('isThemePanelOpen', true)}
            >
              <View style={[styles.quickIcon, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
                <MaterialCommunityIcons name="tune-variant" size={16} color={colors.gold} />
              </View>
              <View style={styles.quickTextCol}>
                <Text style={[styles.quickTitle, { color: colors.textPrimary }]}>Portal Customizer</Text>
                <Text style={[styles.quickSubtitle, { color: colors.textMuted }]}>Theme, density and brand controls</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.sidebarFooter,
          {
            borderTopColor: colors.border,
            paddingHorizontal: effectiveCollapsed ? 6 : 8,
            paddingVertical: compactDensity ? 6 : 7,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.86}
          style={[
            styles.userCard,
            {
              backgroundColor: colors.bgHover,
              borderColor: colors.border,
              borderRadius: radiusSm,
              justifyContent: effectiveCollapsed ? 'center' : 'flex-start',
            },
          ]}
          onPress={() => state.setOverlay('isUserDropOpen', !state.isUserDropOpen)}
        >
          <LinearGradient
            colors={[colors.goldLt, colors.gold, colors.goldDk] as const}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.avatar, { borderRadius: Math.max(8, radiusSm - 2) }]}
          >
            <Text style={styles.avatarText}>{(state.user?.name || 'Administrator').charAt(0).toUpperCase()}</Text>
          </LinearGradient>

          {!effectiveCollapsed && (
            <>
              <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
                  {state.user?.name || 'Administrator'}
                </Text>
                <Text style={[styles.userRole, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>
                  {state.user?.role || 'Super Admin'}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-down" size={16} color={colors.textMuted} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const webSmooth = Platform.OS === 'web' ? ({ transitionDuration: '160ms' } as any) : {};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  sidebarHalo: {
    position: 'absolute',
    top: -58,
    left: -54,
    width: 204,
    height: 204,
    borderRadius: 999,
    opacity: 0.6,
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    minHeight: 50,
  },
  logoIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoText: {
    color: '#07101F',
    fontSize: 14,
    fontWeight: '900',
  },
  logoInfo: {
    flex: 1,
    marginLeft: 7,
    minWidth: 0,
  },
  logoTitle: {
    fontSize: 15,
    fontWeight: '900',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  logoSubtitle: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  headerStatusPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 5,
  },
  headerStatusText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  searchContainer: {
    paddingHorizontal: 7,
    paddingTop: 5,
    paddingBottom: 4,
  },
  searchInputWrapper: {
    height: 32,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    gap: 6,
  },
  searchIcon: {
    fontSize: 15,
    fontWeight: '900',
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    padding: 0,
    fontSize: 12,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null),
  },
  clearSearch: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearSearchText: {
    fontSize: 13,
    fontWeight: '900',
  },
  modulesList: {
    flex: 1,
  },
  modulesContent: {
    paddingTop: 3,
  },
  moduleSection: {
    borderRadius: 7,
    marginBottom: 5,
    paddingBottom: 2,
  },
  collapsedModuleSection: {
    alignItems: 'center',
    marginBottom: 4,
  },
  moduleTitleRow: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 4,
    marginBottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  collapsedModuleTitle: {
    paddingHorizontal: 0,
    borderColor: 'transparent',
    justifyContent: 'center',
  },
  moduleIcon: {
    width: 25,
    height: 25,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleIconText: {
    fontSize: 14,
  },
  moduleTitleText: {
    flex: 1,
    marginLeft: 6,
    minWidth: 0,
  },
  moduleLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  modulePulse: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  menuBlock: {
    marginVertical: 1,
  },
  mainMenuItem: {
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: 8,
    marginVertical: 1,
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    ...webSmooth,
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 6,
    bottom: 6,
    width: 3,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  activeWash: {
    position: 'absolute',
    left: 3,
    right: 3,
    top: 3,
    bottom: 3,
    borderRadius: 7,
  },
  iconBox: {
    width: 25,
    height: 25,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: {
    fontSize: 14,
  },
  menuTextCol: {
    flex: 1,
    minWidth: 0,
  },
  mainMenuLabel: {
    fontSize: 12,
    fontWeight: '800',
  },
  menuMeta: {
    fontSize: 8,
    fontWeight: '800',
    marginTop: 1,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 5,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '900',
  },
  chevron: {
    fontSize: 11,
    fontWeight: '900',
    marginLeft: 6,
  },
  chevronIcon: {
    marginLeft: 5,
  },
  collapsedSignal: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  childrenWrap: {
    marginLeft: 16,
    borderLeftWidth: 1,
    paddingLeft: 3,
    marginTop: 1,
    marginBottom: 2,
  },
  childGroup: {
    marginTop: 1,
  },
  childItem: {
    minHeight: 27,
    borderLeftWidth: 2,
    borderRadius: 8,
    marginVertical: 1,
    paddingRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  childIcon: {
    width: 17,
    fontSize: 12,
    marginRight: 5,
    textAlign: 'center',
  },
  childLabel: {
    flex: 1,
    fontSize: 11,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 3,
    marginLeft: 5,
  },
  emptyState: {
    marginTop: 6,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '900',
  },
  emptyText: {
    fontSize: 11,
    marginTop: 4,
  },
  systemMonitor: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  sectionLabel: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.3,
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  healthGrid: {
    flexDirection: 'row',
    gap: 5,
  },
  healthItem: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 6,
  },
  healthLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  healthValue: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '900',
  },
  quickSettings: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  quickButton: {
    borderWidth: 1,
    minHeight: 40,
    padding: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  quickIconText: {
    fontSize: 11,
    fontWeight: '900',
  },
  quickTextCol: {
    flex: 1,
    minWidth: 0,
  },
  quickTitle: {
    fontSize: 11,
    fontWeight: '900',
  },
  quickSubtitle: {
    fontSize: 9,
  },
  sidebarFooter: {
    borderTopWidth: 1,
  },
  userCard: {
    minHeight: 36,
    borderWidth: 1,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 27,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#07101F',
    fontSize: 14,
    fontWeight: '900',
  },
  userInfo: {
    flex: 1,
    marginLeft: 7,
    minWidth: 0,
  },
  userName: {
    fontSize: 12,
    fontWeight: '900',
  },
  userRole: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginTop: 1,
    textTransform: 'uppercase',
  },
  userArrow: {
    fontSize: 11,
    fontWeight: '900',
    marginLeft: 6,
  },
});
