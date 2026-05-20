import React from 'react';
import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { MOCK_ARREARS, MOCK_LOANS, EMPLOYEES } from '../api/mockData';
import { fmtK } from '../utils/calculations';
import { StatusBadge } from './ui/SharedComponents';

export const ArrearsLoansView = () => {
  const { colors, typography } = usePortalTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>ACTIVE ARREARS & ROLLOVERS</Text>
            <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>UNSETTLED EARNINGS AND DEDUCTIONS FROM PREVIOUS CYCLES</Text>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={{ minWidth: 800 }}>
            <View style={[styles.th, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              <View style={{ flex: 2, padding: 12 }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>EMPLOYEE & HEAD</Text></View>
              <View style={{ width: 140, padding: 12, alignItems: 'flex-end' }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>STAGED AMOUNT</Text></View>
              <View style={{ width: 140, padding: 12, alignItems: 'flex-end' }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>REMAINING</Text></View>
              <View style={{ width: 100, padding: 12, alignItems: 'center' }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>ROLLOVERS</Text></View>
              <View style={{ width: 130, padding: 12 }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>AI STATUS</Text></View>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {MOCK_ARREARS.map((arr) => {
                const emp = EMPLOYEES.find(e => e.id === arr.employeeId);
                return (
                  <View key={arr.id} style={[styles.tr, { borderBottomColor: colors.border }]}>
                    <View style={{ flex: 2, padding: 12 }}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: colors.textPrimary }}>{emp?.name}</Text>
                      <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '900' }}>{arr.head.toUpperCase()} • {arr.forMonth}</Text>
                    </View>
                    <View style={{ width: 140, padding: 12, alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary, fontFamily: typography.fontMono }}>{fmtK(arr.amount)}</Text>
                    </View>
                    <View style={{ width: 140, padding: 12, alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 14, fontWeight: '900', color: arr.type === 'earning' ? colors.emerald : colors.ruby, fontFamily: typography.fontMono }}>
                        {arr.type === 'earning' ? '+' : '-'}{fmtK(arr.remaining)}
                      </Text>
                    </View>
                    <View style={{ width: 100, padding: 12, alignItems: 'center' }}>
                      <View style={[styles.countBadge, { backgroundColor: arr.rollovers > 0 ? colors.ruby + '10' : colors.bg2 }]}>
                        <Text style={{ fontSize: 11, fontWeight: '900', color: arr.rollovers > 0 ? colors.ruby : colors.textMuted }}>{arr.rollovers}</Text>
                      </View>
                    </View>
                    <View style={{ width: 130, padding: 12 }}>
                      <StatusBadge label={arr.status} type={arr.status === 'pending' ? 'warning' : arr.status === 'rolled' ? 'gold' : 'info'} />
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </ScrollView>
      </View>

      <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>STAFF LOANS & ADVANCE RECOVERY</Text>
            <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>LIFECYCLE TRACKING OF EMPLOYEE FINANCIAL ASSISTANCE</Text>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={{ minWidth: 800 }}>
            <View style={[styles.th, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              <View style={{ flex: 2, padding: 12 }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>EMPLOYEE & LOAN TYPE</Text></View>
              <View style={{ width: 130, padding: 12, alignItems: 'flex-end' }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>MONTHLY INSTALL.</Text></View>
              <View style={{ width: 140, padding: 12, alignItems: 'flex-end' }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>OUTSTANDING</Text></View>
              <View style={{ width: 160, padding: 12 }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>REPAYMENT PROGRESS</Text></View>
              <View style={{ width: 120, padding: 12 }}><Text style={[styles.thText, { fontFamily: typography.fontMono }]}>STATUS</Text></View>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {MOCK_LOANS.map((loan) => {
                const emp = EMPLOYEES.find(e => e.id === loan.employeeId);
                const progress = Math.min(((loan.originalAmount - loan.outstanding) / loan.originalAmount) * 100, 100);
                return (
                  <View key={loan.id} style={[styles.tr, { borderBottomColor: colors.border }]}>
                    <View style={{ flex: 2, padding: 12 }}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: colors.textPrimary }}>{emp?.name}</Text>
                      <Text style={{ fontSize: 9, color: colors.sapphire, fontWeight: '900' }}>{loan.type.toUpperCase()} • ID: {loan.id}</Text>
                    </View>
                    <View style={{ width: 130, padding: 12, alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 12, fontWeight: '900', color: colors.sapphire, fontFamily: typography.fontMono }}>{fmtK(loan.monthly)}</Text>
                    </View>
                    <View style={{ width: 140, padding: 12, alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary, fontFamily: typography.fontMono }}>{fmtK(loan.outstanding)}</Text>
                    </View>
                    <View style={{ width: 160, padding: 12, gap: 6 }}>
                      <View style={[styles.progressBg, { backgroundColor: colors.border }]}>
                        <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: colors.sapphire }]} />
                      </View>
                      <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '800' }}>{Math.round(progress)}% REPAID</Text>
                    </View>
                    <View style={{ width: 120, padding: 12 }}>
                      <StatusBadge label={loan.status} type={loan.status === 'active' ? 'info' : 'success'} />
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  section: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
  },
  th: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  thText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    minHeight: 60,
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  progressBg: {
    height: 5,
    width: '100%',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
});
