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
import { LinearGradient } from 'expo-linear-gradient';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';
import { useBreakpoint } from '@portal/components/ui/DesignSystem';

/**
 * ═══════════════════════════════════════════════════════
 * SYSTEM MASTER CUSTOMIZER — PRO v11.0
 * ═══════════════════════════════════════════════════════
 */

const ACCENT_PRESETS = [
  { name: 'Gold',    color: '#C9A227' },
  { name: 'Emerald', color: '#059669' },
  { name: 'Sapphire',color: '#2563EB' },
  { name: 'Ruby',    color: '#DC2626' },
  { name: 'Violet',  color: '#7C3AED' },
  { name: 'Teal',    color: '#0891B2' },
];

export default function ThemePanel() {
  const state = usePortalStore();
  const { colors, typography, radiusSm, shadows, isDark } = usePortalTheme();
  const { isPhone, isTablet, fontScale, insets } = useBreakpoint();

  const [customHex, setCustomHex] = React.useState(state.accentColor || '#C9A227');

  React.useEffect(() => {
    setCustomHex(state.accentColor);
  }, [state.accentColor]);

  // Responsive sizing
  const headerPad  = isPhone ? 16 : 22;
  const sectionPad = isPhone ? 14 : 20;
  const titleSz    = fontScale(isPhone ? 18 : 22);
  
  const renderSection = (label: string, children: React.ReactNode) => (
    <View style={[styles.section, { paddingHorizontal: sectionPad, marginBottom: 24 }]}>
      <View style={styles.sectionHeaderRow}>
        <View style={[styles.accentLine, { backgroundColor: colors.gold }]} />
        <Text style={[styles.sectionLabel, { color: colors.gold, fontSize: fontScale(10) }]}>{label}</Text>
      </View>
      <View style={{ height: 12 }} />
      {children}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCard, paddingTop: Platform.OS !== 'web' ? insets.top : 0 }]}>
      <LinearGradient
        colors={isDark ? [colors.bgCard, '#121E34'] : ['#FFFFFF', '#F9F7F2']}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Panel Header ── */}
      <View style={[styles.header, { borderBottomColor: colors.border, padding: headerPad }]}>
        <View style={styles.headerTitleRow}>
          <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fontMain, fontSize: titleSz, fontWeight: '800' }]}>
            System Customizer
          </Text>
          <View style={[styles.badge, { backgroundColor: `${colors.gold}15`, borderColor: `${colors.gold}30`, borderRadius: 6 }]}>
            <Text style={[styles.badgeText, { color: colors.gold, fontSize: fontScale(8) }]}>PRO</Text>
          </View>
        </View>
        <Text style={[styles.subtitle, { color: colors.textSecondary, fontSize: fontScale(11) }]}>
          Advanced UI/UX Management Interface
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={{ height: 16 }} />

        {renderSection('Display Architecture', (
          <View style={[styles.modeRow, { backgroundColor: colors.bgHover, borderRadius: radiusSm, padding: 8 }]}>
            <ModeBtn label="LIGHT" active={!isDark} onPress={state.toggleTheme} color={colors.gold} />
            <ModeBtn label="DARK" active={isDark} onPress={state.toggleTheme} color={colors.sapphire} />
          </View>
        ))}

        {renderSection('System Accents', (
          <View style={styles.swatchGrid}>
            {ACCENT_PRESETS.map(preset => (
              <TouchableOpacity
                key={preset.name}
                style={[styles.swatch, { 
                  backgroundColor: preset.color, 
                  borderColor: state.accentColor === preset.color ? colors.textPrimary : 'transparent',
                  borderWidth: 2
                }]}
                onPress={() => state.setAccentColor(preset.color)}
              />
            ))}
          </View>
        ))}

        {renderSection('Header Design', (
          <View style={styles.choiceRow}>
            <OptionBtn label="SOLID" active={state.headerStyle === 'solid'} onPress={() => state.setThemeProperty('headerStyle', 'solid')} />
            <OptionBtn label="GRADIENT" active={state.headerStyle === 'gradient'} onPress={() => state.setThemeProperty('headerStyle', 'gradient')} />
            <OptionBtn label="MINIMAL" active={state.headerStyle === 'minimal'} onPress={() => state.setThemeProperty('headerStyle', 'minimal')} />
          </View>
        ))}

        {renderSection('Sidebar Surface', (
          <View style={styles.choiceRow}>
            <OptionBtn label="SOLID" active={state.sidebarBgStyle === 'solid'} onPress={() => state.setThemeProperty('sidebarBgStyle', 'solid')} />
            <OptionBtn label="MESH" active={state.sidebarBgStyle === 'mesh'} onPress={() => state.setThemeProperty('sidebarBgStyle', 'mesh')} />
            <OptionBtn label="GLASS" active={state.sidebarBgStyle === 'glass'} onPress={() => state.setThemeProperty('sidebarBgStyle', 'glass')} />
          </View>
        ))}

        {renderSection('Card Shadow Engine', (
          <View style={styles.choiceRow}>
            <OptionBtn label="NONE" active={state.cardShadowIntensity === 'none'} onPress={() => state.setThemeProperty('cardShadowIntensity', 'none')} />
            <OptionBtn label="SOFT" active={state.cardShadowIntensity === 'soft'} onPress={() => state.setThemeProperty('cardShadowIntensity', 'soft')} />
            <OptionBtn label="DEEP" active={state.cardShadowIntensity === 'deep'} onPress={() => state.setThemeProperty('cardShadowIntensity', 'deep')} />
          </View>
        ))}

        {renderSection('Global Spacing', (
          <View style={styles.densityRow}>
            <DensityBtn label="ULTRA-COMPACT" active={state.layoutDensity === 'ultra-compact'} onPress={() => state.setThemeProperty('layoutDensity', 'ultra-compact')} />
            <DensityBtn label="COMPACT" active={state.layoutDensity === 'compact'} onPress={() => state.setThemeProperty('layoutDensity', 'compact')} />
            <DensityBtn label="RELAXED" active={state.layoutDensity === 'relaxed'} onPress={() => state.setThemeProperty('layoutDensity', 'relaxed')} />
            <DensityBtn label="ULTRA-RELAXED" active={state.layoutDensity === 'ultra-relaxed'} onPress={() => state.setThemeProperty('layoutDensity', 'ultra-relaxed')} />
          </View>
        ))}

        {renderSection('Typography Scaling', (
          <View style={styles.choiceRow}>
            <OptionBtn label="LIGHT" active={state.fontWeightScale === 'light'} onPress={() => state.setThemeProperty('fontWeightScale', 'light')} />
            <OptionBtn label="REGULAR" active={state.fontWeightScale === 'normal'} onPress={() => state.setThemeProperty('fontWeightScale', 'normal')} />
            <OptionBtn label="BOLD" active={state.fontWeightScale === 'bold'} onPress={() => state.setThemeProperty('fontWeightScale', 'bold')} />
          </View>
        ))}
        
        {renderSection('Typography Advanced', (
          <View style={styles.densityRow}>
            <OptionBtn label="TIGHT" active={state.lineHeightScale === 'tight'} onPress={() => state.setThemeProperty('lineHeightScale', 'tight')} />
            <OptionBtn label="NORMAL" active={state.lineHeightScale === 'normal'} onPress={() => state.setThemeProperty('lineHeightScale', 'normal')} />
            <OptionBtn label="LOOSE" active={state.lineHeightScale === 'loose'} onPress={() => state.setThemeProperty('lineHeightScale', 'loose')} />
          </View>
        ))}
        
        {renderSection('Letter Spacing', (
          <View style={styles.densityRow}>
            <OptionBtn label="TIGHT" active={state.letterSpacingScale === 'tight'} onPress={() => state.setThemeProperty('letterSpacingScale', 'tight')} />
            <OptionBtn label="NORMAL" active={state.letterSpacingScale === 'normal'} onPress={() => state.setThemeProperty('letterSpacingScale', 'normal')} />
            <OptionBtn label="WIDE" active={state.letterSpacingScale === 'wide'} onPress={() => state.setThemeProperty('letterSpacingScale', 'wide')} />
          </View>
        ))}

        {renderSection('Corner Physics', (
          <View style={styles.choiceRow}>
            {[4, 8, 14, 20].map(r => (
              <OptionBtn key={r} label={`${r}PX`} active={state.radius === r} onPress={() => state.setRadius(r)} />
            ))}
          </View>
        ))}

        {renderSection('Motion & Effects', (
          <View style={{ gap: 12 }}>
            <ToggleRow label="Interface Animations" value={state.animationsEnabled} onToggle={v => state.setThemeProperty('animationsEnabled', v)} />
            <ToggleRow label="Premium Glow (High Performance)" value={state.glowEnabled} onToggle={v => state.setThemeProperty('glowEnabled', v)} />
          </View>
        ))}
      </ScrollView>

      {/* ── Footer ── */}
      <View style={[styles.footer, { borderTopColor: colors.border, paddingBottom: (Platform.OS !== 'web' ? insets.bottom : 0) + 16 }]}>
        <TouchableOpacity style={[styles.applyBtn, { backgroundColor: colors.gold, borderRadius: radiusSm }]} onPress={() => state.setOverlay('isThemePanelOpen', false)}>
          <Text style={styles.applyText}>SYNC ENGINE SETTINGS</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ModeBtn({ label, active, onPress, color }: any) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.modeBtn, { backgroundColor: active ? colors.bgCard : 'transparent', borderRadius: radiusSm - 4 }]} activeOpacity={0.7}>
      <Text style={{ color: active ? color : colors.textMuted, fontWeight: '800', fontSize: 10 }}>{label}</Text>
    </TouchableOpacity>
  );
}

function DensityBtn({ label, active, onPress }: any) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.densityBtn, { backgroundColor: active ? colors.gold : colors.bgHover, borderRadius: radiusSm }]} activeOpacity={0.7}>
      <Text style={{ color: active ? '#07101F' : colors.textSecondary, fontWeight: '800', fontSize: 10 }}>{label}</Text>
    </TouchableOpacity>
  );
}

function OptionBtn({ label, active, onPress }: any) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.optionBtn, { 
      backgroundColor: active ? `${colors.gold}15` : colors.bgHover, 
      borderColor: active ? colors.gold : colors.border,
      borderRadius: radiusSm - 2 
    }]} activeOpacity={0.7}>
      <Text style={{ color: active ? colors.gold : colors.textMuted, fontWeight: '700', fontSize: 10 }}>{label}</Text>
    </TouchableOpacity>
  );
}

function ToggleRow({ label, value, onToggle }: any) {
  const { colors } = usePortalTheme();
  return (
    <View style={styles.toggleRow}>
      <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 13 }}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} trackColor={{ false: colors.bgHover, true: colors.gold }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { borderBottomWidth: 1 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
  subtitle: { marginTop: 4, opacity: 0.8 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, marginLeft: 10, borderWidth: 1 },
  badgeText: { fontWeight: '900', letterSpacing: 0.5 },
  section: {},
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accentLine: { width: 3, height: 12, borderRadius: 2 },
  sectionLabel: { fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' },
  swatchGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  swatch: { width: 40, height: 40, borderRadius: 8 },
  choiceRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  optionBtn: { flex: 1, minWidth: 80, height: 34, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  densityRow: { flexDirection: 'row', gap: 10 },
  densityBtn: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footer: { paddingHorizontal: 20, paddingTop: 16, borderTopWidth: 1 },
  applyBtn: { height: 48, alignItems: 'center', justifyContent: 'center' },
  applyText: { color: '#07101F', fontWeight: '900', fontSize: 12, letterSpacing: 1 },
});
