import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Platform,
  Animated,
  ScrollView,
} from 'react-native';

const { width, height } = Dimensions.get('window');
const isMobile = width < 768;
const isTablet = width >= 768 && width < 1024;
const isDesktop = width >= 1024;

const CARD_W = isMobile ? width : isTablet ? width * 0.45 : 520;
const LINE_X = isMobile ? 28 : isTablet ? width * 0.5 : width * 0.5;

const colors = {
  gold: '#C9A227',
  goldDim: 'rgba(201,162,39,0.18)',
  goldGlow: 'rgba(201,162,39,0.08)',
  navy: '#0C1A30',
  navyLight: '#102240',
  white: '#FFFFFF',
  muted: '#6E90B8',
  mutedDark: 'rgba(110,144,184,0.4)',
  cardBorder: 'rgba(201,162,39,0.14)',
  cardBg: 'rgba(12,26,48,0.95)',
  accentLine: 'rgba(201,162,39,0.25)',
  numColor: 'rgba(201,162,39,0.07)',
};

const milestones = [
  {
    year: 'September 2024',
    title: 'Company Conception',
    desc: 'The vision for S&P Group takes shape — a Singapore company uniting construction expertise with strategic management consultancy in a single, dynamic enterprise.',
    icon: '🏛️',
    num: '01',
    side: 'left',
  },
  {
    year: '6 November 2024',
    title: 'Official ACRA Incorporation',
    desc: "S&P Group of Companies Pte. Ltd. is officially incorporated with ACRA Singapore. UEN 202445619R is assigned. Singapore's newest construction and consultancy firm is live.",
    icon: '📋',
    num: '02',
    side: 'right',
  },
  {
    year: 'November 2024',
    title: 'HQ at Vision Exchange',
    desc: 'Operations commence from our flagship address at 2 Venture Drive, #14-22, Vision Exchange, Jurong Lake District — one of Singapore\'s premier commercial addresses.',
    icon: '🏢',
    num: '03',
    side: 'left',
  },
  {
    year: 'Q4 2024 – Q1 2025',
    title: 'Team Building & First Engagements',
    desc: 'Onboarding founding team members, securing initial client engagements, and building out core operational infrastructure across both business divisions.',
    icon: '👥',
    num: '04',
    side: 'right',
  },
  {
    year: '2025 — Ongoing',
    title: 'Growth & Scale',
    desc: "Actively expanding project portfolio, hiring across all departments, and establishing S&P Group as a trusted name in Singapore's construction and consultancy landscape.",
    icon: '✓',
    num: '05',
    side: 'left',
    isActive: true,
  },
];

function MilestoneCard({ milestone, index }: { milestone: typeof milestones[0]; index: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 700,
      delay: index * 160,
      useNativeDriver: true,
    }).start();
  }, []);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [milestone.side === 'left' ? -40 : 40, 0],
  });

  const isLeft = milestone.side === 'left';
  const isRight = !isLeft;

  // Mobile: single column stacked left
  // Tablet/Desktop: alternating left/right of center line
  const cardStyle = isMobile
    ? styles.cardMobile
    : isLeft
    ? styles.cardLeft
    : styles.cardRight;

  return (
    <View style={[styles.milestoneRow, isMobile && styles.milestoneRowMobile]}>
      {/* Center vertical line node */}
      <View style={styles.nodeWrap}>
        <View style={[styles.nodeOuter, milestone.isActive && styles.nodeOuterActive]}>
          <View style={[styles.nodeInner, milestone.isActive && styles.nodeInnerActive]} />
        </View>
      </View>

      {/* Animated card */}
      <Animated.View
        style={[
          styles.card,
          cardStyle,
          { opacity: anim, transform: [{ translateX }] },
          milestone.isActive && styles.cardActive,
        ]}
      >
        {/* Large ghost number */}
        <Text style={styles.ghostNum}>{milestone.num}</Text>

        {/* Year badge */}
        <View style={styles.yearWrap}>
          <View style={styles.yearDot} />
          <Text style={styles.yearText}>{milestone.year}</Text>
        </View>

        {/* Title */}
        <Text style={styles.cardTitle}>{milestone.title}</Text>

        {/* Divider */}
        <View style={styles.cardDivider} />

        {/* Desc */}
        <Text style={styles.cardDesc}>{milestone.desc}</Text>

        {/* Active pulse indicator */}
        {milestone.isActive && (
          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.activeText}>In Progress</Text>
          </View>
        )}

        {/* Top-left accent corner */}
        <View style={styles.cornerTL} />
        <View style={styles.cornerBR} />
      </Animated.View>
    </View>
  );
}

export default function TimelineSection() {
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.root}>
      {/* Background grid lines */}
      <View style={[styles.gridOverlay, { pointerEvents: 'none' } as any]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.gridLine,
              { left: `${(i / 7) * 100}%` as any },
            ]}
          />
        ))}
      </View>

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [24, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.eyebrowWrap}>
          <View style={styles.eyebrowLine} />
          <Text style={styles.eyebrow}>OUR JOURNEY</Text>
          <View style={styles.eyebrowLine} />
        </View>

        <Text style={styles.headlineWrap}>
          <Text style={styles.headlineWhite}>From </Text>
          <Text style={styles.headlineGold}>Idea</Text>
          <Text style={styles.headlineWhite}> to </Text>
          <Text style={styles.headlineGold}>Reality</Text>
        </Text>

        <Text style={styles.subheadline}>
          Five pivotal milestones that define who we are and where we&apos;re going as
          Singapore&apos;s newest construction &amp; consultancy enterprise.
        </Text>
      </Animated.View>

      {/* Timeline body */}
      <View style={styles.timelineBody}>
        {/* Central vertical spine */}
        {!isMobile && <View style={styles.spine} />}

        {milestones.map((m, i) => (
          <MilestoneCard key={i} milestone={m} index={i} />
        ))}
      </View>

      {/* Footer flourish */}
      <View style={styles.footerLine}>
        <View style={styles.footerDot} />
        <View style={styles.footerLineInner} />
        <View style={styles.footerDot} />
      </View>
    </View>
  );
}

const SPINE_LEFT = isMobile ? 28 : '50%';

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.navy,
    flex: 1,
    overflow: 'hidden',
    // intentionally no padding/margin/gap
  },

  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  gridLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(110,144,184,0.04)',
  },

  // ─── HEADER ───────────────────────────────────────────────────────────────
  header: {
    alignItems: 'center',
    paddingTop: isMobile ? 72 : 120,
    paddingBottom: isMobile ? 60 : 96,
    paddingHorizontal: isMobile ? 24 : 48,
  },

  eyebrowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  eyebrowLine: {
    width: 32,
    height: 1,
    backgroundColor: colors.gold,
  },
  eyebrow: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 4,
    marginHorizontal: 12,
  },

  headlineWrap: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: isMobile ? 36 : isTablet ? 52 : 68,
    lineHeight: isMobile ? 42 : isTablet ? 60 : 76,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -1,
    marginBottom: 20,
  },
  headlineWhite: {
    color: colors.white,
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: isMobile ? 36 : isTablet ? 52 : 68,
    fontWeight: '700',
  },
  headlineGold: {
    color: colors.gold,
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: isMobile ? 36 : isTablet ? 52 : 68,
    fontWeight: '700',
    fontStyle: 'italic',
  },

  subheadline: {
    fontSize: isMobile ? 14 : 15.5,
    color: colors.muted,
    lineHeight: 28,
    textAlign: 'center',
    maxWidth: 560,
  },

  // ─── TIMELINE BODY ────────────────────────────────────────────────────────
  timelineBody: {
    position: 'relative',
    paddingBottom: 80,
    paddingHorizontal: isMobile ? 0 : 40,
  },

  spine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 2,
    backgroundColor: colors.accentLine,
    zIndex: 0,
  },

  // ─── MILESTONE ROW ────────────────────────────────────────────────────────
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: isMobile ? 0 : 200,
    position: 'relative',
  },
  milestoneRowMobile: {
    // mobile stacks differently — node left, card right
  },

  // ─── NODE ─────────────────────────────────────────────────────────────────
  nodeWrap: {
    position: 'absolute',
    left: isMobile ? 16 : '50%',
    top: isMobile ? 24 : 40,
    width: 24,
    height: 24,
    marginLeft: isMobile ? 0 : -12,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.goldDim,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeOuterActive: {
    backgroundColor: 'rgba(201,162,39,0.3)',
    borderWidth: 2,
    ...Platform.select({
      web: {
        boxShadow: '0px 0px 8px rgba(201,162,39,0.6)',
      },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
      },
    }),
  },
  nodeInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.gold,
  },
  nodeInnerActive: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },

  // ─── CARD ─────────────────────────────────────────────────────────────────
  card: {
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
    position: 'relative',
    // No padding — using inner layout with absolute-positioned ghost number
    paddingTop: 28,
    paddingBottom: 28,
    paddingLeft: 28,
    paddingRight: 28,
    borderRadius: 2,
  },

  cardMobile: {
    marginLeft: 56,
    marginRight: 16,
    marginTop: 12,
    marginBottom: 12,
    flex: 1,
  },

  cardLeft: {
    // left side of center line
    width: '45%',
    alignSelf: 'flex-start',
    marginRight: 'auto' as any,
    marginLeft: 0,
    marginTop: 20,
    marginBottom: 20,
  },

  cardRight: {
    // right side of center line
    width: '45%',
    alignSelf: 'flex-end',
    marginLeft: 'auto' as any,
    marginRight: 0,
    marginTop: 20,
    marginBottom: 20,
  },

  cardActive: {
    borderColor: 'rgba(201,162,39,0.35)',
    backgroundColor: 'rgba(16,34,64,0.98)',
  },

  // Ghost number watermark
  ghostNum: {
    position: 'absolute',
    top: -12,
    right: 12,
    fontSize: 80,
    fontWeight: '900',
    color: colors.numColor,
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    lineHeight: 96,
    letterSpacing: -4,
  },

  // Year badge
  yearWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  yearDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
    marginRight: 10,
  },
  yearText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 11,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1.2,
  },

  // Card content
  cardTitle: {
    fontSize: isMobile ? 17 : 20,
    fontWeight: '700',
    color: colors.white,
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    letterSpacing: 0.2,
    lineHeight: isMobile ? 22 : 26,
    marginBottom: 14,
  },
  cardDivider: {
    height: 1,
    backgroundColor: 'rgba(201,162,39,0.12)',
    marginBottom: 14,
  },
  cardDesc: {
    fontSize: 13.5,
    color: colors.muted,
    lineHeight: 22,
  },

  // Active badge
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(201,162,39,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.2)',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.gold,
    marginRight: 8,
  },
  activeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1.2,
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
  },

  // Corner accents
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 24,
    height: 24,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: colors.gold,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(201,162,39,0.4)',
  },

  // ─── FOOTER ───────────────────────────────────────────────────────────────
  footerLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
    paddingHorizontal: 40,
  },
  footerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  footerLineInner: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(201,162,39,0.2)',
    marginHorizontal: 16,
    maxWidth: 300,
  },
});