import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LeaveRequest } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function ApprovalStageTracker({ request }: { request: LeaveRequest }) {
  const { colors } = usePortalTheme();
  const stages = ['Supervisor', 'HR Manager', 'Admin'];
  const completed = request.status === 'approved' ? 3 : request.status === 'rejected' ? request.stage - 1 : request.stage - 1;
  return (
    <View style={styles.wrap}>
      {stages.map((stage, index) => {
        const active = index + 1 === request.stage && request.status !== 'approved' && request.status !== 'rejected';
        const done = index < completed || request.status === 'approved';
        const tone = done ? colors.emerald : active ? colors.gold : colors.borderBright;
        return (
          <View key={stage} style={styles.stage}>
            <View style={[styles.dot, { backgroundColor: tone }]} />
            <Text style={[styles.label, { color: done || active ? tone : colors.textMuted }]}>{stage}</Text>
            {index < stages.length - 1 && <View style={[styles.line, { backgroundColor: done ? colors.emerald : colors.border }]} />}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stage: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    fontSize: 10,
    fontWeight: '900',
  },
  line: {
    flex: 1,
    height: 2,
    marginHorizontal: 4,
  },
});
