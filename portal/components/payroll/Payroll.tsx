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
  { id: 'settings', icon: '⚙️', label: 'Settings' },
];

export default function Payroll() {
  const { colors, typography } = usePortalTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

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
      'payroll_run': 'payroll_run',
      'salary_slips': 'salary_slips',
      'payroll_reports': 'payroll_reports',
      'payroll_arrears': 'payroll_arrears',
      'payroll_loans': 'payroll_loans',
      'bank_export': 'bank_export',
      'payroll_bank_export': 'bank_export',
      'system_config': 'settings'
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
          contentContainerStyle={[mainStyles.tabList, { paddingHorizontal: isMobile ? 8 : isTablet ? 16 : 24 }]}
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
                  paddingHorizontal: isMobile ? 10 : 14,
                  paddingVertical: isMobile ? 12 : 14,
                }
              ]}
            >
              <Text style={{ fontSize: isMobile ? 12 : 14, marginRight: isMobile ? 4 : 6 }}>{t.icon}</Text>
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
        contentContainerStyle={[mainStyles.content, { padding: isMobile ? 12 : 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={mainStyles.activeTabContainer}>
          {currentTab === 'payroll_dashboard' && <PayrollDashboardView />}
          {currentTab === 'payroll_run' && <BulkPayrollTable filters={filters} />}
          {currentTab === 'salary_slips' && <PayrollHistory />}
          {currentTab === 'payroll_reports' && <PayrollReportsView />}
          {(currentTab === 'payroll_arrears' || currentTab === 'payroll_loans') && <ArrearsLoansView />}
          {currentTab === 'bank_export' && <PaymentOperations />}
          {currentTab === 'settings' && <PayrollSettings />}
        </View>

        {/* Responsive Anti-Overlap Spacing */}
        <View style={{ height: 80 }} />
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

const mainStyles = StyleSheet.create({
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
    gap: 2,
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
    marginLeft: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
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
    gap: 20,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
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
});

const styles = StyleSheet.create({
  tabBar: {
    borderBottomWidth: 1,
    ...Platform.select({
      web: { boxShadow: '0 2px 8px rgba(0,0,0,0.05)' } as any,
    }),
    zIndex: 10,
  },
  tabList: {
    gap: 4,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 3,
  },
  tabText: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  badge: {
    marginLeft: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: '900',
  },
  content: {
    flexGrow: 1,
  },
  activeTabContainer: {
    gap: 24,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});
