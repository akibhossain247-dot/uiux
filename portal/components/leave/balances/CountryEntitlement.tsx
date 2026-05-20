import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CountrySelector from '../shared/CountrySelector';
import { useCountryPolicy } from '../hooks/useCountryPolicy';
import { usePortalTheme } from '@portal/context/theme';

export default function CountryEntitlement() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [countryCode, setCountryCode] = useState('SG');
  const policy = useCountryPolicy(countryCode);
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Country Entitlement</Text>
      <CountrySelector value={countryCode} onChange={setCountryCode} compact />
      <View style={styles.grid}>
        <Ent label="Annual" value={`${policy.annual}d`} tone={colors.gold} />
        <Ent label="Medical" value={`${policy.medical}d`} tone={colors.emerald} />
        <Ent label="Unpaid" value={`${policy.unpaid}d`} tone={colors.sapphire} />
        <Ent label="Deduction" value={`${policy.maxDedPct}%`} tone={colors.ruby} />
      </View>
      <Text style={[styles.ref, { color: colors.textMuted }]}>{policy.legalRef}</Text>
    </View>
  );
}

function Ent({ label, value, tone }: { label: string; value: string; tone: string }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.ent, { backgroundColor: `${tone}12`, borderColor: `${tone}30` }]}>
      <Text style={[styles.entLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.entValue, { color: tone }]}>{value}</Text>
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
    gap: 6,
  },
  ent: {
    flexGrow: 1,
    flexBasis: 88,
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
  },
  entLabel: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  entValue: {
    marginTop: 3,
    fontSize: 14,
    fontWeight: '900',
  },
  ref: {
    fontSize: 10,
    fontWeight: '800',
  },
});
