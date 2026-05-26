import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, useWindowDimensions, Platform } from 'react-native';

const colors = {
  gold: '#C9A227',
  darkGold: '#A88A1F',
  navy: '#07101F',
  darkNavy: '#050A12',
  navy2: '#0C1A30',
  white: '#FFFFFF',
  muted: '#6E90B8',
  text: '#DDE6F5',
  lightMuted: '#8BA7C8',
};

interface ContactSectionProps {
  onSubmit?: () => void;
}

/**
 * Premium Animated Contact Section
 * - Ultra-premium editorial aesthetic
 * - Animated background particles
 * - High-contrast cards with accent glows
 * - Smooth form interactions
 */
export default function PremiumContactSection({ onSubmit }: ContactSectionProps) {
  const { width, height } = useWindowDimensions();
  const isMobile = width < 768;

  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Animation refs - initialize once
  const particleAnims = useRef(
    Array.from({ length: 20 }, () => ({
      x: new Animated.Value(Math.random() * width),
      y: new Animated.Value(Math.random() * height),
      opacity: new Animated.Value(Math.random() * 0.3 + 0.1),
      scale: new Animated.Value(Math.random() * 0.5 + 0.5),
      startX: Math.random() * width,
      startY: Math.random() * height,
    }))
  ).current;

  const glowPulse = useRef(new Animated.Value(0)).current;
  const glowPulse2 = useRef(new Animated.Value(1)).current;
  const cardShine = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Particle floating animation
    particleAnims.forEach((particle, index) => {
      const randomX = Math.random() > 0.5 ? 1 : -1;
      const randomY = Math.random() > 0.5 ? 1 : -1;

      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(particle.x, {
              toValue: particle.startX + randomX * 100,
              duration: 3000 + index * 500,
              useNativeDriver: true,
            }),
            Animated.timing(particle.x, {
              toValue: particle.startX,
              duration: 3000 + index * 500,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(particle.y, {
              toValue: particle.startY + randomY * 80,
              duration: 2500 + index * 400,
              useNativeDriver: true,
            }),
            Animated.timing(particle.y, {
              toValue: particle.startY,
              duration: 2500 + index * 400,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();
    });

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Second glow pulse (offset)
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse2, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: false,
        }),
        Animated.timing(glowPulse2, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Card shine effect
    Animated.loop(
      Animated.timing(cardShine, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: false,
      })
    ).start();
  }, []);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!form.message.trim()) newErrors.message = 'Message is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setForm({ name: '', email: '', phone: '', message: '' });
      setErrors({});
      onSubmit?.();
    }, 1000);
  };

  // Interpolate glow opacity
  const glowOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  const glow2Opacity = glowPulse2.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  return (
    <View style={[styles.container, { minHeight: height }]}>
      {/* Animated Background Layer */}
      <View style={styles.backgroundLayer}>
        {/* Main Glow Orbs */}
        <Animated.View style={[styles.glowOrb1, { opacity: glowOpacity }]} />
        <Animated.View style={[styles.glowOrb2, { opacity: glow2Opacity }]} />
        <View style={styles.glowOrb3} />

        {/* Floating Particles */}
        {particleAnims.map((particle, index) => (
          <Animated.View
            key={index}
            style={[
              styles.particle,
              {
                transform: [
                  { translateX: particle.x },
                  { translateY: particle.y },
                  { scale: particle.scale },
                ],
                opacity: particle.opacity,
              },
            ]}
          />
        ))}

        {/* Grid Pattern */}
        <View style={styles.gridPattern} />

        {/* Gradient Overlays */}
        <View style={styles.gradientTop} />
        <View style={styles.gradientBottom} />
      </View>

      {/* Content */}
      <View style={styles.contentWrapper}>
        {/* Section Header */}
        <View style={styles.headerSection}>
          <View style={styles.headerBadge}>
            <Text style={styles.badgeText}>GET IN TOUCH</Text>
          </View>
          <Text style={[styles.headerTitle, { fontSize: isMobile ? 30 : 44 }]}>
            Let's<Text style={styles.goldText}> Connect</Text>
          </Text>
          <Text style={styles.headerSubtitle}>
            Whether you're a potential client, partner, or future employee — we'd love to hear from you.
          </Text>
          <View style={styles.headerDivider}>
            <View style={styles.dividerLine} />
            <View style={styles.dividerDot} />
            <View style={styles.dividerLine} />
          </View>
        </View>

        {/* Contact Grid */}
        <View style={[styles.gridContainer, isMobile ? { flexDirection: 'column', paddingHorizontal: 16, marginBottom: 40 } : { flexDirection: 'row', paddingHorizontal: 40, marginBottom: 60 }]}>
          {/* Left - Info Cards */}
          <View style={[styles.infoColumn, isMobile ? { marginRight: 0, marginBottom: 24 } : { marginRight: 30, marginBottom: 0 }]}>
            {[
              { icon: '📍', label: 'Registered Address', value: '2 Venture Drive, #14-22, Vision Exchange, Singapore 608526', color: colors.gold },
              { icon: '📧', label: 'General Enquiries', value: 'info@spgroupsg.com', color: '#2563EB' },
              { icon: '💼', label: 'Careers', value: 'careers@spgroupsg.com', color: '#2563EB' },
              { icon: '📞', label: 'Phone', value: '+65 6123 4567', color: '#059669' },
              { icon: '🕒', label: 'Business Hours', value: 'Mon – Fri, 9:00 AM – 6:00 PM SGT', color: colors.gold },
            ].map((item, index) => (
              <View key={index} style={styles.infoCard}>
                <View style={[styles.infoCardGlow, { backgroundColor: item.color }]} />
                <View style={styles.infoCardContent}>
                  <View style={[styles.infoIconContainer, { backgroundColor: `${item.color}15` }]}>
                    <Text style={styles.infoIcon}>{item.icon}</Text>
                  </View>
                  <View style={styles.infoDetails}>
                    <Text style={styles.infoLabel}>{item.label}</Text>
                    <Text style={styles.infoValue}>{item.value}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Right - Form Card */}
          <View style={styles.formColumn}>
            {/* Card Shine Effect */}
            <Animated.View
              style={[
                styles.cardShine,
                {
                  transform: [
                    {
                      translateX: cardShine.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-200, 600],
                      }),
                    },
                  ],
                },
              ]}
            />

            {/* Card Glow */}
            <View style={styles.formCardGlow} />

            {/* Form Card */}
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <View style={styles.formIconBadge}>
                  <Text style={styles.formIcon}>✉</Text>
                </View>
                <View style={styles.formTitleGroup}>
                  <Text style={styles.formTitle}>Send Us a Message</Text>
                  <Text style={styles.formSubtitle}>We typically respond within 1–2 business days.</Text>
                </View>
              </View>

              {/* Name & Email Row */}
              <View style={[styles.formRow, isMobile ? { flexDirection: 'column', gap: 0 } : { flexDirection: 'row', gap: 16 }]}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Name</Text>
                  <View style={[
                    styles.inputContainer,
                    focusedField === 'name' && styles.inputFocused,
                    errors.name && styles.inputError,
                  ]}>
                    <TextInput
                      style={styles.input}
                      placeholder="Your name"
                      placeholderTextColor="rgba(110,144,184,0.5)"
                      value={form.name}
                      onChangeText={(text) => setForm({ ...form, name: text })}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                    />
                  </View>
                  {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Email</Text>
                  <View style={[
                    styles.inputContainer,
                    focusedField === 'email' && styles.inputFocused,
                    errors.email && styles.inputError,
                  ]}>
                    <TextInput
                      style={styles.input}
                      placeholder="your@email.com"
                      placeholderTextColor="rgba(110,144,184,0.5)"
                      keyboardType="email-address"
                      value={form.email}
                      onChangeText={(text) => setForm({ ...form, email: text })}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                    />
                  </View>
                  {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                </View>
              </View>

              {/* Phone */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone <Text style={styles.optionalLabel}>(Optional)</Text></Text>
                <View style={[
                  styles.inputContainer,
                  focusedField === 'phone' && styles.inputFocused,
                ]}>
                  <TextInput
                    style={styles.input}
                    placeholder="+65 XXXX XXXX"
                    placeholderTextColor="rgba(110,144,184,0.5)"
                    keyboardType="phone-pad"
                    value={form.phone}
                    onChangeText={(text) => setForm({ ...form, phone: text })}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              {/* Message */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Message</Text>
                <View style={[
                  styles.inputContainer,
                  styles.textareaContainer,
                  focusedField === 'message' && styles.inputFocused,
                  errors.message && styles.inputError,
                ]}>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="Tell us about your project..."
                    placeholderTextColor="rgba(110,144,184,0.5)"
                    multiline
                    numberOfLines={4}
                    value={form.message}
                    onChangeText={(text) => setForm({ ...form, message: text })}
                    onFocus={() => setFocusedField('message')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
                {errors.message && <Text style={styles.errorText}>{errors.message}</Text>}
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
                activeOpacity={0.9}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                <View style={styles.submitBtnGlow} />
                <View style={styles.submitBtnContent}>
                  <Text style={styles.submitBtnText}>
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Text>
                  {!isSubmitting && <Text style={styles.submitBtnArrow}>→</Text>}
                </View>
                <View style={styles.submitBtnBorder} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Floating Decorations */}
      <View style={styles.decorations} pointerEvents="none">
        <View style={styles.decoCircle1} />
        <View style={styles.decoCircle2} />
        <View style={styles.decoLine} />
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
    width: 600,
    height: 600,
    backgroundColor: 'rgba(201, 162, 39, 0.08)',
    borderRadius: 300,
  },
  glowOrb2: {
    position: 'absolute',
    bottom: -200,
    left: -150,
    width: 500,
    height: 500,
    backgroundColor: 'rgba(110, 144, 184, 0.06)',
    borderRadius: 250,
  },
  glowOrb3: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    width: 300,
    height: 300,
    backgroundColor: 'rgba(201, 162, 39, 0.04)',
    borderRadius: 150,
    marginLeft: -150,
    marginTop: -150,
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
  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: 'rgba(5, 10, 18, 0.8)',
  },
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: 'rgba(5, 10, 18, 0.8)',
  },

  // Particles
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(201, 162, 39, 0.4)',
  },

  // Content
  contentWrapper: {
    position: 'relative',
    zIndex: 1,
    maxWidth: 1300,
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
    borderRadius: 12,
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
    maxWidth: 450,
    lineHeight: 24,
  },
  headerDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
  },
  dividerLine: {
    width: 50,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },
  dividerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
    marginHorizontal: 12,
  },

  // Grid Container
  gridContainer: {
    flexDirection: 'row',
  },

  // Info Column
  infoColumn: {
    flex: 1,
  },
  infoCard: {
    position: 'relative',
    marginBottom: 14,
  },
  infoCardGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 10,
    opacity: 0.05,
  },
  infoCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  infoIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  infoIcon: {
    fontSize: 20,
  },
  infoDetails: {
    flex: 1,
  },
  infoLabel: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
    lineHeight: 20,
  },

  // Form Column
  formColumn: {
    flex: 1.2,
    position: 'relative',
  },
  cardShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 100,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    transform: [{ skewX: '-20deg' }],
  },
  formCardGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(201, 162, 39, 0.05)',
    borderRadius: 12,
    ...Platform.select({
      web: {
        boxShadow: `0 0 30px ${colors.gold}33`,
      },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 30,
      },
    }),
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    paddingVertical: 32,
    paddingHorizontal: 32,
    position: 'relative',
    overflow: 'hidden',
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },
  formIconBadge: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(201, 162, 39, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  formIcon: {
    fontSize: 22,
  },
  formTitleGroup: {
    flex: 1,
  },
  formTitle: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 12,
    color: colors.muted,
  },

  // Form Row
  formRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  inputGroup: {
    flex: 1,
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  optionalLabel: {
    fontWeight: '400',
    color: 'rgba(110, 144, 184, 0.6)',
  },
  inputContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  inputFocused: {
    borderColor: 'rgba(201, 162, 39, 0.4)',
    backgroundColor: 'rgba(201, 162, 39, 0.03)',
  },
  inputError: {
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  input: {
    fontSize: 14,
    color: colors.text,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  textareaContainer: {
    minHeight: 110,
  },
  textarea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 11,
    color: '#EF4444',
    marginTop: 6,
  },

  // Submit Button
  submitBtn: {
    position: 'relative',
    marginTop: 8,
  },
  submitBtnGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(201, 162, 39, 0.2)',
    borderRadius: 14,
    opacity: 0,
  },
  submitBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    borderRadius: 14,
    paddingVertical: 16,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.darkNavy,
    marginRight: 10,
  },
  submitBtnArrow: {
    fontSize: 18,
    color: colors.darkNavy,
  },
  submitBtnBorder: {
    position: 'absolute',
    top: -1,
    left: -1,
    right: -1,
    bottom: -1,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'rgba(201, 162, 39, 0.3)',
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },

  // Decorations
  decorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  decoCircle1: {
    position: 'absolute',
    top: '20%',
    right: '5%',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },
  decoCircle2: {
    position: 'absolute',
    bottom: '30%',
    left: '3%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(110, 144, 184, 0.3)',
  },
  decoLine: {
    position: 'absolute',
    top: '60%',
    left: '8%',
    width: 30,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
    transform: [{ rotate: '-45deg' }],
  },
});

export { colors };