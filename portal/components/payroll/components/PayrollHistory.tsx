import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useWindowDimensions, Platform, Modal, TouchableWithoutFeedback } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { RUN_HISTORY, SLIP_HISTORY, EMPLOYEES, MOCK_ATTENDANCE, MOCK_ALLOWANCES, MOCK_LOAN_MAP } from '../api/mockData';
import { fmtK } from '../utils/calculations';
import { StatusBadge, CenteredModal } from './ui/SharedComponents';

type FilterType = 'all' | 'delivered' | 'pending' | 'failed';

export const PayrollHistory = () => {
  const { colors, typography } = usePortalTheme();
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedSlip, setSelectedSlip] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isMobile = width < 768;

  const filteredSlips = useMemo(() => {
    let slips = SLIP_HISTORY;
    if (filter !== 'all') {
      slips = slips.filter(s => s.status === filter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      slips = slips.filter(s => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
    }
    return slips;
  }, [filter, searchQuery]);

  const stats = useMemo(() => {
    const total = SLIP_HISTORY.length;
    const delivered = SLIP_HISTORY.filter(s => s.status === 'delivered').length;
    const pending = SLIP_HISTORY.filter(s => s.status === 'pending').length;
    const failed = SLIP_HISTORY.filter(s => s.status === 'failed').length;
    return { total, delivered, pending, failed };
  }, []);

  const calculateSlipDetails = (employeeId: string) => {
    const emp = EMPLOYEES.find(e => e.id === employeeId);
    if (!emp) return null;

    const att = MOCK_ATTENDANCE[employeeId] || { otNormalHours: 0 };
    const alw = MOCK_ALLOWANCES[employeeId] || { monthlyAllowance: 0, transportAllowance: 0, mealAllowance: 0 };
    const loan = MOCK_LOAN_MAP[employeeId] || { loanDeduction: 0 };

    const totalAllowance = alw.monthlyAllowance + alw.transportAllowance + alw.mealAllowance;
    const otPay = att.otNormalHours * (emp.rates.normalRate * 1.5);
    const gross = emp.baseSalary + totalAllowance + otPay;
    const cpf = Math.min(gross * 0.2, 1200);
    const sdl = Math.min(gross * 0.25, 125);
    const net = gross - cpf - sdl - loan.loanDeduction;

    return { emp, totalAllowance, otPay, gross, cpf, sdl, net };
  };

  return (
    <View style={styles.container}>
      {/* Stats Overview */}
      <View style={[styles.statsRow, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => setFilter('all')}
          style={[styles.statCard, { backgroundColor: filter === 'all' ? colors.gold + '15' : colors.bg2 }]}
        >
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>{stats.total}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>TOTAL</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('delivered')}
          style={[styles.statCard, { backgroundColor: filter === 'delivered' ? colors.emerald + '15' : colors.bg2 }]}
        >
          <Text style={[styles.statValue, { color: colors.emerald }]}>{stats.delivered}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>DELIVERED</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('pending')}
          style={[styles.statCard, { backgroundColor: filter === 'pending' ? colors.amber + '15' : colors.bg2 }]}
        >
          <Text style={[styles.statValue, { color: colors.amber }]}>{stats.pending}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>PENDING</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('failed')}
          style={[styles.statCard, { backgroundColor: filter === 'failed' ? colors.ruby + '15' : colors.bg2 }]}
        >
          <Text style={[styles.statValue, { color: colors.ruby }]}>{stats.failed}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>FAILED</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Bar */}
      <View style={[styles.filterBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.searchBox}>
          <Text style={{ fontSize: 14, marginRight: 8 }}>🔍</Text>
          <Text style={[styles.searchInput, { color: colors.textPrimary }]}
            onPress={() => {}}
          >Search employee...</Text>
        </View>
        <View style={styles.filterActions}>
          <TouchableOpacity
            style={[styles.filterBtn, { backgroundColor: colors.gold }]}
            onPress={() => {}}
          >
            <Text style={{ color: '#07101F', fontSize: 11, fontWeight: '800' }}>📧 EMAIL ALL</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterBtn, { backgroundColor: colors.bg2, borderColor: colors.border }]}
            onPress={() => {}}
          >
            <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '800' }}>📄 PRINT ALL</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Salary Slips Table */}
      <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>SALARY SLIPS — DELIVERY HUB</Text>
            <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>MULTI-CHANNEL TRACKING: EMAIL • SYSTEM • SMS • PRINT</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity style={[styles.bulkSendBtn, { backgroundColor: colors.sapphire }]}>
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: '900' }}>📧 EMAIL</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.bulkSendBtn, { backgroundColor: colors.emerald }]}>
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: '900' }}>📱 SMS</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.bulkSendBtn, { backgroundColor: colors.gold }]}>
              <Text style={{ color: '#07101F', fontSize: 10, fontWeight: '900' }}>🚀 DISPATCH</Text>
            </TouchableOpacity>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={{ minWidth: isMobile ? 700 : 900 }}>
            <View style={[styles.th, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              <View style={{ flex: 2, paddingHorizontal: 16, height: 48, justifyContent: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>EMPLOYEE</Text>
              </View>
              <View style={{ width: 100, paddingHorizontal: 16, height: 48, justifyContent: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>PERIOD</Text>
              </View>
              <View style={{ width: 120, paddingHorizontal: 16, height: 48, justifyContent: 'center', alignItems: 'flex-end' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>NET PAY</Text>
              </View>
              <View style={{ flex: 1.5, paddingHorizontal: 16, height: 48, justifyContent: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>DELIVERY</Text>
              </View>
              <View style={{ width: 100, paddingHorizontal: 16, height: 48, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>STATUS</Text>
              </View>
              <View style={{ width: 120, paddingHorizontal: 16, height: 48, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>ACTIONS</Text>
              </View>
            </View>
            <ScrollView style={{ maxHeight: 450 }}>
              {filteredSlips.map((slip) => (
                <View key={slip.id} style={[styles.tr, { borderBottomColor: colors.border }]}>
                  <View style={{ flex: 2, paddingHorizontal: 16 }}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary }}>{slip.name}</Text>
                    <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '700' }}>{slip.email}</Text>
                    <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '600' }}>{slip.id}</Text>
                  </View>
                  <View style={{ width: 100, paddingHorizontal: 16, justifyContent: 'center' }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>MAY 2026</Text>
                    <Text style={{ fontSize: 9, color: colors.textMuted }}>Batch: {slip.batchId}</Text>
                  </View>
                  <View style={{ width: 120, paddingHorizontal: 16, alignItems: 'flex-end', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: colors.emerald, fontFamily: typography.fontMono }}>
                      {fmtK(slip.netPay)}
                    </Text>
                    <Text style={{ fontSize: 8, color: colors.textMuted }}>Gross: {fmtK(slip.grossPay)}</Text>
                  </View>
                  <View style={{ flex: 1.5, paddingHorizontal: 16, justifyContent: 'center' }}>
                    <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '800', fontFamily: typography.fontMono }}>VIA {slip.method.toUpperCase()}</Text>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: colors.textSecondary }}>{slip.sentAt}</Text>
                  </View>
                  <View style={{ width: 100, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' }}>
                    <StatusBadge label={slip.status} type={slip.status === 'delivered' ? 'success' : slip.status === 'pending' ? 'warning' : 'error'} />
                  </View>
                  <View style={{ width: 120, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: colors.sapphire + '15' }]}
                      onPress={() => {
                        const details = calculateSlipDetails(slip.id);
                        setSelectedSlip({ ...slip, ...details });
                        setShowModal(true);
                      }}
                    >
                      <Text style={{ fontSize: 12 }}>👁️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.gold + '15' }]}>
                      <Text style={{ fontSize: 12 }}>📧</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.emerald + '15' }]}>
                      <Text style={{ fontSize: 12 }}>📄</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      </View>

      {/* Run History */}
      <View style={[styles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>PAYROLL RUN HISTORY</Text>
            <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>AUDIT TRAIL OF PAYROLL EXECUTION</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.gold + '15' }]}>
            <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '800' }}>{RUN_HISTORY.length} RUNS</Text>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={{ minWidth: 700 }}>
            <View style={[styles.th, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              <View style={{ flex: 1.5, paddingHorizontal: 16, height: 44, justifyContent: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>PERIOD</Text>
              </View>
              <View style={{ width: 80, paddingHorizontal: 16, height: 44, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>STAFF</Text>
              </View>
              <View style={{ width: 120, paddingHorizontal: 16, height: 44, justifyContent: 'center', alignItems: 'flex-end' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>GROSS</Text>
              </View>
              <View style={{ width: 120, paddingHorizontal: 16, height: 44, justifyContent: 'center', alignItems: 'flex-end' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>NET</Text>
              </View>
              <View style={{ width: 100, paddingHorizontal: 16, height: 44, justifyContent: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>STATUS</Text>
              </View>
              <View style={{ width: 120, paddingHorizontal: 16, height: 44, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={[styles.thText, { fontFamily: typography.fontMono }]}>ACTIONS</Text>
              </View>
            </View>
            {RUN_HISTORY.map((run) => (
              <View key={run.id} style={[styles.tr, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1.5, paddingHorizontal: 16, justifyContent: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '900', color: colors.textPrimary }}>{run.period}</Text>
                  <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '800', fontFamily: typography.fontMono }}>ID: {run.id}</Text>
                </View>
                <View style={{ width: 80, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '900', color: colors.textPrimary }}>{run.employees}</Text>
                </View>
                <View style={{ width: 120, paddingHorizontal: 16, alignItems: 'flex-end', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: colors.gold, fontFamily: typography.fontMono }}>{fmtK(run.gross)}</Text>
                </View>
                <View style={{ width: 120, paddingHorizontal: 16, alignItems: 'flex-end', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '900', color: colors.emerald, fontFamily: typography.fontMono }}>{fmtK(run.net)}</Text>
                </View>
                <View style={{ width: 100, paddingHorizontal: 16, justifyContent: 'center' }}>
                  <StatusBadge label={run.status} type="success" />
                </View>
                <View style={{ width: 120, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.sapphire + '15' }]}>
                    <Text style={{ fontSize: 12 }}>👁️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.gold + '15' }]}>
                    <Text style={{ fontSize: 12 }}>📥</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Salary Slip Preview Modal - Centered */}
      <CenteredModal visible={showModal} onClose={() => setShowModal(false)} title="Salary Slip Preview">
        {selectedSlip && selectedSlip.emp && (
          <View style={{ padding: 16 }}>
            <View style={[slipStyles.header, { backgroundColor: colors.gold + '10', borderColor: colors.gold }]}>
              <Text style={{ fontSize: 16, fontWeight: '900', color: colors.gold }}>S&P GROUP PTE LTD</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted }}>PAYSLIP FOR MAY 2026</Text>
            </View>

            <View style={[slipStyles.employeeCard, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: colors.textPrimary }}>{selectedSlip.emp.name}</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted }}>{selectedSlip.emp.id} • {selectedSlip.emp.role}</Text>
              <Text style={{ fontSize: 10, color: colors.textMuted }}>{selectedSlip.emp.department}</Text>
            </View>

            <View style={[slipStyles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary, marginBottom: 10 }}>💰 EARNINGS</Text>
              <View style={slipStyles.row}>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>Basic Salary</Text>
                <Text style={{ color: colors.textPrimary, fontFamily: 'monospace', fontSize: 12 }}>{fmtK(selectedSlip.emp.baseSalary)}</Text>
              </View>
              <View style={slipStyles.row}>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>Allowances</Text>
                <Text style={{ color: colors.textPrimary, fontFamily: 'monospace', fontSize: 12 }}>{fmtK(selectedSlip.totalAllowance)}</Text>
              </View>
              <View style={slipStyles.row}>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>OT Earnings</Text>
                <Text style={{ color: colors.sapphire, fontFamily: 'monospace', fontSize: 12 }}>{fmtK(selectedSlip.otPay)}</Text>
              </View>
              <View style={[slipStyles.row, { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, marginTop: 8 }]}>
                <Text style={{ fontWeight: '800', color: colors.gold, fontSize: 12 }}>Gross Pay</Text>
                <Text style={{ fontWeight: '900', color: colors.gold, fontFamily: 'monospace', fontSize: 14 }}>{fmtK(selectedSlip.gross)}</Text>
              </View>
            </View>

            <View style={[slipStyles.section, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary, marginBottom: 10 }}>📉 DEDUCTIONS</Text>
              <View style={slipStyles.row}>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>CPF Employee</Text>
                <Text style={{ color: colors.ruby, fontFamily: 'monospace', fontSize: 12 }}>-{fmtK(selectedSlip.cpf)}</Text>
              </View>
              <View style={slipStyles.row}>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>SDL</Text>
                <Text style={{ color: colors.ruby, fontFamily: 'monospace', fontSize: 12 }}>-{fmtK(selectedSlip.sdl)}</Text>
              </View>
              <View style={slipStyles.row}>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>Loan Recovery</Text>
                <Text style={{ color: colors.ruby, fontFamily: 'monospace', fontSize: 12 }}>-0.00</Text>
              </View>
            </View>

            <View style={[slipStyles.total, { backgroundColor: colors.emerald + '15', borderColor: colors.emerald }]}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary }}>💵 NET PAYABLE</Text>
              <Text style={{ fontSize: 22, fontWeight: '900', color: colors.emerald, fontFamily: 'monospace' }}>{fmtK(selectedSlip.net)}</Text>
            </View>

            {/* Action Buttons */}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity style={[slipStyles.actionBtn, { backgroundColor: colors.sapphire }]}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11 }}>📧 Email</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[slipStyles.actionBtn, { backgroundColor: colors.gold }]}>
                <Text style={{ color: '#000', fontWeight: '800', fontSize: 11 }}>📄 Print</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[slipStyles.actionBtn, { backgroundColor: colors.emerald }]}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11 }}>📱 SMS</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </CenteredModal>
    </View>
  );
};

const slipStyles = StyleSheet.create({
  header: { padding: 16, borderRadius: 10, borderWidth: 1, alignItems: 'center', marginBottom: 12 },
  employeeCard: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 12 },
  section: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  total: { padding: 16, borderRadius: 10, borderWidth: 2, alignItems: 'center', gap: 4 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
});

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    marginTop: 4,
  },
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    fontSize: 12,
  },
  filterActions: {
    flexDirection: 'row',
    gap: 8,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  section: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    flexWrap: 'wrap',
    gap: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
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
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulkSendBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  slipHeader: {
    padding: 20,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  slipEmployee: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  slipSection: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
  },
  slipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  slipTotal: {
    padding: 20,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
});