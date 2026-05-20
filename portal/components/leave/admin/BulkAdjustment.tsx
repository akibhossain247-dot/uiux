import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

export default function BulkAdjustment() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Bulk Adjustment</Text>
      <Text style={[styles.text, { color: colors.textMuted }]}>Mass balance correction runs with audit reason, role stamp, and preview before posting.</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.button, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive, borderRadius: radiusSm }]}>
          <Text style={[styles.buttonText, { color: colors.gold }]}>Preview Import</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: `${colors.emerald}14`, borderColor: `${colors.emerald}35`, borderRadius: radiusSm }]}>
          <Text style={[styles.buttonText, { color: colors.emerald }]}>Post Approved</Text>
        </TouchableOpacity>
      </View>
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
  text: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '900',
  },
});
