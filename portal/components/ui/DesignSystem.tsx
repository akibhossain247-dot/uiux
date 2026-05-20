/**
 * ═══════════════════════════════════════════════════════════════
 * ENTERPRISE DESIGN SYSTEM — S&P Group HR & Payroll Platform
 * Cross-platform: Web · Android · iOS
 * All spacing/radius/shadow values come from the theme engine.
 * ═══════════════════════════════════════════════════════════════
 */
import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Platform,
  useWindowDimensions, ViewStyle, TextStyle,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

// ─── BREAKPOINTS ────────────────────────────────────────────────────────────
export const BP = { xs: 360, sm: 480, md: 768, lg: 1024, xl: 1280, xxl: 1440 };
export function useBreakpoint() {
  const { width } = useWindowDimensions();
  return {
    isXs: width < BP.sm,
    isSm: width >= BP.sm && width < BP.md,
    isMd: width >= BP.md && width < BP.lg,
    isLg: width >= BP.lg && width < BP.xl,
    isXl: width >= BP.xl,
    isPhone: width < BP.md,
    isTablet: width >= BP.md && width < BP.lg,
    isDesktop: width >= BP.lg,
    isWide: width >= BP.xl,
    width,
  };
}

// ─── STAT CARD ───────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string; value: string | number; sub?: string;
  icon?: string; color: string; trend?: { value: string; up: boolean };
  style?: ViewStyle;
}
export function StatCard({ label, value, sub, icon, color, trend, style }: StatCardProps) {
  const { colors, shadows, radiusSm, typography } = usePortalTheme();
  const { isPhone } = useBreakpoint();
  return (
    <View style={[
      ds.statCard,
      { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm },
      shadows.sm, style,
    ]}>
      <View style={[ds.statAccent, { backgroundColor: color }]} />
      <View style={ds.statInner}>
        {icon && (
          <View style={[ds.statIconBox, { backgroundColor: `${color}14`, borderRadius: radiusSm - 2 }]}>
            <Text style={ds.statIconText}>{icon}</Text>
          </View>
        )}
        <View style={ds.statBody}>
          <Text style={[ds.statLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
          <Text style={[ds.statValue, { color: colors.textPrimary, fontSize: isPhone ? 20 : 26 }]}>{value}</Text>
          {sub && <Text style={[ds.statSub, { color: colors.textMuted }]}>{sub}</Text>}
          {trend && (
            <View style={ds.trendRow}>
              <Text style={[ds.trendText, { color: trend.up ? colors.emerald : colors.ruby }]}>
                {trend.up ? '▲' : '▼'} {trend.value}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

// ─── SECTION HEADER ──────────────────────────────────────────────────────────
interface SectionHeaderProps {
  title: string; sub?: string; action?: { label: string; onPress: () => void };
}
export function SectionHeader({ title, sub, action }: SectionHeaderProps) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={ds.sectionHeader}>
      <View>
        <Text style={[ds.sectionTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>{title}</Text>
        {sub && <Text style={[ds.sectionSub, { color: colors.textMuted }]}>{sub}</Text>}
      </View>
      {action && (
        <TouchableOpacity onPress={action.onPress}>
          <Text style={[ds.sectionAction, { color: colors.gold }]}>{action.label} →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── CARD CONTAINER ──────────────────────────────────────────────────────────
interface CardProps { children: React.ReactNode; style?: ViewStyle; accent?: string; }
export function Card({ children, style, accent }: CardProps) {
  const { colors, shadows, radiusSm } = usePortalTheme();
  return (
    <View style={[
      ds.card,
      { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm },
      shadows.sm, style,
    ]}>
      {accent && <View style={[ds.cardAccentBar, { backgroundColor: accent }]} />}
      {children}
    </View>
  );
}

// ─── CARD HEADER ─────────────────────────────────────────────────────────────
interface CardHeaderProps { title: string; sub?: string; right?: React.ReactNode; }
export function CardHeader({ title, sub, right }: CardHeaderProps) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[ds.cardHeader, { borderBottomColor: colors.border }]}>
      <View style={ds.cardHeaderLeft}>
        <Text style={[ds.cardTitle, { color: colors.textPrimary }]}>{title}</Text>
        {sub && <Text style={[ds.cardSub, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{sub}</Text>}
      </View>
      {right && <View>{right}</View>}
    </View>
  );
}

// ─── STATUS BADGE ────────────────────────────────────────────────────────────
type BadgeType = 'success' | 'error' | 'warning' | 'info' | 'neutral';
const BADGE_COLORS: Record<BadgeType, { text: string; bg: string }> = {
  success: { text: '#059669', bg: 'rgba(5,150,105,0.12)' },
  error:   { text: '#DC2626', bg: 'rgba(220,38,38,0.12)' },
  warning: { text: '#D97706', bg: 'rgba(217,119,6,0.12)' },
  info:    { text: '#2563EB', bg: 'rgba(37,99,235,0.12)' },
  neutral: { text: '#6B7280', bg: 'rgba(107,114,128,0.12)' },
};
export function Badge({ label, type = 'neutral' }: { label: string; type?: BadgeType }) {
  const { radiusSm } = usePortalTheme();
  const c = BADGE_COLORS[type];
  return (
    <View style={[ds.badge, { backgroundColor: c.bg, borderRadius: radiusSm - 2 }]}>
      <View style={[ds.badgeDot, { backgroundColor: c.text }]} />
      <Text style={[ds.badgeText, { color: c.text }]}>{label}</Text>
    </View>
  );
}

// ─── PRIMARY BUTTON ──────────────────────────────────────────────────────────
interface PrimaryBtnProps {
  label: string; onPress: () => void; icon?: string;
  color?: string; disabled?: boolean; style?: ViewStyle;
}
export function PrimaryBtn({ label, onPress, icon, color, disabled, style }: PrimaryBtnProps) {
  const { colors, radiusSm } = usePortalTheme();
  const bg = color || colors.gold;
  return (
    <TouchableOpacity
      onPress={onPress} disabled={disabled} activeOpacity={0.82}
      style={[ds.primaryBtn, { backgroundColor: disabled ? colors.border : bg, borderRadius: radiusSm }, style]}
    >
      {icon && <Text style={ds.primaryBtnIcon}>{icon}</Text>}
      <Text style={[ds.primaryBtnText, { color: disabled ? colors.textMuted : '#07101F' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── GHOST BUTTON ────────────────────────────────────────────────────────────
export function GhostBtn({ label, onPress, color, style }: Omit<PrimaryBtnProps, 'icon' | 'disabled'>) {
  const { colors, radiusSm } = usePortalTheme();
  const c = color || colors.gold;
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82}
      style={[ds.ghostBtn, { borderColor: `${c}50`, borderRadius: radiusSm }, style]}>
      <Text style={[ds.ghostBtnText, { color: c }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── PROGRESS BAR ────────────────────────────────────────────────────────────
export function ProgressBar({ value, max, color, height = 6 }: { value: number; max: number; color: string; height?: number }) {
  const { colors, radiusSm } = usePortalTheme();
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <View style={[ds.progressTrack, { backgroundColor: colors.border, borderRadius: radiusSm, height }]}>
      <View style={[ds.progressFill, { width: `${pct}%` as any, backgroundColor: color, borderRadius: radiusSm, height }]} />
    </View>
  );
}

// ─── AVATAR ──────────────────────────────────────────────────────────────────
export function Avatar({ name, color, size = 36 }: { name: string; color: string; size?: number }) {
  const { radiusSm } = usePortalTheme();
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <View style={[ds.avatar, {
      width: size, height: size, borderRadius: radiusSm,
      backgroundColor: `${color}20`, borderColor: `${color}40`,
    }]}>
      <Text style={[ds.avatarText, { color, fontSize: size * 0.36 }]}>{initials}</Text>
    </View>
  );
}

// ─── DIVIDER ─────────────────────────────────────────────────────────────────
export function Divider({ style }: { style?: ViewStyle }) {
  const { colors } = usePortalTheme();
  return <View style={[ds.divider, { backgroundColor: colors.border }, style]} />;
}

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  const { colors, radiusSm, typography } = usePortalTheme();
  return (
    <View style={[ds.emptyState, { borderColor: colors.border, borderRadius: radiusSm, backgroundColor: colors.bgCard2 }]}>
      <Text style={ds.emptyIcon}>{icon}</Text>
      <Text style={[ds.emptyTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>{title}</Text>
      {sub && <Text style={[ds.emptySub, { color: colors.textMuted }]}>{sub}</Text>}
    </View>
  );
}

// ─── INFO ROW ────────────────────────────────────────────────────────────────
export function InfoRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[ds.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[ds.infoLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
      <Text style={[ds.infoValue, { color: valueColor || colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

// ─── LIVE DOT ────────────────────────────────────────────────────────────────
export function LiveDot({ color }: { color?: string }) {
  const { colors } = usePortalTheme();
  return <View style={[ds.liveDot, { backgroundColor: color || colors.emerald }]} />;
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const webSmooth = Platform.OS === 'web' ? ({ transitionDuration: '160ms' } as any) : {};

const ds = StyleSheet.create({
  // StatCard
  statCard: { flex: 1, minWidth: 140, borderWidth: 1, overflow: 'hidden', position: 'relative', ...webSmooth },
  statAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  statInner: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  statIconBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  statIconText: { fontSize: 22 },
  statBody: { flex: 1, minWidth: 0 },
  statLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  statValue: { fontWeight: '900', marginTop: 3, letterSpacing: -0.5 },
  statSub: { fontSize: 10, marginTop: 3 },
  trendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  trendText: { fontSize: 10, fontWeight: '800' },
  // SectionHeader
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 },
  sectionTitle: { fontSize: 20, fontWeight: '700' },
  sectionSub: { fontSize: 12, marginTop: 3 },
  sectionAction: { fontSize: 12, fontWeight: '800' },
  // Card
  card: { borderWidth: 1, overflow: 'hidden', position: 'relative' },
  cardAccentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  // CardHeader
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1 },
  cardHeaderLeft: { flex: 1, minWidth: 0 },
  cardTitle: { fontSize: 14, fontWeight: '900' },
  cardSub: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginTop: 2, textTransform: 'uppercase' },
  // Badge
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, gap: 5, alignSelf: 'flex-start' },
  badgeDot: { width: 5, height: 5, borderRadius: 3 },
  badgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.4 },
  // Buttons
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 11, gap: 7, ...webSmooth },
  primaryBtnIcon: { fontSize: 14 },
  primaryBtnText: { fontSize: 11, fontWeight: '900', letterSpacing: 0.5, textTransform: 'uppercase' },
  ghostBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 9, borderWidth: 1.5, ...webSmooth },
  ghostBtnText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  // Progress
  progressTrack: { width: '100%', overflow: 'hidden' },
  progressFill: {},
  // Avatar
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  avatarText: { fontWeight: '900' },
  // Divider
  divider: { height: 1, width: '100%' },
  // EmptyState
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: 32, borderWidth: 1, gap: 8 },
  emptyIcon: { fontSize: 36 },
  emptyTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  emptySub: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  // InfoRow
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1 },
  infoLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },
  infoValue: { fontSize: 12, fontWeight: '800', textAlign: 'right', flex: 1, marginLeft: 12 },
  // LiveDot
  liveDot: { width: 7, height: 7, borderRadius: 4 },
});
