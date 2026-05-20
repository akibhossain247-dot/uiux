import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, Platform } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { ACCOUNT_LINKS } from '../api/mockData';
import { StatusBadge } from './ui/SharedComponents';

export const PayrollSettings = () => {
  const { colors } = usePortalTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>ERP & ACCOUNTING INTEGRATIONS</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>Direct API Sync with Global Financial Platforms</Text>
          </View>
        </View>
        <View style={styles.grid}>
          {ACCOUNT_LINKS.map(link => (
            <View key={link.id} style={[styles.linkCard, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
              <View style={styles.linkHeader}>
                <View style={[styles.providerIcon, { backgroundColor: colors.bgCard, borderColor: colors.border, borderWidth: 1 }]}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: colors.gold }}>{link.provider[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '800' }}>{link.provider} Cloud</Text>
                  <StatusBadge label={link.status} type={link.status === 'connected' ? 'success' : 'warning'} />
                </View>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.linkBody}>
                <View style={styles.infoRow}>
                  <Text style={{ fontSize: 9, color: colors.textMuted }}>LAST SYNC</Text>
                  <Text style={{ fontSize: 10, fontWeight: '600' }}>{link.lastSync}</Text>
                </View>
                <View style={styles.syncRow}>
                  <Text style={{ fontSize: 11, fontWeight: '600' }}>Real-time Sync</Text>
                  <Switch 
                    value={link.autoSync} 
                    trackColor={{ true: colors.gold, false: colors.border }} 
                    thumbColor={Platform.OS === 'ios' ? undefined : (link.autoSync ? '#fff' : '#f4f3f4')}
                  />
                </View>
              </View>
              <TouchableOpacity style={[styles.syncBtn, { backgroundColor: colors.gold }]}>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>TRIGGER MANUAL SYNC</Text>
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={[styles.linkCard, styles.addBtn, { borderColor: colors.gold + '40', borderStyle: 'dashed', backgroundColor: colors.gold + '05' }]}>
            <View style={[styles.plusIcon, { backgroundColor: colors.gold + '20' }]}>
              <Text style={{ fontSize: 20, color: colors.gold }}>+</Text>
            </View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: colors.gold }}>LINK NEW PLATFORM</Text>
            <Text style={{ fontSize: 9, color: colors.textMuted, textAlign: 'center' }}>Xero, SAP, Oracle, QuickBooks...</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>AI PAYROLL AUTOMATION RULES</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>Configure Machine Learning Parameters for Cycle Optimization</Text>
          </View>
        </View>
        <View style={{ padding: 16, gap: 16 }}>
          {[
            { title: 'Predictive Arrears Handling', desc: 'AI analyzes historical gaps to suggest automatic arrears recovery.', enabled: true, icon: '📈' },
            { title: 'Intelligent Disbursement Batching', desc: 'Optimizes bank fees by grouping GIRO/FAST transfers logically.', enabled: true, icon: '🏦' },
            { title: 'Smart Statutory Compliance', desc: 'Real-time validation against CPF, SDL, and MOM latest regulations.', enabled: true, icon: '⚖️' },
            { title: 'Anomaly Detection Alerts', desc: 'Flag unusual OT patterns or base salary deviations before run.', enabled: false, icon: '🚨' }
          ].map((rule, idx) => (
            <View key={idx} style={[styles.settingItem, { borderBottomColor: idx === 3 ? 'transparent' : colors.border }]}>
              <View style={[styles.ruleIcon, { backgroundColor: colors.bg2 }]}>
                <Text style={{ fontSize: 16 }}>{rule.icon}</Text>
              </View>
              <View style={{ flex: 1, paddingRight: 20 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: colors.textPrimary }}>{rule.title}</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted }}>{rule.desc}</Text>
              </View>
              <Switch 
                value={rule.enabled} 
                trackColor={{ true: colors.gold, false: colors.border }}
              />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  section: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  linkCard: {
    width: Platform.OS === 'web' ? '31.5%' : '100%',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    gap: 12,
  },
  linkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  providerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    width: '100%',
    opacity: 0.3,
  },
  linkBody: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  syncRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  syncBtn: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  addBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
  },
  plusIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  ruleIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
});

