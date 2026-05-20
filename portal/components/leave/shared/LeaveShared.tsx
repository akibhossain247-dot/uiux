import React from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COUNTRIES } from '../data';
import type { Employee, LeaveStatus, LeaveType } from '../types';
import { leaveTypeLabel, statusLabel } from '../utils/leaveLogic';
import { usePortalTheme } from '@portal/context/theme';

export function StatusBadge({ status }: { status: LeaveStatus }) {
  const { colors, typography } = usePortalTheme();
  const tone =
    status === 'approved' ? colors.emerald : status === 'rejected' ? colors.ruby : colors.gold;
  return (
    <View style={[styles.badge, { backgroundColor: `${tone}14`, borderColor: `${tone}35` }]}>
      <Text style={[styles.badgeText, { color: tone, fontFamily: typography.fontMono }]}>{statusLabel(status)}</Text>
    </View>
  );
}

export function LeaveTypePill({ type, active, onPress, label }: { type: LeaveType; active?: boolean; onPress?: () => void; label?: string }) {
  const { colors } = usePortalTheme();
  const tone = type === 'annual' ? colors.gold : type === 'medical' ? colors.emerald : colors.sapphire;
  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      style={[styles.pill, { backgroundColor: active ? `${tone}22` : colors.bgHover, borderColor: active ? tone : colors.border }]}
    >
      <Text style={[styles.pillText, { color: active ? tone : colors.textSecondary }]}>{label ?? leaveTypeLabel(type)}</Text>
    </TouchableOpacity>
  );
}

export function BalanceBar({ used, total, tone }: { used: number; total: number; tone: string }) {
  const { colors } = usePortalTheme();
  const pct = Math.min(100, Math.max(0, (used / Math.max(total, 1)) * 100));
  return (
    <View style={[styles.barTrack, { backgroundColor: colors.bgHover }]}>
      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: tone }]} />
    </View>
  );
}

export function AvatarRow({ employee, meta }: { employee: Employee; meta?: string }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={styles.avatarRow}>
      <View style={[styles.avatar, { backgroundColor: `${employee.avatarTone}22`, borderColor: `${employee.avatarTone}55` }]}>
        <Text style={[styles.avatarText, { color: employee.avatarTone }]}>{employee.name.charAt(0)}</Text>
      </View>
      <View style={styles.avatarCopy}>
        <Text style={[styles.personName, { color: colors.textPrimary }]} numberOfLines={1}>{employee.name}</Text>
        <Text style={[styles.personMeta, { color: colors.textMuted, fontFamily: typography.fontMono }]} numberOfLines={1}>
          {meta || `${employee.department} / ${employee.designation}`}
        </Text>
      </View>
    </View>
  );
}

export function CountrySelector({
  value,
  onChange,
  compact,
}: {
  value: string;
  onChange: (countryCode: string) => void;
  compact?: boolean;
}) {
  const { colors } = usePortalTheme();
  const countries = Object.values(COUNTRIES);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.countryList}>
      {countries.map(country => {
        const selected = value === country.code;
        return (
          <TouchableOpacity
            key={country.code}
            activeOpacity={0.86}
            onPress={() => onChange(country.code)}
            style={[
              styles.countryChip,
              compact && styles.countryChipCompact,
              { backgroundColor: selected ? colors.goldUltra : colors.bgHover, borderColor: selected ? colors.borderActive : colors.border },
            ]}
          >
            <Text style={[styles.countryCode, { color: selected ? colors.gold : colors.textSecondary }]}>{country.code}</Text>
            {!compact && <Text style={[styles.countryName, { color: colors.textMuted }]} numberOfLines={1}>{country.name}</Text>}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export function EmployeeSearchBar({
  value,
  onChange,
  placeholder = 'Search name, country, department, designation, status',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <View style={[styles.searchBox, { backgroundColor: colors.bgHover, borderColor: colors.border, borderRadius: radiusSm }]}>
      <MaterialCommunityIcons name="magnify" size={17} color={colors.gold} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={[styles.searchInput, { color: colors.textPrimary }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '900',
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  barTrack: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minWidth: 0,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '900',
  },
  avatarCopy: {
    flex: 1,
    minWidth: 0,
  },
  personName: {
    fontSize: 12,
    fontWeight: '900',
  },
  personMeta: {
    marginTop: 2,
    fontSize: 9,
    fontWeight: '800',
  },
  countryList: {
    gap: 6,
    paddingRight: 4,
  },
  countryChip: {
    minWidth: 94,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  countryChipCompact: {
    minWidth: 46,
    paddingHorizontal: 8,
  },
  countryCode: {
    fontSize: 11,
    fontWeight: '900',
  },
  countryName: {
    marginTop: 2,
    fontSize: 9,
    fontWeight: '700',
  },
  searchBox: {
    minHeight: 38,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 36,
    padding: 0,
    fontSize: 12,
  },
});
