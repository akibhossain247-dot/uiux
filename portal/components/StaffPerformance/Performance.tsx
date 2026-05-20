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
 * ULTRA DENSE PERFORMANCE MANAGEMENT MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: KPI target setting,
 * performance tracking, and annual review scheduling.
 */

const initialReviews = [
  { id: 'REV-001', employee: 'Lim Wei Ming', role: 'Senior Engineer', score: 92, kpi: 'Achieved', status: 'Completed', date: 'Dec 2025' },
  { id: 'REV-002', employee: 'Raj Kumar', role: 'Site Supervisor', score: 78, kpi: 'Partial', status: 'Pending Review', date: 'May 2026' },
  { id: 'REV-003', employee: 'Sarah Tan', role: 'Project Manager', score: 0, kpi: 'Not Started', status: 'Draft', date: 'Jun 2026' },
];

export default function Performance() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();

  const [reviews, setReviews] = useState(initialReviews);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleCreateReview = (review: any) => {
    setReviews([{ id: `REV-00${reviews.length + 1}`, status: 'Draft', score: 0, kpi: 'Not Started', date: 'Today', ...review }, ...reviews]);
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: newStatus, score: newStatus === 'Completed' ? 85 : r.score, kpi: newStatus === 'Completed' ? 'Achieved' : r.kpi } : r));
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>🎯</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Performance & KPIs</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Appraisal Season Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="PENDING REVIEWS" val={reviews.filter(r => r.status === 'Pending Review').length} color={colors.gold} />
          <CompactStat label="TOP ACHIEVERS" val={reviews.filter(r => r.score > 90).length} color={colors.sapphire} />
          <CompactStat label="COMPLETION" val="33%" color={colors.emerald} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'performance_review' && <ReviewForm onSubmit={handleCreateReview} />}
        {activeTab === 'target_achievement' && <AppraisalGrid reviews={reviews} onStatusChange={handleStatusChange} />}
        {activeTab === 'kpi_settings' && <KPISettings />}
        {(!['performance_review', 'target_achievement', 'kpi_settings'].includes(activeTab)) && <AppraisalGrid reviews={reviews} onStatusChange={handleStatusChange} />}
      </Animated.View>
    </View>
  );
}

function ReviewForm({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  
  const [employee, setEmployee] = useState('');
  const [role, setRole] = useState('');

  const isValid = employee && role;

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Initiate Performance Review</Text>
      </View>
      <ScrollView style={{ padding: 24 }}>
        <View style={{ flexDirection: Platform.OS === 'web' && window.innerWidth > 768 ? 'row' : 'column', gap: 24 }}>
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Employee Name <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={employee} onChangeText={setEmployee} />
            </View>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Job Role / Title <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={role} onChangeText={setRole} />
            </View>
          </View>
          <View style={{ flex: 1, gap: 20 }}>
            <View style={{ padding: 16, backgroundColor: `${colors.sapphire}10`, borderRadius: 8, borderWidth: 1, borderColor: `${colors.sapphire}30` }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.sapphire, marginBottom: 4 }}>Appraisal Notice</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>Initiating a review will notify the employee to complete their self-assessment before managerial scoring.</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => { if (isValid) { onSubmit({ employee, role }); setEmployee(''); setRole(''); } }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.emerald : colors.bgHover }]} disabled={!isValid}
          >
            <Text style={{ color: isValid ? '#FFF' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>INITIATE REVIEW</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function AppraisalGrid({ reviews, onStatusChange }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Global Appraisal Matrix</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 80 }]}>REV ID</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>EMPLOYEE INFO</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1, textAlign: 'center' }]}>SCORE</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1, textAlign: 'center' }]}>KPI STATUS</Text>
          <Text style={[styles.th, { color: colors.textMuted, width: 140, textAlign: 'center' }]}>ACTION</Text>
        </View>
        {reviews.map((r: any) => (
          <View key={r.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{r.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{r.employee}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>{r.role} · {r.date}</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.td, { fontWeight: '800', color: r.score >= 90 ? colors.emerald : r.score >= 70 ? colors.sapphire : colors.gold }]}>
                {r.score > 0 ? `${r.score}/100` : '---'}
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[styles.td, { fontWeight: '600', color: r.kpi === 'Achieved' ? colors.emerald : colors.textSecondary }]}>{r.kpi}</Text>
            </View>
            <View style={{ width: 140, alignItems: 'center' }}>
              {r.status === 'Completed' ? (
                <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, backgroundColor: `${colors.emerald}15` }}>
                  <Text style={{ fontSize: 9, fontWeight: '800', color: colors.emerald }}>COMPLETED</Text>
                </View>
              ) : (
                <TouchableOpacity 
                  onPress={() => onStatusChange(r.id, 'Completed')}
                  style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, backgroundColor: colors.gold }}
                >
                  <Text style={{ fontSize: 9, fontWeight: '800', color: '#000' }}>{r.status === 'Draft' ? 'SEND FORM' : 'FINALIZE'}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function KPISettings() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Global KPI Master Config</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>Configure default KPI metrics for technical and non-technical staff across all departments.</Text>
      </View>
    </View>
  );
}

function CompactStat({ label, val, color }: any) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={styles.cStat}>
      <Text style={[styles.cStatLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.cStatVal, { color: color, fontFamily: typography.fontMono }]}>{val}</Text>
    </View>
  );
}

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
  submitBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
