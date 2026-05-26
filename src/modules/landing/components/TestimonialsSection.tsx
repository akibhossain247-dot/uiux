import React from 'react';
import { View, Text, ScrollView, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

const colors = {
  gold: '#C9A227',
  goldLt: '#E8BE4A',
  navy2: '#0C1A30',
  white: '#FFFFFF',
  muted: '#6E90B8',
  text: '#DDE6F5',
};

const testimonials = [
  { name: 'Michael Wong', company: 'ABC Developments', initials: 'MW', text: 'S&P Group delivered our project on time and within budget. Their professionalism is unmatched.' },
  { name: 'Lisa Chen', company: 'XYZ Corp', initials: 'LC', text: 'Outstanding manpower solutions. The team was highly skilled and well-managed.' },
  { name: 'David Lee', company: 'Tech Solutions', initials: 'DL', text: 'Their training programs transformed our workforce capabilities. Highly recommended.' },
  { name: 'Sarah Tan', company: 'BuildRight Pte', initials: 'ST', text: 'Exceptional quality and safety standards. A trusted partner for all our projects.' },
  { name: 'James Lim', company: 'Global Industries', initials: 'JL', text: 'Reliable, professional, and innovative. S&P Group is our go-to contractor.' },
];

export default function TestimonialsSection() {
  const responsive = useResponsive();
  const { isMobile, margin } = responsive;

  return (
    <View style={[styles.container, { paddingVertical: isMobile ? 48 : 88, paddingHorizontal: margin }]}>
      <View style={styles.inner}>
        {/* Section Header */}
        <View style={[styles.header, isMobile && styles.headerCenter]}>
          <View style={styles.label}>
            <View style={styles.labelLine} />
            <Text style={styles.labelText}>TESTIMONIALS</Text>
            <View style={styles.labelLine} />
          </View>
          <Text style={styles.title}>What Clients Say</Text>
          <Text style={styles.description}>
            Hear from our satisfied clients about their experience working with S&P Group.
          </Text>
        </View>

        {/* Testimonials Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {[...testimonials, ...testimonials].map((testi, index) => (
            <View key={index} style={[styles.card, { padding: isMobile ? 18 : 24 }]}>
              <View style={styles.stars}>
                {'★★★★★'.split('').map((star, i) => (
                  <Text key={i} style={styles.star}>{star}</Text>
                ))}
              </View>
              <Text style={styles.text}>"{testi.text}"</Text>
              <View style={styles.author}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{testi.initials}</Text>
                </View>
                <View>
                  <Text style={styles.authorName}>{testi.name}</Text>
                  <Text style={styles.authorCompany}>{testi.company}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.navy2,
    position: 'relative',
  },
  inner: { maxWidth: 1320, marginHorizontal: 'auto' },
  header: { marginBottom: 36 },
  headerCenter: { alignItems: 'center' },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    justifyContent: 'center',
  },
  labelLine: { width: 28, height: 1, backgroundColor: colors.gold },
  labelText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 2.5,
  },
  title: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: Platform.OS === 'web' ? 58 : 36,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 14,
  },
  description: { fontSize: 14.5, color: colors.muted, lineHeight: 24, maxWidth: 560 },
  scroll: {
    flexDirection: 'row',
    gap: 16,
    paddingRight: 20,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    minWidth: 280,
    maxWidth: 280,
  },
  stars: { flexDirection: 'row', gap: 3, marginBottom: 14 },
  star: { fontSize: 12, color: colors.goldLt },
  text: { fontSize: 13.5, color: colors.text, lineHeight: 24, marginBottom: 18, fontStyle: 'italic' },
  author: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy2,
  },
  authorName: { fontSize: 13, fontWeight: '700', color: colors.white },
  authorCompany: { fontSize: 11, color: colors.muted },
});
