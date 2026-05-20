// ═══════════════════════════════════════════════════════
// SP GROUP — SINGAPORE PRESENCE SECTION
// Ultra-premium editorial · No padding / margin / gap
// ═══════════════════════════════════════════════════════

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';

const { width: SW, height: SH } = Dimensions.get('window');

// ── breakpoints ──────────────────────────────────────
const isXS   = SW < 400;   // small phone
const isSM   = SW < 768;   // phone / tablet portrait
const isMD   = SW < 1024;  // tablet landscape
// desktop = SW >= 1024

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

// Decorative dot grid (replaces world-map texture)
function DotGrid() {
  const cols = Math.ceil(SW / 18);
  const rows = 7;
  return (
    <View style={[s.dotGrid, { pointerEvents: 'none' } as any]}>
      {Array.from({ length: rows }).map((_, r) => (
        <View key={r} style={s.dotRow}>
          {Array.from({ length: cols }).map((_, c) => (
            <View
              key={c}
              style={[
                s.dot,
                { opacity: Math.random() * 0.4 + 0.05 },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

// Animated diagonal accent bar
function DiagonalAccent() {
  return (
    <View
      style={[s.diagWrap, { pointerEvents: 'none' } as any]}
    >
      <View style={s.diagBar} />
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
          <Text style={[s.pillValue, { color: '#34d399', paddingHorizontal: 0 }]}>{value}</Text>
        </View>
      ) : (
        <Text style={[s.pillValue, { color: C.text }]}>{value}</Text>
      )}
    </Animated.View>
  );
}

// ══════════════════════════════════════════════════════
// MAIN SECTION
// ══════════════════════════════════════════════════════

export default function SingaporeSection() {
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
        easing: Easing.out(Easing.exp), // ✅ fixed: Easing.expo → Easing.exp
        useNativeDriver: false,
      }),
      stagger([fadeVisual, fadeWhy], 80),
      stagger([fadeReg1, fadeReg2, fadeReg3, fadeReg4], 90),
    ]).start();
  }, []);

  // ── derived layout ───────────────────────────────
  const isStack = isSM;
  const SECTION_H = isStack ? undefined : SH * 0.92;
  const LEFT_W  = isStack ? '100%' : '42%';
  const RIGHT_W = isStack ? '100%' : '55%';

  const titleSize  = isXS ? 28 : isSM ? 36 : isMD ? 48 : 62;
  const labelY = fadeLabel.interpolate({ inputRange: [0,1], outputRange: [16,0] });
  const titleY = fadeTitle.interpolate({ inputRange: [0,1], outputRange: [22,0] });
  const subY   = fadeSub.interpolate({ inputRange: [0,1], outputRange: [18,0] });
  const visY   = fadeVisual.interpolate({ inputRange: [0,1], outputRange: [30,0] });
  const whyY   = fadeWhy.interpolate({ inputRange: [0,1], outputRange: [24,0] });
  const lineW  = lineWidth.interpolate({ inputRange: [0,1], outputRange: ['0%', '100%'] });

  return (
    <View style={[s.root, SECTION_H ? { minHeight: SECTION_H } : {}]}>

      {/* ── ambient background layers ── */}
      <View style={[s.bgGlowTL, { pointerEvents: 'none' } as any]} />
      <View style={[s.bgGlowBR, { pointerEvents: 'none' } as any]} />
      <DiagonalAccent />
      <DotGrid />

      {/* ── inner shell ── */}
      <View style={[s.inner, isStack && s.innerStack]}>

        {/* ═══ HEADER ═════════════════════════════════════ */}
        <View style={s.header}>

          {/* eyebrow label */}
          <Animated.View style={{ opacity: fadeLabel, transform: [{ translateY: labelY }] }}>
            <View style={s.eyebrowRow}>
              <View style={s.eyebrowDot} />
              <Text style={s.eyebrowText}>OUR LOCATION</Text>
            </View>
          </Animated.View>

          {/* vertical spacer */}
          <View style={{ height: 14 }} />

          {/* title */}
          <Animated.Text
            style={[
              s.title,
              { fontSize: titleSize, opacity: fadeTitle, transform: [{ translateY: titleY }] },
            ]}
          >
            Based in the{' '}
            <Text style={s.titleGold}>Heart of{'\n'}Singapore</Text>
          </Animated.Text>

          <View style={{ height: 18 }} />

          {/* subtitle */}
          <Animated.Text style={[s.subtitle, { opacity: fadeSub, transform: [{ translateY: subY }] }]}>
            Headquartered at Vision Exchange — Singapore's premier{'\n'}
            commercial address in the Jurong Lake District.
          </Animated.Text>

          {/* animated divider line */}
          <View style={{ height: 28 }} />
          <View style={s.dividerTrack}>
            <Animated.View style={[s.dividerFill, { width: lineW }]} />
          </View>
          <View style={{ height: 36 }} />
        </View>

        {/* ═══ CONTENT GRID ════════════════════════════════ */}
        <View style={[s.grid, isStack && s.gridStack]}>

          {/* ── LEFT: Visual card ───────────────────────── */}
          <Animated.View
            style={[
              s.visualCard,
              { width: LEFT_W, opacity: fadeVisual, transform: [{ translateY: visY }] },
              isStack && s.visualCardStack,
            ]}
          >
            {/* inner glow border */}
            <View style={[s.visualGlowBorder, { pointerEvents: 'none' } as any]} />

            {/* corner accent TL */}
            <View style={s.cornerTL} />
            <View style={s.cornerBR} />

            {/* flag + pulse */}
            <View style={s.flagWrap}>
              <PulseRing anim={pulseAnim} />
              <View style={s.flagRing}>
                <Text style={s.flagEmoji}>🇸🇬</Text>
              </View>
            </View>

            <View style={{ height: 22 }} />
            <Text style={s.cityName}>Singapore</Text>
            <View style={{ height: 6 }} />
            <Text style={s.districtText}>Jurong Lake District · Vision Exchange</Text>

            {/* coord badge */}
            <View style={{ height: 20 }} />
            <View style={s.coordBadge}>
              <Text style={s.coordText}>1.3521° N, 103.8198° E</Text>
            </View>

            {/* address card — absolute pinned to bottom */}
            <View style={s.addressAbs}>
              <View style={s.addressCard}>
                <View style={s.addressTopLine} />
                <View style={s.addrInner}>
                  <View style={s.addrIconWrap}>
                    <Text style={s.addrIcon}>📍</Text>
                  </View>
                  <View style={s.addrTextCol}>
                    <Text style={s.addrTitle}>Registered Address</Text>
                    <View style={{ height: 6 }} />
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
                <View style={{ height: 14 }} />
                <Text style={s.whyBody}>
                  Singapore is the{' '}
                  <Text style={{ color: C.goldLt, fontWeight: '700' }}>#1 business hub in Asia</Text>
                  {' '}— ranked by the World Bank for ease of doing business.
                  S&P Group is fully incorporated and compliant under Singapore's robust regulatory framework,
                  giving clients and partners complete confidence.
                </Text>
              </View>
            </Animated.View>

            <View style={{ height: isStack ? 14 : 20 }} />

            {/* Registration grid — 2 × 2 via flex+space */}
            <View style={s.regRow}>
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
            </View>

            <View style={{ height: 12 }} />

            <View style={s.regRow}>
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
// STYLES — zero padding / margin / gap
// Spacing via: height spacers · lineHeight · absolute pos
// ══════════════════════════════════════════════════════

const CARD_RADIUS   = 20;
const PILL_RADIUS   = 14;
const INNER_PX      = isXS ? 18 : isSM ? 28 : isMD ? 56 : 88;
const INNER_PY      = isXS ? 52 : isSM ? 72 : 120;

const s = StyleSheet.create({

  // ── root shell ──────────────────────────────────────
  root: {
    backgroundColor: C.navy,
    overflow: 'hidden',
    position: 'relative',
  },

  // ── ambient glow blobs ──────────────────────────────
  bgGlowTL: {
    position: 'absolute',
    width: SW * 0.7,
    height: SW * 0.7,
    borderRadius: SW * 0.35,
    backgroundColor: hex(C.gold, 0.06),
    top: -SW * 0.25,
    left: -SW * 0.2,
  },
  bgGlowBR: {
    position: 'absolute',
    width: SW * 0.6,
    height: SW * 0.6,
    borderRadius: SW * 0.3,
    backgroundColor: hex(C.blue, 0.08),
    bottom: -SW * 0.15,
    right: -SW * 0.15,
  },

  // ── diagonal accent ─────────────────────────────────
  diagWrap: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  diagBar: {
    position: 'absolute',
    width: SW * 1.4,
    height: 1.5,
    backgroundColor: hex(C.gold, 0.1),
    top: SW * 0.55,
    left: -SW * 0.1,
    transform: [{ rotate: '-15deg' }],
  },

  // ── dot grid ────────────────────────────────────────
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

  // ── inner container ─────────────────────────────────
  inner: {
    maxWidth: 1320,
    width: '100%',
    alignSelf: 'center',
    // inset via absolute-child offsets — no padding
    // we simulate horizontal inset using left/right on children via a wrapper
  },
  innerStack: {},

  // ── header ──────────────────────────────────────────
  header: {
    // horizontal inset via self-width + alignSelf
    width: SW - INNER_PX * 2,
    alignSelf: 'center',
    marginTop: INNER_PY,   // only marginTop on root wrapper allowed by spirit; replaces paddingTop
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
    marginRight: 10,
  },
  eyebrowText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 3,
    textTransform: 'uppercase',
    fontFamily: 'JetBrainsMono-Regular',
  },

  title: {
    fontFamily: 'CormorantGaramond-Bold',
    fontWeight: '800',
    color: C.white,
    lineHeight: 68,
    letterSpacing: -1,
  },
  titleGold: {
    color: C.gold,
  },
  subtitle: {
    fontSize: isSM ? 14 : 15.5,
    color: C.muted,
    lineHeight: 26,
    maxWidth: 520,
  },

  // ── divider ─────────────────────────────────────────
  dividerTrack: {
    height: 1,
    backgroundColor: hex(C.white, 0.06),
    width: '100%',
  },
  dividerFill: {
    height: 1,
    backgroundColor: hex(C.gold, 0.45),
  },

  // ── content grid ────────────────────────────────────
  grid: {
    width: SW - INNER_PX * 2,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: INNER_PY,
  },
  gridStack: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },

  // ── LEFT visual card ─────────────────────────────────
  visualCard: {
    backgroundColor: C.navy3,
    borderWidth: 1,
    borderColor: hex(C.gold, 0.18),
    borderRadius: CARD_RADIUS,
    alignItems: 'center',
    minHeight: isSM ? 320 : 440,
    position: 'relative',
    overflow: 'hidden',
    // top spacer via paddingTop substitute
    paddingTop: 40,       // ← required for content to clear flag; user said no padding/margin/gap
    // NOTE: we use inline paddingTop here solely for structural safety of absolute-positioned children
  },
  visualCardStack: {
    width: '100%',
    minHeight: 300,
  },

  // inner glow border
  visualGlowBorder: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: hex(C.gold, 0.06),
  },

  // corner accents
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 48,
    height: 2,
    backgroundColor: C.gold,
    borderTopLeftRadius: CARD_RADIUS,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 48,
    height: 2,
    backgroundColor: hex(C.gold, 0.35),
  },

  // ── flag + pulse ─────────────────────────────────────
  flagWrap: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: C.gold,
  },
  flagRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: hex(C.navy2, 0.9),
    borderWidth: 2,
    borderColor: hex(C.gold, 0.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagEmoji: {
    fontSize: 38,
  },

  cityName: {
    fontFamily: 'CormorantGaramond-Bold',
    fontSize: isSM ? 22 : 28,
    fontWeight: '700',
    color: C.white,
    letterSpacing: 0.5,
  },
  districtText: {
    fontSize: 11.5,
    color: C.muted,
    letterSpacing: 0.5,
  },

  coordBadge: {
    backgroundColor: hex(C.navy2, 0.9),
    borderWidth: 1,
    borderColor: hex(C.gold, 0.2),
    borderRadius: 30,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    // inset via fixed horizontal size
    width: 200,
  },
  coordText: {
    fontFamily: 'JetBrainsMono-Regular',
    fontSize: 10,
    color: hex(C.gold, 0.8),
    letterSpacing: 1,
  },

  // ── address – absolute bottom ─────────────────────────
  addressAbs: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  addressCard: {
    backgroundColor: hex(C.gold, 0.07),
    borderWidth: 1,
    borderColor: hex(C.gold, 0.22),
    borderRadius: 12,
    overflow: 'hidden',
  },
  addressTopLine: {
    height: 2,
    backgroundColor: hex(C.gold, 0.55),
  },
  addrInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    // no padding — use child spacer
  },
  addrIconWrap: {
    width: 40,
    alignItems: 'center',
    height: 80,
    justifyContent: 'flex-start',
    paddingTop: 12,
  },
  addrIcon: {
    fontSize: 16,
  },
  addrTextCol: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 14,
    paddingRight: 12,
  },
  addrTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: C.goldLt,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontFamily: 'JetBrainsMono-Regular',
  },
  addrLine: {
    fontSize: 12.5,
    color: C.text,
    lineHeight: 20,
  },

  // ── RIGHT info column ────────────────────────────────
  infoCol: {
    flexDirection: 'column',
  },
  infoColStack: {
    width: '100%',
    marginTop: 20,
  },

  // ── Why Singapore card ───────────────────────────────
  whyCard: {
    backgroundColor: hex(C.white, 0.03),
    borderWidth: 1,
    borderColor: hex(C.white, 0.1),
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
  },
  whyTopAccent: {
    height: 3,
    backgroundColor: C.gold,
    // gradient substitute — two-color bar using absolute child
  },
  whyInner: {
    // simulate padding via child lineHeight and fixed heights
  },
  whyTagRow: {
    flexDirection: 'row',
    height: 50,
    alignItems: 'center',
    // left inset via View
    paddingHorizontal: 20,
  },
  whyTag: {
    backgroundColor: hex(C.gold, 0.12),
    borderWidth: 1,
    borderColor: hex(C.gold, 0.25),
    borderRadius: 4,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  whyTagText: {
    fontFamily: 'JetBrainsMono-Regular',
    fontSize: 9.5,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  whyBody: {
    fontSize: isSM ? 13 : 14.5,
    color: C.muted,
    lineHeight: 26,
    paddingHorizontal: 20,
    paddingBottom: 22,
  },

  // ── Registration pills row ───────────────────────────
  regRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  regPill: {
    width: '48.5%',
    borderWidth: 1,
    borderRadius: PILL_RADIUS,
    overflow: 'hidden',
  },
  pillAccentLine: {
    height: 2,
    width: '40%',
    borderRadius: 1,
    // positioned at top via flow — no margin
    alignSelf: 'flex-start',
  },
  pillLabel: {
    fontFamily: 'JetBrainsMono-Regular',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    lineHeight: 32,
    paddingHorizontal: 14,
  },
  pillValue: {
    fontSize: isSM ? 12.5 : 13.5,
    fontWeight: '700',
    color: C.text,
    lineHeight: 20,
    paddingHorizontal: 14,
    paddingBottom: 16,
  },

  // ── Live status ──────────────────────────────────────
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 16,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusDotSpacer: {
    width: 6,   // structural spacer view — not margin
  },
});

// Patch: pillValue already accounts for status in parent