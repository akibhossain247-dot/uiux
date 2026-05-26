import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity, Animated, useWindowDimensions } from 'react-native';
import { useResponsive } from '@/shared/hooks/useResponsive';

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
  const responsive = useResponsive();
  const { width } = responsive;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1200;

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

  const colWidth = isMobile ? '100%' : isTablet ? '46%' : '22%';
  const colStyle = [styles.column, { width: colWidth }];

  const logoSectionStyle = [
    styles.logoSection,
    isMobile && ({ justifyContent: 'center' } as const)
  ];
  const descriptionStyle = [
    styles.description,
    isMobile && ({ textAlign: 'center' } as const)
  ];
  const uenBadgeStyle = [
    styles.uenBadge,
    isMobile && ({ justifyContent: 'center' } as const)
  ];
  const socialLabelStyle = [
    styles.socialLabel,
    isMobile && ({ textAlign: 'center' } as const)
  ];
  const socialStyle = [
    styles.social,
    isMobile && ({ justifyContent: 'center' } as const)
  ];

  const columnHeaderStyle = [
    styles.columnHeader,
    isMobile && ({ marginBottom: 12 } as const)
  ];

  const linkItemStyle = [
    styles.linkItem,
    isMobile && ({ marginBottom: 8 } as const)
  ];

  const bottomContentStyle = [
    styles.bottomContent,
    isMobile && ({ flexDirection: 'column', alignItems: 'center', rowGap: 12 } as const)
  ];
  const copyrightStyle = [
    styles.copyright,
    isMobile && ({ justifyContent: 'center', width: '100%', flexWrap: 'wrap' } as const)
  ];
  const copyStyle = [
    styles.copy,
    isMobile && ({ textAlign: 'center', lineHeight: 18 } as const)
  ];
  const legalStyle = [
    styles.legal,
    isMobile && ({ justifyContent: 'center', width: '100%', marginTop: 8 } as const)
  ];
  const legalDividerStyle = [
    styles.legalDivider,
    isMobile && ({ marginHorizontal: 8 } as const)
  ];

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
      <View style={[styles.main, {
        paddingVertical: isMobile ? 44 : 72,
        paddingHorizontal: isMobile ? 16 : 52,
      }]}>
        <View style={styles.grid}>
          {/* Column 1 - About */}
          <View style={colStyle}>
            <View style={logoSectionStyle}>
              <View style={styles.logoIconWrapper}>
                <View style={styles.logoGlow} />
                <View style={styles.logoIcon}>
                  <Text style={styles.logoIconText}>S&P</Text>
                </View>
              </View>
              <Text style={styles.logoName}>S&P Group</Text>
            </View>
            <View style={styles.descriptionBox}>
              <Text style={descriptionStyle}>
                S&P Group of Companies Pte. Ltd. — Singapore's trusted partner in construction and management consultancy.
              </Text>
              <View style={uenBadgeStyle}>
                <Text style={styles.uenText}>UEN: 202445619R</Text>
                <View style={styles.uenDot} />
                <Text style={styles.uenText}>ACRA Registered</Text>
              </View>
            </View>
            <View style={styles.socialSection}>
              <Text style={socialLabelStyle}>Connect With Us</Text>
              <View style={socialStyle}>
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
          <View style={colStyle}>
            <View style={columnHeaderStyle}>
              <View style={styles.columnAccent} />
              <Text style={styles.columnTitle}>Company</Text>
            </View>
            <View style={styles.links}>
              {['About Us', 'Leadership', 'Our Journey', 'Why S&P Group', 'Careers'].map((link, i) => (
                <TouchableOpacity key={i} style={linkItemStyle}>
                  <View style={styles.linkArrow}>
                    <Text style={styles.linkArrowText}>›</Text>
                  </View>
                  <Text style={styles.link}>{link}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Column 3 - Services */}
          <View style={colStyle}>
            <View style={columnHeaderStyle}>
              <View style={styles.columnAccent} />
              <Text style={styles.columnTitle}>Services</Text>
            </View>
            <View style={styles.links}>
              {['Construction', 'Major Upgrading', 'A&A Works', 'Consultancy', 'Project Management'].map((link, i) => (
                <TouchableOpacity key={i} style={linkItemStyle}>
                  <View style={styles.linkArrow}>
                    <Text style={styles.linkArrowText}>›</Text>
                  </View>
                  <Text style={styles.link}>{link}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Column 4 - Quick Links */}
          <View style={colStyle}>
            <View style={columnHeaderStyle}>
              <View style={styles.columnAccent} />
              <Text style={styles.columnTitle}>Quick Links</Text>
            </View>
            <View style={styles.links}>
              {['Contact Us', 'ACRA Registration', 'Staff Portal', 'Privacy Policy', 'Terms of Service'].map((link, i) => (
                <TouchableOpacity key={i} style={linkItemStyle}>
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
      <View style={[styles.bottomBar, {
        paddingHorizontal: isMobile ? 16 : 52,
      }]}>
        <View style={bottomContentStyle}>
          <View style={copyrightStyle}>
            <View style={styles.copyrightIcon}>
              <Text style={styles.copyrightIconText}>©</Text>
            </View>
            <Text style={copyStyle}>
              2024–2026 S&P Group of Companies Pte. Ltd. · UEN 202445619R
            </Text>
          </View>
          <View style={legalStyle}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((link, i) => (
              <TouchableOpacity key={i} style={styles.legalLinkItem}>
                <Text style={styles.legalLink}>{link}</Text>
                {i < 2 && <View style={legalDividerStyle} />}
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
    overflow: 'hidden',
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
  },
  grid: {
    maxWidth: 1300,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 32,
  },
  gridMobile: { flexDirection: 'column' },
  gridTablet: { flexWrap: 'wrap' },
  column: {
    // Allows column to wrap dynamically governed by colStyle width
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
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    backgroundColor: 'rgba(201, 162, 39, 0.2)',
    borderRadius: 10,
  },
  logoIcon: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoIconText: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : (Platform.OS === 'ios' ? 'Georgia' : 'serif'),
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
  logoName: {
    fontFamily: Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : (Platform.OS === 'ios' ? 'Georgia' : 'serif'),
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
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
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
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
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
    borderRadius: 8,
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
    fontFamily: Platform.OS === 'web' ? "'JetBrains Mono', monospace" : (Platform.OS === 'ios' ? 'Courier' : 'monospace'),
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
    paddingVertical: 20,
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
    flexWrap: 'wrap',
    justifyContent: 'center',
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