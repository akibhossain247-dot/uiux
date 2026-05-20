import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const isMobile = width < 768;
const isTablet = width >= 768 && width < 1100;
const isDesktop = width >= 1100;
const isWeb = Platform.OS === 'web';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  gold: '#C9A227',
  goldFaint: 'rgba(201,162,39,0.08)',
  goldDim: 'rgba(201,162,39,0.18)',
  goldBorder: 'rgba(201,162,39,0.22)',
  navy: '#07101F',
  navyCard: '#0C1A30',
  navyLift: '#102240',
  white: '#FFFFFF',
  snow: '#DDE6F5',
  muted: '#6E90B8',
  mutedFaint: 'rgba(110,144,184,0.12)',
  green: '#10b981',
  greenFaint: 'rgba(5,150,105,0.10)',
  line: 'rgba(255,255,255,0.05)',
};

const FONT_SERIF = Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif';
const FONT_MONO  = Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace';

// ─── DATA ─────────────────────────────────────────────────────────────────────
interface Course {
  id: string;
  title: string;
  description: string;
  badge: string;
  accent: string;
  icon: string;
  tags: string[];
  duration: string;
}

const courses: Course[] = [
  {
    id: '1',
    title: 'WSH Safety Management',
    description: "Comprehensive workplace safety training aligned with MOM's Workplace Safety & Health Act. Covers risk assessment, incident investigation, and safety culture building.",
    badge: 'Certification',
    accent: '#C9A227',
    icon: 'shield-checkmark-outline',
    tags: ['MOM Certified', 'WSH Act', 'On-Site'],
    duration: '40 Hours · 5 Days',
  },
  {
    id: '2',
    title: 'Project Management Professional',
    description: 'End-to-end project lifecycle mastery — scope definition, scheduling, risk management, stakeholder communication, and quality assurance for complex construction projects.',
    badge: 'Professional',
    accent: '#3B82F6',
    icon: 'briefcase-outline',
    tags: ['PMI Aligned', 'Hybrid', 'SkillsFuture'],
    duration: '80 Hours · 2 Weeks',
  },
  {
    id: '3',
    title: 'BCA Site Supervisor Certification',
    description: "Prepare for BCA's rigorous site supervision requirements. Covers structural safety, materials testing, documentation standards, and regulatory compliance.",
    badge: 'Compliance',
    accent: '#059669',
    icon: 'business-outline',
    tags: ['BCA Approved', 'Classroom', 'Exam Prep'],
    duration: '60 Hours · 8 Days',
  },
  {
    id: '4',
    title: 'Strategic Business Consultancy',
    description: 'Executive-level programme covering organizational strategy, management frameworks, digital transformation, and client engagement for consultancy professionals.',
    badge: 'Executive',
    accent: '#7C3AED',
    icon: 'bulb-outline',
    tags: ['Executive', 'Self-Paced', 'SkillsFuture'],
    duration: '48 Hours · Flexible',
  },
  {
    id: '5',
    title: 'Digital Transformation Essentials',
    description: 'Equip your team with digital tools — BIM, data analytics, project management software, and AI-assisted decision making transforming construction.',
    badge: 'Digital',
    accent: '#D97706',
    icon: 'desktop-outline',
    tags: ['Technology', 'BIM', 'Online'],
    duration: '32 Hours · 4 Days',
  },
  {
    id: '6',
    title: 'Construction Leadership',
    description: 'Build high-performing teams. Covers leadership styles, conflict resolution, performance management, and building an inclusive, safety-first workplace culture.',
    badge: 'Leadership',
    accent: '#0891B2',
    icon: 'people-outline',
    tags: ['Leadership', 'HR Skills', 'Hybrid'],
    duration: '24 Hours · 3 Days',
  },
];

const progressItems = [
  { name: 'WSH Safety Officer', pct: 92, color: '#C9A227' },
  { name: 'Project Management Professional', pct: 78, color: '#3B82F6' },
  { name: 'BCA Site Supervisor', pct: 65, color: '#059669' },
  { name: 'Strategic Consultancy', pct: 54, color: '#7C3AED' },
  { name: 'Digital Transformation', pct: 40, color: '#D97706' },
];

const features = [
  { icon: 'cube-outline', label: 'Industry-Certified', detail: 'BCA, MOM & WSH Act aligned curricula', color: '#C9A227' },
  { icon: 'laptop-outline', label: 'Blended Learning', detail: 'Classroom, on-site and digital self-paced', color: '#3B82F6' },
  { icon: 'timer-outline', label: 'Career Pathway Mapping', detail: 'Role-based progression with mentorship', color: '#059669' },
  { icon: 'school-outline', label: 'SkillsFuture Eligible', detail: 'Subsidised training credits accepted', color: '#7C3AED' },
];

// ─── ANIMATED CARD ─────────────────────────────────────────────────────────────
function CourseCard({ course, index, enrolled, onEnroll }: {
  course: Course;
  index: number;
  enrolled: string | null;
  onEnroll: (id: string) => void;
}) {
  const anim = useRef(new Animated.Value(0)).current;
  const isEnrolled = enrolled === course.id;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      delay: index * 120,
      useNativeDriver: true,
      tension: 60,
      friction: 10,
    }).start();
  }, []);

  const cardCols = isMobile ? 1 : isTablet ? 2 : 3;
  const cardW = isMobile
    ? width
    : isTablet
    ? (width - 40) / 2
    : (width - 200) / 3;

  return (
    <Animated.View
      style={[
        s.card,
        {
          width: cardW,
          borderTopColor: course.accent,
          opacity: anim,
          transform: [
            { translateY: anim.interpolate({ inputRange: [0,1], outputRange: [32, 0] }) },
          ],
        },
      ]}
    >
      {/* Ghost index watermark */}
      <Text style={[s.cardGhost, { color: course.accent + '09' }]}>
        {String(index + 1).padStart(2, '0')}
      </Text>

      {/* Top row: badge + icon */}
      <View style={s.cardTopRow}>
        <View style={[s.badge, { backgroundColor: course.accent + '14', borderColor: course.accent + '30' }]}>
          <Text style={[s.badgeText, { color: course.accent }]}>{course.badge}</Text>
        </View>
        <View style={[s.iconBox, { backgroundColor: course.accent + '12' }]}>
          <Ionicons name={course.icon as any} size={22} color={course.accent} />
        </View>
      </View>

      {/* Title */}
      <Text style={s.cardTitle}>{course.title}</Text>

      {/* Divider */}
      <View style={[s.cardDivider, { backgroundColor: course.accent + '22' }]} />

      {/* Desc */}
      <Text style={s.cardDesc}>{course.description}</Text>

      {/* Tags */}
      <View style={s.tagsRow}>
        {course.tags.map((tag, i) => (
          <View key={i} style={[s.tag, { backgroundColor: course.accent + '10', borderColor: course.accent + '22' }]}>
            <Text style={[s.tagText, { color: course.accent }]}>{tag}</Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={[s.cardFooter, { borderTopColor: C.line }]}>
        <View style={s.durationWrap}>
          <Ionicons name="time-outline" size={12} color={C.muted} />
          <Text style={s.durationText}>{course.duration}</Text>
        </View>
        <TouchableOpacity
          onPress={() => onEnroll(course.id)}
          style={[
            s.enrollBtn,
            { backgroundColor: isEnrolled ? C.green : course.accent },
          ]}
        >
          <Text style={s.enrollText}>{isEnrolled ? '✓ Enrolled' : 'Enrol Now'}</Text>
        </TouchableOpacity>
      </View>

      {/* Accent corner line TL */}
      <View style={[s.cornerAccent, { borderColor: course.accent }]} />
    </Animated.View>
  );
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function TrainingSection({ onNavigateToSection }: { onNavigateToSection?: (id: string) => void }) {
  const [enrolled, setEnrolled] = useState<string | null>(null);
  const heroAnim = useRef(new Animated.Value(0)).current;
  const dashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(heroAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(dashAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleEnroll = (id: string) => {
    setEnrolled(id);
    setTimeout(() => setEnrolled(null), 2800);
  };

  return (
    <View style={s.root}>
      {/* Background grid pattern */}
      <View style={[s.bgGrid, { pointerEvents: 'none' } as any]}>
        {Array.from({ length: 10 }).map((_, i) => (
          <View key={i} style={[s.bgGridLine, { left: `${i * 11.1}%` as any }]} />
        ))}
      </View>

      {/* Horizontal accent bar at top */}
      <View style={s.topAccentBar} />

      {/* ── HERO ROW ─────────────────────────────────────────── */}
      <View style={[s.heroRow, isMobile && s.heroRowMobile]}>
        {/* Left: copy */}
        <Animated.View
          style={[
            s.heroLeft,
            {
              opacity: heroAnim,
              transform: [{ translateX: heroAnim.interpolate({ inputRange: [0,1], outputRange: [-30, 0] }) }],
            },
          ]}
        >
          {/* Eyebrow */}
          <View style={s.eyebrow}>
            <View style={s.eyebrowDot} />
            <Text style={s.eyebrowText}>PROFESSIONAL DEVELOPMENT</Text>
          </View>

          <Text style={s.heroLabel}>Training &amp; Development</Text>

          <Text style={s.heroTitle}>
            <Text style={s.heroTitleWhite}>Invest in{'\n'}</Text>
            <Text style={s.heroTitleGold}>Your Growth</Text>
          </Text>

          <Text style={s.heroDesc}>
            S&amp;P Group's structured training programmes empower our workforce and partners with the skills,
            certifications, and knowledge to excel in Singapore's demanding construction and consultancy landscape.
          </Text>

          {/* Feature list */}
          <View style={s.featureList}>
            {features.map((f, i) => (
              <View key={i} style={s.featureRow}>
                <View style={[s.featureIconBox, { backgroundColor: f.color + '14' }]}>
                  <Ionicons name={f.icon as any} size={14} color={f.color} />
                </View>
                <View style={s.featureCopy}>
                  <Text style={s.featureLabel}>{f.label}</Text>
                  <Text style={s.featureDetail}> — {f.detail}</Text>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Right: Dashboard panel */}
        <Animated.View
          style={[
            s.dashPanel,
            isMobile && s.dashPanelMobile,
            {
              opacity: dashAnim,
              transform: [{ translateX: dashAnim.interpolate({ inputRange: [0,1], outputRange: [30, 0] }) }],
            },
          ]}
        >
          {/* Panel header */}
          <View style={s.dashHeader}>
            <Text style={s.dashTitle}>Training Dashboard</Text>
            <View style={s.activePill}>
              <View style={s.activeDot} />
              <Text style={s.activeText}>LIVE</Text>
            </View>
          </View>

          {/* Progress bars */}
          <View style={s.progressList}>
            {progressItems.map((item, i) => (
              <View key={i} style={s.progressItem}>
                <View style={s.progLabelRow}>
                  <Text style={s.progName} numberOfLines={1}>{item.name}</Text>
                  <Text style={[s.progPct, { color: item.color }]}>{item.pct}%</Text>
                </View>
                <View style={s.progTrack}>
                  <View style={[s.progFill, { width: `${item.pct}%` as any, backgroundColor: item.color }]} />
                </View>
              </View>
            ))}
          </View>

          {/* Stats row */}
          <View style={[s.statsRow, { borderTopColor: C.line }]}>
            {[
              { val: '12', label: 'Programmes', color: '#C9A227' },
              { val: '480+', label: 'Hours', color: '#60A5FA' },
              { val: '96%', label: 'Completion', color: '#34D399' },
            ].map((stat, i) => (
              <View key={i} style={s.statCell}>
                <Text style={[s.statVal, { color: stat.color }]}>{stat.val}</Text>
                <Text style={s.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* Corner accents */}
          <View style={s.dashCornerTL} />
          <View style={s.dashCornerBR} />
        </Animated.View>
      </View>

      {/* ── SECTION HEADING ──────────────────────────────────── */}
      <View style={s.programsHeadRow}>
        <View style={s.programsHeadLine} />
        <Text style={s.programsHeadText}>OUR TRAINING PROGRAMMES</Text>
        <View style={s.programsHeadLine} />
      </View>

      {/* ── COURSE CARDS GRID ────────────────────────────────── */}
      <View style={[s.grid, isMobile && s.gridMobile]}>
        {courses.map((course, i) => (
          <CourseCard
            key={course.id}
            course={course}
            index={i}
            enrolled={enrolled}
            onEnroll={handleEnroll}
          />
        ))}
      </View>

      {/* ── CTA STRIP ────────────────────────────────────────── */}
      <View style={[s.cta, isMobile && s.ctaMobile]}>
        <View style={s.ctaLeft}>
          <Text style={s.ctaTitle}>Ready to Upskill Your Team?</Text>
          <Text style={s.ctaSub}>Custom group training packages available. SkillsFuture credits accepted.</Text>
        </View>
        <View style={[s.ctaBtns, isMobile && s.ctaBtnsMobile]}>
          <TouchableOpacity
            style={s.btnPrimary}
            onPress={() => onNavigateToSection?.('contact')}
          >
            <Ionicons name="mail-outline" size={14} color="#07101F" />
            <Text style={s.btnPrimaryText}>Enquire About Training</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.btnSecondary}
            onPress={() => onNavigateToSection?.('careers')}
          >
            <Text style={s.btnSecondaryText}>View Career Paths →</Text>
          </TouchableOpacity>
        </View>

        {/* CTA corner accent */}
        <View style={s.ctaCorner} />
      </View>

      {/* Bottom flourish */}
      <View style={s.bottomBar} />
    </View>
  );
}

// ─── STYLES ────────────────────────────────────────────────────────────────────
// Constraint: NO padding, margin, gap on layout wrappers.
// We use: flex, width, height, alignSelf, position:absolute, inset props instead.
const HERO_H = isMobile ? 'auto' : 560;
const CARD_INNER_PAD = 26; // only on card internal content

const s = StyleSheet.create({
  root: {
    backgroundColor: C.navy,
    overflow: 'hidden',
    position: 'relative',
  },

  // Background grid
  bgGrid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  bgGridLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(110,144,184,0.03)',
  },

  // Top accent bar
  topAccentBar: {
    height: 2,
    backgroundColor: C.gold,
    width: '30%',
    alignSelf: 'flex-start',
  },

  // ── HERO ────────────────────────────────────────────────
  heroRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    height: HERO_H as any,
  },
  heroRowMobile: {
    flexDirection: 'column',
    height: 'auto',
  },

  heroLeft: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: isMobile ? 24 : isTablet ? 48 : 88,
    paddingRight: isMobile ? 24 : 40,
    paddingTop: isMobile ? 60 : 0,
    paddingBottom: isMobile ? 0 : 0,
  },

  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.gold,
    marginRight: 10,
  },
  eyebrowText: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 3,
  },

  heroLabel: {
    fontFamily: FONT_SERIF,
    fontSize: 13,
    fontWeight: '700',
    color: C.muted,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 14,
  },

  heroTitle: {
    marginBottom: 20,
  },
  heroTitleWhite: {
    fontFamily: FONT_SERIF,
    fontSize: isMobile ? 38 : isTablet ? 52 : 64,
    fontWeight: '700',
    color: C.white,
    lineHeight: isMobile ? 44 : 70,
    letterSpacing: -1,
  },
  heroTitleGold: {
    fontFamily: FONT_SERIF,
    fontSize: isMobile ? 38 : isTablet ? 52 : 64,
    fontWeight: '700',
    color: C.gold,
    fontStyle: 'italic',
    lineHeight: isMobile ? 44 : 70,
    letterSpacing: -1,
  },

  heroDesc: {
    fontSize: 14.5,
    color: C.muted,
    lineHeight: 27,
    maxWidth: 460,
    marginBottom: 36,
  },

  featureList: {
    // no gap — use marginBottom on each row
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  featureIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  featureCopy: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  featureLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: C.snow,
  },
  featureDetail: {
    fontSize: 13.5,
    color: C.muted,
  },

  // ── DASHBOARD PANEL ──────────────────────────────────────
  dashPanel: {
    width: isMobile ? '100%' : isTablet ? '44%' : '42%',
    backgroundColor: C.navyCard,
    borderLeftWidth: 1,
    borderLeftColor: C.goldBorder,
    overflow: 'hidden',
    position: 'relative',
    paddingLeft: CARD_INNER_PAD,
    paddingRight: CARD_INNER_PAD,
    paddingTop: CARD_INNER_PAD,
    paddingBottom: CARD_INNER_PAD,
    justifyContent: 'center',
  },
  dashPanelMobile: {
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: C.goldBorder,
    paddingTop: 36,
    paddingBottom: 36,
  },

  dashHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  dashTitle: {
    fontFamily: FONT_SERIF,
    fontSize: 20,
    fontWeight: '700',
    color: C.white,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.greenFaint,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.green,
    marginRight: 6,
  },
  activeText: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    fontWeight: '700',
    color: '#34D399',
    letterSpacing: 1,
  },

  progressList: {
    marginBottom: 24,
  },
  progressItem: {
    marginBottom: 16,
  },
  progLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progName: {
    fontSize: 12.5,
    fontWeight: '600',
    color: C.snow,
    flex: 1,
    marginRight: 10,
  },
  progPct: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    fontWeight: '700',
  },
  progTrack: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progFill: {
    height: '100%',
    borderRadius: 3,
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 20,
  },
  statCell: {
    alignItems: 'center',
  },
  statVal: {
    fontFamily: FONT_MONO,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10.5,
    color: C.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  dashCornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 20,
    height: 20,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: C.gold,
  },
  dashCornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: C.goldDim,
  },

  // ── PROGRAMMES HEADING ───────────────────────────────────
  programsHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: isMobile ? 24 : 88,
    marginRight: isMobile ? 24 : 88,
    marginTop: isMobile ? 56 : 80,
    marginBottom: isMobile ? 32 : 48,
  },
  programsHeadLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.goldDim,
  },
  programsHeadText: {
    fontFamily: FONT_MONO,
    fontSize: 10.5,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 3,
    marginLeft: 16,
    marginRight: 16,
  },

  // ── COURSE GRID ──────────────────────────────────────────
  // No gap — cards sit edge-to-edge with internal borders
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginLeft: isMobile ? 0 : 88,
    marginRight: isMobile ? 0 : 88,
    marginBottom: isMobile ? 48 : 72,
  },
  gridMobile: {
    flexDirection: 'column',
    marginLeft: 0,
    marginRight: 0,
  },

  // ── COURSE CARD ──────────────────────────────────────────
  card: {
    backgroundColor: 'rgba(255,255,255,0.015)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderTopWidth: 2,
    overflow: 'hidden',
    position: 'relative',
    paddingLeft: CARD_INNER_PAD,
    paddingRight: CARD_INNER_PAD,
    paddingTop: CARD_INNER_PAD,
    paddingBottom: CARD_INNER_PAD,
  },

  cardGhost: {
    position: 'absolute',
    top: -8,
    right: 10,
    fontSize: 88,
    fontWeight: '900',
    fontFamily: FONT_SERIF,
    lineHeight: 100,
    letterSpacing: -4,
  },

  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  badge: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardTitle: {
    fontFamily: FONT_SERIF,
    fontSize: isMobile ? 20 : 22,
    fontWeight: '700',
    color: C.white,
    lineHeight: isMobile ? 26 : 28,
    marginBottom: 14,
    letterSpacing: 0.2,
  },
  cardDivider: {
    height: 1,
    marginBottom: 14,
  },
  cardDesc: {
    fontSize: 13,
    color: C.muted,
    lineHeight: 22,
    marginBottom: 18,
  },

  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 18,
  },
  tag: {
    borderRadius: 5,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: '600',
  },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 14,
  },
  durationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: {
    fontFamily: FONT_MONO,
    fontSize: 10.5,
    color: C.muted,
    marginLeft: 5,
  },
  enrollBtn: {
    borderRadius: 7,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  enrollText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#07101F',
  },

  cornerAccent: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },

  // ── CTA ──────────────────────────────────────────────────
  cta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.goldFaint,
    borderWidth: 1,
    borderColor: C.goldBorder,
    position: 'relative',
    overflow: 'hidden',
    marginLeft: isMobile ? 16 : 88,
    marginRight: isMobile ? 16 : 88,
    marginBottom: isMobile ? 60 : 100,
    paddingLeft: isMobile ? 24 : 40,
    paddingRight: isMobile ? 24 : 40,
    paddingTop: isMobile ? 28 : 36,
    paddingBottom: isMobile ? 28 : 36,
  },
  ctaMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  ctaLeft: {
    flex: 1,
    marginRight: 32,
  },
  ctaTitle: {
    fontFamily: FONT_SERIF,
    fontSize: isMobile ? 22 : 26,
    fontWeight: '700',
    color: C.white,
    marginBottom: 6,
  },
  ctaSub: {
    fontSize: 13,
    color: C.muted,
    lineHeight: 22,
  },
  ctaBtns: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaBtnsMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
    width: '100%',
    marginTop: 24,
  },
  btnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.gold,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 12,
  },
  btnPrimaryText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#07101F',
    marginLeft: 7,
  },
  btnSecondary: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.goldBorder,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  btnSecondaryText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: C.gold,
  },
  ctaCorner: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 22,
    height: 22,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: C.gold,
  },

  // Bottom bar
  bottomBar: {
    height: 2,
    backgroundColor: C.goldDim,
    alignSelf: 'flex-end',
    width: '40%',
  },
});