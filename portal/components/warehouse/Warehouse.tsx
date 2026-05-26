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
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';

/**
 * ═══════════════════════════════════════════════════════
 * ULTRA DENSE WAREHOUSE COMMAND MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Stateful asset tracking,
 * real-time inventory management, and shipment dispatching.
 */

const initialAssets = [
  { id: 'AST-101', name: 'Tower Crane TC-1000', loc: 'Jurong East Site', condition: 'Good', status: 'Deployed', color: '#10B981' },
  { id: 'AST-102', name: 'Concrete Mixer CM-5', loc: 'Tuas Warehouse', condition: 'Maintenance', status: 'Offline', color: '#F59E0B' },
  { id: 'AST-103', name: 'Scaffolding Rig A', loc: 'Marina Bay Site', condition: 'Excellent', status: 'Deployed', color: '#10B981' },
  { id: 'AST-104', name: 'Industrial Forklift', loc: 'Tuas Warehouse', condition: 'Fair', status: 'Available', color: '#3B82F6' },
];

export default function Warehouse() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();
  const { width, isPhone, isTablet, isDesktop } = useBreakpoint();

  const [assets, setAssets] = useState(initialAssets);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  // Derived Metrics
  const deployedCount = assets.filter(a => a.status === 'Deployed').length;
  const offlineCount = assets.filter(a => a.status === 'Offline').length;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleRegisterAsset = (asset: any) => {
    setAssets([{ id: `AST-10${assets.length + 1}`, status: 'Available', color: colors.sapphire, ...asset }, ...assets]);
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    const c = newStatus === 'Deployed' ? colors.emerald : newStatus === 'Offline' ? colors.gold : colors.sapphire;
    setAssets(prev => prev.map(a => a.id === id ? { ...a, status: newStatus, color: c } : a));
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* ── COMPACT GLOBAL HEADER ── */}
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>🏢</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Warehouse Command</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Fleet & Logistics Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="TOTAL ASSETS" val={assets.length} color={colors.textPrimary} />
          <CompactStat label="DEPLOYED (ON-SITE)" val={deployedCount} color={colors.emerald} />
          <CompactStat label="MAINTENANCE" val={offlineCount} color={colors.gold} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'warehouse_ops' && <AssetRegistration onSubmit={handleRegisterAsset} />}
        {activeTab === 'bin_mgmt' && <InventoryGrid assets={assets} onStatusChange={handleStatusChange} />}
        {activeTab === 'shipment_mgmt' && <ShipmentLog />}
        {(!['warehouse_ops', 'bin_mgmt', 'shipment_mgmt'].includes(activeTab)) && <InventoryGrid assets={assets} onStatusChange={handleStatusChange} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function AssetRegistration({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  const { isPhone, isTablet, isDesktop } = useBreakpoint();
  
  const [name, setName] = useState('');
  const [loc, setLoc] = useState('');
  const [condition, setCondition] = useState('Excellent');

  const isValid = name && loc;

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Asset Registration Form</Text>
      </View>
      <ScrollView style={{ padding: isPhone ? 16 : 24 }}>
        <View style={{ flexDirection: isPhone ? 'column' : 'row', gap: isPhone ? 16 : 24 }}>
          {/* Left Column */}
          <View style={{ flex: 1, gap: isPhone ? 12 : 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Equipment / Asset Name <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={name} onChangeText={setName} />
            </View>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Initial Location <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={loc} onChangeText={setLoc} />
            </View>
          </View>

          {/* Right Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Asset Condition</Text>
              <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                {['Excellent', 'Good', 'Fair', 'Poor'].map(c => (
                  <TouchableOpacity 
                    key={c} onPress={() => setCondition(c)}
                    style={[styles.typeBtn, condition === c ? { backgroundColor: colors.gold, borderColor: colors.gold } : { borderColor: colors.border }]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: condition === c ? '700' : '500', color: condition === c ? '#000' : colors.textSecondary }}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={{ padding: 16, backgroundColor: `${colors.sapphire}10`, borderRadius: 8, borderWidth: 1, borderColor: `${colors.sapphire}30` }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.sapphire, marginBottom: 4 }}>Auto-Telemetry Note</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>If the asset is equipped with GPS telemetry, its location will sync automatically once registered.</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => { if (isValid) { onSubmit({ name, loc, condition }); setName(''); setLoc(''); } }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.emerald : colors.bgHover }]} disabled={!isValid}
          >
            <Text style={{ color: isValid ? '#FFF' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>REGISTER TO FLEET</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function InventoryGrid({ assets, onStatusChange }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();
  const statuses = ['Available', 'Deployed', 'Offline'];

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Global Asset Ledger</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 80 }]}>ASSET ID</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>EQUIPMENT</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1.5 }]}>LOCATION</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>DEPLOYMENT CONTROL</Text>
        </View>
        {assets.map((a: any) => (
          <View key={a.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{a.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{a.name}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>Condition: {a.condition}</Text>
            </View>
            <Text style={[styles.td, { flex: 1.5, color: colors.textPrimary, fontWeight: '600' }]}>{a.loc}</Text>
            
            <View style={{ flex: 2, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {statuses.map(s => (
                <TouchableOpacity 
                  key={s} onPress={() => onStatusChange(a.id, s)}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 4, borderWidth: 1,
                    backgroundColor: a.status === s ? `${a.color}20` : 'transparent',
                    borderColor: a.status === s ? a.color : colors.border
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: '700', color: a.status === s ? a.color : colors.textSecondary }}>{s.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function ShipmentLog() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Live Logistics Fleet</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>No active shipments in transit today. Logistics network is idle.</Text>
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
  
  denseRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  th: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  td: { fontSize: 12 },

  label: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  typeBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  submitBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});