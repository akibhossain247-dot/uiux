import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ScrollView, StyleSheet, Platform, Animated, View } from 'react-native';
import {
  HeroSection,
  TrustBar,
  AboutSection,
  StatsSection,
  ServicesSection,
  TimelineSection,
  TrainingSection,
  WhyChooseUs,
  SingaporeSection,
  CareersSection,
  TeamSection,
  TestimonialsMarquee,
  FAQSection,
  ContactSection,
  CTASection,
  FooterSection,
  JobApplicationModal,
  CookieBanner,
  ScrollProgressBar,
  ScrollToTopButton,
  ToastNotification,
  useToast,
  AnnouncementBanner,
  Navigation,
} from '@/modules/landing/components';
import { scrollToSection, useActiveSection } from '@/shared/hooks/useScrollReveal';

export default function LandingPage() {
  const [jobModalVisible, setJobModalVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState({ title: '', department: '' });
  const [cookieVisible, setCookieVisible] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);
  const sectionRefs = useRef<Record<string, any>>({});
  const { toasts, showToast, removeToast } = useToast();

  // Track active section for navigation highlighting
  const sectionIds = ['about', 'services', 'careers', 'training', 'contact'];
  const activeSection = useActiveSection(sectionIds, scrollViewRef);

  const handleApplyJob = useCallback((jobTitle: string, jobDepartment: string) => {
    setSelectedJob({ title: jobTitle, department: jobDepartment });
    setJobModalVisible(true);
  }, []);

  const handleJobSubmit = useCallback(() => {
    setJobModalVisible(false);
    showToast('✓ Application submitted! We\'ll be in touch soon.', 'success');
  }, [showToast]);

  const handleNavigateToSection = useCallback((sectionId: string) => {
    scrollToSection(sectionId, scrollViewRef, sectionRefs);
  }, []);

  const handleContactSubmit = useCallback(() => {
    showToast('✓ Message sent! We\'ll respond within 1–2 business days.', 'success');
  }, [showToast]);

  const handleScroll = useCallback(
    Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
      useNativeDriver: true, // Hardware-accelerated scrolling
    }),
    [scrollY]
  );

  // Track exact scroll position for announcement banner visibility
  useEffect(() => {
    let lastScrollY = 0;
    
    const scrollListener = scrollY.addListener(({ value }) => {
      const currentScrollY = value;
      
      // Show only when exactly at top (scrollY === 0)
      if (currentScrollY === 0) {
        setIsAtTop(true);
      } else if (currentScrollY > 0 && lastScrollY <= currentScrollY) {
        // Hide when scrolling down from any position
        setIsAtTop(false);
      }
      
      lastScrollY = currentScrollY;
    });
    
    return () => {
      scrollY.removeListener(scrollListener);
    };
  }, [scrollY]);

  // Helper to set section ref
  const setSectionRef = (sectionId: string) => (ref: any) => {
    if (ref) {
      sectionRefs.current[sectionId] = ref;
    }
  };

  return (
    <View style={styles.container}>
      <Navigation 
        scrollY={scrollY} 
        onNavigateToSection={handleNavigateToSection}
        activeSection={activeSection}
      />
      
      <ScrollProgressBar scrollY={scrollY} />
      
      <AnnouncementBanner message="🎉 S&P Group is now hiring! Check out our open positions." visible={isAtTop} />

      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollView}
        onScroll={handleScroll}
        scrollEventThrottle={8} // Optimized for hardware efficiency
        showsVerticalScrollIndicator={false}
        bounces={false} // Disable bounce for smoother scrolling
      >
        <HeroSection scrollY={scrollY} onNavigateToSection={handleNavigateToSection} />
        <TrustBar />
        <View ref={setSectionRef('about')} id="about">
          <AboutSection />
        </View>
        <StatsSection />
        <View ref={setSectionRef('services')} id="services">
          <ServicesSection />
        </View>
        <TimelineSection />
        <View ref={setSectionRef('training')} id="training">
          <TrainingSection onNavigateToSection={handleNavigateToSection} />
        </View>
        <WhyChooseUs />
        <View ref={setSectionRef('careers')} id="careers">
          <CareersSection onApplyJob={handleApplyJob} />
        </View>
        <TeamSection />
        <SingaporeSection />
        <TestimonialsMarquee />
        <FAQSection />
        <View ref={setSectionRef('contact')} id="contact">
          <ContactSection onSubmit={handleContactSubmit} />
        </View>
        <CTASection />
        <FooterSection />
      </ScrollView>

      <ScrollToTopButton scrollY={scrollY} scrollViewRef={scrollViewRef} />
      
      <CookieBanner visible={cookieVisible} onAccept={() => setCookieVisible(false)} />

      <JobApplicationModal
        visible={jobModalVisible}
        jobTitle={selectedJob.title}
        jobDepartment={selectedJob.department}
        onClose={() => setJobModalVisible(false)}
        onSubmit={handleJobSubmit}
      />

      <ToastNotification toasts={toasts} onRemove={removeToast} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07101F',
  },
  scrollView: {
    flex: 1,
  },
});
