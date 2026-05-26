import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';
import { useBreakpoint } from '@portal/components/ui/DesignSystem';

export default function UserDropdown({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const state = usePortalStore();
  const { colors, typography, radiusSm, shadows, isDark } = usePortalTheme();
  const { isPhone, isTablet, fontScale } = useBreakpoint();

  if (!visible) return null;

  const cardW      = isPhone ? 260 : 300;
  const headerPad  = 16;
  const avatarSz   = isPhone ? 42 : 48;
  const headerBg = isDark ? colors.bgCard : '#FFFFFF';

  return (
    <View
      style={[
        styles.container,
        {
          width: cardW,
          backgroundColor: headerBg,
          borderColor: colors.border,
          borderRadius: radiusSm,
          ...(shadows.lg as object),
        },
      ]}
    >
      <LinearGradient
        colors={isDark ? [headerBg, adjustColor(headerBg, 0.05)] : [headerBg, '#F9F7F2']}
        style={StyleSheet.absoluteFill}
      />

      {/* ── User Header ── */}
      <View style={[styles.header, { borderBottomColor: colors.border, padding: headerPad }]}>
        <LinearGradient
          colors={[colors.gold, adjustColor(colors.gold, -0.2)] as any}
          style={[styles.avatar, { width: avatarSz, height: avatarSz, borderRadius: radiusSm - 2 }]}
        >
          <Text style={[styles.avatarText, { fontSize: fontScale(avatarSz * 0.4) }]}>
            {(state.user?.name || 'A').charAt(0).toUpperCase()}
          </Text>
        </LinearGradient>

        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.textPrimary, fontSize: fontScale(14) }]} numberOfLines={1}>
            {state.user?.name || 'Administrator'}
          </Text>
          <Text style={[styles.userEmail, { color: colors.textMuted, fontSize: fontScale(11) }]} numberOfLines={1}>
            {state.user?.email || 'admin@spgroup.sg'}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: `${colors.gold}15`, borderColor: `${colors.gold}30`, borderRadius: 6 }]}>
            <Text style={[styles.roleText, { color: colors.gold, fontSize: fontScale(8) }]}>
              ✦ {(state.user?.role || 'SUPER ADMIN').toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {/* ── Links ── */}
      <View style={styles.content}>
        <LinkItem icon="👤" label="My Profile" desc="Personal workspace" />
        <LinkItem icon="🔐" label="Security" desc="MFA & Authentication" />
        <LinkItem icon="⚙️" label="Settings" desc="System preferences" />
      </View>

      {/* ── Footer ── */}
      <View style={[styles.footer, { borderTopColor: colors.border, padding: 12 }]}>
        <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: `${colors.ruby}10`, borderRadius: 8 }]} onPress={state.logout} activeOpacity={0.7}>
          <Text style={[styles.logoutText, { color: colors.ruby, fontSize: fontScale(10) }]}>SIGN OUT OF PORTAL</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function LinkItem({ icon, label, desc }: { icon: string; label: string; desc: string }) {
  const { colors, fontScale } = usePortalTheme();
  return (
    <TouchableOpacity style={[styles.linkItem, { paddingHorizontal: 16, paddingVertical: 10 }]} activeOpacity={0.7}>
      <View style={[styles.linkIconBox, { backgroundColor: colors.bgHover }]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <View style={styles.linkBody}>
        <Text style={[styles.linkLabel, { color: colors.textPrimary, fontSize: 12 }]}>{label}</Text>
        <Text style={[styles.linkDesc, { color: colors.textMuted, fontSize: 10 }]}>{desc}</Text>
      </View>
      <Text style={{ color: colors.textXMuted, fontSize: 12 }}>→</Text>
    </TouchableOpacity>
  );
}

function adjustColor(hex: string, amount: number) { return hex; }

const styles = StyleSheet.create({
  container: { position: 'absolute', bottom: 70, left: 10, borderWidth: 1, overflow: 'hidden', zIndex: 2000 },
  header: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#07101F', fontWeight: '900' },
  userInfo: { flex: 1, marginLeft: 12 },
  userName: { fontWeight: '800' },
  userEmail: { marginTop: 1 },
  roleBadge: { alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1 },
  roleText: { fontWeight: '900', letterSpacing: 0.5 },
  content: { paddingVertical: 4 },
  linkItem: { flexDirection: 'row', alignItems: 'center' },
  linkIconBox: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  linkBody: { flex: 1 },
  linkLabel: { fontWeight: '700' },
  linkDesc: { marginTop: 1, fontWeight: '500' },
  footer: { borderTopWidth: 1 },
  logoutBtn: { height: 36, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontWeight: '900', letterSpacing: 0.5 },
});

