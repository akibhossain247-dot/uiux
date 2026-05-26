// ═══════════════════════════════════════════════════════
// SP GROUP — SINGAPORE PRESENCE SECTION
// Ultra-premium editorial · Fully Responsive Layout
// ═══════════════════════════════════════════════════════

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

// ── design tokens ────────────────────────────────────
const C = {
  gold:    '#C9A227',
  goldLt:  '#E8BE4A',
  goldDk:  '#A07A10',
  navy:    '#07101F',
  navy2:   '#0C1A30',
  navy3:   '#112040',
  text:    '#DDE6F5',
  muted:   '#6E90B8',
  white:   '#FFFFFF',
  blue:    '#1A3A6B',
  green:   '#059669',
  purple:  '#7C3AED',
  red:     '#DC2626',
};

// ── helpers ───────────────────────────────────────────
const hex = (color: string, alpha: number) => {
  const a = Math.round(alpha * 255).toString(16).padStart(2, '0');
  return `${color}${a}`;
};

// ══════════════════════════════════════════════════════
// SUB-COMPONENTS
// ══════════════════════════════════════════════════════

// Decorative dot grid
function DotGrid() {
  const responsive = useResponsive();
  const { width: SW } = responsive;
  const cols = Math.ceil(SW / 24);
  const rows = 6;
  return (
    <View style={[s.dotGrid, { pointerEvents: 'none' } as any]}>
      {Array.from({ length: rows }).map((_, r) => (
        <View key={r} style={s.dotRow}>
          {Array.from({ length: cols }).map((_, c) => {
            // Stable, deterministic opacity values to prevent flickering on re-renders
            const opacity = (((r * 5 + c * 11) % 7) / 7) * 0.12 + 0.03;
            return (
              <View
                key={c}
                style={[
                  s.dot,
                  { opacity },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

// Animated diagonal accent bar
function DiagonalAccent() {
  const responsive = useResponsive();
  const { width: SW } = responsive;
  return (
    <View
      style={[s.diagWrap, { pointerEvents: 'none' } as any]}
    >
      <View style={[s.diagBar, { width: SW * 1.5, top: 220, left: -SW * 0.15 }]} />
    </View>
  );
}

// Pulsing glow ring around flag
function PulseRing({ anim }: { anim: Animated.Value }) {
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  const opacity = anim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.6, 0.15, 0] });
  return (
    <Animated.View
      style={[s.pulseRing, { transform: [{ scale }], opacity, pointerEvents: 'none' } as any]}
    />
  );
}

// Registration stat pill
function RegPill({
  label,
  value,
  accentColor,
  anim,
  isStatus,
}: {
  label: string;
  value: string;
  accentColor: string;
  anim: Animated.Value;
  isStatus?: boolean;
}) {
  const responsive = useResponsive();
  const { width: SW } = responsive;
  const isSM = SW < 768;
  const isXS = SW < 480;
  const dotPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isStatus) return;
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulse, { toValue: 0.3, duration: 800, useNativeDriver: true }),
        Animated.timing(dotPulse, { toValue: 1,   duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Animated.View
      style={[
        s.regPill,
        {
          width: isXS ? '100%' : '48.5%',
          marginBottom: 10,
          borderColor: hex(accentColor, 0.28),
          backgroundColor: hex(accentColor, 0.07),
          opacity: anim,
          transform: [{ translateY }],
        },
      ]}
    >
      {/* top accent line */}
      <View style={[s.pillAccentLine, { backgroundColor: accentColor }]} />

      <Text style={[s.pillLabel, { color: hex(accentColor, 0.8) }]}>
        {label}
      </Text>

      {isStatus ? (
        <View style={s.statusRow}>
          <Animated.View
            style={[
              s.statusDot,
              { backgroundColor: '#34d399', opacity: dotPulse },
            ]}
          />
          <View style={s.statusDotSpacer} />
          <Text style={[s.pillValue, { color: '#34d399', paddingHorizontal: 0, fontSize: isSM ? 11.5 : 12.5 }]}>{value}</Text>
        </View>
      ) : (
        <Text style={[s.pillValue, { color: C.text, fontSize: isSM ? 11.5 : 12.5 }]}>{value}</Text>
      )}
    </Animated.View>
  );
}

// ══════════════════════════════════════════════════════
// MAIN SECTION
// ══════════════════════════════════════════════════════

export default function SingaporeSection() {
  const responsive = useResponsive();
  const { width: SW, height: SH } = responsive;

  // ── breakpoints (optimized for SingaporeSection) ──────
  const isXS = SW < 480;
  const isSM = SW < 768;
  const isMD = SW < 1024;

  const INNER_PX = isXS ? 14 : isSM ? 20 : isMD ? 36 : 48; // Sleek and tight
  const INNER_PY = isXS ? 36 : isSM ? 48 : 72; // Crisp whitespace

  // ── animation refs ───────────────────────────────
  const pulseAnim     = useRef(new Animated.Value(0)).current;
  const fadeLabel     = useRef(new Animated.Value(0)).current;
  const fadeTitle     = useRef(new Animated.Value(0)).current;
  const fadeSub       = useRef(new Animated.Value(0)).current;
  const fadeVisual    = useRef(new Animated.Value(0)).current;
  const fadeWhy       = useRef(new Animated.Value(0)).current;
  const fadeReg1      = useRef(new Animated.Value(0)).current;
  const fadeReg2      = useRef(new Animated.Value(0)).current;
  const fadeReg3      = useRef(new Animated.Value(0)).current;
  const fadeReg4      = useRef(new Animated.Value(0)).current;
  const lineWidth     = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse ring
    Animated.loop(
      Animated.timing(pulseAnim, {
        toValue: 1, duration: 2200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    ).start();

    // Staggered content reveals
    const stagger = (anims: Animated.Value[], delay: number) =>
      Animated.stagger(
        delay,
        anims.map(a =>
          Animated.timing(a, {
            toValue: 1, duration: 620,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          })
        )
      );

    Animated.sequence([
      Animated.delay(200),
      stagger([fadeLabel, fadeTitle, fadeSub], 110),
      Animated.timing(lineWidth, {
        toValue: 1, duration: 700,
        easing: Easing.out(Easing.exp),
        useNativeDriver: false,
      }),
      stagger([fadeVisual, fadeWhy], 80),
      stagger([fadeReg1, fadeReg2, fadeReg3, fadeReg4], 90),
    ]).start();
  }, []);

  // ── derived layout ───────────────────────────────
  const isStack = SW < 960;
  const SECTION_H = isStack ? undefined : SH * 0.85;
  const LEFT_W  = isStack ? '100%' : '44%';
  const RIGHT_W = isStack ? '100%' : '52%';

  const titleSize  = isXS ? 24 : isSM ? 32 : isMD ? 40 : 54;
  const titleLine  = titleSize * 1.15;
  const labelY = fadeLabel.interpolate({ inputRange: [0,1], outputRange: [16,0] });
  const titleY = fadeTitle.interpolate({ inputRange: [0,1], outputRange: [22,0] });
  const subY   = fadeSub.interpolate({ inputRange: [0,1], outputRange: [18,0] });
  const visY   = fadeVisual.interpolate({ inputRange: [0,1], outputRange: [30,0] });
  const whyY   = fadeWhy.interpolate({ inputRange: [0,1], outputRange: [24,0] });
  const lineW  = lineWidth.interpolate({ inputRange: [0,1], outputRange: ['0%', '100%'] });

  const GLOW_SIZE_1 = Math.min(SW * 0.7, 500);
  const GLOW_SIZE_2 = Math.min(SW * 0.6, 400);

  return (
    <View style={[s.root, SECTION_H ? { minHeight: SECTION_H } : {}]}>

      {/* ── ambient background layers ── */}
      <View style={[s.bgGlowTL, { width: GLOW_SIZE_1, height: GLOW_SIZE_1, borderRadius: GLOW_SIZE_1 / 2, top: -GLOW_SIZE_1 * 0.25, left: -GLOW_SIZE_1 * 0.2, pointerEvents: 'none' } as any]} />
      <View style={[s.bgGlowBR, { width: GLOW_SIZE_2, height: GLOW_SIZE_2, borderRadius: GLOW_SIZE_2 / 2, bottom: -GLOW_SIZE_2 * 0.15, right: -GLOW_SIZE_2 * 0.15, pointerEvents: 'none' } as any]} />
      <DiagonalAccent />
      <DotGrid />

      {/* ── inner shell ── */}
      <View style={[s.inner, { paddingHorizontal: INNER_PX }]}>

        {/* ═══ HEADER ═════════════════════════════════════ */}
        <View style={[s.header, { marginTop: INNER_PY }]}>

          {/* eyebrow label */}
          <Animated.View style={{ opacity: fadeLabel, transform: [{ translateY: labelY }] }}>
            <View style={s.eyebrowRow}>
              <View style={s.eyebrowDot} />
              <Text style={s.eyebrowText}>OUR LOCATION</Text>
            </View>
          </Animated.View>

          {/* vertical spacer */}
          <View style={{ height: 12 }} />

          {/* title */}
          <Animated.Text
            style={[
              s.title,
              { fontSize: titleSize, lineHeight: titleLine, opacity: fadeTitle, transform: [{ translateY: titleY }] },
            ]}
          >
            Based in the{' '}
            <Text style={s.titleGold}>Heart of{'\n'}Singapore</Text>
          </Animated.Text>

          <View style={{ height: 14 }} />

          {/* subtitle */}
          <Animated.Text style={[s.subtitle, { fontSize: isSM ? 13.5 : 14.5, opacity: fadeSub, transform: [{ translateY: subY }] }]}>
            Headquartered at Vision Exchange — Singapore's premier{'\n'}
            commercial address in the Jurong Lake District.
          </Animated.Text>

          {/* animated divider line */}
          <View style={{ height: 20 }} />
          <View style={s.dividerTrack}>
            <Animated.View style={[s.dividerFill, { width: lineW }]} />
          </View>
          <View style={{ height: 24 }} />
        </View>

        {/* ═══ CONTENT GRID ════════════════════════════════ */}
        <View style={[s.grid, isStack && s.gridStack, { paddingBottom: INNER_PY }]}>

          {/* ── LEFT: Visual card ───────────────────────── */}
          <Animated.View
            style={[
              s.visualCard,
              { width: LEFT_W, minHeight: isStack ? undefined : 380, opacity: fadeVisual, transform: [{ translateY: visY }] },
              isStack && s.visualCardStack,
            ]}
          >
            {/* inner glow border */}
            <View style={[s.visualGlowBorder, { pointerEvents: 'none' } as any]} />

            {/* corner accent TL */}
            <View style={s.cornerTL} />
            <View style={s.cornerBR} />

            {/* Top content wrapper to structure content beautifully in flex */}
            <View style={{ alignItems: 'center', width: '100%' }}>
              {/* flag + pulse */}
              <View style={s.flagWrap}>
                <PulseRing anim={pulseAnim} />
                <View style={s.flagRing}>
                  <Text style={s.flagEmoji}>🇸🇬</Text>
                </View>
              </View>

              <View style={{ height: 16 }} />
              <Text style={[s.cityName, { fontSize: isSM ? 20 : 26 }]}>Singapore</Text>
              <View style={{ height: 6 }} />
              <Text style={s.districtText}>Jurong Lake District · Vision Exchange</Text>

              {/* coord badge */}
              <View style={{ height: 16 }} />
              <View style={s.coordBadge}>
                <Text style={s.coordText}>1.3521° N, 103.8198° E</Text>
              </View>
            </View>

            {/* Registered Address card in natural flow */}
            <View style={s.addressContainer}>
              <View style={s.addressCard}>
                <View style={s.addressTopLine} />
                <View style={s.addrInner}>
                  <View style={s.addrIconWrap}>
                    <Text style={s.addrIcon}>📍</Text>
                  </View>
                  <View style={s.addrTextCol}>
                    <Text style={s.addrTitle}>Registered Address</Text>
                    <View style={{ height: 4 }} />
                    <Text style={s.addrLine}>2 Venture Drive, #14-22</Text>
                    <Text style={s.addrLine}>Vision Exchange</Text>
                    <Text style={s.addrLine}>Singapore 608526</Text>
                  </View>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* ── RIGHT: Info column ──────────────────────── */}
          <View style={[s.infoCol, { width: RIGHT_W }, isStack && s.infoColStack]}>

            {/* Why Singapore card */}
            <Animated.View
              style={[s.whyCard, { opacity: fadeWhy, transform: [{ translateY: whyY }] }]}
            >
              <View style={s.whyTopAccent} />
              <View style={s.whyInner}>
                <View style={s.whyTagRow}>
                  <View style={s.whyTag}>
                    <Text style={s.whyTagText}>WHY SINGAPORE?</Text>
                  </View>
                </View>
                <View style={{ height: 10 }} />
                <Text style={[s.whyBody, { fontSize: isSM ? 12.5 : 13.5 }]}>
                  Singapore is the{' '}
                  <Text style={{ color: C.goldLt, fontWeight: '700' }}>#1 business hub in Asia</Text>
                  {' '}— ranked by the World Bank for ease of doing business.
                  S&P Group is fully incorporated and compliant under Singapore's robust regulatory framework,
                  giving clients and partners complete confidence.
                </Text>
              </View>
            </Animated.View>

            <View style={{ height: isStack ? 12 : 16 }} />

            {/* Registration grid — Fluid wrap grid */}
            <View style={s.regGrid}>
              <RegPill
                label="REGULATOR"
                value="ACRA Singapore"
                accentColor={C.gold}
                anim={fadeReg1}
              />
              <RegPill
                label="COMPANY TYPE"
                value="Exempt Pvt. Ltd."
                accentColor={C.blue}
                anim={fadeReg2}
              />
              <RegPill
                label="INCORPORATION"
                value="6 Nov 2024"
                accentColor={C.green}
                anim={fadeReg3}
              />
              <RegPill
                label="STATUS"
                value="Live & Active"
                accentColor={C.green}
                anim={fadeReg4}
                isStatus
              />
            </View>

          </View>
        </View>

      </View>
    </View>
  );
}

// ══════════════════════════════════════════════════════
// STYLES
// ══════════════════════════════════════════════════════

const CARD_RADIUS = 12;
const PILL_RADIUS = 10;

const s = StyleSheet.create({
  root: {
    backgroundColor: C.navy,
    overflow: 'hidden',
    position: 'relative',
  },

  bgGlowTL: {
    position: 'absolute',
    backgroundColor: hex(C.gold, 0.05),
  },
  bgGlowBR: {
    position: 'absolute',
    backgroundColor: hex(C.blue, 0.06),
  },

  diagWrap: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    overflow: 'hidden',
  },
  diagBar: {
    position: 'absolute',
    height: 1,
    backgroundColor: hex(C.gold, 0.08),
    transform: [{ rotate: '-15deg' }],
  },

  dotGrid: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    overflow: 'hidden',
  },
  dotRow: {
    flexDirection: 'row',
    height: 18,
  },
  dot: {
    width: 1.5,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: C.muted,
    alignSelf: 'center',
    flex: 1,
  },

  inner: {
    maxWidth: 1300,
    width: '100%',
    alignSelf: 'center',
  },
  innerStack: {},

  header: {
    alignSelf: 'center',
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.gold,
    marginRight: 8,
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
  },

  title: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : (Platform.OS === 'ios' ? 'Georgia' : 'serif'),
    fontWeight: '800',
    color: C.white,
    letterSpacing: -1,
  },
  titleGold: {
    color: C.gold,
  },
  subtitle: {
    color: C.muted,
    lineHeight: 24,
    maxWidth: 520,
  },

  dividerTrack: {
    height: 1,
    backgroundColor: hex(C.white, 0.06),
    width: '100%',
  },
  dividerFill: {
    height: 1,
    backgroundColor: hex(C.gold, 0.4),
  },

  grid: {
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  gridStack: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },

  visualCard: {
    backgroundColor: C.navy3,
    borderWidth: 1,
    borderColor: hex(C.gold, 0.18),
    borderRadius: CARD_RADIUS,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    paddingTop: 32,
    justifyContent: 'space-between',
  },
  visualCardStack: {
    width: '100%',
    minHeight: 280,
  },

  visualGlowBorder: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: hex(C.gold, 0.05),
  },

  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 2,
    backgroundColor: C.gold,
    borderTopLeftRadius: CARD_RADIUS,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 2,
    backgroundColor: hex(C.gold, 0.3),
  },

  flagWrap: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: C.gold,
  },
  flagRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: hex(C.navy2, 0.9),
    borderWidth: 1.5,
    borderColor: hex(C.gold, 0.4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagEmoji: {
    fontSize: 32,
  },

  cityName: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : (Platform.OS === 'ios' ? 'Georgia' : 'serif'),
    fontWeight: '700',
    color: C.white,
    letterSpacing: 0.5,
  },
  districtText: {
    fontSize: 11,
    color: C.muted,
    letterSpacing: 0.5,
  },

  coordBadge: {
    backgroundColor: hex(C.navy2, 0.9),
    borderWidth: 1,
    borderColor: hex(C.gold, 0.2),
    borderRadius: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    width: 180,
  },
  coordText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
    fontSize: 9.5,
    color: hex(C.gold, 0.75),
    letterSpacing: 0.8,
  },

  addressContainer: {
    width: '100%',
    paddingHorizontal: 12,
    paddingBottom: 12,
    marginTop: 20,
  },
  addressCard: {
    backgroundColor: hex(C.gold, 0.05),
    borderWidth: 1,
    borderColor: hex(C.gold, 0.2),
    borderRadius: 10,
    overflow: 'hidden',
  },
  addressTopLine: {
    height: 1.5,
    backgroundColor: hex(C.gold, 0.5),
  },
  addrInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addrIconWrap: {
    width: 32,
    alignItems: 'center',
    height: 72,
    justifyContent: 'flex-start',
    paddingTop: 10,
  },
  addrIcon: {
    fontSize: 14,
  },
  addrTextCol: {
    flex: 1,
    paddingTop: 10,
    paddingBottom: 12,
    paddingRight: 10,
  },
  addrTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    color: C.goldLt,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
  },
  addrLine: {
    fontSize: 12,
    color: C.text,
    lineHeight: 18,
  },

  infoCol: {
    flexDirection: 'column',
  },
  infoColStack: {
    width: '100%',
    marginTop: 16,
  },

  whyCard: {
    backgroundColor: hex(C.white, 0.02),
    borderWidth: 1,
    borderColor: hex(C.white, 0.08),
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
  },
  whyTopAccent: {
    height: 2,
    backgroundColor: C.gold,
  },
  whyInner: {},
  whyTagRow: {
    flexDirection: 'row',
    height: 44,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  whyTag: {
    backgroundColor: hex(C.gold, 0.1),
    borderWidth: 1,
    borderColor: hex(C.gold, 0.2),
    borderRadius: 4,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  whyTagText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
    fontSize: 9,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  whyBody: {
    color: C.muted,
    lineHeight: 24,
    paddingHorizontal: 16,
    paddingBottom: 18,
  },

  regGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  regPill: {
    borderWidth: 1,
    borderRadius: PILL_RADIUS,
    overflow: 'hidden',
  },
  pillAccentLine: {
    height: 2,
    width: '35%',
    borderRadius: 1,
    alignSelf: 'flex-start',
  },
  pillLabel: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    lineHeight: 28,
    paddingHorizontal: 12,
  },
  pillValue: {
    fontWeight: '700',
    color: C.text,
    lineHeight: 18,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusDotSpacer: {
    width: 5,
  },
});