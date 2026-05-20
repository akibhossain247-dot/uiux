import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';

/**
 * ═══════════════════════════════════════════════════════
 * ULTRA DENSE FINANCIAL ASSETS MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Depreciation schedules,
 * asset capitalization, and auditing matrices.
 */

const initialAssets = [
  { id: 'FAS-001', name: 'Tower Crane TC-1000', value: 250000, depRate: 15, currentBookValue: 185000, status: 'Active' },
  { id: 'FAS-002', name: 'Company Vehicle - Fleet A', value: 85000, depRate: 20, currentBookValue: 45000, status: 'Active' },
  { id: 'FAS-003', name: 'HQ Server Infrastructure', value: 120000, depRate: 33, currentBookValue: 12000, status: 'Fully Depreciated' },
];

export default function Assets() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();

  const [assets, setAssets] = useState(initialAssets);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleRegisterAsset = (asset: any) => {
    setAssets([{ id: `FAS-00${assets.length + 1}`, status: 'Active', currentBookValue: asset.value, ...asset }, ...assets]);
  };

  const handleStatusChange = (id: string) => {
    setAssets(prev => prev.map(a => a.id === id ? { ...a, status: 'Disposed', currentBookValue: 0 } : a));
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>🏢</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Asset Capitalization</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Financial Ledger Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="TOTAL BOOK VALUE" val={`$${assets.reduce((a,c) => a + c.currentBookValue, 0).toLocaleString()}`} color={colors.sapphire} />
          <CompactStat label="ACTIVE ASSETS" val={assets.filter(a => a.status === 'Active').length} color={colors.emerald} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'asset_register' && <AssetRegForm onSubmit={handleRegisterAsset} />}
        {activeTab === 'asset_depreciation' && <DepreciationLedger assets={assets} onDispose={handleStatusChange} />}
        {(!['asset_register', 'asset_depreciation'].includes(activeTab)) && <DepreciationLedger assets={assets} onDispose={handleStatusChange} />}
      </Animated.View>
    </View>
  );
}

function AssetRegForm({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [depRate, setDepRate] = useState('');

  const isValid = name && value && depRate && !isNaN(Number(value)) && !isNaN(Number(depRate));

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Capitalize New Asset</Text>
      </View>
      <ScrollView style={{ padding: 24 }}>
        <View style={{ flexDirection: Platform.OS === 'web' && window.innerWidth > 768 ? 'row' : 'column', gap: 24 }}>
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Asset Designation <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={name} onChangeText={setName} />
            </View>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Initial Value (USD) <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={value} onChangeText={setValue} keyboardType="numeric" />
            </View>
          </View>
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Annual Depreciation Rate (%) <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={depRate} onChangeText={setDepRate} keyboardType="numeric" />
            </View>
            <View style={{ padding: 16, backgroundColor: `${colors.sapphire}10`, borderRadius: 8, borderWidth: 1, borderColor: `${colors.sapphire}30` }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.sapphire, marginBottom: 4 }}>Balance Sheet Note</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>Capitalizing this asset immediately injects it into the Balance Sheet under Fixed Assets.</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => { if (isValid) { onSubmit({ name, value: Number(value), depRate: Number(depRate) }); setName(''); setValue(''); setDepRate(''); } }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.emerald : colors.bgHover }]} disabled={!isValid}
          >
            <Text style={{ color: isValid ? '#FFF' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>CAPITALIZE ASSET</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function DepreciationLedger({ assets, onDispose }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Depreciation & Book Value Ledger</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 80 }]}>FAS ID</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>ASSET</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1, textAlign: 'right' }]}>INITIAL VAL</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1, textAlign: 'right' }]}>BOOK VAL</Text>
          <Text style={[styles.th, { color: colors.textMuted, width: 100, textAlign: 'center' }]}>ACTION</Text>
        </View>
        {assets.map((a: any) => (
          <View key={a.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{a.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{a.name}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>Dep. Rate: {a.depRate}%/yr</Text>
            </View>
            <Text style={[styles.td, { flex: 1, textAlign: 'right', color: colors.textSecondary }]}>${a.value.toLocaleString()}</Text>
            <Text style={[styles.td, { flex: 1, textAlign: 'right', fontWeight: '800', color: a.currentBookValue === 0 ? colors.ruby : colors.textPrimary }]}>${a.currentBookValue.toLocaleString()}</Text>
            <View style={{ width: 100, alignItems: 'center' }}>
              {a.status === 'Disposed' ? (
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.ruby }}>DISPOSED</Text>
              ) : (
                <TouchableOpacity onPress={() => onDispose(a.id)} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: colors.border }}>
                  <Text style={{ fontSize: 9, fontWeight: '800', color: colors.textSecondary }}>DISPOSE</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function CompactStat({ label, val, color }: any) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={styles.cStat}>
      <Text style={[styles.cStatLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.cStatVal, { color: color, fontFamily: typography.fontMono }]}>{val}</Text>
    </View>
  );
}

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
  denseRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  th: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  td: { fontSize: 12 },
  label: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  submitBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
