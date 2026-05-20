import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Employee, LeaveBalance, LeaveRequest, LeaveType } from '../types';
import CountrySelector from '../shared/CountrySelector';
import LeaveTypeSelector from './LeaveTypeSelector';
import { buildApprovalChain, calculateEntitlement, getRemainingDays, leaveTypeLabelByCountry, validateLeaveRequest } from '../utils/leaveLogic';
import { useCountryPolicy } from '../hooks/useCountryPolicy';
import { usePortalTheme } from '@portal/context/theme';

function parseDate(value: string) {
  const parts = value.split('-').map(Number);
  if (parts.length !== 3) return null;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return null;
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, amount: number) {
  const next = new Date(date.valueOf());
  next.setDate(next.getDate() + amount);
  return next;
}

function daysBetween(start: Date, end: Date) {
  return Math.round((end.valueOf() - start.valueOf()) / 86400000);
}

export default function LeaveApplicationForm({
  employee,
  balance,
  onSubmit,
}: {
  employee: Employee;
  balance: LeaveBalance;
  onSubmit: (request: LeaveRequest) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [countryCode, setCountryCode] = useState(employee.countryCode || 'SG');
  const [leaveType, setLeaveType] = useState<LeaveType>('annual');
  const [days, setDays] = useState('1');
  const [from, setFrom] = useState('2026-05-20');
  const [to, setTo] = useState('2026-05-20');
  const [reason, setReason] = useState('');

  const policy = useCountryPolicy(countryCode);
  const requested = Number(days) || 0;
  const entitlement = useMemo(() => calculateEntitlement(countryCode, employee.tenure, leaveType), [countryCode, employee.tenure, leaveType]);
  const remaining = useMemo(() => getRemainingDays({ ...employee, countryCode }, balance, leaveType), [employee, balance, countryCode, leaveType]);
  const parsedFrom = useMemo(() => parseDate(from), [from]);
  const parsedTo = useMemo(() => parseDate(to), [to]);
  const validation = useMemo(() => validateLeaveRequest(requested, remaining, parsedFrom, parsedTo), [requested, remaining, parsedFrom, parsedTo]);
  const tenureBonus = employee.tenure >= 5 ? 4 : employee.tenure >= 3 ? 2 : 0;
  const selectedLabel = leaveTypeLabelByCountry(leaveType, policy);

  const REASON_TEMPLATES = [
    'Medical certificate attached',
    'Family emergency',
    'Childcare support',
    'Compassionate leave request',
    'Personal appointment',
  ];

  const leaveTypeDetails = useMemo(
    () => [
      { label: policy.leaveTypeNames.annual, value: `${policy.annual}d`, tone: colors.gold },
      { label: policy.leaveTypeNames.medical, value: `${policy.medical}d`, tone: colors.emerald },
      { label: policy.leaveTypeNames.unpaid, value: `${policy.unpaid}d`, tone: colors.sapphire },
    ],
    [policy.leaveTypeNames, policy.annual, policy.medical, policy.unpaid, colors.emerald, colors.gold, colors.sapphire],
  );

  const updateFrom = (value: string, currentTo: Date | null) => {
    setFrom(value);
    const nextDate = parseDate(value);
    if (nextDate && currentTo && nextDate <= currentTo) {
      setDays(String(daysBetween(nextDate, currentTo) + 1));
    }
  };

  const updateTo = (value: string, currentFrom: Date | null) => {
    setTo(value);
    const nextDate = parseDate(value);
    if (nextDate && currentFrom && currentFrom <= nextDate) {
      setDays(String(daysBetween(currentFrom, nextDate) + 1));
    }
  };

  const submit = () => {
    if (!validation.ok) return;
    onSubmit({
      id: `LV-${Date.now().toString().slice(-5)}`,
      employeeId: employee.id,
      leaveType,
      requestedDays: requested,
      from,
      to,
      countryCode,
      status: 'pending_supervisor',
      stage: 1,
      reason: reason || 'Employee submitted leave request',
      submittedAt: 'Now',
      updatedAt: 'Now',
      approvalChain: buildApprovalChain([], employee.id),
    });
    setReason('');
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}> 
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Apply For Leave</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>Quickly request leave with country-specific entitlements, local terminology, and fast date controls.</Text>
        </View>
        <View style={[styles.validation, { backgroundColor: validation.ok ? `${colors.emerald}12` : `${colors.ruby}12`, borderColor: validation.ok ? `${colors.emerald}35` : `${colors.ruby}35` }]}> 
          <Text style={[styles.validationText, { color: validation.ok ? colors.emerald : colors.ruby }]}>{validation.reason}</Text>
        </View>
      </View>

      <CountrySelector value={countryCode} onChange={setCountryCode} compact />
      <LeaveTypeSelector value={leaveType} onChange={setLeaveType} labels={policy.leaveTypeNames} />

      <View style={styles.summaryRow}>
        <SummaryChip label="Selected" value={selectedLabel} tone={colors.sapphire} />
        <SummaryChip label="Remaining" value={`${remaining}d`} tone={remaining <= 2 ? colors.ruby : remaining <= 7 ? colors.gold : colors.emerald} />
        <SummaryChip label="Entitlement" value={`${entitlement}d`} tone={colors.gold} />
      </View>

      <View style={styles.formGrid}>
        <Field label="Days" value={days} onChange={setDays} />
        <DateField label="From" value={from} onChange={value => updateFrom(value, parsedTo)} />
        <DateField label="To" value={to} onChange={value => updateTo(value, parsedFrom)} />
      </View>

      <View style={styles.rulesSection}> 
        <Text style={[styles.rulesTitle, { color: colors.textPrimary }]}>Leave rules</Text>
        <Text style={[styles.rulesSubtitle, { color: colors.textMuted }]}>All available leave type entitlements for the selected country.</Text>
        <View style={[styles.typeGrid, { backgroundColor: colors.bgHover, borderColor: colors.border, borderRadius: radiusSm }]}> 
          {leaveTypeDetails.map(item => (
            <View key={item.label} style={[styles.typeInfo, { borderColor: colors.border }]}> 
              <Text style={[styles.typeLabel, { color: colors.textSecondary }]}>{item.label}</Text>
              <Text style={[styles.typeValue, { color: item.tone }]}>{item.value}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.templateSection}>
        <Text style={[styles.templateLabel, { color: colors.textMuted }]}>Leave reason templates</Text>
        <View style={styles.templateRow}>
          {REASON_TEMPLATES.map(template => (
            <TouchableOpacity
              key={template}
              activeOpacity={0.86}
              onPress={() => setReason(template)}
              style={[styles.templateChip, { backgroundColor: colors.bgHover, borderColor: colors.border }]}
            >
              <Text style={[styles.templateText, { color: colors.textSecondary }]} numberOfLines={1}>{template}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => setReason('')}
            style={[styles.templateChip, { backgroundColor: colors.goldUltra, borderColor: colors.gold }]}>
            <Text style={[styles.templateText, { color: colors.gold }]}>Custom reason</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        value={reason}
        onChangeText={setReason}
        placeholder="Reason or notes"
        placeholderTextColor={colors.textMuted}
        multiline
        style={[styles.reason, { backgroundColor: colors.bgHover, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]}
      />

      <View style={styles.footer}>
        <Text style={[styles.policy, { color: colors.textMuted }]}> 
          {policy.name}: advance cap {policy.advCap}d, max deduction {policy.maxDedPct}%, tenure bonus {tenureBonus}d.
        </Text>
        <TouchableOpacity activeOpacity={0.86} onPress={submit} style={[styles.submit, { backgroundColor: validation.ok ? colors.gold : colors.bgHover, borderRadius: radiusSm }]}> 
          <Text style={[styles.submitText, { color: validation.ok ? '#07101F' : colors.textMuted }]}>Submit Request</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const { colors, radiusSm } = usePortalTheme();
  const parsed = parseDate(value);
  const current = parsed || new Date();

  return (
    <View style={styles.dateField}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <View style={[styles.dateInputRow, { borderColor: colors.border, backgroundColor: colors.bgCard, borderRadius: radiusSm }]}> 
        <TouchableOpacity
          activeOpacity={0.86}
          onPress={() => onChange(formatDate(addDays(current, -1)))}
          style={[styles.dateButton, { borderRightColor: colors.border, borderRightWidth: 1 }]}
        >
          <MaterialCommunityIcons name="minus" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textMuted}
          style={[styles.dateInput, { color: colors.textPrimary }]}
        />
        <TouchableOpacity
          activeOpacity={0.86}
          onPress={() => onChange(formatDate(addDays(current, 1)))}
          style={[styles.dateButton, { borderLeftColor: colors.border, borderLeftWidth: 1 }]}
        >
          <MaterialCommunityIcons name="plus" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput value={value} onChangeText={onChange} style={[styles.input, { backgroundColor: colors.bgCard, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]} />
    </View>
  );
}

function SummaryChip({ label, value, tone }: { label: string; value: string; tone: string }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.chip, { backgroundColor: `${tone}12`, borderColor: `${tone}25` }]}> 
      <Text style={[styles.chipLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.chipValue, { color: tone }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 15,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  sub: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
  },
  validation: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 140,
  },
  validationText: {
    fontSize: 10,
    fontWeight: '900',
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 110,
  },
  chipLabel: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  chipValue: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '900',
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  field: {
    flexGrow: 1,
    minWidth: 120,
    gap: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  input: {
    minHeight: 42,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  dateField: {
    flexGrow: 1,
    minWidth: 140,
    gap: 6,
  },
  dateInputRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  dateButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateInput: {
    flex: 1,
    minHeight: 36,
    paddingHorizontal: 10,
    fontSize: 13,
  },
  rulesSection: {
    gap: 8,
  },
  rulesTitle: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  rulesSubtitle: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
  templateSection: {
    gap: 8,
  },
  templateLabel: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  templateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  templateChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 110,
  },
  templateText: {
    fontSize: 11,
    fontWeight: '700',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 12,
    borderWidth: 1,
  },
  typeInfo: {
    flex: 1,
    minWidth: 96,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
  },
  typeLabel: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  typeValue: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '900',
  },
  dateHint: {
    gap: 4,
  },
  hintLabel: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  hintText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
  reason: {
    minHeight: 86,
    borderWidth: 1,
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  policy: {
    flex: 1,
    minWidth: 220,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 16,
  },
  submit: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  submitText: {
    fontSize: 12,
    fontWeight: '900',
  },
});
