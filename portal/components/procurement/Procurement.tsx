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
 * ULTRA DENSE PROCUREMENT COMMAND MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Stateful PO creation, 
 * supplier vetting matrices, and order tracking.
 */

const initialPOs = [
  { id: 'PO-1001', vendor: 'Global Steel Inc', item: 'Structural Rebar', amt: 45000, status: 'Approved', date: 'May 01, 2026' },
  { id: 'PO-1002', vendor: 'Techtronics', item: 'Office Workstations', amt: 12500, status: 'Pending', date: 'May 02, 2026' },
  { id: 'PO-1003', vendor: 'SafetyFirst Co', item: 'Site PPE Gear', amt: 3200, status: 'Rejected', date: 'May 03, 2026' },
];

export default function Procurement() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();
  const { width, isPhone, isTablet, isDesktop } = useBreakpoint();

  const [pos, setPos] = useState(initialPOs);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const pendingCount = pos.filter(p => p.status === 'Pending').length;
  const approvedAmt = pos.filter(p => p.status === 'Approved').reduce((acc, curr) => acc + curr.amt, 0);

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleCreatePO = (po: any) => {
    setPos([{ id: `PO-100${pos.length + 1}`, status: 'Pending', date: 'Today', ...po }, ...pos]);
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    setPos(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>🛒</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Procurement Hub</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Supply Chain Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="PENDING POs" val={pendingCount} color={colors.gold} />
          <CompactStat label="APPROVED SPEND" val={`$${approvedAmt.toLocaleString()}`} color={colors.emerald} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'purchase_req' && <POForm onSubmit={handleCreatePO} />}
        {activeTab === 'purchase_order' && <POTracking pos={pos} onStatusChange={handleStatusChange} />}
        {activeTab === 'vendor_mgmt' && <SupplierMgmt />}
        {(!['purchase_req', 'purchase_order', 'vendor_mgmt'].includes(activeTab)) && <POTracking pos={pos} onStatusChange={handleStatusChange} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function POForm({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  const { isPhone, isTablet, isDesktop } = useBreakpoint();
  
  const [vendor, setVendor] = useState('');
  const [item, setItem] = useState('');
  const [amt, setAmt] = useState('');

  const isValid = vendor && item && amt && !isNaN(Number(amt));

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Purchase Order Requisition</Text>
      </View>
      <ScrollView style={{ padding: isPhone ? 16 : 24 }}>
        <View style={{ flexDirection: isPhone ? 'column' : 'row', gap: isPhone ? 16 : 24 }}>
          <View style={{ flex: 1, gap: isPhone ? 12 : 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Vendor / Supplier <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={vendor} onChangeText={setVendor} />
            </View>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Item Description <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={item} onChangeText={setItem} />
            </View>
          </View>
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Estimated Amount (USD) <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={amt} onChangeText={setAmt} keyboardType="numeric" />
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => { if (isValid) { onSubmit({ vendor, item, amt: Number(amt) }); setVendor(''); setItem(''); setAmt(''); } }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.emerald : colors.bgHover }]} disabled={!isValid}>
            <Text style={{ color: isValid ? '#FFF' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>SUBMIT PO FOR APPROVAL</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function POTracking({ pos, onStatusChange }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();
  const statuses = ['Pending', 'Approved', 'Rejected'];

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Live Order Tracking</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 90 }]}>PO ID</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>VENDOR & ITEM</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1 }]}>AMOUNT</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>APPROVAL MATRIX</Text>
        </View>
        {pos.map((p: any) => (
          <View key={p.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textMuted, width: 90, fontFamily: typography.fontMono }]}>{p.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{p.vendor}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>{p.item}</Text>
            </View>
            <Text style={[styles.td, { flex: 1, color: colors.textPrimary, fontWeight: '800' }]}>${p.amt.toLocaleString()}</Text>
            <View style={{ flex: 2, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {statuses.map(s => (
                <TouchableOpacity 
                  key={s} onPress={() => onStatusChange(p.id, s)}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 4, borderWidth: 1,
                    backgroundColor: p.status === s ? (s === 'Approved' ? `${colors.emerald}20` : s === 'Rejected' ? `${colors.ruby}20` : `${colors.gold}20`) : 'transparent',
                    borderColor: p.status === s ? (s === 'Approved' ? colors.emerald : s === 'Rejected' ? colors.ruby : colors.gold) : colors.border
                  }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: p.status === s ? (s === 'Approved' ? colors.emerald : s === 'Rejected' ? colors.ruby : colors.gold) : colors.textSecondary }}>{s.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function SupplierMgmt() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Supplier Vetting</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>Supplier onboarding requires compliance certification before they can be added to the PO matrix.</Text>
      </View>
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
