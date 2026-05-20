import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';

/**
 * ═══════════════════════════════════════════════════════
 * ULTRA DENSE THEME CONTROL MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Global CSS var injection,
 * real-time UI/UX switching, and branding logic.
 */

export default function ThemeConfig() {
  const { colors, typography, radiusSm, isDark, toggleTheme } = usePortalTheme();
  const { activeTab } = usePortalStore();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* ── COMPACT GLOBAL HEADER ── */}
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>✨</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Theme & Branding Engine</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>UI Injection Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="ACTIVE MODE" val={isDark ? 'Dark (Night)' : 'Light (Day)'} color={colors.sapphire} />
          <CompactStat label="DESIGN TOKENS" val="Loaded" color={colors.emerald} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'color_scheme' && <ColorSchemeConfig isDark={isDark} toggleTheme={toggleTheme} />}
        {activeTab === 'typography_config' && <TypographyConfig />}
        {activeTab === 'layout_config' && <LayoutConfig />}
        {activeTab === 'branding_setup' && <BrandingSetup />}
        {(!['color_scheme', 'typography_config', 'layout_config', 'branding_setup'].includes(activeTab)) && <ColorSchemeConfig isDark={isDark} toggleTheme={toggleTheme} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function ColorSchemeConfig({ isDark, toggleTheme }: any) {
  const { colors, radius, shadows } = usePortalTheme();

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Global Color Injection</Text>
      </View>
      <ScrollView style={{ padding: 24 }}>
        <Text style={{ color: colors.textSecondary, marginBottom: 24, fontSize: 13 }}>
          Instantly switch between high-contrast day models and low-glare night arrays. This immediately propagates via Context API.
        </Text>

        <View style={{ flexDirection: Platform.OS === 'web' && window.innerWidth > 768 ? 'row' : 'column', gap: 24 }}>
          {/* Left Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View style={{ padding: 16, backgroundColor: colors.bg2, borderRadius: 8, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 }}>Currently Active Array: {isDark ? 'Obsidian Dark' : 'Corporate Light'}</Text>
              
              <TouchableOpacity 
                onPress={toggleTheme}
                style={[styles.submitBtn, { backgroundColor: isDark ? colors.gold : colors.sapphire, width: 200 }]}
              >
                <Text style={{ color: isDark ? '#000' : '#FFF', fontWeight: '800', fontSize: 12 }}>
                  {isDark ? 'ACTIVATE LIGHT MODE' : 'ACTIVATE DARK MODE'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Right Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View style={{ padding: 16, backgroundColor: `${colors.sapphire}10`, borderRadius: 8, borderWidth: 1, borderColor: `${colors.sapphire}30` }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.sapphire, marginBottom: 4 }}>System Sync</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>The theme engine automatically listens to `useColorScheme()` but allows manual override through this panel.</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function TypographyConfig() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Font & Typography Engine</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>Configure the global font families for headers, paragraph text, and tabular monospace data.</Text>
      </View>
    </View>
  );
}

function LayoutConfig() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Layout Density Settings</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>Switch between Ultra-Dense (Command Center) and Relaxed padding setups.</Text>
      </View>
    </View>
  );
}

function BrandingSetup() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Corporate Branding</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>Upload custom SVG logos and set the global primary accent color for the tenant.</Text>
      </View>
    </View>
  );
}

// ── MICRO COMPONENTS ──

function CompactStat({ label, val, color }: any) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={styles.cStat}>
      <Text style={[styles.cStatLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.cStatVal, { color: color, fontFamily: typography.fontMono }]}>{val}</Text>
    </View>
  );
}

// ── STYLES ──

const styles = StyleSheet.create({
  compactHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderWidth: 1, borderRadius: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  headerSub: { fontSize: 10, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  headerStatsRow: { flexDirection: 'row', gap: 32, display: Platform.OS === 'web' ? 'flex' : 'none' },
  cStat: { alignItems: 'center' },
  cStatLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  cStatVal: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  panel: { borderWidth: 1, overflow: 'hidden' },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  panelTitle: { fontSize: 13, fontWeight: '800', paddingVertical: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  submitBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
