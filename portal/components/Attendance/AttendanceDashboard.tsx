/**
 * ═══════════════════════════════════════════════════════
 * ATTENDANCE DASHBOARD v4.0 — COMMAND CENTER
 * ═══════════════════════════════════════════════════════
 * Real-time Analytics · Dept Breakdown · Risk Monitoring
 */

import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, Platform, FlatList,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePortalTheme, hexToRgba } from '@portal/context/theme';
import { 
  StatCard, Card, CardHeader, Badge, 
  ProgressBar, Avatar, useBreakpoint, SectionHeader, 
  LiveDot, PrimaryBtn, GhostBtn
} from '@portal/components/ui/DesignSystem';
import { Employee } from '../../../src/types/attendance';
import { SearchFilters, SortKey } from './useEmployeeSearch';

interface DeptStat { dept: string; total: number; present: number; rate: number; }
interface Summary {
  total: number; present: number; absent: number; late: number;
  overtime: number; wfh: number; halfDay: number; onLeave: number;
  fraudFlagged: number; biometricVerified: number; attendanceRate: number; avgBiometric: number;
}
interface Props {
  employees: Employee[];
  pagedEmployees: Employee[];
  summary: Summary;
  deptBreakdown: DeptStat[];
  filters: SearchFilters;
  metadata: any;
  onUpdateFilter: (key: keyof SearchFilters, value: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  totalCount: number;
  filteredCount: number;
  sortBy: SortKey;
  sortAsc: boolean;
  onToggleSort: (key: SortKey) => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onExport: () => string;
}

const PUNCH_ICON: Record<string, string> = {
  GPS: 'crosshairs-gps', Biometric: 'fingerprint', 'Face ID': 'face-recognition', PIN: 'key-variant', QR: 'qrcode-scan', Manual: 'pencil-box-outline',
};

export default function AttendanceDashboard({
  employees, pagedEmployees, summary, deptBreakdown,
  filters, metadata, onUpdateFilter, onResetFilters,
  hasActiveFilters, totalCount, filteredCount,
  sortBy, sortAsc, onToggleSort,
  page, totalPages, onPageChange, onExport,
}: Props) {
  const { colors, typography, radiusSm, radiusXs, isDark, borderThickness, shadows } = usePortalTheme();
  const { isPhone, isTablet, isDesktop, width, fontScale, padding, gap } = useBreakpoint();

  const [showFilters, setShowFilters] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<'status' | 'dept' | 'method' | 'fraud'>('status');

  const kpis = useMemo(() => [
    { label: 'TOTAL STAFF', value: summary.total, icon: '👥', color: colors.gold, sub: 'Global Headcount' },
    { label: 'PRESENT', value: summary.present, icon: 'check-decagram', color: colors.emerald, sub: `${summary.attendanceRate}% Rate`, trend: { value: '+2.4%', up: true } },
    { label: 'ABSENT', value: summary.absent, icon: 'account-off', color: colors.ruby, sub: 'Requires Action', trend: { value: '-0.5%', up: true } },
    { label: 'LATE / OT', value: `${summary.late} / ${summary.overtime}`, icon: 'clock-alert', color: colors.sapphire, sub: 'Time Variances' },
    { label: 'RISK ALERTS', value: summary.fraudFlagged, icon: 'shield-alert', color: colors.ruby, sub: '>50 Fraud Score' },
  ], [summary, colors]);

  const renderEmployeeRow = useCallback(({ item, index }: { item: Employee; index: number }) => (
    <EmployeeRow 
      emp={item} 
      isPhone={isPhone} 
      isTablet={isTablet} 
      isLast={index === pagedEmployees.length - 1} 
    />
  ), [isPhone, isTablet, pagedEmployees.length]);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* ── KPI GRID ── */}
        <View style={[styles.kpiGrid, { padding, gap: 10 }]}>
          {kpis.map(k => (
            <StatCard key={k.label} {...k} style={{ flexBasis: isPhone ? '100%' : isTablet ? '48%' : '19%', flexGrow: 1 }} />
          ))}
        </View>

        <View style={{ paddingHorizontal: padding }}>
          <View style={[styles.mainLayout, { flexDirection: isDesktop ? 'row' : 'column', gap: 16 }]}>
            
            {/* LEFT: Depts & Filters */}
            <View style={{ flex: isDesktop ? 1.4 : 1, gap: 16 }}>
              <Card>
                <CardHeader title="Department Performance" sub="LIVE ATTENDANCE RATE" />
                <View style={{ padding: 16, gap: 12 }}>
                  {deptBreakdown.map(d => (
                    <DeptBar key={d.dept} {...d} />
                  ))}
                </View>
              </Card>

              {/* Search & Global Actions */}
              <Card>
                <View style={[styles.searchArea, { padding: 12, gap: 12, flexDirection: isPhone ? 'column' : 'row' }]}>
                  <View style={[styles.searchBox, { backgroundColor: colors.bgHover, borderRadius: radiusSm, borderWidth: borderThickness, borderColor: colors.border }]}>
                    <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
                    <TextInput
                      style={[styles.searchInput, { color: colors.textPrimary, fontFamily: typography.fontMain }]}
                      placeholder="Search Staff ID, Name, Role..."
                      placeholderTextColor={colors.textMuted}
                      value={filters.query}
                      onChangeText={t => onUpdateFilter('query', t)}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <PrimaryBtn label="Export" icon="file-export" onPress={onExport} />
                    <GhostBtn label="Filters" onPress={() => setShowFilters(!showFilters)} color={hasActiveFilters ? colors.gold : colors.textSecondary} />
                  </View>
                </View>
                
                {showFilters && (
                  <View style={[styles.filterPanel, { borderTopWidth: borderThickness, borderTopColor: colors.border, padding: 16 }]}>
                    <View style={styles.filterTabs}>
                      {['status', 'dept', 'method', 'fraud'].map(t => (
                        <TouchableOpacity key={t} onPress={() => setActiveFilterTab(t as any)} style={[styles.filterTab, activeFilterTab === t && { borderBottomColor: colors.gold, borderBottomWidth: 2 }]}>
                          <Text style={[styles.filterTabText, { color: activeFilterTab === t ? colors.textPrimary : colors.textMuted, fontSize: fontScale(10), fontWeight: '700' }]}>{t.toUpperCase()}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <View style={{ height: 16 }} />
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        {activeFilterTab === 'status' && metadata.statuses.map((s: string) => (
                          <FilterChip key={s} label={s} active={filters.status === s} onPress={() => onUpdateFilter('status', s)} />
                        ))}
                        {activeFilterTab === 'dept' && metadata.departments.map((d: string) => (
                          <FilterChip key={d} label={d} active={filters.department === d} onPress={() => onUpdateFilter('department', d)} />
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                )}
              </Card>
            </View>

            {/* RIGHT: Table / List */}
            <View style={{ flex: isDesktop ? 2.6 : 1, gap: 16 }}>
              <Card>
                <CardHeader title="Security & Risk Monitor" sub="AI FRAUD DETECTION ENGINE" right={<Badge label="ACTIVE" type="error" />} />
                <View style={{ padding: 16 }}>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1, backgroundColor: `${colors.ruby}08`, padding: 12, borderRadius: radiusSm, borderWidth: borderThickness, borderColor: `${colors.ruby}20` }}>
                      <Text style={{ color: colors.ruby, fontWeight: '900', fontSize: 18 }}>03</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 9, fontWeight: '700', marginTop: 4 }}>HIGH RISK ANOMALIES</Text>
                    </View>
                    <View style={{ flex: 1, backgroundColor: `${colors.gold}08`, padding: 12, borderRadius: radiusSm, borderWidth: borderThickness, borderColor: `${colors.gold}20` }}>
                      <Text style={{ color: colors.gold, fontWeight: '900', fontSize: 18 }}>12</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 9, fontWeight: '700', marginTop: 4 }}>LOCATION VARIANCES</Text>
                    </View>
                  </View>
                </View>
              </Card>

              <Card>
                <CardHeader title="Real-time Staff Log" sub={`Showing ${filteredCount} of ${totalCount}`} right={<Badge label="LIVE SYNC" type="success" />} />
                <View style={[styles.tableHead, { backgroundColor: isDark ? colors.bg2 : '#F9F7F2', borderBottomColor: colors.border, borderBottomWidth: borderThickness }]}>
                  <Text style={[styles.th, { flex: 2, color: colors.textMuted }]}>EMPLOYEE</Text>
                  {!isPhone && <Text style={[styles.th, { flex: 1.5, color: colors.textMuted }]}>DEPT</Text>}
                  {!isPhone && !isTablet && <Text style={[styles.th, { flex: 1, color: colors.textMuted, textAlign: 'center' }]}>CLOCK</Text>}
                  <Text style={[styles.th, { flex: 1, color: colors.textMuted, textAlign: 'right' }]}>STATUS</Text>
                </View>
                <FlatList
                  data={pagedEmployees}
                  renderItem={renderEmployeeRow}
                  keyExtractor={item => item.id}
                  scrollEnabled={false}
                />
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <View style={[styles.pagination, { borderTopWidth: borderThickness, borderTopColor: colors.border }]}>
                    <GhostBtn label="Previous" onPress={() => onPageChange(page - 1)} style={{ opacity: page <= 1 ? 0.4 : 1 }} />
                    <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>PAGE {page} / {totalPages}</Text>
                    <GhostBtn label="Next" onPress={() => onPageChange(page + 1)} style={{ opacity: page >= totalPages ? 0.4 : 1 }} />
                  </View>
                )}
              </Card>
            </View>

          </View>
        </View>

      </ScrollView>
    </View>
  );
}

function DeptBar({ dept, total, present, rate }: DeptStat) {
  const { colors, typography } = usePortalTheme();
  const color = rate >= 90 ? colors.emerald : rate >= 70 ? colors.gold : colors.ruby;
  return (
    <View style={styles.deptBar}>
      <View style={styles.deptInfo}>
        <Text style={[styles.deptName, { color: colors.textPrimary, fontFamily: typography.fontMain }]}>{dept}</Text>
        <Text style={[styles.deptCount, { color: colors.textMuted }]}>{present}/{total}</Text>
      </View>
      <View style={{ flex: 1, marginHorizontal: 12 }}>
        <ProgressBar value={present} max={total} color={color} height={6} />
      </View>
      <Text style={[styles.deptRate, { color, fontWeight: '900' }]}>{rate}%</Text>
    </View>
  );
}

function EmployeeRow({ emp, isPhone, isTablet, isLast }: { emp: Employee; isPhone: boolean; isTablet: boolean; isLast: boolean }) {
  const { colors, borderThickness, typography } = usePortalTheme();
  const statusColor = emp.status === 'Present' ? colors.emerald : emp.status === 'Late' ? colors.gold : colors.ruby;
  const fontWeight = typography.fontWeight as any;

  return (
    <View style={[styles.row, !isLast && { borderBottomWidth: borderThickness, borderBottomColor: colors.border }]}>
      <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center' }}>
        <Avatar name={emp.name} color={statusColor} size={isPhone ? 32 : 36} />
        <View style={{ marginLeft: 10, flex: 1 }}>
          <Text style={[styles.empName, { color: colors.textPrimary, fontWeight: '800' }]} numberOfLines={1}>{emp.name}</Text>
          <Text style={[styles.empId, { color: colors.textMuted, fontSize: 9, fontWeight }]}>{emp.id}</Text>
        </View>
      </View>
      
      {!isPhone && (
        <View style={{ flex: 1.5 }}>
          <Text style={[styles.colText, { color: colors.textSecondary, fontWeight }]} numberOfLines={1}>{emp.department}</Text>
          <Text style={[styles.colSub, { color: colors.textMuted }]}>{emp.branch}</Text>
        </View>
      )}

      {!isPhone && !isTablet && (
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[styles.colText, { color: colors.textPrimary, fontFamily: typography.fontMono, fontWeight: '700' }]}>{emp.clockIn || '--:--'}</Text>
          <MaterialCommunityIcons name={PUNCH_ICON[emp.punchMethod || 'Manual'] as any} size={14} color={colors.textMuted} />
        </View>
      )}

      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        <Badge label={emp.status.toUpperCase()} type={emp.status === 'Present' ? 'success' : emp.status === 'Late' ? 'warning' : 'error'} />
      </View>
    </View>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { colors, radiusSm, borderThickness } = usePortalTheme();
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[styles.chip, { 
        backgroundColor: active ? `${colors.gold}15` : colors.bgHover,
        borderColor: active ? colors.gold : colors.border,
        borderWidth: borderThickness,
        borderRadius: radiusSm
      }]}
    >
      <Text style={{ color: active ? colors.gold : colors.textSecondary, fontSize: 10, fontWeight: '800' }}>{label.toUpperCase()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  mainLayout: { width: '100%' },
  searchArea: { alignItems: 'center' },
  searchBox: { flex: 1, height: 40, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  searchInput: { flex: 1, height: '100%', marginLeft: 8, fontSize: 12 },
  filterPanel: {},
  filterTabs: { flexDirection: 'row', gap: 16 },
  filterTab: { paddingBottom: 6 },
  filterTabText: { letterSpacing: 0.5 },
  chip: { paddingHorizontal: 10, paddingVertical: 6 },
  deptBar: { flexDirection: 'row', alignItems: 'center', height: 40 },
  deptInfo: { width: 100 },
  deptName: { fontSize: 11, fontWeight: '700' },
  deptCount: { fontSize: 9, marginTop: 1 },
  deptRate: { width: 40, fontSize: 11, textAlign: 'right' },
  tableHead: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  th: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  empName: { fontSize: 12, letterSpacing: -0.1 },
  empId: { marginTop: 1 },
  colText: { fontSize: 11 },
  colSub: { fontSize: 9, marginTop: 1 },
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12 },
});
