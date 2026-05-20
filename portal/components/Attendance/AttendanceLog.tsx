// ─────────────────────────────────────────────────────────────────────────────
// AttendanceLog.tsx — Multi-Stage Approval Workflow v3
// Supervisor → Manager → ClientHR · Reject · Modal · Animated
// Responsive: Web / Android / iOS · Dark Industrial
// NO padding · NO margin · NO gap · NO borderRadius
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, Modal, Animated, Platform, useWindowDimensions,
  UIManager, LayoutAnimation, FlatList,
} from 'react-native';
import {
  DS, MOCK_LOGS,
  AttendanceLog as AttendanceLogType,
  LogType, ApprovalStage, UserRole,
} from '../../../src/types/attendance';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const V = ({ n }: { n: number }) => <View style={{ height: n }} />;
const H = ({ n }: { n: number }) => <View style={{ width: n }} />;

// ─── Constants ────────────────────────────────────────────────────────────────
const APPROVAL_STAGES: ApprovalStage[] = ['Supervisor', 'Manager', 'ClientHR'];
const ROLE_TO_STAGE: Record<UserRole, ApprovalStage | null> = {
  supervisor: 'Supervisor', manager: 'Manager', clienthr: 'ClientHR', admin: null,
};
const STAGE_LABEL: Record<ApprovalStage, string> = {
  Supervisor: 'SUPERVISOR', Manager: 'MANAGER', ClientHR: 'CLIENT HR',
};
const TYPE_CFG: Record<LogType, { color: string; bg: string; icon: string }> = {
  'Manual Adjustment': { color: DS.cobalt, bg: DS.cobaltBg, icon: '✏' },
  'Overtime': { color: DS.amber, bg: DS.amberBg, icon: '⚡' },
  'Leave': { color: DS.phosphor, bg: DS.phosphBg, icon: '◈' },
  'Late Excuse': { color: DS.ruby, bg: DS.rubyBg, icon: '⏱' },
  'Early Departure': { color: DS.violet, bg: `${DS.violet}1A`, icon: '↙' },
};

type LogStatus = 'Pending' | 'Approved' | 'Rejected';

function getLogStatus(log: AttendanceLogType): LogStatus {
  if (log.isRejected) return 'Rejected';
  if (log.currentStage === 'Approved') return 'Approved';
  return 'Pending';
}
function getNextStage(current: ApprovalStage): ApprovalStage | 'Approved' {
  const idx = APPROVAL_STAGES.indexOf(current);
  return idx < APPROVAL_STAGES.length - 1 ? APPROVAL_STAGES[idx + 1] : 'Approved';
}
function nowLabel() {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} · ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
}
function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

// ─── Stage Pipeline ───────────────────────────────────────────────────────────
function StagePipeline({ log }: { log: AttendanceLogType }) {
  const status = getLogStatus(log);
  return (
    <View style={styles.pipeline}>
      {APPROVAL_STAGES.map((stage, idx) => {
        const done = log.stageHistory.some(h => h.stage === stage);
        const isCurrent = !log.isRejected && log.currentStage === stage;
        const isRejHere = log.isRejected && log.rejectStage === stage;
        const color = isRejHere ? DS.ruby
          : done || status === 'Approved' ? DS.phosphor
            : isCurrent ? DS.gold : DS.wire;
        return (
          <React.Fragment key={stage}>
            <View style={styles.pipeNode}>
              <View style={[styles.pipeCircle, {
                borderColor: color,
                backgroundColor: (done || status === 'Approved') ? color : DS.night,
              }]}>
                <Text style={[styles.pipeCircleText, {
                  color: done || status === 'Approved' ? DS.obsidian : color,
                }]}>
                  {isRejHere ? '✕' : done || status === 'Approved' ? '✓' : String(idx + 1)}
                </Text>
              </View>
              <V n={4} />
              <Text style={[styles.pipeLabel, { color }]}>{STAGE_LABEL[stage]}</Text>
              {isCurrent && (
                <>
                  <V n={2} />
                  <Text style={styles.pipePending}>PENDING</Text>
                </>
              )}
            </View>
            {idx < APPROVAL_STAGES.length - 1 && (
              <View style={[styles.pipeLine, {
                backgroundColor: done || status === 'Approved' ? DS.phosphor : DS.wire,
              }]} />
            )}
          </React.Fragment>
        );
      })}
      {/* Final Approved node */}
      <View style={styles.pipeLine} />
      <View style={styles.pipeNode}>
        <View style={[styles.pipeCircle, {
          borderColor: status === 'Approved' ? DS.phosphor : DS.wire,
          backgroundColor: status === 'Approved' ? DS.phosphor : DS.night,
        }]}>
          <Text style={[styles.pipeCircleText, {
            color: status === 'Approved' ? DS.obsidian : DS.wire,
          }]}>✓</Text>
        </View>
        <V n={4} />
        <Text style={[styles.pipeLabel, { color: status === 'Approved' ? DS.phosphor : DS.wire }]}>DONE</Text>
      </View>
    </View>
  );
}

// ─── Log Card ─────────────────────────────────────────────────────────────────
function LogCard({
  log, isMobile, onApprove, onReject, onExpand, isExpanded, userRole,
}: {
  log: AttendanceLogType;
  isMobile: boolean;
  onApprove: (id: string) => void;
  onReject: (log: AttendanceLogType) => void;
  onExpand: (id: string) => void;
  isExpanded: boolean;
  userRole: UserRole;
}) {
  const status = getLogStatus(log);
  const typeCfg = TYPE_CFG[log.type] ?? { color: DS.silver, bg: DS.grid, icon: '◇' };
  const initials = getInitials(log.name);
  const canAct = ROLE_TO_STAGE[userRole] === log.currentStage && status === 'Pending';
  const heightAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [isExpanded]);

  const statusColor = status === 'Approved' ? DS.phosphor : status === 'Rejected' ? DS.ruby : DS.gold;
  const statusBg = status === 'Approved' ? DS.phosphBg : status === 'Rejected' ? DS.rubyBg : DS.goldBg2;

  const priorityColor = log.priority === 'high' ? DS.ruby : log.priority === 'medium' ? DS.amber : DS.silver;

  return (
    <View style={[styles.card, log.isRejected && { borderLeftColor: DS.ruby, borderLeftWidth: 2 }]}>
      {/* Card Header */}
      <TouchableOpacity
        style={styles.cardHeader}
        onPress={() => onExpand(log.id)}
        activeOpacity={0.8}
      >
        {/* Priority stripe */}
        <View style={[styles.priorityStripe, { backgroundColor: priorityColor }]} />

        {/* Type icon */}
        <View style={[styles.typeIcon, { backgroundColor: typeCfg.bg, borderColor: typeCfg.color + '40' }]}>
          <Text style={[styles.typeIconText, { color: typeCfg.color }]}>{typeCfg.icon}</Text>
        </View>
        <H n={12} />

        {/* Avatar */}
        <View style={styles.logAvatar}>
          <Text style={styles.logAvatarText}>{initials}</Text>
        </View>
        <H n={10} />

        {/* Main info */}
        <View style={{ flex: 1 }}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardName} numberOfLines={1}>{log.name.toUpperCase()}</Text>
            <H n={8} />
            <View style={[styles.statusBadge, { backgroundColor: statusBg, borderColor: statusColor + '50' }]}>
              <Text style={[styles.statusBadgeText, { color: statusColor }]}>{status.toUpperCase()}</Text>
            </View>
          </View>
          <View style={styles.cardSubRow}>
            <Text style={[styles.cardType, { color: typeCfg.color }]}>{log.type}</Text>
            <Text style={styles.cardDot}> · </Text>
            <Text style={styles.cardDept}>{log.department}</Text>
            {!isMobile && (
              <>
                <Text style={styles.cardDot}> · </Text>
                <Text style={styles.cardDate}>{log.date}</Text>
              </>
            )}
          </View>
        </View>

        {/* Right: ID + expand */}
        <View style={styles.cardRight}>
          <Text style={styles.cardId}>{log.id}</Text>
          <V n={2} />
          <Text style={styles.expandArrow}>{isExpanded ? '▲' : '▼'}</Text>
        </View>
      </TouchableOpacity>

      {/* Stage pipeline */}
      <View style={styles.pipelineWrap}>
        <StagePipeline log={log} />
      </View>

      {/* Expanded detail */}
      {isExpanded && (
        <View style={styles.cardBody}>
          {/* Description */}
          <View style={styles.descBlock}>
            <Text style={styles.descLabel}>REQUEST DESCRIPTION</Text>
            <V n={6} />
            <Text style={styles.descText}>{log.description}</Text>
          </View>

          {/* Meta grid */}
          <View style={styles.metaGrid}>
            {[
              { label: 'SUBMITTED', value: log.submittedAt },
              { label: 'DATE', value: log.date },
              ...(log.hours ? [{ label: 'HOURS', value: `${log.hours}h` }] : []),
              ...(log.attachmentCount ? [{ label: 'ATTACHMENTS', value: `${log.attachmentCount} FILE(S)` }] : []),
            ].map(m => (
              <View key={m.label} style={styles.metaCell}>
                <Text style={styles.metaCellLabel}>{m.label}</Text>
                <Text style={styles.metaCellVal}>{m.value}</Text>
              </View>
            ))}
          </View>

          {/* Stage history */}
          {log.stageHistory.length > 0 && (
            <View style={styles.historyBlock}>
              <Text style={styles.historyTitle}>APPROVAL TRAIL</Text>
              {log.stageHistory.map((h, i) => (
                <View key={i} style={styles.historyRow}>
                  <View style={[styles.historyDot, { backgroundColor: DS.phosphor }]} />
                  <H n={10} />
                  <Text style={styles.historyStage}>{STAGE_LABEL[h.stage]}</Text>
                  <H n={8} />
                  <Text style={styles.historyBy}>{h.by}</Text>
                  <H n={8} />
                  <Text style={styles.historyAt}>{h.at}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Reject reason */}
          {log.isRejected && log.rejectReason && (
            <View style={styles.rejectBlock}>
              <Text style={styles.rejectLabel}>REJECTION REASON — {log.rejectStage?.toUpperCase()}</Text>
              <V n={6} />
              <Text style={styles.rejectText}>{log.rejectReason}</Text>
              {log.rejectBy && (
                <>
                  <V n={4} />
                  <Text style={styles.rejectBy}>— {log.rejectBy}</Text>
                </>
              )}
            </View>
          )}

          {/* Action buttons */}
          {canAct && (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.approveBtn}
                onPress={() => onApprove(log.id)}
                activeOpacity={0.85}
              >
                <Text style={styles.approveBtnText}>
                  ✓ APPROVE → {getNextStage(log.currentStage as ApprovalStage).toUpperCase()}
                </Text>
              </TouchableOpacity>
              <H n={8} />
              <TouchableOpacity
                style={styles.rejectBtn}
                onPress={() => onReject(log)}
                activeOpacity={0.85}
              >
                <Text style={styles.rejectBtnText}>✕ REJECT</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ─── Reject Modal ─────────────────────────────────────────────────────────────
function RejectModal({ log, visible, onConfirm, onCancel }: {
  log: AttendanceLogType | null;
  visible: boolean;
  onConfirm: (id: string, reason: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState('');
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: visible ? 1 : 0,
      useNativeDriver: true,
      speed: 22, bounciness: 4,
    }).start();
    if (!visible) setReason('');
  }, [visible]);

  if (!log) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalOverlay}>
        <Animated.View style={[
          styles.modalBox,
          { transform: [{ translateY: slideAnim.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }] },
        ]}>
          <View style={styles.modalHeader}>
            <View style={[styles.modalHeaderAccent, { backgroundColor: DS.ruby }]} />
            <Text style={styles.modalTitle}>REJECT REQUEST</Text>
            <TouchableOpacity onPress={onCancel} activeOpacity={0.75} style={styles.modalClose}>
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <Text style={styles.modalMeta}>
              <Text style={{ color: DS.gold }}>{log.id}</Text> · {log.name} · {log.type.toUpperCase()}
            </Text>
            <V n={12} />
            <Text style={styles.modalReasonLabel}>REJECTION REASON *</Text>
            <V n={6} />
            <TextInput
              style={styles.modalReasonInput}
              value={reason}
              onChangeText={setReason}
              multiline
              numberOfLines={4}
              placeholder="Enter reason for rejection..."
              placeholderTextColor={DS.fog}
              textAlignVertical="top"
            />
            <V n={14} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={onCancel} activeOpacity={0.75}>
                <Text style={styles.modalCancelText}>CANCEL</Text>
              </TouchableOpacity>
              <H n={8} />
              <TouchableOpacity
                style={[styles.modalConfirmBtn, !reason.trim() && { opacity: 0.4 }]}
                disabled={!reason.trim()}
                onPress={() => onConfirm(log.id, reason.trim())}
                activeOpacity={0.85}
              >
                <Text style={styles.modalConfirmText}>✕ CONFIRM REJECT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AttendanceLog() {
  const { width: SW } = useWindowDimensions();
  const isMobile = SW < 600;
  const isTablet = SW >= 600 && SW < 1024;
  const isDesktop = SW >= 1024;

  const [logs, setLogs] = useState<AttendanceLogType[]>(MOCK_LOGS);
  const [userRole, setUserRole] = useState<UserRole>('supervisor');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [filterType, setFilterType] = useState<LogType | 'All'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AttendanceLogType | null>(null);
  const [showRolePanel, setShowRolePanel] = useState(false);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  }, []);

  const handleApprove = useCallback((id: string) => {
    setLogs(prev => prev.map(log => {
      if (log.id !== id) return log;
      const next = getNextStage(log.currentStage as ApprovalStage);
      return {
        ...log,
        currentStage: next,
        stageHistory: [...log.stageHistory, {
          stage: log.currentStage as ApprovalStage,
          by: userRole.toUpperCase(),
          at: nowLabel(),
        }],
      };
    }));
  }, [userRole]);

  const handleRejectConfirm = useCallback((id: string, reason: string) => {
    setLogs(prev => prev.map(log => {
      if (log.id !== id) return log;
      return {
        ...log,
        isRejected: true,
        rejectStage: log.currentStage as ApprovalStage,
        rejectReason: reason,
        rejectBy: userRole.toUpperCase(),
      };
    }));
    setRejectTarget(null);
  }, [userRole]);

  const filtered = useMemo(() => {
    return logs.filter(log => {
      const status = getLogStatus(log);
      if (filterStatus !== 'All' && status !== filterStatus) return false;
      if (filterType !== 'All' && log.type !== filterType) return false;
      return true;
    });
  }, [logs, filterStatus, filterType]);

  // Summary counts
  const counts = useMemo(() => ({
    total: logs.length,
    pending: logs.filter(l => getLogStatus(l) === 'Pending').length,
    approved: logs.filter(l => getLogStatus(l) === 'Approved').length,
    rejected: logs.filter(l => getLogStatus(l) === 'Rejected').length,
  }), [logs]);

  const ROLES: UserRole[] = ['supervisor', 'manager', 'clienthr', 'admin'];
  const LOG_TYPES: (LogType | 'All')[] = ['All', 'Manual Adjustment', 'Overtime', 'Leave', 'Late Excuse', 'Early Departure'];
  const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Rejected'] as const;

  const renderCard = useCallback(({ item }: { item: AttendanceLogType }) => (
    <LogCard
      log={item}
      isMobile={isMobile}
      onApprove={handleApprove}
      onReject={setRejectTarget}
      onExpand={toggleExpand}
      isExpanded={expandedId === item.id}
      userRole={userRole}
    />
  ), [isMobile, handleApprove, toggleExpand, expandedId, userRole]);

  return (
    <View style={styles.root}>

      {/* ── Summary KPI Bar ── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.kpiStrip} bounces={false}>
        <View style={styles.kpiStripRow}>
          {[
            { label: 'TOTAL', value: counts.total, color: DS.silver },
            { label: 'PENDING', value: counts.pending, color: DS.gold },
            { label: 'APPROVED', value: counts.approved, color: DS.phosphor },
            { label: 'REJECTED', value: counts.rejected, color: DS.ruby },
          ].map(k => (
            <View key={k.label} style={[styles.kpiStripCell, { borderTopColor: k.color }]}>
              <Text style={[styles.kpiStripVal, { color: k.color }]}>{k.value}</Text>
              <Text style={styles.kpiStripLabel}>{k.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* ── Role Switcher ── */}
      <View style={styles.roleBar}>
        <Text style={styles.roleBarLabel}>ACTING AS:</Text>
        <H n={8} />
        <TouchableOpacity
          style={styles.roleToggle}
          onPress={() => setShowRolePanel(p => !p)}
          activeOpacity={0.75}
        >
          <Text style={styles.roleToggleText}>{userRole.toUpperCase()}</Text>
          <H n={6} />
          <Text style={styles.roleToggleArrow}>{showRolePanel ? '▲' : '▼'}</Text>
        </TouchableOpacity>
      </View>

      {showRolePanel && (
        <View style={styles.rolePanel}>
          <View style={styles.rolePanelRow}>
            {ROLES.map(r => (
              <TouchableOpacity
                key={r}
                style={[styles.roleBtn, userRole === r && styles.roleBtnActive]}
                onPress={() => { setUserRole(r); setShowRolePanel(false); }}
                activeOpacity={0.75}
              >
                <Text style={[styles.roleBtnText, userRole === r && { color: DS.gold }]}>
                  {r.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* ── Filters ── */}
      <View style={styles.filterBar}>
        {/* Status filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
          <View style={styles.filterPillRow}>
            <Text style={styles.filterGroupLabel}>STATUS</Text>
            <H n={8} />
            {STATUS_FILTERS.map(s => (
              <TouchableOpacity
                key={s}
                style={[
                  styles.filterPill,
                  filterStatus === s && {
                    borderColor: s === 'Approved' ? DS.phosphor : s === 'Rejected' ? DS.ruby : s === 'Pending' ? DS.gold : DS.silver,
                    backgroundColor: s === 'Approved' ? DS.phosphBg : s === 'Rejected' ? DS.rubyBg : s === 'Pending' ? DS.goldBg2 : DS.grid,
                  },
                ]}
                onPress={() => setFilterStatus(s as any)}
                activeOpacity={0.75}
              >
                <Text style={[
                  styles.filterPillText,
                  filterStatus === s && {
                    color: s === 'Approved' ? DS.phosphor : s === 'Rejected' ? DS.ruby : s === 'Pending' ? DS.gold : DS.silver,
                  },
                ]}>{s.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* ── Type filter ── */}
      <View style={styles.typeFilterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
          <View style={styles.filterPillRow}>
            <Text style={styles.filterGroupLabel}>TYPE</Text>
            <H n={8} />
            {LOG_TYPES.map(t => {
              const cfg = t !== 'All' ? TYPE_CFG[t as LogType] : { color: DS.silver, bg: DS.grid, icon: '◇' };
              const active = filterType === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[styles.filterPill, active && { borderColor: cfg.color, backgroundColor: cfg.bg }]}
                  onPress={() => setFilterType(t)}
                  activeOpacity={0.75}
                >
                  {t !== 'All' && <Text style={{ color: cfg.color, fontSize: DS.xs }}>{cfg.icon} </Text>}
                  <Text style={[styles.filterPillText, active && { color: cfg.color }]}>
                    {t === 'All' ? 'ALL TYPES' : t.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* ── Log List ── */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderCard}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        bounces={false}
        ItemSeparatorComponent={() => <View style={styles.cardDivider} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>✦</Text>
            <V n={12} />
            <Text style={styles.emptyTitle}>NO RECORDS FOUND</Text>
            <V n={6} />
            <Text style={styles.emptySub}>No requests match the current filters.</Text>
          </View>
        }
        contentContainerStyle={filtered.length === 0 ? { flex: 1 } : {}}
      />

      {/* ── Footer ── */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          SHOWING <Text style={{ color: DS.gold }}>{filtered.length}</Text> / {logs.length} RECORDS
        </Text>
        <Text style={styles.footerRight}>ROLE: <Text style={{ color: DS.gold }}>{userRole.toUpperCase()}</Text></Text>
      </View>

      {/* ── Reject Modal ── */}
      <RejectModal
        log={rejectTarget}
        visible={!!rejectTarget}
        onConfirm={handleRejectConfirm}
        onCancel={() => setRejectTarget(null)}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: DS.obsidian },

  // KPI strip
  kpiStrip: { borderBottomWidth: 1, borderBottomColor: DS.wire, flexGrow: 0 },
  kpiStripRow: { flexDirection: 'row' },
  kpiStripCell: {
    minWidth: 90,
    paddingHorizontal: 20, paddingVertical: 10,
    borderTopWidth: 2,
    borderRightWidth: 1, borderRightColor: DS.wire,
    backgroundColor: DS.abyss,
    alignItems: 'center',
  },
  kpiStripVal: { fontSize: DS.xxl, fontWeight: '900', letterSpacing: -1 },
  kpiStripLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.smoke, letterSpacing: 1.5 },

  // Role bar
  roleBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.steel,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 9,
  },
  roleBarLabel: { fontSize: DS.xs, fontWeight: '900', color: DS.fog, letterSpacing: 1 },
  roleToggle: { flexDirection: 'row', alignItems: 'center', backgroundColor: DS.goldBg2, borderWidth: 1, borderColor: DS.goldDim, paddingHorizontal: 12, paddingVertical: 6 },
  roleToggleText: { fontSize: DS.sm, fontWeight: '900', color: DS.gold, letterSpacing: 1 },
  roleToggleArrow: { fontSize: DS.xs, color: DS.gold, fontWeight: '900' },
  rolePanel: { backgroundColor: DS.abyss, borderBottomWidth: 1, borderBottomColor: DS.wire },
  rolePanelRow: { flexDirection: 'row', flexWrap: 'wrap' },
  roleBtn: {
    paddingHorizontal: 16, paddingVertical: 10,
    borderRightWidth: 1, borderRightColor: DS.wire,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
  },
  roleBtnActive: { backgroundColor: DS.goldBg2 },
  roleBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.silver, letterSpacing: 1 },

  // Filters
  filterBar: {
    backgroundColor: DS.night,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  typeFilterBar: {
    backgroundColor: DS.abyss,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  filterPillRow: { flexDirection: 'row', alignItems: 'center' },
  filterGroupLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 2 },
  filterPill: {
    flexDirection: 'row', alignItems: 'center',
    height: 26, paddingHorizontal: 10,
    borderWidth: 1, borderColor: DS.wire, backgroundColor: DS.grid,
    marginRight: 6,
  },
  filterPillText: { fontSize: DS.xs, fontWeight: '700', color: DS.silver },

  list: { flex: 1 },
  cardDivider: { height: 1, backgroundColor: DS.dim },

  // Card
  card: {
    backgroundColor: DS.abyss,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    position: 'relative', overflow: 'hidden',
  },
  priorityStripe: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 2 },
  typeIcon: {
    width: 34, height: 34,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, flexShrink: 0,
  },
  typeIconText: { fontSize: DS.md, fontWeight: '900' },
  logAvatar: {
    width: 34, height: 34,
    backgroundColor: DS.grid, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: DS.wire,
  },
  logAvatarText: { fontSize: DS.sm, fontWeight: '900', color: DS.cloud },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center' },
  cardName: { fontSize: DS.sm, fontWeight: '900', color: DS.ghost, flex: 1 },
  statusBadge: {
    borderWidth: 1, paddingHorizontal: 6, paddingVertical: 2, flexShrink: 0,
  },
  statusBadgeText: { fontSize: DS.xxxs, fontWeight: '900', letterSpacing: 1 },
  cardSubRow: { flexDirection: 'row', alignItems: 'center' },
  cardType: { fontSize: DS.xs, fontWeight: '700' },
  cardDot: { fontSize: DS.xs, color: DS.wire },
  cardDept: { fontSize: DS.xs, fontWeight: '600', color: DS.silver },
  cardDate: { fontSize: DS.xs, fontWeight: '600', color: DS.fog },
  cardRight: { alignItems: 'flex-end' },
  cardId: { fontSize: DS.xs, fontWeight: '700', color: DS.cobalt, fontFamily: DS.mono },
  expandArrow: { fontSize: DS.xs, color: DS.silver, fontWeight: '900' },

  // Pipeline
  pipelineWrap: {
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: DS.night,
    borderTopWidth: 1, borderTopColor: DS.grid,
  },
  pipeline: { flexDirection: 'row', alignItems: 'flex-start' },
  pipeNode: { alignItems: 'center' },
  pipeCircle: {
    width: 22, height: 22, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },
  pipeCircleText: { fontSize: DS.xs, fontWeight: '900' },
  pipeLabel: { fontSize: DS.xxxs, fontWeight: '900', letterSpacing: 0.5, textAlign: 'center', maxWidth: 52 },
  pipePending: { fontSize: DS.xxxs, fontWeight: '700', color: DS.gold, letterSpacing: 0.5 },
  pipeLine: { flex: 1, height: 1.5, backgroundColor: DS.wire, alignSelf: 'center', marginBottom: 10 },

  // Card body
  cardBody: { borderTopWidth: 1, borderTopColor: DS.wire, backgroundColor: DS.night },
  descBlock: { paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: DS.grid },
  descLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1.5 },
  descText: { fontSize: DS.sm, fontWeight: '500', color: DS.cloud, lineHeight: 18 },
  metaGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    borderBottomWidth: 1, borderBottomColor: DS.grid,
  },
  metaCell: {
    width: '50%',
    paddingHorizontal: 20, paddingVertical: 10,
    borderRightWidth: 1, borderRightColor: DS.grid,
    borderBottomWidth: 1, borderBottomColor: DS.grid,
  },
  metaCellLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1 },
  metaCellVal: { fontSize: DS.sm, fontWeight: '800', color: DS.cloud },

  // History
  historyBlock: { paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: DS.grid },
  historyTitle: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1.5 },
  historyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  historyDot: { width: 6, height: 6 },
  historyStage: { fontSize: DS.xs, fontWeight: '900', color: DS.phosphor, letterSpacing: 0.5 },
  historyBy: { fontSize: DS.xs, fontWeight: '700', color: DS.cobalt },
  historyAt: { fontSize: DS.xs, fontWeight: '500', color: DS.fog, flex: 1 },

  // Reject block
  rejectBlock: {
    backgroundColor: DS.rubyBg, borderWidth: 1, borderColor: DS.ruby + '40',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  rejectLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.ruby, letterSpacing: 1 },
  rejectText: { fontSize: DS.sm, fontWeight: '500', color: DS.cloud, lineHeight: 18 },
  rejectBy: { fontSize: DS.xs, fontWeight: '700', color: DS.ruby },

  // Actions
  actionRow: {
    flexDirection: 'row',
    paddingHorizontal: 16, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: DS.wire,
  },
  approveBtn: {
    flex: 1, height: 44, backgroundColor: DS.phosphor,
    alignItems: 'center', justifyContent: 'center',
  },
  approveBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.obsidian, letterSpacing: 1.2 },
  rejectBtn: {
    width: 110, height: 44,
    backgroundColor: DS.rubyBg, borderWidth: 1, borderColor: DS.ruby,
    alignItems: 'center', justifyContent: 'center',
  },
  rejectBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.ruby, letterSpacing: 1 },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: '#000000CC',
    alignItems: 'center', justifyContent: 'flex-end',
  },
  modalBox: {
    width: '100%',
    maxWidth: 560,
    backgroundColor: DS.abyss,
    borderTopWidth: 1, borderTopColor: DS.wire,
    ...Platform.select({ web: { maxWidth: 560, marginHorizontal: 'auto', borderWidth: 1, borderColor: DS.wire } }),
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.steel,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 14,
    position: 'relative',
  },
  modalHeaderAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 2 },
  modalTitle: { fontSize: DS.md, fontWeight: '900', color: DS.ghost, letterSpacing: 1.5, flex: 1 },
  modalClose: { paddingHorizontal: 8, paddingVertical: 4 },
  modalCloseText: { fontSize: DS.lg, fontWeight: '900', color: DS.silver },
  modalBody: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  modalMeta: { fontSize: DS.sm, fontWeight: '600', color: DS.silver },
  modalReasonLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1.5 },
  modalReasonInput: {
    backgroundColor: DS.grid, borderWidth: 1, borderColor: DS.wire,
    color: DS.ghost, fontSize: DS.sm, fontWeight: '500',
    paddingHorizontal: 12, paddingVertical: 10,
    minHeight: 100,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  modalCancelBtn: {
    paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1, borderColor: DS.wire,
  },
  modalCancelText: { fontSize: DS.xs, fontWeight: '900', color: DS.silver, letterSpacing: 1 },
  modalConfirmBtn: {
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: DS.ruby,
  },
  modalConfirmText: { fontSize: DS.xs, fontWeight: '900', color: DS.white, letterSpacing: 1 },

  // Empty
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 44, color: DS.wire },
  emptyTitle: { fontSize: DS.md, fontWeight: '900', color: DS.silver, letterSpacing: 2 },
  emptySub: { fontSize: DS.sm, fontWeight: '500', color: DS.fog },

  // Footer
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: DS.steel, borderTopWidth: 1, borderTopColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 8,
  },
  footerText: { fontSize: DS.xs, fontWeight: '700', color: DS.silver },
  footerRight: { fontSize: DS.xs, fontWeight: '500', color: DS.fog },
});