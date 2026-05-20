import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { StatusBadge } from './ui/SharedComponents';

const PAYMENT_MODES = [
  { id: 'giro', label: 'GIRO Batch', icon: '🏦', description: 'Standard interbank transfer' },
  { id: 'paynow', label: 'PayNow Bulk', icon: '📲', description: 'Instant mobile number payout' },
  { id: 'bank', label: 'Bank Transfer', icon: '💳', description: 'Direct individual transfers' },
  { id: 'cheque', label: 'Cheque Print', icon: '🎫', description: 'Manual physical instrument' },
  { id: 'cash', label: 'Cash Disbursement', icon: '💵', description: 'On-site physical payment' },
];

export const PaymentOperations = () => {
  const { colors, typography } = usePortalTheme();
  const [activeMode, setActiveMode] = useState('giro');

  return (
    <View style={styles.container}>
      {/* Payout Mode Selection */}
      <View style={[styles.modeSelector, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>MULTI-MODE PAYOUT STAGING</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modeList}>
          {PAYMENT_MODES.map(mode => (
            <TouchableOpacity 
              key={mode.id}
              onPress={() => setActiveMode(mode.id)}
              style={[
                styles.modeCard, 
                { 
                  borderColor: activeMode === mode.id ? colors.gold : colors.border,
                  backgroundColor: activeMode === mode.id ? colors.gold + '08' : colors.bg2 
                }
              ]}
            >
              <Text style={{ fontSize: 24, marginBottom: 8 }}>{mode.icon}</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{mode.label}</Text>
              <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 4, textAlign: 'center' }}>{mode.description}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.contentRow}>
        {/* Staging Summary */}
        <View style={[styles.stagingCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={{ fontSize: 13, fontWeight: '900', color: colors.textPrimary }}>STAGING AREA — {activeMode.toUpperCase()}</Text>
            <StatusBadge label="Ready to Post" type="success" />
          </View>
          <View style={styles.stagingStats}>
            <View style={styles.statItem}>
              <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '800', textTransform: 'uppercase' }}>Total Batch Value</Text>
              <Text style={{ fontSize: 24, fontWeight: '900', color: colors.emerald, fontFamily: typography.fontMono }}>$1,425,000.00</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '800', textTransform: 'uppercase' }}>Staff Count</Text>
              <Text style={{ fontSize: 24, fontWeight: '900', color: colors.textPrimary, fontFamily: typography.fontMono }}>412</Text>
            </View>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.border, opacity: 0.3 }]} />
          
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.gold }]}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '900' }}>🚀 GENERATE {activeMode.toUpperCase()} FILE</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.secondaryBtn, { borderColor: colors.gold }]}>
              <Text style={{ color: colors.gold, fontSize: 12, fontWeight: '800' }}>👁️ VIEW BATCH DETAILS</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bank Integration Status */}
        <View style={[styles.integrationCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={{ fontSize: 13, fontWeight: '900', color: colors.textPrimary }}>ERP & BANK LINK STATUS</Text>
          </View>
          <View style={styles.linkList}>
            <BankLink logo="DBS" label="DBS IDEAL Connect" status="Connected • Live API" color={colors.emerald} dotColor={colors.emerald} />
            <BankLink logo="UOB" label="UOB BIBPlus" status="SFTP Staging Required" color={colors.textMuted} dotColor={colors.amber} />
            <BankLink logo="XRO" label="Xero Accounting" status="Auto-Posting Active" color={colors.emerald} dotColor={colors.emerald} />
          </View>
        </View>
      </View>
    </View>
  );
};

const BankLink = ({ logo, label, status, color, dotColor }: any) => {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.linkItem, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
      <View style={[styles.bankLogo, { backgroundColor: colors.gold + '15' }]}>
        <Text style={{ fontSize: 10, fontWeight: '900', color: colors.gold }}>{logo}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{label}</Text>
        <Text style={{ fontSize: 9, color }}>{status}</Text>
      </View>
      <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  modeSelector: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  modeList: {
    padding: 16,
    gap: 12,
  },
  modeCard: {
    width: 140,
    padding: 16,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
  },
  contentRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 20,
  },
  stagingCard: {
    flex: 1.5,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  integrationCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  stagingStats: {
    padding: 24,
    flexDirection: 'row',
    gap: 40,
  },
  statItem: {
    gap: 8,
  },
  divider: {
    height: 1,
    marginHorizontal: 24,
  },
  actions: {
    padding: 24,
    flexDirection: 'row',
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  linkList: {
    padding: 16,
    gap: 12,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 10,
    gap: 12,
  },
  bankLogo: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
