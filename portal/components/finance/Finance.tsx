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
 * ULTRA DENSE FINANCE COMMAND MODULE v10.0 (Production)
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Stateful ledger entries, voucher 
 * creations, and dynamic financial calculations.
 */

const initialLedger = [
  { id: 'TX-901', date: '2026-05-01', type: 'Credit', account: 'Sales Revenue', amount: 45000, desc: 'Q1 Project Milestone' },
  { id: 'TX-902', date: '2026-05-02', type: 'Debit', account: 'Payroll Expense', amount: 12500, desc: 'May Salary Batch A' },
  { id: 'TX-903', date: '2026-05-03', type: 'Debit', account: 'Office Supplies', amount: 450, desc: 'Stationery Restock' },
];

export default function Finance() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();

  const [ledger, setLedger] = useState(initialLedger);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  // Derived Financial Metrics
  const totalCredits = ledger.filter(l => l.type === 'Credit').reduce((acc, curr) => acc + curr.amount, 0);
  const totalDebits = ledger.filter(l => l.type === 'Debit').reduce((acc, curr) => acc + curr.amount, 0);
  const netCashflow = totalCredits - totalDebits;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handlePostTransaction = (tx: any) => {
    setLedger([{ id: `TX-90${ledger.length + 1}`, date: new Date().toISOString().split('T')[0], ...tx }, ...ledger]);
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* ── COMPACT GLOBAL HEADER ── */}
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>💵</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Financial Control</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Ledger Synchronized</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="TOTAL CREDITS" val={`$${totalCredits.toLocaleString()}`} color={colors.emerald} />
          <CompactStat label="TOTAL DEBITS" val={`$${totalDebits.toLocaleString()}`} color={colors.ruby} />
          <CompactStat label="NET CASHFLOW" val={`$${netCashflow.toLocaleString()}`} color={netCashflow >= 0 ? colors.emerald : colors.ruby} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'accounts_forms' && <AccountsForm onSubmit={handlePostTransaction} />}
        {activeTab === 'ledger_entry' && <GeneralLedger ledger={ledger} />}
        {activeTab === 'vouchers' && <Vouchers ledger={ledger.filter(l => l.type === 'Debit')} />}
        {activeTab === 'trial_balance' && <TrialBalance credits={totalCredits} debits={totalDebits} />}
        {(!['accounts_forms', 'ledger_entry', 'vouchers', 'trial_balance'].includes(activeTab)) && <GeneralLedger ledger={ledger} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function AccountsForm({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  
  const [type, setType] = useState('Credit');
  const [account, setAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');

  const isValid = account && amount && !isNaN(Number(amount));

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>New Transaction Entry</Text>
      </View>
      <ScrollView style={{ padding: 24 }}>
        <View style={{ flexDirection: Platform.OS === 'web' && window.innerWidth > 768 ? 'row' : 'column', gap: 24 }}>
          {/* Left Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Transaction Type <Text style={{color:colors.ruby}}>*</Text></Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                {['Credit', 'Debit'].map(t => (
                  <TouchableOpacity 
                    key={t}
                    onPress={() => setType(t)}
                    style={[styles.typeBtn, type === t ? { backgroundColor: t === 'Credit' ? colors.emerald : colors.ruby, borderColor: t === 'Credit' ? colors.emerald : colors.ruby } : { borderColor: colors.border }]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: type === t ? '700' : '500', color: type === t ? '#FFF' : colors.textSecondary }}>{t.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Account Name <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput 
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} 
                placeholder="e.g. Sales Revenue"
                placeholderTextColor={colors.textMuted}
                value={account}
                onChangeText={setAccount}
              />
            </View>

            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Amount (USD) <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput 
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} 
                placeholder="e.g. 5000"
                keyboardType="numeric"
                placeholderTextColor={colors.textMuted}
                value={amount}
                onChangeText={setAmount}
              />
            </View>
          </View>

          {/* Right Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Description / Narration</Text>
              <TextInput 
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2, height: 120, textAlignVertical: 'top' }]} 
                placeholder="Provide details for audit purposes..."
                placeholderTextColor={colors.textMuted}
                multiline
                value={desc}
                onChangeText={setDesc}
              />
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => {
              if (isValid) {
                onSubmit({ type, account, amount: Number(amount), desc });
                setAccount(''); setAmount(''); setDesc(''); // Reset
              }
            }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.gold : colors.bgHover }]}
            disabled={!isValid}
          >
            <Text style={{ color: isValid ? '#000' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>POST TO LEDGER</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function GeneralLedger({ ledger }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>General Ledger Book</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 90 }]}>DATE</Text>
          <Text style={[styles.th, { color: colors.textMuted, width: 80 }]}>TX ID</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>ACCOUNT & NARRATION</Text>
          <Text style={[styles.th, { color: colors.textMuted, width: 80, textAlign: 'center' }]}>TYPE</Text>
          <Text style={[styles.th, { color: colors.textMuted, width: 120, textAlign: 'right' }]}>AMOUNT</Text>
        </View>
        {ledger.map((tx: any) => (
          <View key={tx.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textSecondary, width: 90 }]}>{tx.date}</Text>
            <Text style={[styles.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{tx.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{tx.account}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>{tx.desc}</Text>
            </View>
            <View style={{ width: 80, alignItems: 'center' }}>
              <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, backgroundColor: tx.type === 'Credit' ? `${colors.emerald}15` : `${colors.ruby}15` }}>
                <Text style={{ fontSize: 9, fontWeight: '800', color: tx.type === 'Credit' ? colors.emerald : colors.ruby }}>{tx.type.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={[styles.td, { width: 120, textAlign: 'right', fontWeight: '800', color: tx.type === 'Credit' ? colors.emerald : colors.textPrimary }]}>
              {tx.type === 'Debit' ? '-' : '+'}${tx.amount.toLocaleString()}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function Vouchers({ ledger }: any) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Payment Vouchers</Text>
      <View style={{ padding: 20 }}>
        {ledger.map((tx: any) => (
          <View key={tx.id} style={{ padding: 16, backgroundColor: colors.bg2, borderWidth: 1, borderColor: colors.border, borderRadius: 8, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ fontSize: 14, fontWeight: '700', color: colors.textPrimary }}>Voucher #{tx.id}</Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>{tx.account} — {tx.desc}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.ruby }}>${tx.amount.toLocaleString()}</Text>
              <TouchableOpacity style={{ marginTop: 8 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: colors.sapphire }}>PRINT RECEIPT</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function TrialBalance({ credits, debits }: any) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const isBalanced = credits === debits; // Mock logic
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Trial Balance Summary</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: isBalanced ? colors.emerald : colors.ruby, marginBottom: 10 }}>
          {isBalanced ? 'BALANCE MATCHED' : 'UNBALANCED WARNING'}
        </Text>
        <Text style={{ color: colors.textSecondary }}>The trial balance logic verifies if total debits equal total credits across all corporate accounts. Currently, manual adjustment is required before EOFY processing.</Text>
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
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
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
