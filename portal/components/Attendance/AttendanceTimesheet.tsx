// ─────────────────────────────────────────────────────────────────────────────
// AttendanceTimesheet.tsx — Daily Timesheet v3
// Clock-in/out · Hours · Biometric · GPS · Fraud · Export
// Responsive: Web / Android / iOS · Dark Industrial
// NO padding · NO margin · NO gap · NO borderRadius
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, Platform, useWindowDimensions, FlatList,
} from 'react-native';
import { DS, MOCK_TIMESHEET, TimesheetEntry, PunchMethod } from '../../../src/types/attendance';

const V = ({ n }: { n: number }) => <View style={{ height: n }} />;
const H = ({ n }: { n: number }) => <View style={{ width: n }} />;

// ─── Status color config ──────────────────────────────────────────────────────
const STATUS_CFG: Record<string, { color: string; bg: string }> = {
  Normal: { color: DS.phosphor, bg: DS.phosphBg },
  Late: { color: DS.ruby, bg: DS.rubyBg },
  Absent: { color: DS.fog, bg: DS.grid },
  Overtime: { color: DS.amber, bg: DS.amberBg },
  'Half Day': { color: DS.violet, bg: DS.violetBg },
};

const PUNCH_ICON: Record<string, string> = {
  GPS: '◎', Biometric: '◈', 'Face ID': '◉', PIN: '◆', QR: '◻', Manual: '◇',
};

// ─── Animated Hours Bar ───────────────────────────────────────────────────────
function HoursBar({ hours, maxHours = 12 }: { hours: number; maxHours?: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  const pct = Math.min(hours / maxHours, 1);
  const color = hours > 9 ? DS.amber : hours >= 8 ? DS.phosphor : hours > 0 ? DS.cobalt : DS.wire;

  useEffect(() => {
    Animated.timing(anim, { toValue: pct, duration: 700, useNativeDriver: false }).start();
  }, [hours]);

  return (
    <View style={styles.hoursBarTrack}>
      <Animated.View style={[styles.hoursBarFill, {
        width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        backgroundColor: color,
      }]} />
    </View>
  );
}

// ─── KPI Cell ─────────────────────────────────────────────────────────────────
function KpiCell({ label, value, accent, sub }: {
  label: string; value: string | number; accent: string; sub?: string;
}) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 6 }).start();
  }, [value]);
  return (
    <View style={[styles.kpiCell, { borderTopColor: accent }]}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Animated.Text style={[styles.kpiValue, { color: accent, transform: [{ scale: scaleAnim }] }]}>
        {value}
      </Animated.Text>
      {sub ? <Text style={styles.kpiSub}>{sub}</Text> : null}
    </View>
  );
}

// ─── Verification Icon ────────────────────────────────────────────────────────
function VerifyIcon({ verified, label }: { verified: boolean; label: string }) {
  return (
    <View style={styles.verifyIcon}>
      <View style={[styles.verifyDot, { backgroundColor: verified ? DS.phosphor : DS.wire }]} />
      <H n={3} />
      <Text style={[styles.verifyLabel, { color: verified ? DS.phosphor : DS.fog }]}>{label}</Text>
    </View>
  );
}

// ─── Timesheet Row ────────────────────────────────────────────────────────────
function TimesheetRow({ entry, isMobile, isTablet, isLast, onSelect, isSelected }: {
  entry: TimesheetEntry;
  isMobile: boolean;
  isTablet: boolean;
  isLast: boolean;
  onSelect: (id: string) => void;
  isSelected: boolean;
}) {
  const sc = STATUS_CFG[entry.status] ?? { color: DS.silver, bg: DS.grid };
  const fraudColor = (entry.fraudScore ?? 0) > 50 ? DS.ruby : (entry.fraudScore ?? 0) > 20 ? DS.amber : DS.fog;
  const initials = entry.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const isAbsent = entry.status === 'Absent';

  return (
    <TouchableOpacity
      style={[
        styles.row,
        !isLast && styles.rowBorder,
        isSelected && styles.rowSelected,
        isAbsent && { backgroundColor: DS.rubyBg },
      ]}
      onPress={() => onSelect(entry.id)}
      activeOpacity={0.75}
    >
      {/* Left accent stripe */}
      <View style={[styles.rowStripe, { backgroundColor: sc.color }]} />

      {/* Avatar */}
      <View style={[styles.avatar, { borderColor: sc.color + '50', backgroundColor: sc.bg }]}>
        <Text style={[styles.avatarText, { color: sc.color }]}>{initials}</Text>
      </View>
      <H n={10} />

      {/* Name + dept */}
      <View style={{ flex: isMobile ? 1.5 : 2 }}>
        <Text style={styles.empName} numberOfLines={1}>{entry.name.toUpperCase()}</Text>
        <View style={styles.empSubRow}>
          <Text style={styles.empId}>{entry.id}</Text>
          {!isMobile && (
            <>
              <Text style={styles.metaDot}> · </Text>
              <Text style={styles.empDept} numberOfLines={1}>{entry.dept}</Text>
            </>
          )}
        </View>
      </View>

      {/* Clock In / Out */}
      <View style={{ alignItems: 'center', minWidth: isMobile ? 52 : 70 }}>
        <Text style={[styles.clockVal, isAbsent && { color: DS.fog }]}>
          {entry.clockIn}
        </Text>
        <Text style={styles.clockSub}>IN</Text>
      </View>

      {!isMobile && (
        <>
          <H n={8} />
          <View style={{ alignItems: 'center', minWidth: 70 }}>
            <Text style={[styles.clockVal, isAbsent && { color: DS.fog }]}>
              {entry.clockOut}
            </Text>
            <Text style={styles.clockSub}>OUT</Text>
          </View>
        </>
      )}

      <H n={8} />

      {/* Hours + bar */}
      <View style={{ flex: isMobile ? 0.6 : 0.8, alignItems: 'center' }}>
        <Text style={[styles.hoursVal, { color: entry.hours > 9 ? DS.amber : entry.hours > 0 ? DS.cloud : DS.fog }]}>
          {entry.hours > 0 ? entry.hours.toFixed(1) : '--'}
        </Text>
        <HoursBar hours={entry.hours} />
      </View>

      {/* Verification — tablet+ */}
      {!isMobile && (
        <>
          <H n={8} />
          <View style={{ alignItems: 'center', width: 72 }}>
            <VerifyIcon verified={entry.gpsVerified ?? false} label="GPS" />
            <V n={2} />
            <VerifyIcon verified={entry.biometricVerified ?? false} label="BIO" />
          </View>
        </>
      )}

      {/* Fraud — desktop */}
      {!isMobile && !isTablet && (
        <>
          <H n={8} />
          <View style={{ alignItems: 'center', width: 50 }}>
            <Text style={[styles.fraudVal, { color: fraudColor }]}>{entry.fraudScore ?? 0}</Text>
            <Text style={styles.fraudSub}>RISK</Text>
          </View>
        </>
      )}

      <H n={8} />

      {/* Status tag */}
      <View style={[styles.statusTag, { borderColor: sc.color + '50', backgroundColor: sc.bg }]}>
        <Text style={[styles.statusText, { color: sc.color }]}>
          {isMobile ? entry.status.toUpperCase().slice(0, 3) : entry.status.toUpperCase()}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────
function DetailPanel({ entry, onClose }: { entry: TimesheetEntry; onClose: () => void }) {
  const slideAnim = useRef(new Animated.Value(60)).current;
  const opacAnim = useRef(new Animated.Value(0)).current;
  const sc = STATUS_CFG[entry.status] ?? { color: DS.silver, bg: DS.grid };

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, speed: 22, bounciness: 4 }),
      Animated.timing(opacAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  }, []);

  const fraudColor = (entry.fraudScore ?? 0) > 50 ? DS.ruby : (entry.fraudScore ?? 0) > 20 ? DS.amber : DS.phosphor;

  return (
    <Animated.View style={[styles.detailPanel, { transform: [{ translateY: slideAnim }], opacity: opacAnim }]}>
      <View style={[styles.detailHeader, { borderLeftColor: sc.color }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.detailName}>{entry.name.toUpperCase()}</Text>
          <Text style={styles.detailSub}>{entry.id} · {entry.dept} · {entry.designation}</Text>
        </View>
        <TouchableOpacity onPress={onClose} activeOpacity={0.75} style={styles.detailClose}>
          <Text style={styles.detailCloseText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.detailGrid}>
          {[
            { label: 'CLOCK IN', value: entry.clockIn, accent: DS.phosphor },
            { label: 'CLOCK OUT', value: entry.clockOut, accent: DS.phosphor },
            { label: 'HOURS', value: `${entry.hours.toFixed(2)}h`, accent: DS.amber },
            { label: 'BREAK', value: entry.breakMinutes ? `${entry.breakMinutes}m` : '--', accent: DS.silver },
            { label: 'STATUS', value: entry.status, accent: sc.color },
            { label: 'PUNCH', value: entry.punchMethod ?? '--', accent: DS.cobalt },
            { label: 'FRAUD SCORE', value: String(entry.fraudScore ?? 0), accent: fraudColor },
            { label: 'HISTORY', value: entry.history, accent: DS.silver },
          ].map(cell => (
            <View key={cell.label} style={styles.detailCell}>
              <Text style={styles.detailCellLabel}>{cell.label}</Text>
              <Text style={[styles.detailCellVal, { color: cell.accent }]}>{cell.value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Verification strip */}
      <View style={styles.verifyStrip}>
        {[
          { label: 'GPS VERIFIED', ok: entry.gpsVerified ?? false },
          { label: 'BIOMETRIC VERIFIED', ok: entry.biometricVerified ?? false },
          { label: 'FRAUD CLEAN', ok: (entry.fraudScore ?? 0) <= 20 },
        ].map(v => (
          <View key={v.label} style={styles.verifyStripItem}>
            <View style={[styles.verifyStripDot, { backgroundColor: v.ok ? DS.phosphor : DS.ruby }]} />
            <H n={6} />
            <Text style={[styles.verifyStripLabel, { color: v.ok ? DS.phosphor : DS.ruby }]}>
              {v.ok ? '✓ ' : '✕ '}{v.label}
            </Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AttendanceTimesheet() {
  const { width: SW } = useWindowDimensions();
  const isMobile = SW < 600;
  const isTablet = SW >= 600 && SW < 1024;
  const isDesktop = SW >= 1024;

  const [entries] = useState<TimesheetEntry[]>(MOCK_TIMESHEET);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'hours' | 'name' | 'clockIn' | 'fraudScore'>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [dateLabel] = useState(() => {
    const d = new Date();
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  });

  const STATUSES = ['All', 'Normal', 'Late', 'Absent', 'Overtime', 'Half Day'];

  // Toggle sort
  const toggleSort = useCallback((key: typeof sortBy) => {
    setSortBy(prev => { if (prev === key) { setSortAsc(a => !a); return key; } setSortAsc(true); return key; });
  }, []);

  // Filter + sort
  const filtered = useMemo(() => {
    let result = entries.filter(e => {
      if (search) {
        const q = search.toLowerCase();
        if (!(e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.dept.toLowerCase().includes(q))) return false;
      }
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      return true;
    });
    result = [...result].sort((a, b) => {
      let av: any = a[sortBy] ?? 0;
      let bv: any = b[sortBy] ?? 0;
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return sortAsc ? cmp : -cmp;
    });
    return result;
  }, [entries, search, statusFilter, sortBy, sortAsc]);

  // KPI summary
  const summary = useMemo(() => {
    const present = filtered.filter(e => e.status !== 'Absent').length;
    const totalHrs = filtered.reduce((s, e) => s + e.hours, 0);
    const avgHrs = filtered.length ? totalHrs / filtered.length : 0;
    const overtime = filtered.filter(e => e.status === 'Overtime').length;
    const late = filtered.filter(e => e.status === 'Late').length;
    const fraudFlagged = filtered.filter(e => (e.fraudScore ?? 0) > 50).length;
    return { present, totalHrs, avgHrs, overtime, late, fraudFlagged };
  }, [filtered]);

  const selectedEntry = useMemo(() =>
    selectedId ? entries.find(e => e.id === selectedId) ?? null : null,
    [selectedId, entries]
  );

  const handleSelect = useCallback((id: string) => {
    setSelectedId(prev => prev === id ? null : id);
  }, []);

  const renderRow = useCallback(({ item, index }: { item: TimesheetEntry; index: number }) => (
    <TimesheetRow
      entry={item}
      isMobile={isMobile}
      isTablet={isTablet}
      isLast={index === filtered.length - 1}
      onSelect={handleSelect}
      isSelected={selectedId === item.id}
    />
  ), [isMobile, isTablet, filtered.length, handleSelect, selectedId]);

  return (
    <View style={styles.root}>

      {/* ── Date Header ── */}
      <View style={styles.dateHeader}>
        <View style={styles.dateAccent} />
        <View>
          <Text style={styles.dateLabel}>TODAY'S TIMESHEET</Text>
          <Text style={styles.dateValue}>{dateLabel.toUpperCase()}</Text>
        </View>
        <View style={styles.dateRight}>
          <View style={styles.liveIndicator}>
            <View style={[styles.liveDot, { backgroundColor: DS.phosphor }]} />
            <H n={5} />
            <Text style={styles.liveLabel}>LIVE</Text>
          </View>
        </View>
      </View>

      {/* ── KPI Strip ── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.kpiStrip} bounces={false}>
        <View style={styles.kpiRow}>
          <KpiCell label="PRESENT" value={summary.present} accent={DS.phosphor} />
          <KpiCell label="TOTAL HOURS" value={summary.totalHrs.toFixed(1)} accent={DS.gold} sub="TODAY" />
          <KpiCell label="AVG HOURS" value={summary.avgHrs.toFixed(1)} accent={DS.cobalt} />
          <KpiCell label="OVERTIME" value={summary.overtime} accent={DS.amber} />
          <KpiCell label="LATE" value={summary.late} accent={DS.ruby} />
          <KpiCell label="FRAUD ALERTS" value={summary.fraudFlagged} accent={DS.ruby} sub=">50 SCORE" />
        </View>
      </ScrollView>

      {/* ── Search + Filter ── */}
      <View style={styles.searchBar}>
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="SEARCH NAME · ID · DEPT"
            placeholderTextColor={DS.fog}
            returnKeyType="search"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} activeOpacity={0.7}>
              <Text style={styles.clearX}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Status filter ── */}
      <View style={styles.statusFilterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
          <View style={styles.statusPillRow}>
            {STATUSES.map(s => {
              const sc = STATUS_CFG[s] ?? { color: DS.silver, bg: DS.grid };
              const active = statusFilter === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[styles.statusPill, active && { borderColor: sc.color, backgroundColor: sc.bg }]}
                  onPress={() => setStatusFilter(s)}
                  activeOpacity={0.75}
                >
                  {active && <View style={[styles.pillDot, { backgroundColor: sc.color }]} />}
                  {active && <H n={4} />}
                  <Text style={[styles.statusPillText, active && { color: sc.color }]}>
                    {s === 'All' ? 'ALL STATUS' : s.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* ── Table Header ── */}
      <View style={styles.tableHead}>
        <View style={{ flex: isMobile ? 1.5 : 2 }}>
          <TouchableOpacity onPress={() => toggleSort('name')} activeOpacity={0.75}>
            <Text style={[styles.thText, sortBy === 'name' && { color: DS.gold }]}>
              EMPLOYEE{sortBy === 'name' ? (sortAsc ? ' ↑' : ' ↓') : ''}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ alignItems: 'center', minWidth: isMobile ? 52 : 70 }}>
          <TouchableOpacity onPress={() => toggleSort('clockIn')} activeOpacity={0.75}>
            <Text style={[styles.thText, sortBy === 'clockIn' && { color: DS.gold }]}>
              IN{sortBy === 'clockIn' ? (sortAsc ? ' ↑' : ' ↓') : ''}
            </Text>
          </TouchableOpacity>
        </View>
        {!isMobile && (
          <View style={{ alignItems: 'center', minWidth: 70 }}>
            <Text style={styles.thText}>OUT</Text>
          </View>
        )}
        <H n={8} />
        <View style={{ flex: isMobile ? 0.6 : 0.8, alignItems: 'center' }}>
          <TouchableOpacity onPress={() => toggleSort('hours')} activeOpacity={0.75}>
            <Text style={[styles.thText, sortBy === 'hours' && { color: DS.gold }]}>
              HRS{sortBy === 'hours' ? (sortAsc ? ' ↑' : ' ↓') : ''}
            </Text>
          </TouchableOpacity>
        </View>
        {!isMobile && <View style={{ width: 72, alignItems: 'center' }}><Text style={styles.thText}>VERIFY</Text></View>}
        {!isMobile && !isTablet && (
          <View style={{ width: 50, alignItems: 'center' }}>
            <TouchableOpacity onPress={() => toggleSort('fraudScore')} activeOpacity={0.75}>
              <Text style={[styles.thText, sortBy === 'fraudScore' && { color: DS.gold }]}>
                RISK{sortBy === 'fraudScore' ? (sortAsc ? ' ↑' : ' ↓') : ''}
              </Text>
            </TouchableOpacity>
          </View>
        )}
        <H n={8} />
        <Text style={[styles.thText, { minWidth: isMobile ? 36 : 74 }]}>STATUS</Text>
      </View>

      {/* ── Timesheet List ── */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderRow}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        bounces={false}
        initialNumToRender={12}
        maxToRenderPerBatch={8}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>▦</Text>
            <V n={12} />
            <Text style={styles.emptyTitle}>NO TIMESHEET ENTRIES</Text>
            <V n={6} />
            <Text style={styles.emptySub}>No records match the current filter.</Text>
          </View>
        }
      />

      {/* ── Detail Panel ── */}
      {selectedEntry && (
        <DetailPanel entry={selectedEntry} onClose={() => setSelectedId(null)} />
      )}

      {/* ── Footer ── */}
      <View style={styles.footer}>
        <Text style={styles.footerLeft}>
          {filtered.length} RECORDS ·{' '}
          <Text style={{ color: DS.amber }}>{summary.totalHrs.toFixed(1)}H TOTAL</Text>
        </Text>
        <Text style={styles.footerRight}>
          UPDATED {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: DS.obsidian },

  // Date header
  dateHeader: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.night,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 12,
    position: 'relative',
  },
  dateAccent: {
    position: 'absolute', top: 0, left: 0, bottom: 0, width: 3,
    backgroundColor: DS.gold,
  },
  dateLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 2 },
  dateValue: { fontSize: DS.sm, fontWeight: '900', color: DS.gold, letterSpacing: 1 },
  dateRight: { marginLeft: 'auto' },
  liveIndicator: { flexDirection: 'row', alignItems: 'center' },
  liveDot: { width: 6, height: 6 },
  liveLabel: { fontSize: DS.xs, fontWeight: '900', color: DS.phosphor, letterSpacing: 2 },

  // KPI
  kpiStrip: { flexGrow: 0, borderBottomWidth: 1, borderBottomColor: DS.wire },
  kpiRow: { flexDirection: 'row' },
  kpiCell: {
    minWidth: 100,
    paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10,
    borderTopWidth: 2,
    borderRightWidth: 1, borderRightColor: DS.wire,
    backgroundColor: DS.abyss,
  },
  kpiLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.smoke, letterSpacing: 1.5 },
  kpiValue: { fontSize: DS.xxl, fontWeight: '900', letterSpacing: -1 },
  kpiSub: { fontSize: DS.xxxs, fontWeight: '700', color: DS.fog, letterSpacing: 0.5 },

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

  // Status filter
  statusFilterBar: {
    backgroundColor: DS.abyss,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  statusPillRow: { flexDirection: 'row', alignItems: 'center' },
  statusPill: {
    flexDirection: 'row', alignItems: 'center',
    height: 26, paddingHorizontal: 10,
    borderWidth: 1, borderColor: DS.wire, backgroundColor: DS.grid,
    marginRight: 6,
  },
  pillDot: { width: 4, height: 4 },
  statusPillText: { fontSize: DS.xs, fontWeight: '700', color: DS.silver },

  // Table header
  tableHead: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.steel,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  thText: { fontSize: DS.xs, fontWeight: '900', color: DS.fog, letterSpacing: 0.8 },

  list: { flex: 1 },

  // Row
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.abyss,
    paddingHorizontal: 16, paddingVertical: 10,
    position: 'relative',
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: DS.grid },
  rowSelected: { backgroundColor: DS.goldBg2, borderLeftWidth: 2, borderLeftColor: DS.gold },
  rowStripe: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 2 },

  avatar: {
    width: 36, height: 36,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, flexShrink: 0,
  },
  avatarText: { fontSize: DS.sm, fontWeight: '900' },

  empName: { fontSize: DS.sm, fontWeight: '900', color: DS.ghost, letterSpacing: 0.2 },
  empSubRow: { flexDirection: 'row', alignItems: 'center' },
  empId: { fontSize: DS.xs, fontWeight: '700', color: DS.cobalt, fontFamily: DS.mono },
  metaDot: { color: DS.wire, fontSize: DS.xs },
  empDept: { fontSize: DS.xs, fontWeight: '600', color: DS.silver, flex: 1 },

  clockVal: { fontSize: DS.sm, fontWeight: '900', color: DS.cloud, fontFamily: DS.mono },
  clockSub: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1 },

  hoursVal: { fontSize: DS.sm, fontWeight: '900' },
  hoursBarTrack: { width: '100%', height: 3, backgroundColor: DS.grid, marginTop: 2 },
  hoursBarFill: { height: '100%' },

  verifyIcon: { flexDirection: 'row', alignItems: 'center' },
  verifyDot: { width: 5, height: 5 },
  verifyLabel: { fontSize: DS.xxxs, fontWeight: '900', letterSpacing: 0.5 },

  fraudVal: { fontSize: DS.sm, fontWeight: '900' },
  fraudSub: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 0.5 },

  statusTag: {
    borderWidth: 1, paddingHorizontal: 6, paddingVertical: 4, minWidth: 34, alignItems: 'center',
  },
  statusText: { fontSize: DS.xs, fontWeight: '900', letterSpacing: 0.3 },

  // Detail panel
  detailPanel: {
    backgroundColor: DS.steel,
    borderTopWidth: 2, borderTopColor: DS.gold,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
  },
  detailHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    borderLeftWidth: 3,
    backgroundColor: DS.night,
  },
  detailName: { fontSize: DS.md, fontWeight: '900', color: DS.ghost, letterSpacing: 0.5 },
  detailSub: { fontSize: DS.xs, fontWeight: '600', color: DS.silver },
  detailClose: { paddingHorizontal: 8, paddingVertical: 4 },
  detailCloseText: { fontSize: DS.lg, fontWeight: '900', color: DS.silver },
  detailGrid: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: DS.wire },
  detailCell: {
    minWidth: 110,
    paddingHorizontal: 16, paddingVertical: 10,
    borderRightWidth: 1, borderRightColor: DS.grid,
  },
  detailCellLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1 },
  detailCellVal: { fontSize: DS.sm, fontWeight: '900', letterSpacing: 0.3, fontFamily: DS.mono },
  verifyStrip: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 16, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: DS.grid,
    backgroundColor: DS.abyss,
  },
  verifyStripItem: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  verifyStripDot: { width: 6, height: 6 },
  verifyStripLabel: { fontSize: DS.xs, fontWeight: '800', letterSpacing: 0.5 },

  // Empty
  emptyState: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 44, color: DS.wire },
  emptyTitle: { fontSize: DS.md, fontWeight: '900', color: DS.silver, letterSpacing: 2 },
  emptySub: { fontSize: DS.sm, fontWeight: '500', color: DS.fog },

  // Footer
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: DS.steel,
    borderTopWidth: 1, borderTopColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 8,
  },
  footerLeft: { fontSize: DS.xs, fontWeight: '700', color: DS.silver },
  footerRight: { fontSize: DS.xs, fontWeight: '500', color: DS.fog },
});