import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { StatusBadge } from './ui/SharedComponents';
import { fmtK } from '../utils/calculations';

interface ReportConfig {
  name: string;
  icon: string;
  formats: string[];
  category: string;
  lastGenerated?: string;
  description?: string;
}

export const PayrollReportsView = () => {
  const { colors, typography } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [dateRange, setDateRange] = useState('may-2026');

  const reportCategories = [
    {
      key: 'financial',
      title: 'Financial Reports',
      icon: '💰',
      color: colors.gold,
      reports: [
        { name: 'Monthly Payroll Summary', icon: '📅', formats: ['XLS', 'PDF'], description: 'Complete payroll breakdown by month', lastGenerated: '2026-05-01' },
        { name: 'Gross to Net Variance', icon: '⚖️', formats: ['XLS'], description: 'Analysis of payroll component changes', lastGenerated: '2026-04-30' },
        { name: 'Department Costing Report', icon: '🏢', formats: ['XLS', 'PDF'], description: 'Cost allocation by department', lastGenerated: '2026-05-10' },
        { name: 'Bank GIRO Batch Listing', icon: '🏦', formats: ['XLS', 'CSV'], description: 'Bank transfer instructions batch', lastGenerated: '2026-05-15' },
        { name: 'Cost Center Analysis', icon: '📊', formats: ['XLS', 'PDF'], description: 'Breakdown by cost center', lastGenerated: '2026-04-28' },
        { name: 'Salary Register', icon: '📋', formats: ['XLS', 'PDF'], description: 'Complete salary register', lastGenerated: '2026-05-01' },
      ]
    },
    {
      key: 'statutory',
      title: 'Statutory & Compliance',
      icon: '📋',
      color: colors.sapphire,
      reports: [
        { name: 'CPF Contribution (FTP)', icon: '🏛️', formats: ['TXT', 'CSV'], description: 'CPF fmtKle submission file', lastGenerated: '2026-05-15' },
        { name: 'IR8A / AIS Submission', icon: '📄', formats: ['XML', 'PDF'], description: 'Annual tax declaration', lastGenerated: '2026-01-31' },
        { name: 'SDL & FWL Summary', icon: '📈', formats: ['XLS', 'PDF'], description: 'Skill Development Levy', lastGenerated: '2026-05-01' },
        { name: 'Childcare/Maternity Claims', icon: '🍼', formats: ['PDF'], description: 'CDAC / MBMF claims', lastGenerated: '2026-04-15' },
        { name: 'S Levies & Deductions', icon: '💵', formats: ['XLS'], description: 'All statutory deductions summary', lastGenerated: '2026-05-10' },
      ]
    },
    {
      key: 'audit',
      title: 'Audit & Analysis',
      icon: '🔍',
      color: colors.violet,
      reports: [
        { name: 'Payroll Audit Trail', icon: '📜', formats: ['XLS', 'PDF'], description: 'Complete audit log of all changes', lastGenerated: '2026-05-15' },
        { name: 'Employee Master Audit', icon: '👥', formats: ['XLS', 'PDF'], description: 'Employee data integrity check', lastGenerated: '2026-05-12' },
        { name: 'Loan & Arrears Aging', icon: '💳', formats: ['XLS'], description: 'Outstanding loans by aging', lastGenerated: '2026-05-10' },
        { name: 'Strategic Cost Forecast', icon: '🔮', formats: ['PDF'], description: 'Predictive cost analysis', lastGenerated: '2026-04-01' },
        { name: 'Approval Workflow Log', icon: '✅', formats: ['XLS'], description: 'All approval activities', lastGenerated: '2026-05-14' },
      ]
    },
    {
      key: 'employee',
      title: 'Employee Reports',
      icon: '👤',
      color: colors.emerald,
      reports: [
        { name: 'Individual Salary Slip', icon: '📄', formats: ['PDF'], description: 'Single employee payslip', lastGenerated: '2026-05-15' },
        { name: 'Year-to-Date Summary', icon: '📊', formats: ['XLS', 'PDF'], description: 'YTD earnings and deductions', lastGenerated: '2026-05-01' },
        { name: 'CPF Contribution History', icon: '🏦', formats: ['XLS'], description: 'Monthly CPF contributions', lastGenerated: '2026-05-10' },
        { name: 'Leave Balance Report', icon: '🌴', formats: ['XLS'], description: 'Leave entitlements and usage', lastGenerated: '2026-05-14' },
      ]
    },
  ];

  const filteredReports = useMemo(() => {
    if (selectedCategory === 'all') return reportCategories;
    return reportCategories.filter(c => c.key === selectedCategory);
  }, [selectedCategory]);

  const dateRanges = [
    { key: 'may-2026', label: 'May 2026' },
    { key: 'apr-2026', label: 'April 2026' },
    { key: 'q1-2026', label: 'Q1 2026' },
    { key: 'ytd-2026', label: 'YTD 2026' },
  ];

  const formats = ['all', 'XLS', 'PDF', 'CSV', 'XML', 'TXT'];

  return (
    <View style={styles.container}>
      {/* Filter Bar */}
      <View style={[styles.filterBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.filterLeft}>
          <Text style={[styles.filterLabel, { color: colors.textMuted }]}>PERIOD</Text>
          <View style={styles.dateSelector}>
            {dateRanges.map(d => (
              <TouchableOpacity
                key={d.key}
                onPress={() => setDateRange(d.key)}
                style={[
                  styles.dateBtn,
                  { backgroundColor: dateRange === d.key ? colors.gold : colors.bg2, borderColor: dateRange === d.key ? colors.gold : colors.border }
                ]}
              >
                <Text style={{ color: dateRange === d.key ? '#07101F' : colors.textMuted, fontSize: 10, fontWeight: '800' }}>
                  {d.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.filterRight}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.gold }]}>
            <Text style={{ color: '#07101F', fontSize: 11, fontWeight: '900' }}>📊 GENERATE REPORT</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
            <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '800' }}>⏰ SCHEDULE</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Tabs */}
      <View style={[styles.tabsBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            onPress={() => setSelectedCategory('all')}
            style={[styles.tab, { backgroundColor: selectedCategory === 'all' ? colors.gold : colors.bg2 }]}
          >
            <Text style={{ color: selectedCategory === 'all' ? '#07101F' : colors.textMuted, fontSize: 11, fontWeight: '800' }}>ALL REPORTS</Text>
          </TouchableOpacity>
          {reportCategories.map(cat => (
            <TouchableOpacity
              key={cat.key}
              onPress={() => setSelectedCategory(cat.key)}
              style={[styles.tab, { backgroundColor: selectedCategory === cat.key ? colors.gold : colors.bg2 }]}
            >
              <Text style={{ color: selectedCategory === cat.key ? '#07101F' : colors.textMuted, fontSize: 11, fontWeight: '800' }}>
                {cat.icon} {cat.title}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Reports Grid */}
      <View style={styles.reportsGrid}>
        {filteredReports.map(category => (
          <View key={category.key} style={[styles.categoryCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <View style={[styles.categoryHeader, { borderBottomColor: colors.border }]}>
              <View style={styles.categoryTitle}>
                <Text style={{ fontSize: 16 }}>{category.icon}</Text>
                <Text style={{ fontSize: 13, fontWeight: '900', color: colors.textPrimary }}>{category.title}</Text>
              </View>
              <View style={[styles.categoryBadge, { backgroundColor: category.color + '15' }]}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: category.color }}>{category.reports.length} REPORTS</Text>
              </View>
            </View>
            <View style={styles.reportList}>
              {category.reports.map((rpt, i) => (
                <View key={i} style={[styles.reportItem, { borderBottomColor: colors.border }]}>
                  <View style={styles.reportInfo}>
                    <View style={[styles.reportIcon, { backgroundColor: category.color + '10' }]}>
                      <Text style={{ fontSize: 16 }}>{rpt.icon}</Text>
                    </View>
                    <View style={styles.reportDetails}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary }}>{rpt.name}</Text>
                      <Text style={{ fontSize: 10, color: colors.textMuted }}>{rpt.description}</Text>
                      <View style={styles.reportMeta}>
                        {rpt.formats.map(fmt => (
                          <View key={fmt} style={[styles.formatBadge, { backgroundColor: colors.bg2 }]}>
                            <Text style={{ fontSize: 8, fontWeight: '800', color: colors.textMuted }}>{fmt}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                  <View style={styles.reportActions}>
                    {rpt.lastGenerated && (
                      <Text style={{ fontSize: 9, color: colors.textMuted, marginBottom: 4 }}>Last: {rpt.lastGenerated}</Text>
                    )}
                    <TouchableOpacity style={[styles.exportBtn, { backgroundColor: colors.gold + '15', borderColor: colors.gold }]}>
                      <Text style={{ fontSize: 10, color: colors.gold, fontWeight: '900' }}>EXPORT ↓</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* Analytics Dashboard */}
      <View style={[styles.analyticsRow, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.analyticsCard}>
          <Text style={[styles.analyticsTitle, { color: colors.textPrimary }]}>REPORT GENERATION STATS</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.emerald }]}>156</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Generated</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.gold }]}>89%</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>PDF</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.sapphire }]}>23</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Scheduled</Text>
            </View>
          </View>
        </View>
        <View style={styles.analyticsCard}>
          <Text style={[styles.analyticsTitle, { color: colors.textPrimary }]}>QUICK ACTIONS</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={[styles.quickBtn, { backgroundColor: colors.sapphire + '15', borderColor: colors.sapphire }]}>
              <Text style={{ fontSize: 20 }}>📊</Text>
              <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>Custom Report</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickBtn, { backgroundColor: colors.violet + '15', borderColor: colors.violet }]}>
              <Text style={{ fontSize: 20 }}>📈</Text>
              <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>Trends</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickBtn, { backgroundColor: colors.emerald + '15', borderColor: colors.emerald }]}>
              <Text style={{ fontSize: 20 }}>🔔</Text>
              <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>Alerts</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* AI Insights */}
      <View style={[styles.insightCard, { backgroundColor: colors.sapphire }]}>
        <View style={styles.insightHeader}>
          <Text style={{ fontSize: 18, fontWeight: '900', color: '#fff' }}>💡 AI REPORTING INSIGHTS</Text>
        </View>
        <View style={styles.insightsList}>
          <View style={styles.insightRow}>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>Payroll variance for May 2026 is within <Text style={{ color: '#fff', fontWeight: '800' }}>2.5%</Text> of budget</Text>
          </View>
          <View style={styles.insightRow}>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>Highest variance in <Text style={{ color: '#fff', fontWeight: '800' }}>Operations</Text> dept (+12%) due to public holiday OT</Text>
          </View>
          <View style={styles.insightRow}>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>3 employees nearing CPF ceiling - review required</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.insightAction}>
          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 11 }}>GENERATE FULL ANALYSIS →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
    flexWrap: 'wrap',
    gap: 12,
  },
  filterLeft: {
    flex: 1,
    minWidth: 200,
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  dateSelector: {
    flexDirection: 'row',
    gap: 6,
  },
  dateBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  filterRight: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  tabsBar: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  reportsGrid: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    flexWrap: 'wrap',
    gap: 16,
  },
  categoryCard: {
    flex: 1,
    minWidth: Platform.OS === 'web' ? 380 : '100%',
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
  },
  categoryTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reportList: {
    paddingVertical: 4,
  },
  reportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
  },
  reportInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  reportIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportDetails: {
    flex: 1,
  },
  reportMeta: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  formatBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  reportActions: {
    alignItems: 'flex-end',
  },
  exportBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  analyticsRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
  },
  analyticsCard: {
    flex: 1,
  },
  analyticsTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  insightCard: {
    padding: 20,
    borderRadius: 12,
  },
  insightHeader: {
    marginBottom: 12,
  },
  insightsList: {
    gap: 8,
  },
  insightRow: {
    paddingVertical: 4,
  },
  insightAction: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
});