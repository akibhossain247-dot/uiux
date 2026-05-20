import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform, Animated, Easing, useWindowDimensions, Modal,
} from 'react-native';
import { usePortalTheme } from '../../context/theme';
import { usePortalStore } from '../../context/PortalState';
import StaffEntry from './StaffEntry';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

type ShiftLabel = 'Morning' | 'Afternoon' | 'Night' | 'Off' | 'Unassigned';
type RosterMap = Record<string, ShiftLabel>;

interface StaffMember {
  id: string;
  name: string;
  role: string;
  dept: string;
  status: 'Active' | 'On Site' | 'Leave';
  color: string;
  email: string;
  joinDate: string;
  roster: RosterMap;
  company: string;
  sisterCompany: string;
  branch: string;
  project: string;
}

// ═══════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════

export const SHIFTS: { label: ShiftLabel; hours: string; emoji: string; hue: string }[] = [
  { label: 'Morning', hours: '08:00 – 16:00', emoji: '🌅', hue: '#F59E0B' },
  { label: 'Afternoon', hours: '16:00 – 00:00', emoji: '🌇', hue: '#3B82F6' },
  { label: 'Night', hours: '00:00 – 08:00', emoji: '🌙', hue: '#8B5CF6' },
  { label: 'Off', hours: 'Rest Day', emoji: '🛌', hue: '#6B7280' },
  { label: 'Unassigned', hours: 'Pending', emoji: '⏳', hue: '#EF4444' },
];

export const WEEK_PATTERNS: Record<string, Record<number, ShiftLabel>> = {
  'Standard Week': { 0: 'Off', 1: 'Morning', 2: 'Morning', 3: 'Morning', 4: 'Morning', 5: 'Morning', 6: 'Off' },
  'Afternoon Week': { 0: 'Off', 1: 'Afternoon', 2: 'Afternoon', 3: 'Afternoon', 4: 'Afternoon', 5: 'Afternoon', 6: 'Off' },
  'Night Rotation': { 0: 'Off', 1: 'Night', 2: 'Night', 3: 'Night', 4: 'Night', 5: 'Night', 6: 'Off' },
  'Full Coverage': { 0: 'Morning', 1: 'Morning', 2: 'Morning', 3: 'Morning', 4: 'Morning', 5: 'Morning', 6: 'Morning' },
  'Split Week': { 0: 'Off', 1: 'Morning', 2: 'Morning', 3: 'Off', 4: 'Afternoon', 5: 'Afternoon', 6: 'Off' },
};

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

// ── Org Structure Data ───────────────────────────────────────────────
const COMPANIES = ['SP Group Pte Ltd', 'SP PowerGrid Ltd', 'SP Services Ltd'];
const SISTER_COMPANIES = ['SingPower Holdings', 'SP Digital Pte Ltd', 'SP Institute Pte Ltd'];
const BRANCHES = ['HQ – Jurong', 'West Branch', 'North Branch', 'East Branch', 'CBD Office'];
const PROJECTS = ['Marina Bay MRT', 'Tuas Industrial', 'Changi Airport T5', 'Woodlands Hub', 'CBD Grid Upgrade'];

const DEPTS = ['Construction', 'Finance', 'HR & Admin', 'Operations', 'Engineering', 'IT', 'Procurement', 'HSE', 'Quality', 'Legal'];
const DEPT_COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'];
const ROLES: Record<string, string[]> = {
  Construction: ['Site Engineer', 'Project Manager', 'Foreman', 'Safety Officer'],
  Finance: ['Finance Analyst', 'Finance Manager', 'Accountant', 'Senior Accountant'],
  'HR & Admin': ['HR Executive', 'HR Manager', 'Admin Officer', 'Talent Acquisition'],
  Operations: ['Operations Lead', 'Ops Analyst', 'Coordinator', 'Supervisor'],
  Engineering: ['Mechanical Engineer', 'Electrical Engineer', 'Civil Engineer', 'Lead Engineer'],
  IT: ['Systems Admin', 'Developer', 'IT Support', 'Network Engineer'],
  Procurement: ['Procurement Officer', 'Buyer', 'Supply Chain Analyst', 'Procurement Manager'],
  HSE: ['HSE Officer', 'Safety Manager', 'Environmental Analyst', 'Risk Officer'],
  Quality: ['QA Inspector', 'Quality Manager', 'QC Analyst', 'QA Coordinator'],
  Legal: ['Legal Counsel', 'Compliance Officer', 'Contract Analyst', 'Legal Executive'],
};
const NAMES = [
  'Lim Wei Ming', 'Raj Kumar', 'Sarah Tan', 'Ahmad Fadzil', 'Priya Nair',
  'Jason Wong', 'Nurul Asyikin', 'David Lim', 'Siti Aminah', 'Kevin Ong',
  'Hafizuddin', 'Chloe Lee', 'Benjamin Toh', 'Farhana Binte', 'Marcus Ho',
  'Zarith Sofia', 'Nelson Tan', 'Ranjit Singh', 'Aileen Goh', 'Faizal Azmi',
  'Hannah Ng', 'Suraya Binte', 'Alan Koh', 'Deepa Suresh', 'Edwin Yap',
  'Nabilah Hanum', 'Patrick Lim', 'Vimala Rajan', 'Steven Chua', 'Azlina Che',
  'Michelle Tan', 'Harish Nair', 'Zainab Omar', 'Ryan Choo', 'Parveen Kaur',
  'Elaine Woo', 'Mohd Azri', 'Jasmine Koh', 'Suresh Pillai', 'Nurazreen',
  'Bernard Tan', 'Kamala Devi', 'Fadzlillah', 'Wendy Chia', 'Ganesh Kumar',
  'Rafidah Aziz', 'Timothy Ng', 'Shalini Menon', 'Zulaikha Binte', 'Alvin Teo',
];
const STATUS_OPTS: StaffMember['status'][] = ['Active', 'Active', 'Active', 'On Site', 'On Site', 'Leave'];
const DEFAULT_SHIFTS: ShiftLabel[] = ['Morning', 'Morning', 'Morning', 'Afternoon', 'Morning', 'Night', 'Morning', 'Afternoon', 'Morning', 'Off'];

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

function rosterKey(year: number, month: number, day: number) {
  return `${year}_${month}_${day}`;
}

function shiftMeta(label: ShiftLabel) {
  return SHIFTS.find(s => s.label === label) ?? SHIFTS[4];
}

function seedRoster(defaultShift: ShiftLabel): RosterMap {
  const roster: RosterMap = {};
  const now = new Date();
  for (let mo = -1; mo <= 2; mo++) {
    const d = new Date(now.getFullYear(), now.getMonth() + mo, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    for (let day = 1; day <= days; day++) {
      const dow = new Date(y, m, day).getDay();
      roster[rosterKey(y, m, day)] = (dow === 0 || dow === 6) ? 'Off' : defaultShift;
    }
  }
  return roster;
}

function emailFromName(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '.').replace(/[^a-z.]/g, '') + '@spgroup.sg';
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// ═══════════════════════════════════════════════════════════════════════
// INITIAL DATA  — 50 employees
// ═══════════════════════════════════════════════════════════════════════

const JOIN_DATES = ['Jan 2022', 'Mar 2023', 'Nov 2021', 'Feb 2024', 'Jun 2023',
  'Aug 2022', 'Apr 2021', 'Sep 2023', 'Dec 2020', 'Jul 2024'];

const initialStaff: StaffMember[] = NAMES.map((name, i) => {
  const deptIdx = i % 10;
  const dept = DEPTS[deptIdx];
  const roleArr = ROLES[dept];
  return {
    id: `ST${String(i + 1).padStart(3, '0')}`,
    name,
    role: roleArr[i % roleArr.length],
    dept,
    status: STATUS_OPTS[i % STATUS_OPTS.length],
    color: DEPT_COLORS[deptIdx],
    email: emailFromName(name),
    joinDate: JOIN_DATES[i % JOIN_DATES.length],
    roster: seedRoster(DEFAULT_SHIFTS[i % DEFAULT_SHIFTS.length]),
    company: COMPANIES[i % COMPANIES.length],
    sisterCompany: SISTER_COMPANIES[i % SISTER_COMPANIES.length],
    branch: BRANCHES[i % BRANCHES.length],
    project: PROJECTS[i % PROJECTS.length],
  };
});

// ═══════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════

export default function Staff() {
  const { colors, typography, shadows } = usePortalTheme();
  const { activeTab } = usePortalStore();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
  const [search, setSearch] = useState('');
  const [selDept, setSelDept] = useState('All');
  const [selStatus, setSelStatus] = useState('All');
  const [selCompany, setSelCompany] = useState('All');
  const [selSister, setSelSister] = useState('All');
  const [selBranch, setSelBranch] = useState('All');
  const [selProject, setSelProject] = useState('All');

  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1, duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  const filteredStaff = staff.filter(s => {
    const q = search.toLowerCase();
    return (
      (!q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.role.toLowerCase().includes(q)) &&
      (selDept === 'All' || s.dept === selDept) &&
      (selStatus === 'All' || s.status === selStatus) &&
      (selCompany === 'All' || s.company === selCompany) &&
      (selSister === 'All' || s.sisterCompany === selSister) &&
      (selBranch === 'All' || s.branch === selBranch) &&
      (selProject === 'All' || s.project === selProject)
    );
  });

  const updateRoster = useCallback((staffId: string, key: string, shift: ShiftLabel) => {
    setStaff(prev => prev.map(s =>
      s.id !== staffId ? s : { ...s, roster: { ...s.roster, [key]: shift } }
    ));
  }, []);

  const updateManyRosters = useCallback((updates: { staffId: string; key: string; shift: ShiftLabel }[]) => {
    setStaff(prev => {
      const next = [...prev];
      updates.forEach(({ staffId, key, shift }) => {
        const idx = next.findIndex(s => s.id === staffId);
        if (idx !== -1) next[idx] = { ...next[idx], roster: { ...next[idx].roster, [key]: shift } };
      });
      return next;
    });
  }, []);

  const depts = ['All', ...Array.from(new Set(staff.map(s => s.dept)))];
  const statuses = ['All', 'Active', 'On Site', 'Leave'];
  const companies = ['All', ...COMPANIES];
  const sisters = ['All', ...SISTER_COMPANIES];
  const branches = ['All', ...BRANCHES];
  const projects = ['All', ...PROJECTS];

  return (
    <View style={{ flex: 1 }}>

      {/* ── COMMAND HEADER ── */}
      <View style={[sx.commandHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>

        {/* Brand + Live pill */}
        <View style={sx.brandRow}>
          <View style={[sx.brandIcon, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}40` }]}>
            <Text style={{ fontSize: 22 }}>👥</Text>
          </View>
          <View>
            <Text style={[sx.brandTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Staff Command</Text>
            <View style={sx.livePill}>
              <View style={[sx.liveDot, { backgroundColor: colors.emerald }]} />
              <Text style={[sx.liveLabel, { color: colors.textMuted }]}>LIVE WORKFORCE</Text>
            </View>
          </View>
        </View>

        {/* Search + filters row (desktop) */}
        {!isMobile && (
          <View style={sx.toolbarRow}>
            {/* Search */}
            <View style={[sx.searchBox, { backgroundColor: `${colors.bg2}90`, borderColor: colors.border }]}>
              <Text style={{ fontSize: 13, opacity: 0.5 }}>🔍</Text>
              <TextInput
                style={[sx.searchInput, { color: colors.textPrimary }]}
                placeholder="Search name, ID, role…"
                placeholderTextColor={`${colors.textMuted}80`}
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Org dropdowns */}
            <FilterPill label="COMPANY" value={selCompany} options={companies} onSelect={setSelCompany} colors={colors} />
            <FilterPill label="SISTER CO" value={selSister} options={sisters} onSelect={setSelSister} colors={colors} />
            <FilterPill label="BRANCH" value={selBranch} options={branches} onSelect={setSelBranch} colors={colors} />
            <FilterPill label="PROJECT" value={selProject} options={projects} onSelect={setSelProject} colors={colors} />

            {/* Staff filters */}
            <FilterPill label="DEPT" value={selDept} options={depts} onSelect={setSelDept} colors={colors} />
            <FilterPill label="STATUS" value={selStatus} options={statuses} onSelect={setSelStatus} colors={colors} />
          </View>
        )}

        {/* KPI strip */}
        {!isMobile && (
          <View style={sx.kpiStrip}>
            {[
              { label: 'TOTAL', val: staff.length, accent: colors.gold },
              { label: 'ACTIVE', val: staff.filter(s => s.status === 'Active').length, accent: colors.emerald },
              { label: 'ON SITE', val: staff.filter(s => s.status === 'On Site').length, accent: colors.amber },
              { label: 'LEAVE', val: staff.filter(s => s.status === 'Leave').length, accent: colors.ruby },
            ].map(k => (
              <View key={k.label} style={[sx.kpiBadge, { borderColor: `${k.accent}30`, backgroundColor: `${k.accent}10` }]}>
                <Text style={{ fontSize: 8, fontWeight: '900', color: k.accent, letterSpacing: 1.2 }}>{k.label}</Text>
                <Text style={{ fontSize: 20, fontWeight: '900', color: k.accent, fontFamily: typography.fontMono }}>{k.val}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ── CONTENT ── */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {activeTab === 'staff_entry' && <StaffEntry />}

        {activeTab === 'shift_roster' && (
          <ShiftRostering
            staff={filteredStaff}
            updateRoster={updateRoster}
            updateManyRosters={updateManyRosters}
            colors={colors} typography={typography} shadows={shadows}
          />
        )}

        {activeTab === 'loan_advance' && (
          <StaffLoanAdvance staff={filteredStaff} colors={colors} typography={typography} shadows={shadows} />
        )}

        {activeTab === 'allowance_deduction' && (
          <StaffArrearRollover staff={filteredStaff} colors={colors} typography={typography} shadows={shadows} />
        )}

        {activeTab === 'tax_mgmt' && (
          <StaffTaxCPF staff={filteredStaff} colors={colors} typography={typography} shadows={shadows} />
        )}

        {!['staff_entry', 'shift_roster', 'loan_advance', 'allowance_deduction', 'tax_mgmt'].includes(activeTab) && (
          <StaffDirectoryTable staff={filteredStaff} colors={colors} typography={typography} shadows={shadows} />
        )}
      </Animated.View>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// SHIFT ROSTERING
// ═══════════════════════════════════════════════════════════════════════

function ShiftRostering({ staff, updateRoster, updateManyRosters, colors, typography, shadows }: any) {
  const now = new Date();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const [patternModal, setPatternModal] = useState(false);
  const [copyModal, setCopyModal] = useState(false);
  const [swapModal, setSwapModal] = useState(false);
  const [bulkDayModal, setBulkDayModal] = useState<{ day: number } | null>(null);
  const [cellModal, setCellModal] = useState<{ emp: StaffMember; day: number } | null>(null);
  const [mobileEmpIdx, setMobileEmpIdx] = useState(0);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();
  const prevMonthYear = viewMonth === 0 ? viewYear - 1 : viewYear;
  const prevMonthIdx = viewMonth === 0 ? 11 : viewMonth - 1;
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  function prevMonth() { viewMonth === 0 ? (setViewYear(y => y - 1), setViewMonth(11)) : setViewMonth(m => m - 1); }
  function nextMonth() { viewMonth === 11 ? (setViewYear(y => y + 1), setViewMonth(0)) : setViewMonth(m => m + 1); }
  function getShift(s: StaffMember, day: number): ShiftLabel {
    return s.roster?.[rosterKey(viewYear, viewMonth, day)] ?? 'Unassigned';
  }

  function applyPattern(patternName: string, targetIds: 'all' | string[]) {
    const pattern = WEEK_PATTERNS[patternName];
    if (!pattern) return;
    const updates: { staffId: string; key: string; shift: ShiftLabel }[] = [];
    staff.forEach((s: StaffMember) => {
      if (targetIds !== 'all' && !(targetIds as string[]).includes(s.id)) return;
      for (let d = 1; d <= daysInMonth; d++) {
        const dow = new Date(viewYear, viewMonth, d).getDay();
        updates.push({ staffId: s.id, key: rosterKey(viewYear, viewMonth, d), shift: pattern[dow] });
      }
    });
    updateManyRosters(updates);
  }

  function copyLastMonth(targetIds: 'all' | string[]) {
    const updates: { staffId: string; key: string; shift: ShiftLabel }[] = [];
    staff.forEach((s: StaffMember) => {
      if (targetIds !== 'all' && !(targetIds as string[]).includes(s.id)) return;
      const dowMap: Record<number, ShiftLabel> = {};
      for (let pd = 1; pd <= daysInPrevMonth; pd++) {
        const dow = new Date(prevMonthYear, prevMonthIdx, pd).getDay();
        if (dow in dowMap) continue;
        dowMap[dow] = s.roster?.[rosterKey(prevMonthYear, prevMonthIdx, pd)] ?? 'Unassigned';
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const dow = new Date(viewYear, viewMonth, d).getDay();
        updates.push({ staffId: s.id, key: rosterKey(viewYear, viewMonth, d), shift: dowMap[dow] ?? 'Unassigned' });
      }
    });
    updateManyRosters(updates);
  }

  function swapShifts(empAId: string, empBId: string, scope: 'month' | 'day', day?: number) {
    const empA = staff.find((s: StaffMember) => s.id === empAId);
    const empB = staff.find((s: StaffMember) => s.id === empBId);
    if (!empA || !empB) return;
    const updates: { staffId: string; key: string; shift: ShiftLabel }[] = [];
    const targetDays = scope === 'day' && day ? [day] : days;
    targetDays.forEach(d => {
      const k = rosterKey(viewYear, viewMonth, d);
      const shiftA = empA.roster?.[k] ?? 'Unassigned';
      const shiftB = empB.roster?.[k] ?? 'Unassigned';
      updates.push({ staffId: empAId, key: k, shift: shiftB });
      updates.push({ staffId: empBId, key: k, shift: shiftA });
    });
    updateManyRosters(updates);
  }

  function bulkAssignDay(day: number, shift: ShiftLabel) {
    const updates = staff.map((s: StaffMember) => ({
      staffId: s.id,
      key: rosterKey(viewYear, viewMonth, day),
      shift,
    }));
    updateManyRosters(updates);
  }

  function dayCoverage(day: number): Record<ShiftLabel, number> {
    const counts: Record<string, number> = {};
    staff.forEach((s: StaffMember) => {
      const sh = getShift(s, day);
      counts[sh] = (counts[sh] ?? 0) + 1;
    });
    return counts as Record<ShiftLabel, number>;
  }

  // Mobile calendar grid
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const calCells: (number | null)[] = [...Array(firstDow).fill(null), ...days];
  while (calCells.length % 7) calCells.push(null);
  const calRows: (number | null)[][] = [];
  for (let i = 0; i < calCells.length; i += 7) calRows.push(calCells.slice(i, i + 7));

  const mobileEmp: StaffMember = staff[mobileEmpIdx] ?? staff[0];

  return (
    <View style={[panel.wrap, { backgroundColor: colors.bgCard, borderColor: colors.border, ...shadows.sm }]}>

      {/* Panel header */}
      <View style={[panel.header, { borderBottomColor: colors.border, backgroundColor: `${colors.bg2}25` }]}>
        <View>
          <Text style={[panel.title, { color: colors.textPrimary }]}>Shift Rostering</Text>
          <Text style={{ fontSize: 9, color: colors.sapphire, fontWeight: '900', letterSpacing: 1 }}>
            DYNAMIC MONTHLY CALENDAR
          </Text>
        </View>
        <View style={rs.monthNav}>
          <TouchableOpacity onPress={prevMonth} style={[rs.navBtn, { borderColor: colors.border }]}>
            <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 16 }}>‹</Text>
          </TouchableOpacity>
          <View style={[rs.monthLabel, { backgroundColor: `${colors.sapphire}12`, borderColor: `${colors.sapphire}30` }]}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: colors.sapphire }}>
              {MONTHS[viewMonth]} {viewYear}
            </Text>
          </View>
          <TouchableOpacity onPress={nextMonth} style={[rs.navBtn, { borderColor: colors.border }]}>
            <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 16 }}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setViewYear(now.getFullYear()); setViewMonth(now.getMonth()); }}
            style={[rs.todayBtn, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}40` }]}
          >
            <Text style={{ fontSize: 10, fontWeight: '800', color: colors.gold }}>TODAY</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick actions */}
      <View style={[rs.quickBar, { borderBottomColor: colors.border, backgroundColor: `${colors.bg2}10` }]}>
        <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, letterSpacing: 1, marginRight: 6 }}>
          QUICK ACTIONS:
        </Text>
        <QuickActionBtn emoji="📅" label="Apply Pattern" color={colors.sapphire} onPress={() => setPatternModal(true)} />
        <QuickActionBtn emoji="📋" label="Copy Last Month" color={colors.emerald} onPress={() => setCopyModal(true)} />
        <QuickActionBtn emoji="🔄" label="Swap Shifts" color={colors.violet} onPress={() => setSwapModal(true)} />
        <QuickActionBtn emoji="📌" label="Bulk Assign Day" color={colors.amber} onPress={() => setBulkDayModal({ day: now.getDate() })} />
      </View>

      {/* Legend - FIXED: Removed top/bottom gaps, compact and clean */}
      <View style={rs.legendContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={rs.legendRow}
        >
          {SHIFTS.map(sh => (
            <View key={sh.label} style={[rs.legendItem, { backgroundColor: `${sh.hue}12`, borderColor: `${sh.hue}30` }]}>
              <View style={[rs.legendDot, { backgroundColor: sh.hue }]} />
              <Text style={{ fontSize: 10, color: colors.textSecondary, fontWeight: '600' }}>{sh.emoji} {sh.label}</Text>
              <Text style={{ fontSize: 8, color: colors.textMuted, opacity: 0.7 }}>{sh.hours}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ── MOBILE VIEW ── */}
      {isMobile ? (
        <View style={{ flex: 1 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}
          >
            <View style={{ flexDirection: 'row', gap: 4, padding: 6 }}>
              {staff.map((s: StaffMember, i: number) => (
                <TouchableOpacity key={s.id} onPress={() => setMobileEmpIdx(i)}
                  style={[rs.empTab, {
                    backgroundColor: i === mobileEmpIdx ? `${s.color}18` : 'transparent',
                    borderColor: i === mobileEmpIdx ? s.color : colors.border,
                  }]}
                >
                  <View style={[rs.empTabAvatar, { backgroundColor: `${s.color}25` }]}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                  </View>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: i === mobileEmpIdx ? s.color : colors.textSecondary }}>
                    {s.name.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {mobileEmp && (
            <ScrollView contentContainerStyle={{ padding: 12, gap: 16 }}>
              <View style={[rs.mobileCalWrap, { borderColor: colors.border }]}>
                <View style={{ flexDirection: 'row' }}>
                  {DAYS_SHORT.map(d => (
                    <View key={d} style={rs.calHeader}>
                      <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, textAlign: 'center' }}>{d}</Text>
                    </View>
                  ))}
                </View>
                {calRows.map((row, rIdx) => (
                  <View key={rIdx} style={{ flexDirection: 'row' }}>
                    {row.map((day, cIdx) => {
                      if (!day) return <View key={cIdx} style={rs.calCell} />;
                      const sh = getShift(mobileEmp, day);
                      const meta = shiftMeta(sh);
                      const isToday = now.getFullYear() === viewYear && now.getMonth() === viewMonth && now.getDate() === day;
                      return (
                        <TouchableOpacity key={cIdx} onPress={() => setCellModal({ emp: mobileEmp, day })}
                          style={[rs.calCell, {
                            backgroundColor: isToday ? `${colors.gold}25` : `${meta.hue}15`,
                            borderColor: isToday ? colors.gold : `${meta.hue}30`,
                            borderWidth: 1, margin: 1, borderRadius: 6,
                          }]}
                        >
                          <Text style={{ fontSize: 9, fontWeight: '700', color: isToday ? colors.gold : colors.textMuted, textAlign: 'center' }}>{day}</Text>
                          <Text style={{ fontSize: 15, textAlign: 'center' }}>{meta.emoji}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </View>
              <MonthBreakdownBar emp={mobileEmp} daysInMonth={daysInMonth} viewYear={viewYear} viewMonth={viewMonth} colors={colors} />
            </ScrollView>
          )}
        </View>
      ) : (
        /* ── DESKTOP MATRIX ── */
        <ScrollView style={{ flex: 1 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View style={{ minWidth: daysInMonth * 38 + 260 }}>

              {/* Header row */}
              <View style={[rs.matrixHeaderRow, { backgroundColor: `${colors.bg2}30`, borderBottomColor: colors.border }]}>
                <View style={{ width: 240, paddingHorizontal: 14 }}>
                  <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, letterSpacing: 1 }}>EMPLOYEE</Text>
                </View>
                {days.map(d => {
                  const dow = new Date(viewYear, viewMonth, d).getDay();
                  const isWknd = dow === 0 || dow === 6;
                  const isToday = now.getFullYear() === viewYear && now.getMonth() === viewMonth && now.getDate() === d;
                  return (
                    <TouchableOpacity key={d} onPress={() => setBulkDayModal({ day: d })}
                      style={[rs.matrixDayHeader, {
                        backgroundColor: isToday ? `${colors.gold}20` : isWknd ? `${colors.bg2}60` : 'transparent',
                        borderColor: isToday ? colors.gold : 'transparent',
                        borderWidth: isToday ? 1 : 0,
                        borderRadius: 4,
                      }]}
                    >
                      <Text style={{ fontSize: 8, fontWeight: '900', textAlign: 'center', color: isToday ? colors.gold : colors.textMuted }}>
                        {DAYS_SHORT[dow]}
                      </Text>
                      <Text style={{ fontSize: 11, fontWeight: isToday ? '900' : '700', textAlign: 'center', color: isToday ? colors.gold : isWknd ? colors.textMuted : colors.textPrimary }}>
                        {d}
                      </Text>
                      <Text style={{ fontSize: 7, textAlign: 'center', color: isToday ? colors.gold : colors.textMuted, opacity: 0.5 }}>TAP</Text>
                    </TouchableOpacity>
                  );
                })}
                <View style={{ width: 130, paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, letterSpacing: 1 }}>MONTH SUMMARY</Text>
                </View>
              </View>

              {/* Employee rows */}
              {staff.map((s: StaffMember) => (
                <View key={s.id} style={[rs.matrixRow, { borderBottomColor: colors.border }]}>
                  <View style={{ width: 240, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>
                      <Text style={{ fontSize: 11, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary }} numberOfLines={1}>{s.name}</Text>
                      <Text style={{ fontSize: 9, color: colors.textMuted }}>{s.id} · {s.dept}</Text>
                    </View>
                  </View>

                  {days.map(d => {
                    const sh = getShift(s, d);
                    const meta = shiftMeta(sh);
                    return (
                      <TouchableOpacity key={d} onPress={() => setCellModal({ emp: s, day: d })}
                        activeOpacity={0.7}
                        style={[rs.matrixCell, { backgroundColor: `${meta.hue}18`, borderColor: `${meta.hue}35` }]}
                      >
                        <Text style={{ fontSize: 13, textAlign: 'center' }}>{meta.emoji}</Text>
                      </TouchableOpacity>
                    );
                  })}

                  {/* Summary chips */}
                  <View style={{ width: 130, paddingHorizontal: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
                    {SHIFTS.map(sh => {
                      const count = days.filter(d => getShift(s, d) === sh.label).length;
                      if (!count) return null;
                      return (
                        <View key={sh.label} style={[rs.summaryChip, { backgroundColor: `${sh.hue}18`, borderColor: `${sh.hue}35` }]}>
                          <Text style={{ fontSize: 8, fontWeight: '800', color: sh.hue }}>{sh.emoji}{count}d</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              ))}

              {/* Coverage row */}
              <View style={[rs.matrixRow, { backgroundColor: `${colors.bg2}20`, borderTopWidth: 2, borderTopColor: colors.border, borderBottomColor: colors.border }]}>
                <View style={{ width: 240, paddingHorizontal: 14, justifyContent: 'center' }}>
                  <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, letterSpacing: 1 }}>DAILY COVERAGE</Text>
                </View>
                {days.map(d => {
                  const cov = dayCoverage(d);
                  const onShift = (cov['Morning'] ?? 0) + (cov['Afternoon'] ?? 0) + (cov['Night'] ?? 0);
                  const urgent = onShift === 0;
                  return (
                    <View key={d} style={[rs.matrixCell, {
                      backgroundColor: urgent ? `${colors.ruby}20` : 'transparent',
                      borderColor: 'transparent', flexDirection: 'column', justifyContent: 'center',
                    }]}>
                      <Text style={{ fontSize: 11, fontWeight: '900', textAlign: 'center', color: urgent ? colors.ruby : colors.textPrimary }}>{onShift}</Text>
                      {urgent && <Text style={{ fontSize: 7, textAlign: 'center', color: colors.ruby }}>⚠️</Text>}
                    </View>
                  );
                })}
                <View style={{ width: 130 }} />
              </View>

            </View>
          </ScrollView>
        </ScrollView>
      )}

      {/* ── MODALS ── */}

      <ShiftPickerModal
        visible={!!cellModal}
        employee={cellModal?.emp ?? null}
        day={cellModal?.day ?? null}
        viewMonth={viewMonth} viewYear={viewYear}
        onSelect={(shift: ShiftLabel) => {
          if (!cellModal) return;
          updateRoster(cellModal.emp.id, rosterKey(viewYear, viewMonth, cellModal.day), shift);
          setCellModal(null);
        }}
        onClose={() => setCellModal(null)}
        colors={colors} typography={typography}
      />

      <PatternModal
        visible={patternModal}
        staff={staff}
        viewMonth={viewMonth} viewYear={viewYear}
        onApply={(patternName: string, targets: 'all' | string[]) => {
          applyPattern(patternName, targets);
          setPatternModal(false);
        }}
        onClose={() => setPatternModal(false)}
        colors={colors} typography={typography}
      />

      <CopyMonthModal
        visible={copyModal}
        staff={staff}
        prevMonthName={MONTHS[prevMonthIdx]}
        currMonthName={MONTHS[viewMonth]}
        onApply={(targets: 'all' | string[]) => { copyLastMonth(targets); setCopyModal(false); }}
        onClose={() => setCopyModal(false)}
        colors={colors} typography={typography}
      />

      <SwapModal
        visible={swapModal}
        staff={staff}
        viewMonth={viewMonth} viewYear={viewYear}
        daysInMonth={daysInMonth}
        onSwap={(aId: string, bId: string, scope: 'month' | 'day', day?: number) => {
          swapShifts(aId, bId, scope, day);
          setSwapModal(false);
        }}
        onClose={() => setSwapModal(false)}
        colors={colors} typography={typography}
      />

      <BulkDayModal
        visible={!!bulkDayModal}
        day={bulkDayModal?.day ?? null}
        viewMonth={viewMonth} viewYear={viewYear}
        staffCount={staff.length}
        onApply={(shift: ShiftLabel) => {
          if (bulkDayModal) bulkAssignDay(bulkDayModal.day, shift);
          setBulkDayModal(null);
        }}
        onClose={() => setBulkDayModal(null)}
        colors={colors} typography={typography}
      />
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MODAL: Single-cell shift picker
// ═══════════════════════════════════════════════════════════════════════

function ShiftPickerModal({ visible, employee, day, viewMonth, viewYear, onSelect, onClose, colors, typography }: any) {
  if (!employee || day === null) return null;
  const dow = new Date(viewYear, viewMonth, day).getDay();
  const dateStr = `${DAYS_SHORT[dow]}, ${MONTHS[viewMonth]} ${day}`;
  return (
    <ModalShell visible={visible} onClose={onClose} colors={colors}>
      <View style={[modal.header, { borderBottomColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={[rs.miniAvatar, { backgroundColor: `${employee.color}20`, borderColor: `${employee.color}40` }]}>
            <Text style={{ fontSize: 14, fontWeight: '900', color: employee.color }}>{employee.name.charAt(0)}</Text>
          </View>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>Assign Shift</Text>
            <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{employee.name} · {dateStr}</Text>
          </View>
        </View>
        <CloseBtn onPress={onClose} colors={colors} />
      </View>
      <View style={{ padding: 16, gap: 10 }}>
        {SHIFTS.map(sh => (
          <TouchableOpacity key={sh.label} onPress={() => onSelect(sh.label)}
            style={[modal.shiftRow, { backgroundColor: `${sh.hue}12`, borderColor: `${sh.hue}35` }]}
          >
            <View style={[modal.shiftIcon, { backgroundColor: `${sh.hue}20` }]}>
              <Text style={{ fontSize: 22 }}>{sh.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: sh.hue }}>{sh.label}</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 1 }}>{sh.hours}</Text>
            </View>
            <View style={[modal.shiftBadge, { backgroundColor: `${sh.hue}20`, borderColor: `${sh.hue}40` }]}>
              <Text style={{ fontSize: 9, fontWeight: '900', color: sh.hue }}>
                {sh.label === 'Off' ? '0h' : sh.label === 'Unassigned' ? '–' : '8h'}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ModalShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MODAL: Apply Pattern
// ═══════════════════════════════════════════════════════════════════════

function PatternModal({ visible, staff, viewMonth, viewYear, onApply, onClose, colors }: any) {
  const [selPattern, setSelPattern] = useState<string>('Standard Week');
  const [target, setTarget] = useState<'all' | 'select'>('all');
  const [selIds, setSelIds] = useState<string[]>([]);

  const toggleId = (id: string) =>
    setSelIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const pattern = WEEK_PATTERNS[selPattern];
  const preview: Record<ShiftLabel, number> = { Morning: 0, Afternoon: 0, Night: 0, Off: 0, Unassigned: 0 };
  if (pattern) {
    for (let d = 1; d <= daysInMonth; d++) {
      const sh = pattern[new Date(viewYear, viewMonth, d).getDay()];
      preview[sh] = (preview[sh] ?? 0) + 1;
    }
  }

  return (
    <ModalShell visible={visible} onClose={onClose} colors={colors} wide>
      <View style={[modal.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={{ fontSize: 15, fontWeight: '900', color: colors.textPrimary }}>📅 Apply Week Pattern</Text>
          <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
            Sets shifts for all days in {MONTHS[viewMonth]} {viewYear} by weekday pattern
          </Text>
        </View>
        <CloseBtn onPress={onClose} colors={colors} />
      </View>

      <ScrollView style={{ padding: 16 }}>
        <SectionLabel label="SELECT PATTERN" colors={colors} />
        <View style={{ gap: 8, marginBottom: 16 }}>
          {Object.keys(WEEK_PATTERNS).map(name => {
            const p = WEEK_PATTERNS[name];
            const sel = selPattern === name;
            return (
              <TouchableOpacity key={name} onPress={() => setSelPattern(name)}
                style={[modal.patternRow, {
                  backgroundColor: sel ? `${colors.sapphire}12` : `${colors.bg2}40`,
                  borderColor: sel ? colors.sapphire : colors.border,
                }]}
              >
                <View style={[modal.radioOuter, { borderColor: sel ? colors.sapphire : colors.border }]}>
                  {sel && <View style={[modal.radioInner, { backgroundColor: colors.sapphire }]} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: sel ? colors.sapphire : colors.textPrimary }}>{name}</Text>
                  <View style={{ flexDirection: 'row', gap: 3, marginTop: 5 }}>
                    {DAYS_SHORT.map((d, idx) => {
                      const sh = p[idx];
                      const meta = shiftMeta(sh);
                      return (
                        <View key={d} style={{ alignItems: 'center', gap: 2 }}>
                          <Text style={{ fontSize: 7, color: colors.textMuted }}>{d[0]}</Text>
                          <Text style={{ fontSize: 12 }}>{meta.emoji}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
                {sel && (
                  <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', maxWidth: 130, justifyContent: 'flex-end' }}>
                    {SHIFTS.filter(sh => preview[sh.label] > 0).map(sh => (
                      <View key={sh.label} style={[rs.summaryChip, { backgroundColor: `${sh.hue}18`, borderColor: `${sh.hue}35` }]}>
                        <Text style={{ fontSize: 8, fontWeight: '900', color: sh.hue }}>{sh.emoji}{preview[sh.label]}d</Text>
                      </View>
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionLabel label="APPLY TO" colors={colors} />
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {(['all', 'select'] as const).map(t => (
            <TouchableOpacity key={t} onPress={() => setTarget(t)}
              style={[modal.toggleBtn, {
                backgroundColor: target === t ? `${colors.gold}18` : 'transparent',
                borderColor: target === t ? colors.gold : colors.border,
              }]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: target === t ? colors.gold : colors.textSecondary }}>
                {t === 'all' ? '👥 All Staff' : '☑️ Select Employees'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {target === 'select' && (
          <View style={{ gap: 6, marginBottom: 16 }}>
            {staff.map((s: StaffMember) => {
              const sel = selIds.includes(s.id);
              return (
                <TouchableOpacity key={s.id} onPress={() => toggleId(s.id)}
                  style={[modal.empCheckRow, {
                    backgroundColor: sel ? `${s.color}12` : 'transparent',
                    borderColor: sel ? `${s.color}40` : colors.border,
                  }]}
                >
                  <View style={[modal.checkbox, { borderColor: sel ? s.color : colors.border, backgroundColor: sel ? `${s.color}20` : 'transparent' }]}>
                    {sel && <Text style={{ fontSize: 10, color: s.color }}>✓</Text>}
                  </View>
                  <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>
                    <Text style={{ fontSize: 10, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{s.name}</Text>
                  <Text style={{ fontSize: 10, color: colors.textMuted, marginLeft: 'auto' as any }}>{s.dept}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={[modal.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity onPress={onClose} style={[modal.cancelBtn, { borderColor: colors.border }]}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onApply(selPattern, target === 'all' ? 'all' : selIds)}
          style={[modal.applyBtn, { backgroundColor: colors.sapphire }]}
        >
          <Text style={{ fontSize: 12, fontWeight: '900', color: '#fff' }}>Apply Pattern →</Text>
        </TouchableOpacity>
      </View>
    </ModalShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MODAL: Copy Last Month
// ═══════════════════════════════════════════════════════════════════════

function CopyMonthModal({ visible, staff, prevMonthName, currMonthName, onApply, onClose, colors }: any) {
  const [target, setTarget] = useState<'all' | 'select'>('all');
  const [selIds, setSelIds] = useState<string[]>([]);
  const toggleId = (id: string) => setSelIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <ModalShell visible={visible} onClose={onClose} colors={colors} wide>
      <View style={[modal.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={{ fontSize: 15, fontWeight: '900', color: colors.textPrimary }}>📋 Copy Last Month</Text>
          <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
            Copy weekday pattern from{' '}
            <Text style={{ color: colors.emerald, fontWeight: '700' }}>{prevMonthName}</Text>
            {' → '}
            <Text style={{ color: colors.sapphire, fontWeight: '700' }}>{currMonthName}</Text>
          </Text>
        </View>
        <CloseBtn onPress={onClose} colors={colors} />
      </View>

      <View style={{ padding: 16, gap: 12 }}>
        <View style={[modal.infoBox, { backgroundColor: `${colors.emerald}10`, borderColor: `${colors.emerald}30` }]}>
          <Text style={{ fontSize: 11, color: colors.emerald, fontWeight: '700', lineHeight: 18 }}>
            ℹ️  Copies the <Text style={{ fontWeight: '900' }}>weekday shift pattern</Text> from {prevMonthName} and applies it to {currMonthName}. Existing assignments will be overwritten.
          </Text>
        </View>

        <SectionLabel label="APPLY TO" colors={colors} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['all', 'select'] as const).map(t => (
            <TouchableOpacity key={t} onPress={() => setTarget(t)}
              style={[modal.toggleBtn, {
                backgroundColor: target === t ? `${colors.emerald}18` : 'transparent',
                borderColor: target === t ? colors.emerald : colors.border,
              }]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: target === t ? colors.emerald : colors.textSecondary }}>
                {t === 'all' ? '👥 All Staff' : '☑️ Select Employees'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {target === 'select' && (
          <View style={{ gap: 6 }}>
            {staff.map((s: StaffMember) => {
              const sel = selIds.includes(s.id);
              return (
                <TouchableOpacity key={s.id} onPress={() => toggleId(s.id)}
                  style={[modal.empCheckRow, {
                    backgroundColor: sel ? `${s.color}12` : 'transparent',
                    borderColor: sel ? `${s.color}40` : colors.border,
                  }]}
                >
                  <View style={[modal.checkbox, { borderColor: sel ? s.color : colors.border, backgroundColor: sel ? `${s.color}20` : 'transparent' }]}>
                    {sel && <Text style={{ fontSize: 10, color: s.color }}>✓</Text>}
                  </View>
                  <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>
                    <Text style={{ fontSize: 10, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{s.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      <View style={[modal.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity onPress={onClose} style={[modal.cancelBtn, { borderColor: colors.border }]}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onApply(target === 'all' ? 'all' : selIds)}
          style={[modal.applyBtn, { backgroundColor: colors.emerald }]}
        >
          <Text style={{ fontSize: 12, fontWeight: '900', color: '#fff' }}>Copy {prevMonthName} →</Text>
        </TouchableOpacity>
      </View>
    </ModalShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MODAL: Swap Shifts
// ═══════════════════════════════════════════════════════════════════════

function SwapModal({ visible, staff, viewMonth, viewYear, daysInMonth, onSwap, onClose, colors }: any) {
  const [empA, setEmpA] = useState<string | null>(null);
  const [empB, setEmpB] = useState<string | null>(null);
  const [scope, setScope] = useState<'month' | 'day'>('month');
  const [day, setDay] = useState<number>(1);

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const empAData = staff.find((s: StaffMember) => s.id === empA);
  const empBData = staff.find((s: StaffMember) => s.id === empB);
  const canSwap = empA && empB;

  function reset() { setEmpA(null); setEmpB(null); setScope('month'); setDay(1); }

  function EmployeeSelector({ label, selected, onSelect, exclude, colorHint }: any) {
    return (
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 9, fontWeight: '900', color: colorHint ?? colors.textMuted, letterSpacing: 1, marginBottom: 6 }}>{label}</Text>
        <ScrollView style={{ maxHeight: 200 }}>
          {staff.map((s: StaffMember) => {
            if (s.id === exclude) return null;
            const sel = selected === s.id;
            return (
              <TouchableOpacity key={s.id} onPress={() => onSelect(s.id)}
                style={[modal.empCheckRow, {
                  marginBottom: 4,
                  backgroundColor: sel ? `${s.color}15` : 'transparent',
                  borderColor: sel ? s.color : colors.border,
                }]}
              >
                <View style={[modal.radioOuter, { borderColor: sel ? s.color : colors.border }]}>
                  {sel && <View style={[modal.radioInner, { backgroundColor: s.color }]} />}
                </View>
                <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>
                  <Text style={{ fontSize: 11, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                </View>
                <View>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textPrimary }}>{s.name}</Text>
                  <Text style={{ fontSize: 9, color: colors.textMuted }}>{s.dept}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  return (
    <ModalShell visible={visible} onClose={() => { reset(); onClose(); }} colors={colors} wide>
      <View style={[modal.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={{ fontSize: 15, fontWeight: '900', color: colors.textPrimary }}>🔄 Swap Shifts</Text>
          <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
            Exchange shift assignments between two employees
          </Text>
        </View>
        <CloseBtn onPress={() => { reset(); onClose(); }} colors={colors} />
      </View>

      <ScrollView style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', gap: 16, marginBottom: 16 }}>
          <EmployeeSelector label="EMPLOYEE A" selected={empA} onSelect={setEmpA} exclude={empB} colorHint={colors.violet} />
          <View style={{ width: 1, backgroundColor: colors.border }} />
          <EmployeeSelector label="EMPLOYEE B" selected={empB} onSelect={setEmpB} exclude={empA} colorHint={colors.sapphire} />
        </View>

        {canSwap && empAData && empBData && (
          <View style={[modal.swapPreview, { backgroundColor: `${colors.bg2}30`, borderColor: colors.border }]}>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <View style={[rs.miniAvatar, { backgroundColor: `${empAData.color}20`, borderColor: `${empAData.color}40`, width: 36, height: 36 }]}>
                <Text style={{ fontSize: 14, fontWeight: '900', color: empAData.color }}>{empAData.name.charAt(0)}</Text>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary, marginTop: 4 }}>{empAData.name.split(' ')[0]}</Text>
            </View>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 20, color: colors.violet }}>⇄</Text>
              <Text style={{ fontSize: 8, fontWeight: '900', color: colors.violet, letterSpacing: 1 }}>SWAP</Text>
            </View>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <View style={[rs.miniAvatar, { backgroundColor: `${empBData.color}20`, borderColor: `${empBData.color}40`, width: 36, height: 36 }]}>
                <Text style={{ fontSize: 14, fontWeight: '900', color: empBData.color }}>{empBData.name.charAt(0)}</Text>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary, marginTop: 4 }}>{empBData.name.split(' ')[0]}</Text>
            </View>
          </View>
        )}

        <SectionLabel label="SWAP SCOPE" colors={colors} />
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {(['month', 'day'] as const).map(s => (
            <TouchableOpacity key={s} onPress={() => setScope(s)}
              style={[modal.toggleBtn, {
                backgroundColor: scope === s ? `${colors.violet}18` : 'transparent',
                borderColor: scope === s ? colors.violet : colors.border,
              }]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: scope === s ? colors.violet : colors.textSecondary }}>
                {s === 'month' ? `📅 Entire ${MONTHS[viewMonth]}` : '📆 Single Day'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {scope === 'day' && (
          <View>
            <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, letterSpacing: 1, marginBottom: 6 }}>SELECT DAY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {days.map(d => {
                  const dow = new Date(viewYear, viewMonth, d).getDay();
                  const isWknd = dow === 0 || dow === 6;
                  const sel = day === d;
                  return (
                    <TouchableOpacity key={d} onPress={() => setDay(d)}
                      style={[modal.dayChip, {
                        backgroundColor: sel ? `${colors.violet}20` : isWknd ? `${colors.bg2}50` : 'transparent',
                        borderColor: sel ? colors.violet : colors.border,
                      }]}
                    >
                      <Text style={{ fontSize: 8, color: sel ? colors.violet : colors.textMuted, fontWeight: '700' }}>{DAYS_SHORT[dow]}</Text>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: sel ? colors.violet : colors.textPrimary }}>{d}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        )}
      </ScrollView>

      <View style={[modal.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity onPress={() => { reset(); onClose(); }} style={[modal.cancelBtn, { borderColor: colors.border }]}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          disabled={!canSwap}
          onPress={() => { if (canSwap) { onSwap(empA, empB, scope, scope === 'day' ? day : undefined); reset(); } }}
          style={[modal.applyBtn, { backgroundColor: canSwap ? colors.violet : colors.border }]}
        >
          <Text style={{ fontSize: 12, fontWeight: '900', color: '#fff' }}>
            {canSwap ? 'Confirm Swap →' : 'Select Both Employees'}
          </Text>
        </TouchableOpacity>
      </View>
    </ModalShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MODAL: Bulk Day Assign
// ═══════════════════════════════════════════════════════════════════════

function BulkDayModal({ visible, day, viewMonth, viewYear, staffCount, onApply, onClose, colors }: any) {
  if (day === null) return null;
  const dow = new Date(viewYear, viewMonth, day).getDay();
  const dateStr = `${DAYS_SHORT[dow]}, ${MONTHS[viewMonth]} ${day}, ${viewYear}`;
  return (
    <ModalShell visible={visible} onClose={onClose} colors={colors}>
      <View style={[modal.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={{ fontSize: 15, fontWeight: '900', color: colors.textPrimary }}>📌 Bulk Assign Day</Text>
          <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
            Set shift for <Text style={{ color: colors.amber, fontWeight: '700' }}>{dateStr}</Text>
          </Text>
        </View>
        <CloseBtn onPress={onClose} colors={colors} />
      </View>
      <View style={{ padding: 16 }}>
        <View style={[modal.infoBox, { backgroundColor: `${colors.amber}10`, borderColor: `${colors.amber}30`, marginBottom: 14 }]}>
          <Text style={{ fontSize: 11, color: colors.amber, fontWeight: '700' }}>
            👥 Assigns the same shift to all <Text style={{ fontWeight: '900' }}>{staffCount} staff members</Text> for this day.
          </Text>
        </View>
        <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, letterSpacing: 1, marginBottom: 10 }}>SELECT SHIFT</Text>
        <View style={{ gap: 8 }}>
          {SHIFTS.map(sh => (
            <TouchableOpacity key={sh.label} onPress={() => onApply(sh.label)}
              style={[modal.shiftRow, { backgroundColor: `${sh.hue}12`, borderColor: `${sh.hue}35` }]}
            >
              <View style={[modal.shiftIcon, { backgroundColor: `${sh.hue}20` }]}>
                <Text style={{ fontSize: 22 }}>{sh.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: sh.hue }}>{sh.label}</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted }}>{sh.hours}</Text>
              </View>
              <Text style={{ fontSize: 12, color: sh.hue, fontWeight: '800' }}>Apply →</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ModalShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// HELPER: Monthly breakdown bar
// ═══════════════════════════════════════════════════════════════════════

function MonthBreakdownBar({ emp, daysInMonth, viewYear, viewMonth, colors }: any) {
  const counts: Record<string, number> = {};
  for (let d = 1; d <= daysInMonth; d++) {
    const sh = emp.roster?.[rosterKey(viewYear, viewMonth, d)] ?? 'Unassigned';
    counts[sh] = (counts[sh] ?? 0) + 1;
  }
  return (
    <View>
      <Text style={{ fontSize: 10, fontWeight: '900', color: colors.textMuted, letterSpacing: 1, marginBottom: 8 }}>MONTHLY BREAKDOWN</Text>
      <View style={{ flexDirection: 'row', height: 8, borderRadius: 6, overflow: 'hidden', marginBottom: 10 }}>
        {SHIFTS.map(sh => {
          const c = counts[sh.label] ?? 0;
          if (!c) return null;
          return <View key={sh.label} style={{ flex: c, backgroundColor: sh.hue }} />;
        })}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SHIFTS.map(sh => {
          const c = counts[sh.label] ?? 0;
          if (!c) return null;
          return (
            <View key={sh.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: sh.hue }} />
              <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '600' }}>
                {sh.emoji} {sh.label}: <Text style={{ color: sh.hue, fontWeight: '800' }}>{c}d</Text>
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// SHARED MODAL SHELL
// ═══════════════════════════════════════════════════════════════════════

function ModalShell({ visible, onClose, colors, children, wide }: any) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={modal.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1}
          style={[modal.card, {
            backgroundColor: colors.bgCard,
            borderColor: colors.border,
            maxWidth: wide ? 560 : 420,
          }]}
        >
          {children}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

function CloseBtn({ onPress, colors }: any) {
  return (
    <TouchableOpacity onPress={onPress} style={[modal.closeBtn, { borderColor: colors.border }]}>
      <Text style={{ fontSize: 14, color: colors.textMuted }}>✕</Text>
    </TouchableOpacity>
  );
}

function SectionLabel({ label, colors }: any) {
  return <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, letterSpacing: 1, marginBottom: 8 }}>{label}</Text>;
}

function QuickActionBtn({ emoji, label, color, onPress }: any) {
  return (
    <TouchableOpacity onPress={onPress}
      style={[rs.quickBtn, { backgroundColor: `${color}12`, borderColor: `${color}35` }]}
    >
      <Text style={{ fontSize: 13 }}>{emoji}</Text>
      <Text style={{ fontSize: 10, fontWeight: '800', color }}>{label}</Text>
    </TouchableOpacity>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// STAFF DIRECTORY
// ═══════════════════════════════════════════════════════════════════════

function StaffDirectory({ staff, colors, typography, shadows }: any) {
  const { width } = useWindowDimensions();
  const cols = width > 1024 ? 3 : width > 600 ? 2 : 1;

  return (
    <View style={[panel.wrap, { backgroundColor: colors.bgCard, borderColor: colors.border, ...shadows.sm }]}>
      <View style={[panel.header, { borderBottomColor: colors.border, backgroundColor: `${colors.bg2}25` }]}>
        <View>
          <Text style={[panel.title, { color: colors.textPrimary }]}>Personnel Registry</Text>
          <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '800', letterSpacing: 1 }}>{staff.length} RECORDS</Text>
        </View>
        <TouchableOpacity style={[panel.primaryBtn, { backgroundColor: colors.gold }]}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: colors.bgCard }}>＋ ADD PERSONNEL</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        {(chunkArray(staff, cols) as StaffMember[][]).map((row: StaffMember[], rIdx: number) => (
          <View key={rIdx} style={{ flexDirection: 'row', gap: 14 }}>
            {row.map((s: StaffMember) => {
              const statusColor = s.status === 'Active' ? colors.emerald : s.status === 'On Site' ? colors.amber : colors.ruby;
              return (
                <View key={s.id} style={[panel.card, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, backgroundColor: `${s.color}10` }}>
                    <View style={[rs.miniAvatar, { width: 46, height: 46, borderRadius: 10, backgroundColor: `${s.color}22`, borderColor: `${s.color}45` }]}>
                      <Text style={{ fontSize: 16, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                      <View style={{ position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, borderRadius: 6, backgroundColor: statusColor, borderWidth: 2, borderColor: colors.bgCard }} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '800', color: colors.textPrimary }} numberOfLines={1}>{s.name}</Text>
                      <Text style={{ fontSize: 10, color: colors.gold, fontWeight: '700', marginTop: 2 }} numberOfLines={1}>{s.role}</Text>
                      <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 3 }}>{s.id} · {s.dept}</Text>
                    </View>
                    <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, backgroundColor: `${statusColor}15`, borderColor: `${statusColor}35` }}>
                      <Text style={{ fontSize: 8, fontWeight: '900', color: statusColor }}>{s.status.toUpperCase()}</Text>
                    </View>
                  </View>

                  {/* Org info row */}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
                    {[
                      { label: 'COMPANY', val: s.company },
                      { label: 'BRANCH', val: s.branch },
                      { label: 'PROJECT', val: s.project },
                    ].map(({ label, val }) => (
                      <View key={label} style={{ flex: 1, minWidth: 80 }}>
                        <Text style={{ fontSize: 7, fontWeight: '900', color: colors.textMuted, letterSpacing: 0.6, marginBottom: 2 }}>{label}</Text>
                        <Text style={{ fontSize: 9, fontWeight: '600', color: colors.textSecondary }} numberOfLines={1}>{val}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={{ flexDirection: 'row', gap: 16, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 7, fontWeight: '900', color: colors.textMuted, letterSpacing: 0.6, marginBottom: 2 }}>EMAIL</Text>
                      <Text style={{ fontSize: 10, fontWeight: '600', color: colors.textSecondary }} numberOfLines={1}>{s.email}</Text>
                    </View>
                    <View>
                      <Text style={{ fontSize: 7, fontWeight: '900', color: colors.textMuted, letterSpacing: 0.6, marginBottom: 2 }}>JOINED</Text>
                      <Text style={{ fontSize: 10, fontWeight: '600', color: colors.textSecondary }}>{s.joinDate}</Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
                    {(['📧', '📋', '⚙️'] as string[]).map(ic => (
                      <TouchableOpacity key={ic} style={{ width: 32, height: 32, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: colors.border }}>
                        <Text style={{ fontSize: 13 }}>{ic}</Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity style={{ paddingHorizontal: 12, height: 32, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: colors.border, marginLeft: 'auto' as any }}>
                      <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textPrimary }}>PROFILE →</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
            {Array.from({ length: cols - row.length }).map((_, i) => <View key={i} style={{ flex: 1 }} />)}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function StaffDirectoryTable({ staff, colors, typography, shadows }: any) {
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const allSelected = staff.length > 0 && staff.every((s) => selected[s.id]);
  const selectedCount = staff.filter((s) => selected[s.id]).length;

  const toggleRow = (id: string) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelected({});
      return;
    }
    const next: Record<string, boolean> = {};
    staff.forEach((s) => { next[s.id] = true; });
    setSelected(next);
  };

  const tableHeaders = [
    { label: 'EMPLOYEE', flex: 2.2 },
    { label: 'COMPANY', flex: 1.4 },
    { label: 'SISTER CO', flex: 1.4 },
    { label: 'DEPARTMENT', flex: 1.4 },
    { label: 'DESIGNATION', flex: 1.4 },
    { label: 'STATUS', flex: 1 },
    { label: 'LINK', flex: 0.9 },
    { label: 'ACTION', flex: 0.9 },
  ];

  return (
    <View style={[panel.wrap, { backgroundColor: colors.bgCard, borderColor: colors.border, ...shadows.sm }]}>      
      <View style={[panel.header, { borderBottomColor: colors.border, backgroundColor: `${colors.bg2}25` }]}>      
        <View>
          <Text style={[panel.title, { color: colors.textPrimary }]}>Enterprise Payroll Roster</Text>
          <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '800', letterSpacing: 1 }}>{staff.length} employees across company units</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={[panel.badge, { backgroundColor: `${colors.emerald}15`, borderColor: `${colors.emerald}25` }]}>      
            <Text style={{ fontSize: 10, fontWeight: '900', color: colors.emerald }}>{selectedCount} SELECTED</Text>
          </View>
          <TouchableOpacity onPress={toggleSelectAll} style={[panel.primaryBtn, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}25` }]}>      
            <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primary }}>{allSelected ? 'UNSELECT ALL' : 'SELECT ALL'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ minHeight: 0 }}>
        <View style={{ minWidth: 980 }}>
          <View style={[panel.tableHeader, { backgroundColor: `${colors.bg2}30`, borderBottomColor: colors.border }]}>      
            <TouchableOpacity onPress={toggleSelectAll} style={[panel.checkbox, { marginRight: 16, borderColor: allSelected ? colors.primary : colors.border, backgroundColor: allSelected ? `${colors.primary}20` : colors.bgCard }]}>      
              <Text style={{ fontSize: 10, color: allSelected ? colors.primary : colors.textMuted }}>{allSelected ? '✓' : ''}</Text>
            </TouchableOpacity>
            {tableHeaders.map((header) => (
              <Text key={header.label} style={[panel.th, { flex: header.flex, fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }]}>{header.label}</Text>
            ))}
          </View>

          {staff.map((s: StaffMember) => {
            const checked = !!selected[s.id];
            const statusColor = s.status === 'Active' ? colors.emerald : s.status === 'On Site' ? colors.amber : colors.ruby;
            return (
              <TouchableOpacity
                key={s.id}
                activeOpacity={0.85}
                onPress={() => toggleRow(s.id)}
                style={[panel.tableRow, { borderBottomColor: colors.border, backgroundColor: checked ? `${colors.primary}08` : colors.bgCard }]}
              >      
                <View style={[panel.checkbox, { marginRight: 16, borderColor: checked ? colors.primary : colors.border, backgroundColor: checked ? `${colors.primary}20` : colors.bgCard }]}>      
                  <Text style={{ fontSize: 10, color: checked ? colors.primary : colors.textMuted }}>{checked ? '✓' : ''}</Text>
                </View>
                <View style={{ flex: 2.2, flexDirection: 'row', alignItems: 'center', gap: 12 }}>      
                  <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>      
                    <Text style={{ fontSize: 12, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                  </View>
                  <View>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary }}>{s.name}</Text>
                    <Text style={{ fontSize: 9, color: colors.textMuted }}>{s.id}</Text>
                  </View>
                </View>
                <Text style={[panel.td, { flex: 1.4, color: colors.textSecondary }]} numberOfLines={1}>{s.company}</Text>
                <Text style={[panel.td, { flex: 1.4, color: colors.textSecondary }]} numberOfLines={1}>{s.sisterCompany}</Text>
                <Text style={[panel.td, { flex: 1.4, color: colors.textSecondary }]} numberOfLines={1}>{s.dept}</Text>
                <Text style={[panel.td, { flex: 1.4, color: colors.textSecondary }]} numberOfLines={1}>{s.role}</Text>
                <View style={[panel.tag, { borderColor: statusColor, backgroundColor: `${statusColor}15`, flex: 1, alignItems: 'center' }]}>      
                  <Text style={{ fontSize: 9, color: statusColor, fontWeight: '700' }}>{s.status}</Text>
                </View>
                <Text style={[panel.td, { flex: 0.9, color: colors.sapphire, fontWeight: '700' }]}>🔗</Text>
                <TouchableOpacity style={[panel.actionBtn, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}25`, height: 32, justifyContent: 'center' }]}>      
                  <Text style={{ fontSize: 10, fontWeight: '800', color: colors.primary }}>VIEW</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// LOAN ADVANCE
// ═══════════════════════════════════════════════════════════════════════

function StaffLoanAdvance({ staff, colors, typography, shadows }: any) {
  return (
    <View style={[panel.wrap, { backgroundColor: colors.bgCard, borderColor: colors.border, ...shadows.sm }]}>
      <View style={[panel.header, { borderBottomColor: colors.border, backgroundColor: `${colors.bg2}25` }]}>
        <View>
          <Text style={[panel.title, { color: colors.textPrimary }]}>Loan & Advance Recovery</Text>
          <Text style={{ fontSize: 9, color: colors.amber, fontWeight: '800', letterSpacing: 1 }}>OUTSTANDING BALANCES</Text>
        </View>
        <TouchableOpacity style={[panel.primaryBtn, { backgroundColor: `${colors.amber}18`, borderWidth: 1, borderColor: `${colors.amber}40` }]}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: colors.amber }}>＋ NEW LOAN</Text>
        </TouchableOpacity>
      </View>
      <ScrollView>
        <View style={[panel.tableHeader, { backgroundColor: `${colors.bg2}30`, borderBottomColor: colors.border }]}>
          {['EMP ID', 'PERSONNEL', 'OUTSTANDING', 'RECOVERY/MO', 'ACTION'].map((h, i) => (
            <Text key={h} style={[panel.th, { color: colors.textMuted, flex: i === 0 ? 0 : i === 1 ? 2 : 1, width: i === 0 ? 80 : undefined }]}>{h}</Text>
          ))}
        </View>
        {staff.map((s: StaffMember) => (
          <View key={s.id} style={[panel.tableRow, { borderBottomColor: colors.border }]}>
            <Text style={[panel.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{s.id}</Text>
            <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>
                <Text style={{ fontSize: 11, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
              </View>
              <View>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{s.name}</Text>
                <Text style={{ fontSize: 9, color: colors.textMuted }}>{s.dept}</Text>
              </View>
            </View>
            <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.amber, fontFamily: typography.fontMono, fontWeight: '700' }]}>\$0.00</Text>
            <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.sapphire, fontFamily: typography.fontMono, fontWeight: '700' }]}>\$0.00</Text>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <TouchableOpacity style={[panel.actionBtn, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}40` }]}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.gold }}>MANAGE</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// ALLOWANCE & DEDUCTION
// ═══════════════════════════════════════════════════════════════════════

function StaffArrearRollover({ staff, colors, typography, shadows }: any) {
  return (
    <View style={[panel.wrap, { backgroundColor: colors.bgCard, borderColor: colors.border, ...shadows.sm }]}>
      <View style={[panel.header, { borderBottomColor: colors.border, backgroundColor: `${colors.bg2}25` }]}>
        <View>
          <Text style={[panel.title, { color: colors.textPrimary }]}>Allowance & Deduction</Text>
          <Text style={{ fontSize: 9, color: colors.emerald, fontWeight: '800', letterSpacing: 1 }}>ARREAR & ROLLOVER</Text>
        </View>
        <TouchableOpacity style={[panel.primaryBtn, { backgroundColor: `${colors.emerald}18`, borderWidth: 1, borderColor: `${colors.emerald}40` }]}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: colors.emerald }}>＋ ADD ENTRY</Text>
        </TouchableOpacity>
      </View>
      <ScrollView>
        <View style={[panel.tableHeader, { backgroundColor: `${colors.bg2}30`, borderBottomColor: colors.border }]}>
          {['EMP ID', 'PERSONNEL', 'ALLOWANCE', 'DEDUCTION', 'NET', 'ACTION'].map((h, i) => (
            <Text key={h} style={[panel.th, { color: colors.textMuted, flex: i === 0 ? 0 : i === 1 ? 2 : 1, width: i === 0 ? 80 : undefined, textAlign: i > 1 ? 'right' : undefined as any }]}>{h}</Text>
          ))}
        </View>
        {staff.map((s: StaffMember) => (
          <View key={s.id} style={[panel.tableRow, { borderBottomColor: colors.border }]}>
            <Text style={[panel.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{s.id}</Text>
            <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>
                <Text style={{ fontSize: 11, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
              </View>
              <View>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{s.name}</Text>
                <Text style={{ fontSize: 9, color: colors.textMuted }}>{s.dept}</Text>
              </View>
            </View>
            <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.emerald, fontFamily: typography.fontMono, fontWeight: '700' }]}>+\$0.00</Text>
            <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.ruby, fontFamily: typography.fontMono, fontWeight: '700' }]}>-\$0.00</Text>
            <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.textPrimary, fontFamily: typography.fontMono, fontWeight: '700' }]}>\$0.00</Text>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <TouchableOpacity style={[panel.actionBtn, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}40` }]}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.gold }}>UPDATE</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// TAX & CPF
// ═══════════════════════════════════════════════════════════════════════

function StaffTaxCPF({ staff, colors, typography, shadows }: any) {
  return (
    <View style={[panel.wrap, { backgroundColor: colors.bgCard, borderColor: colors.border, ...shadows.sm }]}>
      <View style={[panel.header, { borderBottomColor: colors.border, backgroundColor: `${colors.bg2}25` }]}>
        <View>
          <Text style={[panel.title, { color: colors.textPrimary }]}>Tax & CPF Management</Text>
          <Text style={{ fontSize: 9, color: colors.violet, fontWeight: '800', letterSpacing: 1 }}>STATUTORY CONTRIBUTIONS</Text>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View style={{ minWidth: 700 }}>
          <View style={[panel.tableHeader, { backgroundColor: `${colors.bg2}30`, borderBottomColor: colors.border, minWidth: 700 }]}>
            {['EMPLOYEE', 'GROSS PAY', 'CPF (EE)', 'CPF (ER)', 'SDL', 'ACTION'].map((h, i) => (
              <Text key={h} style={[panel.th, { color: colors.textMuted, flex: i === 0 ? 2 : 1, textAlign: i > 0 ? 'right' : undefined as any }]}>{h}</Text>
            ))}
          </View>
          {staff.map((s: StaffMember) => (
            <View key={s.id} style={[panel.tableRow, { borderBottomColor: colors.border, minWidth: 700 }]}>
              <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[rs.miniAvatar, { backgroundColor: `${s.color}20`, borderColor: `${s.color}40` }]}>
                  <Text style={{ fontSize: 11, fontWeight: '900', color: s.color }}>{s.name.charAt(0)}</Text>
                </View>
                <View>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{s.name}</Text>
                  <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>{s.id}</Text>
                </View>
              </View>
              <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.textSecondary, fontFamily: typography.fontMono }]}>\$4,500.00</Text>
              <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.ruby, fontFamily: typography.fontMono }]}>-\$900.00</Text>
              <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.emerald, fontFamily: typography.fontMono }]}>+\$765.00</Text>
              <Text style={[panel.td, { flex: 1, textAlign: 'right', color: colors.amber, fontFamily: typography.fontMono }]}>-\$11.25</Text>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <TouchableOpacity style={[panel.actionBtn, { backgroundColor: `${colors.violet}15`, borderColor: `${colors.violet}30` }]}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: colors.violet }}>MANAGE</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// FILTER PILL — dropdown select
// ═══════════════════════════════════════════════════════════════════════

function FilterPill({ label, value, options, onSelect, colors }: any) {
  const [open, setOpen] = useState(false);
  const isActive = value !== 'All';
  return (
    <View style={{ position: 'relative', zIndex: open ? 200 : 1 }}>
      <TouchableOpacity
        onPress={() => setOpen(o => !o)}
        style={[sx.filterPill, {
          backgroundColor: isActive ? `${colors.gold}12` : colors.bg2,
          borderColor: open ? colors.gold : isActive ? `${colors.gold}40` : colors.border,
        }]}
      >
        <View>
          <Text style={{ fontSize: 7, fontWeight: '900', color: isActive ? colors.gold : colors.textMuted, letterSpacing: 1 }}>{label}</Text>
          <Text style={{ fontSize: 11, fontWeight: '700', color: isActive ? colors.gold : colors.textPrimary }} numberOfLines={1}>{value}</Text>
        </View>
        <Text style={{ fontSize: 8, color: colors.textMuted, marginLeft: 6 }}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={[sx.dropdown, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <ScrollView style={{ maxHeight: 200 }}>
            {options.map((opt: string) => (
              <TouchableOpacity key={opt} onPress={() => { onSelect(opt); setOpen(false); }}
                style={[sx.dropItem, { borderBottomColor: colors.border, backgroundColor: value === opt ? `${colors.gold}10` : 'transparent' }]}
              >
                {value === opt && <Text style={{ fontSize: 10, color: colors.gold, marginRight: 6 }}>✓</Text>}
                <Text style={{ fontSize: 12, color: value === opt ? colors.gold : colors.textPrimary, fontWeight: value === opt ? '700' : '400' }}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// STYLES - REFINED
// ═══════════════════════════════════════════════════════════════════════

const sx = StyleSheet.create({
  commandHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    flexWrap: 'wrap', gap: 12, paddingHorizontal: 20, paddingVertical: 16,
    borderWidth: 1, borderRadius: 16, zIndex: 100,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8,
    elevation: 5,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandIcon: {
    width: 48, height: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 3
  },
  brandTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  liveLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  toolbarRow: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 12,
    display: Platform.OS === 'web' ? 'flex' : 'none',
  } as any,
  searchBox: {
    flex: 2, flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, height: 44, borderRadius: 12, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 14, height: '100%', outlineStyle: 'none' } as any,
  filterPill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, height: 44, borderRadius: 12, borderWidth: 1, minWidth: 120,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  dropdown: {
    position: 'absolute', top: 48, left: 0, right: 0, minWidth: 180,
    borderRadius: 12, borderWidth: 1, overflow: 'hidden',
    elevation: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 16, zIndex: 999,
  },
  dropItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1,
  },
  kpiStrip: {
    flexDirection: 'row', gap: 8,
    display: Platform.OS === 'web' ? 'flex' : 'none',
  } as any,
  kpiBadge: {
    alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
});

const rs = StyleSheet.create({
  monthNav: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navBtn: {
    width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  monthLabel: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 10, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  todayBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  quickBar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1 },
  quickBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 24, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  // FIXED: Legend container with proper padding
  legendContainer: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
  },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  empTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 24, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  empTabAvatar: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  mobileCalWrap: {
    borderRadius: 16, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4
  },
  calHeader: { flex: 1, paddingVertical: 8, alignItems: 'center' },
  calCell: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', minHeight: 40 },
  matrixHeaderRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
  matrixDayHeader: { width: 36, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  matrixRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, borderBottomWidth: 1, minHeight: 44 },
  matrixCell: {
    width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 1, marginHorizontal: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1
  },
  summaryChip: {
    paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1
  },
  miniAvatar: {
    width: 32, height: 32, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', position: 'relative',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
});

const panel = StyleSheet.create({
  wrap: {
    flex: 1, borderWidth: 1, borderRadius: 16, overflow: 'hidden', marginTop: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 6
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  title: { fontSize: 14, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 },
  primaryBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  card: {
    borderRadius: 16, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4
  },
  tableHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  actionBtn: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1
  },
  th: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  td: { fontSize: 13, fontWeight: '600' },
});

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: '100%', borderRadius: 20, borderWidth: 1, overflow: 'hidden', maxHeight: '90%',
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  closeBtn: {
    width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: 16, borderTopWidth: 1 },
  cancelBtn: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  applyBtn: {
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  shiftRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 12, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1
  },
  shiftIcon: {
    width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  shiftBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  patternRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1
  },
  radioOuter: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  toggleBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
  empCheckRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1
  },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  infoBox: {
    padding: 12, borderRadius: 10, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1
  },
  swapPreview: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4
  },
  dayChip: {
    alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10, borderWidth: 1, minWidth: 44,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
  },
});