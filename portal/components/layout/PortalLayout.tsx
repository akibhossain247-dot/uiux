import React, { useEffect, useMemo, useRef } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Animated,
  Easing,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';
import PortalSidebarWrapper from '@portal/components/sidebar/PortalSidebarWrapper';
import { findMenuItemById } from '@portal/components/ModuleRegistry';

const BREAKPOINTS = {
  phone: 600,
  tablet: 768,
  desktop: 1180,
  wide: 1440,
};

export default function PortalLayout({
  children,
  activeItem,
  onNavigate,
}: {
  children: React.ReactNode;
  activeItem?: string;
  onNavigate?: (id: string) => void;
}) {
  const { width, height } = useWindowDimensions();
  const activeTab = usePortalStore(s => s.activeTab);
  const isMobileMenuOpen = usePortalStore(s => s.isMobileMenuOpen);
  const setMobileMenuOpen = usePortalStore(s => s.setMobileMenuOpen);
  const isSidebarCollapsed = usePortalStore(s => s.isSidebarCollapsed);
  const sidebarWidthFromState = usePortalStore(s => s.sidebarWidth);

  const { colors, animationsEnabled, sidebarTheme } = usePortalTheme();

  const isPhone = width < BREAKPOINTS.phone;
  const isDrawerMode = width < BREAKPOINTS.tablet;
  const isRailMode = width >= BREAKPOINTS.tablet && width < BREAKPOINTS.desktop;
  const showPersistentSidebar = !isDrawerMode;
  const drawerWidth = Math.min(294, Math.max(260, Math.round(width * 0.84)));
  const collapsedForViewport = isSidebarCollapsed;
  const sidebarWidth = collapsedForViewport ? 64 : Math.min(Math.max(sidebarWidthFromState || 272, 248), 302);
  const headerHeight = isPhone ? 52 : isRailMode ? 56 : 60;
  const contentPadding = isPhone ? 7 : isRailMode ? 10 : width >= BREAKPOINTS.wide ? 18 : 13;

  const sidebarSlide = useRef(new Animated.Value(-drawerWidth)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(sidebarSlide, {
        toValue: isMobileMenuOpen ? 0 : -drawerWidth,
        duration: animationsEnabled ? 280 : 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: isMobileMenuOpen ? 1 : 0,
        duration: animationsEnabled ? 220 : 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animationsEnabled, drawerWidth, overlayOpacity, sidebarSlide, isMobileMenuOpen]);

  const closeDrawer = () => setMobileMenuOpen(false);

  const handleSidebarSelect = (menuId: string) => {
    onNavigate?.(menuId);
    if (isDrawerMode) {
      setMobileMenuOpen(false);
    }
  };

  const contentStyle = useMemo(
    () => [
      styles.contentContainer,
      {
        paddingHorizontal: contentPadding,
        paddingTop: isPhone ? 7 : 10,
        paddingBottom: isPhone ? 12 : 20,
        minHeight: Math.max(0, height - headerHeight),
      },
    ],
    [contentPadding, headerHeight, height, isPhone],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.backdrop, { backgroundColor: colors.bg }]} />

      <View style={styles.appShell}>
        {showPersistentSidebar && (
          <View
            style={[
              styles.desktopSidebar,
              {
                width: sidebarWidth,
                height,
                borderRightColor: sidebarTheme === 'premium' ? colors.borderActive : colors.border,
              },
            ]}
          >
            <PortalSidebarWrapper
              collapsed={collapsedForViewport}
              activeMenuId={activeItem || activeTab}
              onMenuSelect={handleSidebarSelect}
            />
          </View>
        )}

        {isDrawerMode && isMobileMenuOpen && (
          <>
            <Animated.View
              style={[
                styles.overlay,
                {
                  opacity: overlayOpacity,
                  width,
                  height,
                  backgroundColor: 'rgba(0,0,0,0.56)',
                },
              ]}
            >
              <TouchableOpacity style={StyleSheet.absoluteFillObject} activeOpacity={1} onPress={closeDrawer} />
            </Animated.View>
            <Animated.View
              style={[
                styles.mobileSidebar,
                {
                  width: drawerWidth,
                  height,
                  transform: [{ translateX: sidebarSlide }],
                  borderRightColor: colors.borderActive,
                },
              ]}
            >
              <PortalSidebarWrapper
                collapsed={false}
                activeMenuId={activeItem || activeTab}
                onMenuSelect={handleSidebarSelect}
              />
            </Animated.View>
          </>
        )}

        <View style={styles.mainWrap}>
          <PortalHeader
            height={headerHeight}
            isPhone={isPhone}
            isDrawerMode={isDrawerMode}
            isRailMode={isRailMode}
            activeMenuId={activeItem || activeTab}
          />
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={contentStyle}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

function PortalHeader({
  height,
  isPhone,
  isDrawerMode,
  isRailMode,
  activeMenuId,
}: {
  height: number;
  isPhone: boolean;
  isDrawerMode: boolean;
  isRailMode: boolean;
  activeMenuId: string;
}) {
  const user = usePortalStore(s => s.user);
  const isSidebarCollapsed = usePortalStore(s => s.isSidebarCollapsed);
  const setMobileMenuOpen = usePortalStore(s => s.setMobileMenuOpen);
  const toggleSidebar = usePortalStore(s => s.toggleSidebar);
  const setOverlay = usePortalStore(s => s.setOverlay);
  const isUserDropOpen = usePortalStore(s => s.isUserDropOpen);

  const { colors, radiusSm, typography, topHeaderTheme, shadows, isDark } = usePortalTheme();
  const isGlass = topHeaderTheme === 'glass';
  const userName = user?.name || 'Administrator';
  const { item: activeItem, module: activeModule } = findMenuItemById(activeMenuId);
  const pageTitle = activeItem?.label || 'Dashboard';
  const moduleTitle = activeModule?.moduleTitle || 'Enterprise Portal';
  const role = user?.role || 'Super Admin';
  const gradientColors = isDark
    ? (['rgba(12,19,34,0.97)', 'rgba(18,32,56,0.92)', 'rgba(8,13,24,0.97)'] as const)
    : (['rgba(255,255,255,0.99)', 'rgba(250,247,240,0.96)', 'rgba(255,255,255,0.99)'] as const);
  const badgeBackground = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';

  const handleMenuPress = () => {
    if (isDrawerMode) {
      setMobileMenuOpen(true);
      return;
    }
    toggleSidebar();
  };

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.header,
        {
          height,
          paddingHorizontal: isPhone ? 7 : 11,
          borderBottomColor: isGlass ? colors.borderActive : colors.border,
          backgroundColor: isGlass ? colors.bgGlass : colors.bgCard2,
        },
        !isPhone && shadows.sm,
        isGlass && styles.webGlass,
      ]}
    >
      <View style={[styles.headerGlow, { backgroundColor: colors.goldGlow }]} />
      <View style={[styles.headerTopLine, { backgroundColor: colors.borderActive }]} />
      <View style={[styles.headerBottomLine, { backgroundColor: colors.goldGlow }]} />
      <View style={styles.headerLeft}>
        <TouchableOpacity
          activeOpacity={0.86}
          style={[
            styles.iconButton,
            { backgroundColor: colors.bgHover, borderColor: colors.borderBright, borderRadius: radiusSm },
          ]}
          onPress={handleMenuPress}
        >
          <MaterialCommunityIcons
            name={isDrawerMode || isSidebarCollapsed ? 'menu' : 'menu-open'}
            size={18}
            color={colors.gold}
          />
        </TouchableOpacity>

        <View style={[styles.headerTitleBlock, { maxWidth: isPhone ? 190 : isRailMode ? 230 : 330 }]}>
          {!isPhone && (
            <Text style={[styles.headerKicker, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>
              {moduleTitle.toUpperCase()}
            </Text>
          )}
          <View style={styles.headerTitleRow}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
              {pageTitle}
            </Text>
            {!isPhone && (
              <View style={[styles.tierPill, { backgroundColor: badgeBackground, borderColor: colors.borderActive }]}>
                <Text style={[styles.tierPillText, { color: colors.gold, fontFamily: typography.fontMono }]}>PRO</Text>
              </View>
            )}
          </View>
        </View>

        {!isPhone && !isRailMode && (
          <View
            style={[
              styles.headerSearch,
              {
                width: 292,
                backgroundColor: colors.bgHover,
                borderColor: colors.borderBright,
                borderRadius: radiusSm,
              },
            ]}
          >
            <MaterialCommunityIcons name="magnify" size={16} color={colors.gold} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Search people, modules, reports"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        )}
      </View>

      <View style={styles.headerRight}>
        {!isPhone && !isRailMode && (
          <View style={styles.compactMetrics}>
            <View style={[styles.metricPill, { backgroundColor: badgeBackground, borderColor: colors.border }]}>
              <Text style={[styles.metricPillText, { color: colors.sapphire, fontFamily: typography.fontMono }]}>24MS</Text>
            </View>
            <View style={[styles.metricPill, { backgroundColor: badgeBackground, borderColor: colors.border }]}>
              <Text style={[styles.metricPillText, { color: colors.gold, fontFamily: typography.fontMono }]}>SYNC</Text>
            </View>
          </View>
        )}

        {!isPhone && (
          <View style={[styles.opsPill, { backgroundColor: `${colors.emerald}12`, borderColor: `${colors.emerald}35` }]}>
            <View style={[styles.opsDot, { backgroundColor: colors.emerald }]} />
            <Text style={[styles.opsText, { color: colors.emerald, fontFamily: typography.fontMono }]}>ONLINE</Text>
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.86}
          style={[styles.iconButton, { backgroundColor: colors.bgHover, borderColor: colors.borderBright, borderRadius: radiusSm }]}
          onPress={() => setOverlay('isThemePanelOpen', true)}
        >
          <MaterialCommunityIcons name="palette-outline" size={17} color={colors.gold} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.86}
          style={[styles.iconButton, { backgroundColor: colors.bgHover, borderColor: colors.borderBright, borderRadius: radiusSm }]}
          onPress={() => setOverlay('isNotifOpen', true)}
        >
          <MaterialCommunityIcons name="bell-outline" size={17} color={colors.textSecondary} />
          <View style={[styles.notifDot, { backgroundColor: colors.ruby, borderColor: colors.bgCard2 }]} />
        </TouchableOpacity>

        {!isPhone && (
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => setOverlay('isUserDropOpen', !isUserDropOpen)}
            style={[
              styles.userProfileBtn,
              {
                backgroundColor: colors.bgHover,
                borderColor: colors.borderBright,
                borderRadius: radiusSm,
                ...shadows.sm,
              },
            ]}
          >
            <LinearGradient
              colors={[colors.goldLt, colors.gold, colors.goldDk] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.avatarBox, { borderRadius: Math.max(8, radiusSm - 2) }]}
            >
              <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
            </LinearGradient>
            {!isRailMode && (
              <View style={styles.userInfoCol}>
                <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
                  {userName}
                </Text>
                <Text style={[styles.userRole, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>
                  {role}
                </Text>
              </View>
            )}
            <MaterialCommunityIcons name="chevron-down" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  appShell: {
    flex: 1,
    zIndex: 1,
    flexDirection: 'row',
  },
  desktopSidebar: {
    borderRightWidth: 1,
  },
  mainWrap: {
    flex: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    zIndex: 100,
    overflow: 'hidden',
    position: 'relative',
  },
  headerGlow: {
    position: 'absolute',
    left: 54,
    top: -42,
    width: 240,
    height: 86,
    borderRadius: 999,
    opacity: 0.78,
  },
  headerTopLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.8,
  },
  headerBottomLine: {
    position: 'absolute',
    bottom: 0,
    left: 14,
    right: 14,
    height: 1,
    opacity: 0.55,
  },
  webGlass: Platform.OS === 'web'
    ? ({
      backdropFilter: 'blur(14px)',
    } as any)
    : {},
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 0,
  },
  iconButton: {
    width: 34,
    height: 34,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerTitleBlock: {
    minWidth: 0,
  },
  headerKicker: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  headerTitle: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '900',
  },
  tierPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  tierPillText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  headerSearch: {
    height: 34,
    borderWidth: 1,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    gap: 6,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    padding: 0,
    fontSize: 12,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 6,
  },
  compactMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricPill: {
    height: 28,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricPillText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  opsPill: {
    height: 28,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  opsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  opsText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  notifDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  userProfileBtn: {
    minHeight: 34,
    borderWidth: 1,
    padding: 2,
    paddingRight: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 196,
  },
  avatarBox: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#07101F',
    fontSize: 14,
    fontWeight: '900',
  },
  userInfoCol: {
    minWidth: 0,
  },
  userName: {
    fontSize: 11,
    fontWeight: '900',
    maxWidth: 112,
  },
  userRole: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    width: '100%',
  },
  overlay: {
    position: 'absolute',
    zIndex: 1000,
  },
  mobileSidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 1001,
    borderRightWidth: 1,
  },
});
