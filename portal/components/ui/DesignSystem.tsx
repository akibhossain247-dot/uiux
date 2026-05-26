/**
 * ═══════════════════════════════════════════════════════════════
 * ENTERPRISE DESIGN SYSTEM — S&P Group HR & Payroll Platform
 * SUPER ADVANCED UI v11.0 — Logic-Driven Premium Components
 * ═══════════════════════════════════════════════════════════════
 */
import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Platform,
  ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePortalTheme, adjustColorBrightness } from '@portal/context/theme';
import { BP, usePortalResponsive } from '@portal/hooks/usePortalResponsive';

export { BP };
export const useBreakpoint = usePortalResponsive;

// ─── STAT CARD ───────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string; value: string | number; sub?: string;
  icon?: string; color: string; trend?: { value: string; up: boolean };
  style?: ViewStyle;
}
export function StatCard({ label, value, sub, icon, color, trend, style }: StatCardProps) {
  const { colors, shadows, radiusSm, typography, isDark, borderThickness } = usePortalTheme();
  const { isPhone, isXs, padding, fontScale } = useBreakpoint();
  
  const innerPad = isPhone ? 10 : 14;
  const fontWeight = typography.fontWeight as any;

  return (
    <View style={[
      ds.statCard,
      { borderColor: colors.border, borderRadius: radiusSm, backgroundColor: colors.bgCard, borderWidth: borderThickness },
      shadows.sm, style,
    ]}>
      <View style={[ds.statAccent, { backgroundColor: color, opacity: 0.85 }]} />
      <View style={[ds.statInner, { padding: innerPad }]}>
        <View style={ds.statBody}>
          <View style={ds.statTopRow}>
            <Text style={[ds.statLabel, { color: colors.textMuted, fontFamily: typography.fontMono, fontSize: fontScale(8.5), fontWeight }]}>{label}</Text>
            {icon && (
              <View style={[ds.statIconMini, { backgroundColor: `${color}10` }]}>
                <Text style={{ fontSize: fontScale(12) }}>{icon}</Text>
              </View>
            )}
          </View>
          <Text style={[ds.statValue, { color: colors.textPrimary, fontSize: fontScale(isXs ? 18 : isPhone ? 22 : 24), fontWeight: '900' }]}>{value}</Text>
          {(sub || trend) && (
            <View style={ds.statFooter}>
              {trend && (
                <Text style={[ds.trendText, { color: trend.up ? colors.emerald : colors.ruby, fontSize: fontScale(9.5), fontWeight: '800' }]}>
                  {trend.up ? '↑' : '↓'} {trend.value}
                </Text>
              )}
              {sub && !isXs && (
                <Text style={[ds.statSub, { color: colors.textMuted, fontSize: fontScale(9.5), marginLeft: trend ? 6 : 0, fontWeight }]} numberOfLines={1}>
                  {sub}
                </Text>
              )}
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
  const { fontScale, isPhone } = useBreakpoint();
  const mb = isPhone ? 8 : 12;
  const fontWeight = typography.fontWeight as any;

  return (
    <View style={[ds.sectionHeader, { marginBottom: mb }]}>
      <View style={ds.sectionHeaderLeft}>
        <View style={[ds.sectionLine, { backgroundColor: colors.gold }]} />
        <View>
          <Text style={[ds.sectionTitle, { color: colors.textPrimary, fontFamily: typography.fontMain, fontSize: fontScale(isPhone ? 16 : 18), fontWeight: '800' }]}>{title}</Text>
          {sub && <Text style={[ds.sectionSub, { color: colors.textMuted, fontSize: fontScale(10.5), fontWeight }]}>{sub}</Text>}
        </View>
      </View>
      {action && (
        <TouchableOpacity onPress={action.onPress} activeOpacity={0.7}>
          <Text style={[ds.sectionAction, { color: colors.gold, fontSize: fontScale(11), fontWeight: '800' }]}>{action.label} →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── CARD CONTAINER ──────────────────────────────────────────────────────────
interface CardProps { children: React.ReactNode; style?: ViewStyle; accent?: string; }
export function Card({ children, style, accent }: CardProps) {
  const { colors, shadows, radiusSm, isDark, borderThickness, sidebarBgStyle } = usePortalTheme();
  const cardBg = isDark ? colors.bgCard : '#FFFFFF';
  
  return (
    <View style={[
      ds.card,
      { backgroundColor: cardBg, borderColor: colors.border, borderRadius: radiusSm, borderWidth: borderThickness },
      shadows.sm, style,
    ]}>
      {sidebarBgStyle === 'mesh' && (
        <LinearGradient
          colors={isDark ? ['rgba(255,255,255,0.02)', 'transparent'] : ['rgba(0,0,0,0.01)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      )}
      {accent && <View style={[ds.cardAccentBar, { backgroundColor: accent }]} />}
      {children}
    </View>
  );
}

// ─── CARD HEADER ─────────────────────────────────────────────────────────────
interface CardHeaderProps { title: string; sub?: string; right?: React.ReactNode; }
export function CardHeader({ title, sub, right }: CardHeaderProps) {
  const { colors, typography } = usePortalTheme();
  const { fontScale, isPhone } = useBreakpoint();
  const padH = isPhone ? 10 : 14;
  const padV = isPhone ? 10 : 12;
  const fontWeight = typography.fontWeight as any;

  return (
    <View style={[ds.cardHeader, { borderBottomColor: colors.border, paddingHorizontal: padH, paddingVertical: padV }]}>
      <View style={ds.cardHeaderLeft}>
        <Text style={[ds.cardTitle, { color: colors.textPrimary, fontSize: fontScale(13.5), fontWeight: '800' }]}>{title}</Text>
        {sub && <Text style={[ds.cardSub, { color: colors.textMuted, fontFamily: typography.fontMono, fontSize: fontScale(8.5), fontWeight }]}>{sub}</Text>}
      </View>
      {right && <View>{right}</View>}
    </View>
  );
}

// ─── STATUS BADGE ────────────────────────────────────────────────────────────
type BadgeType = 'success' | 'error' | 'warning' | 'info' | 'neutral';
const BADGE_COLORS: Record<BadgeType, { text: string; bg: string }> = {
  success: { text: '#10B981', bg: 'rgba(16,185,129,0.08)' },
  error:   { text: '#EF4444', bg: 'rgba(239,68,68,0.08)' },
  warning: { text: '#F59E0B', bg: 'rgba(245,158,11,0.08)' },
  info:    { text: '#3B82F6', bg: 'rgba(59,130,246,0.08)' },
  neutral: { text: '#6B7280', bg: 'rgba(107,114,128,0.08)' },
};
export function Badge({ label, type = 'neutral' }: { label: string; type?: BadgeType }) {
  const { radiusSm, isDark, typography } = usePortalTheme();
  const { fontScale } = useBreakpoint();
  const c = BADGE_COLORS[type];
  const fontWeight = typography.fontWeight as any;

  return (
    <View style={[ds.badge, { 
      backgroundColor: c.bg, 
      borderColor: isDark ? 'transparent' : `${c.text}20`,
      borderWidth: isDark ? 0 : 1,
      borderRadius: 999 
    }]}>
      <View style={[ds.badgeDot, { backgroundColor: c.text }]} />
      <Text style={[ds.badgeText, { color: c.text, fontSize: fontScale(8.5), fontWeight: '900' }]}>{label}</Text>
    </View>
  );
}

// ─── PRIMARY BUTTON ──────────────────────────────────────────────────────────
interface PrimaryBtnProps {
  label: string; onPress: () => void; icon?: string;
  color?: string; disabled?: boolean; style?: ViewStyle;
}
export function PrimaryBtn({ label, onPress, icon, color, disabled, style }: PrimaryBtnProps) {
  const { colors, radiusSm, typography } = usePortalTheme();
  const { fontScale, isPhone } = useBreakpoint();
  const bg = color || colors.gold;
  const ph = isPhone ? 12 : 16;
  const pv = isPhone ? 8 : 10;
  
  return (
    <TouchableOpacity
      onPress={onPress} disabled={disabled} activeOpacity={0.85}
      style={[ds.primaryBtn, { borderRadius: radiusSm }, style]}
    >
      <LinearGradient
        colors={[bg, adjustColorBrightness(bg, -0.15)] as const}
        start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
        style={[ds.btnGradient, { borderRadius: radiusSm, paddingHorizontal: ph, paddingVertical: pv, opacity: disabled ? 0.6 : 1 }]}
      >
        {icon && (
          <>
            <Text style={[ds.primaryBtnIcon, { fontSize: fontScale(13) }]}>{icon}</Text>
            <View style={{ width: 6 }} />
          </>
        )}
        <Text style={[ds.primaryBtnText, { color: '#07101F', fontSize: fontScale(10.5), fontFamily: typography.fontMain, fontWeight: '900' }]}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ─── GHOST BUTTON ────────────────────────────────────────────────────────────
export function GhostBtn({ label, onPress, color, style }: Omit<PrimaryBtnProps, 'icon' | 'disabled'>) {
  const { colors, radiusSm, typography, borderThickness } = usePortalTheme();
  const { fontScale, isPhone } = useBreakpoint();
  const c = color || colors.gold;
  const ph = isPhone ? 10 : 14;
  const pv = isPhone ? 7 : 9;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}
      style={[ds.ghostBtn, { 
        borderColor: `${c}40`, 
        borderRadius: radiusSm, 
        paddingHorizontal: ph, 
        paddingVertical: pv,
        backgroundColor: `${c}08`,
        borderWidth: borderThickness + 0.2
      }, style]}>
      <Text style={[ds.ghostBtnText, { color: c, fontSize: fontScale(10.5), fontFamily: typography.fontMain, fontWeight: '800' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── PROGRESS BAR ────────────────────────────────────────────────────────────
export function ProgressBar({ value, max, color, height = 5 }: { value: number; max: number; color: string; height?: number }) {
  const { colors, radiusSm } = usePortalTheme();
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <View style={[ds.progressTrack, { backgroundColor: colors.border, borderRadius: 999, height }]}>
      <LinearGradient
        colors={[color, adjustColorBrightness(color, -0.2)] as const}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={[ds.progressFill, { width: `${pct}%` as any, borderRadius: 999, height }]}
      />
    </View>
  );
}

// ─── AVATAR ──────────────────────────────────────────────────────────────────
export function Avatar({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  const { radiusSm, typography } = usePortalTheme();
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <View style={[ds.avatar, {
      width: size, height: size, borderRadius: radiusSm,
      backgroundColor: `${color}15`, borderColor: `${color}30`,
    }]}>
      <Text style={[ds.avatarText, { color, fontSize: size * 0.34, fontFamily: typography.fontMono }]}>{initials}</Text>
    </View>
  );
}

// ─── DIVIDER ─────────────────────────────────────────────────────────────────
export function Divider({ style }: { style?: ViewStyle }) {
  const { colors } = usePortalTheme();
  return <View style={[ds.divider, { backgroundColor: colors.border, height: 1 }, style]} />;
}

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, sub }: { icon: string; title: string; sub?: string }) {
  const { colors, radiusSm, typography } = usePortalTheme();
  const { fontScale, isPhone } = useBreakpoint();
  const pad = isPhone ? 20 : 32;
  return (
    <View style={[ds.emptyState, {
      borderColor: colors.border,
      borderRadius: radiusSm,
      backgroundColor: colors.bgCard2,
      padding: pad,
    }]}>
      <Text style={[ds.emptyIcon, { fontSize: fontScale(32) }]}>{icon}</Text>
      <View style={{ height: 12 }} />
      <Text style={[ds.emptyTitle, { color: colors.textPrimary, fontFamily: typography.fontMain, fontSize: fontScale(16), fontWeight: '700' }]}>{title}</Text>
      {sub && (
        <>
          <View style={{ height: 6 }} />
          <Text style={[ds.emptySub, { color: colors.textMuted, fontSize: fontScale(12) }]}>{sub}</Text>
        </>
      )}
    </View>
  );
}

// ─── INFO ROW ────────────────────────────────────────────────────────────────
export function InfoRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const { colors, typography } = usePortalTheme();
  const { fontScale, isPhone } = useBreakpoint();
  const pv = isPhone ? 6 : 8;
  return (
    <View style={[ds.infoRow, { borderBottomColor: colors.border, paddingVertical: pv }]}>
      <Text style={[ds.infoLabel, { color: colors.textMuted, fontFamily: typography.fontMono, fontSize: fontScale(9) }]}>{label}</Text>
      <Text style={[ds.infoValue, { color: valueColor || colors.textPrimary, fontSize: fontScale(11.5), fontWeight: '600' }]}>{value}</Text>
    </View>
  );
}

// ─── LIVE DOT ────────────────────────────────────────────────────────────────
export function LiveDot({ color }: { color?: string }) {
  const { colors } = usePortalTheme();
  return (
    <View style={ds.liveDotContainer}>
      <View style={[ds.liveDotPulse, { backgroundColor: color || colors.emerald }]} />
      <View style={[ds.liveDot, { backgroundColor: color || colors.emerald }]} />
    </View>
  );
}

// ─── GRID SYSTEM ──────────────────────────────────────────────────────────────
interface GridProps {
  children: React.ReactNode;
  columns?: number | string;
  gap?: number;
  padding?: number;
  style?: ViewStyle;
}
export function Grid({ children, columns = 12, gap = 12, padding = 0, style }: GridProps) {
  const { colors, radiusSm, borderThickness } = usePortalTheme();
  const { isPhone, isTablet, isXxxl } = useBreakpoint();
  
  const colCount = isPhone ? 1 : isTablet ? 2 : isXxxl ? 6 : 4;
  
  return (
    <View style={[ds.gridContainer, { 
      flexDirection: 'row', 
      flexWrap: 'wrap', 
      gap,
      paddingHorizontal: padding,
      backgroundColor: colors.bgCard2,
      borderRadius: radiusSm,
      borderWidth: borderThickness,
      borderColor: colors.border,
    }, style]}>
      {children}
    </View>
  );
}

// ─── CONTAINER ────────────────────────────────────────────────────────────────
interface ContainerProps {
  children: React.ReactNode;
  maxWidth?: number;
  padding?: number;
  style?: ViewStyle;
}
export function Container({ children, maxWidth = 1400, padding = 16, style }: ContainerProps) {
  const { colors, radiusSm, borderThickness } = usePortalTheme();
  const { isXxxl } = useBreakpoint();
  
  return (
    <View style={[ds.container, { 
      width: '100%', 
      alignSelf: 'center', 
      maxWidth: isXxxl ? 1920 : maxWidth,
      paddingHorizontal: padding,
      backgroundColor: colors.bgCard2,
      borderRadius: radiusSm,
      borderWidth: borderThickness,
      borderColor: colors.border,
    }, style]}>
      {children}
    </View>
  );
}

// ─── LAYOUT ────────────────────────────────────────────────────────────────────
interface LayoutProps {
  children: React.ReactNode;
  direction?: 'row' | 'column';
  align?: 'start' | 'center' | 'end';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  gap?: number;
  padding?: number;
  style?: ViewStyle;
}
export function Layout({ 
  children, 
  direction = 'row', 
  align = 'start', 
  justify = 'start', 
  gap = 12, 
  padding = 16, 
  style 
}: LayoutProps) {
  const { colors, radiusSm, borderThickness } = usePortalTheme();
  const { isXxxl } = useBreakpoint();
  
  const alignItems = align === 'start' ? 'flex-start' : align === 'center' ? 'center' : 'flex-end';
  const justifyContent = justify === 'start' ? 'flex-start' : 
                         justify === 'center' ? 'center' : 
                         justify === 'end' ? 'flex-end' : 
                         justify === 'between' ? 'space-between' : 
                         justify === 'around' ? 'space-around' : 'space-evenly';
  
  return (
    <View style={[ds.layout, { 
      flexDirection: direction,
      alignItems,
      justifyContent,
      gap,
      paddingHorizontal: padding,
      backgroundColor: colors.bgCard2,
      borderRadius: radiusSm,
      borderWidth: borderThickness,
      borderColor: colors.border,
    }, style]}>
      {children}
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const ds = StyleSheet.create({
  // StatCard
  statCard: { flex: 1, minWidth: 120, overflow: 'hidden', position: 'relative' },
  statAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3.5 },
  statInner: { flexDirection: 'row', alignItems: 'center', zIndex: 1 },
  statBody: { flex: 1, minWidth: 0 },
  statTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  statLabel: { letterSpacing: 0.8, textTransform: 'uppercase' },
  statIconMini: { width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  statValue: { letterSpacing: -0.5 },
  statFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  trendText: {},
  statSub: {},
  // SectionHeader
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  sectionLine: { width: 3, height: 16, borderRadius: 2, marginRight: 8 },
  sectionTitle: { letterSpacing: -0.2 },
  sectionSub: { marginTop: 1 },
  sectionAction: {},
  // Card
  card: { overflow: 'hidden', position: 'relative' },
  cardAccentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3.5 },
  // CardHeader
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1 },
  cardHeaderLeft: { flex: 1, minWidth: 0 },
  cardTitle: { letterSpacing: -0.1 },
  cardSub: { letterSpacing: 0.8, marginTop: 2, textTransform: 'uppercase' },
  // Badge
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 7, paddingVertical: 2.5, alignSelf: 'flex-start' },
  badgeDot: { width: 4.5, height: 4.5, borderRadius: 3, marginRight: 4.5 },
  badgeText: { letterSpacing: 0.2 },
  // Buttons
  primaryBtn: { overflow: 'hidden' },
  btnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  primaryBtnIcon: {},
  primaryBtnText: { letterSpacing: 0.4, textTransform: 'uppercase' },
  ghostBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  ghostBtnText: { letterSpacing: 0.3 },
  // Progress
  progressTrack: { width: '100%', overflow: 'hidden' },
  progressFill: {},
  // Avatar
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  avatarText: { fontWeight: '900' },
  // Divider
  divider: { width: '100%' },
  // EmptyState
  emptyState: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  emptyIcon: {},
  emptyTitle: { textAlign: 'center' },
  emptySub: { textAlign: 'center', lineHeight: 18 },
  // InfoRow
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1 },
  infoLabel: { letterSpacing: 0.4, textTransform: 'uppercase' },
  infoValue: { textAlign: 'right', flex: 1, marginLeft: 12 },
  // LiveDot
  liveDotContainer: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveDotPulse: { position: 'absolute', width: 10, height: 10, borderRadius: 5, opacity: 0.4 },
  
  // Grid System
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  
  // Container
  container: {},
  
  // Layout
  layout: {}
});
