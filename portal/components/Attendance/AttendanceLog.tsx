/**
 * ═══════════════════════════════════════════════════════
 * ATTENDANCE LOG v4.0 — APPROVAL WORKFLOW
 * ═══════════════════════════════════════════════════════
 * Multi-Stage Verification · Stage Pipeline · Risk Audit
 */

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, Modal, Animated, Platform, FlatList,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePortalTheme, hexToRgba } from '@portal/context/theme';
import { 
  Card, CardHeader, Badge, 
  useBreakpoint, Avatar, 
  PrimaryBtn, GhostBtn
} from '@portal/components/ui/DesignSystem';
import { AttendanceLog as AttendanceLogType, LogType, ApprovalStage, UserRole, MOCK_LOGS } from '../../../src/types/attendance';

const APPROVAL_STAGES: ApprovalStage[] = ['Supervisor', 'Manager', 'ClientHR'];
const STAGE_LABEL: Record<ApprovalStage, string> = { Supervisor: 'SUPERVISOR', Manager: 'MANAGER', ClientHR: 'CLIENT HR' };

export default function AttendanceLog() {
  const { colors, typography, radiusSm, isDark, borderThickness } = usePortalTheme();
  const { isPhone, fontScale, padding } = useBreakpoint();

  const [logs, setLogs] = useState<AttendanceLogType[]>(MOCK_LOGS);
  const [userRole, setUserRole] = useState<UserRole>('supervisor');
  const [filterStatus, setFilterStatus] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const counts = useMemo(() => ({
    total: logs.length,
    pending: logs.filter(l => !l.isRejected && l.currentStage !== 'Approved').length,
    approved: logs.filter(l => l.currentStage === 'Approved').length,
    rejected: logs.filter(l => l.isRejected).length,
  }), [logs]);

  const filtered = useMemo(() => {
    return logs.filter(log => {
      if (filterStatus === 'All') return true;
      if (filterStatus === 'Pending') return !log.isRejected && log.currentStage !== 'Approved';
      if (filterStatus === 'Approved') return log.currentStage === 'Approved';
      if (filterStatus === 'Rejected') return log.isRejected;
      return true;
    });
  }, [logs, filterStatus]);

  const handleApprove = (id: string) => {
    setLogs(prev => prev.map(log => {
      if (log.id !== id) return log;
      const idx = APPROVAL_STAGES.indexOf(log.currentStage as ApprovalStage);
      const next = idx < APPROVAL_STAGES.length - 1 ? APPROVAL_STAGES[idx + 1] : 'Approved';
      return {
        ...log,
        currentStage: next,
        stageHistory: [...log.stageHistory, { stage: log.currentStage as ApprovalStage, by: userRole.toUpperCase(), at: new Date().toLocaleTimeString() }]
      };
    }));
  };

  const fontWeight = typography.fontWeight as any;

  return (
    <View style={styles.root}>
      {/* ── KPI STRIP ── */}
      <View style={[styles.kpiStrip, { borderBottomColor: colors.border, borderBottomWidth: borderThickness }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
          {[
            { label: 'TOTAL', value: counts.total, color: colors.textSecondary },
            { label: 'PENDING', value: counts.pending, color: colors.gold },
            { label: 'APPROVED', value: counts.approved, color: colors.emerald },
            { label: 'REJECTED', value: counts.rejected, color: colors.ruby },
          ].map(k => (
            <View key={k.label} style={[styles.kpiCell, { borderRightColor: colors.border, borderRightWidth: borderThickness }]}>
              <Text style={[styles.kpiVal, { color: k.color, fontSize: fontScale(18) }]}>{k.value}</Text>
              <Text style={[styles.kpiLbl, { color: colors.textMuted, fontSize: fontScale(8), fontWeight }]}>{k.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ── ROLE & FILTERS ── */}
      <View style={[styles.filterBar, { borderBottomColor: colors.border, borderBottomWidth: borderThickness }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text style={[styles.filterLbl, { color: colors.textMuted, fontSize: fontScale(9), fontWeight }]}>ACTING AS:</Text>
          <TouchableOpacity style={[styles.rolePill, { backgroundColor: `${colors.gold}15`, borderColor: colors.gold, borderWidth: 1, borderRadius: 6 }]}>
            <Text style={{ color: colors.gold, fontSize: fontScale(10), fontWeight: '800' }}>{userRole.toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {['All', 'Pending', 'Approved', 'Rejected'].map(s => (
              <FilterChip key={s} label={s} active={filterStatus === s} onPress={() => setFilterStatus(s)} />
            ))}
          </View>
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: padding, paddingTop: 12 }}>
            <LogCard 
              log={item} 
              expanded={expandedId === item.id} 
              onExpand={() => setExpandedId(expandedId === item.id ? null : item.id)}
              onApprove={() => handleApprove(item.id)}
              canApprove={userRole !== 'admin' && !item.isRejected && item.currentStage !== 'Approved'}
            />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

function LogCard({ log, expanded, onExpand, onApprove, canApprove }: any) {
  const { colors, typography, borderThickness, radiusSm } = usePortalTheme();
  const status = log.currentStage === 'Approved' ? 'success' : log.isRejected ? 'error' : 'warning';
  const fontWeight = typography.fontWeight as any;

  return (
    <Card style={{ padding: 0 }}>
      <TouchableOpacity onPress={onExpand} activeOpacity={0.9} style={styles.cardHeader}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <Avatar name={log.name} color={colors.gold} size={36} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 13 }}>{log.name}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight }}>{log.type.toUpperCase()}</Text>
          </View>
        </View>
        <Badge label={log.isRejected ? 'REJECTED' : log.currentStage.toUpperCase()} type={status} />
      </TouchableOpacity>

      <View style={[styles.pipeline, { borderTopColor: colors.border, borderTopWidth: borderThickness }]}>
        {APPROVAL_STAGES.map((s, i) => {
          const done = log.stageHistory.some((h: any) => h.stage === s);
          const current = log.currentStage === s && !log.isRejected;
          const color = done ? colors.emerald : current ? colors.gold : colors.textXMuted;
          return (
            <React.Fragment key={s}>
              <View style={{ alignItems: 'center' }}>
                <View style={[styles.pipeCircle, { backgroundColor: done ? colors.emerald : 'transparent', borderColor: color }]}>
                  <Text style={{ color: done ? '#07101F' : color, fontSize: 8, fontWeight: '900' }}>{done ? '✓' : i + 1}</Text>
                </View>
                <Text style={{ color, fontSize: 7, fontWeight: '800', marginTop: 4 }}>{STAGE_LABEL[s]}</Text>
              </View>
              {i < 2 && <View style={[styles.pipeLine, { backgroundColor: done ? colors.emerald : colors.border }]} />}
            </React.Fragment>
          );
        })}
      </View>

      {expanded && (
        <View style={[styles.cardBody, { borderTopColor: colors.border, borderTopWidth: borderThickness, padding: 16 }]}>
          <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 18 }}>{log.description}</Text>
          <View style={{ height: 16 }} />
          {canApprove && (
            <PrimaryBtn label="APPROVE REQUEST" onPress={onApprove} icon="check-bold" />
          )}
        </View>
      )}
    </Card>
  );
}

function FilterChip({ label, active, onPress }: any) {
  const { colors, radiusSm, borderThickness } = usePortalTheme();
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[styles.chip, { 
        backgroundColor: active ? `${colors.gold}15` : colors.bgHover,
        borderColor: active ? colors.gold : colors.border,
        borderWidth: borderThickness,
        borderRadius: radiusSm
      }]}
    >
      <Text style={{ color: active ? colors.gold : colors.textSecondary, fontSize: 10, fontWeight: '800' }}>{label.toUpperCase()}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  kpiStrip: { flexDirection: 'row' },
  kpiCell: { paddingHorizontal: 20, paddingVertical: 12, minWidth: 100, alignItems: 'center' },
  kpiVal: { fontWeight: '900' },
  kpiLbl: { marginTop: 2, letterSpacing: 1 },
  filterBar: { padding: 16 },
  filterLbl: { letterSpacing: 0.5 },
  rolePill: { paddingHorizontal: 10, paddingVertical: 4 },
  chip: { paddingHorizontal: 12, paddingVertical: 6 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  pipeline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 20 },
  pipeCircle: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  pipeLine: { flex: 1, height: 2, marginHorizontal: 8, marginTop: -12 },
  cardBody: {},
});
