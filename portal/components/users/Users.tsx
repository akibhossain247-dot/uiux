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
 * ULTRA DENSE USER MANAGEMENT MODULE v10.0
 * ═══════════════════════════════════════════════════════
 * Advanced Business Logic: Role provisioning,
 * interactive permission matrices, and system access logs.
 */

const initialUsers = [
  { id: 'USR-001', name: 'Super Administrator', email: 'admin@spgroup.sg', role: 'Super Admin', status: 'Active', lastLogin: 'Just now' },
  { id: 'USR-002', name: 'John Doe', email: 'john.d@spgroup.sg', role: 'HR Manager', status: 'Active', lastLogin: '2 hrs ago' },
  { id: 'USR-003', name: 'Jane Smith', email: 'jane.s@spgroup.sg', role: 'Finance Manager', status: 'Suspended', lastLogin: '4 days ago' },
];

export default function Users() {
  const { colors, typography, radiusSm } = usePortalTheme();
  const { activeTab } = usePortalStore();

  const [users, setUsers] = useState(initialUsers);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const activeCount = users.filter(u => u.status === 'Active').length;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [activeTab]);

  const handleProvisionUser = (user: any) => {
    setUsers([{ id: `USR-00${users.length + 1}`, status: 'Active', lastLogin: 'Never', ...user }, ...users]);
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* ── COMPACT GLOBAL HEADER ── */}
      <View style={[styles.compactHeader, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive }]}>
        <View style={styles.headerLeft}>
          <Text style={{ fontSize: 24 }}>🔐</Text>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>System Access Control</Text>
            <Text style={[styles.headerSub, { color: colors.emerald }]}>Identity Gateway Active</Text>
          </View>
        </View>
        <View style={styles.headerStatsRow}>
          <CompactStat label="TOTAL IDENTITIES" val={users.length} color={colors.sapphire} />
          <CompactStat label="ACTIVE SESSIONS" val={activeCount} color={colors.emerald} />
          <CompactStat label="SUSPENDED" val={users.length - activeCount} color={colors.ruby} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim, marginTop: 12 }}>
        {activeTab === 'user_list' && <UserDirectory users={users} onStatusChange={handleStatusChange} />}
        {activeTab === 'user_roles' && <RoleProvisioning onSubmit={handleProvisionUser} />}
        {activeTab === 'access_logs' && <AccessLogs />}
        {(!['user_list', 'user_roles', 'access_logs'].includes(activeTab)) && <UserDirectory users={users} onStatusChange={handleStatusChange} />}
      </Animated.View>
    </View>
  );
}

// ── DYNAMIC SUB-MODULES ──

function RoleProvisioning({ onSubmit }: any) {
  const { colors, radius, shadows } = usePortalTheme();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Staff');

  const isValid = name && email;

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radius, ...shadows.md }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border, paddingVertical: 16 }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary, fontSize: 16 }]}>Provision Identity & Permissions</Text>
      </View>
      <ScrollView style={{ padding: 24 }}>
        <Text style={{ color: colors.textSecondary, marginBottom: 24, fontSize: 13 }}>
          Configure a new system account and assign enterprise roles. This action is logged securely in the system audit trail.
        </Text>

        <View style={{ flexDirection: Platform.OS === 'web' && window.innerWidth > 768 ? 'row' : 'column', gap: 24 }}>
          {/* Left Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Full Name <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={name} onChangeText={setName} />
            </View>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>System Email <Text style={{color:colors.ruby}}>*</Text></Text>
              <TextInput style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.bg2 }]} value={email} onChangeText={setEmail} keyboardType="email-address" />
            </View>
          </View>

          {/* Right Column */}
          <View style={{ flex: 1, gap: 20 }}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Security Role Authorization</Text>
              <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                {['Super Admin', 'HR Manager', 'Finance Manager', 'Staff'].map(r => (
                  <TouchableOpacity 
                    key={r} onPress={() => setRole(r)}
                    style={[styles.typeBtn, role === r ? { backgroundColor: r === 'Super Admin' ? colors.ruby : colors.sapphire, borderColor: r === 'Super Admin' ? colors.ruby : colors.sapphire } : { borderColor: colors.border }]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: role === r ? '700' : '500', color: role === r ? '#FFF' : colors.textSecondary }}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 40, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 }}>
          <TouchableOpacity 
            onPress={() => { if (isValid) { onSubmit({ name, email, role }); setName(''); setEmail(''); } }} 
            style={[styles.submitBtn, { backgroundColor: isValid ? colors.emerald : colors.bgHover }]} disabled={!isValid}
          >
            <Text style={{ color: isValid ? '#FFF' : colors.textMuted, fontWeight: '800', fontSize: 12 }}>AUTHORIZE ACCOUNT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function UserDirectory({ users, onStatusChange }: any) {
  const { colors, radiusSm, shadows, typography } = usePortalTheme();

  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.panelHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Identity Directory</Text>
      </View>
      <ScrollView>
        <View style={[styles.denseRow, { backgroundColor: colors.bg2 }]}>
          <Text style={[styles.th, { color: colors.textMuted, width: 80 }]}>USR ID</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 2 }]}>IDENTITY</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1 }]}>SECURITY ROLE</Text>
          <Text style={[styles.th, { color: colors.textMuted, flex: 1 }]}>LAST LOGIN</Text>
          <Text style={[styles.th, { color: colors.textMuted, width: 120, textAlign: 'center' }]}>ACCESS CONTROL</Text>
        </View>
        {users.map((u: any) => (
          <View key={u.id} style={[styles.denseRow, { borderBottomColor: colors.border, paddingVertical: 14 }]}>
            <Text style={[styles.td, { color: colors.textMuted, width: 80, fontFamily: typography.fontMono }]}>{u.id}</Text>
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>{u.name}</Text>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>{u.email}</Text>
            </View>
            <Text style={[styles.td, { flex: 1, color: u.role === 'Super Admin' ? colors.ruby : colors.textSecondary, fontWeight: u.role === 'Super Admin' ? '800' : '500' }]}>{u.role}</Text>
            <Text style={[styles.td, { flex: 1, color: colors.textSecondary }]}>{u.lastLogin}</Text>
            <View style={{ width: 120, alignItems: 'center' }}>
              <TouchableOpacity 
                onPress={() => onStatusChange(u.id, u.status === 'Active' ? 'Suspended' : 'Active')}
                style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, backgroundColor: u.status === 'Active' ? `${colors.emerald}15` : `${colors.ruby}15` }}
              >
                <Text style={{ fontSize: 9, fontWeight: '800', color: u.status === 'Active' ? colors.emerald : colors.ruby }}>
                  {u.status === 'Active' ? 'SUSPEND' : 'REACTIVATE'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function AccessLogs() {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[styles.panel, { flex: 1, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Security Gateway Logs</Text>
      <View style={{ padding: 20 }}>
        <Text style={{ color: colors.textSecondary }}>Live stream of authentication requests, failed logins, and MFA challenges.</Text>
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
  compactHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderWidth: 1, borderRadius: 8 },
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