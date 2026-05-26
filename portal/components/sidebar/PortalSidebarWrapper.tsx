import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';
import DynamicSidebar from './DynamicSidebar';

interface PortalSidebarWrapperProps {
  collapsed?: boolean;
  activeMenuId?: string;
  onMenuSelect?: (menuId: string, path?: string) => void;
}

export default function PortalSidebarWrapper({
  collapsed = false,
  activeMenuId,
  onMenuSelect,
}: PortalSidebarWrapperProps) {
  const { colors, typography, radiusSm, shadows } = usePortalTheme();
  const state = usePortalStore();

  useEffect(() => {
    const hasCurrentLeaveMenu = state.menuModules.some(module =>
      module.menus.some(menu => (menu.children || []).some(child => child.id === 'leave_admin')),
    );
    if ((state.menuModules.length === 0 || !hasCurrentLeaveMenu) && !state.isLoadingMenu) {
      state.fetchMenuModules();
    }
  }, [state.menuModules.length, state.isLoadingMenu]);

  if (state.isLoadingMenu) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgCard }]}>
        <View style={styles.loadingShell}>
          <View style={[styles.loadingLogo, { backgroundColor: colors.gold }]}>
            <Text style={styles.loadingLogoText}>S&P</Text>
          </View>
          <ActivityIndicator size="small" color={colors.gold} />
          <Text style={[styles.loadingTitle, { color: colors.textPrimary }]}>Loading command menu</Text>
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>Preparing your enterprise workspace.</Text>

          <View style={styles.skeletonStack}>
            {[0, 1, 2, 3, 4].map(item => (
              <View
                key={item}
                style={[
                  styles.skeletonRow,
                  {
                    backgroundColor: colors.bgHover,
                    borderColor: colors.border,
                    borderRadius: radiusSm,
                    opacity: 1 - item * 0.1,
                  },
                ]}
              />
            ))}
          </View>
        </View>
      </View>
    );
  }

  if (state.menuError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgCard }]}>
        <View style={[styles.stateCard, { backgroundColor: colors.bgHover, borderColor: colors.border, ...shadows.sm }]}>
          <View style={[styles.stateIcon, { backgroundColor: `${colors.ruby}15`, borderColor: `${colors.ruby}35` }]}>
            <Text style={[styles.stateIconText, { color: colors.ruby }]}>!</Text>
          </View>
          <Text style={[styles.stateTitle, { color: colors.textPrimary }]}>Menu could not load</Text>
          <Text style={[styles.stateText, { color: colors.textMuted }]}>{state.menuError}</Text>
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={state.fetchMenuModules}
            style={[styles.retryButton, { backgroundColor: colors.gold, borderRadius: radiusSm }]}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (state.menuModules.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgCard }]}>
        <View style={[styles.stateCard, { backgroundColor: colors.bgHover, borderColor: colors.border, ...shadows.sm }]}>
          <View style={[styles.stateIcon, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
            <Text style={[styles.stateIconText, { color: colors.gold }]}>0</Text>
          </View>
          <Text style={[styles.stateTitle, { color: colors.textPrimary }]}>No modules available</Text>
          <Text style={[styles.stateText, { color: colors.textMuted, fontFamily: typography.fontMain }]}>
            Your role has no assigned command modules yet.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <DynamicSidebar
      modules={state.menuModules}
      activeMenuId={activeMenuId || state.activeTab}
      collapsed={collapsed}
      onMenuSelect={(menuId, path) => {
        onMenuSelect?.(menuId, path);
      }}
      onModuleSelect={() => undefined}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingShell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  loadingLogo: {
    width: 46,
    height: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  loadingLogoText: {
    color: '#07101F',
    fontSize: 14,
    fontWeight: '900',
  },
  loadingTitle: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 4,
    fontSize: 11,
    textAlign: 'center',
  },
  skeletonStack: {
    width: '100%',
    marginTop: 24,
    gap: 8,
  },
  skeletonRow: {
    height: 42,
    borderWidth: 1,
  },
  stateCard: {
    margin: 14,
    padding: 18,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
  stateIcon: {
    width: 42,
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  stateIconText: {
    fontSize: 18,
    fontWeight: '900',
  },
  stateTitle: {
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
  },
  stateText: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryText: {
    color: '#07101F',
    fontSize: 12,
    fontWeight: '900',
  },
});
