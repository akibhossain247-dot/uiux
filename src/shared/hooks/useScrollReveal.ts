import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, ScrollView } from 'react-native';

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
    // Web: Use native scrollIntoView with precise offset
    const element = document.getElementById(sectionId);
    console.log('[scrollToSection] Web - Found element:', element ? 'YES' : 'NO');
    if (element) {
      // Get navbar height (dynamic based on scroll state)
      const navbarHeight = 75;
      
      // Get element position relative to viewport
      const elementRect = element.getBoundingClientRect();
      const absoluteElementTop = elementRect.top + window.scrollY;
      
      // Calculate final position with offset (navbar + small padding)
      const finalPosition = absoluteElementTop - navbarHeight - 4;
      
      console.log('[scrollToSection] Web - Element position:', {
        elementRect: { top: elementRect.top, bottom: elementRect.bottom },
        windowScrollY: window.scrollY,
        absoluteElementTop,
        navbarHeight,
        finalPosition
      });
      
      // Smooth scroll to position
      window.scrollTo({
        top: finalPosition,
        behavior: 'smooth',
      });
      console.log('[scrollToSection] Web - Successfully scrolled to position:', finalPosition);
    } else {
      console.warn('[scrollToSection] Web - Element not found for ID:', sectionId);
    }
  } else {
    // Mobile: More robust scrolling using ScrollView.scrollToOffset
    const sectionRef = sectionRefs.current[sectionId];
    console.log('[scrollToSection] Mobile - Section ref found:', sectionRef ? 'YES' : 'NO');
    console.log('[scrollToSection] Mobile - ScrollView ref found:', scrollViewRef.current ? 'YES' : 'NO');
    
    if (sectionRef && scrollViewRef.current) {
      // Mobile: Use measureLayout with robust error handling
      sectionRef.measureLayout(
        // @ts-ignore
        scrollViewRef.getInnerViewNode(),
        (x: number, y: number, width: number, height: number) => {
          console.log('[scrollToSection] Mobile - measureLayout success:', { x, y, width, height });
          console.log('[scrollToSection] Mobile - About to scrollTo:', { y: y - 64, animated: true });
          
          scrollViewRef.current?.scrollTo({
            y: y - 75, // Offset for fixed navbar
            animated: true,
          });
          console.log('[scrollToSection] Mobile - Successfully scrolled to y:', y - 70);
        },
        (error: any) => {
          console.warn('[scrollToSection] Mobile - measureLayout failed:', error);
          // Fallback: try direct scrollToOffset if measureLayout fails
          console.log('[scrollToSection] Mobile - Trying fallback scrollToOffset...');
          
          // Simple fallback: scroll to section index-based position
          // This is less precise but more reliable
          const sectionIndex = ['about', 'services', 'careers', 'training', 'contact'].indexOf(sectionId);
          if (sectionIndex !== -1) {
            const approximateY = sectionIndex * 800; // Rough estimate
            scrollViewRef.current?.scrollTo({
              y: approximateY - 64,
              animated: true,
            });
            console.log('[scrollToSection] Mobile - Fallback scrollTo:', { y: approximateY - 64, animated: true });
          }
        }
      );
    } else {
      console.warn('[scrollToSection] Mobile - Missing sectionRef or scrollViewRef for section:', sectionId);
    }
  }
}
