import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Employee, LeaveRequest } from '../types';
import AvatarRow from '../shared/AvatarRow';
import StatusBadge from '../shared/StatusBadge';
import ApprovalStageTracker from './ApprovalStageTracker';
import { leaveTypeLabel } from '../utils/leaveLogic';
import { usePortalTheme } from '@portal/context/theme';

export default function ApprovalDetailDrawer({
  request,
  employee,
  onApprove,
  onReject,
}: {
  request?: LeaveRequest;
  employee?: Employee;
  onApprove: () => void;
  onReject: () => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  if (!request || !employee) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm }]}>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>Select a request to review employee context.</Text>
      </View>
    );
  }
  const canAction = request.status.startsWith('pending');
  return (
    <View style={[styles.drawer, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={styles.top}>
        <AvatarRow employee={employee} />
        <StatusBadge status={request.status} />
      </View>
      <ApprovalStageTracker request={request} />
      <View style={styles.facts}>
        <Fact label="Request" value={request.id} />
        <Fact label="Type" value={leaveTypeLabel(request.leaveType)} />
        <Fact label="Duration" value={`${request.requestedDays} day(s)`} />
        <Fact label="Dates" value={`${request.from} to ${request.to}`} />
        <Fact label="Country" value={request.countryCode} />
        <Fact label="Reason" value={request.reason} />
      </View>
      <View style={styles.actions}>
        <TouchableOpacity disabled={!canAction} onPress={onReject} style={[styles.button, { backgroundColor: canAction ? `${colors.ruby}16` : colors.bgHover, borderColor: canAction ? `${colors.ruby}35` : colors.border, borderRadius: radiusSm }]}>
          <Text style={[styles.buttonText, { color: canAction ? colors.ruby : colors.textMuted }]}>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity disabled={!canAction} onPress={onApprove} style={[styles.button, { backgroundColor: canAction ? colors.gold : colors.bgHover, borderColor: canAction ? colors.gold : colors.border, borderRadius: radiusSm }]}>
          <Text style={[styles.buttonText, { color: canAction ? '#07101F' : colors.textMuted }]}>Approve Stage</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.fact, { borderBottomColor: colors.border }]}>
      <Text style={[styles.factLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.factValue, { color: colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  drawer: {
    borderWidth: 1,
    padding: 12,
    gap: 14,
  },
  empty: {
    borderWidth: 1,
    padding: 18,
  },
  emptyText: {
    fontSize: 12,
    fontWeight: '700',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  facts: {
    gap: 0,
  },
  fact: {
    borderBottomWidth: 1,
    paddingVertical: 9,
  },
  factLabel: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  factValue: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '900',
  },
});
