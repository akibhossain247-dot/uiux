import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Animated,
  useWindowDimensions,
} from 'react-native';

const C = {
  navy:     '#07101F',
  navy2:    '#0C1A30',
  gold:     '#C9A227',
  goldDim:  '#A07A10',
  white:    '#FFFFFF',
  muted:    '#6E90B8',
  cardBg:   'rgba(255,255,255,0.025)',
  cardLine: 'rgba(255,255,255,0.055)',
};

const TEAM = [
  {
    initials: 'D', name: 'Danial Spence', role: 'Founder & CEO',
    avatarA: '#C9A227', avatarB: '#A07A10', accent: '#C9A227',
    desc: 'Visionary leader with deep expertise in construction management and strategic business development across the ASEAN region.',
  },
  {
    initials: 'R', name: 'Rachel Tan', role: 'Chief Operating Officer',
    avatarA: '#7C3AED', avatarB: '#6d28d9', accent: '#7C3AED',
    desc: 'Operations specialist with 12+ years scaling construction and consultancy firms across Southeast Asia. ERP Certified Trainer.',
  },
  {
    initials: 'A', name: 'Arjun Mehta', role: 'Head of Construction',
    avatarA: '#2563EB', avatarB: '#1d4ed8', accent: '#2563EB',
    desc: 'PE-Registered civil engineer with two decades of large-scale building and infrastructure project delivery across Singapore and Malaysia.',
  },
  {
    initials: 'S', name: 'Sarah Lim', role: 'Head of Consultancy',
    avatarA: '#059669', avatarB: '#047857', accent: '#059669',
    desc: 'MBA NUS, strategy and organizational design expert. Former McKinsey associate with expertise in transformation programs for mid-to-large enterprises.',
  },
];

// ─── Card ────────────────────────────────────────────────────────────────────
function TeamCard({ member, index, cardW }) {
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(36)).current;
  const scale      = useRef(new Animated.Value(0.97)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity,    { toValue: 1, duration: 550, delay: 300 + index * 130, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 550, delay: 300 + index * 130, useNativeDriver: true }),
      Animated.timing(scale,      { toValue: 1, duration: 550, delay: 300 + index * 130, useNativeDriver: true }),
    ]).start();
  }, []);

  const num = String(index + 1).padStart(2, '0');

  return (
    <Animated.View
      style={[
        s.card,
        { width: cardW, opacity, transform: [{ translateY }, { scale }] },
      ]}
    >
      <View style={[s.accentBar, { backgroundColor: member.accent }]} />
      <Text style={s.ghostNum}>{num}</Text>

      <View style={s.cardBody}>
        <View style={[s.avatarRing, { borderColor: member.accent + '66' }]}>
          <View style={[s.avatar, { backgroundColor: member.avatarA }]}>
            <Text style={s.avatarLetter}>{member.initials}</Text>
          </View>
          <View style={[s.dot, { backgroundColor: member.accent }]} />
        </View>

        <Text style={s.name}>{member.name}</Text>

        <View style={[
          s.roleBadge,
          { borderColor: member.accent + '4D', backgroundColor: member.accent + '14' },
        ]}>
          <Text style={[s.roleText, { color: member.accent }]}>{member.role}</Text>
        </View>

        <View style={[s.divider, { backgroundColor: member.accent + '55' }]} />

        <Text style={s.desc}>{member.desc}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────
export default function TeamSection() {
  const { width: SW } = useWindowDimensions();
  const isMobile  = SW < 520;
  const isTablet  = SW >= 520 && SW < 900;
  const isDesktop = SW >= 900;

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY       = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(headerY,       { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const maxW  = Math.min(SW, 1200);
  const cols  = isMobile ? 1 : isTablet ? 2 : 4;
  const cardW = maxW / cols;

  return (
    <View style={s.root}>
      <View style={s.stripeTop} />

      <Animated.View
        style={[s.header, {
          paddingTop: isMobile ? 56 : 80,
          paddingBottom: isMobile ? 36 : 60,
          paddingHorizontal: isMobile ? 16 : 40,
          opacity: headerOpacity,
          transform: [{ translateY: headerY }],
        }]}
      >
        <View style={s.labelRow}>
          <View style={s.labelLine} />
          <Text style={s.labelTxt}>OUR LEADERSHIP</Text>
          <View style={s.labelLine} />
        </View>

        <Text style={[s.title, {
          fontSize: isMobile ? 34 : isTablet ? 48 : 62,
          lineHeight: isMobile ? 40 : isTablet ? 56 : 72,
        }]}>
          Meet the <Text style={s.titleAccent}>Team</Text>
        </Text>

        <Text style={s.subtitle}>
          Experienced professionals committed to delivering excellence across every engagement.
        </Text>
      </Animated.View>

      <View style={[s.grid, {
        flexDirection: isMobile ? 'column' : 'row',
        flexWrap: isDesktop ? 'nowrap' : 'wrap',
        paddingBottom: isMobile ? 48 : 80,
      }]}>
        {TEAM.map((member, i) => (
          <TeamCard key={i} member={member} index={i} cardW={isMobile ? '100%' : cardW} />
        ))}
      </View>

      <View style={s.bottomLine} />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const SERIF = Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif';
const MONO  = Platform.OS === 'web' ? "'JetBrains Mono', monospace"          : 'monospace';

const s = StyleSheet.create({
  root: {
    backgroundColor: C.navy2,
    overflow: 'hidden',
    position: 'relative',
  },
  stripeTop: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 2,
    backgroundColor: C.gold,
    opacity: 0.75,
  },
  bottomLine: {
    height: 1,
    backgroundColor: C.gold,
    opacity: 0.15,
  },

  // ── header ──────────────────────────────────────────
  header: {
    alignItems: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  labelLine: {
    width: 36, height: 1,
    backgroundColor: C.gold,
    opacity: 0.5,
    marginHorizontal: 14,
  },
  labelTxt: {
    fontFamily: MONO,
    fontSize: 10, fontWeight: '700',
    letterSpacing: 3, color: C.gold,
  },
  title: {
    fontFamily: SERIF,
    fontWeight: '700',
    color: C.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  titleAccent: {
    color: C.gold,
    fontStyle: 'italic',
  },
  subtitle: {
    fontFamily: MONO,
    fontSize: 12, color: C.muted,
    lineHeight: 24, textAlign: 'center',
    maxWidth: 480,
  },

  // ── grid ────────────────────────────────────────────
  grid: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 1200,
  },

  // ── card ────────────────────────────────────────────
  card: {
    backgroundColor: C.cardBg,
    borderWidth: 1,
    borderColor: C.cardLine,
    overflow: 'hidden',
    position: 'relative',
  },
  accentBar: {
    height: 3,
    width: '100%',
  },
  ghostNum: {
    position: 'absolute',
    top: 10, right: 14,
    fontFamily: SERIF,
    fontSize: 80, fontWeight: '700',
    color: C.white, opacity: 0.03,
    lineHeight: 80,
  },
  cardBody: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 30,
    paddingHorizontal: 16,
  },

  // ── avatar ──────────────────────────────────────────
  avatarRing: {
    width: 86, height: 86, borderRadius: 43,
    borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  avatar: {
    width: 70, height: 70, borderRadius: 35,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: {
    fontFamily: SERIF,
    fontSize: 30, fontWeight: '700', color: C.white,
  },
  dot: {
    position: 'absolute',
    bottom: 3, right: 3,
    width: 12, height: 12, borderRadius: 6,
    borderWidth: 2, borderColor: C.navy2,
  },

  // ── text ────────────────────────────────────────────
  name: {
    fontFamily: SERIF,
    fontSize: 20, fontWeight: '700',
    color: C.white, textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
  roleBadge: {
    borderWidth: 1, borderRadius: 3,
    paddingVertical: 4, paddingHorizontal: 10,
    marginBottom: 14,
  },
  roleText: {
    fontFamily: MONO,
    fontSize: 9, fontWeight: '700',
    letterSpacing: 1.5, textTransform: 'uppercase',
  },
  divider: {
    width: 32, height: 1,
    marginBottom: 12,
  },
  desc: {
    fontFamily: MONO,
    fontSize: 11, color: C.muted,
    lineHeight: 22, textAlign: 'center',
  },
});