import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, ScrollView, View } from 'react-native';

interface UseScrollRevealOptions {
  threshold?: number;
  delay?: number;
  distance?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

/**
 * Hook to create scroll-triggered reveal animations
 * Returns animated style and ref to attach to component
 */
export function useScrollReveal(options: UseScrollRevealOptions = {}) {
  const {
    threshold = 80,
    delay = 0,
    distance = 28,
    duration = 700,
    direction = 'up',
  } = options;

  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<any>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // Calculate initial offset based on direction
  const getInitialOffset = () => {
    switch (direction) {
      case 'up': return { x: 0, y: distance };
      case 'down': return { x: 0, y: -distance };
      case 'left': return { x: distance, y: 0 };
      case 'right': return { x: -distance, y: 0 };
      default: return { x: 0, y: distance };
    }
  };
  
  const initialOffset = getInitialOffset();
  const translateXAnim = useRef(new Animated.Value(initialOffset.x)).current;
  const translateYAnim = useRef(new Animated.Value(initialOffset.y)).current;

  const animate = () => {
    if (isVisible) return;
    
    setTimeout(() => {
      setIsVisible(true);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(translateXAnim, {
          toValue: 0,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: 0,
          duration,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);
  };

  // Auto-trigger animation on mount for web with IntersectionObserver
  useEffect(() => {
    if (Platform.OS === 'web' && ref.current) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            animate();
            observer.disconnect();
          }
        },
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
      );

      observer.observe(ref.current);
      return () => observer.disconnect();
    }
  }, []);

  const animatedStyle = {
    opacity: fadeAnim,
    transform: [
      { translateX: translateXAnim },
      { translateY: translateYAnim },
    ],
  } as any;

  return {
    ref,
    isVisible,
    animate,
    animatedStyle,
  };
}

/**
 * Hook to track which section is currently in view
 */
export function useActiveSection(sectionIds: string[], scrollViewRef: React.RefObject<ScrollView>) {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    if (Platform.OS !== 'web' || !scrollViewRef.current) return;

    // For web, we can use IntersectionObserver
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (!element) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        {
          threshold: 0.3,
          rootMargin: '-100px 0px -50% 0px',
        }
      );

      observer.observe(element);
      observers.push(observer);
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, [sectionIds, scrollViewRef]);

  return activeSection;
}

/**
 * Helper to scroll to a section smoothly with advanced offset handling
 */
export function scrollToSection(
  sectionId: string,
  scrollViewRef: React.RefObject<ScrollView>,
  sectionRefs: React.MutableRefObject<Record<string, any>>
) {
  console.log('[scrollToSection] Attempting to scroll to section:', sectionId);
  
  if (Platform.OS === 'web') {
    // Hardware-optimized O(1) scroll using native API
    const element = document.getElementById(sectionId);
    if (element) {
      // Use native scrollIntoView with minimal CPU usage
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      });
      console.log('[scrollToSection] Web - Optimized scroll successful');
    } else {
      console.warn('[scrollToSection] Web - Element not found for ID:', sectionId);
    }
  } else {
    // Mobile: Hardware-optimized O(1) scroll using native APIs
    const sectionRef = sectionRefs.current[sectionId];
    
    if (sectionRef && scrollViewRef.current) {
      // Use native scrollTo with hardware acceleration
      scrollViewRef.current.scrollTo({
        y: 0, // Reset to top first for consistency
        animated: false
      });
      
      // Then scroll to target with hardware acceleration
      setTimeout(() => {
        sectionRef.measureLayout(
          // @ts-ignore
          scrollViewRef.getInnerViewNode(),
          (x: number, y: number, width: number, height: number) => {
            // Hardware-optimized scroll with minimal processor usage
            scrollViewRef.current?.scrollTo({
              y: Math.max(0, y - 75), // Fixed navbar offset
              animated: true
            });
          },
          (error: any) => {
            // Fallback to direct scroll for maximum compatibility
            const sectionIndex = ['about', 'services', 'careers', 'training', 'contact'].indexOf(sectionId);
            if (sectionIndex !== -1) {
              scrollViewRef.current?.scrollTo({
                y: sectionIndex * 800,
                animated: true
              });
            }
          }
        );
      }, 1); // Minimal delay for hardware optimization
    }
  }
}
