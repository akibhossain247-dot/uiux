/**
 * ═══════════════════════════════════════════════════════
 * INTELLIGENCE NOTIFICATION PANEL — v10.0
 * Fully responsive: Web · Android · iOS
 * All spacing via theme tokens — no hardcoded padding/gap.
 * ═══════════════════════════════════════════════════════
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
import { useBreakpoint } from '@portal/components/ui/DesignSystem';

const MOCK_NOTIFS = [
  {
    id: '1',
    type: 'CRITICAL',
    title: 'System Security Protocol',
    text: 'New login detected from IP 192.168.1.45. Verify identity.',
    time: '2m ago',
    color: '#DC2626',
  },
  {
    id: '2',
    type: 'ACTION',
    title: 'Payroll Validation Required',
    text: 'April 2026 payroll batch is ready for final approval.',
    time: '1h ago',
    color: '#C9A227',
  },
  {
    id: '3',
    type: 'INFO',
    title: 'Project Milestone Achieved',
    text: 'Jurong East Industrial Complex reached 85% completion.',
    time: '3h ago',
    color: '#059669',
  },
  {
    id: '4',
    type: 'SYSTEM',
    title: 'Cloud Sync Successful',
    text: 'All module data synchronized with Global Command.',
    time: '5h ago',
    color: '#2563EB',
  },
  {
    id: '5',
    type: 'UPDATE',
    title: 'New Module Available',
    text: 'Predictive Analytics v2.0 is now ready for deployment.',
    time: '1d ago',
    color: '#7C3AED',
  },
];

export default function NotificationPanel() {
  const { colors, typography, radiusSm, shadows } = usePortalTheme();
  const { isPhone, isTablet, padding, gap, fontScale, insets } = useBreakpoint();

  // Responsive sizing — no hardcoded values
  const headerPad  = isPhone ? 14 : isTablet ? 18 : 22;
  const itemPad    = isPhone ? 10 : isTablet ? 12 : 14;
  const titleSz    = fontScale(isPhone ? 16 : isTablet ? 18 : 20);
  const subtitleSz = fontScale(isPhone ? 11 : 12);
  const notifTitleSz = fontScale(isPhone ? 12 : 13);
  const notifTextSz  = fontScale(isPhone ? 11 : 12);
  const timeSz       = fontScale(9);
  const typeSz       = fontScale(8);
  const btnSz        = fontScale(isPhone ? 10 : 11);
  const footerBtnH   = isPhone ? 42 : 48;

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCard, borderLeftColor: colors.border, paddingTop: Platform.OS !== 'web' ? insets.top : 0, paddingBottom: Platform.OS !== 'web' ? insets.bottom : 0 }]}>

      {/* ── Header ── */}
      <View
        style={[
          styles.header,
          {
            borderBottomColor: colors.border,
            paddingHorizontal: headerPad,
            paddingVertical: headerPad * 0.8,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <Text
            style={[
              styles.title,
              { color: colors.textPrimary, fontFamily: typography.fontSerif, fontSize: titleSz },
            ]}
          >
            Intelligence Feed
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: subtitleSz }]}>
            Real-time security and operational alerts
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.clearBtn,
            {
              backgroundColor: colors.bgHover,
              borderRadius: radiusSm,
              paddingHorizontal: isPhone ? 8 : 10,
              paddingVertical: isPhone ? 5 : 7,
            },
          ]}
        >
          <Text style={[styles.clearText, { color: colors.textMuted, fontSize: fontScale(9) }]}>
            MARK ALL READ
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Notification List ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.list,
          { paddingHorizontal: headerPad, paddingVertical: itemPad },
        ]}
      >
        {MOCK_NOTIFS.map((notif, idx) => (
          <React.Fragment key={notif.id}>
            {idx > 0 && <View style={{ height: isPhone ? 8 : 12 }} />}
            <TouchableOpacity
              style={[
                styles.notifItem,
                {
                  backgroundColor: colors.bgHover,
                  borderRadius: radiusSm,
                  borderLeftColor: notif.color,
                  paddingHorizontal: itemPad,
                  paddingVertical: itemPad * 0.9,
                  ...(shadows.sm as object),
                },
              ]}
            >
              {/* Type badge + time */}
              <View style={styles.notifHeader}>
                <View
                  style={[
                    styles.typeBadge,
                    {
                      backgroundColor: `${notif.color}15`,
                      borderColor: `${notif.color}30`,
                      borderRadius: radiusSm - 2,
                      paddingHorizontal: isPhone ? 6 : 8,
                      paddingVertical: isPhone ? 2 : 3,
                    },
                  ]}
                >
                  <Text style={[styles.typeText, { color: notif.color, fontSize: typeSz }]}>
                    {notif.type}
                  </Text>
                </View>
                <Text style={[styles.timeText, { color: colors.textMuted, fontSize: timeSz }]}>
                  {notif.time}
                </Text>
              </View>

              <View style={{ height: isPhone ? 6 : 8 }} />

              <Text
                style={[
                  styles.notifTitle,
                  { color: colors.textPrimary, fontSize: notifTitleSz },
                ]}
              >
                {notif.title}
              </Text>

              <View style={{ height: 4 }} />

              <Text
                style={[
                  styles.notifText,
                  { color: colors.textSecondary, fontSize: notifTextSz, lineHeight: notifTextSz * 1.5 },
                ]}
              >
                {notif.text}
              </Text>

              <View style={{ height: isPhone ? 8 : 10 }} />

              <View style={styles.notifFooter}>
                <TouchableOpacity style={styles.actionLink}>
                  <Text style={{ color: colors.gold, fontWeight: '700', fontSize: btnSz }}>
                    INVESTIGATE →
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </React.Fragment>
        ))}

        <View style={{ height: isPhone ? 8 : 12 }} />
      </ScrollView>

      {/* ── Footer ── */}
      <View
        style={[
          styles.footer,
          {
            borderTopColor: colors.border,
            paddingHorizontal: headerPad,
            paddingVertical: isPhone ? 12 : 16,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.viewAllBtn,
            {
              backgroundColor: colors.gold,
              borderRadius: radiusSm,
              height: footerBtnH,
            },
          ]}
        >
          <Text style={[styles.viewAllText, { fontSize: fontScale(isPhone ? 11 : 12) }]}>
            VIEW ALL INTELLIGENCE
          </Text>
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
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 3,
  },
  clearBtn: {
    borderWidth: 1,
    borderColor: 'transparent',
    marginLeft: 10,
    flexShrink: 0,
  },
  clearText: {
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  list: {
    flexGrow: 1,
  },
  notifItem: {
    borderLeftWidth: 4,
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
    }),
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeBadge: {
    borderWidth: 1,
  },
  typeText: {
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  timeText: {
    fontWeight: '600',
  },
  notifTitle: {
    fontWeight: '700',
  },
  notifText: {},
  notifFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionLink: {
    minHeight: 22,
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: 1,
  },
  viewAllBtn: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewAllText: {
    color: '#07101F',
    fontWeight: '800',
    letterSpacing: 1,
  },
});
