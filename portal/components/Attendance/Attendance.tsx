/**
 * ═══════════════════════════════════════════════════════
 * ATTENDANCE MODULE v4.0 — SUPER ADVANCED UI
 * ═══════════════════════════════════════════════════════
 * Responsive · Pro Branding · Premium Logic
 */

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
  Animated, StatusBar, ScrollView, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePortalTheme, hexToRgba } from '@portal/context/theme';
import { useBreakpoint, LiveDot } from '@portal/components/ui/DesignSystem';
import { MOCK_EMPLOYEES } from '../../../src/types/attendance';

import AttendanceDashboard from './AttendanceDashboard';
import AttendanceLive from './AttendanceLive';
import AttendanceLog from './AttendanceLog';
import AttendanceTimesheet from './AttendanceTimesheet';
import { useEmployeeSearch } from './useEmployeeSearch';

type Tab = 'dashboard' | 'live' | 'timesheet' | 'log';

const TABS: { id: Tab; label: string; icon: string; badge?: number }[] = [
  { id: 'dashboard', label: 'Command',   icon: 'monitor-dashboard' },
  { id: 'live',      label: 'Live GPS',  icon: 'map-marker-radius' },
  { id: 'timesheet', label: 'Timesheet', icon: 'calendar-clock' },
  { id: 'log',       label: 'Approvals', icon: 'clipboard-check-outline', badge: 3 },
];

export default function Attendance({ forcedTab }: { forcedTab?: Tab }) {
  const [activeTab, setActiveTab] = useState<Tab>(forcedTab ?? 'dashboard');
  const { colors, typography, radiusSm, radiusXs, animationsEnabled, isDark, borderThickness } = usePortalTheme();
  const { width: SW, isPhone, isTablet, isDesktop, fontScale, padding, insets } = useBreakpoint();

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

  const tabWidth = useMemo(() => {
    if (isDesktop) return 160;
    if (isTablet) return 140;
    return SW / TABS.length;
  }, [SW, isDesktop, isTablet]);

  const switchTab = useCallback((tab: Tab) => {
    if (!animationsEnabled) {
      setActiveTab(tab);
      return;
    }
    Animated.timing(contentOpacity, {
      toValue: 0, duration: 150, useNativeDriver: true,
    }).start(() => {
      setActiveTab(tab);
      Animated.timing(contentOpacity, {
        toValue: 1, duration: 250, useNativeDriver: true,
      }).start();
    });
  }, [animationsEnabled]);

  useEffect(() => {
    if (forcedTab && forcedTab !== activeTab) switchTab(forcedTab);
  }, [forcedTab]);

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1, duration: 500, useNativeDriver: true, easing: Easing.out(Easing.cubic),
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

  const headerBg = isDark ? colors.bgCard : '#FFFFFF';
  const fontWeight = typography.fontWeight as any;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* ── MODULE HEADER ── */}
      <Animated.View style={[
        styles.header,
        { 
          backgroundColor: headerBg, 
          borderBottomColor: colors.border,
          borderBottomWidth: borderThickness,
          opacity: headerAnim,
          transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }]
        },
      ]}>
        <LinearGradient
          colors={isDark ? [headerBg, hexToRgba(headerBg, 0.9)] : [headerBg, '#F9F7F2']}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.headerLeft}>
          <View style={[styles.logoBox, { backgroundColor: colors.gold, borderRadius: radiusXs }]}>
            <MaterialCommunityIcons name="shield-account" size={22} color="#07101F" />
          </View>
          <View style={{ marginLeft: 12 }}>
            <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fontMain, fontSize: fontScale(15), fontWeight: '800' }]}>
              Attendance Intelligence
            </Text>
            <View style={styles.headerMeta}>
              <LiveDot color={colors.emerald} />
              <Text style={[styles.subtitle, { color: colors.textMuted, fontSize: fontScale(9), fontWeight }]}>
                SYSTEM LIVE · V4.0 · CLOUD SYNCED
              </Text>
            </View>
          </View>
        </View>

        {!isPhone && (
          <View style={styles.headerRight}>
            <View style={[styles.kpiPill, { backgroundColor: `${colors.emerald}10`, borderColor: `${colors.emerald}30` }]}>
              <Text style={[styles.kpiVal, { color: colors.emerald }]}>{summary.present}</Text>
              <Text style={[styles.kpiLbl, { color: colors.emerald }]}>IN</Text>
            </View>
            <View style={[styles.kpiPill, { backgroundColor: `${colors.ruby}10`, borderColor: `${colors.ruby}30`, marginLeft: 8 }]}>
              <Text style={[styles.kpiVal, { color: colors.ruby }]}>{summary.absent}</Text>
              <Text style={[styles.kpiLbl, { color: colors.ruby }]}>OUT</Text>
            </View>
          </View>
        )}
      </Animated.View>

      {/* ── TAB NAV ── */}
      <View style={[styles.tabBar, { borderBottomColor: colors.border, borderBottomWidth: borderThickness, backgroundColor: isDark ? colors.bg2 : '#FAFBFC' }]}>
        {TABS.map(tab => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, { width: tabWidth, borderBottomColor: active ? colors.gold : 'transparent', borderBottomWidth: active ? 2 : 0 }]}
              onPress={() => switchTab(tab.id)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name={tab.icon as any} size={18} color={active ? colors.gold : colors.textMuted} />
              {!isPhone && <Text style={[styles.tabLabel, { color: active ? colors.textPrimary : colors.textMuted, fontSize: fontScale(11), fontWeight: active ? '700' : '500', marginLeft: 8 }]}>{tab.label}</Text>}
              {tab.badge && (
                <View style={[styles.badge, { backgroundColor: colors.ruby }]}>
                  <Text style={styles.badgeText}>{tab.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── CONTENT ── */}
      <Animated.View style={[styles.content, { opacity: contentOpacity }]}>
        {renderContent()}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  logoBox: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { letterSpacing: -0.2 },
  headerMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  subtitle: { marginLeft: 6, letterSpacing: 0.8 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  kpiPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  kpiVal: { fontSize: 13, fontWeight: '900' },
  kpiLbl: { fontSize: 8, fontWeight: '800', marginLeft: 4, opacity: 0.8 },
  tabBar: { height: 48, flexDirection: 'row' },
  tab: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  tabLabel: { letterSpacing: 0.2 },
  badge: { position: 'absolute', top: 8, right: 12, minWidth: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  content: { flex: 1 },
});
