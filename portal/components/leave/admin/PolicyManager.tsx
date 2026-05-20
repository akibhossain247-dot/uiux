import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import CountrySelector from '../shared/CountrySelector';
import { useCountryPolicy } from '../hooks/useCountryPolicy';
import { usePortalTheme } from '@portal/context/theme';

export default function PolicyManager() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [countryCode, setCountryCode] = useState('SG');
  const policy = useCountryPolicy(countryCode);
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Policy Manager</Text>
      <CountrySelector value={countryCode} onChange={setCountryCode} compact />
      <View style={styles.grid}>
        <Field label="Annual" value={String(policy.annual)} />
        <Field label="Medical" value={String(policy.medical)} />
        <Field label="Advance Cap" value={String(policy.advCap)} />
        <Field label="Deduction %" value={String(policy.maxDedPct)} />
      </View>
    </View>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput value={value} editable={false} style={[styles.input, { backgroundColor: colors.bgHover, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  field: {
    flexGrow: 1,
    minWidth: 120,
    gap: 5,
  },
  label: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1,
    minHeight: 36,
    paddingHorizontal: 10,
    fontSize: 12,
    fontWeight: '800',
  },
});
