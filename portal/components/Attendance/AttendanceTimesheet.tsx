/**
 * ═══════════════════════════════════════════════════════
 * ATTENDANCE TIMESHEET v4.0 — WORKFORCE CHRONICLE
 * ═══════════════════════════════════════════════════════
 * Monthly Review · OT Analysis · Policy Verification
 */

import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  FlatList, Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePortalTheme } from '@portal/context/theme';
import { 
  Card, CardHeader, Badge, 
  useBreakpoint, Avatar, 
  SectionHeader, GhostBtn, ProgressBar
} from '@portal/components/ui/DesignSystem';

const MOCK_TIMESHEET = [
  { id: '1', date: '2026-05-01', day: 'Fri', clockIn: '08:52', clockOut: '18:15', status: 'Present', ot: '1.2h', total: '9.3h', color: '#10B981' },
  { id: '2', date: '2026-05-02', day: 'Sat', clockIn: '--:--', clockOut: '--:--', status: 'Off Day', ot: '--', total: '--', color: '#6B7280' },
  { id: '3', date: '2026-05-04', day: 'Mon', clockIn: '09:12', clockOut: '18:05', status: 'Late', ot: '--', total: '8.8h', color: '#F59E0B' },
  { id: '4', date: '2026-05-05', day: 'Tue', clockIn: '08:45', clockOut: '19:30', status: 'Present', ot: '2.5h', total: '10.7h', color: '#10B981' },
  { id: '5', date: '2026-05-06', day: 'Wed', clockIn: '08:58', clockOut: '18:10', status: 'Present', ot: '1.1h', total: '9.2h', color: '#10B981' },
];

export default function AttendanceTimesheet() {
  const { colors, typography, borderThickness, radiusSm, isDark } = usePortalTheme();
  const { isPhone, isTablet, fontScale, padding } = useBreakpoint();

  const [month, setMonth] = useState('MAY 2026');
  const fontWeight = typography.fontWeight as any;

  return (
    <View style={styles.root}>
      {/* ── SELECTOR ── */}
      <View style={[styles.selector, { borderBottomColor: colors.border, borderBottomWidth: borderThickness, padding }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={[styles.selTitle, { color: colors.textPrimary, fontWeight: '800', fontSize: fontScale(16) }]}>{month}</Text>
            <Text style={[styles.selSub, { color: colors.textMuted, fontSize: fontScale(10), fontWeight }]}>PERSONAL TIME LOG</Text>
          </View>
          <GhostBtn label="Change Month" onPress={() => {}} icon="calendar-month" />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding, gap: 16 }}>
        
        {/* ── SUMMARY CARD ── */}
        <Card style={{ padding: 16 }}>
          <SectionHeader title="Monthly Summary" />
          <View style={styles.summaryRow}>
            <SummaryItem label="TOTAL DAYS" value="22" color={colors.textSecondary} />
            <SummaryItem label="PRESENT" value="18" color={colors.emerald} />
            <SummaryItem label="LATE" value="2" color={colors.gold} />
            <SummaryItem label="OVERTIME" value="14.5h" color={colors.sapphire} />
          </View>
        </Card>

        {/* ── TIMESHEET LOG ── */}
        <Card>
          <CardHeader title="Daily Logs" />
          <View style={[styles.tableHead, { backgroundColor: isDark ? colors.bg2 : '#F9F7F2', borderBottomColor: colors.border, borderBottomWidth: borderThickness }]}>
            <Text style={[styles.th, { flex: 1, color: colors.textMuted }]}>DATE</Text>
            <Text style={[styles.th, { flex: 1, color: colors.textMuted, textAlign: 'center' }]}>CLOCK IN/OUT</Text>
            {!isPhone && <Text style={[styles.th, { flex: 0.8, color: colors.textMuted, textAlign: 'center' }]}>OT</Text>}
            <Text style={[styles.th, { flex: 1, color: colors.textMuted, textAlign: 'right' }]}>STATUS</Text>
          </View>
          
          {MOCK_TIMESHEET.map((item, i) => (
            <View key={item.id} style={[styles.row, { borderBottomWidth: i === MOCK_TIMESHEET.length - 1 ? 0 : borderThickness, borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 12 }}>{item.day}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 9 }}>{item.date.slice(5)}</Text>
              </View>
              
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ color: colors.textPrimary, fontFamily: typography.fontMono, fontSize: 11, fontWeight: '700' }}>{item.clockIn} — {item.clockOut}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 8 }}>{item.total}</Text>
              </View>

              {!isPhone && (
                <View style={{ flex: 0.8, alignItems: 'center' }}>
                  <Text style={{ color: item.ot !== '--' ? colors.sapphire : colors.textXMuted, fontWeight: '900', fontSize: 11 }}>{item.ot}</Text>
                </View>
              )}

              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Badge label={item.status.toUpperCase()} type={item.status === 'Present' ? 'success' : item.status === 'Late' ? 'warning' : 'neutral'} />
              </View>
            </View>
          ))}
        </Card>

      </ScrollView>
    </View>
  );
}

function SummaryItem({ label, value, color }: any) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color, fontSize: 18, fontWeight: '900' }}>{value}</Text>
      <Text style={{ color: colors.textMuted, fontSize: 8, fontWeight: '800', letterSpacing: 0.5, marginTop: 4 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  selector: {},
  selTitle: { letterSpacing: -0.2 },
  selSub: { marginTop: 2, letterSpacing: 1 },
  summaryRow: { flexDirection: 'row', paddingTop: 8 },
  tableHead: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  th: { fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
});
