import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { CountryPolicy } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function LeaveCountryRules({ policy }: { policy: CountryPolicy }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{policy.name} Policy</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>Leave rules summary: {policy.leaveTypeNames.annual}, {policy.leaveTypeNames.medical}, {policy.leaveTypeNames.unpaid}.</Text>
      <Text style={[styles.text, { color: colors.textSecondary }]}>{policy.policyText}</Text>

      <View style={styles.metaGrid}>
        {(
          ['annual', 'medical', 'unpaid'] as const
        ).map(type => {
          const label = policy.leaveTypeNames[type];
          const value = type === 'annual' ? `${policy.annual}d` : type === 'medical' ? `${policy.medical}d` : `${policy.unpaid}d`;
          const tone = type === 'annual' ? colors.gold : type === 'medical' ? colors.emerald : colors.sapphire;
          return <Meta key={type} label={label} value={value} tone={tone} />;
        })}
      </View>

      <View style={styles.tipBox}>
        <Text style={[styles.tipLabel, { color: colors.textMuted }]}>Country leave coverage</Text>
        <Text style={[styles.tipText, { color: colors.textPrimary }]}>This country supports the following leave rules: {policy.leaveTypeNames.annual}, {policy.leaveTypeNames.medical} and {policy.leaveTypeNames.unpaid}. Advance requests are capped at {policy.advCap} days and deductions are limited to {policy.maxDedPct}%.</Text>
      </View>

      <View style={styles.tags}>
        {policy.tags.map(tag => (
          <View key={tag} style={[styles.tag, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}> 
            <Text style={[styles.tagText, { color: colors.gold }]}>{tag}</Text>
          </View>
        ))}
      </View>
      <View style={styles.examples}> 
        {policy.specialLeaveExamples.map(example => (
          <View key={example} style={[styles.exampleTag, { backgroundColor: colors.bgHover, borderColor: colors.border }]}> 
            <Text style={[styles.exampleText, { color: colors.textSecondary }]}>{example}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.ref, { color: colors.textMuted }]}>{policy.legalRef}</Text>
    </View>
  );
}

function Meta({ label, value, tone }: { label: string; value: string; tone: string }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.meta, { backgroundColor: `${tone}12`, borderColor: `${tone}30` }]}> 
      <Text style={[styles.metaLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.metaValue, { color: tone }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  text: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  meta: {
    flexGrow: 1,
    minWidth: 98,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  metaLabel: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  metaValue: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '900',
  },
  tipBox: {
    borderWidth: 1,
    borderRadius: 12,
    borderColor: '#CCCCCC22',
    backgroundColor: '#F9F7F0',
    padding: 12,
  },
  tipLabel: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  tipText: {
    marginTop: 5,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '900',
  },
  examples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  exampleTag: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  exampleText: {
    fontSize: 10,
    fontWeight: '600',
  },
  ref: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 10,
  },
});
