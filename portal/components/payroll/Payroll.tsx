// ============================================================
// EXTRAORDINARY AI PAYROLL SYSTEM - Premium Edition
// High-Density • Multi-Platform • Fully Automated
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  StyleSheet,
  Platform,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';
import { PayrollHeader } from './components/PayrollHeader';
import { PayrollDashboardView } from './components/DashboardView';
import { BulkPayrollTable } from './components/BulkPayrollTable';
import { PaymentOperations } from './components/PaymentOperations';
import { PayrollHistory } from './components/PayrollHistory';
import { ArrearsLoansView } from './components/ArrearsLoansView';
import { PayrollSettings } from './components/PayrollSettings';
import { PayrollReportsView } from './components/PayrollReportsView';

const PAYROLL_TABS = [
  { id: 'payroll_dashboard', icon: '💎', label: 'Dashboard' },
  { id: 'payroll_run', icon: '⚡', label: 'Run Payroll' },
  { id: 'salary_slips', icon: '📄', label: 'Slips' },
  { id: 'payroll_reports', icon: '📊', label: 'Reports' },
  { id: 'payroll_arrears', icon: '📈', label: 'Arrears' },
  { id: 'payroll_loans', icon: '💳', label: 'Loans' },
  { id: 'bank_export', icon: '🏦', label: 'Bank' },
  { id: 'compliance', icon: '🏛️', label: 'Compliance' },
  { id: 'settings', icon: '⚙️', label: 'Settings' },
];

export default function Payroll() {
  const { colors, typography, spacing, radius, radiusSm, radiusXs } = usePortalTheme();
  const { width, isPhone, isTablet, isDesktop } = useBreakpoint();
  const isMobile = isPhone;

  const activeTab = usePortalStore(s => s.activeTab);
  const setActiveTab = usePortalStore(s => s.setActiveTab);

  // Sync internal tab with global activeTab
  const [currentTab, setCurrentTab] = useState('payroll_dashboard');

  useEffect(() => {
    // Mapping global menu IDs to internal tabs
    const tabMap: Record<string, string> = {
      'payroll': 'payroll_dashboard',
      'payroll_premium': 'payroll_dashboard',
      'payroll_dashboard': 'payroll_dashboard',
      'payroll_main': 'payroll_dashboard',
      'payroll_run': 'payroll_run',
      'salary_slips': 'salary_slips',
      'payroll_reports': 'payroll_reports',
      'payroll_operations': 'payroll_arrears',
      'payroll_arrears': 'payroll_arrears',
      'payroll_loans': 'payroll_loans',
      'bank_export': 'bank_export',
      'payroll_bank_export': 'bank_export',
      'payroll_compliance': 'compliance',
      'cpf_returns': 'compliance',
      'tax_forms': 'compliance',
      'year_end': 'compliance',
      'system_config': 'settings',
    };

    if (tabMap[activeTab]) {
      setCurrentTab(tabMap[activeTab]);
    }
  }, [activeTab]);

  const handleTabPress = (id: string) => {
    setCurrentTab(id);
    setActiveTab(id);
  };

  const [filters, setFilters] = useState({
    companyId: '',
    sisterCompanyId: '',
    deptId: '',
    designationId: '',
    employeeId: '',
    status: '',
    search: ''
  });

  const mainStyles = React.useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
    },
    tabBar: {
      borderBottomWidth: 1,
      ...Platform.select({
        web: { boxShadow: '0 2px 8px rgba(0,0,0,0.05)' } as any,
      }),
      zIndex: 10,
    },
    tabList: {
      gap: spacing.tight / 4,
    },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 3,
    },
    tabText: {
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    badge: {
      marginLeft: spacing.tight / 2,
      paddingHorizontal: spacing.tight / 2,
      paddingVertical: 2,
      borderRadius: radiusXs,
    },
    badgeText: {
      color: '#fff',
      fontSize: 7,
      fontWeight: '900',
    },
    content: {
      flexGrow: 1,
    },
    activeTabContainer: {
      gap: spacing.loose,
    },
    fab: {
      position: 'absolute',
      right: spacing.loose,
      bottom: spacing.loose * 1.5,
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 8,
    },
  }), [spacing, radiusXs]);

  return (
    <View style={[mainStyles.container, { backgroundColor: colors.bg2 }]}>
      {/* Advanced Filtering & Branding Header */}
      <PayrollHeader
        filters={filters}
        setFilters={setFilters}
      />

      {/* Premium Navigation Tabs - High Density Linked to Sidebar */}
      <View style={[mainStyles.tabBar, { backgroundColor: colors.bgCard, borderBottomColor: colors.border }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[mainStyles.tabList, { paddingHorizontal: isMobile ? spacing.tight : isTablet ? spacing.base : spacing.loose }]}
        >
          {PAYROLL_TABS.map(t => (
            <TouchableOpacity
              key={t.id}
              onPress={() => handleTabPress(t.id)}
              activeOpacity={0.7}
              style={[
                mainStyles.tab,
                {
                  borderBottomColor: currentTab === t.id ? colors.gold : 'transparent',
                  paddingHorizontal: isMobile ? spacing.tight : spacing.base,
                  paddingVertical: isMobile ? spacing.base : spacing.base + 2,
                }
              ]}
            >
              <Text style={{ fontSize: isMobile ? 12 : 14, marginRight: isMobile ? spacing.tight / 2 : spacing.tight }} key={`icon-${t.id}`}>{t.icon}</Text>
              <Text style={[
                mainStyles.tabText,
                {
                  color: currentTab === t.id ? colors.gold : colors.textMuted,
                  fontWeight: currentTab === t.id ? '900' : '700',
                  fontSize: isMobile ? 9 : 11,
                }
              ]}>
                {t.label}
              </Text>
              {t.id === 'payroll_run' && (
                <View style={[mainStyles.badge, { backgroundColor: colors.ruby }]}>
                  <Text style={mainStyles.badgeText}>NEW</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Extraordinary Main Content Area */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[mainStyles.content, { padding: isMobile ? spacing.base : spacing.loose }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={mainStyles.activeTabContainer}>
          {currentTab === 'payroll_dashboard' && <PayrollDashboardView />}
          {currentTab === 'payroll_run' && <BulkPayrollTable filters={filters} />}
          {currentTab === 'salary_slips' && <PayrollHistory />}
          {currentTab === 'payroll_reports' && <PayrollReportsView />}
          {(currentTab === 'payroll_arrears' || currentTab === 'payroll_loans') && <ArrearsLoansView />}
          {currentTab === 'bank_export' && <PaymentOperations />}
          {currentTab === 'compliance' && <PayrollComplianceView activeTab={activeTab} />}
          {currentTab === 'settings' && <PayrollSettings />}
        </View>

        {/* Responsive Anti-Overlap Spacing */}
        <View style={{ height: spacing.xl * 2 }} />
      </ScrollView>

      {/* Mobile Floating AI Assistant / Run Trigger */}
      {isMobile && currentTab === 'payroll_run' && (
        <TouchableOpacity style={[mainStyles.fab, { backgroundColor: colors.gold }]}>
          <Text style={{ color: '#fff', fontSize: 24 }}>⚡</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Compliance View ──────────────────────────────────────────────────────────
function PayrollComplianceView({ activeTab }: { activeTab: string }) {
  const { colors } = usePortalTheme();

  const sections = [
    {
      id: 'cpf_returns',
      icon: '🏦',
      title: 'CPF & SDL Returns',
      desc: 'Submit monthly CPF contributions and Skills Development Levy returns to CPF Board.',
      status: 'Due',
      statusColor: colors.amber,
      items: ['CPF Ordinary Account', 'CPF Special Account', 'Medisave', 'SDL Levy'],
    },
    {
      id: 'tax_forms',
      icon: '📝',
      title: 'Tax Forms (IR8A)',
      desc: 'Generate and submit IR8A, IR8S, Appendix 8A/8B forms to IRAS for all employees.',
      status: 'Pending',
      statusColor: colors.sapphire,
      items: ['IR8A — Employment Income', 'IR8S — CPF Contributions', 'Appendix 8A — Benefits', 'Appendix 8B — Gains'],
    },
    {
      id: 'year_end',
      icon: '🎯',
      title: 'Year-End Processing',
      desc: 'Run year-end payroll close, generate AIS submissions, and archive payroll records.',
      status: 'Scheduled',
      statusColor: colors.emerald,
      items: ['AIS Auto-Inclusion Scheme', 'Year-End Payroll Close', 'Bonus & AWS Processing', 'Archive & Audit Trail'],
    },
  ];

  // Highlight the section that matches the active sidebar menu
  const activeSection = ['cpf_returns', 'tax_forms', 'year_end'].includes(activeTab) ? activeTab : null;

  return (
    <View style={{ gap: 12 }}>
      {sections.map(section => (
        <View
          key={section.id}
          style={{
            backgroundColor: colors.bgCard,
            borderWidth: 1,
            borderColor: activeSection === section.id ? colors.borderActive : colors.border,
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          {/* Section header */}
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 10,
            padding: 14, borderBottomWidth: 1, borderBottomColor: colors.border,
            backgroundColor: activeSection === section.id ? `${colors.gold}08` : colors.bg2,
          }}>
            <View style={{ width: 38, height: 38, borderRadius: 8, backgroundColor: `${section.statusColor}15`, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 18 }}>{section.icon}</Text>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ fontSize: 14, fontWeight: '900', color: colors.textPrimary }}>{section.title}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }} numberOfLines={2}>{section.desc}</Text>
            </View>
            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 4,
              borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3,
              backgroundColor: `${section.statusColor}15`, borderColor: `${section.statusColor}40`,
            }}>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: section.statusColor }} />
              <Text style={{ fontSize: 9, fontWeight: '900', color: section.statusColor, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                {section.status}
              </Text>
            </View>
          </View>

          {/* Items list */}
          <View style={{ padding: 12, gap: 6 }}>
            {section.items.map((item, idx) => (
              <View key={idx} style={{
                flexDirection: 'row', alignItems: 'center', gap: 8,
                paddingVertical: 8, paddingHorizontal: 10,
                backgroundColor: colors.bg2, borderRadius: 6,
                borderWidth: 1, borderColor: colors.border,
              }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: section.statusColor }} />
                <Text style={{ flex: 1, fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{item}</Text>
                <TouchableOpacity activeOpacity={0.82} style={{
                  paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
                  backgroundColor: `${section.statusColor}12`, borderWidth: 1, borderColor: `${section.statusColor}35`,
                }}>
                  <Text style={{ fontSize: 10, fontWeight: '900', color: section.statusColor }}>Process</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

