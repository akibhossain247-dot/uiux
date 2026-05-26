// ============================================================
// PAYROLL RUN VIEW - Bulk Payroll Run Component
// ============================================================

import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, StyleSheet } from 'react-native';
import { T, fmt, fmtK, buildInput as buildInputUtil, calcPayroll as calcPayrollUtil } from '../utils/calculations';
import { StatusBadge, SearchInput, SSelect } from './ui/SharedComponents';
import { Avatar, Badge, Divider } from '@portal/components/ui/DesignSystem';
import { COMPANIES, SISTER_COMPANIES, DEPARTMENTS, DESIGNATIONS } from '../api/mockData';
import type { PayrollRecord, PayrollFilters } from '../types';

interface PayrollRunProps {
  records: PayrollRecord[];
  onRun?: (results: Record<string, any>) => void;
}

// Top Filter Bar Component
function TopFilterBar({
  filters,
  onChange,
  filteredCount,
  period,
  onPeriodChange,
}: {
  filters: PayrollFilters;
  onChange: (filters: PayrollFilters) => void;
  filteredCount: number;
  period: string;
  onPeriodChange: (period: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const coOptions = [{ value: '', label: 'All Companies' }, ...COMPANIES.map(c => ({ value: c.id, label: c.name }))];
  const scOptions = [
    { value: '', label: 'All Branches' },
    ...SISTER_COMPANIES.filter(s => !filters.companyId || (s as any).parentId === filters.companyId).map(s => ({ value: s.id, label: s.name })),
  ];
  const deptOptions = [
    { value: '', label: 'All Departments' },
    ...DEPARTMENTS.filter(d => !filters.companyId || (d as any).companyId === filters.companyId).map(d => ({ value: d.id, label: d.name })),
  ];
  const desigOptions = [
    { value: '', label: 'All Designations' },
    ...DESIGNATIONS.filter(d => !filters.deptId || (d as any).deptId === filters.deptId).map(d => ({ value: d.id, label: d.name })),
  ];
  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'Active', label: 'Active' },
    { value: 'On Site', label: 'On Site' },
    { value: 'Leave', label: 'On Leave' },
    { value: 'Probation', label: 'Probation' },
  ];
  const periodOptions = [
    { value: '2026-05', label: 'May 2026' },
    { value: '2026-04', label: 'Apr 2026' },
    { value: '2026-03', label: 'Mar 2026' },
    { value: '2026-02', label: 'Feb 2026' },
  ];

  const hasFilters = filters.companyId || filters.sisterCompanyId || filters.deptId || filters.designationId || filters.status || filters.search;

  return (
    <View style={s.filterContainer}>
      <View style={s.filterMain}>
        <SSelect label="Period" options={periodOptions} value={period} onChange={onPeriodChange} width={115} />
        <SearchInput
          value={filters.search}
          onChange={(v) => onChange({ ...filters, search: v })}
          placeholder="Search name, ID, dept…"
        />
        <TouchableOpacity
          onPress={() => setOpen(!open)}
          style={[s.filterToggle, open && s.filterToggleActive]}
        >
          <Text style={[s.filterToggleText, open && s.filterToggleTextActive]}>⚡ Advanced Filters</Text>
          {hasFilters && <Badge label="ON" type="warning" />}
        </TouchableOpacity>
        {hasFilters && (
          <TouchableOpacity
            onPress={() =>
              onChange({
                companyId: '',
                sisterCompanyId: '',
                deptId: '',
                designationId: '',
                employeeId: '',
                status: '',
                search: '',
              })
            }
            style={s.clearBtn}
          >
            <Text style={s.clearBtnText}>Clear All</Text>
          </TouchableOpacity>
        )}
        <View style={s.statsBadge}>
          <Text style={s.statsCount}>{filteredCount}</Text>
          <Text style={s.statsLabel}>Employees</Text>
        </View>
      </View>
      {open && (
        <View style={s.filterDrawer}>
          <SSelect
            label="Company"
            options={coOptions}
            value={filters.companyId}
            onChange={(v) => onChange({ ...filters, companyId: v, sisterCompanyId: '', deptId: '', designationId: '', employeeId: '' })}
            width={170}
          />
          <SSelect
            label="Sister Co."
            options={scOptions}
            value={filters.sisterCompanyId}
            onChange={(v) => onChange({ ...filters, sisterCompanyId: v })}
            width={170}
          />
          <SSelect
            label="Department"
            options={deptOptions}
            value={filters.deptId}
            onChange={(v) => onChange({ ...filters, deptId: v, designationId: '' })}
            width={170}
          />
          <SSelect
            label="Designation"
            options={desigOptions}
            value={filters.designationId}
            onChange={(v) => onChange({ ...filters, designationId: v })}
            width={165}
          />
          <SSelect label="Status" options={statusOptions} value={filters.status} onChange={(v) => onChange({ ...filters, status: v })} width={120} />
        </View>
      )}
    </View>
  );
}

export default function PayrollRun({ records, onRun }: PayrollRunProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [computed, setComputed] = useState<Record<string, any>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [editModal, setEditModal] = useState<PayrollRecord | null>(null);
  const [editInputs, setEditInputs] = useState<any>({});
  const [filters, setFilters] = useState<PayrollFilters>({
    companyId: '',
    sisterCompanyId: '',
    deptId: '',
    designationId: '',
    employeeId: '',
    status: '',
    search: '',
  });
  const [period, setPeriod] = useState('2026-05');

  const allIds = records.map(r => r.emp.id);
  const allSelected = allIds.length > 0 && allIds.every(id => selected.has(id));

  const toggleAll = useCallback((v: boolean) => {
    setSelected(v ? new Set(allIds) : new Set());
  }, [allIds]);

  const toggleOne = useCallback((id: string) => {
    setSelected(s => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }, []);

  const runSelected = useCallback(() => {
    const ids = selected.size > 0 ? [...selected] : allIds;
    const results: Record<string, any> = {};
    records.filter(r => ids.includes(r.emp.id)).forEach(r => {
      results[r.emp.id] = r.calc;
    });
    setComputed(prev => ({ ...prev, ...results }));
    setNotification(`✅ Computed payroll for ${ids.length} employees.`);
    setTimeout(() => setNotification(null), 3000);
    onRun?.(results);
  }, [selected, allIds, records, onRun]);

  const openEdit = useCallback((r: PayrollRecord) => {
    setEditInputs({ ...buildInputUtil(r.emp) });
    setEditModal(r);
  }, []);

  const saveEdit = useCallback(() => {
    if (!editModal) return;
    const c = calcPayrollUtil(editModal.emp, editInputs);
    setComputed(prev => ({ ...prev, [editModal.emp.id]: c }));
    setEditModal(null);
    setNotification(`✏️ Recalculated for ${editModal.emp.name}`);
    setTimeout(() => setNotification(null), 2500);
  }, [editModal, editInputs]);

  const totals = useMemo(() => {
    const active = records.filter(r => computed[r.emp.id]);
    if (active.length === 0) return null;
    return active.reduce(
      (acc, r) => {
        const c = computed[r.emp.id];
        return {
          gross: acc.gross + c.grossSalary,
          net: acc.net + c.netPay,
          cpf: acc.cpf + c.cpfEmployee + c.cpfEmployer,
          sdl: acc.sdl + c.sdl,
          cost: acc.cost + c.totalEmployerCost,
        };
      },
      { gross: 0, net: 0, cpf: 0, sdl: 0, cost: 0 }
    );
  }, [records, computed]);

  return (
    <View style={{ flex: 1 }}>
      <TopFilterBar
        filters={filters}
        onChange={setFilters}
        filteredCount={records.length}
        period={period}
        onPeriodChange={setPeriod}
      />

      {notification && (
        <View style={s.notif}>
          <Text style={s.notifText}>{notification}</Text>
        </View>
      )}

      {/* Summary Cards */}
      <View style={s.summaryRow}>
        <View style={[s.sumCard, { borderTopColor: T.gold }]}>
          <Text style={s.sumLabel}>Computed Total</Text>
          <Text style={s.sumValue}>{totals ? fmtK(totals.gross) : '—'}</Text>
          <Text style={s.sumSub}>{Object.keys(computed).length} of {records.length} employees</Text>
        </View>
        <View style={[s.sumCard, { borderTopColor: T.green }]}>
          <Text style={s.sumLabel}>Net Disbursable</Text>
          <Text style={[s.sumValue, { color: T.green }]}>{totals ? fmtK(totals.net) : '—'}</Text>
          <Text style={s.sumSub}>Across {selected.size || records.length} selected</Text>
        </View>
        <View style={[s.sumCard, { borderTopColor: T.blue }]}>
          <Text style={s.sumLabel}>Employer Cost</Text>
          <Text style={[s.sumValue, { color: T.blue }]}>{totals ? fmtK(totals.cost) : '—'}</Text>
          <Text style={s.sumSub}>Inc. CPF & SDL</Text>
        </View>
        <TouchableOpacity onPress={runSelected} style={s.runActionBtn}>
          <Text style={s.runActionText}>⚡ Run Selected ({selected.size || records.length})</Text>
          <Text style={s.runActionSub}>Compute all headers & deductions</Text>
        </TouchableOpacity>
      </View>

      {/* Bulk Table */}
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View style={s.tableWrap}>
          {/* Header */}
          <View style={s.thead}>
            <TouchableOpacity onPress={() => toggleAll(!allSelected)} style={s.checkCol}>
              <View style={[s.checkbox, allSelected && s.checkboxActive]}>
                {allSelected && <Text style={s.checkMark}>✓</Text>}
              </View>
            </TouchableOpacity>
            {[
              ['Employee', 160],
              ['Dept', 120],
              ['Payment', 80],
              ['Basic', 90],
              ['OT (All)', 90],
              ['Allow.', 80],
              ['Gross', 100],
              ['CPF (EE)', 85],
              ['Deduct.', 85],
              ['Net Pay', 100],
              ['AI Status', 90],
              ['', 60],
            ].map(([label, width], i) => (
              <View key={i} style={[s.th, { width: width as number }]}>
                <Text style={s.thText}>{label as string}</Text>
              </View>
            ))}
          </View>

          {/* Body */}
          <ScrollView>
            {records.map((r, i) => {
              const c = computed[r.emp.id];
              const isSel = selected.has(r.emp.id);
              const isExp = expandedId === r.emp.id;
              const rowBg = isSel ? T.gold + '0d' : i % 2 === 0 ? T.canvas : T.surf;

              return (
                <View key={r.emp.id}>
                  <TouchableOpacity
                    style={[s.tr, { backgroundColor: rowBg }]}
                    onPress={() => toggleOne(r.emp.id)}
                    activeOpacity={0.8}
                  >
                    <View style={s.checkCol}>
                      <View style={[s.checkbox, isSel && s.checkboxActive]}>
                        {isSel && <Text style={s.checkMark}>✓</Text>}
                      </View>
                    </View>
                    <View style={[s.td, { width: 160, flexDirection: 'row', gap: 8 }]}>
                      <Avatar name={r.emp.name} color={[T.gold, T.green, T.blue, T.purple, T.teal][i % 5]} size={28} />
                      <View>
                        <Text style={s.empName} numberOfLines={1}>{r.emp.name}</Text>
                        <Text style={s.empId}>{r.emp.id}</Text>
                      </View>
                    </View>
                    <View style={[s.td, { width: 120 }]}>
                      <Text style={s.tdText} numberOfLines={1}>{r.emp.dept}</Text>
                    </View>
                    <View style={[s.td, { width: 80 }]}>
                      <Badge label={r.emp.paymentMode} type="info" />
                    </View>
                    <View style={[s.td, { width: 90, alignItems: 'flex-end' }]}>
                      <Text style={s.monoText}>{c ? fmtK(c.basicPay) : '—'}</Text>
                    </View>
                    <View style={[s.td, { width: 90, alignItems: 'flex-end' }]}>
                      <Text style={[s.monoText, c?.otNormalPay > 0 && { color: T.blue }]}>
                        {c ? fmtK(c.otNormalPay + c.otSatPay + c.sunPhPay) : '—'}
                      </Text>
                    </View>
                    <View style={[s.td, { width: 80, alignItems: 'flex-end' }]}>
                      <Text style={s.monoText}>
                        {c ? fmtK(c.grossSalary - c.basicPay - c.otNormalPay - c.otSatPay - c.sunPhPay) : '—'}
                      </Text>
                    </View>
                    <View style={[s.td, { width: 100, alignItems: 'flex-end' }]}>
                      <Text style={[s.monoText, { fontWeight: '700', color: c ? T.gold : T.ink }]}>
                        {c ? fmtK(c.grossSalary) : '—'}
                      </Text>
                    </View>
                    <View style={[s.td, { width: 85, alignItems: 'flex-end' }]}>
                      <Text style={[s.monoText, { color: T.orange }]}>{c ? fmtK(c.cpfEmployee) : '—'}</Text>
                    </View>
                    <View style={[s.td, { width: 85, alignItems: 'flex-end' }]}>
                      <Text style={[s.monoText, { color: T.red }]}>{c ? fmtK(c.totalDeductions) : '—'}</Text>
                    </View>
                    <View style={[s.td, { width: 100, alignItems: 'flex-end' }]}>
                      <Text style={[s.monoText, { fontWeight: '800', color: c ? T.green : T.ink }]}>
                        {c ? fmtK(c.netPay) : '—'}
                      </Text>
                    </View>
                    <View style={[s.td, { width: 90, alignItems: 'center' }]}>
                      <StatusBadge label={c ? 'Approved' : 'Pending'} type={c ? 'success' : 'warning'} />
                    </View>
                    <View style={[s.td, { width: 60, flexDirection: 'row', gap: 6, justifyContent: 'center' }]}>
                      <TouchableOpacity onPress={() => setExpandedId(isExp ? null : r.emp.id)} style={s.rowBtn}>
                        <Text style={{ fontSize: 10, color: T.blue }}>{isExp ? '▲' : '▼'}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => openEdit(r)} style={s.rowBtn}>
                        <Text style={{ fontSize: 10, color: T.teal }}>✏️</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>

                  {/* Expanded Breakdown */}
                  {isExp && c && (
                    <View style={s.expanded}>
                      <View style={s.expandedTitleRow}>
                        <Text style={s.expandedTitle}>Logical Breakdown — Header Analysis</Text>
                        <Badge label="AI Validated" type="success" />
                      </View>
                      <View style={s.grid}>
                        {[
                          ['Basic Salary', c.basicPay, T.ink],
                          ['Normal OT (1.5x)', c.otNormalPay, T.blue],
                          ['Rest Day OT (2.0x)', c.otSatPay, T.blue],
                          ['Sun/PH OT (2.0x)', c.sunPhPay, T.purple],
                          ['Allowances', (c.grossSalary - c.basicPay - c.otNormalPay - c.otSatPay - c.sunPhPay), T.teal],
                          ['Gross Salary', c.grossSalary, T.gold],
                          ['Employee CPF', c.cpfEmployee, T.orange],
                          ['Employer CPF', c.cpfEmployer, T.blue],
                          ['SDL Levy', c.sdl, T.teal],
                          ['Total Deductions', c.totalDeductions, T.red],
                          ['Net Disbursable', c.netPay, T.green],
                          ['Employer Liability', c.totalEmployerCost, T.ink],
                        ].map(([l, v, col]) => (
                          <View key={l as string} style={s.gridItem}>
                            <Text style={s.gridLabel}>{l as string}</Text>
                            <Text style={[s.gridValue, { color: col as string }]}>{fmt(v as number)}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Edit Modal Logic */}
      {editModal && (
        <Modal visible transparent animationType="fade">
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>Manual Overrides — {editModal.emp.name}</Text>
                <TouchableOpacity onPress={() => setEditModal(null)}><Text style={s.modalClose}>×</Text></TouchableOpacity>
              </View>
              <ScrollView style={{ padding: 16 }}>
                <View style={s.modalGrid}>
                  {Object.entries(editInputs).map(([k, v]) => (
                    <View key={k} style={s.modalField}>
                      <Text style={s.fieldLabel}>{k.replace(/([A-Z])/g, ' $1')}</Text>
                      <TextInput
                        keyboardType="numeric"
                        value={String(v)}
                        onChangeText={(t) => setEditInputs((p: any) => ({ ...p, [k]: parseFloat(t) || 0 }))}
                        style={s.fieldInput}
                      />
                    </View>
                  ))}
                </View>
              </ScrollView>
              <View style={s.modalFooter}>
                <TouchableOpacity onPress={() => setEditModal(null)} style={s.modalCancel}><Text style={s.modalCancelText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity onPress={saveEdit} style={s.modalSave}><Text style={s.modalSaveText}>Update & Recalculate</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  filterContainer: { backgroundColor: T.canvas, borderWidth: 1.5, borderColor: T.border, borderRadius: 10, marginBottom: 14, overflow: 'hidden' },
  filterMain: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, flexWrap: 'wrap' },
  filterToggle: { paddingHorizontal: 14, height: 34, borderRadius: 7, borderWidth: 1.5, borderColor: T.border, backgroundColor: T.canvas, flexDirection: 'row', alignItems: 'center', gap: 6 },
  filterToggleActive: { borderColor: T.gold, backgroundColor: T.goldBg },
  filterToggleText: { color: T.body, fontSize: 12, fontWeight: '600' },
  filterToggleTextActive: { color: T.goldDark },
  clearBtn: { paddingHorizontal: 10, height: 34, borderRadius: 7, borderWidth: 1.5, borderColor: T.redBorder, backgroundColor: T.redBg, justifyContent: 'center' },
  clearBtnText: { color: T.red, fontSize: 12, fontWeight: '600' },
  statsBadge: { marginLeft: 'auto', backgroundColor: T.goldBg, borderWidth: 1.5, borderColor: T.goldBorder, borderRadius: 7, paddingHorizontal: 10, paddingVertical: 4, alignItems: 'center' },
  statsCount: { fontSize: 14, fontWeight: '700', color: T.gold, fontFamily: 'monospace' },
  statsLabel: { fontSize: 9, fontWeight: '700', color: T.goldDark, textTransform: 'uppercase' },
  filterDrawer: { borderTopWidth: 1.5, borderTopColor: T.borderLight, padding: 12, flexDirection: 'row', gap: 10, flexWrap: 'wrap', backgroundColor: T.surf },
  notif: { backgroundColor: T.greenBg, borderWidth: 1.5, borderColor: T.greenBorder, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 9, marginBottom: 12 },
  notifText: { color: T.green, fontWeight: '600', fontSize: 13 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  sumCard: { flex: 1, backgroundColor: T.canvas, borderWidth: 1.5, borderColor: T.border, borderRadius: 12, padding: 14, borderTopWidth: 3 },
  sumLabel: { fontSize: 10, fontWeight: '700', color: T.body, textTransform: 'uppercase', marginBottom: 6 },
  sumValue: { fontSize: 18, fontWeight: '800', color: T.ink, fontFamily: 'monospace' },
  sumSub: { fontSize: 10, color: T.body, marginTop: 4 },
  runActionBtn: { flex: 1.5, backgroundColor: T.gold, borderRadius: 12, padding: 14, justifyContent: 'center' },
  runActionText: { color: '#000', fontSize: 15, fontWeight: '800' },
  runActionSub: { color: 'rgba(0,0,0,0.5)', fontSize: 10, fontWeight: '600', marginTop: 2 },
  tableWrap: { backgroundColor: T.canvas, borderWidth: 1.5, borderColor: T.border, borderRadius: 12, overflow: 'hidden', minWidth: 1150 },
  thead: { flexDirection: 'row', backgroundColor: T.surf, borderBottomWidth: 1.5, borderBottomColor: T.border },
  th: { paddingHorizontal: 8, paddingVertical: 10, justifyContent: 'center' },
  thText: { fontSize: 9, fontWeight: '700', color: T.body, textTransform: 'uppercase', letterSpacing: 0.5 },
  tr: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: T.borderLight, height: 44 },
  td: { paddingHorizontal: 8, justifyContent: 'center' },
  tdText: { fontSize: 11, color: T.body },
  empName: { fontSize: 11, fontWeight: '700', color: T.ink },
  empId: { fontSize: 9, color: T.body, fontFamily: 'monospace' },
  monoText: { fontFamily: 'monospace', fontSize: 11, color: T.ink },
  checkCol: { width: 44, alignItems: 'center', justifyContent: 'center' },
  checkbox: { width: 16, height: 16, borderRadius: 4, borderWidth: 1.5, borderColor: T.border, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: T.gold, borderColor: T.gold },
  checkMark: { color: '#000', fontSize: 10, fontWeight: '900' },
  rowBtn: { width: 22, height: 22, borderRadius: 4, borderWidth: 1, borderColor: T.border, alignItems: 'center', justifyContent: 'center' },
  expanded: { backgroundColor: T.goldBg, padding: 16, borderBottomWidth: 1.5, borderBottomColor: T.goldBorder },
  expandedTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  expandedTitle: { fontSize: 11, fontWeight: '800', color: T.goldDark, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: { flex: 1, minWidth: 140, backgroundColor: T.canvas, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: T.goldBorder + '33' },
  gridLabel: { fontSize: 9, color: T.body, fontWeight: '700', textTransform: 'uppercase' },
  gridValue: { fontSize: 14, fontWeight: '700', fontFamily: 'monospace', marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: T.canvas, borderRadius: 14, width: 540, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1.5, borderBottomColor: T.border },
  modalTitle: { fontSize: 14, fontWeight: '800', color: T.ink },
  modalClose: { fontSize: 24, color: T.body },
  modalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  modalField: { width: '47%' },
  fieldLabel: { fontSize: 10, fontWeight: '700', color: T.body, marginBottom: 4, textTransform: 'capitalize' },
  fieldInput: { height: 34, borderRadius: 6, borderWidth: 1.5, borderColor: T.border, paddingHorizontal: 10, fontSize: 13, color: T.ink },
  modalFooter: { padding: 16, borderTopWidth: 1.5, borderTopColor: T.border, flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  modalCancel: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, borderWidth: 1.5, borderColor: T.border },
  modalCancelText: { color: T.body, fontWeight: '700' },
  modalSave: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, backgroundColor: T.gold },
  modalSaveText: { color: '#000', fontWeight: '800' },
});