/**
 * ═══════════════════════════════════════════════════════
 * INTELLIGENCE NOTIFICATION PANEL - v9.5
 * ═══════════════════════════════════════════════════════
 * Professional-grade notification and alert system.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

const MOCK_NOTIFS = [
  { id: '1', type: 'CRITICAL', title: 'System Security Protocol', text: 'New login detected from IP 192.168.1.45. Verify identity.', time: '2m ago', color: '#DC2626' },
  { id: '2', type: 'ACTION', title: 'Payroll Validation Required', text: 'April 2026 payroll batch is ready for final approval.', time: '1h ago', color: '#C9A227' },
  { id: '3', type: 'INFO', title: 'Project Milestone Achieved', text: 'Jurong East Industrial Complex reached 85% completion.', time: '3h ago', color: '#059669' },
  { id: '4', type: 'SYSTEM', title: 'Cloud Sync Successful', text: 'All module data synchronized with Global Command.', time: '5h ago', color: '#2563EB' },
  { id: '5', type: 'UPDATE', title: 'New Module Available', text: 'Predictive Analytics v2.0 is now ready for deployment.', time: '1d ago', color: '#7C3AED' },
];

export default function NotificationPanel() {
  const { colors, typography, radiusSm, shadows, isDark } = usePortalTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCard, borderLeftColor: colors.border }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>
            Intelligence Feed
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Real-time security and operational alerts
          </Text>
        </View>
        <TouchableOpacity style={[styles.clearBtn, { backgroundColor: colors.bgHover }]}>
          <Text style={[styles.clearText, { color: colors.textMuted }]}>MARK ALL READ</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {MOCK_NOTIFS.map((notif) => (
          <TouchableOpacity 
            key={notif.id} 
            style={[
              styles.notifItem, 
              { backgroundColor: colors.bgHover, borderRadius: radiusSm, borderLeftColor: notif.color }
            ]}
          >
            <View style={styles.notifHeader}>
              <View style={[styles.typeBadge, { backgroundColor: `${notif.color}15`, borderColor: `${notif.color}30` }]}>
                <Text style={[styles.typeText, { color: notif.color }]}>{notif.type}</Text>
              </View>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>{notif.time}</Text>
            </View>
            <Text style={[styles.notifTitle, { color: colors.textPrimary }]}>{notif.title}</Text>
            <Text style={[styles.notifText, { color: colors.textSecondary }]}>{notif.text}</Text>
            
            <View style={styles.notifFooter}>
              <TouchableOpacity style={styles.actionLink}>
                <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 11 }}>INVESTIGATE →</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={[styles.viewAllBtn, { backgroundColor: colors.gold }]}>
          <Text style={styles.viewAllText}>VIEW ALL INTELLIGENCE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    borderLeftWidth: 1,
  },
  header: {
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  list: {
    padding: 16,
    gap: 16,
  },
  notifItem: {
    padding: 16,
    borderLeftWidth: 4,
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
  },
  typeText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  timeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  notifText: {
    fontSize: 12,
    lineHeight: 18,
  },
  notifFooter: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionLink: {
    minHeight: 24,
    justifyContent: 'center',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  viewAllBtn: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  viewAllText: {
    color: '#07101F',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 1,
  },
});
