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
  useWindowDimensions,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';

/**
 * ═══════════════════════════════════════════════════════
 * ULTRA DENSE PROJECTS COMMAND MODULE v10.0 (Production)
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Includes stateful project 
 * initialization, resource allocation matrices, and phase tracking.
 */

const initialProjects = [
  { id: 'PRJ-801', name: 'Downtown Commercial Tower', client: 'Alpha Corp', budget: 14500000, phase: 'Construction', progress: 45, status: 'Active' },
  { id: 'PRJ-802', name: 'Suburban Residential Hub', client: 'Beta Estates', budget: 8200000, phase: 'Planning', progress: 12, status: 'Pending' },
  { id: 'PRJ-803', name: 'Marina Tech Park Fit-out', client: 'Gamma Systems', budget: 3400000, phase: 'Handover', progress: 98, status: 'Active' },
];

export default function Projects() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();
  const { width, isPhone, isTablet, isDesktop } = useBreakpoint();

  const [projects, setProjects] = useState(initialProjects);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  // Derived Metrics
  const activeCount = projects.filter(p => p.status === 'Active').length;
  const totalBudget = projects.reduce((acc, curr) => acc + curr.budget, 0);

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleInitProject = (proj: any) => {
    setProjects([{ id: `PRJ-80${projects.length + 1}`, status: 'Pending', progress: 0, phase: 'Initiation', ...proj }, ...projects]);
  };

  const handlePhaseChange = (id: string, newPhase: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, phase: newPhase, progress: newPhase === 'Handover' ? 95 : p.progress } : p));
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* ── COMPACT GLOBAL HEADER ── */}
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>🏗️</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Project Command</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Global Portfolio Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="ACTIVE SITES" val={activeCount} color={colors.sapphire} />
          <CompactStat label="PORTFOLIO VALUE" val={`$${(totalBudget / 1000000).toFixed(1)}M`} color={colors.emerald} />
          <CompactStat label="PENDING TENDERS" val={projects.length - activeCount} color={colors.gold} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'project_setup' && <ProjectInitForm onSubmit={handleInitProject} />}
        {activeTab === 'task_mgmt' && <ProjectTracking projects={projects} onPhaseChange={handlePhaseChange} />}
        {activeTab === 'resource_allocation' && <ResourceAllocation projects={projects} />}
        {(!['project_setup', 'task_mgmt', 'resource_allocation'].includes(activeTab)) && <ProjectTracking projects={projects} onPhaseChange={handlePhaseChange} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function ProjectInitForm({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  const { isPhone, isTablet, isDesktop } = useBreakpoint();
  
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [budget, setBudget] = useState('');

  const isValid = name && client && budget && !isNaN(Number(budget));

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Initialize Project Charter</Text>
      </View>
      <ScrollView style={{ padding: isPhone ? 16 : 24 }}>
        <Text style={{ color: colors.textSecondary, marginBottom: 24, fontSize: 13 }}>
          Deploy a new project workspace. This will immediately trigger the PMO pipeline and lock initial baseline estimates.
        </Text>

        <View style={{ flexDirection: isPhone ? 'column' : 'row', gap: isPhone ? 16 : 24 }}>
          {/* Left Column */}
          <View style={{ flex: 1, gap: isPhone ? 12 : 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Project Title <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput 
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} 
                placeholder="e.g. Nexus Tech Hub"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
              />
            </View>

            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Client / Sponsor <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput 
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} 
                placeholder="e.g. S&P Holdings"
                placeholderTextColor={colors.textMuted}
                value={client}
                onChangeText={setClient}
              />
            </View>
          </View>

          {/* Right Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Approved Budget (USD) <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput 
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} 
                placeholder="e.g. 5000000"
                keyboardType="numeric"
                placeholderTextColor={colors.textMuted}
                value={budget}
                onChangeText={setBudget}
              />
            </View>
            <View style={{ padding: 16, backgroundColor: `${colors.sapphire}10`, borderRadius: 8, borderWidth: 1, borderColor: `${colors.sapphire}30` }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.sapphire, marginBottom: 4 }}>PMO Governance Warning</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>Initializing this project assigns it a "Pending" state. Construction cannot commence until the budget is explicitly authorized by Finance.</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => {
              if (isValid) {
                onSubmit({ name, client, budget: Number(budget) });
                setName(''); setClient(''); setBudget('');
              }
            }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.emerald : colors.bgHover }]}
            disabled={!isValid}
          >
            <Text style={{ color: isValid ? '#FFF' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>CREATE CHARTER</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function ProjectTracking({ projects, onPhaseChange }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();
  const phases = ['Initiation', 'Planning', 'Construction', 'Handover'];

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Global Portfolio Tracking</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>PROJECT DETAILS</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1 }]}>BUDGET</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1 }]}>PROGRESS</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 3 }]}>LIFECYCLE PHASE</Text>
        </View>
        {projects.map((p: any) => (
          <View key={p.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{p.name}</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted, fontFamily: typography.fontMono }}>{p.id} · {p.client}</Text>
            </View>
            <Text style={[styles.td, { flex: 1, color: colors.textSecondary, fontWeight: '600' }]}>${(p.budget / 1000000).toFixed(1)}M</Text>
            
            <View style={{ flex: 1, paddingRight: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ fontSize: 10, color: colors.textPrimary, fontWeight: '800' }}>{p.progress}%</Text>
              </View>
              <View style={{ height: 6, backgroundColor: colors.bgHover, borderRadius: 3, overflow: 'hidden' }}>
                <View style={{ height: '100%', width: `${p.progress}%`, backgroundColor: p.progress > 80 ? colors.emerald : colors.sapphire }} />
              </View>
            </View>

            <View style={{ flex: 3, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {phases.map(phase => (
                <TouchableOpacity 
                  key={phase}
                  onPress={() => onPhaseChange(p.id, phase)}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 4, borderWidth: 1,
                    backgroundColor: p.phase === phase ? `${colors.emerald}20` : 'transparent',
                    borderColor: p.phase === phase ? colors.emerald : colors.border
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: '700', color: p.phase === phase ? colors.emerald : colors.textSecondary }}>{phase.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function ResourceAllocation({ projects }: any) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Resource Cost Matrix</Text>
      <View style={{ padding: 20 }}>
        {projects.map((p: any) => (
          <View key={p.id} style={{ padding: 16, backgroundColor: colors.bg2, borderWidth: 1, borderColor: colors.border, borderRadius: 8, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ fontSize: 14, fontWeight: '700', color: colors.textPrimary }}>{p.name}</Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>Status: {p.status}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.sapphire }}>$ {(p.budget * 0.45).toLocaleString()} Allocated</Text>
              <Text style={{ fontSize: 11, fontWeight: '500', color: colors.textMuted, marginTop: 4 }}>45% of Total Budget</Text>
            </View>
          </View>
        ))}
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
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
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
