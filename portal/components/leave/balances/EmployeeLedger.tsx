import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import type { Employee, LeaveBalance } from '../types';
import { calculateEntitlement, getCountryPolicy, getRemainingDays } from '../utils/leaveLogic';
import { usePortalTheme } from '@portal/context/theme';

// ─── Types ────────────────────────────────────────────────────────────────────

type StatusType = 'Active' | 'Probation' | 'Notice';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function computeRow(employee: Employee, balance: LeaveBalance) {
  const entitlement = calculateEntitlement(employee.countryCode, employee.tenure, 'annual');
  const annualTotal = entitlement + balance.carryForward;
  const annualLeft  = getRemainingDays(employee, balance, 'annual');
  const annualUsed  = annualTotal - annualLeft;
  const medicalLeft = getRemainingDays(employee, balance, 'medical');
  const unpaidLeft  = getRemainingDays(employee, balance, 'unpaid');
  const policy      = getCountryPolicy(employee.countryCode);
  return { annualTotal, annualLeft, annualUsed, medicalLeft, unpaidLeft, policy };
}

// ─── Breakpoints (col-md-8 context ~800px max) ───────────────────────────────
// < 480  → mobile  (single-col card stack)
// 480–719 → compact (2-col card grid)
// ≥ 720  → table   (dense inline table, no horizontal scroll needed)

type Breakpoint = 'mobile' | 'compact' | 'table';

function getBreakpoint(width: number): Breakpoint {
  if (width < 480) return 'mobile';
  if (width < 720) return 'compact';
  return 'table';
}

// ─── StatusDot ───────────────────────────────────────────────────────────────

const STATUS_MAP: Record<StatusType, { dot: string; label: string; glow: string }> = {
  Active:    { dot: '#10b981', label: 'Active',    glow: '#10b98133' },
  Probation: { dot: '#f59e0b', label: 'Probation', glow: '#f59e0b33' },
  Notice:    { dot: '#6b7280', label: 'Notice',    glow: '#6b728033' },
};

function StatusDot({ status }: { status: StatusType }) {
  const { dot, label, glow } = STATUS_MAP[status] ?? STATUS_MAP.Notice;
  return (
    <View style={s.statusRow}>
      <View style={[s.dotGlow, { backgroundColor: glow }]}>
        <View style={[s.dot, { backgroundColor: dot }]} />
      </View>
      <Text style={[s.statusText, { fontWeight: '700' }]}>{label}</Text>
    </View>
  );
}

// ─── MiniBar ─────────────────────────────────────────────────────────────────

function MiniBar({ pct, color }: { pct: number; color: string }) {
  return (
    <View style={s.barBg}>
      <View style={[s.barFill, { width: `${Math.min(pct, 100)}%` as any, backgroundColor: color }]} />
    </View>
  );
}

// ─── MobileCard (< 480px, full-width) ────────────────────────────────────────

function MobileCard({
  employee,
  balance,
  colors,
}: {
  employee: Employee;
  balance: LeaveBalance;
  colors: any;
}) {
  const { annualTotal, annualLeft, annualUsed, medicalLeft, unpaidLeft, policy } =
    computeRow(employee, balance);
  const pct = annualTotal > 0 ? Math.round((annualUsed / annualTotal) * 100) : 0;

  return (
    <View style={[s.card, { borderColor: colors.border, backgroundColor: colors.bgCard }]}>
      {/* Card head */}
      <View style={[s.cardHead, { borderBottomColor: colors.border }]}>
        <View style={s.cardHeadLeft}>
          <Text style={[s.cardName, { color: colors.textPrimary }]} numberOfLines={1}>
            {employee.name}
          </Text>
          <Text style={[s.cardRole, { color: colors.textMuted }]} numberOfLines={1}>
            {employee.department} · {employee.designation}
          </Text>
        </View>
        <View style={s.cardHeadRight}>
          <Text style={[s.countryPill, { color: colors.textMuted, borderColor: colors.border }]}>
            {policy.code}
          </Text>
          <StatusDot status={employee.status as StatusType} />
        </View>
      </View>

      {/* Metrics row */}
      <View style={s.cardBody}>
        <View style={s.metricsRow}>
          <View style={s.metric}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>Annual</Text>
            <Text style={[s.metricVal, { color: colors.gold }]}>
              {annualLeft}
              <Text style={[s.metricSub, { color: colors.textMuted }]}>/{annualTotal}</Text>
            </Text>
            <MiniBar pct={pct} color={colors.gold} />
          </View>
          <View style={s.metric}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>Medical</Text>
            <Text style={[s.metricVal, { color: colors.emerald }]}>{medicalLeft}</Text>
          </View>
          <View style={s.metric}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>Unpaid</Text>
            <Text style={[s.metricVal, { color: colors.ruby }]}>{unpaidLeft}</Text>
          </View>
          <View style={s.metric}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>Carry</Text>
            <Text style={[s.metricVal, { color: colors.sapphire }]}>
              {balance.carryForward}
              <Text style={[s.metricSub, { color: colors.textMuted }]}>d</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── CompactCard (480–719px, 2-col grid) ─────────────────────────────────────

function CompactCard({
  employee,
  balance,
  colors,
}: {
  employee: Employee;
  balance: LeaveBalance;
  colors: any;
}) {
  const { annualTotal, annualLeft, annualUsed, medicalLeft, unpaidLeft, policy } =
    computeRow(employee, balance);
  const pct = annualTotal > 0 ? Math.round((annualUsed / annualTotal) * 100) : 0;

  const metrics = [
    { label: 'Annual',  val: `${annualLeft}/${annualTotal}`, color: colors.gold },
    { label: 'Medical', val: String(medicalLeft),             color: colors.emerald },
    { label: 'Unpaid',  val: String(unpaidLeft),              color: colors.ruby },
    { label: 'Carry',   val: `${balance.carryForward}d`,      color: colors.sapphire },
  ];

  return (
    <View style={[s.compactCard, { borderColor: colors.border, backgroundColor: colors.bgCard }]}>
      <Text style={[s.cardName, { color: colors.textPrimary }]} numberOfLines={1}>
        {employee.name}
      </Text>
      <Text style={[s.cardRole, { color: colors.textMuted }]} numberOfLines={1}>
        {employee.designation}
      </Text>
      <View style={s.compactMeta}>
        <Text style={[s.countryPill, { color: colors.textMuted, borderColor: colors.border }]}>
          {policy.code}
        </Text>
        <StatusDot status={employee.status as StatusType} />
      </View>
      <View style={[s.divider, { backgroundColor: colors.border }]} />
      <View style={s.compactMetrics}>
        {metrics.map(({ label, val, color }) => (
          <View key={label} style={s.compactMetric}>
            <Text style={[s.metricLabel, { color: colors.textMuted }]}>{label}</Text>
            <Text style={[s.compactMetricVal, { color }]}>{val}</Text>
          </View>
        ))}
      </View>
      <MiniBar pct={pct} color={colors.gold} />
    </View>
  );
}

// ─── TableRow (≥ 720px) ───────────────────────────────────────────────────────

function TableRow({
  employee,
  balance,
  colors,
  showCarry,
}: {
  employee: Employee;
  balance: LeaveBalance;
  colors: any;
  showCarry: boolean;
}) {
  const { annualTotal, annualLeft, annualUsed, medicalLeft, unpaidLeft, policy } =
    computeRow(employee, balance);
  const pct = annualTotal > 0 ? Math.round((annualUsed / annualTotal) * 100) : 0;

  return (
    <View style={[s.tr, { borderBottomColor: colors.border }]}>
      <View style={s.tdEmp}>
        <Text style={[s.tdName, { color: colors.textPrimary }]} numberOfLines={1}>
          {employee.name}
        </Text>
        <Text style={[s.tdRole, { color: colors.textMuted }]} numberOfLines={1}>
          {employee.department} · {employee.designation}
        </Text>
      </View>

      <View style={s.tdCountry}>
        <Text style={[s.countryPill, { color: colors.textMuted, borderColor: colors.border }]}>
          {policy.code}
        </Text>
      </View>

      <View style={s.tdStatus}>
        <StatusDot status={employee.status as StatusType} />
      </View>

      <View style={s.tdAnnual}>
        <Text style={[s.numVal, { color: colors.gold }]}>
          {annualLeft}
          <Text style={[s.numSub, { color: colors.textMuted }]}>/{annualTotal}</Text>
        </Text>
        <MiniBar pct={pct} color={colors.gold} />
      </View>

      <View style={s.tdGroup}>
        <View style={s.tdNum}>
          <Text style={[s.numVal, { color: colors.emerald }]}>{medicalLeft}</Text>
        </View>

        <View style={s.tdNum}>
          <Text style={[s.numVal, { color: colors.ruby }]}>{unpaidLeft}</Text>
        </View>

        {showCarry && (
          <View style={s.tdNum}>
            <Text style={[s.numVal, { color: colors.sapphire }]}>
              {balance.carryForward}
              <Text style={[s.numSub, { color: colors.textMuted }]}>d</Text>
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ─── EmployeeLedger ───────────────────────────────────────────────────────────

export default function EmployeeLedger({
  employees,
  balances,
}: {
  employees: Employee[];
  balances: LeaveBalance[];
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const { width }                     = useWindowDimensions();
  const bp                            = getBreakpoint(width);
  const [query, setQuery]             = useState('');
  const [dept, setDept]               = useState('All');
  const [isDeptOpen, setIsDeptOpen]   = useState(false);
  const [deptSearch, setDeptSearch]   = useState('');

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(employees.map(e => e.department)))],
    [employees],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter(emp => {
      const matchDept   = dept === 'All' || emp.department === dept;
      const matchSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.countryCode.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q) ||
        emp.status.toLowerCase().includes(q);
      return matchDept && matchSearch;
    });
  }, [employees, query, dept]);

  const stats = useMemo(() => ({
    total:   rows.length,
    active:    rows.filter(e => e.status === 'Active').length,
    probation: rows.filter(e => e.status === 'Probation').length,
  }), [rows]);

  return (
    <View
      style={[
        s.panel,
        {
          backgroundColor: colors.bgCard,
          borderColor:     colors.border,
          borderRadius:    radiusSm,
          ...shadows.sm,
        },
      ]}
    >
      {/* ── Header ── */}
      <View style={[s.header, { borderBottomColor: colors.border }]}>
        <View style={s.headerLeft}>
          <Text style={[s.title, { color: colors.textPrimary }]}>Employee Ledger</Text>
          <View style={s.statsInline}>
            <Text style={[s.statText, { color: colors.textMuted }]}>{stats.total} total</Text>
            <Text style={[s.statText, { color: colors.emerald }]}>{stats.active} active</Text>
            <Text style={[s.statText, { color: colors.gold }]}>{stats.probation} on probation</Text>
          </View>
        </View>
        <View style={[s.searchBox, { borderColor: colors.border, backgroundColor: colors.bgHover }]}>
          <Text style={[s.searchGlyph, { color: colors.textMuted }]}>⌕</Text>
          <TextInput
            style={[s.searchInput, { color: colors.textPrimary }]}
            placeholder="Search…"
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </View>

      {/* ── Dept filter dropdown ── */}
      <View style={[s.filterWrapper, { borderBottomColor: colors.border }]}>
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => setIsDeptOpen(!isDeptOpen)}
          style={[s.deptSelect, { backgroundColor: colors.bgHover, borderColor: colors.border }]}
        >
          <View style={s.deptSelectLeft}>
            <Text style={[s.deptSelectLabel, { color: colors.textMuted }]}>Filter by Department</Text>
            <Text style={[s.deptSelectedValue, { color: colors.textPrimary }]}>{dept}</Text>
          </View>
          <Text style={[s.deptArrow, { color: colors.textMuted }]}>{isDeptOpen ? '▲' : '▼'}</Text>
        </TouchableOpacity>

        {isDeptOpen && (
          <View style={[s.deptDropdown, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <View style={[s.deptSearchWrapper, { borderBottomColor: colors.border }]}>
              <TextInput
                style={[s.deptSearchInput, { color: colors.textPrimary }]}
                placeholder="Search department…"
                placeholderTextColor={colors.textMuted}
                value={deptSearch}
                onChangeText={setDeptSearch}
                autoFocus={true}
              />
            </View>
            <ScrollView style={{ maxHeight: 220 }} showsVerticalScrollIndicator={true}>
              {departments
                .filter(d => d.toLowerCase().includes(deptSearch.toLowerCase()))
                .map(d => {
                  const active = dept === d;
                  const count = d === 'All' 
                    ? employees.length 
                    : employees.filter(e => e.department === d).length;
                  
                  return (
                    <TouchableOpacity
                      key={d}
                      activeOpacity={0.7}
                      onPress={() => {
                        setDept(d);
                        setIsDeptOpen(false);
                        setDeptSearch('');
                      }}
                      style={[
                        s.deptOption,
                        {
                          borderBottomColor: colors.border,
                          backgroundColor: active ? `${colors.gold}15` : 'transparent',
                        },
                      ]}
                    >
                      <Text style={[s.deptOptionTxt, { color: active ? colors.gold : colors.textPrimary }]}>
                        {d}
                      </Text>
                      <View style={[s.deptOptionBadge, { backgroundColor: active ? colors.gold : colors.bgHover }]}>
                        <Text style={[s.deptOptionCount, { color: active ? colors.bgCard : colors.textMuted }]}>
                          {count}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>
          </View>
        )}
      </View>

      {/* ── Mobile: single-col cards ── */}
      {bp === 'mobile' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.cardList}>
          {rows.map(emp => (
            <MobileCard
              key={emp.id}
              employee={emp}
              balance={balances.find(b => b.employeeId === emp.id) ?? balances[0]}
              colors={colors}
            />
          ))}
          {rows.length === 0 && (
            <Text style={[s.empty, { color: colors.textMuted }]}>No results.</Text>
          )}
        </ScrollView>
      )}

      {/* ── Compact: 2-col card grid ── */}
      {bp === 'compact' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.compactGrid}>
          {rows.map(emp => (
            <CompactCard
              key={emp.id}
              employee={emp}
              balance={balances.find(b => b.employeeId === emp.id) ?? balances[0]}
              colors={colors}
            />
          ))}
          {rows.length === 0 && (
            <Text style={[s.empty, { color: colors.textMuted }]}>No results.</Text>
          )}
        </ScrollView>
      )}

      {/* ── Table: ≥ 720px ── */}
      {bp === 'table' && (
        <View style={s.tableWrapper}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* thead */}
            <View
              style={[
                s.tr,
                s.thead,
                { backgroundColor: colors.bgHover, borderBottomColor: colors.border },
              ]}
            >
              <Text style={[s.th, s.tdEmp,     { color: colors.textMuted }]}>Employee Details</Text>
              <Text style={[s.th, s.tdCountry, { color: colors.textMuted }]}>Region</Text>
              <Text style={[s.th, s.tdStatus,  { color: colors.textMuted }]}>Status</Text>
              <Text style={[s.th, s.tdAnnual,  { color: colors.textMuted }]}>Annual Leave</Text>
              <View style={s.tdGroup}>
                <Text style={[s.th, s.tdNum,     { color: colors.textMuted }]}>Med</Text>
                <Text style={[s.th, s.tdNum,     { color: colors.textMuted }]}>Unpaid</Text>
                {width >= 860 && (
                  <Text style={[s.th, s.tdNum, { color: colors.textMuted }]}>Carry</Text>
                )}
              </View>
            </View>

            {/* tbody */}
            <View style={s.tbody}>
              {rows.map(emp => (
                <TableRow
                  key={emp.id}
                  employee={emp}
                  balance={balances.find(b => b.employeeId === emp.id) ?? balances[0]}
                  colors={colors}
                  showCarry={width >= 860}
                />
              ))}
              {rows.length === 0 && (
                <View style={s.emptyContainer}>
                  <Text style={[s.empty, { color: colors.textMuted }]}>No employees found matching your criteria.</Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Panel
  panel: {
    flex: 1,
    borderWidth: 1,
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
    gap: 8,
    flexWrap: 'wrap',
  },
  headerLeft: { gap: 1 },
  title: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: 'rgba(0,0,0,0.87)',
  },
  statsInline: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 3,
  },
  statText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  // Search
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
    minWidth: 140,
    maxWidth: 220,
    shadowColor: 'rgba(0,0,0,0.04)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
  },
  searchGlyph: { fontSize: 15 },
  searchInput: {
    flex: 1,
    fontSize: 11,
    paddingVertical: 0,
    color: 'rgba(0,0,0,0.87)',
  },

  // Filters
  filterWrapper: {
    borderBottomWidth: 1,
    zIndex: 100, // Ensure dropdown floats over table
  },
  deptSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    margin: 10,
    borderRadius: 8,
  },
  deptSelectLeft: {
    gap: 1,
  },
  deptSelectLabel: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  deptSelectedValue: {
    fontSize: 12,
    fontWeight: '900',
  },
  deptArrow: {
    fontSize: 9,
  },
  deptDropdown: {
    position: 'absolute',
    top: 50, // Fixed offset from top of filterWrapper
    left: 12,
    right: 12,
    zIndex: 9999,
    borderWidth: 1,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 20,
  },
  deptSearchWrapper: {
    padding: 8,
    borderBottomWidth: 1,
  },
  deptSearchInput: {
    fontSize: 11,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 4,
  },
  deptOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  deptOptionTxt: {
    fontSize: 11,
    fontWeight: '800',
    flex: 1,
  },
  deptOptionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  deptOptionCount: {
    fontSize: 9,
    fontWeight: '900',
  },

  // Status
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dotGlow: {
    width: 12,
    height: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    shadowColor: 'rgba(0,0,0,0.2)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 1.5,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.65)',
    letterSpacing: 0.3,
  },

  // Country pill
  countryPill: {
    fontSize: 9,
    fontWeight: '700',
    borderWidth: 1.2,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },

  // Mini bar
  barBg: {
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
    marginTop: 4,
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
    shadowColor: 'rgba(0,0,0,0.15)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },

  // Mobile card
  cardList: {
    padding: 10,
    gap: 8,
  },
  card: {
    borderWidth: 0.8,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: 'rgba(0,0,0,0.08)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  cardHeadLeft: {
    flex: 1,
    gap: 2,
    paddingRight: 10,
  },
  cardHeadRight: {
    alignItems: 'flex-end',
    gap: 5,
  },
  cardName: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: -0.15,
    color: 'rgba(0,0,0,0.87)',
  },
  cardRole: {
    fontSize: 9,
    fontWeight: '500',
    color: 'rgba(0,0,0,0.55)',
    letterSpacing: 0.2,
  },
  cardBody: {
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  metric: {
    flex: 1,
    gap: 2,
  },
  metricLabel: {
    fontSize: 8,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: 'rgba(0,0,0,0.55)',
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
    color: 'rgba(0,0,0,0.87)',
  },
  metricSub: {
    fontSize: 10,
    fontWeight: '400',
  },

  // Compact card (2-col)
  compactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    gap: 8,
  },
  compactCard: {
    width: '48.5%',
    borderWidth: 0.8,
    borderRadius: 10,
    padding: 11,
    gap: 4,
    shadowColor: 'rgba(0,0,0,0.08)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  compactMeta: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    marginTop: 3,
  },
  divider: {
    height: 1,
    marginVertical: 6,
    opacity: 0.3,
  },
  compactMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  compactMetric: {
    alignItems: 'center',
    gap: 2,
  },
  compactMetricVal: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: 'rgba(0,0,0,0.87)',
    letterSpacing: -0.3,
  },

  // Table
  tableWrapper: {
    flex: 1,
  },
  tbody: {
    flex: 1,
  },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  thead: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  th: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  tdGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tdEmp: {
    flex: 1,
    paddingVertical: 6,
    paddingRight: 6,
    gap: 0,
    minWidth: 120,
  },
  tdName: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: -0.15,
    color: 'rgba(0,0,0,0.87)',
  },
  tdRole: {
    fontSize: 9,
    fontWeight: '500',
    color: 'rgba(0,0,0,0.55)',
    letterSpacing: 0.2,
  },
  tdCountry: {
    width: 48,
    paddingVertical: 6,
    paddingRight: 4,
  },
  tdStatus: {
    width: 68,
    paddingVertical: 6,
    paddingRight: 4,
  },
  tdAnnual: {
    width: 80,
    paddingVertical: 6,
    paddingRight: 6,
    alignItems: 'flex-end',
  },
  tdNum: {
    width: 48,
    paddingVertical: 6,
    paddingRight: 4,
    alignItems: 'flex-end',
  },
  numVal: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    color: 'rgba(0,0,0,0.87)',
    letterSpacing: -0.3,
  },
  numSub: {
    fontSize: 9,
    fontWeight: '400',
  },

  // Empty
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.2,
    opacity: 0.7,
  },
});