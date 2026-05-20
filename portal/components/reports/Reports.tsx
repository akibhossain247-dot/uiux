import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';

/**
 * ═══════════════════════════════════════════════════════
 * ULTRA DENSE REPORTS COMMAND MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Custom report builder,
 * dynamic data aggregation, and real-time audit tracing.
 */

const initialReports = [
  { id: 'RPT-001', name: 'Q1 Financial Summary', type: 'Finance', generatedBy: 'Administrator', date: 'May 01, 2026', status: 'Ready' },
  { id: 'RPT-002', name: 'April Attendance Variance', type: 'HR', generatedBy: 'System Auto', date: 'May 02, 2026', status: 'Ready' },
  { id: 'RPT-003', name: 'Project Spend vs Budget', type: 'Projects', generatedBy: 'John Doe', date: 'May 03, 2026', status: 'Processing' },
];

export default function Reports() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();

  const [reports, setReports] = useState(initialReports);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  // Derived Metrics
  const readyCount = reports.filter(r => r.status === 'Ready').length;
  const processingCount = reports.filter(r => r.status === 'Processing').length;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleGenerateReport = (rpt: any) => {
    setReports([{ id: `RPT-00${reports.length + 1}`, status: 'Processing', date: 'Just now', generatedBy: 'Administrator', ...rpt }, ...reports]);
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* ── COMPACT GLOBAL HEADER ── */}
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>📄</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Enterprise Analytics</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Data Warehouse Synced</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="AVAILABLE REPORTS" val={readyCount} color={colors.sapphire} />
          <CompactStat label="PROCESSING" val={processingCount} color={colors.gold} />
          <CompactStat label="DATA INTEGRITY" val="99.9%" color={colors.emerald} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'custom_reports' && <ReportBuilder onSubmit={handleGenerateReport} />}
        {activeTab === 'daily_reports' && <ReportArchive reports={reports} />}
        {activeTab === 'audit_logs' && <AuditLogs />}
        {(!['custom_reports', 'daily_reports', 'audit_logs'].includes(activeTab)) && <ReportArchive reports={reports} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function ReportBuilder({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  
  const [name, setName] = useState('');
  const [type, setType] = useState('Finance');

  const isValid = name;

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Custom Report Generator</Text>
      </View>
      <ScrollView style={{ padding: 24 }}>
        <Text style={{ color: colors.textSecondary, marginBottom: 24, fontSize: 13 }}>
          Configure query parameters. Heavy computational reports may be queued in the background.
        </Text>

        <View style={{ flexDirection: Platform.OS === 'web' && window.innerWidth > 768 ? 'row' : 'column', gap: 24 }}>
          {/* Left Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Report Title <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={name} onChangeText={setName} />
            </View>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Data Domain</Text>
              <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                {['Finance', 'HR', 'Projects', 'Assets'].map(t => (
                  <TouchableOpacity 
                    key={t} onPress={() => setType(t)}
                    style={[styles.typeBtn, type === t ? { backgroundColor: colors.sapphire, borderColor: colors.sapphire } : { borderColor: colors.border }]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: type === t ? '700' : '500', color: type === t ? '#FFF' : colors.textSecondary }}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Right Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View style={{ padding: 16, backgroundColor: `${colors.sapphire}10`, borderRadius: 8, borderWidth: 1, borderColor: `${colors.sapphire}30` }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.sapphire, marginBottom: 4 }}>BI Aggregation Engine</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>Generating custom reports pulls live data across microservices. This action will initiate a background job.</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => { if (isValid) { onSubmit({ name, type }); setName(''); } }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.emerald : colors.bgHover }]} disabled={!isValid}
          >
            <Text style={{ color: isValid ? '#FFF' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>QUEUE REPORT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function ReportArchive({ reports }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Generated Reports Archive</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 80 }]}>ID</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>REPORT TITLE</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1 }]}>DOMAIN</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1 }]}>GENERATED BY</Text>
          <Text style={[styles.th, { color: colors.textMuted, width: 100, textAlign: 'center' }]}>STATUS</Text>
        </View>
        {reports.map((r: any) => (
          <View key={r.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{r.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{r.name}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>{r.date}</Text>
            </View>
            <Text style={[styles.td, { flex: 1, color: colors.textSecondary }]}>{r.type}</Text>
            <Text style={[styles.td, { flex: 1, color: colors.textSecondary }]}>{r.generatedBy}</Text>
            <View style={{ width: 100, alignItems: 'center' }}>
              <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, backgroundColor: r.status === 'Ready' ? `${colors.emerald}15` : `${colors.gold}15` }}>
                <Text style={{ fontSize: 9, fontWeight: '800', color: r.status === 'Ready' ? colors.emerald : colors.gold }}>{r.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function AuditLogs() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>System Audit Trail</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>Live stream of system events, security flags, and configuration changes.</Text>
      </View>
    </View>
  );
}

// ── MICRO COMPONENTS ──

function CompactStat({ label, val, color }: any) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={styles.cStat}>
      <Text style={[styles.cStatLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.cStatVal, { color: color, fontFamily: typography.fontMono }]}>{val}</Text>
    </View>
  );
}

// ── STYLES ──

const styles = StyleSheet.create({
  compactHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderWidth: 1, borderRadius: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  headerSub: { fontSize: 10, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  headerStatsRow: { flexDirection: 'row', gap: 32, display: Platform.OS === 'web' ? 'flex' : 'none' },
  cStat: { alignItems: 'center' },
  cStatLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  cStatVal: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  panel: { borderWidth: 1, overflow: 'hidden' },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  panelTitle: { fontSize: 13, fontWeight: '800', paddingVertical: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  denseRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  th: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  td: { fontSize: 12 },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  typeBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  submitBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
