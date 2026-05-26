import React, { Suspense } from 'react';
import { Animated, Platform, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { usePortalStore } from '@portal/context/PortalState';
import PortalLayout from '@portal/components/layout/PortalLayout';
import { usePortalTheme } from '@portal/context/theme';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';
import { resolveComponent, findMenuIdByPath, ModuleSkeleton } from './ModuleRegistry';
import AppSwitcherDropdown from '@portal/components/ui/AppSwitcherDropdown';
import ThemePanel from '@portal/components/ui/ThemePanel';
import UserDropdown from '@portal/components/ui/UserDropdown';
import NotificationPanel from '@portal/components/ui/NotificationPanel';
import { ThemeProvider } from '@portal/context/ThemeProvider';

interface PortalProps {
  initialRoute?: string;
  onNavigate?: (path: string) => void;
}

function routeToTab(route: string) {
  return findMenuIdByPath(route);
}

export default function Portal({ initialRoute = 'dashboard', onNavigate: externalOnNavigate }: PortalProps) {
  const activeTab = usePortalStore(s => s.activeTab);
  const setActiveTab = usePortalStore(s => s.setActiveTab);
  const menuModules = usePortalStore(s => s.menuModules);
  const isLoadingMenu = usePortalStore(s => s.isLoadingMenu);
  const fetchMenuModules = usePortalStore(s => s.fetchMenuModules);
  const isThemePanelOpen = usePortalStore(s => s.isThemePanelOpen);
  const isNotifOpen = usePortalStore(s => s.isNotifOpen);
  const isUserDropOpen = usePortalStore(s => s.isUserDropOpen);
  const isAppSwitcherOpen = usePortalStore(s => s.isAppSwitcherOpen);
  const setOverlay = usePortalStore(s => s.setOverlay);

  const { colors, animationsEnabled, shadows, isDark } = usePortalTheme();
  const { width, height, isPhone, isTablet, isDesktop } = useBreakpoint();

  const panelWidth = React.useMemo(() => {
    if (isDesktop) return 500;
    if (isTablet) return Math.min(460, Math.round(width * 0.72));
    return width;
  }, [width, isTablet, isDesktop]);

  const themePanelSlide = React.useRef(new Animated.Value(width)).current;
  const notifPanelSlide = React.useRef(new Animated.Value(width)).current;
  const overlayOpacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (menuModules.length === 0 && !isLoadingMenu) {
      fetchMenuModules();
    }
  }, [menuModules.length, isLoadingMenu, fetchMenuModules]);

  const lastProcessedRoute = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!initialRoute) return;
    
    // Only sync if initialRoute changed from the outside (e.g. URL change)
    if (initialRoute !== lastProcessedRoute.current) {
      const targetTab = routeToTab(initialRoute);
      if (activeTab !== targetTab) {
        setActiveTab(targetTab);
        return;
      }
      lastProcessedRoute.current = initialRoute;
    }
  }, [initialRoute, activeTab, setActiveTab]);

  React.useEffect(() => {
    const anyOpen = isThemePanelOpen || isNotifOpen || isUserDropOpen;

    Animated.parallel([
      Animated.timing(themePanelSlide, {
        toValue: isThemePanelOpen ? width - panelWidth : width,
        duration: animationsEnabled ? 320 : 0,
        useNativeDriver: true,
      }),
      Animated.timing(notifPanelSlide, {
        toValue: isNotifOpen ? width - panelWidth : width,
        duration: animationsEnabled ? 320 : 0,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: anyOpen ? 1 : 0,
        duration: animationsEnabled ? 240 : 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    animationsEnabled,
    isNotifOpen,
    isThemePanelOpen,
    isUserDropOpen,
    width,
    panelWidth,
  ]);

  React.useEffect(() => {
    if (!activeTab || Platform.OS !== 'web') return;

    const hasPendingRouteSync =
      !!initialRoute &&
      initialRoute !== lastProcessedRoute.current &&
      routeToTab(initialRoute) !== activeTab;

    if (hasPendingRouteSync) return;

    try {
      router.setParams({ module: activeTab });
    } catch (error) {
      console.warn('Could not sync portal URL params:', error);
    }
  }, [activeTab, initialRoute]);

  const handleNavigate = React.useCallback(
    (target: string) => {
      const tab = target.includes('/') ? routeToTab(target) : target;
      setActiveTab(tab);
      setOverlay('isThemePanelOpen', false);
      setOverlay('isNotifOpen', false);
      setOverlay('isUserDropOpen', false);
      externalOnNavigate?.(target);
    },
    [externalOnNavigate, setActiveTab, setOverlay],
  );

  const ActiveComponent = React.useMemo(() => resolveComponent(activeTab), [activeTab]);
  const anyOpen = React.useMemo(() => isThemePanelOpen || isNotifOpen || isUserDropOpen, [isThemePanelOpen, isNotifOpen, isUserDropOpen]);

  const closeOverlays = React.useCallback(() => {
    setOverlay('isThemePanelOpen', false);
    setOverlay('isNotifOpen', false);
    setOverlay('isUserDropOpen', false);
  }, [setOverlay]);

  return (
    <ThemeProvider>
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <PortalLayout activeItem={activeTab} onNavigate={handleNavigate}>
          <Suspense fallback={<ModuleSkeleton />}> 
            <ActiveComponent />
          </Suspense>
        </PortalLayout>

        <AppSwitcherDropdown
          visible={isAppSwitcherOpen}
          onClose={() => setOverlay('isAppSwitcherOpen', false)}
          currentApp="admin"
          onSwitch={(appId) => console.log('Switch to app:', appId)}
        />

        <UserDropdown visible={isUserDropOpen} onClose={() => setOverlay('isUserDropOpen', false)} />

        {anyOpen && (
          <Animated.View
            style={[
              styles.overlay,
              {
                opacity: overlayOpacity,
                width,
                height,
                backgroundColor: isDark ? 'rgba(0,0,0,0.62)' : 'rgba(7,16,31,0.32)',
              } as any,
            ]}
          >
            <TouchableOpacity style={StyleSheet.absoluteFillObject} activeOpacity={1} onPress={closeOverlays} />
          </Animated.View>
        )}

        <Animated.View
          style={[
            styles.drawer,
            {
              width: panelWidth,
              height,
              transform: [{ translateX: themePanelSlide }],
              backgroundColor: colors.bgCard,
              borderLeftColor: colors.borderBright,
              ...shadows.xl,
            },
          ]}
        >
          <ThemePanel />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawer,
            {
              width: panelWidth,
              height,
              transform: [{ translateX: notifPanelSlide }],
              backgroundColor: colors.bgCard,
              borderLeftColor: colors.borderBright,
              ...shadows.xl,
            },
          ]}
        >
          <NotificationPanel />
        </Animated.View>
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...Platform.select({
      web: {
        height: '100%',
        minHeight: '100vh',
        overflow: 'hidden',
      } as any,
    }),
  },
  overlay: {
    position: 'absolute',
    zIndex: 1000,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1001,
    borderLeftWidth: 1,
  },
});
