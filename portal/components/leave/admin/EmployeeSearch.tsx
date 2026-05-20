import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COUNTRIES } from '../data';
import type { Employee } from '../types';
import AvatarRow from '../shared/AvatarRow';
import EmployeeSearchBar from '../shared/EmployeeSearchBar';
import { useEmployeeSearch } from '../hooks/useEmployeeSearch';
import { usePortalTheme } from '@portal/context/theme';

export default function EmployeeSearch({ employees }: { employees: Employee[] }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [query, setQuery] = useState('');
  const [countryCode, setCountryCode] = useState('ALL');
  const rows = useEmployeeSearch(employees, { query, countryCode });
  return (
    <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Employee Search</Text>
      <EmployeeSearchBar value={query} onChange={setQuery} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {['ALL', ...Object.keys(COUNTRIES).slice(0, 12)].map(code => (
          <TouchableOpacity key={code} onPress={() => setCountryCode(code)} style={[styles.filter, { backgroundColor: countryCode === code ? colors.goldUltra : colors.bgHover, borderColor: countryCode === code ? colors.borderActive : colors.border }]}>
            <Text style={[styles.filterText, { color: countryCode === code ? colors.gold : colors.textMuted }]}>{code}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.list}>
        {rows.slice(0, 5).map(employee => (
          <View key={employee.id} style={[styles.row, { borderBottomColor: colors.border }]}>
            <AvatarRow employee={employee} />
            <Text style={[styles.country, { color: colors.gold }]}>{employee.countryCode}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  filters: {
    gap: 5,
  },
  filter: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  filterText: {
    fontSize: 9,
    fontWeight: '900',
  },
  list: {
    gap: 0,
  },
  row: {
    minHeight: 45,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  country: {
    fontSize: 11,
    fontWeight: '900',
  },
});
