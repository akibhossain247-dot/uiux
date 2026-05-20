import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Modal,
  Animated,
  ScrollView,
  useWindowDimensions,
  StatusBar,
} from 'react-native';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  gold:        '#C9A227',
  goldLight:   '#D4B14E',
  navy:        '#07101F',
  navyDeep:    '#040C17',
  navyMid:     '#0B1929',
  white:       '#FFFFFF',
  muted:       '#6E90B8',
  mutedLight:  '#8AAACF',
  text:        '#DDE6F5',
  textDim:     '#B4C8E0',
} as const;

const A = {
  gold:  (o: number) => `rgba(201,162,39,${o})`,
  white: (o: number) => `rgba(255,255,255,${o})`,
  navy:  (o: number) => `rgba(7,16,31,${o})`,
} as const;

const FONT = {
  mono: Platform.OS === 'web'
    ? "'JetBrains Mono', 'Fira Code', ui-monospace, monospace"
    : 'monospace',
  sans: Platform.OS === 'web'
    ? "'Inter var', 'Inter', -apple-system, sans-serif"
    : undefined,
} as const;

// ─── BREAKPOINT SYSTEM ────────────────────────────────────────────────────────
type BP = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

function getBP(w: number): BP {
  if (w <  480) return 'xs';
  if (w <  768) return 'sm';
  if (w < 1024) return 'md';
  if (w < 1280) return 'lg';
  return 'xl';
}

// Returns number of columns for a given breakpoint map and current width
function useCols(map: Record<BP, number>): number {
  const { width } = useWindowDimensions();
  return map[getBP(width)];
}

// ─── RESPONSIVE GRID ─────────────────────────────────────────────────────────
interface GridProps {
  cols: Record<BP, number>;
  gap?: number;
  children: React.ReactNode;
}

function RGrid({ cols, gap = 14, children }: GridProps) {
  const { width } = useWindowDimensions();
  const n = cols[getBP(width)];
  const itemW = `${(100 / n).toFixed(4)}%`;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -(gap / 2) }}>
      {React.Children.map(children, (child, i) => (
        <View key={i} style={{ width: itemW as any, padding: gap / 2 }}>
          {child}
        </View>
      ))}
    </View>
  );
}

// ─── DATA ─────────────────────────────────────────────────────────────────────
const JOBS = [
  {
    title:     'Site Engineer',
    dept:      'Construction Division',
    icon:      '🏗',
    accent:    '#C9A227',
    accentBg:  'rgba(201,162,39,0.08)',
    tags:      [{ l: 'Full-Time', s: 'full' }, { l: '📍 Singapore', s: 'loc' }, { l: '3–5 yrs', s: 'exp' }],
    desc:      'Lead on-site construction activities, coordinate subcontractors, manage safety protocols, and ensure project delivery to BCA standards and client specifications.',
    salary:    'SGD 4,500 – 6,500',
  },
  {
    title:     'Management Consultant',
    dept:      'Consultancy Division',
    icon:      '💼',
    accent:    '#3B82F6',
    accentBg:  'rgba(37,99,235,0.08)',
    tags:      [{ l: 'Full-Time', s: 'full' }, { l: '📍 Singapore', s: 'loc' }, { l: '5+ yrs', s: 'exp' }],
    desc:      'Develop and deliver management consulting engagements — strategy, operations, and organizational design. Manage client relationships and lead project teams.',
    salary:    'SGD 7,000 – 10,000',
  },
  {
    title:     'WSH Officer',
    dept:      'Safety & Compliance',
    icon:      '✓',
    accent:    '#10B981',
    accentBg:  'rgba(5,150,105,0.08)',
    tags:      [{ l: 'Full-Time', s: 'full' }, { l: '📍 Singapore', s: 'loc' }, { l: '2–4 yrs', s: 'exp' }],
    desc:      'Implement and monitor Workplace Safety & Health programs across construction sites. Conduct safety inspections, risk assessments, and MOM compliance audits.',
    salary:    'SGD 3,800 – 5,200',
  },
  {
    title:     'HR & Admin Executive',
    dept:      'Human Resources',
    icon:      '👥',
    accent:    '#8B5CF6',
    accentBg:  'rgba(124,58,237,0.08)',
    tags:      [{ l: 'Full-Time', s: 'full' }, { l: '📍 Singapore', s: 'loc' }, { l: '1–3 yrs', s: 'exp' }],
    desc:      'Handle end-to-end recruitment, employee onboarding, payroll coordination, and general administrative operations. Support a fast-growing team across both divisions.',
    salary:    'SGD 3,200 – 4,500',
  },
  {
    title:     'Project Coordinator',
    dept:      'Project Management',
    icon:      '📊',
    accent:    '#F59E0B',
    accentBg:  'rgba(217,119,6,0.08)',
    tags:      [{ l: 'Full-Time', s: 'full' }, { l: '📍 Singapore', s: 'loc' }, { l: '0–2 yrs', s: 'exp' }],
    desc:      'Support project managers in scheduling, documentation, and stakeholder coordination. Excellent entry-level opportunity with a clear growth path to project manager.',
    salary:    'SGD 2,800 – 3,800',
  },
  {
    title:     'Business Development Exec',
    dept:      'Growth & Strategy',
    icon:      '📈',
    accent:    '#06B6D4',
    accentBg:  'rgba(6,182,212,0.08)',
    tags:      [{ l: 'Contract', s: 'contract' }, { l: '📍 Singapore', s: 'loc' }, { l: '3+ yrs', s: 'exp' }],
    desc:      'Drive new business opportunities across construction and consultancy. Build client relationships, prepare proposals, and represent S&P Group at industry events.',
    salary:    'SGD 5,000 – 7,500',
  },
] as const;

const BENEFITS = [
  { icon: '💰', title: 'Competitive Pay',       desc: 'Market-aligned salaries with performance bonuses and transparent pay reviews.' },
  { icon: '📈', title: 'Career Growth',         desc: 'Clear progression paths with mentorship from experienced industry professionals.' },
  { icon: '🎓', title: 'Learning & Dev',        desc: 'Funded training, certifications, and continuous professional development programs.' },
  { icon: '🏥', title: 'Medical Benefits',      desc: 'Comprehensive healthcare coverage for you and your immediate family members.' },
  { icon: '🤝', title: 'Collaborative Culture', desc: 'A flat, inclusive workplace where every voice is heard and valued equally.' },
  { icon: '🌏', title: 'Singapore Core',        desc: "Based in Jurong Lake District — Singapore's premier commercial hub." },
] as const;

const TAG_STYLES: Record<string, { bg: string; border: string; color: string }> = {
  full:     { bg: 'rgba(5,150,105,0.09)',   border: 'rgba(5,150,105,0.20)',   color: '#34d399' },
  contract: { bg: 'rgba(245,158,11,0.09)',  border: 'rgba(245,158,11,0.20)',  color: '#fbbf24' },
  loc:      { bg: 'rgba(37,99,235,0.07)',   border: 'rgba(37,99,235,0.16)',   color: '#93c5fd' },
  exp:      { bg: 'rgba(124,58,237,0.07)',  border: 'rgba(124,58,237,0.16)',  color: '#c4b5fd' },
};

// ─── ANIMATED FADE-SLIDE WRAPPER ──────────────────────────────────────────────
function FadeSlide({
  children,
  delay = 0,
  distance = 20,
}: {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 480,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        tension: 55,
        friction: 10,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

// ─── DIVIDER ROW ──────────────────────────────────────────────────────────────
function GoldDivider() {
  return (
    <View style={S.dividerRow}>
      <View style={S.dividerLine} />
      <View style={S.dividerDot} />
      <View style={S.dividerLine} />
    </View>
  );
}

// ─── PILL LABEL ───────────────────────────────────────────────────────────────
function Pill({ text }: { text: string }) {
  return (
    <View style={S.pill}>
      <Text style={S.pillText}>{text.toUpperCase()}</Text>
    </View>
  );
}

// ─── BENEFIT CARD ─────────────────────────────────────────────────────────────
function BenefitCard({ b, i }: { b: typeof BENEFITS[number]; i: number }) {
  return (
    <FadeSlide delay={i * 55} distance={16}>
      <View style={S.benefitCard}>
        <View style={S.benefitIconWrap}>
          <Text style={S.benefitIcon}>{b.icon}</Text>
        </View>
        <View style={S.benefitRule} />
        <Text style={S.benefitTitle}>{b.title}</Text>
        <Text style={S.benefitDesc}>{b.desc}</Text>
      </View>
    </FadeSlide>
  );
}

// ─── JOB CARD ─────────────────────────────────────────────────────────────────
function JobCard({
  job,
  index,
  onApply,
}: {
  job: typeof JOBS[number];
  index: number;
  onApply: (j: typeof JOBS[number]) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(scale, { toValue: 0.975, useNativeDriver: true, tension: 200, friction: 10 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1,     useNativeDriver: true, tension: 200, friction: 10 }).start();

  return (
    <FadeSlide delay={index * 70} distance={24}>
      <Animated.View style={[S.jobCard, { borderTopColor: job.accent, transform: [{ scale }] }]}>
        {/* Accent top stripe */}
        <View style={[S.jobStripe, { backgroundColor: job.accent }]} />

        {/* Header row */}
        <View style={S.jobHeader}>
          <View style={[S.jobIconWrap, { backgroundColor: job.accentBg }]}>
            <Text style={S.jobIconText}>{job.icon}</Text>
          </View>
          <View style={S.jobMeta}>
            <Text style={S.jobTitle} numberOfLines={1}>{job.title}</Text>
            <Text style={S.jobDept}>{job.dept}</Text>
          </View>
          <View style={[S.jobIndex, { borderColor: A.gold(0.30) }]}>
            <Text style={[S.jobIndexText, { color: job.accent }]}>
              {String(index + 1).padStart(2, '0')}
            </Text>
          </View>
        </View>

        {/* Tags */}
        <View style={S.tagRow}>
          {job.tags.map((t, i) => {
            const ts = TAG_STYLES[t.s] ?? TAG_STYLES.full;
            return (
              <View key={i} style={[S.tag, { backgroundColor: ts.bg, borderColor: ts.border }]}>
                <Text style={[S.tagText, { color: ts.color }]}>{t.l}</Text>
              </View>
            );
          })}
        </View>

        {/* Description */}
        <Text style={S.jobDesc}>{job.desc}</Text>

        {/* Footer */}
        <View style={S.jobFooter}>
          <View>
            <Text style={S.salLabel}>SALARY RANGE</Text>
            <Text style={S.salValue}>{job.salary}</Text>
          </View>
          <TouchableOpacity
            style={[
              S.applyBtn, 
              { backgroundColor: job.accent },
              Platform.OS === 'web' && { boxShadow: `0 4px 12px ${job.accent}40` }
            ]}
            onPress={() => onApply(job)}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            activeOpacity={1}
          >
            <Text style={S.applyBtnText}>Apply →</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </FadeSlide>
  );
}

// ─── STAT ITEM ────────────────────────────────────────────────────────────────
function StatItem({
  value,
  label,
  last,
  stacked,
}: {
  value: string;
  label: string;
  last?: boolean;
  stacked?: boolean;
}) {
  return (
    <View
      style={[
        S.statItem,
        !last && !stacked && S.statItemBorderR,
        !last && stacked && S.statItemBorderB,
      ]}
    >
      <Text style={S.statValue}>{value}</Text>
      <Text style={S.statLabel}>{label}</Text>
    </View>
  );
}

// ─── APPLY MODAL ──────────────────────────────────────────────────────────────
function ApplyModal({
  job,
  onClose,
}: {
  job: typeof JOBS[number] | null;
  onClose: () => void;
}) {
  const opacity   = useRef(new Animated.Value(0)).current;
  const scale     = useRef(new Animated.Value(0.94)).current;
  const { width } = useWindowDimensions();
  const isMobile  = getBP(width) === 'xs';

  useEffect(() => {
    if (job) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(scale,   { toValue: 1, tension: 70, friction: 11, useNativeDriver: true }),
      ]).start();
    } else {
      opacity.setValue(0);
      scale.setValue(0.94);
    }
  }, [job]);

  if (!job) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <TouchableOpacity style={S.overlay} activeOpacity={1} onPress={onClose}>
        <Animated.View
          style={[S.modal, isMobile && S.modalMobile, { opacity, transform: [{ scale }] }]}
        >
          <TouchableOpacity activeOpacity={1}>
            {/* Accent bar */}
            <View style={[S.modalBar, { backgroundColor: job.accent }]} />

            {/* Header */}
            <View style={S.modalHeader}>
              <View style={[S.modalIconWrap, { backgroundColor: job.accentBg }]}>
                <Text style={S.modalIconText}>{job.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={S.modalTitle}>{job.title}</Text>
                <Text style={S.modalDept}>{job.dept}</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={S.modalDivider} />

            {/* Salary */}
            <Text style={S.modalSalLabel}>SALARY RANGE</Text>
            <Text style={[S.modalSalValue, { color: job.accent }]}>{job.salary}</Text>

            {/* Description */}
            <Text style={S.modalDesc}>{job.desc}</Text>

            {/* Actions */}
            <TouchableOpacity
              style={[
                S.modalApplyBtn, 
                { backgroundColor: job.accent },
                Platform.OS === 'web' && { boxShadow: `0 8px 20px ${job.accent}40` }
              ]}
              onPress={onClose}
              activeOpacity={0.84}
            >
              <Text style={S.modalApplyText}>Submit Application</Text>
            </TouchableOpacity>
            <TouchableOpacity style={S.modalCancelBtn} onPress={onClose}>
              <Text style={S.modalCancelText}>Maybe Later</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────
interface CareersSectionProps {
  onApplyJob?: (title: string, dept: string) => void;
}

export default function CareersSection({ onApplyJob }: CareersSectionProps) {
  const [activeJob, setActiveJob] = useState<typeof JOBS[number] | null>(null);
  const { width }  = useWindowDimensions();
  const bp         = getBP(width);
  const isXS       = bp === 'xs';

  const JOB_COLS:     Record<BP, number> = { xs: 1, sm: 1, md: 2, lg: 3, xl: 4 };
  const BENEFIT_COLS: Record<BP, number> = { xs: 1, sm: 2, md: 3, lg: 3, xl: 6 };

  const handleApply = (job: typeof JOBS[number]) => {
    if (onApplyJob) {
      onApplyJob(job.title, job.dept);
    } else {
      setActiveJob(job);
    }
  };

  return (
    <ScrollView
      style={S.root}
      contentContainerStyle={S.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <FadeSlide delay={0} distance={16}>
        <View style={S.header}>
          <GoldDivider />

          <Text style={S.eyebrow}>Join The Team</Text>

          <Text style={S.heroTitle}>
            {'Build Your '}
            <Text style={S.heroAccent}>Career Here</Text>
          </Text>

          <Text style={S.heroDesc}>
            We're growing fast and looking for talented individuals across construction,
            consultancy, operations, and technology. Be part of Singapore's exciting new enterprise.
          </Text>

          {/* Stats strip */}
          <View style={[S.statsStrip, isXS && S.statsStripStacked]}>
            {[
              { v: '6+',   l: 'Open Roles' },
              { v: '2',    l: 'Divisions'  },
              { v: '100%', l: 'SG Based'   },
            ].map((s, i, arr) => (
              <StatItem
                key={i}
                value={s.v}
                label={s.l}
                last={i === arr.length - 1}
                stacked={isXS}
              />
            ))}
          </View>
        </View>
      </FadeSlide>

      {/* ── BENEFITS ───────────────────────────────────────────────────────── */}
      <View style={S.section}>
        <View style={S.labelRow}>
          <Pill text="Why Join Us" />
        </View>
        <RGrid cols={BENEFIT_COLS} gap={12}>
          {BENEFITS.map((b, i) => <BenefitCard key={i} b={b} i={i} />)}
        </RGrid>
      </View>

      {/* ── OPEN POSITIONS ─────────────────────────────────────────────────── */}
      <View style={S.section}>
        <View style={S.labelRow}>
          <Pill text="Open Positions" />
          <Text style={S.roleCount}>{JOBS.length} roles available</Text>
        </View>
        <RGrid cols={JOB_COLS} gap={16}>
          {JOBS.map((job, i) => (
            <JobCard key={i} job={job} index={i} onApply={handleApply} />
          ))}
        </RGrid>
      </View>

      {/* ── CTA BANNER ─────────────────────────────────────────────────────── */}
      <FadeSlide delay={200} distance={12}>
        <View style={S.cta}>
          <View style={S.ctaGlow} />
          <GoldDivider />
          <Text style={S.ctaTitle}>Don't see the right role?</Text>
          <Text style={S.ctaDesc}>
            Send us a speculative application — we're always interested in exceptional talent.
          </Text>
          <TouchableOpacity style={S.ctaBtn} activeOpacity={0.82}>
            <Text style={S.ctaBtnText}>Send Open Application →</Text>
          </TouchableOpacity>
        </View>
      </FadeSlide>

      {/* ── MODAL ──────────────────────────────────────────────────────────── */}
      <ApplyModal job={activeJob} onClose={() => setActiveJob(null)} />
    </ScrollView>
  );
}

// ─── STYLESHEET ───────────────────────────────────────────────────────────────
const S = StyleSheet.create({

  // ROOT
  root:    { flex: 1, backgroundColor: C.navyDeep },
  content: { paddingVertical: 56, paddingHorizontal: 20 },

  // HEADER
  header: { alignItems: 'center', marginBottom: 56 },

  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  dividerLine: { height: 1, width: 44, backgroundColor: A.gold(0.32) },
  dividerDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: C.gold },

  eyebrow: {
    fontFamily: FONT.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.5,
    color: C.gold,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: Platform.OS === 'web' ? 'clamp(28px,4.5vw,52px)' as any : 36,
    fontWeight: '800',
    color: C.white,
    textAlign: 'center',
    lineHeight: Platform.OS === 'web' ? undefined : 46,
    letterSpacing: -0.5,
    marginBottom: 16,
  },
  heroAccent: { color: C.gold },
  heroDesc: {
    fontSize: 14,
    color: C.muted,
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 540,
    marginBottom: 32,
    fontWeight: '400',
  },

  // STATS STRIP
  statsStrip: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: A.white(0.07),
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  statsStripStacked: {
    flexDirection: 'column',
    alignSelf: 'stretch',
  },
  statItem: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  statItemBorderR: {
    borderRightWidth: 1,
    borderRightColor: A.white(0.07),
  },
  statItemBorderB: {
    borderBottomWidth: 1,
    borderBottomColor: A.white(0.07),
  },
  statValue: {
    fontFamily: FONT.mono,
    fontSize: 20,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: 10,
    color: C.muted,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 3,
    textTransform: 'uppercase',
  },

  // SECTION
  section: { marginBottom: 52 },

  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  pill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: A.gold(0.07),
    borderWidth: 1,
    borderColor: A.gold(0.20),
  },
  pillText: {
    fontFamily: FONT.mono,
    fontSize: 9,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 1.8,
  },
  roleCount: {
    fontSize: 12,
    color: C.muted,
    fontWeight: '500',
  },

  // BENEFIT CARD
  benefitCard: {
    backgroundColor: A.white(0.025),
    borderWidth: 1,
    borderColor: A.white(0.06),
    borderRadius: 14,
    padding: 18,
    gap: 9,
    ...(Platform.OS === 'web' ? { boxShadow: '0 2px 20px rgba(0,0,0,0.20)' } : {}),
  },
  benefitIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: A.gold(0.07),
    borderWidth: 1,
    borderColor: A.gold(0.14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitIcon:  { fontSize: 18 },
  benefitRule:  { height: 1, backgroundColor: A.white(0.05) },
  benefitTitle: { fontSize: 13, fontWeight: '700', color: C.white, letterSpacing: 0.1 },
  benefitDesc:  { fontSize: 11.5, color: C.muted, lineHeight: 19 },

  // JOB CARD
  jobCard: {
    backgroundColor: 'rgba(8,17,32,0.85)',
    borderWidth: 1,
    borderColor: A.white(0.07),
    borderTopWidth: 2,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'column',
    overflow: 'hidden',
    ...(Platform.OS === 'web' 
      ? { boxShadow: '0 4px 28px rgba(0,0,0,0.30)' } 
      : { elevation: 4 }),
  },
  jobStripe: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 2,
    opacity: 0.95,
  },
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  jobIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  jobIconText: { fontSize: 20 },
  jobMeta:     { flex: 1, minWidth: 0 },
  jobTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.white,
    letterSpacing: 0.1,
  },
  jobDept: {
    fontSize: 10.5,
    color: C.muted,
    marginTop: 2,
    fontWeight: '500',
  },
  jobIndex: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: A.white(0.03),
    flexShrink: 0,
  },
  jobIndexText: {
    fontFamily: FONT.mono,
    fontSize: 9,
    fontWeight: '700',
  },

  // TAGS
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 11 },
  tag:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  tagText: { fontFamily: FONT.mono, fontSize: 9, fontWeight: '700' },

  // JOB BODY
  jobDesc: {
    flex: 1,
    fontSize: 12,
    color: C.muted,
    lineHeight: 21,
    marginBottom: 14,
  },
  jobFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: A.white(0.06),
  },
  salLabel: {
    fontFamily: FONT.mono,
    fontSize: 8,
    fontWeight: '700',
    color: C.muted,
    letterSpacing: 1.3,
    marginBottom: 3,
  },
  salValue: {
    fontFamily: FONT.mono,
    fontSize: 12.5,
    fontWeight: '700',
    color: C.gold,
  },
  applyBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    // shadowColor handled inline for dynamic accent colors
    ...Platform.select({
      web: {
        boxShadow: '0 3px 8px rgba(0,0,0,0.25)',
      },
      default: {
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  applyBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: C.navy,
    letterSpacing: 0.3,
  },

  // CTA BANNER
  cta: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: A.gold(0.16),
    borderRadius: 18,
    padding: 40,
    alignItems: 'center',
    backgroundColor: A.gold(0.03),
    overflow: 'hidden',
    position: 'relative',
  },
  ctaGlow: {
    position: 'absolute',
    width: 320,
    height: 130,
    borderRadius: 160,
    backgroundColor: A.gold(0.04),
    top: -50,
    alignSelf: 'center',
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: C.white,
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  ctaDesc: {
    fontSize: 13,
    color: C.muted,
    textAlign: 'center',
    maxWidth: 400,
    lineHeight: 22,
    marginBottom: 24,
  },
  ctaBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.gold,
    backgroundColor: A.gold(0.06),
  },
  ctaBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: C.gold,
    letterSpacing: 0.3,
  },

  // MODAL
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(4,10,20,0.90)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  modal: {
    backgroundColor: 'rgba(9,18,34,0.99)',
    borderWidth: 1,
    borderColor: A.white(0.09),
    borderRadius: 22,
    padding: 28,
    width: '100%',
    maxWidth: 500,
    overflow: 'hidden',
  },
  modalMobile: { padding: 20, borderRadius: 18 },
  modalBar: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 3,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
    marginBottom: 20,
  },
  modalIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalIconText: { fontSize: 26 },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: C.white,
    marginBottom: 3,
    letterSpacing: -0.2,
  },
  modalDept: { fontSize: 11.5, color: C.muted, fontWeight: '500' },
  modalDivider: {
    height: 1,
    backgroundColor: A.white(0.07),
    marginBottom: 16,
  },
  modalSalLabel: {
    fontFamily: FONT.mono,
    fontSize: 8.5,
    fontWeight: '700',
    color: C.muted,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  modalSalValue: {
    fontFamily: FONT.mono,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  modalDesc: {
    fontSize: 12.5,
    color: C.muted,
    lineHeight: 22,
    marginBottom: 24,
  },
  modalApplyBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
    // shadowColor handled inline for dynamic accent colors
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 4px 12px rgba(0,0,0,0.25)' }
      : {
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 4,
        }),
  },
  modalApplyText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.navy,
    letterSpacing: 0.2,
  },
  modalCancelBtn: {
    width: '100%',
    paddingVertical: 11,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 12.5,
    color: C.muted,
    fontWeight: '500',
  },
});