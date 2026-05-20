import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Platform, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/theme/ThemeProvider';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

interface App {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  status: 'active' | 'beta' | 'coming';
}

const apps: App[] = [
  {
    id: 'admin',
    name: 'Admin Portal',
    description: 'Main administration dashboard',
    icon: 'shield-checkmark',
    color: '#C9A227',
    status: 'active',
  },
  {
    id: 'hr',
    name: 'HR Management',
    description: 'Human resources and payroll',
    icon: 'people',
    color: '#059669',
    status: 'active',
  },
  {
    id: 'finance',
    name: 'Finance & Accounts',
    description: 'Financial reporting and tracking',
    icon: 'card',
    color: '#2563EB',
    status: 'active',
  },
  {
    id: 'projects',
    name: 'Project Management',
    description: 'Project tracking and delivery',
    icon: 'briefcase',
    color: '#7C3AED',
    status: 'active',
  },
  {
    id: 'assets',
    name: 'Asset Management',
    description: 'Equipment and inventory tracking',
    icon: 'cube',
    color: '#0891B2',
    status: 'beta',
  },
  {
    id: 'analytics',
    name: 'Analytics & Reports',
    description: 'Business intelligence dashboard',
    icon: 'stats-chart',
    color: '#DC2626',
    status: 'coming',
  },
];

interface AppSwitcherDropdownProps {
  visible: boolean;
  onClose: () => void;
  currentApp?: string;
  onSwitch?: (appId: string) => void;
}

/**
 * App Switcher Dropdown
 * Allows users to switch between different portal applications
 */
export default function AppSwitcherDropdown({
  visible,
  onClose,
  currentApp = 'admin',
  onSwitch,
}: AppSwitcherDropdownProps) {
  const { colors } = useTheme();

  const handleSwitch = (appId: string) => {
    onSwitch?.(appId);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.dropdown}>
          <View style={styles.header}>
            <Text style={styles.title}>Switch Application</Text>
            <Text style={styles.subtitle}>Select a portal to navigate to</Text>
          </View>

          <View style={styles.grid}>
            {apps.map((app) => (
              <TouchableOpacity
                key={app.id}
                style={[
                  styles.appCard,
                  app.id === currentApp && styles.appCardActive,
                  app.status === 'coming' && styles.appCardDisabled,
                ]}
                onPress={() => app.status !== 'coming' && handleSwitch(app.id)}
                activeOpacity={0.7}
                disabled={app.status === 'coming'}
              >
                <View style={[styles.appIcon, { backgroundColor: `${app.color}15` }]}>
                  <Ionicons name={app.icon as any} size={24} color={app.color} />
                </View>
                <Text style={styles.appName}>{app.name}</Text>
                <Text style={styles.appDesc}>{app.description}</Text>
                {app.status === 'active' && app.id === currentApp && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>CURRENT</Text>
                  </View>
                )}
                {app.status === 'beta' && (
                  <View style={styles.betaBadge}>
                    <Text style={styles.betaBadgeText}>BETA</Text>
                  </View>
                )}
                {app.status === 'coming' && (
                  <View style={styles.comingBadge}>
                    <Text style={styles.comingBadgeText}>COMING SOON</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdown: {
    width: isWeb ? 680 : width * 0.9,
    maxWidth: 680,
    backgroundColor: Platform.OS === 'web' ? '#FFFFFF' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    ...Platform.select({
      web: {
        boxShadow: '0px 8px 16px rgba(0,0,0,0.3)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
      },
    }),
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0E0C0A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#8B7D6B',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  appCard: {
    flex: 1,
    minWidth: (width * 0.9 - 72) / 3,
    backgroundColor: '#FAFAF8',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.07)',
    position: 'relative',
    ...Platform.select({
      web: {
        boxShadow: '0px 2px 4px rgba(0,0,0,0.05)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
      },
    }),
  },
  appCardActive: {
    borderColor: 'rgba(201,162,39,0.5)',
    backgroundColor: 'rgba(201,162,39,0.06)',
  },
  appCardDisabled: {
    opacity: 0.5,
  },
  appIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0E0C0A',
    marginBottom: 4,
  },
  appDesc: {
    fontSize: 11,
    color: '#8B7D6B',
    lineHeight: 16,
  },
  activeBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#C9A227',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activeBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#07101F',
    letterSpacing: 0.5,
  },
  betaBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#059669',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  betaBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  comingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#8B7D6B',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  comingBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
