import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, TouchableOpacity, Animated } from 'react-native';

const { width, height } = Dimensions.get('window');
const isMobile = width < 768;
const isTablet = width >= 768 && width < 1200;

const colors = {
  gold: '#C9A227',
  navy: '#07101F',
  navyDarker: '#050A14',
  darkNavy: '#030609',
  white: '#FFFFFF',
  muted: '#6E90B8',
  text: '#DDE6F5',
  lightMuted: '#8BA7C8',
};

/**
 * Premium Animated Footer Section
 * - Ultra-premium editorial aesthetic
 * - Animated background glow effects
 * - High-contrast design with accent glows
 * - Rich visual hierarchy
 */
export default function PremiumFooterSection() {
  const glowPulse = useRef(new Animated.Value(0)).current;
  const lineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: false,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Line animation
    Animated.timing(lineAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: false,
    }).start();
  }, []);

  const glowOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const lineWidth = lineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      {/* Animated Background Layer */}
      <View style={styles.backgroundLayer}>
        <Animated.View style={[styles.glowOrb1, { opacity: glowOpacity }]} />
        <View style={styles.glowOrb2} />
        <View style={styles.gridPattern} />
        <View style={styles.gradientTop} />
      </View>

      {/* Animated Divider Line */}
      <View style={styles.dividerContainer}>
        <Animated.View style={[styles.dividerLine, { width: lineWidth }]} />
        <View style={styles.dividerCenter}>
          <View style={styles.dividerDot} />
        </View>
      </View>

      {/* Main Footer Content */}
      <View style={styles.main}>
        <View style={[styles.grid, isMobile && styles.gridMobile, isTablet && styles.gridTablet]}>
          {/* Column 1 - About */}
          <View style={styles.column}>
            <View style={styles.logoSection}>
              <View style={styles.logoIconWrapper}>
                <View style={styles.logoGlow} />
                <View style={styles.logoIcon}>
                  <Text style={styles.logoIconText}>S&P</Text>
                </View>
              </View>
              <Text style={styles.logoName}>S&P Group</Text>
            </View>
            <View style={styles.descriptionBox}>
              <Text style={styles.description}>
                S&P Group of Companies Pte. Ltd. — Singapore's trusted partner in construction and management consultancy.
              </Text>
              <View style={styles.uenBadge}>
                <Text style={styles.uenText}>UEN: 202445619R</Text>
                <View style={styles.uenDot} />
                <Text style={styles.uenText}>ACRA Registered</Text>
              </View>
            </View>
            <View style={styles.socialSection}>
              <Text style={styles.socialLabel}>Connect With Us</Text>
              <View style={styles.social}>
                {['in', '✉', '📞'].map((icon, i) => (
                  <TouchableOpacity key={i} style={styles.socialBtn} activeOpacity={0.8}>
                    <View style={styles.socialBtnInner}>
                      <Text style={styles.socialText}>{icon}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Column 2 - Company */}
          <View style={styles.column}>
            <View style={styles.columnHeader}>
              <View style={styles.columnAccent} />
              <Text style={styles.columnTitle}>Company</Text>
            </View>
            <View style={styles.links}>
              {['About Us', 'Leadership', 'Our Journey', 'Why S&P Group', 'Careers'].map((link, i) => (
                <TouchableOpacity key={i} style={styles.linkItem}>
                  <View style={styles.linkArrow}>
                    <Text style={styles.linkArrowText}>›</Text>
                  </View>
                  <Text style={styles.link}>{link}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Column 3 - Services */}
          <View style={styles.column}>
            <View style={styles.columnHeader}>
              <View style={styles.columnAccent} />
              <Text style={styles.columnTitle}>Services</Text>
            </View>
            <View style={styles.links}>
              {['Construction', 'Major Upgrading', 'A&A Works', 'Consultancy', 'Project Management'].map((link, i) => (
                <TouchableOpacity key={i} style={styles.linkItem}>
                  <View style={styles.linkArrow}>
                    <Text style={styles.linkArrowText}>›</Text>
                  </View>
                  <Text style={styles.link}>{link}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Column 4 - Quick Links */}
          <View style={styles.column}>
            <View style={styles.columnHeader}>
              <View style={styles.columnAccent} />
              <Text style={styles.columnTitle}>Quick Links</Text>
            </View>
            <View style={styles.links}>
              {['Contact Us', 'ACRA Registration', 'Staff Portal', 'Privacy Policy', 'Terms of Service'].map((link, i) => (
                <TouchableOpacity key={i} style={styles.linkItem}>
                  <View style={styles.linkArrow}>
                    <Text style={styles.linkArrowText}>›</Text>
                  </View>
                  <Text style={styles.link}>{link}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomContent}>
          <View style={styles.copyright}>
            <View style={styles.copyrightIcon}>
              <Text style={styles.copyrightIconText}>©</Text>
            </View>
            <Text style={styles.copy}>
              2024–2026 S&P Group of Companies Pte. Ltd. · UEN 202445619R
            </Text>
          </View>
          <View style={styles.legal}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((link, i) => (
              <TouchableOpacity key={i} style={styles.legalLinkItem}>
                <Text style={styles.legalLink}>{link}</Text>
                {i < 2 && <View style={styles.legalDivider} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <Text style={styles.allRights}>All rights reserved.</Text>
      </View>

      {/* Floating Decorations */}
      <View style={styles.decorations}>
        <View style={styles.decoDot1} />
        <View style={styles.decoDot2} />
        <View style={styles.decoLine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.navyDarker,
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
    top: -100,
    left: '30%',
    width: 400,
    height: 200,
    backgroundColor: 'rgba(201, 162, 39, 0.06)',
    borderRadius: 200,
  },
  glowOrb2: {
    position: 'absolute',
    bottom: 0,
    right: -50,
    width: 300,
    height: 150,
    backgroundColor: 'rgba(110, 144, 184, 0.04)',
    borderRadius: 150,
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
    height: 2,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },

  // Divider
  dividerContainer: {
    position: 'relative',
    alignItems: 'center',
    marginTop: -1,
  },
  dividerLine: {
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.2)',
  },
  dividerCenter: {
    position: 'absolute',
    top: -6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: colors.navyDarker,
  },

  // Main Content
  main: {
    position: 'relative',
    zIndex: 1,
    paddingVertical: isMobile ? 52 : 80,
    paddingHorizontal: isMobile ? 20 : 60,
  },
  grid: {
    maxWidth: 1300,
    marginHorizontal: 'auto',
    flexDirection: 'row',
  },
  gridMobile: { flexDirection: 'column' },
  gridTablet: { flexWrap: 'wrap' },
  column: {
    flex: 1,
    marginHorizontal: isMobile ? 0 : 20,
    marginBottom: isMobile ? 40 : 0,
  },

  // Logo Section
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoIconWrapper: {
    position: 'relative',
    marginRight: 14,
  },
  logoGlow: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    backgroundColor: 'rgba(201, 162, 39, 0.2)',
    borderRadius: 14,
  },
  logoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoIconText: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  logoName: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif',
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
  },
  descriptionBox: {
    marginBottom: 24,
  },
  description: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 24,
    marginBottom: 14,
  },
  uenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uenText: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10,
    color: colors.gold,
    fontWeight: '600',
  },
  uenDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.gold,
    marginHorizontal: 10,
  },

  // Social Section
  socialSection: {},
  socialLabel: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 10,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 14,
  },
  social: {
    flexDirection: 'row',
  },
  socialBtn: {
    marginRight: 10,
  },
  socialBtnInner: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.muted,
  },

  // Column Header
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  columnAccent: {
    width: 3,
    height: 16,
    backgroundColor: colors.gold,
    borderRadius: 2,
    marginRight: 12,
  },
  columnTitle: {
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace',
    fontSize: 11,
    fontWeight: '700',
    color: colors.gold,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },

  // Links
  links: {},
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  linkArrow: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  linkArrowText: {
    fontSize: 14,
    color: 'rgba(201, 162, 39, 0.4)',
    fontWeight: '300',
  },
  link: {
    fontSize: 14,
    color: colors.lightMuted,
    fontWeight: '500',
  },

  // Bottom Bar
  bottomBar: {
    position: 'relative',
    zIndex: 1,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 24,
    paddingHorizontal: isMobile ? 20 : 60,
  },
  bottomContent: {
    maxWidth: 1300,
    marginHorizontal: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  copyright: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: isMobile ? 16 : 0,
  },
  copyrightIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  copyrightIconText: {
    fontSize: 12,
    color: colors.muted,
  },
  copy: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '500',
  },
  legal: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legalLinkItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legalLink: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '500',
  },
  legalDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
  },
  allRights: {
    maxWidth: 1300,
    marginHorizontal: 'auto',
    fontSize: 11,
    color: 'rgba(110, 144, 184, 0.5)',
    textAlign: 'center',
  },

  // Decorations
  decorations: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  decoDot1: {
    position: 'absolute',
    top: '30%',
    right: '8%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(201, 162, 39, 0.25)',
  },
  decoDot2: {
    position: 'absolute',
    top: '60%',
    left: '5%',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(110, 144, 184, 0.25)',
  },
  decoLine: {
    position: 'absolute',
    bottom: '40%',
    right: '12%',
    width: 25,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
    transform: [{ rotate: '-45deg' }],
  },
});

export { colors };