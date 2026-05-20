import React, { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { Employee, LeaveRequest, LeaveRole } from '../types';
import ApprovalDetailDrawer from './ApprovalDetailDrawer';
import ApprovalQueue from './ApprovalQueue';
import RejectWithReason from './RejectWithReason';

export default function Approvals({
  role,
  requests,
  employees,
  onApprove,
  onReject,
}: {
  role: LeaveRole;
  requests: LeaveRequest[];
  employees: Employee[];
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, reason: string) => void;
}) {
  const { width } = useWindowDimensions();
  const stacked = width < 1080;
  const [selectedId, setSelectedId] = useState(requests.find(item => item.status.startsWith('pending'))?.id || requests[0]?.id);
  const [rejectOpen, setRejectOpen] = useState(false);
  const selected = useMemo(() => requests.find(item => item.id === selectedId), [requests, selectedId]);
  const employee = selected ? employees.find(item => item.id === selected.employeeId) : undefined;
  return (
    <View style={[styles.grid, { flexDirection: stacked ? 'column' : 'row' }]}>
      <ApprovalQueue role={role} requests={requests} employees={employees} selectedId={selectedId} onSelect={request => setSelectedId(request.id)} />
      <View style={styles.drawer}>
        <ApprovalDetailDrawer
          request={selected}
          employee={employee}
          onApprove={() => selected && onApprove(selected.id)}
          onReject={() => setRejectOpen(true)}
        />
      </View>
      <RejectWithReason
        visible={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={reason => {
          if (selected) onReject(selected.id, reason);
          setRejectOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 10,
    alignItems: 'stretch',
  },
  drawer: {
    flex: 0.9,
    minWidth: 300,
  },
});
