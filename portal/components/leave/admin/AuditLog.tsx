import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { AuditEvent } from '../types';
import { usePortalTheme } from '@portal/context/theme';

export default function AuditLog({ events }: { events: AuditEvent[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Immutable Audit Log</Text>
      <ScrollView style={styles.list}>
        {events.map(event => (
          <View key={event.id} style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[styles.id, { color: colors.gold }]}>{event.id}</Text>
            <View style={styles.copy}>
              <Text style={[styles.action, { color: colors.textPrimary }]}>{event.action}</Text>
              <Text style={[styles.reason, { color: colors.textMuted }]}>{event.actorRole} / {event.actorName} / {event.reason}</Text>
            </View>
            <Text style={[styles.time, { color: colors.textMuted }]}>{event.timestamp}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    minHeight: 260,
    borderWidth: 1,
    overflow: 'hidden',
  },
  title: {
    padding: 12,
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  list: {
    flex: 1,
  },
  row: {
    minHeight: 56,
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  id: {
    width: 76,
    fontSize: 11,
    fontWeight: '900',
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  action: {
    fontSize: 12,
    fontWeight: '900',
  },
  reason: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '700',
  },
  time: {
    width: 116,
    textAlign: 'right',
    fontSize: 10,
    fontWeight: '700',
  },
});
