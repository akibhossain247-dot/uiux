// ============================================================
// BULK PAYROLL TABLE - User-Friendly Run Payroll with Role-Based Approval
// ============================================================

import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useWindowDimensions, Platform, Animated, Alert, TextInput } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { EMPLOYEES, MOCK_ATTENDANCE, MOCK_ALLOWANCES, MOCK_LOAN_MAP, DEPARTMENTS, DESIGNATIONS } from '../api/mockData';
import { periodOptions } from '../api/dropdownOptions';
import { fmtK } from '../utils/calculations';
import { StatusBadge, SearchInput, CenteredModal, SSelect } from './ui/SharedComponents';
import type { PayrollRunBatch, ApprovalStatus } from '../types';

interface ValidationIssue {
  employeeId: string;
  type: 'warning' | 'error';
  message: string;
}

type ApprovalRole = 'admin' | 'manager' | 'hr';

const getCurrentApprovalRole = (): ApprovalRole => 'admin';
const CURRENT_USER_ROLE = getCurrentApprovalRole();
const CURRENT_USER_NAME = 'Admin User';

interface PayrollRunResult {
  success: boolean;
  processedCount: number;
  totalGross: number;
  totalNet: number;
  totalCPF: number;
  errors: ValidationIssue[];
}

const canDecideApproval = (role: ApprovalRole) => role === 'admin' || role === 'manager';

const approvalRoleMeta = (role: ApprovalRole) => {
  if (role === 'admin') return { title: 'Final approver', permission: 'Can approve or reject payroll runs', cta: 'Approve payroll' };
  if (role === 'manager') return { title: 'Manager reviewer', permission: 'Can review and recommend a decision', cta: 'Recommend approval' };
  return { title: 'HR viewer', permission: 'Can audit the run without changing approval status', cta: 'View only' };
};

const batchStatusMeta = (status: ApprovalStatus, colors: any) => {
  if (status === 'approved') return { label: 'Approved', color: colors.emerald, bg: colors.emerald + '12' };
  if (status === 'rejected') return { label: 'Rejected', color: colors.ruby, bg: colors.ruby + '12' };
  if (status === 'pending_approval') return { label: 'Pending approval', color: colors.amber, bg: colors.amber + '14' };
  return { label: 'Draft ready', color: colors.sapphire, bg: colors.sapphire + '12' };
};

function StatTile({ label, value, accent, sub }: { label: string; value: string | number; accent: string; sub?: string }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[approvalStyles.statTile, { backgroundColor: colors.bgCard, borderColor: colors.border, borderLeftColor: accent }]}>
      <Text style={[approvalStyles.statLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[approvalStyles.statValue, { color: accent }]}>{value}</Text>
      {!!sub && <Text style={[approvalStyles.statSub, { color: colors.textMuted }]}>{sub}</Text>}
    </View>
  );
}

function ApprovalTimeline({ status, colors }: { status: ApprovalStatus; colors: any }) {
  const steps = [
    { label: 'Validated', sub: 'AI checks', done: true, active: false },
    { label: 'Draft', sub: 'Payroll run', done: status !== 'draft', active: status === 'draft' },
    { label: 'Approval', sub: 'Role gate', done: status === 'approved' || status === 'rejected', active: status === 'pending_approval' },
    { label: status === 'rejected' ? 'Rejected' : 'Release', sub: 'Finance', done: status === 'approved' || status === 'rejected', active: false },
  ];

  return (
    <View style={approvalStyles.timeline}>
      {steps.map((step, index) => {
        const tone = step.done ? colors.emerald : step.active ? colors.gold : colors.borderBright;
        return (
          <View key={`${step.label}-${index}`} style={approvalStyles.timelineItem}>
            <View style={[approvalStyles.timelineDot, { backgroundColor: tone, borderColor: tone }]}>
              <Text style={[approvalStyles.timelineDotText, { color: step.done || step.active ? '#fff' : colors.textMuted }]}>{index + 1}</Text>
            </View>
            <Text style={[approvalStyles.timelineLabel, { color: step.active ? colors.gold : colors.textPrimary }]} numberOfLines={1}>{step.label}</Text>
            <Text style={[approvalStyles.timelineSub, { color: colors.textMuted }]} numberOfLines={1}>{step.sub}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ============== APPROVAL MODAL ==============
function ApprovalModal({ visible, onClose, batch, onApprove, onReject }: {
  visible: boolean; onClose: () => void; batch: PayrollRunBatch | null;
  onApprove: (notes: string) => void; onReject: (reason: string) => void;
}) {
  const { colors } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [action, setAction] = useState<'approve' | 'reject'>('approve');
  const [notes, setNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  if (!batch) return null;

  const roleMeta = approvalRoleMeta(CURRENT_USER_ROLE);
  const canDecide = canDecideApproval(CURRENT_USER_ROLE);
  const statusMeta = batchStatusMeta(batch.status, colors);

  const handleSubmit = () => {
    if (!canDecide) return;
    if (action === 'approve') { onApprove(notes); }
    else {
      if (!rejectReason.trim()) { Alert.alert('Required', 'Please provide a reason for rejection'); return; }
      onReject(rejectReason);
    }
  };

  return (
    <CenteredModal visible={visible} onClose={onClose} title="Approval decision">
      <ScrollView style={{ maxHeight: isMobile ? 620 : 680 }} contentContainerStyle={approvalStyles.modalBody}>
        <View style={[approvalStyles.hero, { backgroundColor: statusMeta.bg, borderColor: statusMeta.color }]}>
          <View style={{ flex: 1 }}>
            <Text style={[approvalStyles.eyebrow, { color: statusMeta.color }]}>{statusMeta.label.toUpperCase()}</Text>
            <Text style={[approvalStyles.heroTitle, { color: colors.textPrimary }]}>{batch.id}</Text>
            <Text style={[approvalStyles.heroSub, { color: colors.textMuted }]}>Period {batch.period} · {batch.employeeCount} employees</Text>
          </View>
          <View style={[approvalStyles.netPill, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <Text style={[approvalStyles.netLabel, { color: colors.textMuted }]}>NET PAY</Text>
            <Text style={[approvalStyles.netValue, { color: colors.emerald }]}>{fmtK(batch.totalNet)}</Text>
          </View>
        </View>

        <ApprovalTimeline status={batch.status} colors={colors} />

        <View style={[approvalStyles.roleCard, { backgroundColor: colors.sapphire + '10', borderColor: colors.sapphire + '40' }]}>
          <View style={[approvalStyles.roleBadge, { backgroundColor: colors.sapphire }]}>
            <Text style={approvalStyles.roleBadgeText}>{CURRENT_USER_ROLE.toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[approvalStyles.roleTitle, { color: colors.sapphire }]}>{roleMeta.title}</Text>
            <Text style={[approvalStyles.roleCopy, { color: colors.textSecondary }]}>{roleMeta.permission}</Text>
          </View>
        </View>

        <View style={approvalStyles.statGrid}>
          <StatTile label="Gross" value={fmtK(batch.totalGross)} accent={colors.gold} />
          <StatTile label="CPF" value={fmtK(batch.totalCPF)} accent={colors.sapphire} />
          <StatTile label="Net" value={fmtK(batch.totalNet)} accent={colors.emerald} />
          <StatTile label="Headcount" value={batch.employeeCount} accent={colors.violet} />
        </View>

        {canDecide ? (
          <>
            <View style={approvalStyles.decisionGrid}>
              <TouchableOpacity onPress={() => setAction('approve')} style={[approvalStyles.decisionCard, { backgroundColor: action === 'approve' ? colors.emerald + '14' : colors.bg2, borderColor: action === 'approve' ? colors.emerald : colors.border }]}>
                <Text style={[approvalStyles.decisionTitle, { color: colors.emerald }]}>{CURRENT_USER_ROLE === 'manager' ? 'Recommend' : 'Approve'}</Text>
                <Text style={[approvalStyles.decisionCopy, { color: colors.textMuted }]}>{roleMeta.cta}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setAction('reject')} style={[approvalStyles.decisionCard, { backgroundColor: action === 'reject' ? colors.ruby + '12' : colors.bg2, borderColor: action === 'reject' ? colors.ruby : colors.border }]}>
                <Text style={[approvalStyles.decisionTitle, { color: colors.ruby }]}>Reject</Text>
                <Text style={[approvalStyles.decisionCopy, { color: colors.textMuted }]}>Return with a reason</Text>
              </TouchableOpacity>
            </View>

            {action === 'approve' ? (
              <View>
                <Text style={[approvalStyles.inputLabel, { color: colors.textMuted }]}>NOTES (OPTIONAL)</Text>
                <TextInput value={notes} onChangeText={setNotes} placeholder="Add approval notes..." placeholderTextColor={colors.textMuted} multiline numberOfLines={4} style={[approvalStyles.textArea, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary }]} />
              </View>
            ) : (
              <View>
                <Text style={[approvalStyles.inputLabel, { color: colors.ruby }]}>REJECTION REASON (REQUIRED)</Text>
                <TextInput value={rejectReason} onChangeText={setRejectReason} placeholder="Explain what needs correction..." placeholderTextColor={colors.textMuted} multiline numberOfLines={4} style={[approvalStyles.textArea, { backgroundColor: colors.bg2, borderColor: colors.ruby, color: colors.textPrimary }]} />
              </View>
            )}
          </>
        ) : (
          <View style={[approvalStyles.viewOnly, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
            <Text style={[approvalStyles.viewOnlyTitle, { color: colors.textPrimary }]}>View-only access</Text>
            <Text style={[approvalStyles.viewOnlyCopy, { color: colors.textMuted }]}>This role can inspect payroll totals and audit status, but cannot approve or reject this run.</Text>
          </View>
        )}

        <View style={[approvalStyles.actions, isMobile && approvalStyles.actionsMobile]}>
          <TouchableOpacity onPress={onClose} style={[approvalStyles.cancelBtn, { borderColor: colors.border, backgroundColor: colors.bgCard }]}>
            <Text style={{ color: colors.textMuted, fontWeight: '800' }}>CANCEL</Text>
          </TouchableOpacity>
          {canDecide && (
            <TouchableOpacity onPress={handleSubmit} style={[approvalStyles.submitBtn, { backgroundColor: action === 'approve' ? colors.emerald : colors.ruby }]}>
              <Text style={{ color: '#fff', fontWeight: '900' }}>
                {action === 'approve' ? (CURRENT_USER_ROLE === 'manager' ? 'SUBMIT RECOMMENDATION' : 'CONFIRM APPROVAL') : 'CONFIRM REJECTION'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </CenteredModal>
  );
}

const approvalStyles = StyleSheet.create({
  modalBody: { padding: 10, gap: 8 },
  hero: { borderRadius: 10, borderWidth: 1.5, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 0.6 },
  heroTitle: { fontSize: 16, fontWeight: '900', marginTop: 2 },
  heroSub: { fontSize: 10, marginTop: 2 },
  netPill: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8, alignItems: 'flex-end', minWidth: 100 },
  netLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  netValue: { fontSize: 14, fontWeight: '900', marginTop: 2 },
  roleCard: { borderRadius: 8, borderWidth: 1, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  roleBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 6 },
  roleBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900' },
  roleTitle: { fontSize: 11, fontWeight: '900' },
  roleCopy: { fontSize: 9, marginTop: 1 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  statTile: { flex: 1, minWidth: 110, borderRadius: 8, borderWidth: 1, borderLeftWidth: 3, padding: 8 },
  statLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.4 },
  statValue: { fontSize: 14, fontWeight: '900', marginTop: 4 },
  statSub: { fontSize: 8, marginTop: 2 },
  timeline: { flexDirection: 'row', gap: 6 },
  timelineItem: { flex: 1, minWidth: 64, alignItems: 'center' },
  timelineDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  timelineDotText: { fontSize: 9, fontWeight: '900' },
  timelineLabel: { fontSize: 9, fontWeight: '900', marginTop: 4 },
  timelineSub: { fontSize: 7, marginTop: 1 },
  decisionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  decisionCard: { flex: 1, minWidth: 150, borderRadius: 8, borderWidth: 1.5, padding: 10 },
  decisionTitle: { fontSize: 12, fontWeight: '900' },
  decisionCopy: { fontSize: 9, marginTop: 3 },
  inputLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5, marginBottom: 4 },
  textArea: { borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 12, minHeight: 80, textAlignVertical: 'top' },
  viewOnly: { borderRadius: 8, borderWidth: 1, padding: 10 },
  viewOnlyTitle: { fontSize: 12, fontWeight: '900' },
  viewOnlyCopy: { fontSize: 10, marginTop: 3, lineHeight: 14 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 2 },
  actionsMobile: { flexDirection: 'column' },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, borderWidth: 1.5, alignItems: 'center' },
  submitBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
});

// ============== SUCCESS MODAL ==============
function SuccessModal({ visible, onClose, result }: { visible: boolean; onClose: () => void; result: PayrollRunResult | null }) {
  const { colors } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  if (!result) return null;

  const errorCount = result.errors.filter(e => e.type === 'error').length;
  const warningCount = result.errors.filter(e => e.type === 'warning').length;

  return (
    <CenteredModal visible={visible} onClose={onClose} title={result.success ? 'Payroll run created' : 'Run completed with issues'}>
      <ScrollView style={{ maxHeight: isMobile ? 620 : 680 }} contentContainerStyle={successStyles.body}>
        <View style={[successStyles.hero, { backgroundColor: result.success ? colors.emerald + '12' : colors.amber + '12', borderColor: result.success ? colors.emerald : colors.amber }]}>
          <View style={[successStyles.iconCircle, { backgroundColor: result.success ? colors.emerald : colors.amber }]}>
            <Text style={successStyles.iconText}>{result.success ? 'OK' : '!'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[successStyles.heroTitle, { color: colors.textPrimary }]}>{result.success ? 'Draft is ready for approval' : 'Review required before approval'}</Text>
            <Text style={[successStyles.heroCopy, { color: colors.textSecondary }]}>
              {result.success ? 'The payroll run has been saved as a draft and is available in the approval workbench.' : 'The run was created with validation issues attached for review.'}
            </Text>
          </View>
        </View>

        <View style={successStyles.statsGrid}>
          <StatTile label="Employees" value={result.processedCount} accent={colors.violet} />
          <StatTile label="Gross" value={fmtK(result.totalGross)} accent={colors.gold} />
          <StatTile label="CPF" value={fmtK(result.totalCPF)} accent={colors.sapphire} />
          <StatTile label="Net" value={fmtK(result.totalNet)} accent={colors.emerald} />
        </View>

        <View style={[successStyles.approvalCard, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
          <Text style={[successStyles.approvalTitle, { color: colors.textPrimary }]}>Approval route</Text>
          <ApprovalTimeline status="draft" colors={colors} />
        </View>

        {result.errors.length > 0 && (
          <View style={[successStyles.warningBox, { backgroundColor: errorCount > 0 ? colors.ruby + '10' : colors.amber + '10', borderColor: errorCount > 0 ? colors.ruby : colors.amber }]}>
            <Text style={{ color: errorCount > 0 ? colors.ruby : colors.amber, fontWeight: '900', fontSize: 11 }}>{errorCount} errors · {warningCount} warnings</Text>
            <Text style={{ color: colors.textMuted, fontSize: 9, marginTop: 3 }}>These items remain visible in the validation gate and run audit trail.</Text>
          </View>
        )}

        <TouchableOpacity onPress={onClose} style={[successStyles.closeBtn, { backgroundColor: colors.gold }]}>
          <Text style={{ color: '#000', fontWeight: '900' }}>OPEN APPROVAL WORKBENCH</Text>
        </TouchableOpacity>
      </ScrollView>
    </CenteredModal>
  );
}

const successStyles = StyleSheet.create({
  body: { padding: 10, gap: 8 },
  hero: { borderRadius: 10, borderWidth: 1.5, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: '#fff', fontSize: 15, fontWeight: '900' },
  heroTitle: { fontSize: 15, fontWeight: '900' },
  heroCopy: { fontSize: 10, lineHeight: 14, marginTop: 3 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  approvalCard: { borderRadius: 8, borderWidth: 1, padding: 10, gap: 8 },
  approvalTitle: { fontSize: 11, fontWeight: '900' },
  warningBox: { width: '100%', borderRadius: 8, borderWidth: 1, padding: 10 },
  closeBtn: { width: '100%', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
});

// ============== MAIN COMPONENT ==============
export const BulkPayrollTable = ({ filters }: any) => {
  const { colors } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  // State
  const [selectedEmps, setSelectedEmps] = useState<Set<string>>(new Set());
  const [isRunning, setIsRunning] = useState(false);
  const [runProgress] = useState(new Animated.Value(0));
  const [runMode, setRunMode] = useState<'preview' | 'execute'>('preview');
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [showValidation, setShowValidation] = useState(false);
  const [payrollResult, setPayrollResult] = useState<PayrollRunResult | null>(null);

  const [batches, setBatches] = useState<PayrollRunBatch[]>([]);
  const [currentBatch, setCurrentBatch] = useState<PayrollRunBatch | null>(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [period, setPeriod] = useState('');
  
  const filteredData = useMemo(() => {
    let data = [...EMPLOYEES];
    if (searchQuery) {
      const s = searchQuery.toLowerCase();
      data = data.filter(e => e.name.toLowerCase().includes(s) || e.id.toLowerCase().includes(s) || e.role.toLowerCase().includes(s) || (e.dept && e.dept.toLowerCase().includes(s)));
    }
    if (filters.companyId) data = data.filter(e => e.companyId === filters.companyId);
    if (filters.deptId) data = data.filter(e => DEPARTMENTS.find(d => d.id === filters.deptId)?.name === e.dept);
    if (filters.employeeId) data = data.filter(e => e.id === filters.employeeId);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      data = data.filter(e => e.name.toLowerCase().includes(s) || e.id.toLowerCase().includes(s) || e.role.toLowerCase().includes(s));
    }

    return data;
  }, [filters, searchQuery]);

  useEffect(() => {
    const issues: ValidationIssue[] = [];
    const selectedIds = selectedEmps.size > 0 ? selectedEmps : new Set(filteredData.map(e => e.id));
    selectedIds.forEach(empId => {
      const emp = EMPLOYEES.find(e => e.id === empId);
      if (!emp) return;
      const att = MOCK_ATTENDANCE[empId] || { otNormalHours: 0 };
      const alw = MOCK_ALLOWANCES[empId] || { monthlyAllowance: 0, transportAllowance: 0, mealAllowance: 0 };
      const gross = emp.baseSalary + alw.monthlyAllowance + alw.transportAllowance + alw.mealAllowance + (att.otNormalHours * emp.rates.normalRate * 1.5);
      if (gross * 0.2 >= 1200) issues.push({ employeeId: empId, type: 'warning', message: `CPF limit reached ($${fmtK(gross * 0.2)} capped)` });
      const cpf = Math.min(gross * 0.2, 1200);
      const sdl = Math.min(gross * 0.25, 125);
      const net = gross - cpf - sdl;
      if (net < 0) issues.push({ employeeId: empId, type: 'error', message: 'Negative net pay - review deductions' });
    });
    setValidationIssues(issues);
  }, [selectedEmps, filteredData]);

  const allSelected = filteredData.length > 0 && selectedEmps.size === filteredData.length;
  const effectiveSelected = selectedEmps.size > 0 ? selectedEmps : new Set(filteredData.map(e => e.id));

  const calculateTotals = useCallback(() => {
    let gross = 0, net = 0, cpf = 0, ot = 0, allowances = 0;
    effectiveSelected.forEach(empId => {
      const emp = EMPLOYEES.find(e => e.id === empId);
      if (!emp) return;
      const att = MOCK_ATTENDANCE[empId] || { otNormalHours: 0 };
      const alw = MOCK_ALLOWANCES[empId] || { monthlyAllowance: 0, transportAllowance: 0, mealAllowance: 0 };
      const loan = MOCK_LOAN_MAP[empId] || { loanDeduction: 0 };
      const totalAllowance = alw.monthlyAllowance + alw.transportAllowance + alw.mealAllowance;
      const otPay = att.otNormalHours * (emp.rates.normalRate * 1.5);
      const empGross = emp.baseSalary + totalAllowance + otPay;
      const cpf_ee = Math.min(empGross * 0.2, 1200);
      const sdl = Math.min(empGross * 0.25, 125);
      const empNet = empGross - cpf_ee - sdl - loan.loanDeduction;
      gross += empGross; net += empNet; cpf += cpf_ee; ot += otPay; allowances += totalAllowance;
    });
    return { gross, net, cpf, ot, allowances, count: effectiveSelected.size };
  }, [effectiveSelected]);

  const totals = calculateTotals();
  const validationErrorCount = validationIssues.filter(i => i.type === 'error').length;
  const validationWarningCount = validationIssues.filter(i => i.type === 'warning').length;
  const canExecuteAfterValidation = validationErrorCount === 0;
  const pendingApprovalCount = batches.filter(b => b.status === 'pending_approval').length;
  const approvedCount = batches.filter(b => b.status === 'approved').length;
  const draftCount = batches.filter(b => b.status === 'draft').length;
  const roleMeta = approvalRoleMeta(CURRENT_USER_ROLE);
  const currentBatchMeta = currentBatch ? batchStatusMeta(currentBatch.status, colors) : null;

  const toggleAll = useCallback(() => {
    if (allSelected) setSelectedEmps(new Set());
    else setSelectedEmps(new Set(filteredData.map(e => e.id)));
  }, [allSelected, filteredData]);

  const toggleOne = useCallback((id: string) => {
    setSelectedEmps(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  }, []);

  const handleExecuteRun = () => {
    if (runMode === 'preview') { setShowValidation(true); return; }
    setIsRunning(true);
    Animated.timing(runProgress, { toValue: 1, duration: 2500, useNativeDriver: false }).start(() => {
      const hasErrors = validationIssues.filter(i => i.type === 'error').length > 0;
      const result: PayrollRunResult = { success: !hasErrors, processedCount: effectiveSelected.size, totalGross: totals.gross, totalNet: totals.net, totalCPF: totals.cpf, errors: validationIssues };
      const newBatch: PayrollRunBatch = { id: `RUN-${Date.now()}`, period, runAt: new Date().toLocaleString('en-SG'), runBy: CURRENT_USER_NAME, employeeIds: [...effectiveSelected], employeeCount: effectiveSelected.size, totalGross: totals.gross, totalNet: totals.net, totalCPF: totals.cpf, status: 'draft' };
      setBatches(prev => [newBatch, ...prev]);
      setPayrollResult(result);
      setIsRunning(false);
      runProgress.setValue(0);
      setShowSuccessModal(true);
    });
  };

  const handleSubmitForApproval = (batchId: string) => {
    setBatches(prev => prev.map(b => b.id === batchId ? { ...b, status: 'pending_approval' as ApprovalStatus } : b));
    setNotification('📤 Payroll submitted for approval');
    setTimeout(() => setNotification(null), 3000);
  };

  const handleApprove = (batchId: string, notes: string) => {
    setBatches(prev => prev.map(b => b.id === batchId ? { ...b, status: 'approved' as ApprovalStatus, approvedBy: CURRENT_USER_NAME, approvedAt: new Date().toLocaleString('en-SG'), notes } : b));
    setNotification('✅ Payroll approved successfully');
    setTimeout(() => setNotification(null), 3000);
  };

  const handleReject = (batchId: string, reason: string) => {
    setBatches(prev => prev.map(b => b.id === batchId ? { ...b, status: 'rejected' as ApprovalStatus, rejectionReason: reason } : b));
    setNotification('✕ Payroll rejected');
    setTimeout(() => setNotification(null), 3000);
  };

  
  const columns = [
    { key: 'select', label: '', width: 40 },
    { key: 'staff', label: 'STAFF IDENTITY', width: isMobile ? 120 : 170 },
    { key: 'dept', label: 'DEPT', width: isMobile ? 76 : 96 },
    { key: 'base', label: 'BASIC', width: isMobile ? 66 : 84 },
    { key: 'allow', label: 'ALLOW.', width: isMobile ? 66 : 84 },
    { key: 'ot', label: 'OT', width: isMobile ? 56 : 72 },
    { key: 'gross', label: 'GROSS', width: isMobile ? 76 : 94 },
    { key: 'net', label: 'NET', width: isMobile ? 76 : 94 },
    { key: 'status', label: 'STATUS', width: isMobile ? 76 : 94 },
  ];

  const totalWidth = columns.reduce((s, c) => s + c.width, 0);

  return (
    <View style={containerStyles.container}>

      {/* ── TOP FILTER STRIP (Period tabs + Search) ── */}
      <View style={[containerStyles.filterStrip, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        {/* Period Tabs */}
        <View style={containerStyles.periodTabs}>
          {periodOptions.map((opt) => opt.value !== '' && (
            <TouchableOpacity
              key={opt.value}
              onPress={() => setPeriod(opt.value)}
              style={[containerStyles.periodTab, period === opt.value && { backgroundColor: colors.gold + '15', borderColor: colors.gold }]}
            >
              <Text style={[containerStyles.periodTabText, period === opt.value && containerStyles.periodTabTextActive, { color: period === opt.value ? colors.gold : colors.textMuted }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Row: Search + Clear */}
        <View style={containerStyles.filterStripRow}>
          <View style={{ flex: 1, minWidth: isMobile ? '100%' : 200, maxWidth: 280, zIndex: 109 }}>
            <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search name, ID, role…" />
          </View>
          {(selectedEmps.size > 0 || searchQuery || period) && (
            <TouchableOpacity
              onPress={() => { setSelectedEmps(new Set()); setSearchQuery(''); setPeriod(''); }}
              style={[containerStyles.chipBtn, { borderColor: colors.ruby }]}
            >
              <Text style={{ color: colors.ruby, fontSize: 9, fontWeight: '700' }}>✕ Clear</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── PAGE HEADER (title + stats, below the filters) ── */}
      <View style={[containerStyles.header, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={containerStyles.headerInner}>
          <View style={{ flex: 1 }}>
            <Text style={[containerStyles.headerTitle, { color: colors.textPrimary }]}>⚡ Run Payroll</Text>
            <Text style={[containerStyles.headerSubtitle, { color: colors.textMuted }]}>Select → Validate → Execute → Approve</Text>
          </View>
          <View style={containerStyles.headerStats}>
            <View style={[containerStyles.statPill, { backgroundColor: colors.gold + '14', borderColor: colors.gold + '40' }]}>
              <Text style={[containerStyles.statPillValue, { color: colors.gold }]}>{filteredData.length}</Text>
              <Text style={[containerStyles.statPillLabel, { color: colors.textMuted }]}>AVAIL.</Text>
            </View>
            <View style={[containerStyles.statPill, { backgroundColor: colors.emerald + '14', borderColor: colors.emerald + '40' }]}>
              <Text style={[containerStyles.statPillValue, { color: colors.emerald }]}>{effectiveSelected.size}</Text>
              <Text style={[containerStyles.statPillLabel, { color: colors.textMuted }]}>SEL.</Text>
            </View>
          </View>
        </View>
      </View>

      {/* ── NOTIFICATION ── */}
      {notification && (
        <View style={[containerStyles.notification, { backgroundColor: colors.emerald + '15', borderColor: colors.emerald }]}>
          <Text style={{ fontSize: 14 }}>{notification.split(' ')[0]}</Text>
          <Text style={{ flex: 1, color: colors.emerald, fontWeight: '700', fontSize: 11 }}>{notification.substring(notification.indexOf(' ') + 1)}</Text>
        </View>
      )}

      {/* ── SUMMARY CARDS ── */}
      <View style={containerStyles.summaryRow}>
        {[
          { label: 'TOTAL GROSS', value: fmtK(totals.gross), color: colors.gold, sub: `${totals.count} employees` },
          { label: 'TOTAL CPF', value: fmtK(totals.cpf), color: colors.sapphire, sub: 'Ee + Er' },
          { label: 'TOTAL NET', value: fmtK(totals.net), color: colors.emerald, sub: 'After deductions' },
        ].map(card => (
          <View key={card.label} style={[containerStyles.sumCard, { backgroundColor: colors.bgCard, borderColor: colors.border, borderTopColor: card.color }]}>
            <Text style={[containerStyles.sumLabel, { color: colors.textMuted }]}>{card.label}</Text>
            <Text style={[containerStyles.sumValue, { color: card.color }]}>{card.value}</Text>
            <Text style={[containerStyles.sumSub, { color: colors.textMuted }]}>{card.sub}</Text>
          </View>
        ))}
      </View>

      {/* ── VALIDATION PANEL ── */}
      {showValidation && (
        <View style={[containerStyles.validationPanel, { backgroundColor: colors.bgCard, borderColor: canExecuteAfterValidation ? colors.emerald + '50' : colors.ruby + '50' }]}>
          <View style={[containerStyles.validationHeader, { backgroundColor: canExecuteAfterValidation ? colors.emerald + '0d' : colors.ruby + '0d', borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '900', color: colors.textPrimary }}>VALIDATION GATE</Text>
              <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 1 }}>{canExecuteAfterValidation ? 'Clean run. Approval path is ready.' : 'Errors must be cleared before execution.'}</Text>
            </View>
            <StatusBadge label={canExecuteAfterValidation ? 'Ready' : 'Blocked'} type={canExecuteAfterValidation ? 'success' : 'error'} />
            <TouchableOpacity onPress={() => setShowValidation(false)} style={containerStyles.iconClose}><Text style={{ color: colors.textMuted, fontSize: 18 }}>×</Text></TouchableOpacity>
          </View>
          <View style={containerStyles.validationContent}>
            <View style={containerStyles.validationStats}>
              {[
                { label: 'SELECTED', value: effectiveSelected.size, color: colors.textPrimary, bg: colors.bg2, border: colors.border },
                { label: 'ERRORS', value: validationErrorCount, color: validationErrorCount > 0 ? colors.ruby : colors.textPrimary, bg: colors.ruby + '0d', border: validationErrorCount > 0 ? colors.ruby : colors.border },
                { label: 'WARNINGS', value: validationWarningCount, color: validationWarningCount > 0 ? colors.amber : colors.textPrimary, bg: colors.amber + '0d', border: validationWarningCount > 0 ? colors.amber : colors.border },
                { label: 'NET PAY', value: fmtK(totals.net), color: colors.emerald, bg: colors.emerald + '0d', border: colors.border },
              ].map(s => (
                <View key={s.label} style={[containerStyles.validationStatCard, { backgroundColor: s.bg, borderColor: s.border }]}>
                  <Text style={{ color: colors.textMuted, fontSize: 8, fontWeight: '900' }}>{s.label}</Text>
                  <Text style={{ color: s.color, fontSize: 16, fontWeight: '900' }}>{s.value}</Text>
                </View>
              ))}
            </View>
            <View style={[containerStyles.validationRoute, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
              <Text style={{ color: colors.textPrimary, fontSize: 10, fontWeight: '900' }}>Approval route after execution</Text>
              <ApprovalTimeline status="draft" colors={colors} />
            </View>
            {validationIssues.length === 0 ? (
              <View style={[containerStyles.validationEmpty, { backgroundColor: colors.emerald + '10', borderColor: colors.emerald + '40' }]}>
                <Text style={{ color: colors.emerald, fontWeight: '900', fontSize: 11 }}>All validations passed</Text>
                <Text style={{ color: colors.textMuted, fontSize: 9, marginTop: 3 }}>This run can move to draft and then role-based approval.</Text>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: isMobile ? 200 : 240 }} showsVerticalScrollIndicator>
                {validationIssues.map((issue, i) => {
                  const employee = EMPLOYEES.find(e => e.id === issue.employeeId);
                  const issueColor = issue.type === 'error' ? colors.ruby : colors.amber;
                  return (
                    <View key={`${issue.employeeId}-${i}`} style={[containerStyles.issueRow, { borderLeftColor: issueColor, backgroundColor: issueColor + '0d', borderColor: issueColor + '24' }]}>
                      <View style={[containerStyles.issueBadge, { backgroundColor: issueColor }]}>
                        <Text style={containerStyles.issueBadgeText}>{issue.type === 'error' ? 'ERR' : 'WARN'}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 10, color: colors.textPrimary, fontWeight: '900' }}>{employee?.name || issue.employeeId}</Text>
                        <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 1 }}>{issue.employeeId} · {employee?.role || 'Payroll employee'}</Text>
                        <Text style={{ fontSize: 10, color: colors.textSecondary, marginTop: 4 }}>{issue.message}</Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>
          <View style={[containerStyles.validationActions, { borderTopColor: colors.border }]}>
            <Text style={{ flex: 1, fontSize: 9, color: colors.textMuted }}>{roleMeta.title}: {roleMeta.permission}</Text>
            <TouchableOpacity onPress={() => setShowValidation(false)} style={[containerStyles.validationBtn, { borderColor: colors.border, backgroundColor: colors.bgCard }]}><Text style={{ color: colors.textMuted, fontWeight: '800', fontSize: 10 }}>CLOSE</Text></TouchableOpacity>
            {canExecuteAfterValidation && (
              <TouchableOpacity onPress={() => { setShowValidation(false); setRunMode('execute'); handleExecuteRun(); }} style={[containerStyles.validationBtn, { backgroundColor: colors.gold, borderColor: colors.gold }]}><Text style={{ color: '#000', fontWeight: '900', fontSize: 10 }}>EXECUTE RUN</Text></TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* ── BATCH / APPROVAL WORKBENCH ── */}
      {batches.length > 0 && (
        <View style={[containerStyles.batchSection, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <View style={containerStyles.batchHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[containerStyles.batchTitle, { color: colors.textPrimary }]}>Approval workbench</Text>
              <Text style={[containerStyles.batchSubtitle, { color: colors.textMuted }]}>Role-based review queue</Text>
            </View>
            <View style={containerStyles.batchCounters}>
              {[
                { value: pendingApprovalCount, label: 'PENDING', color: colors.amber },
                { value: draftCount, label: 'DRAFT', color: colors.sapphire },
                { value: approvedCount, label: 'APPROVED', color: colors.emerald },
              ].map(c => (
                <View key={c.label} style={[containerStyles.batchCounter, { backgroundColor: c.color + '12', borderColor: c.color + '35' }]}>
                  <Text style={[containerStyles.batchCounterValue, { color: c.color }]}>{c.value}</Text>
                  <Text style={[containerStyles.batchCounterLabel, { color: colors.textMuted }]}>{c.label}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={containerStyles.batchGrid}>
            {batches.slice(0, 6).map(batch => {
              const statusMeta = batchStatusMeta(batch.status, colors);
              return (
                <TouchableOpacity
                  key={batch.id}
                  onPress={() => { setCurrentBatch(batch); setShowBatchModal(true); }}
                  style={[containerStyles.batchCard, { width: isMobile ? '100%' : 180, backgroundColor: statusMeta.bg, borderColor: statusMeta.color + '55' }]}
                >
                  <View style={containerStyles.batchCardTop}>
                    <Text style={{ fontSize: 8, fontWeight: '900', color: colors.textMuted }}>{batch.period || 'No period'}</Text>
                    <StatusBadge label={statusMeta.label} type={batch.status === 'approved' ? 'success' : batch.status === 'rejected' ? 'error' : batch.status === 'pending_approval' ? 'warning' : 'info'} />
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '900', color: colors.textPrimary }} numberOfLines={1}>{batch.id}</Text>
                  <View style={containerStyles.batchCardMetrics}>
                    <View><Text style={containerStyles.batchCardMetricLabel}>EMP</Text><Text style={[containerStyles.batchCardMetricValue, { color: colors.textPrimary }]}>{batch.employeeCount}</Text></View>
                    <View><Text style={containerStyles.batchCardMetricLabel}>NET</Text><Text style={[containerStyles.batchCardMetricValue, { color: colors.emerald }]}>{fmtK(batch.totalNet)}</Text></View>
                  </View>
                  <Text style={[containerStyles.batchCardAction, { color: statusMeta.color }]}>OPEN RUN</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* ── PROGRESS BAR ── */}
      {isRunning && (
        <View style={containerStyles.progressContainer}>
          <Animated.View style={[containerStyles.progressBar, { backgroundColor: colors.gold, width: runProgress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
          <Text style={containerStyles.progressText}>Processing payroll…</Text>
        </View>
      )}

      {/* ── MAIN TABLE ── */}
      <View style={[containerStyles.tableContainer, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View style={{ width: Math.max(totalWidth, width - 40) }}>
            <View style={[containerStyles.th, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              {columns.map(col => (
                <View key={col.key} style={[containerStyles.thCell, { width: col.width }]}>
                  {col.key === 'select' ? (
                    <TouchableOpacity onPress={toggleAll} style={[containerStyles.checkbox, allSelected && containerStyles.checkboxSelected, { borderColor: allSelected ? colors.gold : colors.border }]}>
                      {allSelected && <Text style={{ fontSize: 12, color: '#000', fontWeight: '900' }}>✓</Text>}
                    </TouchableOpacity>
                  ) : (
                    <Text style={[containerStyles.thText, { color: colors.textMuted, textAlign: ['gross', 'net', 'base', 'allow', 'ot'].includes(col.key) ? 'right' : 'left' }]}>{col.label}</Text>
                  )}
                </View>
              ))}
            </View>

            <ScrollView style={{ maxHeight: 400 }} showsVerticalScrollIndicator>
              {filteredData.map((emp, idx) => {
                const att = MOCK_ATTENDANCE[emp.id] || { otNormalHours: 0 };
                const alw = MOCK_ALLOWANCES[emp.id] || { monthlyAllowance: 0, transportAllowance: 0, mealAllowance: 0 };
                const loan = MOCK_LOAN_MAP[emp.id] || { loanDeduction: 0, advanceRecovery: 0 };
                const totalAllowance = alw.monthlyAllowance + alw.transportAllowance + alw.mealAllowance;
                const otPay = att.otNormalHours * (emp.rates.normalRate * 1.5);
                const gross = emp.baseSalary + totalAllowance + otPay;
                const cpf_ee = Math.min(gross * 0.2, 1200);
                const sdl = Math.min(gross * 0.25, 125);
                const net = gross - cpf_ee - sdl - loan.loanDeduction - loan.advanceRecovery;
                const isSelected = effectiveSelected.has(emp.id);
                const hasIssue = validationIssues.some(i => i.employeeId === emp.id);

                return (
                  <View key={emp.id} style={[containerStyles.tr, { borderBottomColor: colors.border, backgroundColor: hasIssue ? colors.ruby + '08' : isSelected ? colors.gold + '10' : idx % 2 !== 0 ? colors.bg2 : undefined }]}>
                    <View style={[containerStyles.tdCell, { width: columns[0].width }]}>
                      <TouchableOpacity onPress={() => toggleOne(emp.id)} style={[containerStyles.checkbox, isSelected && containerStyles.checkboxSelected, { borderColor: isSelected ? colors.gold : colors.border }]}>
                        {isSelected && <Text style={{ fontSize: 12, color: '#000', fontWeight: '900' }}>✓</Text>}
                      </TouchableOpacity>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[1].width }]}>
                      <Text style={[containerStyles.tdText, { color: colors.textPrimary }]} numberOfLines={1}>{emp.name}</Text>
                      <Text style={[containerStyles.tdTextMuted, { color: colors.textMuted }]}>{emp.id} · {emp.role}</Text>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[2].width }]}>
                      <Text style={[containerStyles.tdText, { color: colors.textSecondary }]}>{emp.dept}</Text>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[3].width, alignItems: 'flex-end' }]}>
                      <Text style={{ fontSize: 10, fontFamily: 'monospace', color: colors.textPrimary }}>{fmtK(emp.baseSalary)}</Text>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[4].width, alignItems: 'flex-end' }]}>
                      <Text style={{ fontSize: 10, fontFamily: 'monospace', color: colors.textSecondary }}>{fmtK(totalAllowance)}</Text>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[5].width, alignItems: 'flex-end' }]}>
                      <Text style={{ fontSize: 10, fontFamily: 'monospace', color: colors.sapphire }}>{fmtK(otPay)}</Text>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[6].width, alignItems: 'flex-end' }]}>
                      <Text style={{ fontSize: 11, fontFamily: 'monospace', color: colors.gold, fontWeight: '900' }}>{fmtK(gross)}</Text>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[7].width, alignItems: 'flex-end' }]}>
                      <Text style={{ fontSize: 11, fontFamily: 'monospace', color: colors.emerald, fontWeight: '800' }}>{fmtK(net)}</Text>
                    </View>
                    <View style={[containerStyles.tdCell, { width: columns[8].width }]}>
                      {hasIssue ? <StatusBadge label="Issues" type="warning" /> : <StatusBadge label="Verified" type="success" />}
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </ScrollView>
      </View>

      {/* ── ACTION BAR ── */}
      <View style={[containerStyles.actionBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '600' }}>{effectiveSelected.size} of {filteredData.length} selected</Text>
          <Text style={{ fontSize: 12, color: colors.textPrimary, fontWeight: '900', marginTop: 1 }}>{effectiveSelected.size > 0 ? 'Ready to process' : 'Select employees to continue'}</Text>
        </View>
        <TouchableOpacity
          onPress={handleExecuteRun}
          disabled={isRunning || effectiveSelected.size === 0}
          style={[containerStyles.runBtn, { backgroundColor: isRunning || effectiveSelected.size === 0 ? colors.border : colors.gold, opacity: isRunning || effectiveSelected.size === 0 ? 0.6 : 1 }]}
        >
          <Text style={{ color: isRunning || effectiveSelected.size === 0 ? colors.textMuted : '#000', fontSize: 11, fontWeight: '900' }}>
            {isRunning ? '⏳ Processing…' : runMode === 'preview' ? '⚡ RUN VALIDATION' : '⚡ EXECUTE PAYROLL'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── MODALS ── */}
      <SuccessModal visible={showSuccessModal} onClose={() => setShowSuccessModal(false)} result={payrollResult} />

      {currentBatch && (
        <CenteredModal visible={showBatchModal} onClose={() => setShowBatchModal(false)} title="Run details">
          <ScrollView style={{ maxHeight: isMobile ? 620 : 680 }} contentContainerStyle={batchStyles.body}>
            <View style={[batchStyles.hero, { backgroundColor: currentBatchMeta?.bg, borderColor: currentBatchMeta?.color }]}>
              <View style={{ flex: 1 }}>
                <Text style={[batchStyles.heroKicker, { color: currentBatchMeta?.color }]}>{currentBatchMeta?.label.toUpperCase()}</Text>
                <Text style={[batchStyles.heroTitle, { color: colors.textPrimary }]}>{currentBatch.id}</Text>
                <Text style={[batchStyles.heroSub, { color: colors.textMuted }]}>{currentBatch.period || 'No period'} · {currentBatch.employeeCount} emp · {fmtK(currentBatch.totalNet)} net</Text>
              </View>
              <View style={[batchStyles.roleMiniCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
                <Text style={{ color: colors.textMuted, fontSize: 7, fontWeight: '900' }}>YOUR ROLE</Text>
                <Text style={{ color: colors.sapphire, fontSize: 11, fontWeight: '900', marginTop: 2 }}>{CURRENT_USER_ROLE.toUpperCase()}</Text>
              </View>
            </View>
            <View style={[batchStyles.workflowCard, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
              <Text style={{ color: colors.textPrimary, fontSize: 11, fontWeight: '900' }}>Approval workflow</Text>
              <ApprovalTimeline status={currentBatch.status} colors={colors} />
            </View>
            <View style={batchStyles.detailGrid}>
              <View style={[batchStyles.infoCard, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                <Text style={{ color: colors.textPrimary, fontSize: 11, fontWeight: '900', marginBottom: 6 }}>Run audit</Text>
                <View style={batchStyles.infoRow}><Text style={{ color: colors.textMuted, fontSize: 9 }}>RUN BY</Text><Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 10 }}>{currentBatch.runBy}</Text></View>
                <View style={batchStyles.infoRow}><Text style={{ color: colors.textMuted, fontSize: 9 }}>RUN AT</Text><Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 10 }}>{currentBatch.runAt}</Text></View>
                {!!currentBatch.approvedBy && <View style={batchStyles.infoRow}><Text style={{ color: colors.textMuted, fontSize: 9 }}>APPROVED BY</Text><Text style={{ color: colors.emerald, fontWeight: '900', fontSize: 10 }}>{currentBatch.approvedBy}</Text></View>}
                {!!currentBatch.approvedAt && <View style={batchStyles.infoRow}><Text style={{ color: colors.textMuted, fontSize: 9 }}>APPROVED AT</Text><Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 10 }}>{currentBatch.approvedAt}</Text></View>}
              </View>
              <View style={[batchStyles.infoCard, { backgroundColor: colors.sapphire + '0d', borderColor: colors.sapphire + '30' }]}>
                <Text style={{ color: colors.sapphire, fontSize: 11, fontWeight: '900', marginBottom: 6 }}>{roleMeta.title}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 10, lineHeight: 14 }}>{roleMeta.permission}</Text>
              </View>
            </View>
            <View style={[batchStyles.financeCard, { backgroundColor: colors.gold + '10', borderColor: colors.gold + '30' }]}>
              <Text style={{ color: colors.gold, fontSize: 9, fontWeight: '900', marginBottom: 8 }}>FINANCIAL SUMMARY</Text>
              <View style={batchStyles.financeGrid}>
                <View style={batchStyles.financeMetric}><Text style={{ color: colors.textMuted, fontSize: 8 }}>Employees</Text><Text style={{ color: colors.textPrimary, fontWeight: '900' }}>{currentBatch.employeeCount}</Text></View>
                <View style={batchStyles.financeMetric}><Text style={{ color: colors.textMuted, fontSize: 8 }}>Gross</Text><Text style={{ color: colors.gold, fontWeight: '900' }}>{fmtK(currentBatch.totalGross)}</Text></View>
                <View style={batchStyles.financeMetric}><Text style={{ color: colors.textMuted, fontSize: 8 }}>CPF</Text><Text style={{ color: colors.sapphire, fontWeight: '900' }}>{fmtK(currentBatch.totalCPF)}</Text></View>
                <View style={batchStyles.financeMetric}><Text style={{ color: colors.textMuted, fontSize: 8 }}>Net</Text><Text style={{ color: colors.emerald, fontWeight: '900' }}>{fmtK(currentBatch.totalNet)}</Text></View>
              </View>
            </View>
            {!!currentBatch.notes && (
              <View style={[batchStyles.noteCard, { backgroundColor: colors.emerald + '10', borderColor: colors.emerald + '35' }]}>
                <Text style={{ color: colors.emerald, fontWeight: '900', fontSize: 10 }}>Approval notes</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 10, marginTop: 3 }}>{currentBatch.notes}</Text>
              </View>
            )}
            {!!currentBatch.rejectionReason && (
              <View style={[batchStyles.noteCard, { backgroundColor: colors.ruby + '10', borderColor: colors.ruby + '35' }]}>
                <Text style={{ color: colors.ruby, fontWeight: '900', fontSize: 10 }}>Rejection reason</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 10, marginTop: 3 }}>{currentBatch.rejectionReason}</Text>
              </View>
            )}
            {currentBatch.status === 'draft' && (
              <TouchableOpacity onPress={() => { setShowBatchModal(false); handleSubmitForApproval(currentBatch.id); }} style={[batchStyles.actionBtn, { backgroundColor: colors.amber }]}>
                <Text style={{ color: '#000', fontWeight: '900' }}>SUBMIT FOR APPROVAL</Text>
              </TouchableOpacity>
            )}
            {currentBatch.status === 'pending_approval' && (CURRENT_USER_ROLE === 'admin' || CURRENT_USER_ROLE === 'manager') && (
              <TouchableOpacity onPress={() => setShowApprovalModal(true)} style={[batchStyles.actionBtn, { backgroundColor: colors.emerald }]}>
                <Text style={{ color: '#fff', fontWeight: '900' }}>{CURRENT_USER_ROLE === 'manager' ? 'REVIEW & RECOMMEND' : 'REVIEW & APPROVE'}</Text>
              </TouchableOpacity>
            )}
            {currentBatch.status === 'pending_approval' && !canDecideApproval(CURRENT_USER_ROLE) && (
              <View style={[batchStyles.actionBtn, { backgroundColor: colors.bg2, borderColor: colors.border, borderWidth: 1 }]}>
                <Text style={{ color: colors.textMuted, fontWeight: '900' }}>VIEW ONLY</Text>
              </View>
            )}
            {currentBatch.status === 'approved' && (
              <View style={[batchStyles.actionBtn, { backgroundColor: colors.emerald + '20', borderColor: colors.emerald, borderWidth: 1 }]}>
                <Text style={{ color: colors.emerald, fontWeight: '900' }}>APPROVED</Text>
              </View>
            )}
            {currentBatch.status === 'rejected' && (
              <View style={[batchStyles.actionBtn, { backgroundColor: colors.ruby + '20', borderColor: colors.ruby, borderWidth: 1 }]}>
                <Text style={{ color: colors.ruby, fontWeight: '900' }}>REJECTED</Text>
              </View>
            )}
          </ScrollView>
        </CenteredModal>
      )}

      <ApprovalModal
        visible={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        batch={currentBatch}
        onApprove={(notes) => { if (currentBatch) handleApprove(currentBatch.id, notes); setShowApprovalModal(false); setShowBatchModal(false); }}
        onReject={(reason) => { if (currentBatch) handleReject(currentBatch.id, reason); setShowApprovalModal(false); setShowBatchModal(false); }}
      />
    </View>
  );
};

// ── STYLES ──────────────────────────────────────────────────
const containerStyles = StyleSheet.create({
  container: { gap: 8 },

  // ── Filter strip (TOP of component) ──
  filterStrip: {
    borderRadius: 10,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  periodTabs: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 12,
    paddingTop: 12,
    flexWrap: 'wrap',
  },
  periodTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  periodTabActive: {},
  periodTabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  periodTabTextActive: {
    fontWeight: '800',
  },
  filterStripRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexWrap: 'wrap',
  },
  chipBtn: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 7,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipBtnActive: {},
  chipBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chipBtnTextActive: {},
  advRow: {
    borderTopWidth: 1.5,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  advLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  advDropdowns: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterSummaryBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },

  // ── Page header (below filters) ──
  header: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    ...Platform.select({ web: { boxShadow: '0 2px 8px rgba(0,0,0,0.04)' } as any }),
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  headerTitle: { fontSize: 16, fontWeight: '900' },
  headerSubtitle: { fontSize: 10, marginTop: 2 },
  headerStats: { flexDirection: 'row', gap: 8 },
  statPill: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 56,
  },
  statPillValue: { fontSize: 18, fontWeight: '900' },
  statPillLabel: { fontSize: 8, fontWeight: '700', marginTop: 1 },

  notification: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  // ── Summary cards ──
  summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sumCard: {
    flex: 1,
    minWidth: 140,
    borderRadius: 10,
    borderWidth: 1,
    borderTopWidth: 3,
    padding: 10,
    ...Platform.select({ web: { boxShadow: '0 2px 6px rgba(0,0,0,0.04)' } as any }),
  },
  sumLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },
  sumValue: { fontSize: 18, fontWeight: '900', fontFamily: 'monospace', marginTop: 4 },
  sumSub: { fontSize: 9, marginTop: 4, fontWeight: '600' },

  // ── Validation panel ──
  validationPanel: {
    borderRadius: 12,
    borderWidth: 1.5,
    overflow: 'hidden',
    ...Platform.select({ web: { boxShadow: '0 4px 16px rgba(0,0,0,0.07)' } as any }),
  },
  validationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  iconClose: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  validationContent: { padding: 10, gap: 8 },
  validationStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  validationStatCard: {
    flex: 1,
    minWidth: 100,
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
  },
  validationRoute: { borderRadius: 8, borderWidth: 1, padding: 10, gap: 8 },
  validationEmpty: { borderRadius: 8, borderWidth: 1, padding: 14, alignItems: 'center' },
  issueRow: {
    padding: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    marginBottom: 6,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
  },
  issueBadge: { width: 42, height: 26, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  issueBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900', letterSpacing: 0.4 },
  validationActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderTopWidth: 1,
    flexWrap: 'wrap',
  },
  validationBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
  },

  // ── Batch workbench ──
  batchSection: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 10,
    ...Platform.select({ web: { boxShadow: '0 2px 8px rgba(0,0,0,0.04)' } as any }),
  },
  batchHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flexWrap: 'wrap',
  },
  batchTitle: { fontSize: 13, fontWeight: '900' },
  batchSubtitle: { fontSize: 10 },
  batchCounters: { flexDirection: 'row', gap: 6 },
  batchCounter: {
    minWidth: 68,
    borderRadius: 8,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    alignItems: 'center',
  },
  batchCounterValue: { fontSize: 14, fontWeight: '900' },
  batchCounterLabel: { fontSize: 7, fontWeight: '800', letterSpacing: 0.4 },
  batchGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  batchCard: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    minHeight: 120,
  },
  batchCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 6,
  },
  batchCardMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  batchCardMetricLabel: { fontSize: 8, color: '#9ca3af', fontWeight: '700', marginBottom: 2 },
  batchCardMetricValue: { fontSize: 13, fontWeight: '900' },
  batchCardAction: { fontSize: 9, fontWeight: '800', marginTop: 8, textAlign: 'center', letterSpacing: 0.4 },

  // ── Progress ──
  progressContainer: { height: 34, borderRadius: 8, overflow: 'hidden', justifyContent: 'center', backgroundColor: '#f3f4f6' },
  progressBar: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 8 },
  progressText: { fontSize: 10, color: '#6b7280', textAlign: 'center', zIndex: 1, fontWeight: '700' },

  // ── Table ──
  tableContainer: { borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  th: { flexDirection: 'row', height: 38, borderBottomWidth: 2 },
  thCell: { justifyContent: 'center', paddingHorizontal: 8 },
  thText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  tr: { flexDirection: 'row', height: 46, borderBottomWidth: 1 },
  tdCell: { justifyContent: 'center', paddingHorizontal: 8 },
  tdText: { fontSize: 10, fontWeight: '600' },
  tdTextMuted: { fontSize: 8, marginTop: 1 },
  checkbox: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 6, borderWidth: 2 },
  checkboxSelected: { backgroundColor: '#fbbf24', borderColor: '#fbbf24' },

  // ── Action bar ──
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  runBtn: {
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
});

const batchStyles = StyleSheet.create({
  body: { padding: 10, gap: 8 },
  hero: { borderRadius: 10, borderWidth: 1.5, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroKicker: { fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  heroTitle: { fontSize: 15, fontWeight: '900', marginTop: 2 },
  heroSub: { fontSize: 9, marginTop: 2 },
  roleMiniCard: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8, alignItems: 'flex-end' },
  workflowCard: { borderRadius: 8, borderWidth: 1, padding: 10, gap: 8 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  infoCard: { flex: 1, minWidth: 190, borderRadius: 8, borderWidth: 1, padding: 10, gap: 6 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  financeCard: { borderRadius: 8, borderWidth: 1, padding: 10 },
  financeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  financeMetric: { minWidth: 80 },
  noteCard: { borderRadius: 8, borderWidth: 1, padding: 10 },
  actionBtn: { paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
});