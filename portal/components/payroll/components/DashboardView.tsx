import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { EMPLOYEES, MOCK_ATTENDANCE, CHART_TREND, DEPT_COSTING, MOCK_ALLOWANCES, MOCK_LOAN_MAP } from '../api/mockData';
import { fmtK } from '../utils/calculations';
import { DataCard, StatusBadge } from './ui/SharedComponents';
import {
  StatCard, Card, CardHeader, Badge, SectionHeader,
  ProgressBar, useBreakpoint,
} from '@portal/components/ui/DesignSystem';

// Advanced calculation utilities
const calculatePayrollMetrics = (employees: typeof EMPLOYEES, attendance: typeof MOCK_ATTENDANCE) => {
  let totalGross = 0;
  let totalOT = 0;
  let totalNet = 0;
  let totalCPFEmployee = 0;
  let totalCPFEmployer = 0;
  let totalSDL = 0;
  let totalAllowances = 0;
  let totalDeductions = 0;

  const deptBreakdown: Record<string, { gross: number; net: number; cpf: number; headcount: number }> = {};
  const designationBreakdown: Record<string, { gross: number; headcount: number }> = {};

  employees.forEach(emp => {
    const att = attendance[emp.id] || { otNormalHours: 0, otPublicHours: 0 };
    const otNormalPay = att.otNormalHours * (emp.rates.normalRate * 1.5);
    const otHolidayPay = (att.otPublicHours || 0) * (emp.rates.normalRate * 2);
    const otTotal = otNormalPay + otHolidayPay;
    
    const empAllowance = MOCK_ALLOWANCES[emp.id] || { monthlyAllowance: 0, transportAllowance: 0, mealAllowance: 0 };
    const allowances = 300 + empAllowance.monthlyAllowance + empAllowance.transportAllowance + empAllowance.mealAllowance;
    const gross = emp.baseSalary + otTotal + allowances;

    const cpfEmployee = Math.min(gross * 0.2, 1200);
    const cpfEmployer = Math.min(gross * 0.17, 1020);
    const sdl = Math.min(gross * 0.25, 125);
    
    const empLoan = MOCK_LOAN_MAP[emp.id] || { loanDeduction: 0, advanceRecovery: 0 };
    const deductions = empLoan.loanDeduction + empLoan.advanceRecovery;
    const net = gross - cpfEmployee - sdl - deductions;

    totalGross += gross;
    totalOT += otTotal;
    totalNet += net;
    totalCPFEmployee += cpfEmployee;
    totalCPFEmployer += cpfEmployer;
    totalSDL += sdl;
    totalAllowances += allowances;
    totalDeductions += deductions;

    // Department breakdown
    if (!deptBreakdown[emp.dept]) {
      deptBreakdown[emp.dept] = { gross: 0, net: 0, cpf: 0, headcount: 0 };
    }
    deptBreakdown[emp.dept].gross += gross;
    deptBreakdown[emp.dept].net += net;
    deptBreakdown[emp.dept].cpf += cpfEmployee;
    deptBreakdown[emp.dept].headcount += 1;

    // Designation breakdown
    if (!designationBreakdown[emp.role]) {
      designationBreakdown[emp.role] = { gross: 0, headcount: 0 };
    }
    designationBreakdown[emp.role].gross += gross;
    designationBreakdown[emp.role].headcount += 1;
  });

  return {
    totalGross,
    totalOT,
    totalNet,
    totalCPFEmployee,
    totalCPFEmployer,
    totalSDL,
    totalAllowances,
    totalDeductions,
    headcount: employees.length,
    deptBreakdown,
    designationBreakdown,
  };
};

export const PayrollDashboardView = () => {
  const { colors, typography } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const [selectedPeriod, setSelectedPeriod] = useState('MAY 2026');
  const [viewMode, setViewMode] = useState<'summary' | 'detailed'>('summary');

  const stats = useMemo(() => calculatePayrollMetrics(EMPLOYEES, MOCK_ATTENDANCE), []);

  // Calculate additional metrics
  const avgSalary = stats.totalGross / stats.headcount;
  const avgCPF = stats.totalCPFEmployee / stats.headcount;
  const costToCompany = stats.totalGross + stats.totalCPFEmployer + stats.totalSDL;

  const periods = ['JAN 2026', 'FEB 2026', 'MAR 2026', 'APR 2026', 'MAY 2026'];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Premium Control Bar */}
      <View style={[styles.controlBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.periodSelector}>
          <Text style={[styles.controlLabel, { color: colors.textMuted }]}>PERIOD</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.periodButtons}>
              {periods.map(p => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setSelectedPeriod(p)}
                  style={[
                    styles.periodBtn,
                    {
                      backgroundColor: selectedPeriod === p ? colors.gold : colors.bg2,
                      borderColor: selectedPeriod === p ? colors.gold : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.periodBtnText,
                      { color: selectedPeriod === p ? '#07101F' : colors.textMuted },
                    ]}
                  >
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            onPress={() => setViewMode('summary')}
            style={[
              styles.toggleBtn,
              { backgroundColor: viewMode === 'summary' ? colors.goldUltra : colors.bg2 },
            ]}
          >
            <Text style={{ color: viewMode === 'summary' ? colors.gold : colors.textMuted, fontSize: 11, fontWeight: '800' }}>
              SUMMARY
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setViewMode('detailed')}
            style={[
              styles.toggleBtn,
              { backgroundColor: viewMode === 'detailed' ? colors.goldUltra : colors.bg2 },
            ]}
          >
            <Text style={{ color: viewMode === 'detailed' ? colors.gold : colors.textMuted, fontSize: 11, fontWeight: '800' }}>
              DETAILED
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Strategic Financial Metrics - Enhanced */}
      <View style={styles.statsRow}>
        <StatCard
          label="Total Headcount" value={stats.headcount} sub="Active Employees"
          color={colors.gold} icon="👥"
        />
        <StatCard
          label="Gross Payroll" value={fmtK(stats.totalGross)}
          sub={`OT: ${fmtK(stats.totalOT)}`}
          color={colors.sapphire} icon="💰"
        />
        <StatCard
          label="CPF Contributions" value={fmtK(stats.totalCPFEmployee + stats.totalCPFEmployer)}
          sub={`EE: ${fmtK(stats.totalCPFEmployee)} · ER: ${fmtK(stats.totalCPFEmployer)}`}
          color={colors.violet} icon="🏦"
        />
        <StatCard
          label="Net Payable" value={fmtK(stats.totalNet)}
          sub={`SDL: ${fmtK(stats.totalSDL)}`}
          color={colors.emerald} icon="💸"
        />
      </View>

      {/* Cost Analysis Row */}
      <View style={styles.costAnalysisRow}>
        <View style={[styles.costCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.costCardTitle, { color: colors.textPrimary }]}>COST TO COMPANY</Text>
          <Text style={[styles.costCardValue, { color: colors.gold }]}>{fmtK(costToCompany)}</Text>
          <View style={styles.costBreakdown}>
            <View style={styles.costItem}>
              <Text style={[styles.costItemLabel, { color: colors.textMuted }]}>Gross</Text>
              <Text style={[styles.costItemValue, { color: colors.textPrimary }]}>{fmtK(stats.totalGross)}</Text>
            </View>
            <View style={styles.costItem}>
              <Text style={[styles.costItemLabel, { color: colors.textMuted }]}>CPF ER</Text>
              <Text style={[styles.costItemValue, { color: colors.textPrimary }]}>{fmtK(stats.totalCPFEmployer)}</Text>
            </View>
            <View style={styles.costItem}>
              <Text style={[styles.costItemLabel, { color: colors.textMuted }]}>SDL</Text>
              <Text style={[styles.costItemValue, { color: colors.textPrimary }]}>{fmtK(stats.totalSDL)}</Text>
            </View>
          </View>
        </View>
        <View style={[styles.costCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.costCardTitle, { color: colors.textPrimary }]}>AVERAGE METRICS</Text>
          <View style={styles.avgMetrics}>
            <View style={styles.avgItem}>
              <Text style={[styles.avgLabel, { color: colors.textMuted }]}>Avg Salary</Text>
              <Text style={[styles.avgValue, { color: colors.sapphire }]}>{fmtK(avgSalary)}</Text>
            </View>
            <View style={styles.avgItem}>
              <Text style={[styles.avgLabel, { color: colors.textMuted }]}>Avg CPF</Text>
              <Text style={[styles.avgValue, { color: colors.violet }]}>{fmtK(avgCPF)}</Text>
            </View>
            <View style={styles.avgItem}>
              <Text style={[styles.avgLabel, { color: colors.textMuted }]}>Avg Net</Text>
              <Text style={[styles.avgValue, { color: colors.emerald }]}>{fmtK(stats.totalNet / stats.headcount)}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Main Grid - Financial Trends & Insights */}
      <View style={styles.mainGrid}>
        {/* Enhanced Financial Trends Chart */}
        <View style={[styles.chartBox, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View>
              <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>FINANCIAL TRENDS</Text>
              <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>
                GROSS VS NET PAYROLL VOLUME (6 MONTHS)
              </Text>
            </View>
            <StatusBadge label="Optimized" type="success" />
          </View>
          <View style={styles.chartArea}>
            <View style={styles.barsRow}>
              {CHART_TREND.map((d, i) => (
                <View key={i} style={styles.barContainer}>
                  <View style={styles.barStack}>
                    <View style={[styles.bar, { height: (d.gross / 3500000) * 160, backgroundColor: colors.sapphire + '40' }]} />
                    <View style={[styles.bar, { height: (d.net / 3500000) * 160, backgroundColor: colors.gold, marginTop: -160 }]} />
                  </View>
                  <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 8, fontFamily: typography.fontMono }}>
                    {d.month}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: colors.sapphire }]} />
                <Text style={styles.legendText}>Gross</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: colors.gold }]} />
                <Text style={styles.legendText}>Net Pay</Text>
              </View>
            </View>
          </View>
        </View>

        {/* AI Insights & Integration Status */}
        <View style={[styles.insightBox, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>INTEGRATION STATUS</Text>
          </View>
          <View style={styles.linkList}>
            <LinkItem label="DBS IDEAL Connect" status="Live" color={colors.emerald} logo="DBS" />
            <LinkItem label="Xero Accounting" status="Synched" color={colors.gold} logo="XRO" />
            <LinkItem label="UOB BIBPlus" status="Offline" color={colors.ruby} logo="UOB" />
            <LinkItem label="CPF Portal" status="Ready" color={colors.sapphire} logo="CPF" />
          </View>
          <View style={[styles.header, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>AI INSIGHTS</Text>
          </View>
          <ScrollView style={{ padding: 12, maxHeight: 180 }} showsVerticalScrollIndicator={false}>
            <View style={styles.insightList}>
              <InsightItem title="High OT Alert" sub="Construction dept +18% Sunday work" color={colors.amber} />
              <InsightItem title="Missing Bank Info" sub="8 staff need GIRO setup" color={colors.ruby} />
              <InsightItem title="Loan Recovery" sub="$12,400 confirmed for May" color={colors.emerald} />
              <InsightItem title="CPF Ceiling" sub="5 employees hit CPF limit" color={colors.sapphire} />
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Head-wise Department Costing - Enhanced */}
      <View style={[styles.reportsSection, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>HEAD-WISE DEPARTMENT COSTING</Text>
            <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>
              STRATEGIC COST ALLOCATION BY REVENUE CENTER
            </Text>
          </View>
          <TouchableOpacity>
            <Text style={{ fontSize: 11, color: colors.gold, fontWeight: '800' }}>FULL ANALYTICS →</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ padding: 16, flexDirection: 'row', gap: 12 }}>
            {DEPT_COSTING.map((dept, i) => {
              const percentage = (dept.cost / stats.totalGross) * 100;
              return (
                <View key={i} style={[styles.deptCard, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
                  <View style={styles.deptHeader}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textMuted }}>{dept.name.toUpperCase()}</Text>
                    <View style={[styles.deptBadge, { backgroundColor: colors.gold + '15' }]}>
                      <Text style={{ fontSize: 9, color: colors.gold, fontWeight: '800' }}>{dept.headcount} HC</Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: colors.textPrimary, marginTop: 8 }}>
                    {fmtK(dept.cost)}
                  </Text>
                  <View style={[styles.deptProgress, { backgroundColor: colors.border }]}>
                    <View style={[styles.deptProgressBar, { width: `${percentage}%`, backgroundColor: colors.gold }]} />
                  </View>
                  <View style={styles.deptFooter}>
                    <Text style={{ fontSize: 9, color: colors.textMuted }}>{percentage.toFixed(1)}% of total</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Designation-wise Analysis */}
      <View style={[styles.reportsSection, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>DESIGNATION-WISE COST BREAKDOWN</Text>
            <Text style={{ fontSize: 9, color: colors.textMuted, fontFamily: typography.fontMono }}>
              COMPENSATION DISTRIBUTION BY ROLE
            </Text>
          </View>
        </View>
        <View style={styles.designationGrid}>
          {Object.entries(stats.designationBreakdown).slice(0, 6).map(([role, data], i) => (
            <View key={i} style={[styles.desigCard, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textMuted, marginBottom: 4 }}>{role.toUpperCase()}</Text>
              <Text style={{ fontSize: 16, fontWeight: '900', color: colors.textPrimary }}>{fmtK(data.gross)}</Text>
              <Text style={{ fontSize: 9, color: colors.gold, marginTop: 4 }}>{data.headcount} employees</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Quick Reports Grid */}
      <View style={[styles.reportsSection, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>QUICK REPORTS</Text>
        </View>
        <View style={styles.reportsGrid}>
          {[
            { name: 'Payroll Summary', icon: '📊', color: colors.gold },
            { name: 'CPF Contribution', icon: '🏦', color: colors.sapphire },
            { name: 'Bank GIRO File', icon: '🏧', color: colors.emerald },
            { name: 'IR8A Summary', icon: '📝', color: colors.violet },
            { name: 'Loan Aging', icon: '💳', color: colors.amber },
            { name: 'Variance Report', icon: '📈', color: colors.ruby },
            { name: 'Audit Trail', icon: '🔍', color: colors.teal },
            { name: 'Cost Analysis', icon: '💰', color: colors.gold },
          ].map((rpt, i) => (
            <TouchableOpacity key={i} style={[styles.reportCard, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
              <View style={[styles.reportIcon, { backgroundColor: rpt.color + '15' }]}>
                <Text style={{ fontSize: 16 }}>{rpt.icon}</Text>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary, textAlign: 'center' }}>{rpt.name}</Text>
              <Text style={{ fontSize: 9, color: rpt.color, marginTop: 4, fontWeight: '700' }}>EXPORT</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const LinkItem = ({ label, status, color, logo }: { label: string; status: string; color: string; logo: string }) => {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.linkItem, { borderBottomColor: colors.border }]}>
      <View style={[styles.logoBox, { backgroundColor: color + '15' }]}>
        <Text style={{ fontSize: 10, fontWeight: '900', color }}>{logo}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary }}>{label}</Text>
        <Text style={{ fontSize: 9, color, fontWeight: '700' }}>{status.toUpperCase()}</Text>
      </View>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
    </View>
  );
};

const InsightItem = ({ title, sub, color }: { title: string; sub: string; color: string }) => {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.insightItem, { borderLeftColor: color, backgroundColor: colors.bg2 }]}>
      <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{title}</Text>
      <Text style={{ fontSize: 10, color: colors.textMuted }}>{sub}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controlBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },
  controlLabel: {
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: 1,
  },
  periodSelector: {
    flex: 1,
  },
  periodButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  periodBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 6,
  },
  periodBtnText: {
    fontSize: 10,
    fontWeight: '800',
  },
  viewToggle: {
    flexDirection: 'row',
    gap: 4,
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  costAnalysisRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
    marginBottom: 16,
  },
  costCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  costCardTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  costCardValue: {
    fontSize: 22,
    fontWeight: '900',
    marginVertical: 8,
  },
  costBreakdown: {
    flexDirection: 'row',
    gap: 12,
  },
  costItem: {
    flex: 1,
  },
  costItemLabel: {
    fontSize: 9,
    fontWeight: '800',
    marginBottom: 2,
  },
  costItemValue: {
    fontSize: 12,
    fontWeight: '900',
  },
  avgMetrics: {
    flexDirection: 'row',
    gap: 12,
  },
  avgItem: {
    flex: 1,
  },
  avgLabel: {
    fontSize: 9,
    fontWeight: '800',
    marginBottom: 2,
  },
  avgValue: {
    fontSize: 14,
    fontWeight: '900',
  },
  mainGrid: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 16,
    marginBottom: 16,
  },
  chartBox: {
    flex: 2,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  insightBox: {
    flex: 1,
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
  chartArea: {
    height: 300,
    justifyContent: 'flex-end',
    padding: 20,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  barContainer: {
    alignItems: 'center',
    width: 45,
  },
  barStack: {
    height: 160,
    justifyContent: 'flex-end',
  },
  bar: {
    width: 14,
    borderRadius: 6,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '700',
  },
  linkList: {
    paddingHorizontal: 16,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  logoBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  insightList: {
    gap: 8,
  },
  insightItem: {
    padding: 10,
    borderLeftWidth: 4,
    borderRadius: 6,
  },
  reportsSection: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  deptCard: {
    width: 160,
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
  },
  deptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deptBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  deptProgress: {
    height: 4,
    borderRadius: 2,
    marginTop: 10,
    overflow: 'hidden',
  },
  deptProgressBar: {
    height: '100%',
  },
  deptFooter: {
    marginTop: 6,
  },
  designationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 10,
  },
  desigCard: {
    width: Platform.OS === 'web' ? '23%' : '47%',
    padding: 14,
    borderWidth: 1,
    borderRadius: 10,
  },
  reportsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 10,
  },
  reportCard: {
    width: Platform.OS === 'web' ? '23%' : '47%',
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reportIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});