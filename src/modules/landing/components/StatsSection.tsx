import React from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, Animated } from 'react-native';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { Section } from '@/shared/components/Layout';
import { SectionHeader } from '@/shared/components';

const { width } = Dimensions.get('window');

const colors = {
  gold: '#C9A227',
  navy2: '#0C1A30',
  white: '#FFFFFF',
  muted: '#6E90B8',
};

// ─── Accent config per stat ───────────────────────────────────────────────────
const STATS = [
  {
    num: '6',
    unit: 'Nov',
    label: 'Incorporation Date',
    sub: '2024 · Singapore',
    accent: '#C9A227',
    glyph: '◈',
  },
  {
    num: '2',
    unit: 'div',
    label: 'Business Divisions',
    sub: 'Construction + Consultancy',
    accent: '#2563EB',
    glyph: '⬡',
  },
  {
    num: '6',
    unit: '+',
    label: 'Open Positions',
    sub: 'Across multiple departments',
    accent: '#059669',
    glyph: '◉',
  },
  {
    num: '100',
    unit: '%',
    label: 'Singapore Registered',
    sub: 'ACRA-compliant',
    accent: '#7C3AED',
    glyph: '◆',
  },
];

// ─── Single stat card ─────────────────────────────────────────────────────────
function StatCard({ stat, reveal, isMobile, isTablet }: any) {
  const numSize   = isMobile ? 44  : isTablet ? 52  : 64;
  const unitSize  = isMobile ? 14  : isTablet ? 16  : 20;
  const labelSize = isMobile ? 9.5 : isTablet ? 10  : 11;
  const subSize   = isMobile ? 9   : isTablet ? 9.5 : 10;

  return (
    <Animated.View
      ref={reveal.ref}
      style={[styles.card, { borderTopColor: stat.accent }, reveal.animatedStyle]}
    >
      {/* Corner glyph — top-right absolute */}
      <View style={styles.glyphWrap}>
        <Text style={[styles.glyph, { color: stat.accent }]}>{stat.glyph}</Text>
      </View>

      {/* Glow blob behind the number */}
      <View style={[styles.glow, { backgroundColor: stat.accent }]} />

      {/* Number row */}
      <View style={styles.numRow}>
        <Text style={[styles.number, { fontSize: numSize }]}>
          {stat.num}
        </Text>
        <Text style={[styles.unit, { color: stat.accent, fontSize: unitSize }]}>
          {stat.unit}
        </Text>
      </View>

      {/* Divider line */}
      <View style={[styles.divider, { backgroundColor: stat.accent }]} />

      {/* Label */}
      <Text style={[styles.statLabel, { fontSize: labelSize }]}>{stat.label}</Text>

      {/* Sub */}
      <Text style={[styles.statSub, { fontSize: subSize, color: stat.accent + '88' }]}>
        {stat.sub}
      </Text>
    </Animated.View>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function StatsSection() {
  const responsive = useResponsive();
  const { isMobile, isTablet } = responsive;

  const headerReveal = useScrollReveal({ direction: 'up', delay: 0,   distance: 30 });
  const reveals = STATS.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useScrollReveal({ direction: 'up', delay: 120 * (i + 1), distance: 40 })
  );

  // Responsive column count
  const cols = isMobile ? 2 : 4;

  return (
    <Section variant="alt" spaced={false}>
      {/* ── Outer shell ─────────────────────────────────── */}
      <View style={styles.shell}>

        {/* Decorative horizontal rules */}
        <View style={[styles.rule, styles.ruleTop]} />
        <View style={[styles.rule, styles.ruleBottom]} />

        {/* Section header */}
        <Animated.View
          ref={headerReveal.ref}
          style={[styles.headerWrap, headerReveal.animatedStyle]}
        >
          <SectionHeader
            label="By The Numbers"
            title="Our "
            titleHighlight="Footprint"
            align="center"
          />
          {/* Eyebrow accent bar */}
          <View style={styles.eyebrowBar}>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.gold }]} />
            <Text style={styles.eyebrowTick}>✦</Text>
            <View style={[styles.eyebrowLine, { backgroundColor: colors.gold }]} />
          </View>
        </Animated.View>

        {/* ── Cards grid ──────────────────────────────── */}
        <View style={[styles.grid, { flexDirection: 'row', flexWrap: 'wrap' }]}>
          {STATS.map((stat, index) => (
            <Animated.View
              key={index}
              ref={reveals[index].ref}
              style={[
                styles.cardOuter,
                {
                  width: `${100 / cols}%`,
                },
                reveals[index].animatedStyle,
              ]}
            >
              {/* Inner card */}
              <View style={[styles.card, { borderTopColor: stat.accent }]}>

                {/* Glow blob */}
                <View
                  style={[
                    styles.glow,
                    { backgroundColor: stat.accent },
                  ]}
                />

                {/* Corner glyph */}
                <View style={styles.glyphWrap}>
                  <Text style={[styles.glyph, { color: stat.accent + 'BB' }]}>
                    {stat.glyph}
                  </Text>
                </View>

                {/* Number + unit */}
                <View style={styles.numRow}>
                  <Text
                    style={[
                      styles.number,
                      {
                        fontSize: isMobile ? 44 : isTablet ? 52 : 64,
                      },
                    ]}
                  >
                    {stat.num}
                  </Text>
                  <Text
                    style={[
                      styles.unit,
                      {
                        color: stat.accent,
                        fontSize: isMobile ? 14 : isTablet ? 16 : 20,
                      },
                    ]}
                  >
                    {stat.unit}
                  </Text>
                </View>

                {/* Thin accent divider */}
                <View style={[styles.divider, { backgroundColor: stat.accent }]} />

                {/* Label */}
                <Text
                  style={[
                    styles.statLabel,
                    { fontSize: isMobile ? 9.5 : 11 },
                  ]}
                >
                  {stat.label}
                </Text>

                {/* Sub */}
                <Text
                  style={[
                    styles.statSub,
                    {
                      fontSize: isMobile ? 9 : 10,
                      color: stat.accent + '88',
                    },
                  ]}
                >
                  {stat.sub}
                </Text>

                {/* Bottom index badge */}
                <View style={styles.indexBadge}>
                  <Text style={[styles.indexText, { color: stat.accent + '55' }]}>
                    {String(index + 1).padStart(2, '0')}
                  </Text>
                </View>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Footer footnote */}
        <View style={styles.footnoteRow}>
          <View style={[styles.footDash, { backgroundColor: colors.muted + '44' }]} />
          <Text style={styles.footnote}>Verified · ACRA Singapore Registry</Text>
          <View style={[styles.footDash, { backgroundColor: colors.muted + '44' }]} />
        </View>
      </View>
    </Section>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({

  // ── Outer shell ─────────────────────────────────────────────────────────────
  shell: {
    maxWidth: 1320,
    width: '100%',
    alignSelf: 'center',
    position: 'relative',
  },

  // ── Decorative rules ────────────────────────────────────────────────────────
  rule: {
    height: 1,
    backgroundColor: 'rgba(201,162,39,0.12)',
    position: 'absolute',
    left: 0,
    right: 0,
  },
  ruleTop:    { top: 0 },
  ruleBottom: { bottom: 0 },

  // ── Header ──────────────────────────────────────────────────────────────────
  headerWrap: {
    alignItems: 'center',
    // Use lineHeight on a spacer View instead of marginBottom
  },
  eyebrowBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,         // acts as vertical spacer
    width: '100%',
    justifyContent: 'center',
  },
  eyebrowLine: {
    flex: 1,
    height: 1,
    maxWidth: 80,
    opacity: 0.5,
  },
  eyebrowTick: {
    color: colors.gold,
    fontSize: 10,
    lineHeight: 24,
    // horizontal spacing via letterSpacing instead of margin
    letterSpacing: 12,
  },

  // ── Grid ────────────────────────────────────────────────────────────────────
  grid: {
    width: '100%',
    // spacing achieved via card inner insets + borders, not gap
  },

  // ── Card outer wrapper ───────────────────────────────────────────────────────
  // Gives the illusion of gap via a 1-pixel border between cells
  cardOuter: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.045)',
  },

  // ── Card inner ───────────────────────────────────────────────────────────────
  card: {
    backgroundColor: 'rgba(255,255,255,0.018)',
    borderTopWidth: 2,
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    // height-based vertical rhythm instead of paddingVertical
    minHeight: 200,
    justifyContent: 'center',
  },

  // ── Glow blob ───────────────────────────────────────────────────────────────
  glow: {
    position: 'absolute',
    top: 0,
    width: 120,
    height: 120,
    borderRadius: 60,
    opacity: 0.07,
    alignSelf: 'center',
  },

  // ── Corner glyph ────────────────────────────────────────────────────────────
  glyphWrap: {
    position: 'absolute',
    top: 12,
    right: 14,
  },
  glyph: {
    fontSize: 13,
    lineHeight: 16,
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
  },

  // ── Number row ──────────────────────────────────────────────────────────────
  numRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    // vertical space around number = lineHeight of number + unit alignment
    height: 80,
  },
  number: {
    fontFamily: Platform.OS === 'web'
      ? "'Cormorant Garamond', 'Playfair Display', Georgia, serif"
      : 'serif',
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -2,
    lineHeight: 72,  // controls baseline; replaces paddingBottom tricks
  },
  unit: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontWeight: '500',
    letterSpacing: 1,
    lineHeight: 26,  // aligns unit to number baseline
  },

  // ── Divider ─────────────────────────────────────────────────────────────────
  divider: {
    width: 32,
    height: 1.5,
    borderRadius: 1,
    opacity: 0.6,
    // spacing via lineHeight on text above/below
  },

  // ── Label & sub ─────────────────────────────────────────────────────────────
  statLabel: {
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: '600',
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    lineHeight: 28,  // top spacing via lineHeight
    textAlign: 'center',
  },
  statSub: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    letterSpacing: 0.5,
    lineHeight: 20,
    textAlign: 'center',
  },

  // ── Index badge ─────────────────────────────────────────────────────────────
  indexBadge: {
    position: 'absolute',
    bottom: 10,
    left: 14,
  },
  indexText: {
    fontSize: 9,
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    letterSpacing: 2,
    lineHeight: 12,
  },

  // ── Footnote ─────────────────────────────────────────────────────────────────
  footnoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
  },
  footDash: {
    width: 40,
    height: 1,
  },
  footnote: {
    fontSize: 9.5,
    color: colors.muted + '66',
    textTransform: 'uppercase',
    letterSpacing: 2.5,
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    lineHeight: 40,
    // horizontal spacing via letterSpacing instead of marginHorizontal
  },
});
