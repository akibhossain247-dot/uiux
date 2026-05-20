import React from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, Animated } from 'react-native';
import { useFadeIn, useSlideUp } from '@/shared/hooks/useAnimations';

const mono: any = Platform.OS === 'web' ? "'JetBrains Mono', monospace" : 'monospace';
const serif: any = Platform.OS === 'web' ? "'Cormorant Garamond', Georgia, serif" : 'serif';

const colors = {
  gold: '#C9A227',
  goldGlow: 'rgba(201,162,39,0.22)',
  navy2: '#0C1A30',
  muted: '#6E90B8',
  text: '#DDE6F5',
  white: '#FFFFFF',
};

function useBreakpoint() {
  const [w, setW] = React.useState(Dimensions.get('window').width);
  React.useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setW(window.width));
    return () => sub?.remove?.();
  }, []);
  if (w < 480) return { bp: 'xs', w };
  if (w < 768) return { bp: 'sm', w };
  if (w < 1024) return { bp: 'md', w };
  return { bp: 'lg', w };
}

const ITEMS = [
  { icon: '🛡️', name: 'ACRA Singapore',     bg: 'rgba(201,162,39,0.10)', accent: colors.gold,    border: 'rgba(201,162,39,0.22)' },
  { icon: '📄', name: 'Exempt Private Ltd.', bg: 'rgba(37,99,235,0.10)',  accent: '#93c5fd',       border: 'rgba(37,99,235,0.22)'  },
  { icon: '✓',  name: 'UEN 202445619R',      bg: 'rgba(5,150,105,0.10)',  accent: '#34d399',       border: 'rgba(5,150,105,0.22)'  },
  { icon: '⭐', name: 'Vision Exchange HQ',  bg: 'rgba(201,162,39,0.10)', accent: colors.gold,    border: 'rgba(201,162,39,0.22)' },
  { icon: '✓',  name: 'BCA Compliant',       bg: 'rgba(5,150,105,0.10)',  accent: '#34d399',       border: 'rgba(5,150,105,0.22)'  },
];

export default function TrustBar() {
  const { bp, w } = useBreakpoint();
  const isMobile = bp === 'xs' || bp === 'sm';
  const isTablet = bp === 'md';

  const containerAnim = useFadeIn(700, 100);
  const labelAnim = useFadeIn(600, 200);
  const item0 = useFadeIn(500, 300);
  const item1 = useFadeIn(500, 400);
  const item2 = useFadeIn(500, 500);
  const item3 = useFadeIn(500, 600);
  const item4 = useFadeIn(500, 700);
  const itemAnims = [item0, item1, item2, item3, item4];

  const hPad = isMobile ? 16 : isTablet ? 32 : 80;
  const itemGap = isMobile ? 14 : isTablet ? 28 : 40;

  return (
    <Animated.View style={[styles.container, { paddingHorizontal: hPad, opacity: containerAnim.opacity }]}>
      {/* Top edge hairline */}
      <View style={styles.topEdge} />
      {/* Bottom edge hairline */}
      <View style={styles.bottomEdge} />

      <View style={[styles.inner, { gap: isMobile ? 12 : 28 }]}>

        {/* Label block */}
        <Animated.View style={[styles.labelBlock, { opacity: labelAnim.opacity }]}>
          <View style={styles.labelDot} />
          <Text style={styles.label}>Trusted &amp; Registered</Text>
        </Animated.View>

        {/* Vertical divider – hide on mobile */}
        {!isMobile && <View style={styles.divider} />}

        {/* Items */}
        <View style={[styles.items, { gap: itemGap, flexWrap: isMobile ? 'wrap' : 'nowrap' }]}>
          {ITEMS.map((item, i) => (
            <Animated.View key={i} style={{ opacity: itemAnims[i].opacity }}>
              <View style={styles.item}>
                {/* Icon pill */}
                <View
                  style={[
                    styles.iconWrap,
                    {
                      backgroundColor: item.bg,
                      borderColor: item.border,
                    },
                  ]}
                >
                  <Text style={styles.iconText}>{item.icon}</Text>
                </View>

                {/* Name */}
                <Text style={[styles.name, { color: item.accent }]}>{item.name}</Text>
              </View>

              {/* Per-item bottom glow dot on mobile */}
              {isMobile && <View style={[styles.itemGlowDot, { backgroundColor: item.accent }]} />}
            </Animated.View>
          ))}
        </View>

        {/* Right verified badge – desktop only */}
        {!isMobile && !isTablet && (
          <Animated.View style={[styles.verifiedBadge, { opacity: item4.opacity }]}>
            <View style={styles.verifiedDot} />
            <Text style={styles.verifiedText}>VERIFIED</Text>
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.navy2,
    paddingVertical: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(201,162,39,0.14)',
  },
  bottomEdge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.045)',
  },
  inner: {
    maxWidth: 1320,
    width: '100%',
    marginHorizontal: 'auto' as any,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },

  // Label
  labelBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  labelDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.gold,
    opacity: 0.7,
  },
  label: {
    fontFamily: mono,
    fontSize: 9.5,
    color: colors.muted,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },

  divider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.055)',
    flexShrink: 0,
  },

  // Items row
  items: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    position: 'relative',
  },
  itemGlowDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    opacity: 0.4,
    alignSelf: 'center',
    marginTop: 4,
  },

  // Icon
  iconWrap: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 12,
  },

  // Name
  name: {
    fontFamily: mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  // Verified badge
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 20,
    backgroundColor: 'rgba(201,162,39,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.18)',
    marginLeft: 4,
  },
  verifiedDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  verifiedText: {
    fontFamily: mono,
    fontSize: 8.5,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1.8,
  },
});