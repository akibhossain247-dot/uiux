/**
 * ═══════════════════════════════════════════════════════
 * ACCOUNT INTELLIGENCE DROPDOWN - v9.5
 * ═══════════════════════════════════════════════════════
 * Professional user profile and account management.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';

export default function UserDropdown({ visible, onClose }: { visible: boolean, onClose: () => void }) {
  const state = usePortalStore();
  const { colors, typography, radiusSm, shadows } = usePortalTheme();

  if (!visible) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCard, borderColor: colors.borderBright, ...shadows.lg }]}>
      {/* User Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.gold }]}>
          <Text style={styles.avatarText}>A</Text>
        </View>
        <View>
          <Text style={[styles.userName, { color: colors.textPrimary }]}>{state.user?.name || 'Administrator'}</Text>
          <Text style={[styles.userEmail, { color: colors.textMuted }]}>{state.user?.email || 'admin@spgroup.sg'}</Text>
          <View style={[styles.roleBadge, { backgroundColor: colors.goldUltra, borderColor: colors.goldSubtle }]}>
            <Text style={[styles.roleText, { color: colors.gold }]}>✦ SUPER ADMIN</Text>
          </View>
        </View>
      </View>

      {/* Account Links */}
      <View style={styles.content}>
        <LinkItem icon="👤" label="My Profile" desc="Manage personal information" />
        <LinkItem icon="🔐" label="Security" desc="Password and MFA settings" />
        <LinkItem icon="⚙️" label="Account Settings" desc="Organization preferences" />
      </View>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: colors.bgHover }]}>
        <TouchableOpacity style={styles.logoutBtn} onPress={state.logout}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={[styles.logoutText, { color: colors.ruby }]}>SIGN OUT OF PORTAL</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function LinkItem({ icon, label, desc }: { icon: string, label: string, desc: string }) {
  const { colors } = usePortalTheme();
  return (
    <TouchableOpacity style={[styles.linkItem, { borderBottomColor: colors.border }]}>
      <View style={[styles.linkIcon, { backgroundColor: colors.bgHover }]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.linkLabel, { color: colors.textPrimary }]}>{label}</Text>
        <Text style={[styles.linkDesc, { color: colors.textMuted }]}>{desc}</Text>
      </View>
      <Text style={{ color: colors.textXMuted }}>→</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    width: 320,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    zIndex: 2000,
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    gap: 16,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#07101F',
    fontWeight: '900',
    fontSize: 20,
  },
  userName: {
    fontSize: 15,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
  },
  roleText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  content: {
    paddingVertical: 8,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    paddingHorizontal: 20,
    gap: 14,
  },
  linkIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  linkDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  footer: {
    padding: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 10,
  },
  logoutIcon: {
    fontSize: 16,
  },
  logoutText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
