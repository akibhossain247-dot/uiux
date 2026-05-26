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
import { usePortalTheme, hexToRgba } from '@portal/context/theme';
import PortalSidebarWrapper from '@portal/components/sidebar/PortalSidebarWrapper';
import { findMenuItemById } from '@portal/components/ModuleRegistry';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';

export default function PortalLayout({
  children,
  activeItem,
  onNavigate,
}: {
  children: React.ReactNode;
  activeItem?: string;
  onNavigate?: (id: string) => void;
}) {
  const { width, height, isPhone, isTablet, isDesktop, isWide, isXxxl, insets } = useBreakpoint();
  const activeTab = usePortalStore(s => s.activeTab);
  const isMobileMenuOpen = usePortalStore(s => s.isMobileMenuOpen);
  const setMobileMenuOpen = usePortalStore(s => s.setMobileMenuOpen);
  const isSidebarCollapsed = usePortalStore(s => s.isSidebarCollapsed);
  const sidebarWidthFromState = usePortalStore(s => s.sidebarWidth);

  const { colors, radiusSm, borderThickness, sidebarBgStyle } = usePortalTheme();
  const state = usePortalStore();

  const isDrawerMode = width < BP.md;
  const isRailMode = width >= BP.md && width < BP.lg;
  const isUltraWideMode = isXxxl;
  const showPersistentSidebar = !isDrawerMode;
  const drawerWidth = Math.min(280, width * 0.82);
  const collapsedForViewport = isSidebarCollapsed;
  const sidebarWidth = collapsedForViewport ? 68 : isUltraWideMode ? Math.min(Math.max(sidebarWidthFromState || 280, 260), 320) : Math.min(Math.max(sidebarWidthFromState || 260, 240), 280);
  const headerHeight = (isPhone ? 48 : isRailMode ? 52 : isUltraWideMode ? 60 : 56) + (Platform.OS !== 'web' ? insets.top : 0);
  
  // Refined content padding for premium layout feel
  const contentPadding = isPhone ? 8 : isTablet ? 12 : isUltraWideMode ? 24 : 16;

  const sidebarSlide = useRef(new Animated.Value(-drawerWidth)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(sidebarSlide, {
        toValue: isMobileMenuOpen ? 0 : -drawerWidth,
        duration: state.animationsEnabled ? 300 : 0,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: isMobileMenuOpen ? 1 : 0,
        duration: state.animationsEnabled ? 250 : 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [state.animationsEnabled, drawerWidth, isMobileMenuOpen]);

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
        paddingTop: isPhone ? 8 : 12,
        paddingBottom: (isPhone ? 16 : 24) + (Platform.OS !== 'web' ? insets.bottom : 0),
        minHeight: Math.max(0, height - headerHeight),
        maxWidth: isUltraWideMode ? 1920 : 1400,
      },
    ],
    [contentPadding, headerHeight, height, isPhone, insets.bottom, isUltraWideMode],
  );

  const sidebarBg = sidebarBgStyle === 'glass' ? colors.bgGlass : colors.bgAlt || colors.bg;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.appShell}>
        {showPersistentSidebar && (
          <View
            style={[
              styles.desktopSidebar,
              {
                width: sidebarWidth,
                height,
                borderRightColor: colors.border,
                borderRightWidth: borderThickness,
                backgroundColor: sidebarBg,
              },
            ]}
          >
            {sidebarBgStyle === 'mesh' && (
              <LinearGradient
                colors={['rgba(201,162,39,0.04)', 'transparent', 'rgba(37,99,235,0.02)']}
                style={StyleSheet.absoluteFill}
              />
            )}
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
                  backgroundColor: 'rgba(0,0,0,0.5)',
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
                  backgroundColor: colors.bgCard,
                  paddingTop: Platform.OS !== 'web' ? insets.top : 0,
                  paddingBottom: Platform.OS !== 'web' ? insets.bottom : 0,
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
            isTablet={isTablet}
            isDrawerMode={isDrawerMode}
            isRailMode={isRailMode}
            isXxxl={isXxxl}
            isUltraWideMode={isUltraWideMode}
            activeMenuId={activeItem || activeTab}
          />
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={contentStyle}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
            scrollEventThrottle={16}
            decelerationRate="normal"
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
  isTablet,
  isDrawerMode,
  isRailMode,
  isXxxl,
  isUltraWideMode,
  activeMenuId,
}: {
  height: number;
  isPhone: boolean;
  isTablet: boolean;
  isDrawerMode: boolean;
  isRailMode: boolean;
  isXxxl: boolean;
  isUltraWideMode: boolean;
  activeMenuId: string;
}) {
  const user = usePortalStore(s => s.user);
  const isSidebarCollapsed = usePortalStore(s => s.isSidebarCollapsed);
  const setMobileMenuOpen = usePortalStore(s => s.setMobileMenuOpen);
  const toggleSidebar = usePortalStore(s => s.toggleSidebar);
  const setOverlay = usePortalStore(s => s.setOverlay);
  const isUserDropOpen = usePortalStore(s => s.isUserDropOpen);

  const { colors, radiusSm, typography, shadows, isDark, headerStyle, borderThickness } = usePortalTheme();
  const { isXs, insets } = useBreakpoint();
  const state = usePortalStore();
  
  const isGlass = state.topHeaderTheme === 'glass';
  const userName = user?.name || 'Administrator';
  const { item: activeItem, module: activeModule } = findMenuItemById(activeMenuId);
  const pageTitle = activeItem?.label || 'Dashboard';
  const moduleTitle = activeModule?.moduleTitle || 'Enterprise Portal';
  const role = user?.role || 'Super Admin';

  const headerBg = isDark ? colors.bgCard : '#FFFFFF';
  const gradientColors = isDark
    ? (['rgba(12,19,34,0.97)', 'rgba(18,32,56,0.92)', 'rgba(8,13,24,0.97)'] as const)
    : (['rgba(255,255,255,0.99)', 'rgba(250,247,240,0.96)', 'rgba(255,255,255,0.99)'] as const);

  const handleMenuPress = () => {
    if (isDrawerMode) {
      setMobileMenuOpen(true);
      return;
    }
    toggleSidebar();
  };

  const showGradient = headerStyle === 'gradient';
  const showAccent = headerStyle !== 'minimal';
  const isUltraWideHeader = isXxxl && headerStyle !== 'minimal';

  return (
    <View style={[
      styles.header,
      {
        height,
        backgroundColor: isGlass ? colors.bgGlass : colors.bgCard2,
        borderBottomColor: isGlass ? colors.borderActive : colors.border,
        borderBottomWidth: borderThickness,
      },
      !isPhone && shadows.sm,
      isGlass && styles.webGlass,
    ]}>
      {showGradient && (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      
      {/* Premium accent lines */}
      {showAccent && (
        <>
          <View style={[styles.headerTopLine, { backgroundColor: colors.borderActive, opacity: 0.8 }]} />
          <View style={[styles.headerBottomLine, { backgroundColor: colors.goldGlow, opacity: 0.55 }]} />
        </>
      )}
      
      <View style={[
        styles.headerInner,
        {
          paddingTop: Platform.OS !== 'web' ? insets.top : 0,
          paddingHorizontal: isPhone ? 8 : isRailMode ? 10 : isUltraWideMode ? 24 : 12,
        }
      ]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.iconButton,
              { backgroundColor: colors.bgHover, borderRadius: radiusSm },
            ]}
            onPress={handleMenuPress}
          >
            <MaterialCommunityIcons
              name={isDrawerMode || isSidebarCollapsed ? 'menu' : 'menu-open'}
              size={20}
              color={colors.gold}
            />
          </TouchableOpacity>

          <View style={[styles.headerTitleBlock, { marginLeft: 10 }]}>
            {!isPhone && (
              <Text style={[styles.headerKicker, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>
                {moduleTitle}
              </Text>
            )}
            <View style={styles.headerTitleRow}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary, fontSize: isXs ? 15 : isXxxl ? 21 : 17, fontWeight: '800' }]} numberOfLines={1}>
                {pageTitle}
              </Text>
              {!isPhone && (
                <View style={[styles.tierPill, { backgroundColor: `${colors.gold}15`, borderColor: `${colors.gold}30` }]}>
                  <Text style={[styles.tierPillText, { color: colors.gold }]}>PRO</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.iconButton, { backgroundColor: colors.bgHover, borderRadius: radiusSm }]}
            onPress={() => setOverlay('isThemePanelOpen', true)}
          >
            <MaterialCommunityIcons name="palette-outline" size={18} color={colors.gold} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.iconButton, { backgroundColor: colors.bgHover, borderRadius: radiusSm }]}
            onPress={() => setOverlay('isNotifOpen', true)}
          >
            <MaterialCommunityIcons name="bell-outline" size={18} color={colors.textSecondary} />
            <View style={[styles.notifDot, { backgroundColor: colors.ruby, borderColor: headerBg }]} />
          </TouchableOpacity>

          {!isPhone && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setOverlay('isUserDropOpen', !isUserDropOpen)}
              style={[
                styles.userProfileBtn,
                {
                  backgroundColor: colors.bgHover,
                  borderRadius: radiusSm,
                },
              ]}
            >
              <View style={[styles.avatarBox, { backgroundColor: colors.gold, borderRadius: radiusSm - 2 }]}>
                <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
              </View>
              {!isRailMode && (
                <View style={styles.userInfoCol}>
                  <Text style={[styles.userName, { color: colors.textPrimary, fontWeight: '700' }]} numberOfLines={1}>
                    {userName}
                  </Text>
                  <Text style={[styles.userRole, { color: colors.textMuted }]} numberOfLines={1}>
                    {role}
                  </Text>
                </View>
              )}
              <MaterialCommunityIcons name="chevron-down" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appShell: { flex: 1, flexDirection: 'row' },
  desktopSidebar: { zIndex: 10, position: 'relative', overflow: 'hidden' },
  mainWrap: { flex: 1, overflow: 'hidden' },
  header: { zIndex: 100, overflow: 'hidden', position: 'relative' },
  headerInner: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTopLine: { position: 'absolute', top: 0, left: 0, right: 0, height: 1 },
  headerBottomLine: { position: 'absolute', bottom: 0, left: 14, right: 14, height: 1 },
  webGlass: Platform.OS === 'web' ? ({ backdropFilter: 'blur(12px)' } as any) : {},
  headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  headerTitleBlock: { minWidth: 0 },
  headerKicker: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 1 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { letterSpacing: -0.2 },
  tierPill: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
  tierPillText: { fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 7, height: 7, borderRadius: 4, borderWidth: 1.5 },
  userProfileBtn: { height: 34, paddingLeft: 4, paddingRight: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarBox: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#07101F', fontSize: 12, fontWeight: '900' },
  userInfoCol: { minWidth: 0 },
  userName: { fontSize: 11, lineHeight: 13 },
  userRole: { fontSize: 9, fontWeight: '600', textTransform: 'uppercase' },
  contentScroll: { flex: 1 },
  contentContainer: { width: '100%', alignSelf: 'center', maxWidth: 1400 },
  overlay: { position: 'absolute', zIndex: 1000 },
  mobileSidebar: { position: 'absolute', left: 0, top: 0, zIndex: 1001, borderRightWidth: 1 },
});
