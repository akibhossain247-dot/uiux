// ─────────────────────────────────────────────────────────────────────────────
// Attendance.tsx — Main Module Container v3
// Dark Industrial · Animated Tab Nav · Notification Badges · Safe Area
// NO padding · NO margin · NO gap · NO borderRadius
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
  useWindowDimensions, Animated, StatusBar, SafeAreaView,
  Easing,
} from 'react-native';
import { DS, MOCK_EMPLOYEES } from '../../../src/types/attendance';
import AttendanceDashboard from './AttendanceDashboard';
import AttendanceLive from './AttendanceLive';
import AttendanceLog from './AttendanceLog';
import AttendanceTimesheet from './AttendanceTimesheet';
import { useEmployeeSearch } from './useEmployeeSearch';

// ─── Spacer helpers ───────────────────────────────────────────────────────────
export const V = ({ n }: { n: number }) => <View style={{ height: n }} />;
export const H = ({ n }: { n: number }) => <View style={{ width: n }} />;

type Tab = 'dashboard' | 'live' | 'timesheet' | 'log';

const TABS: {
  id: Tab;
  label: string;
  shortLabel: string;
  icon: string;
  badge?: number;
}[] = [
    { id: 'dashboard', label: 'COMMAND', shortLabel: 'CMD', icon: '⬡' },
    { id: 'live', label: 'LIVE GPS', shortLabel: 'GPS', icon: '◎' },
    { id: 'timesheet', label: 'TIMESHEET', shortLabel: 'TIME', icon: '▦' },
    { id: 'log', label: 'APPROVALS', shortLabel: 'APPR', icon: '✦', badge: 3 },
  ];

// ─── Pulse dot (live indicator) ───────────────────────────────────────────────
function PulseDot() {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <View style={styles.pulseDotWrap}>
      <Animated.View style={[styles.pulseDotRing, { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] }) }] }]} />
      <View style={styles.pulseDotCore} />
    </View>
  );
}

// ─── Network status bar ───────────────────────────────────────────────────────
function StatusStrip() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return (
    <View style={styles.statusStrip}>
      <Text style={styles.statusStripLeft}>SYS-ONLINE · {date}</Text>
      <View style={styles.statusStripRight}>
        <View style={styles.statusIndicator}>
          <View style={[styles.statusDot, { backgroundColor: DS.phosphor }]} />
          <H n={4} />
          <Text style={styles.statusLabel}>BIOMETRIC</Text>
        </View>
        <H n={12} />
        <View style={styles.statusIndicator}>
          <View style={[styles.statusDot, { backgroundColor: DS.cobalt }]} />
          <H n={4} />
          <Text style={styles.statusLabel}>GPS</Text>
        </View>
        <H n={12} />
        <Text style={styles.statusTime}>{time}</Text>
      </View>
    </View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Attendance({ forcedTab }: { forcedTab?: Tab }) {
  const [activeTab, setActiveTab] = useState<Tab>(forcedTab ?? 'dashboard');
  const { width: SW, height: SH } = useWindowDimensions();

  const isSmall = SW < 375;
  const isMobile = SW < 768;
  const isTablet = SW >= 768 && SW < 1024;
  const isDesktop = SW >= 1024;

  const indicatorX = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  const {
    filters, updateFilter, resetFilters,
    filteredEmployees, pagedEmployees, metadata, summary, deptBreakdown,
    hasActiveFilters, totalCount, filteredCount,
    sortBy, sortAsc, toggleSort,
    page, setPage, totalPages,
    exportCSV,
  } = useEmployeeSearch(MOCK_EMPLOYEES);

  // Tab width based on layout
  const tabWidth = useMemo(() => {
    if (isDesktop) return 160;
    if (isTablet) return 140;
    return SW / TABS.length;
  }, [SW, isDesktop, isTablet]);

  function useMemo<T>(factory: () => T, deps: any[]): T {
    return React.useMemo(factory, deps);
  }

  const switchTab = useCallback((tab: Tab) => {
    const idx = TABS.findIndex(t => t.id === tab);
    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 0, duration: DS.fast, useNativeDriver: true,
      }),
      Animated.spring(indicatorX, {
        toValue: idx * tabWidth,
        useNativeDriver: true,
        speed: 28,
        bounciness: 0,
      }),
    ]).start(() => {
      setActiveTab(tab);
      Animated.timing(contentOpacity, {
        toValue: 1, duration: DS.normal, useNativeDriver: true,
      }).start();
    });
  }, [tabWidth]);

  // Init indicator position
  useEffect(() => {
    const idx = TABS.findIndex(t => t.id === activeTab);
    indicatorX.setValue(idx * tabWidth);
  }, [tabWidth, activeTab]);

  // Sync forcedTab
  useEffect(() => {
    if (forcedTab && forcedTab !== activeTab) {
      switchTab(forcedTab);
    }
  }, [forcedTab]);

  // Animate header on mount
  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1, duration: DS.slow, useNativeDriver: true,
    }).start();
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <AttendanceDashboard
            employees={filteredEmployees}
            pagedEmployees={pagedEmployees}
            summary={summary}
            deptBreakdown={deptBreakdown}
            filters={filters}
            metadata={metadata}
            onUpdateFilter={updateFilter}
            onResetFilters={resetFilters}
            hasActiveFilters={hasActiveFilters}
            totalCount={totalCount}
            filteredCount={filteredCount}
            sortBy={sortBy}
            sortAsc={sortAsc}
            onToggleSort={toggleSort}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            onExport={exportCSV}
          />
        );
      case 'live': return <AttendanceLive />;
      case 'timesheet': return <AttendanceTimesheet />;
      case 'log': return <AttendanceLog />;
      default: return null;
    }
  };

  const logoTranslateY = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
  const logoOpacity = headerAnim;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={DS.void} />

      {/* ── System Status Strip ── */}
      <StatusStrip />

      {/* ── Identity Header ── */}
      <Animated.View style={[
        styles.identityBar,
        { opacity: logoOpacity, transform: [{ translateY: logoTranslateY }] },
      ]}>
        {/* Logo mark */}
        <View style={styles.logoRow}>
          <View style={styles.logoMark}>
            <Text style={styles.logoChar}>Σ</Text>
            <View style={styles.logoAccentBar} />
          </View>
          <H n={14} />
          <View>
            <Text style={styles.brandName}>WORKFORCE ERP</Text>
            <View style={styles.brandSubRow}>
              <Text style={styles.brandSub}>ATTENDANCE INTELLIGENCE</Text>
              <H n={8} />
              <View style={[styles.versionTag]}>
                <Text style={styles.versionText}>v3.0</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Right side: live badge + KPI pills */}
        <View style={styles.headerRight}>
          {!isSmall && (
            <>
              <View style={styles.miniKpi}>
                <Text style={[styles.miniKpiVal, { color: DS.phosphor }]}>{summary.present}</Text>
                <Text style={styles.miniKpiLabel}>IN</Text>
              </View>
              <H n={8} />
              <View style={[styles.miniKpiDiv]} />
              <H n={8} />
              <View style={styles.miniKpi}>
                <Text style={[styles.miniKpiVal, { color: DS.ruby }]}>{summary.absent}</Text>
                <Text style={styles.miniKpiLabel}>OUT</Text>
              </View>
              <H n={12} />
            </>
          )}
          <View style={styles.liveBadge}>
            <PulseDot />
            <H n={6} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
      </Animated.View>

      {/* ── Tab Navigation ── */}
      <View style={[styles.tabBar, isDesktop && styles.tabBarDesktop]}>
        {/* Sliding indicator underline */}
        <Animated.View
          style={[
            styles.tabIndicator,
            { width: tabWidth, transform: [{ translateX: indicatorX }] },
          ]}
        />
        {TABS.map(tab => {
          const active = activeTab === tab.id;
          const label = isMobile && !isTablet ? tab.shortLabel : tab.label;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, { width: tabWidth }]}
              onPress={() => switchTab(tab.id)}
              activeOpacity={0.65}
            >
              <Text style={[styles.tabIcon, active && styles.tabIconActive]}>{tab.icon}</Text>
              {!isSmall && <H n={5} />}
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]} numberOfLines={1}>
                {label}
              </Text>
              {tab.badge && tab.badge > 0 ? (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{tab.badge}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Content ── */}
      <Animated.View style={[styles.content, { opacity: contentOpacity }]}>
        {renderContent()}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: DS.void,
  },

  // Status strip
  statusStrip: {
    height: Platform.OS === 'ios' ? 44 : Platform.OS === 'android' ? 28 : 24,
    paddingTop: Platform.OS === 'ios' ? 12 : Platform.OS === 'android' ? 6 : 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: DS.void,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: DS.dim,
  },
  statusStripLeft: {
    fontSize: DS.xxs,
    fontWeight: '700',
    color: DS.fog,
    letterSpacing: 1,
    fontFamily: DS.mono,
  },
  statusStripRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 5, height: 5 },
  statusLabel: { fontSize: DS.xxxs, fontWeight: '800', color: DS.smoke, letterSpacing: 1 },
  statusTime: { fontSize: DS.xxs, fontWeight: '900', color: DS.silver, fontFamily: DS.mono, letterSpacing: 1 },

  // Identity bar
  identityBar: {
    height: Platform.OS === 'ios' ? 66 : Platform.OS === 'web' ? 60 : 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: DS.obsidian,
    borderBottomWidth: 1,
    borderBottomColor: DS.wire,
    paddingHorizontal: 20,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoMark: {
    width: 40,
    height: 40,
    backgroundColor: DS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  logoChar: {
    fontSize: 22,
    fontWeight: '900',
    color: DS.obsidian,
    lineHeight: 26,
  },
  logoAccentBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: DS.goldBrt,
  },
  brandName: {
    fontSize: DS.sm,
    fontWeight: '900',
    color: DS.ghost,
    letterSpacing: 2.5,
  },
  brandSubRow: { flexDirection: 'row', alignItems: 'center' },
  brandSub: {
    fontSize: DS.xs,
    fontWeight: '700',
    color: DS.silver,
    letterSpacing: 1.5,
  },
  versionTag: {
    backgroundColor: DS.goldBg2,
    borderWidth: 1,
    borderColor: DS.goldDim,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  versionText: { fontSize: DS.xxxs, fontWeight: '900', color: DS.goldBrt, letterSpacing: 0.5 },

  headerRight: { flexDirection: 'row', alignItems: 'center' },
  miniKpi: { alignItems: 'center' },
  miniKpiVal: { fontSize: DS.lg, fontWeight: '900', lineHeight: 20 },
  miniKpiLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1 },
  miniKpiDiv: { width: 1, height: 24, backgroundColor: DS.wire },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: DS.phosphBg2,
    borderWidth: 1,
    borderColor: DS.phosphDim,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  liveText: {
    fontSize: DS.xs,
    fontWeight: '900',
    color: DS.phosphor,
    letterSpacing: 2,
  },
  pulseDotWrap: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  pulseDotCore: { width: 6, height: 6, backgroundColor: DS.phosphor, position: 'absolute' },
  pulseDotRing: { width: 10, height: 10, borderWidth: 1, borderColor: DS.phosphor, position: 'absolute' },

  // Tab bar
  tabBar: {
    height: 46,
    flexDirection: 'row',
    backgroundColor: DS.abyss,
    borderBottomWidth: 1,
    borderBottomColor: DS.wire,
    position: 'relative',
    overflow: 'hidden',
  },
  tabBarDesktop: {
    height: 48,
    paddingHorizontal: 0,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 2,
    backgroundColor: DS.gold,
    shadowColor: DS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  tab: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabIcon: { fontSize: DS.md, color: DS.smoke },
  tabIconActive: { color: DS.gold },
  tabLabel: {
    fontSize: DS.xs,
    fontWeight: '800',
    color: DS.smoke,
    letterSpacing: 1,
  },
  tabLabelActive: { color: DS.gold },
  tabBadge: {
    position: 'absolute',
    top: 8,
    right: 4,
    width: 16,
    height: 16,
    backgroundColor: DS.ruby,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: { fontSize: DS.xxxs, fontWeight: '900', color: DS.white },

  // Content
  content: {
    flex: 1,
    backgroundColor: DS.obsidian,
  },
});
