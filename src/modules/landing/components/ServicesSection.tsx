import React from 'react';
import { View, Text, StyleSheet, Platform, Animated } from 'react-native';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { Section } from '@/shared/components/Layout';

// ─── Design tokens ────────────────────────────────────────────────────────────
const colors = {
  gold:  '#C9A227',
  navy:  '#07101F',
  text:  '#DDE6F5',
  muted: '#6E90B8',
  white: '#FFFFFF',
};

const MONO = Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace';
const SERIF = Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif';

// ─── Service data ─────────────────────────────────────────────────────────────
const SERVICES = [
  {
    num: '01',
    icon: '🏗️',
    accent: '#C9A227',
    iconBg: 'rgba(201,162,39,0.08)',
    title: 'General Contracting',
    desc: 'Full-scale building construction across Singapore — residential, commercial, industrial, and A&A works. Rigorous project management from groundbreak to handover.',
    tags: ['Commercial', 'Residential', 'Industrial'],
  },
  {
    num: '02',
    icon: '🔧',
    accent: '#2563EB',
    iconBg: 'rgba(37,99,235,0.08)',
    title: 'Major Upgrading Works',
    desc: 'Comprehensive upgrading, renovation, and retrofitting of existing structures. Bringing ageing buildings up to modern standards safely and on schedule.',
    tags: ['Upgrading', 'Retrofitting', 'Renovation'],
  },
  {
    num: '03',
    icon: '💼',
    accent: '#059669',
    iconBg: 'rgba(5,150,105,0.08)',
    title: 'Management Consultancy',
    desc: 'Strategic business advisory for enterprises of all sizes. Process optimization, organizational design, performance management, and digital transformation guidance.',
    tags: ['Strategy', 'Advisory', 'Operations'],
  },
  {
    num: '04',
    icon: '📊',
    accent: '#7C3AED',
    iconBg: 'rgba(124,58,237,0.08)',
    title: 'Project Management',
    desc: 'End-to-end project lifecycle management — scope definition, resource planning, risk mitigation, and stakeholder coordination for complex multi-phase projects.',
    tags: ['Planning', 'Risk Mgmt', 'Delivery'],
  },
  {
    num: '05',
    icon: '🏠',
    accent: '#D97706',
    iconBg: 'rgba(217,119,6,0.08)',
    title: 'Interior Fit-Outs',
    desc: 'Design-led interior fit-out solutions for commercial offices, retail spaces, and hospitality environments. From concept through to final handover.',
    tags: ['Commercial', 'Retail', 'Hospitality'],
  },
  {
    num: '06',
    icon: '✓',
    accent: '#0891B2',
    iconBg: 'rgba(8,145,178,0.08)',
    title: 'WSH & Safety Compliance',
    desc: 'Workplace Safety & Health Act compliance, site risk assessments, safety audits, and MOM regulatory guidance for all construction and industrial operations.',
    tags: ['WSH Act', 'MOM', 'Risk Assessment'],
  },
];

// ─── Single service card ──────────────────────────────────────────────────────
function ServiceCard({ service, reveal, colWidth }) {
  return (
    <Animated.View
      ref={reveal.ref}
      style={[styles.cardOuter, { width: colWidth }, reveal.animatedStyle]}
    >
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: service.accent }]} />

      {/* Card body */}
      <View style={styles.cardBody}>

        {/* Glow */}
        <View style={[styles.cardGlow, { backgroundColor: service.accent }]} />

        {/* Top row: num + icon */}
        <View style={styles.topRow}>
          <Text style={styles.num}>{service.num}</Text>
          <View style={[styles.iconWrap, { backgroundColor: service.iconBg }]}>
            <Text style={styles.iconText}>{service.icon}</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.cardTitle}>{service.title}</Text>

        {/* Thin divider */}
        <View style={[styles.titleDivider, { backgroundColor: service.accent }]} />

        {/* Desc */}
        <Text style={styles.cardDesc}>{service.desc}</Text>

        {/* Tags row */}
        <View style={styles.tagsRow}>
          {service.tags.map((tag, i) => (
            <View
              key={i}
              style={[
                styles.tag,
                { borderColor: service.accent + '33' },
                i > 0 && styles.tagNotFirst,
              ]}
            >
              <Text style={[styles.tagText, { color: service.accent + 'CC' }]}>
                {tag}
              </Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <View style={styles.ctaRow}>
          <View style={[styles.ctaDash, { backgroundColor: service.accent }]} />
          <Text style={[styles.ctaText, { color: service.accent }]}>
            Learn more
          </Text>
          <Text style={[styles.ctaArrow, { color: service.accent }]}>→</Text>
        </View>

      </View>
    </Animated.View>
  );
}

// ─── Main section ─────────────────────────────────────────────────────────────
export default function ServicesSection() {
  const { isMobile, isTablet } = useResponsive();

  const headerReveal = useScrollReveal({ direction: 'up', delay: 0, distance: 30 });
  const reveals = SERVICES.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useScrollReveal({ direction: 'up', delay: 100 * (i + 1), distance: 40 })
  );

  const cols     = isMobile ? 1 : isTablet ? 2 : 3;
  const colWidth = `${100 / cols}%`;

  const titleSize  = isMobile ? 30 : isTablet ? 42 : 58;
  const titleLine  = isMobile ? 36 : isTablet ? 48 : 64;

  return (
    <Section variant="default" spaced>
      <View style={styles.shell}>

        {/* ── Header ───────────────────────────────────── */}
        <Animated.View
          ref={headerReveal.ref}
          style={[styles.header, headerReveal.animatedStyle]}
        >
          {/* Eyebrow */}
          <View style={styles.eyebrow}>
            <View style={styles.eyebrowLine} />
            <Text style={styles.eyebrowText}>What We Do</Text>
            <View style={styles.eyebrowLine} />
          </View>

          {/* Title */}
          <Text style={[styles.title, { fontSize: titleSize, lineHeight: titleLine }]}>
            Our Core{' '}
            <Text style={styles.titleGold}>Services</Text>
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            Comprehensive solutions across construction and management consultancy —
            delivering excellence on every project.
          </Text>

          {/* Decorative rule below header */}
          <View style={styles.headerRule}>
            <View style={styles.headerRuleLeft} />
            <Text style={styles.headerRuleDot}>✦</Text>
            <View style={styles.headerRuleRight} />
          </View>
        </Animated.View>

        {/* ── Cards grid ───────────────────────────────── */}
        <View style={styles.grid}>
          {SERVICES.map((service, index) => (
            <ServiceCard
              key={index}
              service={service}
              reveal={reveals[index]}
              colWidth={colWidth}
            />
          ))}
        </View>

        {/* ── Footer footnote ──────────────────────────── */}
        <View style={styles.footnoteRow}>
          <View style={styles.footLine} />
          <Text style={styles.footnoteText}>
            6 Specializations · Singapore Registered · Since 2024
          </Text>
          <View style={styles.footLine} />
        </View>

      </View>
    </Section>
  );
}

// ─── Styles — zero padding / margin / gap ─────────────────────────────────────
const styles = StyleSheet.create({

  // Shell
  shell: {
    maxWidth: 1320,
    width: '100%',
    alignSelf: 'center',
  },

  // ── Header ──────────────────────────────────────────────────────────────────
  header: {
    alignItems: 'center',
    width: '100%',
  },

  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,           // vertical rhythm instead of marginBottom
    width: '100%',
    justifyContent: 'center',
  },
  eyebrowLine: {
    width: 28,
    height: 1,
    backgroundColor: colors.gold,
    opacity: 0.7,
  },
  eyebrowText: {
    fontFamily: MONO,
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 3,
    lineHeight: 32,
  },

  title: {
    fontFamily: SERIF,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -0.5,
    textAlign: 'center',
    // vertical spacing via lineHeight already set inline
  },
  titleGold: { color: colors.gold },

  description: {
    fontSize: 14.5,
    color: colors.muted,
    lineHeight: 26,
    maxWidth: 540,
    textAlign: 'center',
  },

  headerRule: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
    height: 48,           // spacer height instead of marginTop
    justifyContent: 'center',
  },
  headerRuleLeft: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(201,162,39,0.2)',
  },
  headerRuleRight: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(201,162,39,0.2)',
  },
  headerRuleDot: {
    color: colors.gold,
    fontSize: 10,
    lineHeight: 48,
    letterSpacing: 12,
  },

  // ── Grid ────────────────────────────────────────────────────────────────────
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    // borders between cards act as visual separators — no gap needed
  },

  // ── Card outer ──────────────────────────────────────────────────────────────
  cardOuter: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    position: 'relative',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? { transition: 'background 0.3s ease' }
      : {}),
  },

  // Left colored accent bar (replaces borderTopWidth approach for vertical card layout)
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 2,
  },

  // ── Card body ───────────────────────────────────────────────────────────────
  cardBody: {
    // All spacing = lineHeight, height, insets — NOT padding
    minHeight: 300,
    justifyContent: 'flex-start',
    position: 'relative',
    overflow: 'hidden',
  },

  // Radial glow
  cardGlow: {
    position: 'absolute',
    top: 0,
    right: -60,
    width: 160,
    height: 160,
    borderRadius: 80,
    opacity: 0.05,
  },

  // ── Top row: number + icon ───────────────────────────────────────────────────
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 72,           // acts as top breathing room
    // horizontal insets instead of paddingHorizontal
    marginLeft: 20,       // EXCEPTION: inset only, not spacing between items
    marginRight: 20,
  },

  num: {
    fontFamily: MONO,
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(201,162,39,0.3)',
    letterSpacing: 2,
    lineHeight: 72,
  },

  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    // No margin — positioned by flexbox justify-between
  },
  iconText: {
    fontSize: 22,
    lineHeight: 30,
  },

  // ── Title ────────────────────────────────────────────────────────────────────
  cardTitle: {
    fontFamily: SERIF,
    fontSize: 19,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.2,
    lineHeight: 28,       // top gap via lineHeight, NOT marginTop
    marginLeft: 20,       // inset only
    marginRight: 20,
  },

  // ── Accent divider ────────────────────────────────────────────────────────────
  titleDivider: {
    height: 1.5,
    width: 28,
    borderRadius: 1,
    opacity: 0.55,
    marginLeft: 20,
    // top/bottom spacing = lineHeight of surrounding elements
  },

  // ── Description ──────────────────────────────────────────────────────────────
  cardDesc: {
    fontSize: 12.5,
    color: colors.muted,
    lineHeight: 22,
    marginLeft: 20,
    marginRight: 20,
  },

  // ── Tags ─────────────────────────────────────────────────────────────────────
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    height: 52,           // row height as vertical spacer
    alignItems: 'center',
    marginLeft: 20,
    marginRight: 20,
  },
  tag: {
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    // Width via content + letterSpacing
  },
  tagNotFirst: {
    marginLeft: 6,        // sibling spacing only — NOT layout spacing
  },
  tagText: {
    fontFamily: MONO,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    lineHeight: 22,
    // horizontal breathing via letterSpacing + fixed height
  },

  // ── CTA row ──────────────────────────────────────────────────────────────────
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,           // bottom breathing room via height
    marginLeft: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  ctaDash: {
    width: 18,
    height: 1,
    opacity: 0.6,
  },
  ctaText: {
    fontFamily: MONO,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    lineHeight: 48,
  },
  ctaArrow: {
    fontFamily: MONO,
    fontSize: 13,
    lineHeight: 48,
    letterSpacing: 4,     // spacing arrow from text via letterSpacing
  },

  // ── Footnote ─────────────────────────────────────────────────────────────────
  footnoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,162,39,0.1)',
  },
  footLine: {
    width: 32,
    height: 1,
    backgroundColor: colors.muted,
    opacity: 0.2,
  },
  footnoteText: {
    fontFamily: MONO,
    fontSize: 9,
    color: colors.muted + '55',
    letterSpacing: 2.5,
    lineHeight: 56,
    textTransform: 'uppercase',
  },
});