import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { LeaveType } from '../types';
import { LeaveTypePill } from '../shared/LeaveShared';

export default function LeaveTypeSelector({
  value,
  onChange,
  labels,
}: {
  value: LeaveType;
  onChange: (type: LeaveType) => void;
  labels?: Partial<Record<LeaveType, string>>;
}) {
  return (
    <View style={styles.row}>
      {(['annual', 'medical', 'unpaid'] as LeaveType[]).map(type => (
        <LeaveTypePill
          key={type}
          type={type}
          active={value === type}
          onPress={() => onChange(type)}
          label={labels?.[type]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
});
