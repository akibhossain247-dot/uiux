import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, useWindowDimensions, Platform } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

const colors = {
  gold: '#C9A227',
  navy: '#07101F',
  darkNavy: '#050A12',
  white: '#FFFFFF',
  muted: '#6E90B8',
  lightMuted: '#8BA7C8',
};

const faqs = [
  { 
    q: 'When was S&P Group of Companies incorporated?', 
    a: 'S&P Group of Companies Pte. Ltd. was officially incorporated on 6 November 2024 in Singapore, registered with ACRA under UEN 202445619R as an Exempt Private Company Limited by Shares.' 
  },
  { 
    q: 'What are S&P Group\'s primary business activities?', 
    a: 'Our principal activity is General Contractors (Building Construction including Major Upgrading Works) across Singapore. Our secondary activity is Management Consultancy Services, providing strategic business advisory to enterprises of all sizes.' 
  },
  { 
    q: 'Where is S&P Group\'s registered office?', 
    a: 'Our registered office is at 2 Venture Drive, #14-22, Vision Exchange, Singapore 608526. Vision Exchange is a premier commercial building in the Jurong Lake District, one of Singapore\'s most strategically located business hubs.' 
  },
  { 
    q: 'How do I apply for a job at S&P Group?', 
    a: 'Browse open positions in our Careers section and click "Apply Now" to fill out the application form. You can also email us at careers@spgroupsg.com. We review all applications and aim to respond within 3–5 business days.' 
  },
  { 
    q: 'What types of construction projects does S&P Group undertake?', 
    a: 'We handle commercial building construction, industrial facilities, residential developments, major upgrading works, A&A works, interior fit-outs, and renovation projects across Singapore\'s built environment.' 
  },
  { 
    q: 'How can I request a quotation for a project?', 
    a: 'Use the contact form in our Contact section or email us at projects@spgroupsg.com. Include your project brief, timeline, and budget range. A member of our team will respond within 1–2 business days with an initial consultation proposal.' 
  },
];

/**
 * Premium FAQ Accordion Component
 * - Ultra-premium editorial aesthetic
 * - High-contrast cards with accent glows
 * - Animated expand/collapse transitions
 * - No padding/margin/gap (using absolute/flex positioning)
 */
export default function PremiumFAQSection() {
  const responsive = useResponsive();
  const { isMobile, margin } = responsive;

  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const animatedValues = useRef(faqs.map(() => new Animated.Value(0))).current;
  const rotateAnims = useRef(faqs.map(() => new Animated.Value(0))).current;
  const glowAnims = useRef(faqs.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Initialize first item as open
    Animated.parallel([
      Animated.timing(animatedValues[0], { toValue: 1, duration: 400, useNativeDriver: false }),
      Animated.timing(rotateAnims[0], { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(glowAnims[0], { toValue: 1, duration: 400, useNativeDriver: false }),
    ]).start();
  }, []);

  const handleToggle = (index: number) => {
    const isOpening = openIndex !== index;

    // Close previous
    if (openIndex !== null) {
      Animated.parallel([
        Animated.timing(animatedValues[openIndex], { toValue: 0, duration: 300, useNativeDriver: false }),
        Animated.timing(rotateAnims[openIndex], { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(glowAnims[openIndex], { toValue: 0, duration: 300, useNativeDriver: false }),
      ]).start();
    }

    // Open new
    if (isOpening) {
      setOpenIndex(index);
      Animated.parallel([
        Animated.spring(animatedValues[index], { toValue: 1, friction: 8, tension: 40, useNativeDriver: false }),
        Animated.spring(rotateAnims[index], { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
        Animated.spring(glowAnims[index], { toValue: 1, friction: 8, tension: 40, useNativeDriver: false }),
      ]).start();
    } else {
      setOpenIndex(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Effects */}
      <View style={styles.backgroundLayer}>
        <View style={styles.glowOrb1} />
        <View style={styles.glowOrb2} />
        <View style={styles.gridPattern} />
      </View>

      {/* Content Wrapper */}
      <View style={styles.contentWrapper}>
        {/* Section Header */}
        <View style={[styles.headerSection, { marginTop: isMobile ? 40 : 64, marginBottom: isMobile ? 32 : 48 }]}>
          <View style={styles.headerBadge}>
            <Text style={styles.badgeText}>FAQ</Text>
          </View>
          <Text style={[styles.headerTitle, { fontSize: isMobile ? 30 : 44 }]}>
            Common<Text style={styles.goldText}> Questions</Text>
          </Text>
          <Text style={styles.headerSubtitle}>
            Find answers to frequently asked questions about S&P Group
          </Text>
          <View style={styles.headerDivider} />
        </View>

        {/* FAQ List */}
        <View style={[styles.faqContainer, { paddingHorizontal: margin }]}>
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const expandHeight = animatedValues[index].interpolate({
              inputRange: [0, 1],
              outputRange: [0, heights[index] || 120],
            });
            const rotate = rotateAnims[index].interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', '180deg'],
            });
            const glowOpacity = glowAnims[index].interpolate({
              inputRange: [0, 1],
              outputRange: [0, 1],
            });

            return (
              <View key={index} style={styles.faqItemWrapper}>
                {/* Item Glow Effect */}
                <Animated.View 
                  style={[
                    styles.itemGlow,
                    { opacity: glowOpacity }
                  ]} 
                />

                {/* FAQ Item Card */}
                <TouchableOpacity
                  style={[
                    styles.faqItem,
                    isOpen && styles.faqItemOpen
                  ]}
                  onPress={() => handleToggle(index)}
                  activeOpacity={0.9}
                >
                  {/* Left Accent */}
                  <View style={styles.leftAccent}>
                    <View style={[
                      styles.accentBar,
                      isOpen && styles.accentBarActive
                    ]} />
                    <View style={[
                      styles.accentGlow,
                      isOpen && styles.accentGlowActive
                    ]} />
                  </View>

                  {/* Question Row */}
                  <View style={[styles.questionRow, { paddingVertical: isMobile ? 14 : 20, paddingHorizontal: isMobile ? 16 : 24, paddingLeft: isMobile ? 24 : 32 }]}>
                    <View style={styles.questionNumber}>
                      <Text style={styles.numberText}>
                        {String(index + 1).padStart(2, '0')}
                      </Text>
                    </View>
                    <Text style={[
                      styles.questionText,
                      isOpen && styles.questionTextOpen,
                      { fontSize: isMobile ? 14 : 15 }
                    ]}>
                      {faq.q}
                    </Text>
                    <View style={[
                      styles.chevronContainer,
                      isOpen && styles.chevronContainerOpen
                    ]}>
                      <Animated.Text 
                        style={[
                          styles.chevronIcon,
                          { transform: [{ rotate }] }
                        ]}
                      >
                        ▼
                      </Animated.Text>
                    </View>
                  </View>

                  {/* Answer Section */}
                  <Animated.View style={[
                    styles.answerContainer,
                    { 
                      height: expandHeight,
                      opacity: animatedValues[index]
                    }
                  ]}>
                    <View 
                      onLayout={(e) => {
                        const { height } = e.nativeEvent.layout;
                        if (height > 0) {
                          setHeights(prev => ({ ...prev, [index]: height }));
                        }
                      }}
                      style={[styles.answerInner, { paddingHorizontal: isMobile ? 16 : 24, paddingBottom: isMobile ? 16 : 24, paddingLeft: isMobile ? 24 : 32 }]}
                    >
                      <View style={styles.answerDivider} />
                      <Text style={[styles.answerText, { fontSize: isMobile ? 13 : 14 }]}>{faq.a}</Text>
                      <View style={styles.answerMeta}>
                        <View style={styles.metaBadge}>
                          <Text style={styles.metaText}>S&P Group</Text>
                        </View>
                      </View>
                    </View>
                  </Animated.View>

                  {/* Bottom Border Glow */}
                  <View style={[
                    styles.bottomGlow,
                    isOpen && styles.bottomGlowActive
                  ]} />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Bottom CTA */}
        <View style={[styles.ctaSection, { marginTop: isMobile ? 40 : 60, marginBottom: isMobile ? 60 : 80 }]}>
          <Text style={styles.ctaText}>Still have questions?</Text>
          <TouchableOpacity style={styles.ctaButton}>
            <Text style={styles.ctaButtonText}>Contact Us</Text>
            <Text style={styles.ctaArrow}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Floating Decorative Elements */}
      <View style={styles.decorativeElements} pointerEvents="none">
        <View style={styles.floatingDot1} />
        <View style={styles.floatingDot2} />
        <View style={styles.floatingLine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.darkNavy,
    position: 'relative',
    overflow: 'hidden',
  },

  // Background Layer
  backgroundLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  glowOrb1: {
    position: 'absolute',
    top: -200,
    right: -100,
    width: 500,
    height: 500,
    backgroundColor: 'rgba(201, 162, 39, 0.05)',
    borderRadius: 250,
  },
  glowOrb2: {
    position: 'absolute',
    bottom: -150,
    left: -150,
    width: 400,
    height: 400,
    backgroundColor: 'rgba(110, 144, 184, 0.04)',
    borderRadius: 200,
  },
  gridPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.015)',
  },

  // Content Wrapper
  contentWrapper: {
    position: 'relative',
    zIndex: 1,
    maxWidth: 800,
    marginHorizontal: 'auto',
  },

  // Header Section
  headerSection: {
    alignItems: 'center',
    marginTop: 80,
    marginBottom: 60,
  },
  headerBadge: {
    backgroundColor: 'rgba(201, 162, 39, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.25)',
    marginBottom: 20,
  },
  badgeText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 3,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: 44,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 16,
  },
  goldText: {
    color: colors.gold,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    maxWidth: 400,
  },
  headerDivider: {
    width: 60,
    height: 2,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
    marginTop: 30,
  },

  // FAQ Container
  faqContainer: {
    paddingHorizontal: 0,
  },

  // FAQ Item Wrapper
  faqItemWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  itemGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(201, 162, 39, 0.08)',
    borderRadius: 16,
    ...Platform.select({
      web: {
        boxShadow: `0 0 20px ${colors.gold}4d`,
      },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
    }),
  },

  // FAQ Item Card
  faqItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    overflow: 'hidden',
    position: 'relative',
  },
  faqItemOpen: {
    borderColor: 'rgba(201, 162, 39, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },

  // Left Accent
  leftAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 4,
  },
  accentBar: {
    width: 2,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: 1,
  },
  accentBarActive: {
    backgroundColor: colors.gold,
  },
  accentGlow: {
    position: 'absolute',
    top: 0,
    left: -10,
    bottom: 0,
    width: 20,
    backgroundColor: 'rgba(201, 162, 39, 0)',
  },
  accentGlowActive: {
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
  },

  // Question Row
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
    paddingLeft: 32,
  },
  questionNumber: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(201, 162, 39, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  numberText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 11,
    fontWeight: '700',
    color: colors.gold,
  },
  questionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.white,
    lineHeight: 24,
    paddingRight: 16,
  },
  questionTextOpen: {
    color: colors.gold,
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronContainerOpen: {
    backgroundColor: 'rgba(201, 162, 39, 0.1)',
    borderColor: 'rgba(201, 162, 39, 0.2)',
  },
  chevronIcon: {
    fontSize: 10,
    color: colors.muted,
  },

  // Answer Container
  answerContainer: {
    overflow: 'hidden',
  },
  answerInner: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingLeft: 32,
  },
  answerDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginBottom: 20,
  },
  answerText: {
    fontSize: 14,
    color: colors.lightMuted,
    lineHeight: 26,
  },
  answerMeta: {
    flexDirection: 'row',
    marginTop: 16,
  },
  metaBadge: {
    backgroundColor: 'rgba(201, 162, 39, 0.08)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  metaText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.gold,
    letterSpacing: 0.5,
  },

  // Bottom Glow
  bottomGlow: {
    position: 'absolute',
    bottom: 0,
    left: 32,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0)',
  },
  bottomGlowActive: {
    height: 2,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },

  // CTA Section
  ctaSection: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 80,
  },
  ctaText: {
    fontSize: 14,
    color: colors.muted,
    marginBottom: 16,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(201, 162, 39, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.25)',
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  ctaButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gold,
    marginRight: 10,
  },
  ctaArrow: {
    fontSize: 16,
    color: colors.gold,
  },

  // Decorative Elements
  decorativeElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingDot1: {
    position: 'absolute',
    top: '30%',
    right: '10%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },
  floatingDot2: {
    position: 'absolute',
    top: '60%',
    left: '8%',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(110, 144, 184, 0.3)',
  },
  floatingLine: {
    position: 'absolute',
    top: '45%',
    right: '5%',
    width: 40,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
    transform: [{ rotate: '-45deg' }],
  },
});

export { faqs };