import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  useFadeIn,
  useSlideUp,
  useSlideInLeft,
  useScaleIn,
  usePulse,
  useSlideInRight,
} from '@/shared/hooks/useAnimations';
import { useResponsive } from '@/shared/hooks/useResponsive';
import ParticleAnimation from './ParticleAnimation';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

// ─── Design Tokens ────────────────────────────────────────────────────────────
const colors = {
  gold: '#C9A227',
  goldLt: '#E8BE4A',
  goldDk: '#A07A10',
  goldGlow: 'rgba(201,162,39,0.22)',
  navy: '#07101F',
  navy2: '#0C1A30',
  navy3: '#112040',
  blue: '#1A3A6B',
  text: '#DDE6F5',
  muted: '#6E90B8',
  white: '#FFFFFF',
};

// ─── Breakpoints ──────────────────────────────────────────────────────────────
// xs  < 480
// sm  480–767
// md  768–1023
// lg  1024–1279
// xl  1280+

function useBreakpoint() {
  const [bp, setBp] = React.useState(() => {
    const w = Dimensions.get('window').width;
    return classify(w);
  });

  React.useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      setBp(classify(window.width));
    });
    return () => sub?.remove?.();
  }, []);

  return bp;
}

function classify(w: number) {
  if (w < 480) return 'xs';
  if (w < 768) return 'sm';
  if (w < 1024) return 'md';
  if (w < 1280) return 'lg';
  return 'xl';
}

// Fluid scale helpers
function fs(xs: number, xl: number, w = SCREEN_W) {
  const min = 480, max = 1280;
  const clamped = Math.max(min, Math.min(max, w));
  return xs + ((xl - xs) * (clamped - min)) / (max - min);
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function HeroSection({
  scrollY,
  onNavigateToSection,
}: {
  scrollY?: Animated.Value;
  onNavigateToSection?: (id: string) => void;
}) {
  const router = useRouter();
  const responsive = useResponsive();
  const bp = useBreakpoint();
  const [screenW, setScreenW] = React.useState(Dimensions.get('window').width);

  React.useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) =>
      setScreenW(window.width)
    );
    return () => sub?.remove?.();
  }, []);

  const isMobile = bp === 'xs' || bp === 'sm';
  const isTablet = bp === 'md';
  const isDesktop = bp === 'lg' || bp === 'xl';
  const isXL = bp === 'xl';

  // ── Parallax / scroll animations (unchanged logic) ─────────────────────────
  const parallaxOffset = scrollY
    ? scrollY.interpolate({ inputRange: [0, 500], outputRange: [0, -150], extrapolate: 'clamp' })
    : new Animated.Value(0);

  const fadeOut = scrollY
    ? scrollY.interpolate({ inputRange: [0, 400], outputRange: [1, 0], extrapolate: 'clamp' })
    : new Animated.Value(1);

  const scaleUp = scrollY
    ? scrollY.interpolate({ inputRange: [0, 300], outputRange: [1, 1.05], extrapolate: 'clamp' })
    : new Animated.Value(1);

  // ── Entry animations (unchanged hooks) ────────────────────────────────────
  const badgeAnim = useFadeIn(600, 200);
  const titleAnim = useSlideUp(800, 400);
  const subtitleAnim = useFadeIn(800, 600);
  const buttonsAnim = useSlideUp(700, 800);
  const statsAnim = useFadeIn(800, 1000);
  const cardsAnim = useSlideInRight(800, 600);
  const pulseAnim = usePulse();

  // ── Advanced stagger per card (additive on top of existing cardsAnim) ──────
  const card1 = useFadeIn(600, 650);
  const card2 = useFadeIn(600, 780);
  const card3 = useFadeIn(600, 910);
  const ctaCard = useScaleIn(700, 1050);

  // ── Fluid type scale ───────────────────────────────────────────────────────
  const titleSize = fs(32, 68, screenW);
  const subtitleSize = fs(13, 17, screenW);
  const statNumSize = fs(28, 44, screenW);
  const statLabelSize = fs(9, 11, screenW);

  // ── Layout values ─────────────────────────────────────────────────────────
  const hPad = isMobile ? 18 : isTablet ? 28 : isDesktop ? 48 : 64;
  const contentGap = isMobile ? 32 : isTablet ? 40 : 72;
  const cardGap = isMobile ? 10 : 12;

  return (
    <Animated.View style={[styles.container, { opacity: fadeOut }]}>
      {/* ── Parallax orbs ── */}
      <Animated.View
        style={[styles.bgOrb1, { transform: [{ translateY: parallaxOffset }] }]}
      />
      <Animated.View
        style={[
          styles.bgOrb2,
          { transform: [{ translateY: Animated.multiply(parallaxOffset, new Animated.Value(0.6)) }] },
        ]}
      />
      <Animated.View
        style={[
          styles.bgOrb3,
          { transform: [{ translateY: Animated.multiply(parallaxOffset, new Animated.Value(0.3)) }] },
        ]}
      />

      {/* ── Decorative grid lines (web only) ── */}
      {isWeb && (
        <View style={styles.gridOverlay} pointerEvents="none">
          {[...Array(6)].map((_, i) => (
            <View key={i} style={[styles.gridLine, { left: `${(i + 1) * (100 / 7)}%` as any }]} />
          ))}
        </View>
      )}

      {/* ── Particles ── */}
      <ParticleAnimation count={100} />

      {/* ── Main content ── */}
      <View
        style={[
          styles.content,
          {
            paddingHorizontal: hPad,
            flexDirection: isMobile || isTablet ? 'column' : 'row',
            gap: contentGap,
          },
        ]}
      >
        {/* ════ LEFT ════ */}
        <Animated.View
          style={[
            styles.left,
            isMobile && { width: '100%' },
            isTablet && { width: '100%', maxWidth: 680, alignSelf: 'center' },
          ]}
        >
          {/* Badge */}
          <Animated.View style={[styles.badge, { opacity: badgeAnim.opacity }]}>
            <Animated.View
              style={[
                styles.badgeDot,
                { transform: [{ scale: pulseAnim.scale }] },
              ]}
            />
            <Text style={styles.badgeText}>
              SINGAPORE · INCORPORATED NOVEMBER 2024
            </Text>
          </Animated.View>

          {/* Title */}
          <Animated.View
            style={{
              opacity: titleAnim.opacity,
              transform: [{ translateY: titleAnim.translateY }],
              marginBottom: isMobile ? 14 : 20,
            }}
          >
            <Text
              style={[
                styles.titleLine1,
                { fontSize: titleSize, lineHeight: titleSize * 1.12 },
              ]}
            >
              S&P Group
            </Text>
            <Text
              style={[
                styles.titleLine2,
                { fontSize: titleSize * 0.54, lineHeight: titleSize * 0.62 },
              ]}
            >
              of Companies Pte. Ltd.
            </Text>
            {/* Underline accent */}
            <View style={styles.titleUnderline} />
          </Animated.View>

          {/* Subtitle */}
          <Animated.Text
            style={[
              styles.subtitle,
              {
                fontSize: subtitleSize,
                lineHeight: subtitleSize * 1.82,
                opacity: subtitleAnim.opacity,
                maxWidth: isMobile ? '100%' : 520,
              },
            ]}
          >
            A Singapore-registered enterprise delivering world-class{' '}
            <Text style={styles.subtitleStrong}>general contracting</Text> and{' '}
            <Text style={styles.subtitleStrong}>management consultancy</Text>{' '}
            services. Building futures, one project at a time from the heart of
            Vision Exchange, Singapore.
          </Animated.Text>

          {/* Buttons */}
          <Animated.View
            style={[
              styles.buttons,
              {
                opacity: buttonsAnim.opacity,
                transform: [{ translateY: buttonsAnim.translateY }],
                flexDirection: isMobile ? 'column' : 'row',
                gap: isMobile ? 10 : 12,
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.btnPrimary, isMobile && { alignSelf: 'stretch' }]}
              onPress={() => onNavigateToSection?.('careers')}
              activeOpacity={0.8}
            >
              <Text style={styles.btnPrimaryText}>Explore Careers</Text>
              <Text style={styles.btnArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnSecondary, isMobile && { alignSelf: 'stretch' }]}
              onPress={() => onNavigateToSection?.('about')}
              activeOpacity={0.7}
            >
              <Text style={styles.btnSecondaryText}>Our Story</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Stats */}
          <Animated.View
            style={[
              styles.stats,
              {
                opacity: statsAnim.opacity,
                flexWrap: isMobile ? 'wrap' : 'nowrap',
                gap: isMobile ? 16 : 32,
              },
            ]}
          >
            {[
              { num: '2024', numColor: colors.gold, label: 'Incorporated', mono: true },
              { num: '100%', label: 'Singapore Registered' },
              { num: '2', numColor: colors.gold, label: 'Core Divisions', mono: true },
              { num: '6+', label: 'Open Positions' },
            ].map((s, i) => (
              <React.Fragment key={i}>
                {i > 0 && !isMobile && <View style={styles.statDivider} />}
                <View style={styles.stat}>
                  <Text
                    style={[
                      styles.statNum,
                      { fontSize: statNumSize, lineHeight: statNumSize * 1.1 },
                      s.numColor ? { color: s.numColor } : {},
                      s.mono ? styles.statNumMono : {},
                    ]}
                  >
                    {s.num}
                  </Text>
                  <Text style={[styles.statLabel, { fontSize: statLabelSize }]}>
                    {s.label}
                  </Text>
                </View>
              </React.Fragment>
            ))}
          </Animated.View>
        </Animated.View>

        {/* ════ RIGHT – Info Cards ════ */}
        <View
          style={[
            styles.right,
            {
              gap: cardGap,
              width: isMobile || isTablet ? '100%' : undefined,
              maxWidth: isMobile || isTablet ? 640 : 420,
              alignSelf: isMobile || isTablet ? 'center' : 'center',
            },
          ]}
        >
          {/* Card 1 */}
          <Animated.View style={{ opacity: card1.opacity }}>
            <InfoCard
              icon="🏛️"
              iconBg="rgba(201,162,39,0.12)"
              title="S&P Group of Companies"
              sub="UEN: 202445619R · ACRA Registered"
              badgeStyle={styles.badgeSG}
              badgeTextStyle={styles.badgeSGText}
              badgeLabel="SG"
              accentColor={colors.gold}
            />
          </Animated.View>

          {/* Card 2 */}
          <Animated.View style={{ opacity: card2.opacity }}>
            <InfoCard
              icon="✓"
              iconBg="rgba(5,150,105,0.12)"
              title="All Systems Operational"
              sub="Company · Est. Nov 2024"
              badgeStyle={styles.badgeLive}
              badgeTextStyle={styles.badgeLiveText}
              badgeLabel="● LIVE"
              accentColor="#34d399"
            />
          </Animated.View>

          {/* Card 3 */}
          <Animated.View style={{ opacity: card3.opacity }}>
            <InfoCard
              icon="💼"
              iconBg="rgba(37,99,235,0.12)"
              title="Now Hiring"
              sub="6 open positions · Multiple depts"
              badgeStyle={styles.badgeOpen}
              badgeTextStyle={styles.badgeOpenText}
              badgeLabel="OPEN"
              accentColor="#93c5fd"
            />
          </Animated.View>

          {/* CTA Card */}
          <Animated.View
            style={{
              opacity: ctaCard.opacity,
              transform: [{ scale: ctaCard.scale ?? 1 }],
            }}
          >
            <View style={styles.ctaCard}>
              {/* Gold shimmer top border */}
              <View style={styles.ctaCardTopBorder} />
              <Text style={styles.ctaCardTitle}>Ready to Work Together?</Text>
              <Text style={styles.ctaCardSub}>
                Explore our services or connect with our team for your next project.
              </Text>
              <TouchableOpacity
                style={styles.ctaCardBtn}
                onPress={() => onNavigateToSection?.('contact')}
                activeOpacity={0.8}
              >
                <Text style={styles.ctaCardBtnText}>Get In Touch →</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
}

// ─── InfoCard sub-component ────────────────────────────────────────────────────
function InfoCard({
  icon,
  iconBg,
  title,
  sub,
  badgeStyle,
  badgeTextStyle,
  badgeLabel,
  accentColor,
}: {
  icon: string;
  iconBg: string;
  title: string;
  sub: string;
  badgeStyle: any;
  badgeTextStyle: any;
  badgeLabel: string;
  accentColor: string;
}) {
  return (
    <View style={[styles.infoCard, { borderLeftColor: accentColor + '33' }]}>
      <View style={[styles.infoIcon, { backgroundColor: iconBg }]}>
        <Text style={styles.infoIconText}>{icon}</Text>
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoSub}>{sub}</Text>
      </View>
      <View style={[styles.infoBadge, badgeStyle]}>
        <Text style={badgeTextStyle}>{badgeLabel}</Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const mono: any =
  Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace';
const serif: any =
  Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif';
const sans: any =
  Platform.OS === 'web' ? "'DM Sans', system-ui, sans-serif" : undefined;

const styles = StyleSheet.create({
  container: {
    minHeight: 820,
    backgroundColor: colors.navy,
    position: 'relative',
    overflow: 'hidden',
    paddingTop: 96,
    paddingBottom: 72,
  },

  // ── Background orbs ──
  bgOrb1: {
    position: 'absolute',
    width: 640,
    height: 640,
    borderRadius: 320,
    backgroundColor: 'rgba(201,162,39,0.05)',
    top: -220,
    left: -220,
  },
  bgOrb2: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: 'rgba(37,99,235,0.065)',
    bottom: -130,
    right: -130,
  },
  bgOrb3: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(201,162,39,0.038)',
    top: '42%',
    left: '55%',
  },

  // ── Grid overlay ──
  gridOverlay: {
    position: 'absolute',
    inset: 0,
  } as any,
  gridLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.022)',
  },

  // ── Content layout ──
  content: {
    maxWidth: 1360,
    width: '100%',
    marginHorizontal: 'auto',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },

  // ── Left column ──
  left: {
    flex: 1,
  },

  // ── Badge ──
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(201,162,39,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.22)',
    borderRadius: 50,
    paddingVertical: 6,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  badgeText: {
    fontFamily: mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },

  // ── Title ──
  titleLine1: {
    fontFamily: serif,
    fontWeight: '700',
    fontStyle: 'italic',
    color: colors.gold,
    letterSpacing: -1.5,
  },
  titleLine2: {
    fontFamily: serif,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.38)',
    letterSpacing: 0.3,
    marginTop: 4,
  },
  titleUnderline: {
    marginTop: 14,
    height: 1.5,
    width: 56,
    backgroundColor: colors.gold,
    opacity: 0.6,
  },

  // ── Subtitle ──
  subtitle: {
    fontFamily: sans,
    color: colors.muted,
    marginBottom: 28,
  },
  subtitleStrong: {
    color: colors.text,
    fontWeight: '600',
  },

  // ── Buttons ──
  buttons: {
    flexWrap: 'wrap',
    marginBottom: 0,
  },
  btnPrimary: {
    paddingVertical: 13,
    paddingHorizontal: 26,
    borderRadius: 10,
    backgroundColor: colors.gold,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    ...Platform.select({
      web: { boxShadow: `0 4px 20px ${colors.gold}40` },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
      }
    }),
    elevation: 7,
  },
  btnPrimaryText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
    letterSpacing: 0.2,
  },
  btnArrow: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  btnSecondary: {
    paddingVertical: 11,
    paddingHorizontal: 24,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.text,
  },

  // ── Stats ──
  stats: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 44,
    paddingTop: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.055)',
  },
  stat: {
    gap: 4,
    minWidth: 56,
  },
  statNum: {
    fontFamily: serif,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -1,
  },
  statNumMono: {
    fontFamily: mono,
  },
  statLabel: {
    fontFamily: mono,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    fontWeight: '500',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.065)',
    marginHorizontal: 0,
    alignSelf: 'center',
  },

  // ── Right column ──
  right: {
    flexDirection: 'column',
  },

  // ── Info cards ──
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: 'rgba(255,255,255,0.032)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.075)',
    borderLeftWidth: 2,
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 16,
    ...(Platform.OS === 'web'
      ? { backdropFilter: 'blur(12px)' }
      : {}),
  } as any,
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIconText: {
    fontSize: 18,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 2,
    letterSpacing: 0.1,
  },
  infoSub: {
    fontSize: 10.5,
    color: colors.muted,
    fontFamily: mono,
    letterSpacing: 0.3,
  },
  infoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  badgeLive: {
    backgroundColor: 'rgba(5,150,105,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(5,150,105,0.25)',
  },
  badgeLiveText: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#34d399',
    fontFamily: mono,
  },
  badgeOpen: {
    backgroundColor: 'rgba(37,99,235,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(37,99,235,0.22)',
  },
  badgeOpenText: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#93c5fd',
    fontFamily: mono,
  },
  badgeSG: {
    backgroundColor: 'rgba(201,162,39,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.22)',
  },
  badgeSGText: {
    fontSize: 8.5,
    fontWeight: '700',
    color: colors.gold,
    fontFamily: mono,
  },

  // ── CTA card ──
  ctaCard: {
    backgroundColor: 'rgba(201,162,39,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.15)',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    marginTop: 2,
  },
  ctaCardTopBorder: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1.5,
    backgroundColor: colors.gold,
    opacity: 0.45,
    borderRadius: 1,
  },
  ctaCardTitle: {
    fontFamily: serif,
    fontSize: 19,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  ctaCardSub: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 19,
    marginBottom: 14,
    textAlign: 'center',
    fontFamily: sans,
  },
  ctaCardBtn: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: colors.gold,
    alignItems: 'center',
  },
  ctaCardBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
    letterSpacing: 0.3,
  },
});