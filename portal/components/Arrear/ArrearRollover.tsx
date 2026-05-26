import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  useWindowDimensions,
  Modal,
  KeyboardAvoidingView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { usePortalTheme } from '@portal/context/theme';
import { useCursorPagination } from '@portal/hooks/useCursorPagination';

// ─── TYPES ──────────────────────────────────────────────────────────────────────
interface Employee {
  id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  department: string;
  designation: string;
  company: string;
  normalRate: number;
  otRate: number;
  phSundayRate: number;
  monthlyAllowance: number;
  housingDeduction: number;
  otherDeduction: number;
  bankAccount: string;
  status: 'active' | 'inactive';
}

type ArrearType = 'allowance' | 'deduction';
type ArrearHead =
  | 'generalAllowance'
  | 'transportAllowance'
  | 'performanceAllowance'
  | 'travelAllowance'
  | 'backPay'
  | 'housingDeduction'
  | 'otherDeduction'
  | 'transportDeduction'
  | 'courseDeduction'
  | 'loanDeduction'
  | 'foodDeduction'
  | 'cpfDeduction'
  | 'advanceRecovery';

type ArrearStatus = 'pending' | 'processing' | 'rolled' | 'settled';
type RolloverReason = 'insufficient_net' | 'employee_request' | 'dispute' | 'admin_hold' | 'partial';

interface ArrearEntry {
  id: string;
  employeeId: string;
  head: ArrearHead;
  type: ArrearType;
  originalAmount: number;
  remainingAmount: number;
  settledAmount: number;
  referenceMonth: number;
  referenceYear: number;
  createdMonth: number;
  createdYear: number;
  status: ArrearStatus;
  reason: string;
  remarks: string;
  rolloverHistory: RolloverRecord[];
}

interface RolloverRecord {
  id: string;
  fromMonth: number;
  fromYear: number;
  toMonth: number;
  toYear: number;
  amountRolled: number;
  amountSettled: number;
  reason: RolloverReason;
  netAtTime: number;
  processedBy: string;
  timestamp: string;
}

interface Toast { msg: string; type: 'success' | 'danger' | 'warn'; }
type ModalType = 'addArrear' | 'rollover' | 'settle' | 'history' | null;
type FilterTab = 'all' | 'pending' | 'rolled' | 'settled';

// ─── CONSTANTS ──────────────────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const HEAD_META: Record<ArrearHead, { label: string; type: ArrearType; icon: string; mciName: string; color: string }> = {
  generalAllowance: { label: 'General Allowance', type: 'allowance', icon: '💹', mciName: 'cash-multiple', color: '#22A05A' },
  transportAllowance: { label: 'Transport Allowance', type: 'allowance', icon: '🚌', mciName: 'bus', color: '#2B72C8' },
  performanceAllowance: { label: 'Performance Allowance', type: 'allowance', icon: '🏆', mciName: 'trophy-outline', color: '#B8860B' },
  travelAllowance: { label: 'Travel Allowance', type: 'allowance', icon: '✈️', mciName: 'airplane', color: '#0B7DA0' },
  backPay: { label: 'Back Pay', type: 'allowance', icon: '↩️', mciName: 'keyboard-backspace', color: '#6B3FA0' },
  housingDeduction: { label: 'Housing Deduction', type: 'deduction', icon: '🏠', mciName: 'home-city-outline', color: '#C0392B' },
  otherDeduction: { label: 'Other Deduction', type: 'deduction', icon: '📦', mciName: 'package-variant-closed', color: '#C0392B' },
  transportDeduction: { label: 'Transport Deduction', type: 'deduction', icon: '🚍', mciName: 'bus-stop', color: '#C0392B' },
  courseDeduction: { label: 'Course Deduction', type: 'deduction', icon: '📚', mciName: 'book-open-page-variant', color: '#C0392B' },
  loanDeduction: { label: 'Loan Deduction', type: 'deduction', icon: '📋', mciName: 'file-document-outline', color: '#C0392B' },
  foodDeduction: { label: 'Food Deduction', type: 'deduction', icon: '🍽', mciName: 'silverware-fork-knife', color: '#C0392B' },
  cpfDeduction: { label: 'CPF Deduction', type: 'deduction', icon: '🔒', mciName: 'lock-outline', color: '#C0392B' },
  advanceRecovery: { label: 'Advance Recovery', type: 'deduction', icon: '↩', mciName: 'redo', color: '#B7691A' },
};

const ROLLOVER_REASONS: { value: RolloverReason; label: string }[] = [
  { value: 'insufficient_net', label: 'Insufficient Net Pay' },
  { value: 'employee_request', label: 'Employee Request' },
  { value: 'dispute', label: 'Under Dispute' },
  { value: 'admin_hold', label: 'Admin Hold' },
  { value: 'partial', label: 'Partial Settlement' },
];

// ─── SAMPLE DATA ────────────────────────────────────────────────────────────────
const SAMPLE_EMPLOYEES: Employee[] = [
  { id: 'SPW-123', firstName: 'Mia MD', middleName: '', lastName: 'Sujon', department: 'Construction', designation: 'Foreman', company: 'SP Construction Pte Ltd', normalRate: 19, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 0, housingDeduction: 0, otherDeduction: 0, bankAccount: 'DBS 448-07055-7', status: 'active' },
  { id: 'SPW-175', firstName: 'Chowdhury Mohammad', middleName: '', lastName: 'Ahiduzzaman', department: 'Construction', designation: 'Senior Technician', company: 'SP Construction Pte Ltd', normalRate: 24, otRate: 4.91, phSundayRate: 6.0, monthlyAllowance: 0, housingDeduction: 0, otherDeduction: 0, bankAccount: 'OCBC 002-22345-6', status: 'active' },
  { id: 'TXXCONS-012', firstName: 'Than', middleName: '', lastName: 'Soe', department: 'Construction', designation: 'Technician', company: 'TXX Construction Sdn Bhd', normalRate: 22, otRate: 4.13, phSundayRate: 5.5, monthlyAllowance: 1160, housingDeduction: 400, otherDeduction: 400, bankAccount: 'DBS 003-33345-6', status: 'active' },
  { id: 'TXXCONS-028', firstName: 'Roy Susmoy', middleName: '', lastName: 'Kumar', department: 'Construction', designation: 'Technician', company: 'TXX Construction Sdn Bhd', normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1200, housingDeduction: 400, otherDeduction: 400, bankAccount: 'UOB 004-44345-6', status: 'active' },
  { id: 'SPW-227', firstName: 'Ahmed MD', middleName: '', lastName: 'Lalon', department: 'Construction', designation: 'Foreman', company: 'SP Construction Pte Ltd', normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1106, housingDeduction: 400, otherDeduction: 400, bankAccount: 'DBS 005-55345-6', status: 'active' },
  { id: 'SPW-198', firstName: 'Islam', middleName: '', lastName: 'Jahedul', department: 'Construction', designation: 'Technician', company: 'SP Construction Pte Ltd', normalRate: 22, otRate: 4.125, phSundayRate: 5.5, monthlyAllowance: 1200, housingDeduction: 400, otherDeduction: 400, bankAccount: 'OCBC 006-66345-6', status: 'inactive' },
];

const now = new Date();
const genId = () => `ARR-${Math.floor(10000 + Math.random() * 90000)}`;
const genRollId = () => `ROL-${Math.floor(10000 + Math.random() * 90000)}`;

const SAMPLE_ARREARS: ArrearEntry[] = [
  {
    id: 'ARR-10001', employeeId: 'TXXCONS-012', head: 'generalAllowance', type: 'allowance',
    originalAmount: 580, remainingAmount: 580, settledAmount: 0,
    referenceMonth: 1, referenceYear: 2025, createdMonth: 1, createdYear: 2025,
    status: 'rolled', reason: 'Allowance missed in Feb payroll', remarks: 'To be recovered in next cycle',
    rolloverHistory: [
      { id: 'ROL-10001', fromMonth: 1, fromYear: 2025, toMonth: 2, toYear: 2025, amountRolled: 580, amountSettled: 0, reason: 'insufficient_net', netAtTime: 320.50, processedBy: 'Sarah Lee', timestamp: '2025-02-07 09:12' },
      { id: 'ROL-10002', fromMonth: 2, fromYear: 2025, toMonth: 3, toYear: 2025, amountRolled: 580, amountSettled: 0, reason: 'admin_hold', netAtTime: 290.00, processedBy: 'Sarah Lee', timestamp: '2025-03-07 10:45' },
    ],
  },
  {
    id: 'ARR-10002', employeeId: 'TXXCONS-028', head: 'transportAllowance', type: 'allowance',
    originalAmount: 200, remainingAmount: 100, settledAmount: 100,
    referenceMonth: 2, referenceYear: 2025, createdMonth: 2, createdYear: 2025,
    status: 'rolled', reason: 'Partial transport claim', remarks: 'SGD 100 settled in Mar',
    rolloverHistory: [
      { id: 'ROL-10003', fromMonth: 2, fromYear: 2025, toMonth: 3, toYear: 2025, amountRolled: 200, amountSettled: 100, reason: 'partial', netAtTime: 1240.00, processedBy: 'Ahmed Khan', timestamp: '2025-03-07 11:00' },
    ],
  },
  {
    id: 'ARR-10003', employeeId: 'SPW-227', head: 'loanDeduction', type: 'deduction',
    originalAmount: 450, remainingAmount: 450, settledAmount: 0,
    referenceMonth: 3, referenceYear: 2025, createdMonth: 3, createdYear: 2025,
    status: 'pending', reason: 'Loan recovery missed in Mar due to low net', remarks: '',
    rolloverHistory: [],
  },
  {
    id: 'ARR-10004', employeeId: 'SPW-123', head: 'performanceAllowance', type: 'allowance',
    originalAmount: 300, remainingAmount: 0, settledAmount: 300,
    referenceMonth: 0, referenceYear: 2025, createdMonth: 0, createdYear: 2025,
    status: 'settled', reason: 'Bonus for Q4 2024 KPI', remarks: 'Settled in Feb 2025',
    rolloverHistory: [
      { id: 'ROL-10004', fromMonth: 0, fromYear: 2025, toMonth: 1, toYear: 2025, amountRolled: 300, amountSettled: 300, reason: 'employee_request', netAtTime: 1850.00, processedBy: 'John Tan', timestamp: '2025-02-07 08:30' },
    ],
  },
  {
    id: 'ARR-10005', employeeId: 'SPW-175', head: 'advanceRecovery', type: 'deduction',
    originalAmount: 800, remainingAmount: 600, settledAmount: 200,
    referenceMonth: 11, referenceYear: 2024, createdMonth: 11, createdYear: 2024,
    status: 'rolled', reason: 'Salary advance issued Dec 2024', remarks: 'Recover SGD 200/month',
    rolloverHistory: [
      { id: 'ROL-10005', fromMonth: 11, fromYear: 2024, toMonth: 0, toYear: 2025, amountRolled: 800, amountSettled: 200, reason: 'partial', netAtTime: 1620.00, processedBy: 'Sarah Lee', timestamp: '2025-01-07 09:00' },
      { id: 'ROL-10006', fromMonth: 0, fromYear: 2025, toMonth: 1, toYear: 2025, amountRolled: 600, amountSettled: 200, reason: 'partial', netAtTime: 1580.00, processedBy: 'Sarah Lee', timestamp: '2025-02-07 09:00' },
    ],
  },
];

// ─── HELPERS ────────────────────────────────────────────────────────────────────
const fullName = (e: Employee) => [e.firstName, e.middleName, e.lastName].filter(Boolean).join(' ');
const initials = (e: Employee) => `${e.firstName?.[0] || ''}${e.lastName?.[0] || ''}`.toUpperCase();
const monthLabel = (m: number, y: number) => `${MONTHS[m]} ${y}`;
const SGD = (n: number) => `SGD ${n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (settled: number, original: number) => original > 0 ? Math.round((settled / original) * 100) : 0;

const AVATAR_COLORS = [
  { bg: '#FEF3C7', color: '#92400E' },
  { bg: '#DBEAFE', color: '#1E40AF' },
  { bg: '#D1FAE5', color: '#065F46' },
  { bg: '#EDE9FE', color: '#5B21B6' },
  { bg: '#FCE7F3', color: '#9D174D' },
  { bg: '#FEF9C3', color: '#713F12' },
];
const getAvatar = (id: string) => AVATAR_COLORS[(id?.charCodeAt(4) || 0) % AVATAR_COLORS.length];

export default function ArrearRollover() {
  const { colors, typography, spacing, radius, radiusSm, radiusXs, shadows, isDark } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [arrears, setArrears] = useState<ArrearEntry[]>(SAMPLE_ARREARS);
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedArrearId, setSelectedArrearId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  // Dropdown helper modals
  const [pickerModal, setPickerModal] = useState<{
    title: string;
    options: { label: string; value: any; icon?: string }[];
    onSelect: (val: any) => void;
  } | null>(null);

  // Add Arrear form
  const [addForm, setAddForm] = useState({
    head: '' as ArrearHead | '',
    amount: 0,
    referenceMonth: now.getMonth(),
    referenceYear: now.getFullYear(),
    reason: '',
    remarks: '',
  });

  // Rollover form
  const [rollForm, setRollForm] = useState({
    reason: 'insufficient_net' as RolloverReason,
    toMonth: now.getMonth(),
    toYear: now.getFullYear(),
    settlePartial: 0,
    netAtTime: 0,
    processedBy: 'Sarah Lee',
  });

  // Settle form
  const [settleForm, setSettleForm] = useState({ amount: 0, remarks: '' });

  const notify = useCallback((msg: string, type: Toast['type'] = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const selectedEmp = useMemo(() => SAMPLE_EMPLOYEES.find(e => e.id === selectedEmpId), [selectedEmpId]);
  const selectedArrear = useMemo(() => arrears.find(a => a.id === selectedArrearId), [arrears, selectedArrearId]);

  const filteredEmps = useMemo(() => SAMPLE_EMPLOYEES.filter(e => {
    const q = search.toLowerCase();
    return !q || fullName(e).toLowerCase().includes(q) || e.id.toLowerCase().includes(q);
  }), [search]);

  // Arrears for selected employee, filtered by tab
  const empArrears = useMemo(() => {
    if (!selectedEmpId) return [];
    return arrears
      .filter(a => a.employeeId === selectedEmpId && (filterTab === 'all' || a.status === filterTab))
      .sort((a, b) => b.referenceYear - a.referenceYear || b.referenceMonth - a.referenceMonth);
  }, [arrears, selectedEmpId, filterTab]);

  // Count by status for selected emp
  const counts = useMemo(() => {
    const all = arrears.filter(a => a.employeeId === selectedEmpId);
    return {
      all: all.length,
      pending: all.filter(a => a.status === 'pending').length,
      rolled: all.filter(a => a.status === 'rolled').length,
      settled: all.filter(a => a.status === 'settled').length,
    };
  }, [arrears, selectedEmpId]);

  // Global stats
  const globalStats = useMemo(() => ({
    totalPending: arrears.filter(a => a.status === 'pending').length,
    totalRolled: arrears.filter(a => a.status === 'rolled').length,
    totalSettled: arrears.filter(a => a.status === 'settled').length,
    totalAmount: arrears.filter(a => a.status !== 'settled').reduce((s, a) => s + a.remainingAmount, 0),
  }), [arrears]);

  // Paginating Lists using high-performance useCursorPagination hook
  const { visibleItems: visibleEmps, handleScroll: handleEmpScroll } = useCursorPagination(filteredEmps, 10);
  const { visibleItems: visibleArrears, handleScroll: handleArrearScroll } = useCursorPagination(empArrears, 6);

  // ── ARREAR RULES ENGINE ──────────────────────────────────────────────────────
  const doCreateArrear = () => {
    if (!selectedEmpId || !addForm.head || addForm.amount <= 0) return;
    const meta = HEAD_META[addForm.head];
    const entry: ArrearEntry = {
      id: genId(),
      employeeId: selectedEmpId,
      head: addForm.head,
      type: meta.type,
      originalAmount: addForm.amount,
      remainingAmount: addForm.amount,
      settledAmount: 0,
      referenceMonth: addForm.referenceMonth,
      referenceYear: addForm.referenceYear,
      createdMonth: now.getMonth(),
      createdYear: now.getFullYear(),
      status: 'pending',
      reason: addForm.reason,
      remarks: addForm.remarks,
      rolloverHistory: [],
    };
    setArrears(p => [...p, entry]);
    setModal(null);
    setAddForm({ head: '', amount: 0, referenceMonth: now.getMonth(), referenceYear: now.getFullYear(), reason: '', remarks: '' });
    notify(`Arrear created — ${meta.label} ${SGD(addForm.amount)}`);
  };

  const doRollover = () => {
    if (!selectedArrear) return;

    if (rollForm.settlePartial > selectedArrear.remainingAmount) {
      notify('Partial settlement cannot exceed remaining amount', 'danger');
      return;
    }

    const refDate = new Date(selectedArrear.referenceYear, selectedArrear.referenceMonth, 1);
    const toDate = new Date(rollForm.toYear, rollForm.toMonth, 1);
    if (toDate <= refDate) {
      notify('Rollover target month must be after the reference month', 'warn');
      return;
    }

    const newRemaining = selectedArrear.remainingAmount - rollForm.settlePartial;
    const newSettled = selectedArrear.settledAmount + rollForm.settlePartial;

    const rollRecord: RolloverRecord = {
      id: genRollId(),
      fromMonth: selectedArrear.referenceMonth,
      fromYear: selectedArrear.referenceYear,
      toMonth: rollForm.toMonth,
      toYear: rollForm.toYear,
      amountRolled: newRemaining,
      amountSettled: rollForm.settlePartial,
      reason: rollForm.reason,
      netAtTime: rollForm.netAtTime,
      processedBy: rollForm.processedBy,
      timestamp: new Date().toLocaleString('en-SG'),
    };

    setArrears(p => p.map(a => a.id === selectedArrear.id ? {
      ...a,
      remainingAmount: newRemaining,
      settledAmount: newSettled,
      referenceMonth: rollForm.toMonth,
      referenceYear: rollForm.toYear,
      status: newRemaining <= 0 ? 'settled' : 'rolled',
      rolloverHistory: [...a.rolloverHistory, rollRecord],
    } : a));

    setModal(null);
    notify(newRemaining <= 0
      ? `Arrear fully settled after rollover`
      : `Rolled to ${monthLabel(rollForm.toMonth, rollForm.toYear)} · ${SGD(newRemaining)} remaining`
    );
  };

  const doSettle = () => {
    if (!selectedArrear) return;
    if (settleForm.amount <= 0 || settleForm.amount > selectedArrear.remainingAmount) {
      notify('Settlement amount must be between 0 and remaining amount', 'danger');
      return;
    }
    const newRemaining = +(selectedArrear.remainingAmount - settleForm.amount).toFixed(2);
    const isFullySettled = newRemaining <= 0;

    setArrears(p => p.map(a => a.id === selectedArrear.id ? {
      ...a,
      remainingAmount: newRemaining,
      settledAmount: +(a.settledAmount + settleForm.amount).toFixed(2),
      status: isFullySettled ? 'settled' : 'rolled',
      remarks: settleForm.remarks || a.remarks,
    } : a));

    setModal(null);
    notify(isFullySettled ? `Arrear fully settled — ${SGD(settleForm.amount)}` : `Partial settlement — ${SGD(settleForm.amount)} · ${SGD(newRemaining)} remaining`);
  };

  // Memoized dynamic styles matching design system spacing and color tokens
  const styles = useMemo(() => {
    const isW = Platform.OS === 'web';
    return StyleSheet.create({
      root: {
        flex: 1,
        backgroundColor: colors.bg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius,
        ...shadows.md,
        overflow: 'hidden',
      },
      topbar: {
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between',
        alignItems: isMobile ? 'stretch' : 'center',
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.tight,
        backgroundColor: isDark ? 'rgba(201,162,39,0.08)' : '#FFF9ED',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        gap: spacing.tight,
      },
      brand: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight,
      },
      pill: {
        backgroundColor: colors.gold,
        borderRadius: radiusXs,
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight / 3,
      },
      pillText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
      },
      title: {
        fontFamily: typography.fontSerif,
        fontSize: 15,
        fontWeight: '700',
        color: colors.textPrimary,
      },
      stats: {
        flexDirection: 'row',
        gap: spacing.tight,
        flexWrap: 'wrap',
      },
      stat: {
        alignItems: 'center',
        paddingHorizontal: spacing.tight,
        borderRightWidth: 1,
        borderRightColor: colors.border,
      },
      statLast: {
        alignItems: 'center',
        paddingHorizontal: spacing.tight,
      },
      statNum: {
        fontFamily: typography.fontMono,
        fontSize: 14,
        fontWeight: '700',
      },
      statLbl: {
        fontSize: 8,
        fontWeight: '700',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
      },
      body: {
        flex: 1,
        flexDirection: 'row',
      },
      // Left Panel
      leftPanel: {
        width: isMobile ? '100%' : 270,
        borderRightWidth: isMobile ? 0 : 1,
        borderRightColor: colors.border,
        backgroundColor: colors.bg2,
      },
      leftTools: {
        padding: spacing.tight,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      },
      searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight / 2,
        backgroundColor: colors.bgCard,
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight / 2,
        borderRadius: radiusSm,
        borderWidth: 1,
        borderColor: colors.border,
      },
      searchInput: {
        flex: 1,
        color: colors.textPrimary,
        fontSize: 12,
        padding: 0,
        fontFamily: typography.fontMain,
      },
      leftBar: {
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight / 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.bgCard,
      },
      leftBarLabel: {
        fontSize: 9,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        color: colors.textMuted,
      },
      leftBarCount: {
        fontFamily: typography.fontMono,
        fontSize: 10,
        color: colors.textSecondary,
      },
      scroll: {
        flex: 1,
      },
      empRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight,
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        position: 'relative',
      },
      empRowSel: {
        backgroundColor: colors.goldSubtle,
      },
      empSelIndicator: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 3,
        backgroundColor: colors.gold,
        borderTopRightRadius: radiusXs,
        borderBottomRightRadius: radiusXs,
      },
      avatar: {
        width: 32,
        height: 32,
        borderRadius: radiusSm,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.sm,
      },
      avatarText: {
        fontWeight: '800',
        fontSize: 11,
        fontFamily: typography.fontSerif,
      },
      empName: {
        fontWeight: '700',
        fontSize: 12,
        color: colors.textPrimary,
      },
      empSub: {
        fontSize: 10,
        color: colors.textMuted,
        marginTop: 1,
        fontFamily: typography.fontMono,
      },
      badgeDotWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight / 2,
      },
      badgeDotNum: {
        fontFamily: typography.fontMono,
        fontSize: 10,
        fontWeight: '800',
        color: colors.amber,
      },
      badgeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.amber,
      },
      // Right Panel
      rightPanel: {
        flex: 1,
        backgroundColor: colors.bg,
      },
      mobileHeaderBack: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.tight,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.bgCard,
        gap: spacing.tight,
      },
      rightTop: {
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.tight,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: isDark ? colors.bgCard : '#FFFCF7',
      },
      empHeader: {
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'stretch' : 'flex-start',
        gap: spacing.base,
        marginBottom: spacing.tight,
      },
      dAvatar: {
        width: 48,
        height: 48,
        borderRadius: radius,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.md,
      },
      dAvatarText: {
        fontSize: 18,
        fontWeight: '900',
        fontFamily: typography.fontSerif,
      },
      dName: {
        fontFamily: typography.fontSerif,
        fontSize: 16,
        fontWeight: '700',
        color: colors.textPrimary,
      },
      dSub: {
        fontSize: 11,
        color: colors.textMuted,
        marginTop: 2,
      },
      dBadges: {
        flexDirection: 'row',
        gap: spacing.tight / 2,
        flexWrap: 'wrap',
        marginTop: spacing.tight / 2,
      },
      tabFilterRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        gap: spacing.tight,
      },
      tabFilterBtn: {
        paddingVertical: spacing.tight,
        paddingHorizontal: spacing.base,
        position: 'relative',
      },
      tabFilterText: {
        fontSize: 11,
        fontWeight: '700',
        color: colors.textMuted,
      },
      tabFilterTextActive: {
        color: colors.gold,
      },
      tabFilterLine: {
        position: 'absolute',
        bottom: -1,
        left: 0,
        right: 0,
        height: 2.5,
        backgroundColor: colors.gold,
        borderTopLeftRadius: radiusXs,
        borderTopRightRadius: radiusXs,
      },
      contentList: {
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.base,
        gap: spacing.base,
      },
      emptyCard: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl * 2,
      },
      emptyIconBox: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.bg2,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.tight,
        borderWidth: 2,
        borderColor: colors.border,
        borderStyle: 'dashed',
      },
      emptyTitle: {
        fontFamily: typography.fontSerif,
        fontSize: 14,
        fontWeight: '700',
        color: colors.textSecondary,
        marginBottom: spacing.tight / 2,
      },
      emptyText: {
        fontSize: 11,
        color: colors.textMuted,
        textAlign: 'center',
        maxWidth: 240,
        lineHeight: 16,
      },
      // Arrear Card styles
      arrCard: {
        backgroundColor: colors.bgCard,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius,
        ...shadows.sm,
        overflow: 'hidden',
        marginBottom: spacing.base,
      },
      arrCardTop: {
        padding: spacing.base,
        flexDirection: 'row',
        gap: spacing.tight,
      },
      arrIconBox: {
        width: 36,
        height: 36,
        borderRadius: radiusSm,
        alignItems: 'center',
        justifyContent: 'center',
      },
      arrHead: {
        flex: 1,
      },
      arrHeadLabel: {
        fontWeight: '800',
        fontSize: 13,
        color: colors.textPrimary,
      },
      arrHeadMeta: {
        fontSize: 10,
        color: colors.textMuted,
        marginTop: 2,
        fontFamily: typography.fontMono,
      },
      arrHeadBadges: {
        flexDirection: 'row',
        gap: spacing.tight / 2,
        marginTop: spacing.tight / 2,
        flexWrap: 'wrap',
      },
      arrAmounts: {
        alignItems: 'flex-end',
      },
      arrOriginal: {
        fontSize: 10,
        color: colors.textMuted,
      },
      arrRemaining: {
        fontFamily: typography.fontMono,
        fontSize: 15,
        fontWeight: '800',
        marginTop: 2,
      },
      arrRemainingAllowance: {
        color: colors.emerald,
      },
      arrRemainingDeduction: {
        color: colors.ruby,
      },
      arrSettledIndicator: {
        fontSize: 10,
        color: colors.emerald,
        marginTop: 2,
        fontFamily: typography.fontMono,
      },
      arrProgress: {
        paddingHorizontal: spacing.base,
        paddingBottom: spacing.tight,
      },
      arrProgRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.tight / 2,
      },
      arrProgLabel: {
        fontSize: 10,
        color: colors.textMuted,
      },
      arrProgPct: {
        fontFamily: typography.fontMono,
        fontSize: 10,
        fontWeight: '700',
      },
      arrProgBar: {
        height: 5,
        backgroundColor: colors.bgAlt,
        borderRadius: radius,
        overflow: 'hidden',
      },
      arrProgFill: {
        height: '100%',
        borderRadius: radius,
      },
      arrTrail: {
        paddingHorizontal: spacing.base,
        paddingBottom: spacing.tight,
      },
      arrTrailLabel: {
        fontSize: 9,
        fontWeight: '800',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: spacing.tight / 2,
      },
      arrTrailList: {
        gap: 4,
      },
      arrTrailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight,
        backgroundColor: colors.bg2,
        borderRadius: radiusXs,
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight / 2,
      },
      arrTrailMonths: {
        fontFamily: typography.fontMono,
        fontWeight: '700',
        color: colors.textPrimary,
        fontSize: 10,
      },
      arrTrailArrow: {
        color: colors.textMuted,
      },
      arrTrailReason: {
        color: colors.textMuted,
        fontSize: 10,
        flex: 1,
      },
      arrTrailAmt: {
        fontFamily: typography.fontMono,
        fontSize: 10,
      },
      arrActions: {
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.tight,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        flexDirection: 'row',
        gap: spacing.tight,
        backgroundColor: colors.bg2,
        flexWrap: 'wrap',
      },
      // Custom semantic badges
      bx: {
        paddingHorizontal: spacing.tight / 1.5,
        paddingVertical: spacing.tight / 4,
        borderRadius: radiusXs,
        fontSize: 8,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        borderWidth: 1,
      },
      bxActive: {
        backgroundColor: colors.goldUltra,
        color: colors.gold,
        borderColor: colors.borderActive,
      },
      bxInactive: {
        backgroundColor: colors.bgAlt,
        color: colors.textMuted,
        borderColor: colors.border,
      },
      bxPending: {
        backgroundColor: 'rgba(217,119,6,0.08)',
        color: colors.amber,
        borderColor: 'rgba(217,119,6,0.2)',
      },
      bxRolled: {
        backgroundColor: 'rgba(124,58,237,0.08)',
        color: colors.violet,
        borderColor: 'rgba(124,58,237,0.2)',
      },
      bxSettled: {
        backgroundColor: 'rgba(5,150,105,0.08)',
        color: colors.emerald,
        borderColor: 'rgba(5,150,105,0.2)',
      },
      bxMono: {
        paddingHorizontal: spacing.tight / 1.5,
        paddingVertical: spacing.tight / 4,
        borderRadius: radiusXs,
        backgroundColor: colors.bgAlt,
        borderWidth: 1,
        borderColor: colors.border,
        fontSize: 9,
        fontFamily: typography.fontMono,
        color: colors.textSecondary,
      },
      // Modals
      modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(7,12,22,0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.base,
      },
      modalCard: {
        backgroundColor: colors.bgCard,
        borderRadius: radius,
        width: '100%',
        maxWidth: 500,
        ...shadows.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
      },
      modalHeader: {
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: isDark ? colors.bgCard : '#FFFDF9',
      },
      modalTitle: {
        fontFamily: typography.fontSerif,
        fontSize: 14,
        fontWeight: '700',
        color: colors.textPrimary,
      },
      modalSub: {
        fontSize: 10,
        color: colors.textMuted,
        marginTop: 2,
      },
      modalBody: {
        padding: spacing.base,
        maxHeight: 400,
      },
      modalFooter: {
        padding: spacing.base,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: spacing.tight,
      },
      rulesBox: {
        backgroundColor: colors.bgAlt,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radiusSm,
        padding: spacing.tight,
        marginBottom: spacing.base,
      },
      rulesTitle: {
        fontSize: 9,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        color: colors.amber,
        marginBottom: spacing.tight / 2,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight / 2,
      },
      ruleItem: {
        flexDirection: 'row',
        gap: spacing.tight / 2,
        marginBottom: 4,
      },
      ruleDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.amber,
        marginTop: 6,
      },
      ruleText: {
        fontSize: 10,
        color: colors.textMuted,
        lineHeight: 14,
        flex: 1,
      },
      // Forms
      formGroup: {
        marginBottom: spacing.tight,
      },
      formLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.textSecondary,
        marginBottom: 4,
      },
      formInput: {
        backgroundColor: colors.bg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radiusSm,
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight,
        color: colors.textPrimary,
        fontSize: 12,
        fontFamily: typography.fontMain,
      },
      row2: {
        flexDirection: 'row',
        gap: spacing.tight,
      },
      col: {
        flex: 1,
      },
      sectionLabel: {
        fontSize: 9,
        fontWeight: '900',
        color: colors.gold,
        textTransform: 'uppercase',
        letterSpacing: 1,
        borderBottomWidth: 1.5,
        borderBottomColor: colors.border,
        paddingBottom: 4,
        marginBottom: spacing.tight,
      },
      // Premium Rollover Details
      rollDetail: {
        backgroundColor: isDark ? 'rgba(124,58,237,0.06)' : '#F9F5FF',
        borderWidth: 1,
        borderColor: 'rgba(124,58,237,0.15)',
        borderRadius: radiusSm,
        padding: spacing.base,
        marginBottom: spacing.base,
      },
      rollDetailTitle: {
        fontWeight: '800',
        fontSize: 11,
        color: colors.violet,
        marginBottom: 2,
      },
      rollDetailSub: {
        fontSize: 10,
        color: colors.textMuted,
        marginBottom: spacing.tight,
      },
      rollSummary: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.tight,
      },
      rollKv: {
        flex: 1,
        minWidth: 100,
        backgroundColor: colors.bgCard,
        borderRadius: radiusXs,
        padding: spacing.tight,
        borderWidth: 1,
        borderColor: colors.border,
      },
      rollK: {
        fontSize: 8,
        fontWeight: '700',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
      },
      rollV: {
        fontFamily: typography.fontMono,
        fontSize: 12,
        fontWeight: '700',
        color: colors.textPrimary,
        marginTop: 2,
      },
      settlePreview: {
        backgroundColor: isDark ? 'rgba(5,150,105,0.06)' : '#EEFDF6',
        borderWidth: 1,
        borderColor: 'rgba(5,150,105,0.15)',
        borderRadius: radiusSm,
        padding: spacing.base,
        marginTop: spacing.tight,
      },
      settlePreviewTitle: {
        fontWeight: '800',
        fontSize: 11,
        color: colors.emerald,
        marginBottom: spacing.tight / 2,
      },
      settleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: spacing.tight / 2,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      },
      settleRowText: {
        color: colors.textSecondary,
        fontSize: 11,
      },
      settleRowVal: {
        fontFamily: typography.fontMono,
        fontWeight: '700',
        fontSize: 11,
        color: colors.textPrimary,
      },
      settleRowLast: {
        borderBottomWidth: 0,
        paddingTop: spacing.tight,
      },
      // Buttons
      btn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.tight,
        borderRadius: radiusSm,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.bgCard,
        gap: spacing.tight / 2,
      },
      btnPrimary: {
        backgroundColor: colors.gold,
        borderColor: colors.gold,
      },
      btnPrimaryText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 11,
      },
      btnText: {
        color: colors.textPrimary,
        fontWeight: '700',
        fontSize: 11,
      },
      btnDanger: {
        backgroundColor: 'rgba(220,38,38,0.06)',
        borderColor: 'rgba(220,38,38,0.2)',
      },
      btnDangerText: {
        color: colors.ruby,
        fontWeight: '700',
        fontSize: 11,
      },
      btnEmerald: {
        backgroundColor: 'rgba(5,150,105,0.06)',
        borderColor: 'rgba(5,150,105,0.2)',
      },
      btnEmeraldText: {
        color: colors.emerald,
        fontWeight: '700',
        fontSize: 11,
      },
      btnViolet: {
        backgroundColor: 'rgba(124,58,237,0.06)',
        borderColor: 'rgba(124,58,237,0.2)',
      },
      btnVioletText: {
        color: colors.violet,
        fontWeight: '700',
        fontSize: 11,
      },
      btnSm: {
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight / 1.5,
        borderRadius: radiusXs,
      },
      // Timeline
      timeline: {
        gap: 0,
      },
      tlItem: {
        flexDirection: 'row',
        gap: spacing.tight,
      },
      tlDotCol: {
        alignItems: 'center',
      },
      tlDot: {
        width: 26,
        height: 26,
        borderRadius: 13,
        borderWidth: 2,
        borderColor: colors.border,
        backgroundColor: colors.bgCard,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
      },
      tlDotText: {
        fontSize: 10,
        fontWeight: '800',
      },
      tlLine: {
        width: 2,
        backgroundColor: colors.border,
        flex: 1,
        marginVertical: 2,
      },
      tlBody: {
        flex: 1,
        paddingBottom: spacing.base,
      },
      tlTitle: {
        fontWeight: '700',
        fontSize: 12,
        color: colors.textPrimary,
      },
      tlSub: {
        fontSize: 10,
        color: colors.textMuted,
        marginTop: 1,
      },
      tlDetail: {
        backgroundColor: colors.bgAlt,
        borderRadius: radiusSm,
        padding: spacing.tight,
        marginTop: spacing.tight / 2,
        borderWidth: 1,
        borderColor: colors.border,
      },
      tlRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 2,
      },
      tlRowK: {
        fontSize: 11,
        color: colors.textMuted,
      },
      tlRowV: {
        fontFamily: typography.fontMono,
        fontSize: 11,
        fontWeight: '700',
        color: colors.textSecondary,
      },
      // Toast Notification
      toastBox: {
        position: 'absolute',
        bottom: spacing.xl,
        left: spacing.base,
        right: spacing.base,
        backgroundColor: colors.bgCard,
        borderWidth: 1,
        borderRadius: radius,
        padding: spacing.base,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.tight,
        ...shadows.lg,
        zIndex: 9999,
      },
      toastText: {
        flex: 1,
        fontWeight: '700',
        fontSize: 12,
        color: colors.textPrimary,
      },
      // Custom Select Fields
      pickerTrigger: {
        backgroundColor: colors.bg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radiusSm,
        paddingHorizontal: spacing.tight,
        paddingVertical: spacing.tight,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      },
      pickerTriggerText: {
        color: colors.textPrimary,
        fontSize: 12,
        fontFamily: typography.fontMain,
      },
      pickerTriggerTextPlaceholder: {
        color: colors.textMuted,
      },
      pickerGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.tight,
        paddingVertical: spacing.tight,
      },
      pickerOptionCard: {
        width: '46%',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radiusSm,
        padding: spacing.tight,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.bg,
        gap: spacing.tight / 2,
      },
      pickerOptionCardSel: {
        borderColor: colors.gold,
        backgroundColor: colors.goldSubtle,
      },
      pickerOptionText: {
        fontSize: 11,
        fontWeight: '700',
        color: colors.textSecondary,
        textAlign: 'center',
      },
    });
  }, [colors, typography, spacing, radius, radiusSm, radiusXs, shadows, isMobile, isDark]);

  // ── RENDER ARREAR CARD ───────────────────────────────────────────────────────
  const renderArrearCard = (a: ArrearEntry) => {
    const meta = HEAD_META[a.head];
    const progress = pct(a.settledAmount, a.originalAmount);
    const rollCount = a.rolloverHistory.length;

    return (
      <View style={styles.arrCard} key={a.id}>
        <View style={styles.arrCardTop}>
          <View style={[styles.arrIconBox, { backgroundColor: a.type === 'allowance' ? 'rgba(5,150,105,0.07)' : 'rgba(220,38,38,0.07)' }]}>
            <MaterialCommunityIcons name={meta.mciName as any} size={20} color={a.type === 'allowance' ? colors.emerald : colors.ruby} />
          </View>
          <View style={styles.arrHead}>
            <Text style={styles.arrHeadLabel}>{meta.label}</Text>
            <Text style={styles.arrHeadMeta}>
              Ref: {monthLabel(a.referenceMonth, a.referenceYear)} · {a.id}
            </Text>
            <View style={styles.arrHeadBadges}>
              <Text style={[styles.bx, a.status === 'rolled' ? styles.bxRolled : a.status === 'settled' ? styles.bxSettled : styles.bxPending]}>
                {a.status}
              </Text>
              <Text style={[styles.bx, a.type === 'allowance' ? styles.bxSettled : styles.bxInactive]}>
                {a.type}
              </Text>
              {rollCount > 0 && (
                <Text style={[styles.bx, styles.bxRolled]}>
                  ↻ {rollCount}× rolled
                </Text>
              )}
            </View>
          </View>
          <View style={styles.arrAmounts}>
            <Text style={styles.arrOriginal}>Original: {SGD(a.originalAmount)}</Text>
            <Text style={[styles.arrRemaining, a.type === 'allowance' ? styles.arrRemainingAllowance : styles.arrRemainingDeduction]}>
              {a.type === 'allowance' ? '+' : '−'}{SGD(a.remainingAmount)}
            </Text>
            {a.settledAmount > 0 && (
              <Text style={styles.arrSettledIndicator}>
                ✓ {SGD(a.settledAmount)} settled
              </Text>
            )}
          </View>
        </View>

        {/* Progress bar */}
        {a.originalAmount > 0 && (
          <View style={styles.arrProgress}>
            <View style={styles.arrProgRow}>
              <Text style={styles.arrProgLabel}>Settlement progress</Text>
              <Text style={[styles.arrProgPct, { color: progress === 100 ? colors.emerald : colors.amber }]}>{progress}%</Text>
            </View>
            <View style={styles.arrProgBar}>
              <View style={[styles.arrProgFill, {
                width: `${progress}%`,
                backgroundColor: progress === 100 ? colors.emerald : colors.amber
              }]} />
            </View>
          </View>
        )}

        {/* Rollover Trail (compact) */}
        {a.rolloverHistory.length > 0 && (
          <View style={styles.arrTrail}>
            <Text style={styles.arrTrailLabel}>Rollover Trail ({a.rolloverHistory.length})</Text>
            <View style={styles.arrTrailList}>
              {a.rolloverHistory.slice(-2).map((r) => (
                <View style={styles.arrTrailItem} key={r.id}>
                  <Text style={[styles.arrTrailMonths, { color: colors.textMuted }]}>
                    {monthLabel(r.fromMonth, r.fromYear)}
                  </Text>
                  <MaterialCommunityIcons name="arrow-right" size={12} color={colors.textMuted} style={styles.arrTrailArrow} />
                  <Text style={styles.arrTrailMonths}>{monthLabel(r.toMonth, r.toYear)}</Text>
                  <Text style={styles.arrTrailReason} numberOfLines={1}>
                    {ROLLOVER_REASONS.find(x => x.value === r.reason)?.label || r.reason}
                  </Text>
                  {r.amountSettled > 0 && (
                    <Text style={[styles.arrTrailAmt, { color: colors.emerald }]}>+{SGD(r.amountSettled)}</Text>
                  )}
                </View>
              ))}
              {a.rolloverHistory.length > 2 && (
                <Text style={{ fontSize: 9, color: colors.textMuted, paddingLeft: 4 }}>
                  + {a.rolloverHistory.length - 2} more — tap History for full logs
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={styles.arrActions}>
          {a.status !== 'settled' && (
            <>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.btn, styles.btnViolet, styles.btnSm]}
                onPress={() => {
                  setSelectedArrearId(a.id);
                  setRollForm(p => ({
                    ...p,
                    toMonth: (a.referenceMonth + 1) % 12,
                    toYear: a.referenceMonth === 11 ? a.referenceYear + 1 : a.referenceYear,
                    settlePartial: 0,
                    netAtTime: 0
                  }));
                  setModal('rollover');
                }}
              >
                <MaterialCommunityIcons name="autorenew" size={13} color={colors.violet} />
                <Text style={styles.btnVioletText}>Rollover</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.btn, styles.btnEmerald, styles.btnSm]}
                onPress={() => {
                  setSelectedArrearId(a.id);
                  setSettleForm({ amount: a.remainingAmount, remarks: '' });
                  setModal('settle');
                }}
              >
                <MaterialCommunityIcons name="currency-usd" size={13} color={colors.emerald} />
                <Text style={styles.btnEmeraldText}>Settle</Text>
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.btn, styles.btnSm]}
            onPress={() => {
              setSelectedArrearId(a.id);
              setModal('history');
            }}
          >
            <MaterialCommunityIcons name="history" size={13} color={colors.textSecondary} />
            <Text style={styles.btnText}>History</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Render Employee List View
  const renderEmployeeList = () => {
    return (
      <View style={styles.leftPanel}>
        <View style={styles.leftTools}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={14} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search employee…"
              placeholderTextColor={colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>
        <View style={styles.leftBar}>
          <Text style={styles.leftBarLabel}>Employees</Text>
          <Text style={styles.leftBarCount}>{filteredEmps.length} records</Text>
        </View>
        <ScrollView
          style={styles.scroll}
          onScroll={handleEmpScroll}
          scrollEventThrottle={16}
        >
          {visibleEmps.map(emp => {
            const av = getAvatar(emp.id);
            const empArrCount = arrears.filter(a => a.employeeId === emp.id && a.status !== 'settled').length;
            return (
              <TouchableOpacity
                key={emp.id}
                activeOpacity={0.8}
                style={[styles.empRow, selectedEmpId === emp.id && styles.empRowSel]}
                onPress={() => {
                  setSelectedEmpId(emp.id);
                  setFilterTab('all');
                }}
              >
                {selectedEmpId === emp.id && <View style={styles.empSelIndicator} />}
                <View style={[styles.avatar, { backgroundColor: av.bg }]}>
                  <Text style={[styles.avatarText, { color: av.color }]}>{initials(emp)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.empName}>{fullName(emp)}</Text>
                  <Text style={styles.empSub}>{emp.id} · {emp.designation}</Text>
                </View>
                {empArrCount > 0 && (
                  <View style={styles.badgeDotWrap}>
                    <Text style={styles.badgeDotNum}>{empArrCount}</Text>
                    <View style={styles.badgeDot} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  // Render Employee Arrear Details Panel
  const renderArrearDetailPanel = () => {
    if (!selectedEmp) {
      return (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconBox}>
            <MaterialCommunityIcons name="autorenew" size={28} color={colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>Select an Employee</Text>
          <Text style={styles.emptyText}>View, create, roll, and settle arrear entries for allowances and deductions.</Text>
        </View>
      );
    }

    return (
      <View style={styles.rightPanel}>
        {/* Back Button for Mobile view */}
        {isMobile && (
          <TouchableOpacity
            style={styles.mobileHeaderBack}
            activeOpacity={0.8}
            onPress={() => setSelectedEmpId(null)}
          >
            <MaterialCommunityIcons name="chevron-left" size={20} color={colors.gold} />
            <Text style={[styles.btnText, { color: colors.gold }]}>Back to Employees</Text>
          </TouchableOpacity>
        )}

        <View style={styles.rightTop}>
          <View style={styles.empHeader}>
            <View style={[styles.dAvatar, { backgroundColor: getAvatar(selectedEmp.id).bg }]}>
              <Text style={[styles.dAvatarText, { color: getAvatar(selectedEmp.id).color }]}>{initials(selectedEmp)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.dName}>{fullName(selectedEmp)}</Text>
              <Text style={styles.dSub}>{selectedEmp.designation} · {selectedEmp.department} · {selectedEmp.company}</Text>
              <View style={styles.dBadges}>
                <Text style={[styles.bx, selectedEmp.status === 'active' ? styles.bxSettled : styles.bxInactive]}>
                  {selectedEmp.status}
                </Text>
                <Text style={styles.bxMono}>{selectedEmp.id}</Text>
                <Text style={styles.bxMono}>{selectedEmp.bankAccount}</Text>
                {counts.pending > 0 && <Text style={[styles.bx, styles.bxPending]}>{counts.pending} pending</Text>}
                {counts.rolled > 0 && <Text style={[styles.bx, styles.bxRolled]}>{counts.rolled} rolled</Text>}
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.btn, styles.btnPrimary]}
              onPress={() => {
                setAddForm({ head: '', amount: 0, referenceMonth: now.getMonth(), referenceYear: now.getFullYear(), reason: '', remarks: '' });
                setModal('addArrear');
              }}
            >
              <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
              <Text style={styles.btnPrimaryText}>New Arrear</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Tabs */}
          <View style={styles.tabFilterRow}>
            {(['all', 'pending', 'rolled', 'settled'] as FilterTab[]).map(t => (
              <TouchableOpacity
                key={t}
                activeOpacity={0.8}
                style={styles.tabFilterBtn}
                onPress={() => setFilterTab(t)}
              >
                <Text style={[styles.tabFilterText, filterTab === t && styles.tabFilterTextActive]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)} ({counts[t]})
                </Text>
                {filterTab === t && <View style={styles.tabFilterLine} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Paginated Arrear Cards list */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.contentList}
          onScroll={handleArrearScroll}
          scrollEventThrottle={16}
        >
          {visibleArrears.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: spacing.xl * 2 }}>
              <MaterialCommunityIcons name="package-variant-closed" size={32} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { marginTop: spacing.tight }]}>No arrear records</Text>
              <Text style={styles.emptyText}>
                {filterTab !== 'all' ? `No ${filterTab} entries. Try selecting "All" tab.` : 'Create a new arrear entry for this employee.'}
              </Text>
            </View>
          ) : (
            visibleArrears.map(renderArrearCard)
          )}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      {/* Toast Notification Banner */}
      {toast && (
        <View style={[styles.toastBox, { borderLeftWidth: 3, borderLeftColor: toast.type === 'success' ? colors.emerald : toast.type === 'danger' ? colors.ruby : colors.amber }]}>
          <MaterialCommunityIcons
            name={toast.type === 'success' ? 'check-circle' : toast.type === 'danger' ? 'alert-circle' : 'alert-circle-outline'}
            size={18}
            color={toast.type === 'success' ? colors.emerald : toast.type === 'danger' ? colors.ruby : colors.amber}
          />
          <Text style={styles.toastText}>{toast.msg}</Text>
        </View>
      )}

      {/* Global Header */}
      <View style={styles.topbar}>
        <View style={styles.brand}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>ARREARS</Text>
          </View>
          <Text style={styles.title}>Arrear & Rollover Management</Text>
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.amber }]}>{globalStats.totalPending}</Text>
            <Text style={styles.statLbl}>Pending</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.violet }]}>{globalStats.totalRolled}</Text>
            <Text style={styles.statLbl}>Rolled</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.emerald }]}>{globalStats.totalSettled}</Text>
            <Text style={styles.statLbl}>Settled</Text>
          </View>
          <View style={styles.statLast}>
            <Text style={[styles.statNum, { color: colors.ruby }]}>
              {globalStats.totalAmount.toLocaleString('en-SG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </Text>
            <Text style={styles.statLbl}>SGD Outstanding</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        {isMobile ? (
          selectedEmpId ? renderArrearDetailPanel() : renderEmployeeList()
        ) : (
          <>
            {renderEmployeeList()}
            {renderArrearDetailPanel()}
          </>
        )}
      </View>

      {/* ── CUSTOM DROPDOWN OPTIONS SELECTOR MODAL ── */}
      {pickerModal && (
        <Modal transparent visible animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { maxWidth: 360 }]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{pickerModal.title}</Text>
                <TouchableOpacity activeOpacity={0.8} onPress={() => setPickerModal(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 300, padding: spacing.base }}>
                <View style={styles.pickerGrid}>
                  {pickerModal.options.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      activeOpacity={0.8}
                      style={styles.pickerOptionCard}
                      onPress={() => {
                        pickerModal.onSelect(opt.value);
                        setPickerModal(null);
                      }}
                    >
                      <Text style={styles.pickerOptionText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* ── ADD ARREAR MODAL ── */}
      {modal === 'addArrear' && selectedEmp && (
        <Modal transparent visible animationType="slide">
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>New Arrear Entry</Text>
                    <Text style={styles.modalSub}>{fullName(selectedEmp)} · {selectedEmp.id}</Text>
                  </View>
                  <TouchableOpacity activeOpacity={0.8} onPress={() => setModal(null)}>
                    <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>
                <ScrollView style={styles.modalBody}>
                  {/* Rules Engine Box */}
                  <View style={styles.rulesBox}>
                    <View style={styles.rulesTitle}>
                      <MaterialCommunityIcons name="alert-outline" size={12} color={colors.amber} />
                      <Text style={{ color: colors.amber, fontWeight: '800', fontSize: 10 }}>Arrear Rules (Singapore MOM)</Text>
                    </View>
                    {[
                      'Allowance arrears must be paid in the next payroll cycle to comply with MOM salary payment timelines.',
                      'Deduction arrears may be rolled forward but cannot exceed employee\'s net pay in a single month.',
                      'Loan / advance recovery: maximum 25% of gross salary per MOM guidelines.',
                      'All arrears must reference the original payroll month for audit traceability.'
                    ].map((text, i) => (
                      <View style={styles.ruleItem} key={i}>
                        <View style={styles.ruleDot} />
                        <Text style={styles.ruleText}>{text}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Form */}
                  <Text style={styles.sectionLabel}>Arrear Details</Text>
                  <View style={styles.row2}>
                    <View style={[styles.formGroup, styles.col]}>
                      <Text style={styles.formLabel}>Allowance / Deduction Head *</Text>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.pickerTrigger}
                        onPress={() => {
                          setPickerModal({
                            title: 'Select Arrear Head',
                            options: Object.entries(HEAD_META).map(([k, m]) => ({
                              label: `${m.icon} ${m.label}`,
                              value: k,
                            })),
                            onSelect: (val) => setAddForm(p => ({ ...p, head: val })),
                          });
                        }}
                      >
                        <Text style={[styles.pickerTriggerText, !addForm.head && styles.pickerTriggerTextPlaceholder]}>
                          {addForm.head ? HEAD_META[addForm.head].label : '— select —'}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={16} color={colors.textMuted} />
                      </TouchableOpacity>
                    </View>
                    <View style={[styles.formGroup, styles.col]}>
                      <Text style={styles.formLabel}>Amount (SGD) *</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="0.00"
                        placeholderTextColor={colors.textMuted}
                        value={addForm.amount ? String(addForm.amount) : ''}
                        onChangeText={text => setAddForm(p => ({ ...p, amount: Number(text) || 0 }))}
                      />
                    </View>
                  </View>

                  <View style={styles.row2}>
                    <View style={[styles.formGroup, styles.col]}>
                      <Text style={styles.formLabel}>Reference Month *</Text>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.pickerTrigger}
                        onPress={() => {
                          setPickerModal({
                            title: 'Select Reference Month',
                            options: MONTHS.map((m, i) => ({
                              label: m,
                              value: i,
                            })),
                            onSelect: (val) => setAddForm(p => ({ ...p, referenceMonth: val })),
                          });
                        }}
                      >
                        <Text style={styles.pickerTriggerText}>
                          {MONTHS[addForm.referenceMonth]}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={16} color={colors.textMuted} />
                      </TouchableOpacity>
                    </View>
                    <View style={[styles.formGroup, styles.col]}>
                      <Text style={styles.formLabel}>Reference Year *</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        value={String(addForm.referenceYear)}
                        onChangeText={text => setAddForm(p => ({ ...p, referenceYear: Number(text) || now.getFullYear() }))}
                      />
                    </View>
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Reason</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. Missed in payroll, disputed, advance"
                      placeholderTextColor={colors.textMuted}
                      value={addForm.reason}
                      onChangeText={text => setAddForm(p => ({ ...p, reason: text }))}
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Remarks</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Internal notes"
                      placeholderTextColor={colors.textMuted}
                      value={addForm.remarks}
                      onChangeText={text => setAddForm(p => ({ ...p, remarks: text }))}
                    />
                  </View>
                </ScrollView>
                <View style={styles.modalFooter}>
                  <TouchableOpacity activeOpacity={0.8} style={styles.btn} onPress={() => setModal(null)}>
                    <Text style={styles.btnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.btn, styles.btnPrimary, (!addForm.head || addForm.amount <= 0) && { opacity: 0.5 }]}
                    onPress={doCreateArrear}
                    disabled={!addForm.head || addForm.amount <= 0}
                  >
                    <Text style={styles.btnPrimaryText}>Create Arrear</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* ── ROLLOVER MODAL ── */}
      {modal === 'rollover' && selectedArrear && (
        <Modal transparent visible animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Roll Arrear to Next Month</Text>
                  <Text style={styles.modalSub}>{HEAD_META[selectedArrear.head].label} · {selectedArrear.id}</Text>
                </View>
                <TouchableOpacity activeOpacity={0.8} onPress={() => setModal(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalBody}>
                {/* Summary Box */}
                <View style={styles.rollDetail}>
                  <Text style={styles.rollDetailTitle}>Arrear Summary</Text>
                  <Text style={styles.rollDetailSub}>
                    Currently due: {monthLabel(selectedArrear.referenceMonth, selectedArrear.referenceYear)} · {selectedArrear.rolloverHistory.length} prior rolls
                  </Text>
                  <View style={styles.rollSummary}>
                    <View style={styles.rollKv}>
                      <Text style={styles.rollK}>Original Amount</Text>
                      <Text style={styles.rollV}>{SGD(selectedArrear.originalAmount)}</Text>
                    </View>
                    <View style={styles.rollKv}>
                      <Text style={styles.rollK}>Remaining</Text>
                      <Text style={[styles.rollV, { color: colors.amber }]}>{SGD(selectedArrear.remainingAmount)}</Text>
                    </View>
                    <View style={styles.rollKv}>
                      <Text style={styles.rollK}>Already Settled</Text>
                      <Text style={[styles.rollV, { color: colors.emerald }]}>{SGD(selectedArrear.settledAmount)}</Text>
                    </View>
                    <View style={styles.rollKv}>
                      <Text style={styles.rollK}>Head Type</Text>
                      <Text style={[styles.rollV, { color: selectedArrear.type === 'allowance' ? colors.emerald : colors.ruby }]}>{selectedArrear.type}</Text>
                    </View>
                  </View>
                </View>

                {/* Configuration */}
                <Text style={styles.sectionLabel}>Rollover Configuration</Text>
                <View style={styles.row2}>
                  <View style={[styles.formGroup, styles.col]}>
                    <Text style={styles.formLabel}>Roll to Month *</Text>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.pickerTrigger}
                      onPress={() => {
                        setPickerModal({
                          title: 'Select Roll Month',
                          options: MONTHS.map((m, i) => ({
                            label: m,
                            value: i,
                          })),
                          onSelect: (val) => setRollForm(p => ({ ...p, toMonth: val })),
                        });
                      }}
                    >
                      <Text style={styles.pickerTriggerText}>
                        {MONTHS[rollForm.toMonth]}
                      </Text>
                      <MaterialCommunityIcons name="chevron-down" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                  <View style={[styles.formGroup, styles.col]}>
                    <Text style={styles.formLabel}>Roll to Year *</Text>
                    <TextInput
                      style={styles.formInput}
                      keyboardType="numeric"
                      value={String(rollForm.toYear)}
                      onChangeText={text => setRollForm(p => ({ ...p, toYear: Number(text) || now.getFullYear() }))}
                    />
                  </View>
                </View>

                <View style={styles.row2}>
                  <View style={[styles.formGroup, styles.col]}>
                    <Text style={styles.formLabel}>Rollover Reason *</Text>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.pickerTrigger}
                      onPress={() => {
                        setPickerModal({
                          title: 'Select Rollover Reason',
                          options: ROLLOVER_REASONS.map(r => ({
                            label: r.label,
                            value: r.value,
                          })),
                          onSelect: (val) => setRollForm(p => ({ ...p, reason: val })),
                        });
                      }}
                    >
                      <Text style={styles.pickerTriggerText}>
                        {ROLLOVER_REASONS.find(r => r.value === rollForm.reason)?.label || rollForm.reason}
                      </Text>
                      <MaterialCommunityIcons name="chevron-down" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                  <View style={[styles.formGroup, styles.col]}>
                    <Text style={styles.formLabel}>Emp Net Pay (SGD)</Text>
                    <TextInput
                      style={styles.formInput}
                      keyboardType="numeric"
                      placeholder="0.00"
                      placeholderTextColor={colors.textMuted}
                      value={rollForm.netAtTime ? String(rollForm.netAtTime) : ''}
                      onChangeText={text => setRollForm(p => ({ ...p, netAtTime: Number(text) || 0 }))}
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Partial Settle Now (SGD) — 0 = none</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="0.00"
                    placeholderTextColor={colors.textMuted}
                    value={rollForm.settlePartial ? String(rollForm.settlePartial) : ''}
                    onChangeText={text => {
                      const num = Math.min(Number(text) || 0, selectedArrear.remainingAmount);
                      setRollForm(p => ({ ...p, settlePartial: num }));
                    }}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Processed By</Text>
                  <TextInput
                    style={styles.formInput}
                    value={rollForm.processedBy}
                    onChangeText={text => setRollForm(p => ({ ...p, processedBy: text }))}
                  />
                </View>

                {/* Rollover Preview */}
                <View style={[styles.settlePreview, { backgroundColor: isDark ? 'rgba(124,58,237,0.06)' : '#F5EFFF', borderColor: 'rgba(124,58,237,0.15)' }]}>
                  <Text style={[styles.settlePreviewTitle, { color: colors.violet }]}>Rollover Preview</Text>
                  <View style={styles.settleRow}>
                    <Text style={styles.settleRowText}>Current Remaining</Text>
                    <Text style={styles.settleRowVal}>{SGD(selectedArrear.remainingAmount)}</Text>
                  </View>
                  <View style={styles.settleRow}>
                    <Text style={styles.settleRowText}>Settling Now (partial)</Text>
                    <Text style={[styles.settleRowVal, { color: colors.emerald }]}>−{SGD(rollForm.settlePartial)}</Text>
                  </View>
                  <View style={[styles.settleRow, styles.settleRowLast]}>
                    <Text style={[styles.settleRowText, { fontWeight: '800' }]}>Rolled to {monthLabel(rollForm.toMonth, rollForm.toYear)}</Text>
                    <Text style={[styles.settleRowVal, { color: colors.violet, fontWeight: '800' }]}>
                      {SGD(selectedArrear.remainingAmount - rollForm.settlePartial)}
                    </Text>
                  </View>
                </View>
              </ScrollView>
              <View style={styles.modalFooter}>
                <TouchableOpacity activeOpacity={0.8} style={styles.btn} onPress={() => setModal(null)}>
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.8} style={[styles.btn, styles.btnViolet]} onPress={doRollover}>
                  <Text style={styles.btnVioletText}>Confirm Rollover</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ── SETTLE MODAL ── */}
      {modal === 'settle' && selectedArrear && (
        <Modal transparent visible animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { maxWidth: 400 }]}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Settle Arrear</Text>
                  <Text style={styles.modalSub}>{HEAD_META[selectedArrear.head].label} · {SGD(selectedArrear.remainingAmount)} remaining</Text>
                </View>
                <TouchableOpacity activeOpacity={0.8} onPress={() => setModal(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalBody}>
                <View style={styles.rulesBox}>
                  <View style={styles.rulesTitle}>
                    <MaterialCommunityIcons name="alert-outline" size={12} color={colors.amber} />
                    <Text style={{ color: colors.amber, fontWeight: '800', fontSize: 10 }}>Settlement Rules</Text>
                  </View>
                  {[
                    'Full settlement marks the arrear as settled permanently.',
                    'Partial settlement keeps status as rolled with reduced remaining.',
                    'Settlement amount cannot exceed remaining balance.'
                  ].map((text, i) => (
                    <View style={styles.ruleItem} key={i}>
                      <View style={styles.ruleDot} />
                      <Text style={styles.ruleText}>{text}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Amount to Settle (SGD) *</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="0.00"
                    placeholderTextColor={colors.textMuted}
                    value={settleForm.amount ? String(settleForm.amount) : ''}
                    onChangeText={text => {
                      const num = Math.min(Number(text) || 0, selectedArrear.remainingAmount);
                      setSettleForm(p => ({ ...p, amount: num }));
                    }}
                  />
                </View>
                <View style={[styles.row2, { marginBottom: spacing.tight }]}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.btn, styles.btnSm, styles.col]}
                    onPress={() => setSettleForm(p => ({ ...p, amount: selectedArrear.remainingAmount }))}
                  >
                    <Text style={styles.btnText}>Set Full ({SGD(selectedArrear.remainingAmount)})</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.btn, styles.btnSm, styles.col]}
                    onPress={() => setSettleForm(p => ({ ...p, amount: +(selectedArrear.remainingAmount / 2).toFixed(2) }))}
                  >
                    <Text style={styles.btnText}>Set Half</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Remarks</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Paid in cash, bank transfer, etc."
                    placeholderTextColor={colors.textMuted}
                    value={settleForm.remarks}
                    onChangeText={text => setSettleForm(p => ({ ...p, remarks: text }))}
                  />
                </View>

                {/* Settle Preview */}
                <View style={styles.settlePreview}>
                  <Text style={styles.settlePreviewTitle}>Settlement Preview</Text>
                  <View style={styles.settleRow}>
                    <Text style={styles.settleRowText}>Remaining before</Text>
                    <Text style={styles.settleRowVal}>{SGD(selectedArrear.remainingAmount)}</Text>
                  </View>
                  <View style={styles.settleRow}>
                    <Text style={styles.settleRowText}>Settling now</Text>
                    <Text style={[styles.settleRowVal, { color: colors.emerald }]}>{SGD(settleForm.amount)}</Text>
                  </View>
                  <View style={[styles.settleRow, styles.settleRowLast]}>
                    <Text style={[styles.settleRowText, { fontWeight: '800' }]}>Remaining after</Text>
                    <Text style={[styles.settleRowVal, { color: +(selectedArrear.remainingAmount - settleForm.amount).toFixed(2) <= 0 ? colors.emerald : colors.amber, fontWeight: '800' }]}>
                      {SGD(Math.max(0, +(selectedArrear.remainingAmount - settleForm.amount).toFixed(2)))}
                      {+(selectedArrear.remainingAmount - settleForm.amount).toFixed(2) <= 0 && ' ✓ Full'}
                    </Text>
                  </View>
                </View>
              </ScrollView>
              <View style={styles.modalFooter}>
                <TouchableOpacity activeOpacity={0.8} style={styles.btn} onPress={() => setModal(null)}>
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.btn, styles.btnEmerald, settleForm.amount <= 0 && { opacity: 0.5 }]}
                  onPress={doSettle}
                  disabled={settleForm.amount <= 0}
                >
                  <Text style={styles.btnEmeraldText}>Confirm Settlement</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ── HISTORY MODAL ── */}
      {modal === 'history' && selectedArrear && (
        <Modal transparent visible animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Rollover History</Text>
                  <Text style={styles.modalSub}>{HEAD_META[selectedArrear.head].label} · {selectedArrear.id}</Text>
                </View>
                <TouchableOpacity activeOpacity={0.8} onPress={() => setModal(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalBody}>
                {/* Arrear summary strip */}
                <View style={{ flexDirection: 'row', gap: spacing.tight, marginBottom: spacing.base, flexWrap: 'wrap' }}>
                  {[
                    ['Original', SGD(selectedArrear.originalAmount), colors.textPrimary],
                    ['Settled', SGD(selectedArrear.settledAmount), colors.emerald],
                    ['Remaining', SGD(selectedArrear.remainingAmount), colors.amber],
                    ['Status', selectedArrear.status, selectedArrear.status === 'settled' ? colors.emerald : colors.violet],
                  ].map(([k, v, c]) => (
                    <View key={k} style={{ backgroundColor: colors.bg2, borderRadius: radiusSm, padding: spacing.tight, borderWidth: 1, borderColor: colors.border, flex: 1, minWidth: 90 }}>
                      <Text style={{ fontSize: 8, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>{k}</Text>
                      <Text style={{ fontFamily: typography.fontMono, fontWeight: '800', fontSize: 12, color: c }}>{v}</Text>
                    </View>
                  ))}
                </View>

                {selectedArrear.rolloverHistory.length === 0 ? (
                  <View style={{ alignItems: 'center', padding: spacing.xl, gap: spacing.tight }}>
                    <MaterialCommunityIcons name="history" size={28} color={colors.textMuted} />
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>No rollover history — arrear is still in original period.</Text>
                  </View>
                ) : (
                  <View style={styles.timeline}>
                    {/* Creation event */}
                    <View style={styles.tlItem}>
                      <View style={styles.tlDotCol}>
                        <View style={[styles.tlDot, { backgroundColor: colors.goldUltra, borderColor: colors.gold }]}>
                          <Text style={[styles.tlDotText, { color: colors.gold }]}>✦</Text>
                        </View>
                        <View style={styles.tlLine} />
                      </View>
                      <View style={styles.tlBody}>
                        <Text style={styles.tlTitle}>Arrear Created — {monthLabel(selectedArrear.createdMonth, selectedArrear.createdYear)}</Text>
                        <Text style={styles.tlSub}>{selectedArrear.reason || 'No reason provided'}</Text>
                        <View style={styles.tlDetail}>
                          <View style={styles.tlRow}>
                            <Text style={styles.tlRowK}>Original Amount</Text>
                            <Text style={styles.tlRowV}>{SGD(selectedArrear.originalAmount)}</Text>
                          </View>
                          <View style={styles.tlRow}>
                            <Text style={styles.tlRowK}>Reference Month</Text>
                            <Text style={styles.tlRowV}>{monthLabel(selectedArrear.referenceMonth, selectedArrear.referenceYear)}</Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    {/* Rollover events */}
                    {selectedArrear.rolloverHistory.map((r, i) => {
                      const isLast = i === selectedArrear.rolloverHistory.length - 1;
                      const isFullyS = r.amountRolled <= 0;
                      return (
                        <View style={styles.tlItem} key={r.id}>
                          <View style={styles.tlDotCol}>
                            <View style={[styles.tlDot, {
                              backgroundColor: isFullyS ? 'rgba(5,150,105,0.06)' : 'rgba(124,58,237,0.06)',
                              borderColor: isFullyS ? colors.emerald : colors.violet,
                            }]}>
                              <Text style={[styles.tlDotText, { color: isFullyS ? colors.emerald : colors.violet }]}>
                                {isFullyS ? '✓' : String(i + 1)}
                              </Text>
                            </View>
                            {!isLast && <View style={styles.tlLine} />}
                          </View>
                          <View style={styles.tlBody}>
                            <Text style={styles.tlTitle}>
                              Rolled: {monthLabel(r.fromMonth, r.fromYear)} → {monthLabel(r.toMonth, r.toYear)}
                            </Text>
                            <Text style={styles.tlSub}>{r.timestamp} · by {r.processedBy}</Text>
                            <View style={styles.tlDetail}>
                              <View style={styles.tlRow}>
                                <Text style={styles.tlRowK}>Reason</Text>
                                <Text style={styles.tlRowV}>{ROLLOVER_REASONS.find(x => x.value === r.reason)?.label || r.reason}</Text>
                              </View>
                              <View style={styles.tlRow}>
                                <Text style={styles.tlRowK}>Amount Rolled</Text>
                                <Text style={[styles.tlRowV, { color: colors.violet }]}>{SGD(r.amountRolled)}</Text>
                              </View>
                              {r.amountSettled > 0 && (
                                <View style={styles.tlRow}>
                                  <Text style={styles.tlRowK}>Partial Settled</Text>
                                  <Text style={[styles.tlRowV, { color: colors.emerald }]}>+{SGD(r.amountSettled)}</Text>
                                </View>
                              )}
                              {r.netAtTime > 0 && (
                                <View style={styles.tlRow}>
                                  <Text style={styles.tlRowK}>Net at Time</Text>
                                  <Text style={styles.tlRowV}>{SGD(r.netAtTime)}</Text>
                                </View>
                              )}
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}
              </ScrollView>
              <View style={styles.modalFooter}>
                <TouchableOpacity activeOpacity={0.8} style={styles.btn} onPress={() => setModal(null)}>
                  <Text style={styles.btnText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

