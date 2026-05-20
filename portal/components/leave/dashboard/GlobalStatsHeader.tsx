import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { LeaveRequest } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function GlobalStatsHeader({ requests }: { requests: LeaveRequest[] }) {
  const { colors, radiusSm, typography, shadows } = usePortalTheme();
  const stats = [
    { label: 'Pending', value: requests.filter(item => item.status.startsWith('pending')).length, tone: colors.gold, icon: 'timer-sand' },
    { label: 'Approved', value: requests.filter(item => item.status === 'approved').length, tone: colors.emerald, icon: 'check-decagram-outline' },
    { label: 'Rejected', value: requests.filter(item => item.status === 'rejected').length, tone: colors.ruby, icon: 'close-octagon-outline' },
  ];

  return (
    <View style={styles.grid}>
      {stats.map(stat => (
        <View key={stat.label} style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <View style={[styles.icon, { backgroundColor: `${stat.tone}14`, borderColor: `${stat.tone}35` }]}>
            <MaterialCommunityIcons name={stat.icon as any} size={18} color={stat.tone} />
          </View>
          <View style={styles.copy}>
            <Text style={[styles.label, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{stat.label}</Text>
            <Text style={[styles.value, { color: stat.tone, fontFamily: typography.fontMono }]}>{stat.value}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    flexGrow: 1,
    flexBasis: 150,
    minHeight: 72,
    borderWidth: 1,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  label: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  value: {
    marginTop: 2,
    fontSize: 22,
    fontWeight: '900',
  },
});
