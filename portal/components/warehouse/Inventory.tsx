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
 * ULTRA DENSE INVENTORY MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Stateful stock management,
 * minimum threshold alerts, and supply replenishment forms.
 */

const initialStock = [
  { id: 'SKU-001', name: 'Portland Cement (50kg)', category: 'Materials', qty: 450, minQty: 100, unit: 'Bags', status: 'Optimal' },
  { id: 'SKU-002', name: 'Steel Rebar 12mm', category: 'Materials', qty: 12, minQty: 50, unit: 'Tons', status: 'Critical' },
  { id: 'SKU-003', name: 'Safety Helmets', category: 'PPE', qty: 85, minQty: 100, unit: 'Pieces', status: 'Warning' },
  { id: 'SKU-004', name: 'Electrical Wiring (Copper)', category: 'MEP', qty: 1200, minQty: 500, unit: 'Meters', status: 'Optimal' },
];

export default function Inventory() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();

  const [stock, setStock] = useState(initialStock);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  // Derived Metrics
  const criticalCount = stock.filter(s => s.status === 'Critical').length;
  const warningCount = stock.filter(s => s.status === 'Warning').length;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleReceiveStock = (item: any) => {
    setStock(prev => prev.map(s => {
      if (s.id === item.id) {
        const newQty = s.qty + item.addQty;
        return { 
          ...s, 
          qty: newQty, 
          status: newQty > s.minQty * 1.5 ? 'Optimal' : newQty > s.minQty ? 'Warning' : 'Critical'
        };
      }
      return s;
    }));
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* ── COMPACT GLOBAL HEADER ── */}
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>📦</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Inventory Control</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Stock Level Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="TOTAL SKUs" val={stock.length} color={colors.sapphire} />
          <CompactStat label="LOW STOCK WARN" val={warningCount} color={colors.gold} />
          <CompactStat label="CRITICAL SHORTAGE" val={criticalCount} color={colors.ruby} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'stock_tracking' ? <StockLedger stock={stock} onReceive={handleReceiveStock} /> : <StockLedger stock={stock} onReceive={handleReceiveStock} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function StockLedger({ stock, onReceive }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Global Inventory Master</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 80 }]}>SKU</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>MATERIAL / ITEM</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1, textAlign: 'right' }]}>STOCK QTY</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1, textAlign: 'center' }]}>HEALTH</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1.5, textAlign: 'right' }]}>REPLENISH ACTION</Text>
        </View>
        {stock.map((s: any) => (
          <View key={s.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textSecondary, width: 80, fontFamily: typography.fontMono }]}>{s.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{s.name}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>{s.category} ({s.unit})</Text>
            </View>
            <Text style={[styles.td, { flex: 1, textAlign: 'right', fontWeight: '800', color: s.status === 'Critical' ? colors.ruby : colors.textPrimary, fontSize: 14 }]}>
              {s.qty.toLocaleString()}
            </Text>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, backgroundColor: s.status === 'Optimal' ? `${colors.emerald}15` : s.status === 'Critical' ? `${colors.ruby}15` : `${colors.gold}15` }}>
                <Text style={{ fontSize: 9, fontWeight: '800', color: s.status === 'Optimal' ? colors.emerald : s.status === 'Critical' ? colors.ruby : colors.gold }}>{s.status.toUpperCase()}</Text>
              </View>
            </View>
            <View style={{ flex: 1.5, alignItems: 'flex-end' }}>
              {s.status === 'Critical' ? (
                <TouchableOpacity onPress={() => onReceive({ id: s.id, addQty: 500 })} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, backgroundColor: colors.ruby }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFF' }}>EMERGENCY PO</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => onReceive({ id: s.id, addQty: 100 })} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, borderWidth: 1, borderColor: colors.border }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: colors.textSecondary }}>+ 100 {s.unit}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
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
});
