// ─────────────────────────────────────────────────────────────────────────────
// AttendanceDashboard.tsx — Workforce Command Center v3
// KPI Grid · Dept Bars · Biometric Scores · Fraud Flags · Sort · Pagination
// Responsive: Web / Android / iOS · Dark Industrial
// NO padding · NO margin · NO gap · NO borderRadius · NO light theme
// ─────────────────────────────────────────────────────────────────────────────

import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, Platform, useWindowDimensions, FlatList,
} from 'react-native';
import { DS, Employee } from '../../../src/types/attendance';
import { SearchFilters, SortKey } from './useEmployeeSearch';

const V = ({ n }: { n: number }) => <View style={{ height: n }} />;
const H = ({ n }: { n: number }) => <View style={{ width: n }} />;

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CFG: Record<string, { dot: string; label: string; bg: string }> = {
  Present: { dot: DS.phosphor, label: DS.phosphor, bg: DS.phosphBg },
  Overtime: { dot: DS.amber, label: DS.amber, bg: DS.amberBg },
  Late: { dot: DS.ruby, label: DS.ruby, bg: DS.rubyBg },
  Absent: { dot: DS.fog, label: DS.silver, bg: DS.grid },
  WFH: { dot: DS.cobalt, label: DS.cobalt, bg: DS.cobaltBg },
  'Half Day': { dot: DS.violet, label: DS.violet, bg: DS.violetBg },
  'On Leave': { dot: DS.teal, label: DS.teal, bg: DS.tealBg },
};

const PUNCH_ICON: Record<string, string> = {
  GPS: '◎', Biometric: '◈', 'Face ID': '◉', PIN: '◆', QR: '◻', Manual: '◇',
};

// ─── Interfaces ───────────────────────────────────────────────────────────────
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

// ─── Animated KPI Cell ────────────────────────────────────────────────────────
function KpiCell({ label, value, sub, accent, icon, minWidth }: {
  label: string; value: number | string; sub?: string;
  accent: string; icon?: string; minWidth?: number;
}) {
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 7 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
    ]).start();
  }, [value]);

  return (
    <View style={[styles.kpiCell, { borderTopColor: accent, minWidth: minWidth ?? 100 }]}>
      <View style={styles.kpiHeader}>
        {icon ? <Text style={[styles.kpiIcon, { color: accent }]}>{icon}</Text> : null}
        <Text style={[styles.kpiLabel, icon ? { marginLeft: 4 } : {}]} numberOfLines={1}>{label}</Text>
      </View>
      <V n={3} />
      <Animated.Text style={[
        styles.kpiValue,
        { color: accent, transform: [{ scale: scaleAnim }], opacity: fadeAnim },
      ]}>
        {value}
      </Animated.Text>
      {sub ? <Text style={styles.kpiSub}>{sub}</Text> : null}
    </View>
  );
}

// ─── Dept Bar ─────────────────────────────────────────────────────────────────
function DeptBar({ dept, total, present, rate }: DeptStat) {
  const barAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(barAnim, {
      toValue: rate / 100, duration: 650, useNativeDriver: false,
    }).start();
  }, [rate]);
  const color = rate >= 90 ? DS.phosphor : rate >= 70 ? DS.amber : DS.ruby;
  return (
    <View style={styles.deptBar}>
      <Text style={styles.deptName} numberOfLines={1}>{dept}</Text>
      <View style={styles.deptBarTrack}>
        <Animated.View style={[
          styles.deptBarFill,
          { width: barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), backgroundColor: color },
        ]} />
      </View>
      <Text style={[styles.deptRate, { color }]}>{rate}%</Text>
      <Text style={styles.deptCount}>{present}/{total}</Text>
    </View>
  );
}

// ─── Column Header ────────────────────────────────────────────────────────────
function ColHead({ label, sortKey, currentSort, asc, onSort, flex, align = 'left' }: {
  label: string; sortKey?: SortKey; currentSort: SortKey; asc: boolean;
  onSort: (k: SortKey) => void; flex: number; align?: 'left' | 'center' | 'right';
}) {
  const active = sortKey === currentSort;
  return (
    <TouchableOpacity
      style={[styles.th, { flex }]}
      onPress={() => sortKey && onSort(sortKey)}
      activeOpacity={sortKey ? 0.7 : 1}
      disabled={!sortKey}
    >
      <Text style={[styles.thText, { textAlign: align }, active && { color: DS.gold }]}>
        {label}{active ? (asc ? ' ↑' : ' ↓') : ''}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Employee Row ─────────────────────────────────────────────────────────────
function EmployeeRow({ emp, isMobile, isTablet, isLast }: {
  emp: Employee; isMobile: boolean; isTablet: boolean; isLast: boolean;
}) {
  const sc = STATUS_CFG[emp.status] ?? { dot: DS.silver, label: DS.silver, bg: DS.grid };
  const initials = emp.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const fraudScore = emp.fraudScore ?? 0;
  const biometricScore = emp.biometricScore ?? 0;
  const fraudColor = fraudScore > 80 ? DS.ruby : fraudScore > 50 ? DS.amber : DS.fog;
  const biomeColor = biometricScore > 85 ? DS.phosphor : biometricScore > 60 ? DS.gold : DS.ruby;
  const rowBg = fraudScore > 80 ? DS.rubyBg : 'transparent';

  return (
    <View style={[styles.row, !isLast && styles.rowBorder, { backgroundColor: rowBg }]}>
      {fraudScore > 50 && (
        <View style={[styles.rowFraudStripe, { backgroundColor: fraudColor }]} />
      )}

      {/* Avatar */}
      <View style={[styles.avatar, { borderColor: sc.dot + '60', backgroundColor: sc.bg }]}>
        <Text style={[styles.avatarText, { color: sc.dot }]}>{initials}</Text>
      </View>
      <H n={10} />

      {/* Name + role */}
      <View style={{ flex: isMobile ? 1.4 : 1.8 }}>
        <Text style={styles.empName} numberOfLines={1}>{emp.name.toUpperCase()}</Text>
        <View style={styles.empMetaRow}>
          <Text style={styles.empId}>{emp.id}</Text>
          {!isMobile && (
            <>
              <Text style={styles.metaDot}> · </Text>
              <Text style={styles.empRole} numberOfLines={1}>{emp.designation}</Text>
            </>
          )}
        </View>
      </View>

      {/* Dept — tablet+ */}
      {!isMobile && (
        <>
          <H n={8} />
          <View style={{ flex: 1 }}>
            <Text style={styles.colVal} numberOfLines={1}>{emp.department}</Text>
            <Text style={styles.colSub} numberOfLines={1}>{emp.branch}</Text>
          </View>
        </>
      )}

      {/* Clock — desktop */}
      {!isMobile && !isTablet && (
        <>
          <H n={8} />
          <View style={{ flex: 0.8, alignItems: 'center' }}>
            <Text style={[styles.colVal, { fontFamily: DS.mono }]}>{emp.clockIn ?? '--:--'}</Text>
            <Text style={styles.colSub}>{emp.punchMethod ? PUNCH_ICON[emp.punchMethod] + ' ' + emp.punchMethod : '--'}</Text>
          </View>
        </>
      )}

      {/* Biometric — desktop */}
      {!isMobile && !isTablet && (
        <>
          <H n={8} />
          <View style={{ flex: 0.7, alignItems: 'center' }}>
            <Text style={[styles.colVal, { color: biomeColor }]}>{biometricScore}</Text>
            <Text style={[styles.colSub, { color: biomeColor + 'AA' }]}>{emp.biometricStatus ?? '--'}</Text>
          </View>
        </>
      )}

      {/* Fraud — tablet+ */}
      {!isMobile && (
        <>
          <H n={8} />
          <View style={{ flex: 0.6, alignItems: 'center' }}>
            <Text style={[styles.colVal, { color: fraudColor }]}>{fraudScore}</Text>
            <Text style={styles.colSub}>{emp.gpsAccuracy}m</Text>
          </View>
        </>
      )}

      <H n={8} />

      {/* Status tag */}
      <View style={[styles.statusTag, { borderColor: sc.dot + '50', backgroundColor: sc.bg }]}>
        <View style={[styles.statusDot, { backgroundColor: sc.dot }]} />
        <Text style={[styles.statusText, { color: sc.label }]} numberOfLines={1}>
          {isMobile ? emp.status.toUpperCase().slice(0, 4) : emp.status.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

// ─── Filter Pill ──────────────────────────────────────────────────────────────
function FilterPill({ label, active, accent, onPress }: {
  label: string; active: boolean; accent?: string; onPress: () => void;
}) {
  const a = accent ?? DS.gold;
  return (
    <TouchableOpacity
      style={[styles.pill, active && { borderColor: a, backgroundColor: `${a}18` }]}
      onPress={onPress}
      activeOpacity={0.65}
    >
      {active && <View style={[styles.pillDot, { backgroundColor: a }]} />}
      {active && <H n={4} />}
      <Text style={[styles.pillText, active && { color: a }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function AttendanceDashboard({
  employees, pagedEmployees, summary, deptBreakdown,
  filters, metadata, onUpdateFilter, onResetFilters,
  hasActiveFilters, totalCount, filteredCount,
  sortBy, sortAsc, onToggleSort,
  page, totalPages, onPageChange, onExport,
}: Props) {
  const { width: SW, height: SH } = useWindowDimensions();
  const isMobile = SW < 600;
  const isTablet = SW >= 600 && SW < 1024;
  const isDesktop = SW >= 1024;

  const [showFilters, setShowFilters] = useState(false);
  const [showDept, setShowDept] = useState(true);
  const [activeFilterTab, setActiveFilterTab] = useState<'status' | 'dept' | 'method' | 'fraud'>('status');

  const filterPanelH = useRef(new Animated.Value(0)).current;
  const filterOpacity = useRef(new Animated.Value(0)).current;

  const toggleFilters = useCallback(() => {
    const toVal = showFilters ? 0 : 1;
    setShowFilters(prev => !prev);
    Animated.parallel([
      Animated.timing(filterPanelH, { toValue: toVal, duration: DS.normal, useNativeDriver: false }),
      Animated.timing(filterOpacity, { toValue: toVal, duration: DS.normal, useNativeDriver: true }),
    ]).start();
  }, [showFilters]);

  // KPI data
  const kpis = useMemo(() => [
    { label: 'TOTAL', value: summary.total, accent: DS.silver, icon: '◈' },
    { label: 'PRESENT', value: summary.present, accent: DS.phosphor, icon: '▲', sub: `${summary.attendanceRate}%` },
    { label: 'ABSENT', value: summary.absent, accent: DS.ruby, icon: '▼' },
    { label: 'LATE', value: summary.late, accent: DS.amber, icon: '◆' },
    { label: 'OVERTIME', value: summary.overtime, accent: DS.amber, icon: '⚡' },
    { label: 'WFH', value: summary.wfh, accent: DS.cobalt, icon: '⌂' },
    { label: 'HALF DAY', value: summary.halfDay, accent: DS.violet, icon: '◑' },
    { label: 'ON LEAVE', value: summary.onLeave, accent: DS.teal, icon: '◈' },
    { label: 'FRAUD', value: summary.fraudFlagged, accent: DS.ruby, icon: '⚠', sub: '>50 SCORE' },
    { label: 'BIOMETRIC', value: summary.biometricVerified, accent: DS.cobalt, icon: '◉', sub: 'VERIFIED' },
  ], [summary]);

  const renderEmployeeRow = useCallback(({ item, index }: { item: Employee; index: number }) => (
    <EmployeeRow
      emp={item}
      isMobile={isMobile}
      isTablet={isTablet}
      isLast={index === pagedEmployees.length - 1}
    />
  ), [isMobile, isTablet, pagedEmployees.length]);

  const keyExtractor = useCallback((item: Employee) => item.id, []);

  // Filter tab label maps
  const filterTabs: { id: typeof activeFilterTab; label: string }[] = [
    { id: 'status', label: 'STATUS' },
    { id: 'dept', label: 'DEPT' },
    { id: 'method', label: 'METHOD' },
    { id: 'fraud', label: 'RISK' },
  ];

  return (
    <View style={styles.root}>

      {/* ── KPI Scroll ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.kpiScroll}
        bounces={false}
      >
        <View style={styles.kpiRow}>
          {kpis.map(k => (
            <KpiCell key={k.label} {...k} minWidth={isMobile ? 88 : 108} />
          ))}
        </View>
      </ScrollView>

      {/* ── Dept Breakdown Panel ── */}
      <View style={styles.deptPanel}>
        <TouchableOpacity style={styles.deptPanelHeader} onPress={() => setShowDept(d => !d)} activeOpacity={0.75}>
          <Text style={styles.deptPanelTitle}>DEPT ATTENDANCE BREAKDOWN</Text>
          <Text style={styles.deptPanelToggle}>{showDept ? '▲ COLLAPSE' : '▼ EXPAND'}</Text>
        </TouchableOpacity>

        {showDept && (
          <View style={styles.deptGrid}>
            {isDesktop ? (
              // Two-column grid on desktop
              <View style={styles.deptDesktopGrid}>
                {deptBreakdown.map(d => (
                  <View key={d.dept} style={styles.deptDesktopCell}>
                    <DeptBar {...d} />
                  </View>
                ))}
              </View>
            ) : (
              deptBreakdown.map(d => <DeptBar key={d.dept} {...d} />)
            )}
          </View>
        )}
      </View>

      {/* ── Search + Filter Bar ── */}
      <View style={styles.searchBar}>
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.searchInput}
            value={filters.query}
            onChangeText={t => onUpdateFilter('query', t)}
            placeholder="SEARCH NAME · ID · ROLE · DEPT"
            placeholderTextColor={DS.fog}
            returnKeyType="search"
            autoCorrect={false}
          />
          {filters.query.length > 0 && (
            <TouchableOpacity onPress={() => onUpdateFilter('query', '')} activeOpacity={0.7}>
              <Text style={styles.clearX}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <H n={8} />
        <TouchableOpacity
          style={[styles.filterBtn, hasActiveFilters && styles.filterBtnActive]}
          onPress={toggleFilters}
          activeOpacity={0.75}
        >
          <Text style={[styles.filterBtnText, hasActiveFilters && { color: DS.gold }]}>
            {hasActiveFilters ? '◆ FILTER' : '≡ FILTER'}
          </Text>
        </TouchableOpacity>
        <H n={6} />
        <TouchableOpacity style={styles.exportBtn} onPress={onExport} activeOpacity={0.75}>
          <Text style={styles.exportBtnText}>↓ CSV</Text>
        </TouchableOpacity>
      </View>

      {/* ── Advanced Filter Panel ── */}
      {showFilters && (
        <Animated.View style={[styles.filterPanel, { opacity: filterOpacity }]}>
          {/* Filter tabs */}
          <View style={styles.filterTabRow}>
            {filterTabs.map(t => (
              <TouchableOpacity
                key={t.id}
                style={[styles.filterTab, activeFilterTab === t.id && styles.filterTabActive]}
                onPress={() => setActiveFilterTab(t.id)}
                activeOpacity={0.75}
              >
                <Text style={[styles.filterTabText, activeFilterTab === t.id && { color: DS.gold }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
            {hasActiveFilters && (
              <TouchableOpacity style={styles.resetBtn} onPress={onResetFilters} activeOpacity={0.75}>
                <Text style={styles.resetBtnText}>✕ RESET</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.filterPanelInner}>
            {activeFilterTab === 'status' && (
              <>
                <Text style={styles.filterGroupLabel}>ATTENDANCE STATUS</Text>
                <V n={6} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.pillRow}>
                    {metadata.statuses.map((s: string) => (
                      <FilterPill
                        key={s}
                        label={s.toUpperCase()}
                        active={filters.status === s}
                        accent={STATUS_CFG[s]?.dot ?? DS.gold}
                        onPress={() => onUpdateFilter('status', s)}
                      />
                    ))}
                  </View>
                </ScrollView>
              </>
            )}

            {activeFilterTab === 'dept' && (
              <>
                <Text style={styles.filterGroupLabel}>DEPARTMENT</Text>
                <V n={6} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.pillRow}>
                    {metadata.departments.map((d: string) => (
                      <FilterPill
                        key={d}
                        label={d.toUpperCase().slice(0, 14)}
                        active={filters.department === d}
                        accent={DS.cobalt}
                        onPress={() => onUpdateFilter('department', d)}
                      />
                    ))}
                  </View>
                </ScrollView>
                <V n={8} />
                <Text style={styles.filterGroupLabel}>COUNTRY</Text>
                <V n={6} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.pillRow}>
                    {metadata.countries.map((c: string) => (
                      <FilterPill
                        key={c}
                        label={c.toUpperCase().slice(0, 12)}
                        active={filters.country === c}
                        accent={DS.teal}
                        onPress={() => onUpdateFilter('country', c)}
                      />
                    ))}
                  </View>
                </ScrollView>
              </>
            )}

            {activeFilterTab === 'method' && (
              <>
                <Text style={styles.filterGroupLabel}>PUNCH METHOD</Text>
                <V n={6} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.pillRow}>
                    {metadata.punchMethods.map((m: string) => (
                      <FilterPill
                        key={m}
                        label={(PUNCH_ICON[m] ?? '◇') + ' ' + m.toUpperCase()}
                        active={filters.punchMethod === m}
                        accent={DS.amber}
                        onPress={() => onUpdateFilter('punchMethod', m)}
                      />
                    ))}
                  </View>
                </ScrollView>
                <V n={8} />
                <Text style={styles.filterGroupLabel}>CONTRACT TYPE</Text>
                <V n={6} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.pillRow}>
                    {metadata.contractTypes.map((c: string) => (
                      <FilterPill
                        key={c}
                        label={c.toUpperCase()}
                        active={filters.contractType === c}
                        accent={DS.violet}
                        onPress={() => onUpdateFilter('contractType', c)}
                      />
                    ))}
                  </View>
                </ScrollView>
              </>
            )}

            {activeFilterTab === 'fraud' && (
              <>
                <Text style={styles.filterGroupLabel}>FRAUD RISK LEVEL</Text>
                <V n={6} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.pillRow}>
                    {metadata.fraudRisks.map((r: string) => (
                      <FilterPill
                        key={r}
                        label={r === 'All' ? 'ALL RISK' : r.toUpperCase()}
                        active={filters.fraudRisk === r}
                        accent={r === 'Blocked' ? DS.ruby : r === 'Suspicious' ? DS.amber : r === 'Clean' ? DS.phosphor : DS.fog}
                        onPress={() => onUpdateFilter('fraudRisk' as keyof SearchFilters, r)}
                      />
                    ))}
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </Animated.View>
      )}

      {/* ── Table Header ── */}
      <View style={styles.tableHead}>
        <ColHead label="EMPLOYEE" sortKey="name" currentSort={sortBy} asc={sortAsc} onSort={onToggleSort} flex={isMobile ? 1 : 1.8} />
        {!isMobile && (
          <ColHead label="DEPT" sortKey="department" currentSort={sortBy} asc={sortAsc} onSort={onToggleSort} flex={1} />
        )}
        {!isMobile && !isTablet && (
          <>
            <ColHead label="CLOCK IN" sortKey="clockIn" currentSort={sortBy} asc={sortAsc} onSort={onToggleSort} flex={0.8} align="center" />
            <ColHead label="BIO" sortKey="biometricScore" currentSort={sortBy} asc={sortAsc} onSort={onToggleSort} flex={0.7} align="center" />
          </>
        )}
        {!isMobile && (
          <ColHead label="FRAUD" sortKey="fraudScore" currentSort={sortBy} asc={sortAsc} onSort={onToggleSort} flex={0.6} align="center" />
        )}
        <ColHead label="STATUS" sortKey="status" currentSort={sortBy} asc={sortAsc} onSort={onToggleSort} flex={isMobile ? 0.8 : 1} align="right" />
      </View>

      {/* ── Employee List ── */}
      <FlatList
        data={pagedEmployees}
        keyExtractor={keyExtractor}
        renderItem={renderEmployeeRow}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        bounces={false}
        initialNumToRender={15}
        maxToRenderPerBatch={10}
        windowSize={5}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>◎</Text>
            <V n={12} />
            <Text style={styles.emptyTitle}>NO RECORDS FOUND</Text>
            <V n={6} />
            <Text style={styles.emptySub}>Adjust filters or search query</Text>
            {hasActiveFilters && (
              <>
                <V n={14} />
                <TouchableOpacity style={styles.emptyBtn} onPress={onResetFilters} activeOpacity={0.75}>
                  <Text style={styles.emptyBtnText}>CLEAR ALL FILTERS</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        }
      />

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, page <= 1 && styles.pageBtnDisabled]}
            onPress={() => onPageChange(page - 1)}
            disabled={page <= 1}
            activeOpacity={0.75}
          >
            <Text style={styles.pageBtnText}>◀ PREV</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>
            PAGE {page} / {totalPages}
          </Text>
          <TouchableOpacity
            style={[styles.pageBtn, page >= totalPages && styles.pageBtnDisabled]}
            onPress={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            activeOpacity={0.75}
          >
            <Text style={styles.pageBtnText}>NEXT ▶</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Footer ── */}
      <View style={styles.footer}>
        <Text style={styles.footerLeft}>
          SHOWING{' '}
          <Text style={{ color: DS.gold }}>{filteredCount}</Text>
          {filteredCount !== totalCount ? ` / ${totalCount} TOTAL` : ' STAFF'}
        </Text>
        <Text style={styles.footerRight}>
          SYNC · <Text style={{ color: DS.phosphor }}>BIOMETRIC + GPS</Text>
          {' '}· {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: DS.obsidian },

  // KPI
  kpiScroll: { flexGrow: 0, borderBottomWidth: 1, borderBottomColor: DS.wire },
  kpiRow: { flexDirection: 'row' },
  kpiCell: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    borderTopWidth: 2,
    borderRightWidth: 1,
    borderRightColor: DS.wire,
    backgroundColor: DS.abyss,
  },
  kpiHeader: { flexDirection: 'row', alignItems: 'center' },
  kpiIcon: { fontSize: DS.sm, fontWeight: '900' },
  kpiLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.smoke, letterSpacing: 1.5 },
  kpiValue: { fontSize: DS.xxl, fontWeight: '900', letterSpacing: -1 },
  kpiSub: { fontSize: DS.xxxs, fontWeight: '700', color: DS.fog, letterSpacing: 0.5 },

  // Dept panel
  deptPanel: { backgroundColor: DS.abyss, borderBottomWidth: 1, borderBottomColor: DS.wire },
  deptPanelHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: DS.steel, borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 9,
  },
  deptPanelTitle: { fontSize: DS.xs, fontWeight: '900', color: DS.gold, letterSpacing: 1.5 },
  deptPanelToggle: { fontSize: DS.xs, color: DS.silver, fontWeight: '900' },
  deptGrid: { paddingHorizontal: 16, paddingVertical: 10 },
  deptDesktopGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  deptDesktopCell: { width: '50%' },
  deptBar: { flexDirection: 'row', alignItems: 'center', height: 30 },
  deptName: { width: 94, fontSize: DS.xs, fontWeight: '700', color: DS.cloud },
  deptBarTrack: { flex: 1, height: 3, backgroundColor: DS.grid, marginLeft: 8, marginRight: 6 },
  deptBarFill: { height: '100%' },
  deptRate: { width: 36, fontSize: DS.xs, fontWeight: '900', textAlign: 'right' },
  deptCount: { width: 34, fontSize: DS.xxxs, fontWeight: '700', color: DS.fog, textAlign: 'right', marginLeft: 4 },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.steel,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  searchWrap: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.grid, borderWidth: 1, borderColor: DS.wire,
    height: 38, paddingHorizontal: 10,
  },
  searchIcon: { fontSize: DS.lg, color: DS.silver, lineHeight: 20 },
  searchInput: {
    flex: 1, fontSize: DS.sm, color: DS.ghost, fontWeight: '500',
    paddingHorizontal: 8, paddingVertical: 0, height: 38,
  },
  clearX: { fontSize: DS.sm, color: DS.silver, fontWeight: '900' },
  filterBtn: {
    height: 38, paddingHorizontal: 12, backgroundColor: DS.grid,
    borderWidth: 1, borderColor: DS.wire, alignItems: 'center', justifyContent: 'center',
  },
  filterBtnActive: { borderColor: DS.gold, backgroundColor: DS.goldBg2 },
  filterBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.silver, letterSpacing: 0.8 },
  exportBtn: {
    height: 38, paddingHorizontal: 12, backgroundColor: DS.cobaltBg,
    borderWidth: 1, borderColor: DS.cobalt + '60', alignItems: 'center', justifyContent: 'center',
  },
  exportBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.cobalt, letterSpacing: 0.8 },

  // Filter panel
  filterPanel: { backgroundColor: DS.steel, borderBottomWidth: 1, borderBottomColor: DS.wire },
  filterTabRow: {
    flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: DS.wire,
    backgroundColor: DS.abyss,
  },
  filterTab: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  filterTabActive: { borderBottomColor: DS.gold },
  filterTabText: { fontSize: DS.xs, fontWeight: '900', color: DS.smoke, letterSpacing: 1 },
  filterPanelInner: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12 },
  filterGroupLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 2 },
  pillRow: { flexDirection: 'row', alignItems: 'center' },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    height: 26, paddingHorizontal: 10,
    borderWidth: 1, borderColor: DS.wire, backgroundColor: DS.grid,
    marginRight: 6,
  },
  pillDot: { width: 4, height: 4 },
  pillText: { fontSize: DS.xs, fontWeight: '700', color: DS.silver },
  resetBtn: {
    marginLeft: 'auto', paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: DS.rubyBg, borderLeftWidth: 1, borderLeftColor: DS.ruby + '40',
  },
  resetBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.ruby, letterSpacing: 0.5 },

  // Table head
  tableHead: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.steel, borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  th: { flexDirection: 'row', alignItems: 'center' },
  thText: { fontSize: DS.xs, fontWeight: '900', color: DS.fog, letterSpacing: 0.8 },

  list: { flex: 1 },

  // Employee row
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.abyss, paddingHorizontal: 16, paddingVertical: 11,
    position: 'relative',
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: DS.grid },
  rowFraudStripe: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 2 },

  avatar: {
    width: 38, height: 38,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, flexShrink: 0,
  },
  avatarText: { fontSize: DS.sm, fontWeight: '900', letterSpacing: 0.3 },

  empName: { fontSize: DS.sm, fontWeight: '900', color: DS.ghost, letterSpacing: 0.2 },
  empMetaRow: { flexDirection: 'row', alignItems: 'center' },
  empId: { fontSize: DS.xs, fontWeight: '700', color: DS.cobalt, fontFamily: DS.mono },
  metaDot: { color: DS.wire, fontSize: DS.xs },
  empRole: { fontSize: DS.xs, fontWeight: '600', color: DS.silver, flex: 1 },

  colVal: { fontSize: DS.sm, fontWeight: '800', color: DS.cloud },
  colSub: { fontSize: DS.xxxs, fontWeight: '700', color: DS.fog, letterSpacing: 0.5 },

  statusTag: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1,
    paddingHorizontal: 6, paddingVertical: 4, minWidth: 66, justifyContent: 'center',
  },
  statusDot: { width: 5, height: 5 },
  statusText: { fontSize: DS.xs, fontWeight: '900', letterSpacing: 0.3, marginLeft: 4 },

  // Pagination
  pagination: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: DS.abyss, borderTopWidth: 1, borderTopColor: DS.wire,
    paddingVertical: 10,
  },
  pageBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: DS.grid, borderWidth: 1, borderColor: DS.wire,
  },
  pageBtnDisabled: { opacity: 0.3 },
  pageBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.silver, letterSpacing: 0.8 },
  pageInfo: { fontSize: DS.xs, fontWeight: '700', color: DS.silver, marginHorizontal: 18, letterSpacing: 0.5 },

  // Empty
  emptyState: { alignItems: 'center', paddingTop: 72 },
  emptyIcon: { fontSize: 44, color: DS.wire },
  emptyTitle: { fontSize: DS.md, fontWeight: '900', color: DS.silver, letterSpacing: 2 },
  emptySub: { fontSize: DS.sm, fontWeight: '500', color: DS.fog },
  emptyBtn: { borderWidth: 1, borderColor: DS.cobalt + '80', paddingHorizontal: 18, paddingVertical: 8 },
  emptyBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.cobalt, letterSpacing: 1 },

  // Footer
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: DS.steel, borderTopWidth: 1, borderTopColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 8,
  },
  footerLeft: { fontSize: DS.xs, fontWeight: '700', color: DS.silver, letterSpacing: 0.3 },
  footerRight: { fontSize: DS.xs, fontWeight: '500', color: DS.fog },
});