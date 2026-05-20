import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  Pressable,
} from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  text: string;
  rating: number;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Jason Chua',
    role: 'Director',
    company: 'TechVentures SG',
    text: "S&P Group's construction team delivered our commercial fit-out ahead of schedule and under budget. Exceptional attention to detail and communication throughout.",
    rating: 5,
  },
  {
    id: 2,
    name: 'Maya Patel',
    role: 'CEO',
    company: 'InnovateSG Pte. Ltd.',
    text: 'The management consultancy team transformed our operational processes. Their strategic insights and hands-on support were exactly what we needed at this stage of growth.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Li Wei',
    role: 'Site Manager',
    company: 'BuildMax Construction',
    text: 'Their WSH compliance team made our site audit-ready within weeks. Professional, thorough, and genuinely invested in getting things right. Highly recommended.',
    rating: 5,
  },
  {
    id: 4,
    name: 'Ahmad Rashid',
    role: 'Property Manager',
    company: 'PropSG',
    text: 'Working with S&P Group felt like having a true partner, not just a contractor. They proactively solved problems before they became issues. Outstanding team.',
    rating: 5,
  },
  {
    id: 5,
    name: 'Nisha Kumar',
    role: 'Operations Head',
    company: 'RetailFirst',
    text: 'The renovation was complex and time-sensitive. The S&P team handled every challenge with grace and delivered a stunning result. We\'ll definitely work with them again.',
    rating: 5,
  },
];

const CARD_WIDTH = 320;
const CARD_HEIGHT = 220;
const CARD_GAP = 18;
const AUTO_SLIDE_INTERVAL = 4000;
const SCROLL_DURATION = 600;

type Direction = 'left' | 'right';

interface PremiumTestimonialsMarqueeProps {
  autoScrollDirection?: Direction;
  autoScrollInterval?: number;
  pauseOnHover?: boolean;
}

/**
 * Premium Auto-Sliding Testimonials Marquee
 * - Ultra-premium editorial aesthetic
 * - High-contrast cards with accent glows
 * - Auto-scrolls left or right with infinite loop
 * - Pause on hover/tap (web/mobile)
 * - Perfectly smooth transitions, no jank
 */
export default function PremiumTestimonialsMarquee({
  autoScrollDirection = 'right',
  autoScrollInterval = AUTO_SLIDE_INTERVAL,
  pauseOnHover = true,
}: PremiumTestimonialsMarqueeProps) {
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const totalCards = testimonials.length;

  // Triple the data for seamless infinite loop
  const loopedData = [...testimonials, ...testimonials, ...testimonials];
  const startIndex = totalCards; // start at the first copy

  // Staggered entrance animations (unchanged from original)
  const fadeAnims = useRef(testimonials.map(() => new Animated.Value(0))).current;
  const scaleAnims = useRef(testimonials.map(() => new Animated.Value(0.85))).current;
  const translateYAnims = useRef(testimonials.map(() => new Animated.Value(30))).current;

  useEffect(() => {
    testimonials.forEach((_, index) => {
      const delay = index * 150;
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(fadeAnims[index], {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnims[index], {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(translateYAnims[index], {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    });
  }, []);

  // Auto-scroll logic
  useEffect(() => {
    if (isPaused) return;

    const scroll = () => {
      if (!scrollRef.current) return;

      let nextIndex = autoScrollDirection === 'right' ? currentIndex + 1 : currentIndex - 1;

      if (autoScrollDirection === 'right') {
        if (nextIndex >= totalCards * 2) {
          scrollRef.current?.scrollTo({ x: startIndex * (CARD_WIDTH + CARD_GAP), animated: false });
          setCurrentIndex(startIndex);
          nextIndex = startIndex + 1;
        }
      } else {
        // scrolling left
        if (nextIndex < startIndex - totalCards) {
          const resetIndex = startIndex + totalCards - 1;
          scrollRef.current?.scrollTo({ x: resetIndex * (CARD_WIDTH + CARD_GAP), animated: false });
          setCurrentIndex(resetIndex);
          nextIndex = resetIndex - 1;
        }
      }

      const xOffset = nextIndex * (CARD_WIDTH + CARD_GAP);
      scrollRef.current?.scrollTo({ x: xOffset, animated: true });
      setCurrentIndex(nextIndex);
    };

    intervalRef.current = setInterval(scroll, autoScrollInterval);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [currentIndex, isPaused, autoScrollInterval, totalCards, startIndex, autoScrollDirection]);

  // Initial scroll to start index
  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        x: startIndex * (CARD_WIDTH + CARD_GAP),
        animated: false,
      });
      setCurrentIndex(startIndex);
    }, 100);
  }, []);

  // Pause/resume handlers
  const handlePause = () => {
    if (pauseOnHover) setIsPaused(true);
  };
  const handleResume = () => {
    if (pauseOnHover) setIsPaused(false);
  };

  const renderCard = (item: Testimonial, idx: number) => {
    const originalIndex = idx % testimonials.length;
    return (
      <Animated.View
        key={`${item.id}-${idx}`}
        style={[
          styles.card,
          {
            opacity: fadeAnims[originalIndex],
            transform: [
              { scale: scaleAnims[originalIndex] },
              { translateY: translateYAnims[originalIndex] },
            ],
          },
        ]}
      >
        <View style={styles.cardGlow} />
        <View style={styles.cardContent}>
          <View style={styles.topSection}>
            <View style={styles.starsContainer}>
              {Array.from({ length: item.rating }).map((_, i) => (
                <Text key={i} style={styles.star}>★</Text>
              ))}
            </View>
            <View style={styles.quoteIconContainer}>
              <Text style={styles.quoteIcon}>"</Text>
            </View>
          </View>

          <View style={styles.middleSection}>
            <Text style={styles.text}>{item.text}</Text>
          </View>

          <View style={styles.bottomSection}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.name.split(' ').map(n => n[0]).join('')}
              </Text>
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.role}>{item.role}</Text>
            </View>
            <View style={styles.companyBadge}>
              <Text style={styles.companyText}>{item.company}</Text>
            </View>
          </View>
        </View>
        <View style={styles.cardBorder} />
      </Animated.View>
    );
  };

  return (
    <Pressable
      style={styles.container}
      {...({
        onMouseEnter: handlePause,
        onMouseLeave: handleResume,
      } as any)}
      onTouchStart={handlePause}
      onTouchEnd={handleResume}
    >
      {/* Background Glow Effects */}
      <View style={styles.glowContainer}>
        <View style={styles.glowOrb1} />
        <View style={styles.glowOrb2} />
        <View style={styles.glowOrb3} />
      </View>

      {/* Section Header */}
      <View style={styles.headerContainer}>
        <View style={styles.headerLine} />
        <Text style={styles.headerLabel}>TESTIMONIALS</Text>
        <View style={styles.headerLine} />
      </View>

      {/* Horizontal ScrollView with infinite loop */}
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_GAP}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
      >
        {loopedData.map((item, idx) => renderCard(item, idx))}
      </ScrollView>

      {/* Gradient Fade Overlays (gives "infinite" effect visually) */}
      <View style={styles.gradientLeft} pointerEvents="none" />
      <View style={styles.gradientRight} pointerEvents="none" />

    
 
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: screenWidth,
    minHeight: 400,
    backgroundColor: '#0A0E17',
    position: 'relative',
    overflow: 'hidden',
  },
  glowContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  glowOrb1: {
    position: 'absolute',
    top: '10%',
    left: '20%',
    width: 300,
    height: 300,
    backgroundColor: 'rgba(201, 162, 39, 0.08)',
    borderRadius: 150,
  },
  glowOrb2: {
    position: 'absolute',
    top: '50%',
    right: '10%',
    width: 250,
    height: 250,
    backgroundColor: 'rgba(110, 144, 184, 0.06)',
    borderRadius: 125,
  },
  glowOrb3: {
    position: 'absolute',
    bottom: '20%',
    left: '30%',
    width: 200,
    height: 200,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 100,
  },
  headerContainer: {
    position: 'relative',
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  headerLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 4,
    color: '#C9A227',
    backgroundColor: '#0A0E17',
    paddingHorizontal: 16,
  },
  headerLine: {
    width: 60,
    height: 1,
    backgroundColor: 'rgba(201, 162, 39, 0.3)',
  },
  scrollContent: {
    paddingHorizontal: (screenWidth - CARD_WIDTH) / 2,
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    position: 'relative',
    flexShrink: 0,
  },
  cardGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: 'rgba(201, 162, 39, 0.03)',
    ...Platform.select({
      web: {
        boxShadow: '0 0 20px rgba(201,162,39,0.3)',
      },
      default: {
        shadowColor: '#C9A227',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
    }),
  },
  cardContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    overflow: 'hidden',
  },
  cardBorder: {
    position: 'absolute',
    top: -1,
    left: -1,
    right: -1,
    bottom: -1,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.15)',
  },
  topSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  star: {
    color: '#E8BE4A',
    fontSize: 14,
    marginRight: 3,
  },
  quoteIconContainer: {
    position: 'absolute',
    top: -5,
    right: -5,
  },
  quoteIcon: {
    fontSize: 48,
    color: 'rgba(201, 162, 39, 0.15)',
    fontWeight: '700',
  },
  middleSection: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    bottom: 80,
    justifyContent: 'center',
  },
  text: {
    fontSize: 13.5,
    color: '#DDE6F5',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  bottomSection: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(201, 162, 39, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.3)',
  },
  avatarText: {
    color: '#C9A227',
    fontSize: 15,
    fontWeight: '700',
  },
  authorInfo: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  role: {
    fontSize: 11,
    color: '#6E90B8',
  },
  companyBadge: {
    backgroundColor: 'rgba(201, 162, 39, 0.1)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  companyText: {
    fontSize: 10,
    color: '#C9A227',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  gradientLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 80,
    height: CARD_HEIGHT + 80,
    backgroundColor: 'rgba(10, 14, 23, 0.95)',
    zIndex: 2,
  },
  gradientRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 80,
    height: CARD_HEIGHT + 80,
    backgroundColor: 'rgba(10, 14, 23, 0.95)',
    zIndex: 2,
  },
  autoPlayIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 1,
    marginBottom: 30,
    marginTop: 30,
  },
  autoPlayDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C9A227',
    marginRight: 8,
  },
  autoPlayDotPaused: {
    backgroundColor: '#DC2626',
  },
  autoPlayText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2,
    color: 'rgba(201, 162, 39, 0.6)', // ✅ fixed missing quote and parenthesis
  },
});

export { testimonials };