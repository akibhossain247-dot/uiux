import React, { useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { usePortalStore } from '@portal/context/PortalState';
import { usePortalTheme } from '@portal/context/theme';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';
import Admin from './admin/Admin';
import Approvals from './approvals/Approvals';
import Balances from './balances/Balances';
import { AUDIT_LOG, BALANCES, EMPLOYEES, LEAVE_REQUESTS } from './data';
import LeaveDashboard from './dashboard/LeaveDashboard';
import MyLeave from './my-leave/MyLeave';
import type { AuditEvent, LeaveBalance, LeaveRequest, LeaveRole } from './types';
import { nextApprovalStatus } from './utils/leaveLogic';

type LeaveTab = 'leave_dashboard' | 'leave_my_leave' | 'leave_approvals' | 'leave_balances' | 'leave_admin';

const TAB_META: Array<{ id: LeaveTab; label: string; icon: string; roles: LeaveRole[] }> = [
  { id: 'leave_dashboard', label: 'Dashboard', icon: 'view-dashboard-outline', roles: ['Employee', 'Supervisor', 'HR Manager', 'Admin', 'Super Admin'] },
  { id: 'leave_my_leave', label: 'My Leave', icon: 'calendar-account-outline', roles: ['Employee', 'Supervisor', 'HR Manager', 'Admin', 'Super Admin'] },
  { id: 'leave_approvals', label: 'Approvals', icon: 'account-check-outline', roles: ['Supervisor', 'HR Manager', 'Admin', 'Super Admin'] },
  { id: 'leave_balances', label: 'Balances', icon: 'scale-balance', roles: ['Supervisor', 'HR Manager', 'Admin', 'Super Admin'] },
  { id: 'leave_admin', label: 'Admin', icon: 'shield-crown-outline', roles: ['HR Manager', 'Admin', 'Super Admin'] },
];

function normalizeTab(activeTab: string): LeaveTab {
  if (activeTab === 'leave_requests' || activeTab === 'leave_time') return 'leave_my_leave';
  if (activeTab === 'leave_policy') return 'leave_admin';
  if (activeTab === 'leave_main') return 'leave_dashboard';
  if (TAB_META.some(tab => tab.id === activeTab)) return activeTab as LeaveTab;
  return 'leave_dashboard';
}

function normalizeRole(role?: string): LeaveRole {
  if (role === 'Supervisor' || role === 'HR Manager' || role === 'Admin' || role === 'Employee') return role;
  return 'Super Admin';
}

export default function Leave() {
  const state = usePortalStore();
  const { colors, typography, spacing, radius, radiusSm, radiusXs, shadows, isDark } = usePortalTheme();
  const { isPhone, isTablet, isDesktop } = useBreakpoint();
  const activeTab = normalizeTab(state.activeTab);
  const role = normalizeRole(state.user?.role);
  const currentEmployee = EMPLOYEES.find(employee => employee.name === state.user?.name) || EMPLOYEES[0];
  const [requests, setRequests] = useState<LeaveRequest[]>(LEAVE_REQUESTS);
  const [balances, setBalances] = useState<LeaveBalance[]>(BALANCES);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(AUDIT_LOG);
  const fade = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [activeTab, fade]);

  const visibleTabs = useMemo(() => TAB_META.filter(tab => tab.roles.includes(role)), [role]);
  const selectedTab = visibleTabs.some(tab => tab.id === activeTab) ? activeTab : 'leave_dashboard';
  const gradient = isDark
    ? (['rgba(13,22,39,0.98)', 'rgba(18,32,56,0.94)', 'rgba(9,15,27,0.98)'] as const)
    : (['#FFFFFF', '#FAF7F0', '#FFFFFF'] as const);
  const compactTabs = isPhone;

  const styles = useMemo(() => StyleSheet.create({
    screen: {
      flex: 1,
      gap: spacing.base,
    },
    header: {
      minHeight: 72,
      borderWidth: 1,
      padding: spacing.base,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.base,
    },
    headerCopy: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.base,
    },
    iconWrap: {
      width: 42,
      height: 42,
      borderRadius: radiusSm,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleCol: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontSize: 21,
      fontWeight: '900',
    },
    subtitle: {
      marginTop: 3,
      fontSize: 12,
      fontWeight: '700',
    },
    roleBadge: {
      borderWidth: 1,
      borderRadius: radius,
      paddingHorizontal: spacing.tight,
      paddingVertical: spacing.tight / 2,
    },
    roleText: {
      fontSize: 10,
      fontWeight: '900',
      textTransform: 'uppercase',
    },
    tabs: {
      flexDirection: 'row',
      gap: spacing.tight,
    },
    tab: {
      minHeight: 38,
      minWidth: 108,
      borderWidth: 1,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.tight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.tight,
    },
    tabText: {
      fontSize: 12,
      fontWeight: '900',
    },
    body: {
      flex: 1,
      paddingBottom: spacing.base,
    },
  }), [colors, typography, spacing, radius, radiusSm, radiusXs, shadows]);

  const addAudit = (action: string, reason: string) => {
    setAuditEvents(prev => [
      {
        id: `AUD-${Date.now().toString().slice(-5)}`,
        actorRole: role,
        actorName: state.user?.name || 'Administrator',
        action,
        reason,
        timestamp: 'Now',
      },
      ...prev,
    ]);
  };

  const submitRequest = (request: LeaveRequest) => {
    setRequests(prev => [request, ...prev]);
    addAudit(`Submitted ${request.id}`, request.reason);
    state.setActiveTab('leave_my_leave');
  };

  const approveRequest = (requestId: string) => {
    setRequests(prev =>
      prev.map(request => {
        if (request.id !== requestId) return request;
        const nextStatus = nextApprovalStatus(request.status);
        if (nextStatus === 'approved') {
          setBalances(items =>
            items.map(balance => {
              if (balance.employeeId !== request.employeeId) return balance;
              if (request.leaveType === 'annual') return { ...balance, annualUsed: balance.annualUsed + request.requestedDays };
              if (request.leaveType === 'medical') return { ...balance, medicalUsed: balance.medicalUsed + request.requestedDays };
              return { ...balance, unpaidUsed: balance.unpaidUsed + request.requestedDays };
            }),
          );
        }
        return {
          ...request,
          status: nextStatus,
          stage: nextStatus === 'pending_hr' ? 2 : 3,
          updatedAt: 'Now',
        };
      }),
    );
    addAudit(`Approved ${requestId}`, 'Stage approved through role-scoped queue');
  };

  const rejectRequest = (requestId: string, reason: string) => {
    setRequests(prev =>
      prev.map(request =>
        request.id === requestId
          ? {
              ...request,
              status: 'rejected',
              rejectReason: reason,
              updatedAt: 'Now',
            }
          : request,
      ),
    );
    addAudit(`Rejected ${requestId}`, reason);
  };

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { borderColor: colors.borderActive, borderRadius: radiusSm, ...shadows.sm }]}
      >
        <View style={styles.headerCopy}>
          <View style={[styles.iconWrap, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
            <MaterialCommunityIcons name="palm-tree" size={20} color={colors.gold} />
          </View>
          <View style={styles.titleCol}>
            <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>Leave Operations</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]} numberOfLines={1}>
              3-stage approval / Singapore default / 46-country policy matrix
            </Text>
          </View>
        </View>
        <View style={[styles.roleBadge, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive }]}>
          <Text style={[styles.roleText, { color: colors.gold, fontFamily: typography.fontMono }]}>{role}</Text>
        </View>
      </LinearGradient>

      <View style={[styles.tabs, { flexWrap: compactTabs ? 'wrap' : 'nowrap', justifyContent: compactTabs ? 'center' : 'flex-start' }]}> 
        {visibleTabs.map(tab => {
          const selected = selectedTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.86}
              onPress={() => state.setActiveTab(tab.id)}
              style={[styles.tab, { backgroundColor: selected ? colors.goldUltra : colors.bgCard, borderColor: selected ? colors.borderActive : colors.border, borderRadius: radiusSm }]}
            >
              <MaterialCommunityIcons name={tab.icon as any} size={16} color={selected ? colors.gold : colors.textMuted} />
              <Text style={[styles.tabText, { color: selected ? colors.gold : colors.textSecondary }]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Animated.View style={[styles.body, { opacity: fade }]}>
        {selectedTab === 'leave_dashboard' && <LeaveDashboard requests={requests} employees={EMPLOYEES} />}
        {selectedTab === 'leave_my_leave' && (
          <MyLeave
            employee={currentEmployee}
            balance={balances.find(balance => balance.employeeId === currentEmployee.id) || balances[0]}
            requests={requests}
            onSubmit={submitRequest}
          />
        )}
        {selectedTab === 'leave_approvals' && (
          <Approvals role={role} requests={requests} employees={EMPLOYEES} onApprove={approveRequest} onReject={rejectRequest} />
        )}
        {selectedTab === 'leave_balances' && <Balances employees={EMPLOYEES} balances={balances} />}
        {selectedTab === 'leave_admin' && <Admin employees={EMPLOYEES} auditEvents={auditEvents} />}
      </Animated.View>
    </View>
  );
}
