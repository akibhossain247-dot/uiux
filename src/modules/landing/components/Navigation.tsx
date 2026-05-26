import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Animated,
  Dimensions,
  Easing,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBreakpoint } from '@/shared/hooks/useBreakpoint';
import { useResponsive } from '@/shared/hooks/useResponsive';

const isWeb = Platform.OS === 'web';

const colors = {
  gold: '#C9A227',
  goldLt: '#E8BE4A',
  goldDk: '#A07A10',
  navy: '#07101F',
  navy2: '#0C1A30',
  text: '#DDE6F5',
  muted: '#6E90B8',
  white: '#FFFFFF',
};

// Responsive breakpoints
const BP = { sm: 480, md: 768, lg: 1024, xl: 1280 };

function useDeviceSize() {
  const { width } = useWindowDimensions();
  return {
    width,
    isMobile: width < BP.md,
    isTablet: width >= BP.md && width < BP.lg,
    isDesktop: width >= BP.lg,
    isWide: width >= BP.xl,
    // Fine-grained nav compaction
    isCompact: width < BP.lg && width >= BP.md,
  };
}

interface NavigationProps {
  scrollY: Animated.Value;
  onNavigateToSection: (sectionId: string) => void;
  activeSection?: string;
}

const navLinks = [
  { id: 'about',    label: 'About',    icon: '◈' },
  { id: 'services', label: 'Services', icon: '⚙' },
  { id: 'careers',  label: 'Careers',  icon: '★' },
  { id: 'training', label: 'Training', icon: '✦' },
  { id: 'contact',  label: 'Contact',  icon: '✉' },
];

export default function Navigation({ scrollY, onNavigateToSection, activeSection = '' }: NavigationProps) {
  const router = useRouter();
  const device = useDeviceSize();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Animated hamburger lines
  const ham1 = useRef(new Animated.Value(0)).current;
  const ham2 = useRef(new Animated.Value(1)).current;
  const ham3 = useRef(new Animated.Value(0)).current;
  const menuAnim = useRef(new Animated.Value(0)).current;

  // Nav shrink on scroll
  const navHeight = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: device.isMobile ? [60, 56] : [72, 64],
    extrapolate: 'clamp',
  });

  const borderOpacity = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [0.15, 0.35],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    if (!isWeb) return;
    const id = scrollY.addListener(({ value }) => {
      setScrolled(value > 40);
      if (value > 10 && mobileMenuOpen) closeMobileMenu();
    });
    return () => scrollY.removeListener(id);
  }, [scrollY, mobileMenuOpen]);

  const openMobileMenu = () => {
    setMobileMenuOpen(true);
    Animated.parallel([
      Animated.timing(ham1, { toValue: 1, duration: 220, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
      Animated.timing(ham2, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(ham3, { toValue: 1, duration: 220, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
      Animated.timing(menuAnim, { toValue: 1, duration: 280, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  };

  const closeMobileMenu = () => {
    Animated.parallel([
      Animated.timing(ham1, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(ham2, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.timing(ham3, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(menuAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start(() => setMobileMenuOpen(false));
  };

  const toggleMenu = () => mobileMenuOpen ? closeMobileMenu() : openMobileMenu();

  const handleNavClick = useCallback((sectionId: string) => {
    console.log('[Navigation] Navigation link clicked for section:', sectionId);
    // Hardware-optimized scroll with minimal CPU usage
    onNavigateToSection(sectionId);
    if (mobileMenuOpen) closeMobileMenu();
  }, [onNavigateToSection, mobileMenuOpen]);

  const handlePortalClick = useCallback(() => {
    router.push('/login' as any);
  }, []);

  // Computed nav padding based on device
  const navPx = device.isWide ? 48 : device.isDesktop ? 32 : device.isTablet ? 24 : 18;

  return (
    <>
      <Animated.View
        style={[
          styles.nav,
          {
            height: navHeight,
            borderBottomColor: borderOpacity.interpolate
              ? borderOpacity.interpolate({
                  inputRange: [0.15, 0.35],
                  outputRange: ['rgba(201,162,39,0.15)', 'rgba(201,162,39,0.35)'],
                })
              : 'rgba(201,162,39,0.2)',
            backgroundColor: scrolled ? 'rgba(7,16,31,0.99)' : 'rgba(7,16,31,0.92)',
          },
        ]}
      >
        <View style={[styles.navInner, { paddingHorizontal: navPx }]}>

          {/* ── Logo ── */}
          <TouchableOpacity style={styles.logo} activeOpacity={0.85}>
            <View style={styles.logoMark}>
              <View style={styles.logoMarkInner}>
                <Text style={styles.logoMarkText}>S&P</Text>
              </View>
            </View>
            <View style={styles.logoWords}>
              <Text style={styles.logoName}>S&P Group</Text>
              {!device.isMobile && (
                <Text style={styles.logoSub}>· SINGAPORE ·</Text>
              )}
            </View>
          </TouchableOpacity>

          {/* ── Desktop Nav Links ── */}
          {!device.isMobile && (
            <View style={styles.links}>
              {navLinks.map((link) => {
                const active = activeSection === link.id;
                const hovered = hoveredLink === link.id;
                return (
                  <TouchableOpacity
                    key={link.id}
                    style={[
                      styles.link,
                      active && styles.linkActive,
                      hovered && !active && styles.linkHover,
                      // Tighter on tablet
                      device.isCompact && styles.linkCompact,
                    ]}
                    onPress={() => handleNavClick(link.id)}
                    onPressIn={() => setHoveredLink(link.id)}
                    onPressOut={() => setHoveredLink(null)}
                    activeOpacity={0.75}
                  >
                    {!device.isCompact && (
                      <Text style={[styles.linkIcon, active && styles.linkIconActive]}>
                        {link.icon}
                      </Text>
                    )}
                    <Text style={[
                      styles.linkLabel,
                      active && styles.linkLabelActive,
                      hovered && !active && { color: colors.text },
                      device.isCompact && styles.linkLabelCompact,
                    ]}>
                      {link.label}
                    </Text>
                    {active && <View style={styles.activePill} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* ── CTA / Hamburger ── */}
          {!device.isMobile ? (
            <TouchableOpacity style={styles.cta} onPress={handlePortalClick} activeOpacity={0.85}>
              <Text style={styles.ctaLabel}>Access Portal</Text>
              <Text style={styles.ctaArrow}>→</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.ham} onPress={toggleMenu} activeOpacity={0.7}>
              {/* Line 1 */}
              <Animated.View style={[
                styles.hamLine,
                {
                  transform: [
                    { rotate: ham1.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) },
                    { translateY: ham1.interpolate({ inputRange: [0, 1], outputRange: [0, 7] }) },
                  ],
                },
              ]} />
              {/* Line 2 */}
              <Animated.View style={[styles.hamLine, { opacity: ham2, transform: [{ scaleX: ham2 }] }]} />
              {/* Line 3 */}
              <Animated.View style={[
                styles.hamLine,
                {
                  transform: [
                    { rotate: ham3.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-45deg'] }) },
                    { translateY: ham3.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) },
                  ],
                },
              ]} />
            </TouchableOpacity>
          )}

        </View>
      </Animated.View>

      {/* ── Mobile Drawer ── */}
      {device.isMobile && mobileMenuOpen && (
        <Animated.View
          style={[
            styles.drawer,
            {
              opacity: menuAnim,
              transform: [
                {
                  translateY: menuAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {/* Gold rule */}
          <View style={styles.drawerRule} />

          {navLinks.map((link, i) => {
            const active = activeSection === link.id;
            return (
              <TouchableOpacity
                key={link.id}
                style={[styles.drawerLink, active && styles.drawerLinkActive]}
                onPress={() => handleNavClick(link.id)}
                activeOpacity={0.75}
              >
                <Text style={[styles.drawerIcon, active && { color: colors.gold }]}>
                  {link.icon}
                </Text>
                <Text style={[styles.drawerLabel, active && styles.drawerLabelActive]}>
                  {link.label}
                </Text>
                {active && <View style={styles.drawerDot} />}
                <Text style={styles.drawerArrow}>›</Text>
              </TouchableOpacity>
            );
          })}

          <View style={styles.drawerDivider} />

          <TouchableOpacity style={styles.drawerCta} onPress={handlePortalClick} activeOpacity={0.85}>
            <Text style={styles.drawerCtaLabel}>Access Portal</Text>
            <Text style={styles.drawerCtaArrow}>→</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  /* ── Nav Bar ── */
  nav: {
    ...(isWeb
      ? {
          position: 'fixed' as any,
          backdropFilter: 'blur(28px) saturate(2)',
          WebkitBackdropFilter: 'blur(28px) saturate(2)',
        }
      : { position: 'absolute', backgroundColor: 'rgba(7,16,31,0.98)' }),
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201,162,39,0.2)',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
      },
    }),
    elevation: 10,
  },

  navInner: {
    flex: 1,
    height: '100%',
    maxWidth: 1440,
    alignSelf: 'center',
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  /* ── Logo ── */
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoMark: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 0 0 1px rgba(232,190,74,0.4), 0 4px 14px rgba(201,162,39,0.35)',
      },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
    }),
  },
  logoMarkInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMarkText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: 0.3,
    fontFamily: Platform.OS === 'web' ? 'Georgia, serif' : undefined,
  },
  logoWords: {
    gap: 1,
  },
  logoName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.1,
    fontFamily: Platform.OS === 'web' ? 'Georgia, serif' : undefined,
    lineHeight: 20,
  },
  logoSub: {
    fontSize: 8.5,
    color: colors.gold,
    letterSpacing: 2.5,
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
    lineHeight: 13,
  },

  /* ── Desktop Links ── */
  links: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    position: 'relative',
  },
  linkCompact: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  linkActive: {
    backgroundColor: 'rgba(201,162,39,0.1)',
    ...(isWeb ? { boxShadow: 'inset 0 0 0 1px rgba(201,162,39,0.18)' } : {}),
  },
  linkHover: {
    backgroundColor: 'rgba(221,230,245,0.05)',
  },
  linkIcon: {
    fontSize: 11,
    color: colors.muted,
    lineHeight: 14,
  },
  linkIconActive: {
    color: colors.gold,
  },
  linkLabel: {
    fontSize: 13.5,
    fontWeight: '500',
    color: colors.muted,
    letterSpacing: 0.1,
  },
  linkLabelCompact: {
    fontSize: 12.5,
  },
  linkLabelActive: {
    color: colors.gold,
    fontWeight: '600',
  },
  activePill: {
    position: 'absolute',
    bottom: 3,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -12,
    width: 24,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.gold,
    ...(isWeb ? { boxShadow: '0 0 8px rgba(201,162,39,0.7)' } : {}),
  },

  /* ── CTA ── */
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 9,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: colors.gold,
    ...Platform.select({
      web: {
        boxShadow: '0 0 0 1px rgba(232,190,74,0.5), 0 4px 16px rgba(201,162,39,0.3)',
      },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
    }),
  },
  ctaLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
    letterSpacing: 0.2,
  },
  ctaArrow: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },

  /* ── Hamburger ── */
  ham: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5.5,
  },
  hamLine: {
    width: 21,
    height: 1.5,
    backgroundColor: colors.text,
    borderRadius: 2,
  },

  /* ── Mobile Drawer ── */
  drawer: {
    ...(isWeb
      ? {
          position: 'fixed' as any,
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          boxShadow: '0 32px 64px rgba(0,0,0,0.6)',
        }
      : {
          position: 'absolute',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 20 },
          shadowOpacity: 0.5,
          shadowRadius: 40,
          elevation: 18,
        }),
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(7,16,31,0.99)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201,162,39,0.12)',
    paddingBottom: 16,
    zIndex: 9998,
  },
  drawerRule: {
    height: 2,
    marginHorizontal: 18,
    marginBottom: 8,
    borderRadius: 1,
    backgroundColor: 'rgba(201,162,39,0.08)',
    ...(isWeb ? { boxShadow: '0 0 12px rgba(201,162,39,0.1)' } : {}),
  },
  drawerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  drawerLinkActive: {
    backgroundColor: 'rgba(201,162,39,0.07)',
  },
  drawerIcon: {
    fontSize: 14,
    color: colors.muted,
    width: 18,
    textAlign: 'center',
  },
  drawerLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
    letterSpacing: 0.1,
  },
  drawerLabelActive: {
    color: colors.gold,
    fontWeight: '600',
  },
  drawerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
    ...(isWeb ? { boxShadow: '0 0 8px rgba(201,162,39,0.8)' } : {}),
  },
  drawerArrow: {
    fontSize: 20,
    color: colors.muted,
    lineHeight: 22,
  },
  drawerDivider: {
    height: 1,
    marginHorizontal: 18,
    marginVertical: 10,
    backgroundColor: 'rgba(201,162,39,0.08)',
  },
  drawerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 9,
    backgroundColor: colors.gold,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 20px rgba(201,162,39,0.3)',
      },
      default: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
    }),
  },
  drawerCtaLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
    letterSpacing: 0.2,
  },
  drawerCtaArrow: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
});