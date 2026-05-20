/**
 * ═══════════════════════════════════════════════════════════════
 * STRATEGIC COMMAND DASHBOARD — S&P Group HR & Payroll Platform
 * Eye-catching · Fully Responsive · Web · Android · iOS
 * ═══════════════════════════════════════════════════════════════
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';
import {
  StatCard, Card, CardHeader, Badge, SectionHeader,
  PrimaryBtn, GhostBtn, ProgressBar, Avatar, Divider,
  EmptyState, InfoRow, LiveDot, useBreakpoint,
} from '@portal/components/ui/DesignSystem';

// ─── MOCK DATA ───────────────────────────────────────────────────────────────
const METRICS = [
  { label: 'Active Projects', value: '05', sub: '+2 this month', icon: '🏗️', color: '#C9A227', trend: { value: '+2', up: true } },
  { label: 'Total Headcount', value: '247', sub: '12 on leave', icon: '👥', color: '#059669', trend: { value: '+4', up: true } },
  { label: 'Gross Payroll', value: 'S$2.45M', sub: 'May 2026', icon: '💰', color: '#2563EB', trend: { value: '+3.2%', up: true } },
  { label: 'Open Issues', value: '03', sub: '1 critical', icon: '⚠️', color: '#DC2626', trend: { value: '-1', up: true } },
];
const ACTIVITY = [
  { user: 'Admin', action: 'approved', target: 'Jurong Project Phase 2', time: '10m ago', type: 'OPS', color: '#C9A227' },
  { user: 'System', action: 'processed', target: 'Monthly Payroll — May 2026', time: '1h ago', type: 'PAY', color: '#7C3AED' },
  { user: 'HR Manager', action: 'reviewed', target: '3 New Applicants', time: '3h ago', type: 'HR', color: '#059669' },
  { user: 'Finance', action: 'posted', target: 'GL Entries — Apr 2026', time: '5h ago', type: 'FIN', color: '#2563EB' },
  { user: 'Site Sup.', action: 'submitted', target: 'Attendance — Tuas Site', time: '6h ago', type: 'ATT', color: '#0891B2' },
];
const QUICK_ACTIONS = [
  { icon: '🏗️', label: 'New Project', color: '#C9A227' },
  { icon: '📄', label: 'Invoice', color: '#2563EB' },
  { icon: '👥', label: 'Add Staff', color: '#059669' },
  { icon: '📊', label: 'Run Report', color: '#7C3AED' },
  { icon: '⚡', label: 'Run Payroll', color: '#D97706' },
  { icon: '🏦', label: 'Bank Export', color: '#0891B2' },
];
const DEPT_COSTS = [
  { name: 'Construction', cost: 980000, headcount: 142, pct: 40 },
  { name: 'Engineering', cost: 620000, headcount: 48, pct: 25 },
  { name: 'Operations', cost: 410000, headcount: 32, pct: 17 },
  { name: 'Finance', cost: 280000, headcount: 15, pct: 11 },
  { name: 'HR & Admin', cost: 160000, headcount: 10, pct: 7 },
];
const ANNOUNCEMENTS = [
  { title: 'Q2 Strategy Summit', text: 'Mandatory alignment session on May 15th.', tag: 'URGENT', date: 'MAY 02', color: '#C9A227' },
  { title: 'Health Benefits v2.0', text: 'New medical coverage effective June 1st.', tag: 'POLICY', date: 'APR 28', color: '#059669' },
  { title: 'CPF Rate Update', text: 'New rates apply from July 2026.', tag: 'COMPLIANCE', date: 'APR 20', color: '#2563EB' },
];

export default function Dashboard() {
  const state = usePortalStore();
  const { colors, typography, shadows, radius, radiusSm, animationsEnabled, spacing, isDark } = usePortalTheme();
  const { isPhone, isTablet, isDesktop, width } = useBreakpoint();
  const [time, setTime] = useState(new Date());
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: animationsEnabled ? 600 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: animationsEnabled ? 600 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const greeting = time.getHours() < 12 ? 'Good Morning' : time.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';
  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = time.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const userName = state.user?.name || 'Administrator';
  const role = state.user?.role || 'Super Admin';

  const colGap = isPhone ? 10 : 16;
  const cols = isPhone ? 2 : isTablet ? 2 : 4;

  return (
    <Animated.View style={[{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.page, { gap: isPhone ? 12 : 18 }]}>

        {/* ── HERO WELCOME BANNER ── */}
        <LinearGradient
          colors={isDark
            ? ['#0E1628', '#121E34', '#0A1120'] as any
            : ['#FFFDF7', '#FFF8E6', '#FFFDF7'] as any}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[s.heroBanner, { borderColor: colors.borderActive, borderRadius: radius }]}
        >
          <View style={[s.heroGlow, { backgroundColor: colors.goldGlow }]} />
          <View style={[s.heroAccentBar, { backgroundColor: colors.gold }]} />
          <View style={[s.heroContent, { flexDirection: isPhone ? 'column' : 'row' }]}>
            <View style={s.heroLeft}>
              <View style={s.heroGreetRow}>
                <Text style={[s.heroGreeting, { color: colors.textPrimary, fontFamily: typography.fontSerif, fontSize: isPhone ? 22 : 28 }]}>
                  {greeting}, {userName.split(' ')[0]} 👋
                </Text>
                {!isPhone && (
                  <View style={[s.rolePill, { backgroundColor: colors.gold, borderRadius: radiusSm }]}>
                    <Text style={[s.rolePillText, { fontFamily: typography.fontMono }]}>✦ {role.toUpperCase()}</Text>
                  </View>
                )}
              </View>
              <Text style={[s.heroSub, { color: colors.textSecondary }]}>
                S&P Group Enterprise Command — {dateStr}
              </Text>
              <View style={s.heroMeta}>
                <LiveDot />
                <Text style={[s.heroTime, { color: colors.gold, fontFamily: typography.fontMono }]}>{timeStr}</Text>
                <View style={[s.heroDivider, { backgroundColor: colors.border }]} />
                <Text style={[s.heroStatus, { color: colors.emerald, fontFamily: typography.fontMono }]}>PORTAL LIVE</Text>
              </View>
            </View>
            {!isPhone && (
              <View style={s.heroRight}>
                {[
                  { label: 'PAYROLL', value: 'May Ready', color: colors.gold },
                  { label: 'PROJECTS', value: '5 Active', color: colors.emerald },
                  { label: 'ALERTS', value: '3 Open', color: colors.ruby },
                ].map(item => (
                  <View key={item.label} style={[s.heroStat, { borderColor: colors.border, backgroundColor: colors.bgCard }]}>
                    <Text style={[s.heroStatLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{item.label}</Text>
                    <Text style={[s.heroStatValue, { color: item.color }]}>{item.value}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </LinearGradient>

        {/* ── KEY METRICS ── */}
        <View style={[s.metricsGrid, { gap: colGap }]}>
          {METRICS.map(m => (
            <StatCard key={m.label} label={m.label} value={m.value} sub={m.sub}
              icon={m.icon} color={m.color} trend={m.trend}
              style={{ flexBasis: cols === 4 ? '23%' : '47%', flexGrow: 1 }} />
          ))}
        </View>

        {/* ── MAIN CONTENT GRID ── */}
        <View style={[s.mainGrid, { flexDirection: isDesktop ? 'row' : 'column', gap: colGap }]}>

          {/* LEFT COLUMN */}
          <View style={[s.leftCol, { gap: colGap }]}>

            {/* Department Cost Breakdown */}
            <Card>
              <CardHeader title="Department Cost Breakdown" sub="MAY 2026 · LIVE COSTING" />
              <View style={s.deptList}>
                {DEPT_COSTS.map((d, i) => (
                  <View key={d.name} style={[s.deptRow, { borderBottomColor: colors.border }]}>
                    <View style={s.deptRowLeft}>
                      <Avatar name={d.name} color={[colors.gold, colors.emerald, colors.sapphire, colors.violet, colors.teal][i % 5]} size={32} />
                      <View>
                        <Text style={[s.deptName, { color: colors.textPrimary }]}>{d.name}</Text>
                        <Text style={[s.deptHC, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{d.headcount} staff</Text>
                      </View>
                    </View>
                    <View style={s.deptRowRight}>
                      <Text style={[s.deptCost, { color: colors.textPrimary, fontFamily: typography.fontMono }]}>
                        S${(d.cost / 1000).toFixed(0)}k
                      </Text>
                      <ProgressBar value={d.pct} max={100} color={[colors.gold, colors.emerald, colors.sapphire, colors.violet, colors.teal][i % 5]} height={4} />
                      <Text style={[s.deptPct, { color: colors.textMuted }]}>{d.pct}%</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>

            {/* Activity Feed */}
            <Card>
              <CardHeader title="Real-time Activity Feed" sub="LIVE OPERATIONS LOG"
                right={<Badge label="LIVE" type="success" />} />
              <View style={s.activityList}>
                {ACTIVITY.map((a, i) => (
                  <View key={i} style={[s.activityRow, { borderBottomColor: colors.border }]}>
                    <Avatar name={a.user} color={a.color} size={34} />
                    <View style={s.activityBody}>
                      <Text style={[s.activityText, { color: colors.textSecondary }]}>
                        <Text style={[s.activityUser, { color: colors.textPrimary }]}>{a.user}</Text>
                        {' '}{a.action}{' '}
                        <Text style={[s.activityTarget, { color: colors.textPrimary }]}>{a.target}</Text>
                      </Text>
                      <Text style={[s.activityTime, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{a.time}</Text>
                    </View>
                    <View style={[s.activityType, { backgroundColor: `${a.color}14`, borderColor: `${a.color}30`, borderRadius: radiusSm - 2 }]}>
                      <Text style={[s.activityTypeText, { color: a.color }]}>{a.type}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          </View>

          {/* RIGHT COLUMN */}
          <View style={[s.rightCol, { gap: colGap }]}>

            {/* Quick Actions */}
            <Card>
              <CardHeader title="Quick Actions" />
              <View style={[s.qaGrid, { padding: 12, gap: 8 }]}>
                {QUICK_ACTIONS.map(qa => (
                  <TouchableOpacity key={qa.label} activeOpacity={0.82}
                    style={[s.qaBtn, { backgroundColor: `${qa.color}10`, borderColor: `${qa.color}30`, borderRadius: radiusSm }]}>
                    <Text style={s.qaIcon}>{qa.icon}</Text>
                    <Text style={[s.qaLabel, { color: colors.textSecondary }]}>{qa.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            {/* Announcements */}
            <Card>
              <CardHeader title="Global Updates" sub="ANNOUNCEMENTS & POLICY" />
              <View style={{ padding: 12, gap: 10 }}>
                {ANNOUNCEMENTS.map((ann, i) => (
                  <View key={i} style={[s.annCard, { backgroundColor: colors.bgCard2, borderColor: colors.border, borderRadius: radiusSm }]}>
                    <View style={[s.annAccent, { backgroundColor: ann.color }]} />
                    <View style={s.annBody}>
                      <View style={s.annTop}>
                        <Text style={[s.annTitle, { color: colors.textPrimary }]}>{ann.title}</Text>
                        <Badge label={ann.tag} type={ann.tag === 'URGENT' ? 'error' : ann.tag === 'POLICY' ? 'success' : 'info'} />
                      </View>
                      <Text style={[s.annText, { color: colors.textSecondary }]}>{ann.text}</Text>
                      <Text style={[s.annDate, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{ann.date}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>

            {/* System Health */}
            <Card>
              <CardHeader title="System Health" sub="INTEGRATION STATUS" />
              <View style={{ padding: 12, gap: 8 }}>
                {[
                  { label: 'ERP Core', status: 'Operational', color: colors.emerald },
                  { label: 'Payroll Engine', status: 'Running', color: colors.emerald },
                  { label: 'CPF Portal', status: 'Synced', color: colors.gold },
                  { label: 'Bank GIRO', status: 'Ready', color: colors.sapphire },
                  { label: 'Xero Accounting', status: 'Connected', color: colors.emerald },
                ].map(item => (
                  <View key={item.label} style={[s.healthRow, { borderBottomColor: colors.border }]}>
                    <LiveDot color={item.color} />
                    <Text style={[s.healthLabel, { color: colors.textSecondary }]}>{item.label}</Text>
                    <Text style={[s.healthStatus, { color: item.color, fontFamily: typography.fontMono }]}>{item.status}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  page: { paddingBottom: 32 },
  // Hero Banner
  heroBanner: { borderWidth: 1.5, overflow: 'hidden', position: 'relative' },
  heroGlow: { position: 'absolute', top: -60, right: -60, width: 240, height: 240, borderRadius: 120, opacity: 0.6 },
  heroAccentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  heroContent: { padding: 20, alignItems: 'center', gap: 16 },
  heroLeft: { flex: 1, gap: 8 },
  heroGreetRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  heroGreeting: { fontWeight: '700', letterSpacing: -0.5 },
  rolePill: { paddingHorizontal: 12, paddingVertical: 5 },
  rolePillText: { color: '#07101F', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  heroSub: { fontSize: 13, lineHeight: 20 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  heroTime: { fontSize: 12, fontWeight: '800' },
  heroDivider: { width: 1, height: 14 },
  heroStatus: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  heroRight: { flexDirection: 'row', gap: 8 },
  heroStat: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', minWidth: 90 },
  heroStatLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  heroStatValue: { fontSize: 13, fontWeight: '900', marginTop: 4 },
  // Metrics
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  // Main Grid
  mainGrid: { alignItems: 'stretch' },
  leftCol: { flex: 1.6 },
  rightCol: { flex: 1, minWidth: 260 },
  // Department
  deptList: { padding: 12, gap: 2 },
  deptRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, gap: 10 },
  deptRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  deptName: { fontSize: 12, fontWeight: '800' },
  deptHC: { fontSize: 9, marginTop: 1 },
  deptRowRight: { alignItems: 'flex-end', gap: 4, minWidth: 100 },
  deptCost: { fontSize: 13, fontWeight: '900' },
  deptPct: { fontSize: 9, fontWeight: '700' },
  // Activity
  activityList: { padding: 12, gap: 2 },
  activityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 10 },
  activityBody: { flex: 1, minWidth: 0 },
  activityText: { fontSize: 12, lineHeight: 18 },
  activityUser: { fontWeight: '800' },
  activityTarget: { fontWeight: '700' },
  activityTime: { fontSize: 9, marginTop: 2 },
  activityType: { paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1 },
  activityTypeText: { fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  // Quick Actions
  qaGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  qaBtn: { flexBasis: '30%', flexGrow: 1, minWidth: 80, alignItems: 'center', paddingVertical: 14, gap: 6, borderWidth: 1 },
  qaIcon: { fontSize: 22 },
  qaLabel: { fontSize: 10, fontWeight: '700', textAlign: 'center' },
  // Announcements
  annCard: { borderWidth: 1, overflow: 'hidden', flexDirection: 'row' },
  annAccent: { width: 4 },
  annBody: { flex: 1, padding: 12, gap: 5 },
  annTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  annTitle: { fontSize: 13, fontWeight: '800', flex: 1 },
  annText: { fontSize: 12, lineHeight: 18 },
  annDate: { fontSize: 9 },
  // Health
  healthRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, gap: 8 },
  healthLabel: { flex: 1, fontSize: 12, fontWeight: '700' },
  healthStatus: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
});
