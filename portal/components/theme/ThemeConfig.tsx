import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Animated,
  Easing,
  TextInput,
} from 'react-native';

// Slider is not available in core react-native, using custom implementation
const Slider = ({ value, onValueChange, minimumValue, maximumValue, step, style, minimumTrackTintColor, maximumTrackTintColor, thumbTintColor }: any) => {
  // Simple custom slider implementation for compatibility
  return (
    <View style={[{ height: 40, backgroundColor: '#e0e0e0', borderRadius: 20, overflow: 'hidden' }, style]}>
      <View style={{ height: '100%', width: `${((value - minimumValue) / (maximumValue - minimumValue)) * 100}%`, backgroundColor: minimumTrackTintColor }} />
      <View style={{ position: 'absolute', top: 0, left: `${((value - minimumValue) / (maximumValue - minimumValue)) * 100}%`, width: 32, height: 32, backgroundColor: thumbTintColor, borderRadius: 16, transform: [{ translateX: -16 }] }} />
    </View>
  );
};
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';
import { hexToRgba, adjustColorBrightness } from '@portal/context/theme';

/**
 * ═══════════════════════════════════════════════════════
 * ULTRA DENSE THEME CONTROL MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Global CSS var injection,
 * real-time UI/UX switching, and branding logic.
 */

export default function ThemeConfig() {
  const { colors, typography, radiusSm, isDark, toggleTheme } = usePortalTheme();
  const { activeTab, setAccentColor, setRadius, setFontSize, setThemeProperty } = usePortalStore();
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
        {activeTab === 'color_scheme' && <ColorSchemeConfig isDark={isDark} toggleTheme={toggleTheme} setAccentColor={setAccentColor} storeSetAccentColor={setAccentColor} />}
        {activeTab === 'typography_config' && <TypographyConfig />} 
        {activeTab === 'layout_config' && <LayoutConfig setRadius={setRadius} setFontSize={setFontSize} setThemeProperty={setThemeProperty} />}
        {activeTab === 'branding_setup' && <BrandingSetup />}
        {(!['color_scheme', 'typography_config', 'layout_config', 'branding_setup'].includes(activeTab)) && <ColorSchemeConfig isDark={isDark} toggleTheme={toggleTheme} setAccentColor={setAccentColor} storeSetAccentColor={setAccentColor} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function ColorSchemeConfig({ isDark, toggleTheme, setAccentColor }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  const { accentColor } = usePortalStore();
  const [hexColor, setHexColor] = useState(accentColor);
  const [rgb, setRgb] = useState({ r: 201, g: 162, b: 39 });
  const [brightness, setBrightness] = useState(0.2);
  
  // Convert hex to RGB
  useEffect(() => {
    if (hexColor.startsWith('#')) {
      const cleanHex = hexColor.replace('#', '');
      if (cleanHex.length === 6) {
        const r = parseInt(cleanHex.substring(0, 2), 16);
        const g = parseInt(cleanHex.substring(2, 4), 16);
        const b = parseInt(cleanHex.substring(4, 6), 16);
        setRgb({ r, g, b });
      }
    }
  }, [hexColor]);

  const handleColorChange = useCallback((newHex: string) => {
    setHexColor(newHex);
    setAccentColor(newHex);
  }, [setAccentColor]);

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
            
            {/* Color Picker */}
            <View style={{ padding: 16, backgroundColor: colors.bg2, borderRadius: 8, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 }}>Accent Color Customizer</Text>
              
              <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 4 }}>HEX Value</Text>
                  <TextInput
                    style={[styles.colorInput, { backgroundColor: colors.bgCard2, borderColor: colors.border }]} 
                    value={hexColor}
                    onChangeText={handleColorChange}
                    placeholder="#C9A227"
                    keyboardType="default"
                    autoCapitalize="characters"
                  />
                </View>
                <View style={{ width: 60, height: 40, backgroundColor: hexColor, borderRadius: 4, borderWidth: 1, borderColor: colors.border }} />
              </View>
              
              <View style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textMuted, marginBottom: 4 }}>Brightness Adjustment</Text>
                <Slider 
                  style={{ height: 20 }}
                  minimumValue={-0.5}
                  maximumValue={0.5}
                  step={0.05}
                  value={brightness}
                  onValueChange={setBrightness}
                  minimumTrackTintColor={colors.gold}
                  maximumTrackTintColor={colors.textMuted}
                  thumbTintColor={colors.gold}
                />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>-50%</Text>
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>0%</Text>
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>+50%</Text>
                </View>
              </View>
              
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity 
                  onPress={() => handleColorChange('#C9A227')}
                  style={[styles.presetBtn, { backgroundColor: '#C9A227' }]}
                />
                <TouchableOpacity 
                  onPress={() => handleColorChange('#2563EB')}
                  style={[styles.presetBtn, { backgroundColor: '#2563EB' }]}
                />
                <TouchableOpacity 
                  onPress={() => handleColorChange('#059669')}
                  style={[styles.presetBtn, { backgroundColor: '#059669' }]}
                />
                <TouchableOpacity 
                  onPress={() => handleColorChange('#DC2626')}
                  style={[styles.presetBtn, { backgroundColor: '#DC2626' }]}
                />
                <TouchableOpacity 
                  onPress={() => handleColorChange('#7C3AED')}
                  style={[styles.presetBtn, { backgroundColor: '#7C3AED' }]}
                />
              </View>
            </View>
          </View>

          {/* Right Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View style={{ padding: 16, backgroundColor: `${colors.sapphire}10`, borderRadius: 8, borderWidth: 1, borderColor: `${colors.sapphire}30` }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.sapphire, marginBottom: 4 }}>System Sync</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>The theme engine automatically listens to `useColorScheme()` but allows manual override through this panel.</Text>
            </View>
            
            <View style={{ padding: 16, backgroundColor: colors.bg2, borderRadius: 8, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 }}>Color Preview</Text>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                <View style={{ width: 40, height: 40, backgroundColor: hexColor, borderRadius: 8 }} />
                <View style={{ width: 40, height: 40, backgroundColor: adjustColorBrightness(hexColor, brightness), borderRadius: 8 }} />
                <View style={{ width: 40, height: 40, backgroundColor: hexToRgba(hexColor, 0.2), borderRadius: 8 }} />
              </View>
              <Text style={{ fontSize: 12, color: colors.textMuted }}>Base • Brightened • Subtle Glow</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function TypographyConfig() {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();
  const [fontFamily, setFontFamily] = useState(typography.fontMain);
  
  const fonts = [
    { id: 'outfit', name: 'Outfit', type: 'main' },
    { id: 'dm-sans', name: 'DM Sans', type: 'main' },
    { id: 'inter', name: 'Inter', type: 'main' },
    { id: 'roboto', name: 'Roboto', type: 'main' },
    { id: 'system', name: 'System', type: 'main' },
  ];
  
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}> 
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Font & Typography Engine</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary, marginBottom: 24 }}>Configure the global font families for headers, paragraph text, and tabular monospace data.</Text>
        
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Main Font Family</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {fonts.map(font => (
              <TouchableOpacity 
                key={font.id}
                onPress={() => setFontFamily(font.name)}
                style={[styles.fontPill, { backgroundColor: fontFamily === font.name ? colors.goldUltra : colors.bg2, borderColor: fontFamily === font.name ? colors.gold : colors.border }]} 
              >
                <Text style={{ fontSize: 11, fontWeight: '600', color: fontFamily === font.name ? colors.gold : colors.textPrimary }}>{font.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={{ flexDirection: 'row', gap: 24 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Heading Font</Text>
            <Text style={{ fontSize: 16, fontWeight: '900', color: colors.textPrimary, fontFamily: typography.fontTitle, marginBottom: 12 }}>Sample Heading</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>Outfit, sans-serif</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Body Font</Text>
            <Text style={{ fontSize: 14, color: colors.textPrimary, fontFamily: typography.fontMain, lineHeight: 20 }}>Sample paragraph text demonstrating the body font with proper line height and spacing.</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>Outfit, sans-serif</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function LayoutConfig({ setRadius, setFontSize, setThemeProperty }: any) {
  const { colors, radiusSm, shadows, radius, fontSize, glassIntensity, layoutDensity } = usePortalTheme();
  const [tempRadius, setTempRadius] = useState(radius);
  const [tempFontSize, setTempFontSize] = useState(fontSize);
  const [tempGlassIntensity, setTempGlassIntensity] = useState(glassIntensity);
  const [tempLayoutDensity, setTempLayoutDensity] = useState(layoutDensity);
  
  const applyChanges = () => {
    setRadius(tempRadius);
    setFontSize(tempFontSize);
    setThemeProperty('glassIntensity', tempGlassIntensity);
    setThemeProperty('layoutDensity', tempLayoutDensity);
  };
  
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}> 
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Layout Density Settings</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary, marginBottom: 24 }}>Switch between Ultra-Dense (Command Center) and Relaxed padding setups.</Text>
        
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Corner Radius</Text>
          <Slider 
            style={{ height: 20 }}
            minimumValue={4}
            maximumValue={24}
            step={1}
            value={tempRadius}
            onValueChange={setTempRadius}
            minimumTrackTintColor={colors.gold}
            maximumTrackTintColor={colors.textMuted}
            thumbTintColor={colors.gold}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>4px</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>{tempRadius}px</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>24px</Text>
          </View>
        </View>
        
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Font Size</Text>
          <Slider 
            style={{ height: 20 }}
            minimumValue={12}
            maximumValue={20}
            step={1}
            value={tempFontSize}
            onValueChange={setTempFontSize}
            minimumTrackTintColor={colors.gold}
            maximumTrackTintColor={colors.textMuted}
            thumbTintColor={colors.gold}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>12px</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>{tempFontSize}px</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>20px</Text>
          </View>
        </View>
        
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Glass Intensity</Text>
          <Slider 
            style={{ height: 20 }}
            minimumValue={0.1}
            maximumValue={0.95}
            step={0.05}
            value={tempGlassIntensity}
            onValueChange={setTempGlassIntensity}
            minimumTrackTintColor={colors.gold}
            maximumTrackTintColor={colors.textMuted}
            thumbTintColor={colors.gold}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>10%</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>{Math.round(tempGlassIntensity * 100)}%</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>95%</Text>
          </View>
        </View>
        
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Layout Density</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity 
              onPress={() => setTempLayoutDensity('compact')}
              style={[styles.densityPill, { backgroundColor: tempLayoutDensity === 'compact' ? colors.goldUltra : colors.bg2, borderColor: tempLayoutDensity === 'compact' ? colors.gold : colors.border }]} 
            >
              <Text style={{ fontSize: 11, fontWeight: '600', color: tempLayoutDensity === 'compact' ? colors.gold : colors.textPrimary }}>Compact</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => setTempLayoutDensity('relaxed')}
              style={[styles.densityPill, { backgroundColor: tempLayoutDensity === 'relaxed' ? colors.goldUltra : colors.bg2, borderColor: tempLayoutDensity === 'relaxed' ? colors.gold : colors.border }]} 
            >
              <Text style={{ fontSize: 11, fontWeight: '600', color: tempLayoutDensity === 'relaxed' ? colors.gold : colors.textPrimary }}>Relaxed</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <TouchableOpacity 
          onPress={applyChanges}
          style={[styles.submitBtn, { backgroundColor: colors.gold, width: '100%' }]}
        >
          <Text style={{ color: '#000', fontWeight: '800', fontSize: 12 }}>APPLY CHANGES</Text>
        </TouchableOpacity>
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
        <Text style={{ color: colors.textSecondary, marginBottom: 24 }}>Upload custom SVG logos and set the global primary accent color for the tenant.</Text>
        
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Logo Upload</Text>
          <View style={[styles.uploadArea, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
            <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center' }}>Drag & drop SVG logo here or click to browse</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 8 }}>SVG format only • Max 2MB • Transparent background recommended</Text>
          </View>
        </View>
        
        <View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 }}>Branding Options</Text>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
            <TouchableOpacity 
              style={[styles.brandOption, { backgroundColor: colors.bg2, borderColor: colors.border }]} 
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>Standard</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 4 }}>Default SP Group branding</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.brandOption, { backgroundColor: colors.bg2, borderColor: colors.border }]} 
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>Custom</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 4 }}>Upload your own branding</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  colorInput: { height: 40, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, fontSize: 14 },
  presetBtn: { width: 40, height: 40, borderRadius: 6, borderWidth: 1, borderColor: '#00000010' },
  fontPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, borderWidth: 1 },
  densityPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  uploadArea: { padding: 24, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', minHeight: 120 },
  brandOption: { flex: 1, padding: 16, borderRadius: 6, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
