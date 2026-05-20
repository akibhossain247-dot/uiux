import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { 
  COMPANIES, 
  SISTER_COMPANIES, 
  DEPARTMENTS, 
  DESIGNATIONS, 
  EMPLOYEES 
} from '../api/mockData';
import { PayrollDropdown, SearchInput } from './ui/SharedComponents';

export const PayrollHeader = ({ filters, setFilters }: any) => {
  const { colors } = usePortalTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <View style={[styles.logo, { backgroundColor: colors.gold + '15', borderColor: colors.gold + '40', borderWidth: 1 }]}>
            <Text style={{ fontSize: 18 }}>💎</Text>
          </View>
          <View>
            <Text style={{ fontSize: 15, fontWeight: '900', color: colors.textPrimary, letterSpacing: -0.5 }}>SUNPOWER AI PAYROLL</Text>
            <View style={styles.versionBadge}>
              <Text style={{ fontSize: 8, color: colors.gold, fontWeight: '800', letterSpacing: 1 }}>ENTERPRISE • V2.0</Text>
            </View>
          </View>
        </View>

        <View style={styles.rightActions}>
          <SearchInput 
            value={filters.search}
            onChange={(val: string) => setFilters({ ...filters, search: val })}
            placeholder="Advance Search (ID, Name, Role...)"
          />
          <View style={styles.statsSummary}>
            <View style={[styles.statBadge, { backgroundColor: colors.emerald + '10' }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.emerald }]} />
              <Text style={{ fontSize: 9, color: colors.emerald, fontWeight: '800' }}>AI ACTIVE</Text>
            </View>
            <View style={[styles.statBadge, { backgroundColor: colors.sapphire + '10' }]}>
              <Text style={{ fontSize: 9, color: colors.sapphire, fontWeight: '800' }}>MAY 2026</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        <PayrollDropdown 
          label="Corporate Entity" 
          value={filters.companyId}
          options={[{ id: '', name: 'All Companies' }, ...COMPANIES]}
          onChange={(val: string) => setFilters({ ...filters, companyId: val })}
        />
        <PayrollDropdown 
          label="Sister Company" 
          value={filters.sisterCompanyId}
          options={[{ id: '', name: 'All Branches' }, ...SISTER_COMPANIES]}
          onChange={(val: string) => setFilters({ ...filters, sisterCompanyId: val })}
        />
        <PayrollDropdown 
          label="Department" 
          value={filters.deptId}
          options={[{ id: '', name: 'All Departments' }, ...DEPARTMENTS]}
          onChange={(val: string) => setFilters({ ...filters, deptId: val })}
        />
        <PayrollDropdown 
          label="Designation" 
          value={filters.designationId}
          options={[{ id: '', name: 'All Roles' }, ...DESIGNATIONS]}
          onChange={(val: string) => setFilters({ ...filters, designationId: val })}
        />
        <PayrollDropdown 
          label="Specific Staff" 
          value={filters.employeeId}
          options={[{ id: '', name: 'Select Employee' }, ...EMPLOYEES.slice(0, 100).map(e => ({ id: e.id, name: `${e.id} - ${e.name}` }))]}
          onChange={(val: string) => setFilters({ ...filters, employeeId: val })}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  topRow: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: Platform.OS === 'web' ? 'center' : 'flex-start',
    gap: 12,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionBadge: {
    marginTop: -2,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  statsSummary: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  divider: {
    height: 1,
    width: '100%',
    opacity: 0.5,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 4,
  },
});

