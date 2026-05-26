/**
 * ═══════════════════════════════════════════════════════
 * STRATEGIC COMMAND DASHBOARD — PRO v11.0
 * ═══════════════════════════════════════════════════════
 * Fully Responsive · Advanced Customization · Premium Logic
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme, hexToRgba } from '@portal/context/theme';
import {
  StatCard, Card, CardHeader, Badge,
  ProgressBar, Avatar, LiveDot, useBreakpoint, SectionHeader,
  PrimaryBtn, GhostBtn
} from '@portal/components/ui/DesignSystem';

// ─── MOCK DATA ────────────────────────────────────────────────
const METRICS = [
  { label: 'Active Projects', value: '05', sub: '+2 this month', icon: '🏗️', color: '#C9A227', trend: { value: '+2', up: true } },
  { label: 'Total Headcount', value: '247', sub: '12 on leave',   icon: '👥', color: '#10B981', trend: { value: '+4', up: true } },
  { label: 'Gross Payroll',   value: 'S$2.45M', sub: 'May 2026', icon: '💰', color: '#3B82F6', trend: { value: '+3.2%', up: true } },
  { label: 'Open Issues',     value: '03', sub: '1 critical',     icon: '⚠️', color: '#EF4444', trend: { value: '-1', up: true } },
];
const ACTIVITY = [
  { user: 'Admin',      action: 'approved',  target: 'Jurong Project Phase 2',      time: '10m ago', type: 'OPS', color: '#C9A227' },
  { user: 'System',     action: 'processed', target: 'Monthly Payroll — May 2026',  time: '1h ago',  type: 'PAY', color: '#8B5CF6' },
  { user: 'HR Manager', action: 'reviewed',  target: '3 New Applicants',            time: '3h ago',  type: 'HR',  color: '#10B981' },
  { user: 'Finance',    action: 'posted',    target: 'GL Entries — Apr 2026',       time: '5h ago',  type: 'FIN', color: '#3B82F6' },
];

export default function Dashboard() {
  const state = usePortalStore();
  const { colors, typography, shadows, radius, radiusSm, animationsEnabled, isDark, headerStyle, sidebarBgStyle, borderThickness } = usePortalTheme();
  const { isXs, isSm, isMd, isPhone, isTablet, width, fontScale, padding } = useBreakpoint();

  const [time, setTime] = useState(new Date());
  const fadeAnim  = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: animationsEnabled ? 600 : 0, useNativeDriver: true }).start();
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, [animationsEnabled]);

  const greeting = time.getHours() < 12 ? 'Good Morning' : time.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';
  const timeStr  = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr  = time.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const userName = state.user?.name || 'Administrator';
  const role     = state.user?.role || 'Super Admin';
  const fontWeight = typography.fontWeight as any;

  const twoCol = width >= 768;
  const metricBasis = isXs ? '100%' : isSm || isMd ? '48%' : '23%';

  return (
    <Animated.View style={[s.root, { opacity: fadeAnim }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.page}>

        {/* ── HERO BANNER ── */}
        <View style={[s.heroBanner, { borderColor: colors.borderActive, borderRadius: radius, borderWidth: borderThickness }]}>
          <LinearGradient
            colors={isDark ? ['#0E1628', '#121E34', '#0A1120'] : ['#FFFDF7', '#FFF8E6', '#FFFDF7']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {sidebarBgStyle === 'mesh' && (
             <LinearGradient
               colors={[hexToRgba(colors.gold, 0.05), 'transparent', hexToRgba(colors.sapphire, 0.03)]}
               style={StyleSheet.absoluteFill}
             />
          )}
          <View style={[s.heroGlow, { backgroundColor: colors.goldGlow }]} />
          <View style={[s.heroAccentBar, { backgroundColor: colors.gold }]} />
          
          <View style={[s.heroContent, { padding: isPhone ? 16 : 24, flexDirection: isPhone ? 'column' : 'row' }]}>
            <View style={s.heroLeft}>
              <View style={s.heroHeaderRow}>
                <Text style={[s.heroGreeting, { color: colors.textPrimary, fontSize: fontScale(isPhone ? 22 : 28), fontWeight: '800' }]}>
                  {greeting}, {userName.split(' ')[0]} 👋
                </Text>
                {!isPhone && (
                  <View style={[s.rolePill, { backgroundColor: `${colors.gold}15`, borderColor: colors.gold, borderWidth: 1, borderRadius: 6 }]}>
                    <Text style={[s.rolePillText, { color: colors.gold, fontWeight: '900' }]}>✦ {role.toUpperCase()}</Text>
                  </View>
                )}
              </View>
              <Text style={[s.heroSub, { color: colors.textSecondary, fontSize: fontScale(13), fontWeight }]}>
                S&P Group Enterprise Command — {dateStr}
              </Text>
              <View style={s.heroMeta}>
                <LiveDot />
                <Text style={[s.heroTime, { color: colors.gold, fontFamily: typography.fontMono, marginLeft: 8 }]}>{timeStr}</Text>
                <View style={[s.heroDivider, { backgroundColor: colors.border }]} />
                <Text style={[s.heroStatus, { color: colors.emerald, fontWeight: '800' }]}>PORTAL LIVE</Text>
              </View>
            </View>

            {!isPhone && (
              <View style={s.heroRight}>
                {[
                  { label: 'PROJECTS', value: '05 ACTIVE', color: colors.emerald },
                  { label: 'ALERTS', value: '03 OPEN', color: colors.ruby },
                ].map(item => (
                  <View key={item.label} style={[s.heroStat, { borderColor: colors.border, backgroundColor: colors.bgCard, borderRadius: radiusSm, borderWidth: borderThickness }]}>
                    <Text style={[s.heroStatLabel, { color: colors.textMuted, fontWeight }]}>{item.label}</Text>
                    <Text style={[s.heroStatValue, { color: item.color, fontWeight: '900' }]}>{item.value}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={{ height: 16 }} />

        {/* ── KEY METRICS ── */}
        <View style={[s.metricsGrid, { gap: 10 }]}>
          {METRICS.map((m) => (
            <StatCard
              key={m.label}
              label={m.label} value={m.value} sub={m.sub}
              icon={m.icon} color={m.color} trend={m.trend}
              style={{ flexBasis: metricBasis, flexGrow: 1 }}
            />
          ))}
        </View>

        <View style={{ height: 16 }} />

        {/* ── MAIN CONTENT ── */}
        <View style={[s.mainGrid, { flexDirection: twoCol ? 'row' : 'column', gap: 16 }]}>
          
          <View style={[s.col, { flex: twoCol ? 1.6 : 1, gap: 16 }]}>
            <Card>
              <CardHeader title="Department Intelligence" sub="LIVE WORKFORCE METRICS" />
              <View style={{ padding: 16, gap: 14 }}>
                {[
                  { name: 'Construction', present: 142, total: 150, pct: 94 },
                  { name: 'Engineering', present: 45, total: 48, pct: 93 },
                  { name: 'Operations', present: 28, total: 32, pct: 87 },
                ].map((d, i) => (
                  <View key={d.name} style={s.deptRow}>
                    <View style={{ width: 100 }}>
                      <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>{d.name}</Text>
                      <Text style={{ color: colors.textMuted, fontSize: 10 }}>{d.present}/{d.total} Staff</Text>
                    </View>
                    <View style={{ flex: 1, marginHorizontal: 16 }}>
                      <ProgressBar value={d.present} max={d.total} color={[colors.gold, colors.emerald, colors.sapphire][i % 3]} height={6} />
                    </View>
                    <Text style={{ color: colors.textPrimary, fontWeight: '900', fontSize: 12 }}>{d.pct}%</Text>
                  </View>
                ))}
              </View>
            </Card>

            <Card>
              <CardHeader title="Real-time Activity" right={<Badge label="LIVE" type="success" />} />
              <View style={{ paddingVertical: 8 }}>
                {ACTIVITY.map((a, i) => (
                  <View key={i} style={[s.activityRow, { borderBottomColor: colors.border, borderBottomWidth: i === 3 ? 0 : borderThickness }]}>
                    <Avatar name={a.user} color={a.color} size={32} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 18 }}>
                        <Text style={{ fontWeight: '800', color: colors.textPrimary }}>{a.user}</Text> {a.action} <Text style={{ fontWeight: '700', color: colors.textPrimary }}>{a.target}</Text>
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 10, marginTop: 2, fontWeight }}>{a.time} · SYSTEM LOG</Text>
                    </View>
                    <View style={[s.typePill, { backgroundColor: `${a.color}10`, borderColor: `${a.color}30` }]}>
                      <Text style={{ color: a.color, fontSize: 8, fontWeight: '900' }}>{a.type}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          </View>

          <View style={[s.col, { flex: 1, gap: 16 }]}>
            <Card>
              <CardHeader title="System Pulse" />
              <View style={{ padding: 16, gap: 12 }}>
                {[
                  { label: 'Cloud Infrastructure', status: 'Operational', color: colors.emerald },
                  { label: 'Biometric Engine', status: 'Verifying', color: colors.emerald },
                  { label: 'GPS Mesh Network', status: 'Active', color: colors.gold },
                ].map(sys => (
                  <View key={sys.label} style={[s.sysRow, { borderBottomColor: colors.border, borderBottomWidth: borderThickness, paddingBottom: 10 }]}>
                    <LiveDot color={sys.color} />
                    <Text style={{ flex: 1, color: colors.textPrimary, marginLeft: 10, fontWeight: '600', fontSize: 12 }}>{sys.label}</Text>
                    <Text style={{ color: sys.color, fontWeight: '900', fontSize: 10 }}>{sys.status.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
            </Card>

            <Card>
              <CardHeader title="Quick Control" />
              <View style={{ padding: 16, gap: 10 }}>
                <PrimaryBtn label="EXECUTE PAYROLL" icon="flash" onPress={() => {}} />
                <GhostBtn label="GENERATE AUDIT REPORT" icon="file-chart" onPress={() => {}} />
              </View>
            </Card>
          </View>

        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  page: {},
  heroBanner: { overflow: 'hidden', position: 'relative' },
  heroGlow: { position: 'absolute', top: -100, right: -100, width: 300, height: 300, borderRadius: 150, opacity: 0.4 },
  heroAccentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  heroContent: { position: 'relative', justifyContent: 'space-between', alignItems: 'center' },
  heroLeft: { flex: 1 },
  heroHeaderRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12 },
  heroGreeting: { letterSpacing: -0.5 },
  rolePill: { paddingHorizontal: 10, paddingVertical: 4 },
  rolePillText: { fontSize: 9, letterSpacing: 1 },
  heroSub: { marginTop: 4 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  heroTime: { fontSize: 12, fontWeight: '800' },
  heroDivider: { width: 1, height: 14, marginHorizontal: 12 },
  heroStatus: { fontSize: 10, letterSpacing: 1 },
  heroRight: { flexDirection: 'row', gap: 12 },
  heroStat: { paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center', minWidth: 110 },
  heroStatLabel: { fontSize: 8, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 4 },
  heroStatValue: { fontSize: 14 },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  mainGrid: { width: '100%' },
  col: {},
  deptRow: { flexDirection: 'row', alignItems: 'center' },
  activityRow: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  typePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, borderWidth: 1 },
  sysRow: { flexDirection: 'row', alignItems: 'center' },
});
