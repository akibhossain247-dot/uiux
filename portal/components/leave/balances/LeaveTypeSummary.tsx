import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LeaveBalance } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function LeaveTypeSummary({ balances }: { balances: LeaveBalance[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const cards = [
    { label: 'Annual Used', value: balances.reduce((sum, item) => sum + item.annualUsed, 0), tone: colors.gold },
    { label: 'Medical Used', value: balances.reduce((sum, item) => sum + item.medicalUsed, 0), tone: colors.emerald },
    { label: 'Unpaid Used', value: balances.reduce((sum, item) => sum + item.unpaidUsed, 0), tone: colors.sapphire },
  ];
  return (
    <View style={styles.grid}>
      {cards.map(card => (
        <View key={card.label} style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <Text style={[styles.label, { color: colors.textMuted }]}>{card.label}</Text>
          <Text style={[styles.value, { color: card.tone }]}>{card.value}d</Text>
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
    borderWidth: 1,
    padding: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  value: {
    marginTop: 6,
    fontSize: 22,
    fontWeight: '900',
  },
});
