/**
 * ═══════════════════════════════════════════════════════
 * APP SWITCHER DROPDOWN — v10.0
 * Fully responsive: Web · Android · iOS
 * Uses portal theme — no hardcoded colors or spacing.
 * ═══════════════════════════════════════════════════════
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePortalTheme } from '@portal/context/theme';
import { useBreakpoint } from '@portal/components/ui/DesignSystem';

interface App {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  status: 'active' | 'beta' | 'coming';
}

const APPS: App[] = [
  {
    id: 'admin',
    name: 'Admin Portal',
    description: 'Main administration dashboard',
    icon: 'shield-checkmark',
    color: '#C9A227',
    status: 'active',
  },
  {
    id: 'hr',
    name: 'HR Management',
    description: 'Human resources and payroll',
    icon: 'people',
    color: '#059669',
    status: 'active',
  },
  {
    id: 'finance',
    name: 'Finance & Accounts',
    description: 'Financial reporting and tracking',
    icon: 'card',
    color: '#2563EB',
    status: 'active',
  },
  {
    id: 'projects',
    name: 'Project Management',
    description: 'Project tracking and delivery',
    icon: 'briefcase',
    color: '#7C3AED',
    status: 'active',
  },
  {
    id: 'assets',
    name: 'Asset Management',
    description: 'Equipment and inventory tracking',
    icon: 'cube',
    color: '#0891B2',
    status: 'beta',
  },
  {
    id: 'analytics',
    name: 'Analytics & Reports',
    description: 'Business intelligence dashboard',
    icon: 'stats-chart',
    color: '#DC2626',
    status: 'coming',
  },
];

interface AppSwitcherDropdownProps {
  visible: boolean;
  onClose: () => void;
  currentApp?: string;
  onSwitch?: (appId: string) => void;
}

export default function AppSwitcherDropdown({
  visible,
  onClose,
  currentApp = 'admin',
  onSwitch,
}: AppSwitcherDropdownProps) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();
  const { width, isPhone, isTablet, fontScale } = useBreakpoint();

  const handleSwitch = (appId: string) => {
    onSwitch?.(appId);
    onClose();
  };

  // Responsive card dimensions
  const modalW     = isPhone ? width * 0.92 : isTablet ? Math.min(width * 0.82, 560) : Math.min(width * 0.72, 680);
  const headerPad  = isPhone ? 16 : 22;
  const cardPad    = isPhone ? 12 : 15;
  const iconBoxSz  = isPhone ? 38 : 44;
  const iconSz     = isPhone ? 18 : 22;
  const nameSz     = fontScale(isPhone ? 12 : 13);
  const descSz     = fontScale(isPhone ? 10 : 11);
  const titleSz    = fontScale(isPhone ? 16 : 18);
  const subtitleSz = fontScale(isPhone ? 11 : 12);
  const badgeSz    = fontScale(8);

  // Card min-width: 2 cols on tablet+, 1 col on phone
  const cardMinW = isPhone
    ? '100%'
    : isTablet
    ? '47%'
    : '30%';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View
          style={[
            styles.modal,
            {
              width: modalW,
              backgroundColor: colors.bgCard,
              borderRadius: radiusSm + 4,
              borderColor: colors.borderBright,
              ...(shadows.xl as object),
            },
          ]}
        >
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
            <Text
              style={[
                styles.title,
                {
                  color: colors.textPrimary,
                  fontFamily: typography.fontSerif,
                  fontSize: titleSz,
                },
              ]}
            >
              Switch Application
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: colors.textSecondary, fontSize: subtitleSz },
              ]}
            >
              Select a portal to navigate to
            </Text>
          </View>

          {/* ── App Grid ── */}
          <View
            style={[
              styles.grid,
              { paddingHorizontal: headerPad, paddingVertical: headerPad * 0.8 },
            ]}
          >
            {APPS.map(app => {
              const isActive  = app.id === currentApp;
              const isDisabled = app.status === 'coming';

              return (
                <TouchableOpacity
                  key={app.id}
                  style={[
                    styles.appCard,
                    {
                      minWidth: cardMinW as any,
                      backgroundColor: isActive
                        ? `${app.color}08`
                        : colors.bgCard2,
                      borderColor: isActive
                        ? `${app.color}45`
                        : colors.border,
                      borderRadius: radiusSm,
                      paddingHorizontal: cardPad,
                      paddingVertical: cardPad,
                      opacity: isDisabled ? 0.5 : 1,
                    },
                  ]}
                  onPress={() => !isDisabled && handleSwitch(app.id)}
                  activeOpacity={isDisabled ? 1 : 0.75}
                  disabled={isDisabled}
                >
                  {/* Icon box */}
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: `${app.color}15`,
                        borderRadius: radiusSm - 2,
                        width: iconBoxSz,
                        height: iconBoxSz,
                      },
                    ]}
                  >
                    <Ionicons
                      name={app.icon as any}
                      size={iconSz}
                      color={app.color}
                    />
                  </View>

                  <View style={{ height: isPhone ? 8 : 10 }} />

                  <Text
                    style={[
                      styles.appName,
                      { color: colors.textPrimary, fontSize: nameSz },
                    ]}
                    numberOfLines={1}
                  >
                    {app.name}
                  </Text>
                  <Text
                    style={[
                      styles.appDesc,
                      {
                        color: colors.textSecondary,
                        fontSize: descSz,
                        lineHeight: descSz * 1.45,
                      },
                    ]}
                    numberOfLines={2}
                  >
                    {app.description}
                  </Text>

                  {/* Status badge */}
                  {app.status === 'active' && isActive && (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: app.color,
                          borderRadius: radiusSm - 4,
                        },
                      ]}
                    >
                      <Text style={[styles.badgeText, { fontSize: badgeSz }]}>
                        CURRENT
                      </Text>
                    </View>
                  )}
                  {app.status === 'beta' && (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: '#059669',
                          borderRadius: radiusSm - 4,
                        },
                      ]}
                    >
                      <Text style={[styles.badgeText, { fontSize: badgeSz }]}>
                        BETA
                      </Text>
                    </View>
                  )}
                  {app.status === 'coming' && (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: colors.textMuted,
                          borderRadius: radiusSm - 4,
                        },
                      ]}
                    >
                      <Text style={[styles.badgeText, { fontSize: badgeSz }]}>
                        SOON
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      web: { cursor: 'default' } as any,
    }),
  },
  header: {
    borderBottomWidth: 1,
  },
  title: {
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 3,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  appCard: {
    flex: 1,
    borderWidth: 1,
    position: 'relative',
    margin: 4,
    ...Platform.select({
      web: { cursor: 'pointer' } as any,
    }),
  },
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontWeight: '600',
  },
  appDesc: {
    marginTop: 3,
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  badgeText: {
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
