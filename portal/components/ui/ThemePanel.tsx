/**
 * ═══════════════════════════════════════════════════════
 * PRO UI CUSTOMIZER - Advanced Intelligence v9.5
 * ═══════════════════════════════════════════════════════
 * Professional-grade theme customization engine.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Platform,
} from 'react-native';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';

const ACCENT_PRESETS = [
  { name: 'Gold', color: '#C9A227' },
  { name: 'Emerald', color: '#059669' },
  { name: 'Sapphire', color: '#2563EB' },
  { name: 'Ruby', color: '#DC2626' },
  { name: 'Violet', color: '#7C3AED' },
  { name: 'Teal', color: '#0891B2' },
];

export default function ThemePanel() {
  const state = usePortalStore();
  const { colors, typography, shadows, radiusSm, glassIntensity, layoutDensity } = usePortalTheme();

  const renderOptionGroup = (label: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: colors.gold }]}>{label}</Text>
      {children}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCard }]}>
      {/* Panel Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerTitleRow}>
          <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>
            Pro Customizer
          </Text>
          <View style={[styles.badge, { backgroundColor: colors.gold }]}>
            <Text style={[styles.badgeText, { color: '#07101F' }]}>V9.5</Text>
          </View>
        </View>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Precision UI/UX management system
        </Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── CORE ENGINE ── */}
        {renderOptionGroup("Core Engine", (
          <>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>Dark Universe</Text>
                <Text style={[styles.toggleSub, { color: colors.textMuted }]}>Deep space aesthetics vs. High-key clarity</Text>
              </View>
              <Switch
                value={state.theme === 'dark'}
                onValueChange={state.toggleTheme}
                trackColor={{ false: colors.bg2, true: colors.gold }}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>Motion Engine</Text>
                <Text style={[styles.toggleSub, { color: colors.textMuted }]}>Fluid transitions and layout physics</Text>
              </View>
              <Switch
                value={state.animationsEnabled}
                onValueChange={(val) => state.setThemeProperty('animationsEnabled' as any, val)}
                trackColor={{ false: colors.bg2, true: colors.gold }}
              />
            </View>
          </>
        ))}

        {/* ── ACCENT ARCHITECTURE ── */}
        {renderOptionGroup("Accent Architecture", (
          <View style={styles.colorGrid}>
            {ACCENT_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.name}
                style={styles.colorSwatchWrapper}
                onPress={() => state.setAccentColor(preset.color)}
              >
                <View style={[
                  styles.colorSwatch, 
                  { backgroundColor: preset.color },
                  state.accentColor === preset.color && [styles.activeSwatch, { borderColor: colors.textPrimary }]
                ]}>
                  {state.accentColor === preset.color && <Text style={styles.checkIcon}>✓</Text>}
                </View>
                <Text style={[styles.colorName, { color: colors.textMuted }]}>{preset.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {/* ── OPTICAL PROPERTIES ── */}
        {renderOptionGroup("Optical Properties", (
          <View style={styles.sliderSection}>
            <View style={styles.sliderInfo}>
              <Text style={[styles.sliderLabel, { color: colors.textPrimary }]}>Glassmorphism Intensity</Text>
              <Text style={[styles.sliderVal, { color: colors.gold }]}>{Math.round(state.glassIntensity * 100)}%</Text>
            </View>
            <View style={styles.sliderActions}>
              {[0.2, 0.4, 0.6, 0.8, 0.95].map((val) => (
                <TouchableOpacity
                  key={val}
                  style={[
                    styles.stepBtn,
                    { backgroundColor: colors.bgHover },
                    state.glassIntensity === val && { backgroundColor: colors.gold, borderColor: colors.gold }
                  ]}
                  onPress={() => state.setThemeProperty('glassIntensity', val)}
                >
                  <Text style={[styles.stepText, { color: state.glassIntensity === val ? '#07101F' : colors.textSecondary }]}>
                    {val * 100}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* ── LAYOUT DENSITY ── */}
        {renderOptionGroup("Layout Density", (
          <View style={styles.choiceGrid}>
            <TouchableOpacity
              style={[
                styles.choiceBtn,
                { backgroundColor: colors.bg2, borderColor: colors.border },
                state.layoutDensity === 'compact' && { backgroundColor: colors.goldUltra, borderColor: colors.gold }
              ]}
              onPress={() => state.setThemeProperty('layoutDensity', 'compact')}
            >
              <Text style={[styles.choiceText, { color: state.layoutDensity === 'compact' ? colors.gold : colors.textSecondary }]}>
                Compact (Pro)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.choiceBtn,
                { backgroundColor: colors.bg2, borderColor: colors.border },
                state.layoutDensity === 'relaxed' && { backgroundColor: colors.goldUltra, borderColor: colors.gold }
              ]}
              onPress={() => state.setThemeProperty('layoutDensity', 'relaxed')}
            >
              <Text style={[styles.choiceText, { color: state.layoutDensity === 'relaxed' ? colors.gold : colors.textSecondary }]}>
                Relaxed
              </Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* ── COMPONENT THEMES ── */}
        {renderOptionGroup("Component Themes", (
          <View style={{ gap: 12 }}>
            <View style={styles.subToggleRow}>
              <Text style={[styles.subToggleLabel, { color: colors.textSecondary }]}>Sidebar Style</Text>
              <View style={styles.miniChoice}>
                <TouchableOpacity 
                  onPress={() => state.setThemeProperty('sidebarTheme', 'standard')}
                  style={[styles.miniBtn, state.sidebarTheme === 'standard' && { backgroundColor: colors.gold }]}
                >
                  <Text style={[styles.miniText, state.sidebarTheme === 'standard' && { color: '#07101F' }]}>STD</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => state.setThemeProperty('sidebarTheme', 'premium')}
                  style={[styles.miniBtn, state.sidebarTheme === 'premium' && { backgroundColor: colors.gold }]}
                >
                  <Text style={[styles.miniText, state.sidebarTheme === 'premium' && { color: '#07101F' }]}>PRE</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.subToggleRow}>
              <Text style={[styles.subToggleLabel, { color: colors.textSecondary }]}>Header Style</Text>
              <View style={styles.miniChoice}>
                <TouchableOpacity 
                  onPress={() => state.setThemeProperty('topHeaderTheme', 'standard')}
                  style={[styles.miniBtn, state.topHeaderTheme === 'standard' && { backgroundColor: colors.gold }]}
                >
                  <Text style={[styles.miniText, state.topHeaderTheme === 'standard' && { color: '#07101F' }]}>STD</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => state.setThemeProperty('topHeaderTheme', 'glass')}
                  style={[styles.miniBtn, state.topHeaderTheme === 'glass' && { backgroundColor: colors.gold }]}
                >
                  <Text style={[styles.miniText, state.topHeaderTheme === 'glass' && { color: '#07101F' }]}>GLS</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={[styles.resetBtn, { backgroundColor: colors.bgHover }]}
          onPress={() => {
            state.setAccentColor('#C9A227');
            state.setThemeProperty('glassIntensity', 0.8);
            state.setThemeProperty('layoutDensity', 'relaxed');
          }}
        >
          <Text style={[styles.resetText, { color: colors.textSecondary }]}>Defaults</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.applyBtn, { backgroundColor: colors.gold }]}
          onPress={() => state.setOverlay('isThemePanelOpen', false)}
        >
          <Text style={styles.applyText}>Finalize UI</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 24, borderBottomWidth: 1 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 13, marginTop: 6, opacity: 0.8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  scrollContent: { padding: 24 },
  section: { marginBottom: 32 },
  sectionLabel: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  toggleInfo: { flex: 1, marginRight: 16 },
  toggleLabel: { fontSize: 15, fontWeight: '600' },
  toggleSub: { fontSize: 12, marginTop: 2 },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  colorSwatchWrapper: { alignItems: 'center', width: '30%' },
  colorSwatch: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  activeSwatch: { borderWidth: 3 },
  checkIcon: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  colorName: { fontSize: 10, marginTop: 6, fontWeight: '600' },
  sliderSection: { gap: 16 },
  sliderInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderLabel: { fontSize: 14, fontWeight: '600' },
  sliderVal: { fontSize: 14, fontWeight: '800' },
  sliderActions: { flexDirection: 'row', gap: 8 },
  stepBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  stepText: { fontSize: 11, fontWeight: '700' },
  choiceGrid: { flexDirection: 'row', gap: 8 },
  choiceBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10, borderWidth: 1 },
  choiceText: { fontSize: 12, fontWeight: '700' },
  subToggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subToggleLabel: { fontSize: 13, fontWeight: '600' },
  miniChoice: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 8, padding: 4 },
  miniBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  miniText: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.4)' },
  footer: { padding: 24, flexDirection: 'row', gap: 12, borderTopWidth: 1 },
  resetBtn: { flex: 1, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  applyBtn: { flex: 2, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  resetText: { fontSize: 14, fontWeight: '600' },
  applyText: { color: '#07101F', fontSize: 14, fontWeight: '700' },
});
