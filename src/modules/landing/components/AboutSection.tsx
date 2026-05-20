import React from 'react';
import { View, Text, StyleSheet, Platform, Animated, Dimensions } from 'react-native';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { Section, Container } from '@/shared/components/Layout';
import { SectionHeader } from '@/shared/components';

// ─── Fonts ────────────────────────────────────────────────────────────────────
const mono: any  = Platform.OS === 'web' ? "'JetBrains Mono', monospace"          : 'monospace';
const serif: any = Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif';
const sans: any  = Platform.OS === 'web' ? "'DM Sans', system-ui, sans-serif"     : undefined;

// ─── Colors ───────────────────────────────────────────────────────────────────
const colors = {
  gold:     '#C9A227',
  goldLt:   '#E8BE4A',
  goldDk:   '#A07A10',
  goldGlow: 'rgba(201,162,39,0.22)',
  navy:     '#07101F',
  navy2:    '#0C1A30',
  navy3:    '#112040',
  blue:     '#1A3A6B',
  text:     '#DDE6F5',
  muted:    '#6E90B8',
  white:    '#FFFFFF',
};

// ─── Fluid breakpoint ─────────────────────────────────────────────────────────
function useBreakpoint() {
  const [w, setW] = React.useState(Dimensions.get('window').width);
  React.useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setW(window.width));
    return () => sub?.remove?.();
  }, []);
  if (w < 375)  return { bp: 'xxs' as const, w };
  if (w < 480)  return { bp: 'xs' as const, w };
  if (w < 640)  return { bp: 'sm' as const, w };
  if (w < 768)  return { bp: 'md' as const, w };
  if (w < 1024) return { bp: 'lg' as const, w };
  if (w < 1280) return { bp: 'xl' as const, w };
  return { bp: 'xxl' as const, w };
}

// Fluid clamp function
function clamp(min: number, max: number, w: number, minW = 375, maxW = 1440) {
  const ratio = (Math.max(minW, Math.min(maxW, w)) - minW) / (maxW - minW);
  return min + (max - min) * ratio;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AboutSection() {
  const responsive = useResponsive();
  const { bp, w } = useBreakpoint();

  // Reveal animations
  const headerReveal = useScrollReveal({ direction: 'up', delay: 0,   distance: 32 });
  const cardReveal   = useScrollReveal({ direction: 'up', delay: 150, distance: 36 });
  const storyReveal  = useScrollReveal({ direction: 'up', delay: 300, distance: 36 });

  // ── Fluid scaling ──────────────────────────────────────────────────────────
  const layout = {
    // Container width percentages (no fixed padding)
    containerW: clamp(92, 96, w, 375, 1440),
    maxW: clamp(1120, 1360, w, 768, 1920),
    
    // Typography
    heroTitle: clamp(26, 42, w),
    cardTitle: clamp(20, 28, w),
    statNum: clamp(28, 48, w),
    body: clamp(14, 16, w),
    label: clamp(9, 10.5, w),
    
    // Structural rhythm (using % and vw units)
    sectionGap: `${clamp(5, 8, w)}%`,
    cardGap: `${clamp(4, 7, w)}%`,
    blockGap: `${clamp(3, 5, w)}%`,
    
    // Grid cols
    cols: bp === 'xxs' || bp === 'xs' || bp === 'sm' ? 1 : bp === 'md' ? 1 : 2,
    
    // Card internals (percentage-based)
    cardPadScale: clamp(5.5, 7, w), // % of card width
  };

  return (
    <Section variant="alt" spaced>
      {/* ── Header ── */}
      <Animated.View
        ref={headerReveal.ref}
        style={[headerReveal.animatedStyle, { marginBottom: `${clamp(2, 4, w)}%` }]}
      >
        <SectionHeader
          label="OUR COMPANY"
          title="Building "
          titleHighlight="Singapore's Future Together"
          align="left"
          maxWidth={640}
        />
      </Animated.View>

      {/* ── Content Grid ── */}
      <View
        style={[
          styles.grid,
          {
            width: `${layout.containerW}%`,
            maxWidth: layout.maxW,
            flexDirection: layout.cols === 1 ? 'column' : 'row',
            gap: layout.cols === 1 ? clamp(32, 56, w) : clamp(40, 72, w),
          },
        ]}
      >
        {/* ════ Company Card ════ */}
        <Animated.View
          ref={cardReveal.ref}
          style={[
            styles.companyCard,
            cardReveal.animatedStyle,
            layout.cols === 1 
              ? { width: '100%', maxWidth: 680 } 
              : { flex: 1, minWidth: 0 },
          ]}
        >
          {/* Gradient backdrop */}
          <View style={styles.cardGradient} />
          
          {/* Top accent line */}
          <View style={[styles.cardTopAccent, { width: `${clamp(20, 35, w)}%` }]} />

          {/* Logo with animated glow */}
          <View style={[styles.logo, { width: clamp(54, 68, w), height: clamp(54, 68, w) }]}>
            <Text style={[styles.logoText, { fontSize: clamp(20, 26, w) }]}>S&P</Text>
            <View style={styles.logoRing} />
            <View style={styles.logoGlow} />
          </View>

          <Text style={[styles.companyName, { fontSize: layout.cardTitle, lineHeight: layout.cardTitle * 1.18 }]}>
            S&P Group of Companies
          </Text>
          <Text style={[styles.companyType, { fontSize: layout.label }]}>
            General Contracting & Management Consultancy
          </Text>

          {/* Divider with gradient */}
          <View style={[styles.divider, { marginVertical: `${clamp(4, 6, w)}%` }]}>
            <View style={styles.dividerGlow} />
          </View>

          <Text style={[styles.description, { 
            fontSize: layout.body, 
            lineHeight: layout.body * 1.7,
            marginBottom: `${clamp(4, 6, w)}%`,
          }]}>
            Incorporated in November 2024, S&P Group is a Singapore-registered enterprise
            committed to delivering excellence in general contracting and management
            consultancy. Headquartered at Vision Exchange, we serve clients across
            residential, commercial, and industrial sectors.
          </Text>

          {/* Info tiles grid */}
          <View
            style={[
              styles.infoGrid,
              { 
                flexDirection: bp === 'xxs' ? 'column' : 'row',
                gap: clamp(12, 18, w),
                marginTop: `${clamp(1, 3, w)}%`,
              },
            ]}
          >
            <InfoTile label="Registration" value="ACRA Registered" sub="Singapore Entity" size={layout} />
            <InfoTile label="Established"  value="November 2024"   sub="Singapore"        size={layout} />
          </View>
        </Animated.View>

        {/* ════ Story Card ════ */}
        <Animated.View
          ref={storyReveal.ref}
          style={[
            styles.storyCard,
            storyReveal.animatedStyle,
            layout.cols === 1 
              ? { width: '100%', maxWidth: 680 } 
              : { flex: 1, minWidth: 0 },
          ]}
        >
          {/* Multi-layer orb system */}
          <View style={styles.storyOrb1} />
          <View style={styles.storyOrb2} />
          <View style={styles.storyMesh} />

          {/* Badge */}
          <View style={[styles.storyBadge, { gap: clamp(6, 8, w) }]}>
            <View style={[styles.storyBadgeDot, { width: clamp(4, 6, w), height: clamp(4, 6, w) }]} />
            <Text style={[styles.storyBadgeText, { fontSize: layout.label }]}>OUR STORY</Text>
          </View>

          <Text
            style={[
              styles.storyTitle,
              { 
                fontSize: layout.heroTitle, 
                lineHeight: layout.heroTitle * 1.15,
                marginBottom: `${clamp(3, 5, w)}%`,
              },
            ]}
          >
            From Vision to <Text style={styles.storyTitleEm}>Reality</Text>
          </Text>

          <Text style={[styles.storyText, { 
            fontSize: layout.body, 
            lineHeight: layout.body * 1.7,
            marginBottom: `${clamp(2.5, 4, w)}%`,
          }]}>
            Founded with a clear mission—to build with integrity, consult with expertise,
            and deliver with precision. S&P Group brings together seasoned professionals
            in construction and business advisory, creating a synergistic platform for
            comprehensive project delivery.
          </Text>

          <Text style={[styles.storyText, { 
            fontSize: layout.body, 
            lineHeight: layout.body * 1.7,
            marginBottom: `${clamp(4, 6, w)}%`,
          }]}>
            Our dual competency in physical construction and strategic consultancy allows us
            to offer end-to-end solutions—from ground-breaking projects to organizational
            transformation.
          </Text>

          {/* Stats row */}
          <View style={[styles.storyStats, { 
            marginTop: `${clamp(4, 6, w)}%`,
            paddingTop: `${clamp(3.5, 5, w)}%`,
          }]}>
            <StoryStat num="2"    label="Core Divisions"   size={layout.statNum} labelSize={layout.label} />
            <View style={[styles.storyStatDivider, { height: clamp(32, 44, w) }]} />
            <StoryStat num="SG"   label="Singapore Based"  size={layout.statNum} labelSize={layout.label} />
            <View style={[styles.storyStatDivider, { height: clamp(32, 44, w) }]} />
            <StoryStat num="2024" label="Established"      size={layout.statNum} labelSize={layout.label} />
          </View>
        </Animated.View>
      </View>
    </Section>
  );
}

// ─── InfoTile ─────────────────────────────────────────────────────────────────
function InfoTile({ label, value, sub, size }: any) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoItemGlow} />
      <View style={[styles.infoItemAccent, { width: `${clamp(25, 40, size.w)}%` }]} />
      <Text style={[styles.infoLabel, { fontSize: size.label }]}>{label}</Text>
      <Text style={[styles.infoValue, { fontSize: clamp(15, 19, size.w) }]}>{value}</Text>
      <Text style={[styles.infoSub, { fontSize: clamp(10, 11.5, size.w) }]}>{sub}</Text>
    </View>
  );
}

// ─── StoryStat ────────────────────────────────────────────────────────────────
function StoryStat({ num, label, size, labelSize }: any) {
  return (
    <View style={styles.storyStat}>
      <Text style={[styles.storyStatNum, { fontSize: size, lineHeight: size * 1.08 }]}>
        {num}
      </Text>
      <Text style={[styles.storyStatLabel, { fontSize: labelSize }]}>{label}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  grid: {
    alignSelf: 'center',
    alignItems: 'stretch',
  },

  // ── Company card ──────────────────────────────────────────────────────────
  companyCard: {
    backgroundColor: 'rgba(7,16,31,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.18)',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    paddingHorizontal: '6%',
    paddingVertical: '7%',
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(20px)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(201,162,39,0.1) inset',
    }),
  } as any,
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: Platform.OS === 'web' 
      ? 'radial-gradient(circle at 20% 30%, rgba(201,162,39,0.06) 0%, transparent 60%)'
      : undefined,
    pointerEvents: 'none',
  } as any,
  cardTopAccent: {
    position: 'absolute',
    top: 0,
    left: '8%',
    height: 2,
    backgroundColor: colors.gold,
    opacity: 0.5,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 0 12px rgba(201,162,39,0.6)',
    }),
  } as any,
  logo: {
    borderRadius: 14,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '2%',
    position: 'relative',
    alignSelf: 'flex-start',
    ...Platform.select({
      web: {
        boxShadow: '0 6px 28px rgba(201,162,39,0.45), 0 0 60px rgba(201,162,39,0.15)',
      },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.45,
        shadowRadius: 28,
      },
    }),
  } as any,
  logoRing: {
    position: 'absolute',
    inset: -2,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  } as any,
  logoGlow: {
    position: 'absolute',
    inset: -8,
    borderRadius: 20,
    backgroundColor: 'rgba(201,162,39,0.2)',
    ...(Platform.OS === 'web' && { filter: 'blur(8px)' }),
  } as any,
  logoText: {
    fontFamily: serif,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: -0.8,
    zIndex: 1,
  },
  companyName: {
    fontFamily: serif,
    fontWeight: '700',
    color: colors.white,
    marginBottom: '1.5%',
    letterSpacing: 0.2,
  },
  companyType: {
    fontFamily: mono,
    color: colors.muted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    position: 'relative',
    backgroundColor: 'rgba(201,162,39,0.15)',
  },
  dividerGlow: {
    position: 'absolute',
    left: '10%',
    right: '10%',
    height: 1,
    backgroundColor: colors.gold,
    opacity: 0.3,
    ...(Platform.OS === 'web' && { filter: 'blur(4px)' }),
  } as any,
  description: {
    fontFamily: sans,
    color: colors.text,
    fontWeight: '400',
  },
  infoGrid: {
    width: '100%',
  },
  infoItem: {
    flex: 1,
    minWidth: 0,
    backgroundColor: 'rgba(201,162,39,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.15)',
    borderRadius: 12,
    paddingHorizontal: '5%',
    paddingVertical: '6%',
    position: 'relative',
    overflow: 'hidden',
  },
  infoItemGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundImage: Platform.OS === 'web'
      ? 'linear-gradient(180deg, rgba(201,162,39,0.08) 0%, transparent 100%)'
      : undefined,
    pointerEvents: 'none',
  } as any,
  infoItemAccent: {
    position: 'absolute',
    top: 0,
    left: '10%',
    height: 1.5,
    backgroundColor: colors.gold,
    opacity: 0.4,
  },
  infoLabel: {
    fontFamily: mono,
    color: colors.muted,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    marginBottom: '3%',
    fontWeight: '600',
  },
  infoValue: {
    fontFamily: serif,
    fontWeight: '700',
    color: colors.white,
    marginBottom: '1%',
  },
  infoSub: {
    fontFamily: mono,
    color: colors.muted,
    letterSpacing: 0.4,
  },

  // ── Story card ────────────────────────────────────────────────────────────
  storyCard: {
    backgroundColor: 'rgba(201,162,39,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.2)',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    paddingHorizontal: '6%',
    paddingVertical: '7%',
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(24px)',
      boxShadow: '0 12px 40px rgba(201,162,39,0.12), 0 0 0 1px rgba(201,162,39,0.15) inset',
    }),
  } as any,
  storyOrb1: {
    position: 'absolute',
    width: '65%',
    aspectRatio: 1,
    borderRadius: 9999,
    backgroundColor: 'rgba(201,162,39,0.06)',
    top: '-5%',
    right: '-20%',
    pointerEvents: 'none',
    ...(Platform.OS === 'web' && { filter: 'blur(40px)' }),
  } as any,
  storyOrb2: {
    position: 'absolute',
    width: '45%',
    aspectRatio: 1,
    borderRadius: 9999,
    backgroundColor: 'rgba(201,162,39,0.08)',
    bottom: '-5%',
    left: '-15%',
    pointerEvents: 'none',
    ...(Platform.OS === 'web' && { filter: 'blur(30px)' }),
  } as any,
  storyMesh: {
    position: 'absolute',
    inset: 0,
    backgroundImage: Platform.OS === 'web'
      ? 'radial-gradient(circle at 70% 20%, rgba(201,162,39,0.1) 0%, transparent 50%)'
      : undefined,
    pointerEvents: 'none',
  } as any,
  storyBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(201,162,39,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.25)',
    paddingHorizontal: '3%',
    paddingVertical: '1.5%',
    borderRadius: 8,
    marginBottom: '3%',
    ...(Platform.OS === 'web' && {
      boxShadow: '0 0 20px rgba(201,162,39,0.15)',
    }),
  } as any,
  storyBadgeDot: {
    borderRadius: 999,
    backgroundColor: colors.gold,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 0 8px rgba(201,162,39,0.8)',
    }),
  } as any,
  storyBadgeText: {
    fontFamily: mono,
    color: colors.gold,
    letterSpacing: 2,
    fontWeight: '700',
  },
  storyTitle: {
    fontFamily: serif,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -0.5,
  },
  storyTitleEm: {
    color: colors.gold,
    fontStyle: 'italic',
    ...(Platform.OS === 'web' && {
      textShadow: '0 0 30px rgba(201,162,39,0.4)',
    }),
  } as any,
  storyText: {
    fontFamily: sans,
    color: colors.text,
    fontWeight: '400',
  },
  storyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: 'rgba(201,162,39,0.18)',
    justifyContent: 'space-evenly',
    position: 'relative',
  },
  storyStat: {
    alignItems: 'center',
    flex: 1,
    gap: '8%',
  },
  storyStatNum: {
    fontFamily: serif,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: -1,
    ...(Platform.OS === 'web' && {
      textShadow: '0 0 24px rgba(201,162,39,0.5)',
    }),
  } as any,
  storyStatLabel: {
    fontFamily: mono,
    color: colors.muted,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    textAlign: 'center',
    fontWeight: '600',
  },
  storyStatDivider: {
    width: 1,
    backgroundColor: 'rgba(201,162,39,0.2)',
  },
});