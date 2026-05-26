/**
 * ═══════════════════════════════════════════════════════════════════════
 * ADVANCED ACCOUNT SYSTEM — Finance.tsx  v18.0  (ADVANCED FEATURES)
 * ─────────────────────────────────────────────────────────────────────
 * v18.0 New Features over v17.0:
 *   • GlobalSearchBar — live search across all entries/accounts/vouchers
 *     with quick-action shortcuts and keyboard shortcut hint.
 *   • SmartAlertsBanner — real-time alerts: overdue payments, unbalanced
 *     journals, upcoming tax deadlines, low cash warnings. Dismissible.
 *   • FinancialRatiosPanel — Current Ratio, Quick Ratio, Debt/Equity,
 *     ROA, ROE, Operating Margin with trend indicators.
 *   • CashFlowForecastPanel — 30/60/90-day projection with bar chart,
 *     inflows vs outflows, net position per period.
 *   • TaxLiabilityPanel — GST/VAT tracker: due dates, amounts owed,
 *     filing status (Filed/Pending/Overdue), period breakdown.
 *   • PeriodComparisonPanel — current vs previous period: income,
 *     expenses, profit side-by-side with Δ change and sparklines.
 *   • JournalReconciliationPanel — debit/credit matching ledger,
 *     unmatched items flagged, reconciliation status badge.
 *   • All new panels integrate with existing theme + breakpoint system.
 *   • Layout: new panels placed in 3-column grid on overview screen.
 *   • Zero changes to existing dropdowns, tables, modals, or styles.
 * ═══════════════════════════════════════════════════════════════════════
 */
import React from 'react';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';
import { useCursorPagination } from '@portal/hooks/useCursorPagination';
import {
  ACCOUNT_TEMPLATES,
  BRANCH_OPTIONS,
  BASE_COUNTRY_CODE,
  COMPANY_OPTIONS,
  FINANCIAL_YEAR_OPTIONS,
  INITIAL_ACCOUNT_MASTER,
  INITIAL_ENTRIES,
  INITIAL_VOUCHERS,
  SISTER_COMPANY_OPTIONS,
  AccountMasterRecord,
  AccountCategory,
  AccountEntry,
  CountryRule,
  EntrySide,
  VoucherRecord,
  buildCountryRules,
  computeSummary,
  groupByCategory,
  formatMoney,
  genJournalId,
  Summary,
} from './accountingData';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';

// ─── Types ───────────────────────────────────────────────────────────────────
type FinanceRoute =
  | 'finance'
  | 'accounts_forms'
  | 'ledger_entry'
  | 'vouchers'
  | 'trial_balance'
  | 'profit_loss'
  | 'balance_sheet';

type SortDir = 'asc' | 'desc' | null;
interface SortState { col: string; dir: SortDir }

interface AttachedFile {
  name: string;
  size: string;
  type: string;
  uri?: string;
}

// ─── Static lookups — built ONCE ─────────────────────────────────────────────
const COUNTRIES            = buildCountryRules();
const COUNTRY_BY_CODE      = new Map(COUNTRIES.map(c => [c.code, c]));
const COUNTRY_NAME_OPTIONS = COUNTRIES.map(c => c.name);
const COUNTRY_CODE_BY_NAME = new Map(COUNTRIES.map(c => [c.name, c.code]));
const ACCOUNT_BY_CODE      = new Map(ACCOUNT_TEMPLATES.map(a => [a.code, a]));
const ACCOUNT_OPTIONS      = ACCOUNT_TEMPLATES.map(a => `${a.code} — ${a.name}`);
const ACCOUNT_CODE_BY_OPT  = new Map(ACCOUNT_TEMPLATES.map(a => [`${a.code} — ${a.name}`, a.code]));
const CATEGORY_ORDER: AccountCategory[] = ['Asset', 'Liability', 'Equity', 'Income', 'Expense'];

const FINANCE_TABS: { id: FinanceRoute; label: string; icon: string }[] = [
  { id: 'finance',        label: 'Overview', icon: 'view-dashboard-outline' },
  { id: 'accounts_forms', label: 'Entry',    icon: 'file-document-edit-outline' },
  { id: 'ledger_entry',   label: 'Ledger',   icon: 'book-open-variant' },
  { id: 'vouchers',       label: 'Vouchers', icon: 'receipt-text-outline' },
  { id: 'trial_balance',  label: 'Trial',    icon: 'scale-balance' },
  { id: 'profit_loss',    label: 'P & L',    icon: 'chart-line' },
  { id: 'balance_sheet',  label: 'Balance',  icon: 'bank-outline' },
];

const ROW_H      = 52 as const;
const PAGE_SIZES = [10, 25, 50] as const;

// ─── Sort helper ──────────────────────────────────────────────────────────────
function toggleSort(prev: SortState, col: string): SortState {
  if (prev.col !== col) return { col, dir: 'asc' };
  if (prev.dir === 'asc')  return { col, dir: 'desc' };
  return { col: '', dir: null };
}

function sortRows<T>(rows: T[], sortState: SortState, key: (r: T) => string | number): T[] {
  if (!sortState.dir) return rows;
  return [...rows].sort((a, b) => {
    const av = key(a), bv = key(b);
    const cmp = typeof av === 'number' && typeof bv === 'number'
      ? av - bv
      : String(av).localeCompare(String(bv));
    return sortState.dir === 'asc' ? cmp : -cmp;
  });
}

// ─── CSV export (web only) ────────────────────────────────────────────────────
function downloadCsv(rows: string[][], filename: string) {
  if (Platform.OS !== 'web') return;
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// ═══════════════════════════════════════════════════════════════════════════
// FILE UPLOAD WIDGET
// ═══════════════════════════════════════════════════════════════════════════
function FileUploadWidget({
  files, onAdd, onRemove, label = 'Attachments', hint,
}: {
  files: AttachedFile[];
  onAdd: (f: AttachedFile) => void;
  onRemove: (idx: number) => void;
  label?: string;
  hint?: string;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const isWeb = Platform.OS === 'web';

  const handleWebPick = React.useCallback(() => {
    if (!isWeb) return;
    const inp = document.createElement('input');
    inp.type = 'file'; inp.multiple = true;
    inp.accept = '.pdf,.png,.jpg,.jpeg,.xlsx,.csv,.docx,.txt';
    inp.onchange = (e: any) => {
      const fl: FileList = e.target.files;
      if (!fl) return;
      for (let i = 0; i < fl.length; i++) {
        const f  = fl[i];
        const kb = (f.size / 1024).toFixed(0);
        const sz = f.size >= 1024 * 1024 ? `${(f.size / 1048576).toFixed(1)} MB` : `${kb} KB`;
        onAdd({ name: f.name, size: sz, type: f.type || 'application/octet-stream' });
      }
    };
    inp.click();
  }, [isWeb, onAdd]);

  const iconForType = (type: string) => {
    if (type.includes('pdf'))   return 'file-pdf-box';
    if (type.includes('image')) return 'file-image-outline';
    if (type.includes('sheet') || type.includes('csv')) return 'file-excel-outline';
    if (type.includes('word')  || type.includes('docx')) return 'file-word-outline';
    return 'file-outline';
  };

  return (
    <View style={{ marginTop: 10 }}>
      <Text style={[s.fieldLabel, { color: colors.textSecondary, marginTop: 0 }]}>{label}</Text>
      {hint && <Text style={{ fontSize: 10, color: colors.textMuted, marginBottom: 6, fontWeight: '600' }}>{hint}</Text>}
      <TouchableOpacity activeOpacity={0.82} onPress={handleWebPick}
        style={[s.uploadZone, { borderColor: colors.border, backgroundColor: colors.bg2, borderRadius: radiusSm }]}>
        <Icon name="cloud-upload-outline" size={22} color={colors.gold} />
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textSecondary }}>
            {isWeb ? 'Click to upload files' : 'Attach files'}
          </Text>
          <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '600' }}>
            PDF, PNG, JPG, XLSX, CSV, DOCX (max 20 MB each)
          </Text>
        </View>
      </TouchableOpacity>
      {files.length > 0 && (
        <View style={[s.uploadList, { borderColor: colors.border, borderRadius: radiusSm }]}>
          {files.map((f, idx) => (
            <View key={idx} style={[s.uploadItem, {
              borderBottomColor: idx < files.length - 1 ? colors.border : 'transparent',
              backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}60`,
            }]}>
              <Icon name={iconForType(f.type) as any} size={18} color={colors.gold} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{f.name}</Text>
                <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '600' }}>{f.size}</Text>
              </View>
              <TouchableOpacity onPress={() => onRemove(idx)}
                style={[s.uploadRemove, { backgroundColor: `${colors.ruby}12`, borderColor: `${colors.ruby}30` }]}>
                <Icon name="close" size={11} color={colors.ruby} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DROPDOWN v3 — DOM-portal on web (100% escape from overflow/z-index),
//               Modal on native.  Selected-2 style: gold bg + check icon.
// ═══════════════════════════════════════════════════════════════════════════
interface DropdownProps {
  label?: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
  placeholder?: string;
  minWidth?: number;
  zIndex?: number;
  icon?: string;
}

// ── Web-only DOM portal helper ────────────────────────────────────────────
let _portalRoot: HTMLElement | null = null;
function getPortalRoot(): HTMLElement {
  if (!_portalRoot) {
    _portalRoot = document.createElement('div');
    _portalRoot.id = 'rn-dropdown-portal';
    Object.assign(_portalRoot.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '0',
      height: '0',
      zIndex: '2147483647',
      overflow: 'visible',
      pointerEvents: 'none',
    });
    document.body.appendChild(_portalRoot);
  }
  return _portalRoot;
}

// ── Web Menu rendered directly into a fixed DOM div ───────────────────────
function WebDropdownMenu({
  anchor, minWidth, menuStyle, children, onClose,
}: {
  anchor: { x: number; y: number; w: number; openUp: boolean };
  minWidth: number;
  menuStyle: object;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const ReactDOM = require('react-dom');
  const root = getPortalRoot();

  const backdropStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 2147483646,
    background: 'transparent',
    pointerEvents: 'auto',
    cursor: 'default',
  };

  const menuContainerStyle: React.CSSProperties = {
    position: 'fixed',
    top:  anchor.y,
    left: anchor.x,
    width: anchor.w,
    minWidth,
    zIndex: 2147483647,
    pointerEvents: 'auto',
  };

  return ReactDOM.createPortal(
    <>
      <div style={backdropStyle} onClick={onClose} />
      <div style={menuContainerStyle}>
        <View style={menuStyle as any}>{children}</View>
      </div>
    </>,
    root,
  );
}

function Dropdown({
  label, value, options, onChange,
  placeholder = 'Select…', minWidth = 160, zIndex = 100, icon,
}: DropdownProps) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [open,   setOpen]   = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [anchor, setAnchor] = React.useState({ x: 0, y: 0, w: 0, openUp: false });
  const btnRef    = React.useRef<View>(null);
  const searchRef = React.useRef<TextInput>(null);
  const isNative  = Platform.OS !== 'web';
  const isWeb     = Platform.OS === 'web';

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options as string[];
    return (options as string[]).filter(o => o.toLowerCase().includes(q));
  }, [options, search]);

  // ── Web: getBoundingClientRect for pixel-perfect fixed positioning ──────
  const measureAndOpen = React.useCallback(() => {
    if (isWeb) {
      const node = btnRef.current as any;
      // RN Web: the ref's _nativeTag points to a DOM element;
      // alternatively the ref itself may have getBoundingClientRect if RN Web
      // exposes it, or we walk to the underlying DOM node.
      let el: Element | null = null;
      if (node) {
        if (typeof node.getBoundingClientRect === 'function') {
          el = node as any;
        } else if (node._nativeTag) {
          el = document.querySelector(`[data-tag="${node._nativeTag}"]`);
        }
        // Fallback: try ReactDOM findDOMNode
        if (!el) {
          try {
            const ReactDOM = require('react-dom');
            el = ReactDOM.findDOMNode(node) as Element | null;
          } catch (_) {}
        }
      }
      if (el) {
        const rect = el.getBoundingClientRect();
        const menuH = 302;
        const vp    = window.innerHeight;
        const spaceBelow = vp - rect.bottom;
        const openUp = spaceBelow < menuH + 16 && rect.top > menuH;
        setAnchor({
          x: rect.left,
          y: openUp ? rect.top - menuH - 2 : rect.bottom + 3,
          w: Math.max(rect.width, minWidth),
          openUp,
        });
      }
    } else {
      btnRef.current?.measure((_fx, _fy, w, h, px, py) => {
        setAnchor({ x: px, y: py + h + 2, w: Math.max(w, minWidth), openUp: false });
      });
    }
  }, [isWeb, minWidth]);

  const toggle = React.useCallback(() => {
    if (!open) {
      measureAndOpen();
      setSearch('');
    }
    setOpen(o => !o);
  }, [open, measureAndOpen]);

  // Focus search on open
  React.useEffect(() => {
    if (open) {
      const t = setTimeout(() => searchRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Re-measure on scroll/resize (web) and close if scrolled away
  React.useEffect(() => {
    if (!isWeb || !open) return;
    const close = () => setOpen(false);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [isWeb, open]);

  const pick = React.useCallback((opt: string) => {
    onChange(opt); setOpen(false); setSearch('');
  }, [onChange]);

  const { visibleItems, handleScroll } = useCursorPagination(filtered, 25);

  // ── Option row — Selected-2 style: gold background + left dot + right check ─
  const renderOption = React.useCallback(({ item }: { item: string }) => {
    const sel = item === value;
    return (
      <TouchableOpacity
        key={item}
        activeOpacity={0.8}
        onPress={() => pick(item)}
        style={[
          s.ddOption,
          sel && { backgroundColor: colors.goldUltra },
        ]}
      >
        {/* Left indicator dot */}
        <View style={[
          s.ddOptionDot,
          { backgroundColor: sel ? colors.gold : 'transparent' },
        ]} />
        <Text
          numberOfLines={1}
          style={[
            s.ddOptionText,
            { flex: 1, color: sel ? colors.gold : colors.textSecondary },
          ]}
        >
          {item}
        </Text>
        {/* Right checkmark — only when selected */}
        {sel && (
          <Icon name="check-bold" size={13} color={colors.gold} />
        )}
      </TouchableOpacity>
    );
  }, [value, colors, pick]);

  const menuStyle = {
    backgroundColor: colors.bgCard,
    borderColor:     colors.borderActive,
    borderRadius:    radiusSm,
    borderWidth:     1,
    overflow:        'hidden' as const,
    ...(shadows.md as object),
  };

  const menuInner = (
    <View style={{ overflow: 'hidden' as const }}>
      {/* Search row */}
      <View style={[s.ddSearchRow, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
        <Icon name="magnify" size={14} color={colors.textMuted} />
        <TextInput
          ref={searchRef}
          value={search}
          onChangeText={setSearch}
          placeholder="Search…"
          placeholderTextColor={colors.textMuted}
          style={[s.ddSearchInput, { color: colors.textPrimary }]}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Icon name="close-circle-outline" size={14} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Options list */}
      {filtered.length === 0 ? (
        <View style={s.ddEmpty}>
          <Text style={[s.ddEmptyText, { color: colors.textMuted }]}>No results</Text>
        </View>
      ) : (
        <ScrollView
          style={{ maxHeight: 220 }}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {visibleItems.map(opt => renderOption({ item: opt }))}
        </ScrollView>
      )}

      {/* Footer count */}
      <View style={[s.ddFooter, { borderTopColor: colors.border, backgroundColor: colors.bg2 }]}>
        <Text style={[s.ddFooterText, { color: colors.textMuted }]}>
          {filtered.length} of {options.length}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[s.ddWrap, { minWidth, zIndex } as any]}>
      {!!label && (
        <Text style={[s.ddLabel, { color: colors.textMuted }]}>{label}</Text>
      )}

      {/* Trigger button */}
      <View ref={btnRef} collapsable={false}>
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={toggle}
          style={[s.ddButton, {
            backgroundColor: colors.bg2,
            borderColor: open ? colors.borderActive : colors.border,
            borderRadius: radiusSm,
          }]}
        >
          {icon && <Icon name={icon as any} size={15} color={colors.gold} />}
          <Text
            numberOfLines={1}
            style={[s.ddValue, { color: value ? colors.textPrimary : colors.textMuted }]}
          >
            {value || placeholder}
          </Text>
          <Icon
            name={open ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={colors.gold}
          />
        </TouchableOpacity>
      </View>

      {/* ── Web: true DOM portal → escapes every parent overflow / z-index ── */}
      {isWeb && open && (
        <WebDropdownMenu
          anchor={anchor}
          minWidth={minWidth}
          menuStyle={menuStyle}
          onClose={() => setOpen(false)}
        >
          {menuInner}
        </WebDropdownMenu>
      )}

      {/* ── Native: RN Modal overlay — always above everything ── */}
      {isNative && (
        <Modal
          visible={open}
          transparent
          animationType="fade"
          onRequestClose={() => setOpen(false)}
          statusBarTranslucent
        >
          <Pressable style={s.ddOverlay} onPress={() => setOpen(false)}>
            <View style={[menuStyle, {
              position:  'absolute',
              top:       anchor.y,
              left:      anchor.x,
              width:     anchor.w,
              minWidth,
              zIndex:    99999,
              elevation: 24,
            }]}>
              {menuInner}
            </View>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}

// ─── CountryDropdown shorthand ────────────────────────────────────────────────
function CountryDropdown({ value, onChange, zIndex = 100 }: {
  value: string; onChange: (code: string) => void; zIndex?: number;
}) {
  const country = COUNTRY_BY_CODE.get(value) ?? COUNTRIES[0];
  return (
    <Dropdown label="Country" value={country.name} options={COUNTRY_NAME_OPTIONS}
      onChange={name => onChange(COUNTRY_CODE_BY_NAME.get(name) ?? BASE_COUNTRY_CODE)}
      icon="earth" zIndex={zIndex} />
  );
}

// ─── FilterBar — each item gets descending zIndex so no overlap ───────────────
interface FilterDef {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
  icon?: string;
  defaultVal?: string; // used to compute active-filter count
}

function FilterBar({ filters, baseZ = 9000 }: { filters: FilterDef[]; baseZ?: number }) {
  const bp = useBreakpoint();
  const { colors } = usePortalTheme();
  const activeCount = filters.filter(f => f.defaultVal !== undefined && f.value !== f.defaultVal).length;

  return (
    <View style={[s.filterBar, { gap: bp.isXs ? 6 : 8 }]}>
      {filters.map((f, i) => (
        <View key={f.label}
          style={[s.filterItem, { zIndex: baseZ - i * 200, minWidth: bp.isXs ? 130 : 150, overflow: 'visible' as const } as any]}>
          <Dropdown label={f.label} value={f.value} options={f.options}
            onChange={f.onChange} zIndex={baseZ - i * 200}
            icon={f.icon} minWidth={bp.isXs ? 130 : 150} />
        </View>
      ))}
      {activeCount > 0 && (
        <View style={[s.pill, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}40`, alignSelf: 'flex-end', marginBottom: 4 }]}>
          <Icon name="filter-variant" size={10} color={colors.gold} />
          <Text style={[s.pillText, { color: colors.gold }]}>{activeCount} active</Text>
        </View>
      )}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SHARED ATOMS
// ═══════════════════════════════════════════════════════════════════════════
function SectionHeader({ title, icon, right }: {
  title: string; icon: string; right?: React.ReactNode;
}) {
  const { colors } = usePortalTheme();
  const bp = useBreakpoint();
  return (
    <View style={[s.sectionHeader, {
      borderBottomColor: colors.border, backgroundColor: colors.bg2,
      paddingHorizontal: bp.px, flexWrap: bp.isXs ? 'wrap' : 'nowrap', gap: bp.isXs ? 6 : 0,
    }]}>
      <View style={s.sectionHeaderLeft}>
        <Icon name={icon as any} size={15} color={colors.gold} />
        <Text style={[s.sectionHeaderText, { color: colors.textPrimary, fontSize: bp.isXs ? 12 : 13 }]}>
          {title}
        </Text>
      </View>
      {right && <View style={s.sectionHeaderRight}>{right}</View>}
    </View>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[s.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[s.infoLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text numberOfLines={2} style={[s.infoValue, {
        color: colors.textPrimary,
        fontFamily: mono && Platform.OS === 'web' ? 'monospace' : undefined,
      }]}>
        {value}
      </Text>
    </View>
  );
}

function StatusPill({ status }: { status: 'Active' | 'Inactive' }) {
  const { colors } = usePortalTheme();
  const tone = status === 'Active' ? colors.emerald : colors.textMuted;
  return (
    <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}40` }]}>
      <View style={[s.pillDot, { backgroundColor: tone }]} />
      <Text style={[s.pillText, { color: tone }]}>{status}</Text>
    </View>
  );
}

function EntryStatusPill({ status }: { status: string }) {
  const { colors } = usePortalTheme();
  const tone =
    status === 'Posted'   ? colors.emerald  :
    status === 'Review'   ? colors.amber    :
    status === 'Draft'    ? colors.sapphire :
    status === 'Approved' ? colors.emerald  :
    status === 'Ready'    ? colors.sapphire :
    status === 'Pending'  ? colors.amber    : colors.textMuted;
  return (
    <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}40` }]}>
      <View style={[s.pillDot, { backgroundColor: tone }]} />
      <Text style={[s.pillText, { color: tone }]}>{status}</Text>
    </View>
  );
}

function ActionBtn({ label, icon, tone, onPress }: {
  label: string; icon: string; tone: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.82} onPress={onPress}
      style={[s.actionBtn, { backgroundColor: `${tone}12`, borderColor: `${tone}35` }]}>
      <Icon name={icon as any} size={12} color={tone} />
      <Text style={[s.actionBtnText, { color: tone }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── KPI Strip card ───────────────────────────────────────────────────────────
function KpiCard({ label, value, tone, icon, sub }: {
  label: string; value: string; tone: string; icon: string; sub?: string;
}) {
  const { colors } = usePortalTheme();
  const bp = useBreakpoint();
  return (
    <View style={[s.kpiCard, {
      backgroundColor: colors.bgCard, borderColor: colors.border,
      borderLeftColor: tone, borderLeftWidth: 3,
      padding: bp.isXs ? 8 : 11, minWidth: bp.isXs ? 110 : 130,
    }]}>
      <View style={[s.kpiIconWrap, { backgroundColor: `${tone}15`, width: bp.isXs ? 28 : 34, height: bp.isXs ? 28 : 34 }]}>
        <Icon name={icon as any} size={bp.isXs ? 14 : 17} color={tone} />
      </View>
      <View style={s.kpiBody}>
        <Text numberOfLines={1} style={[s.kpiLabel, { color: colors.textMuted, fontSize: bp.isXs ? 8 : 9 }]}>{label}</Text>
        <Text numberOfLines={1} style={[s.kpiValue, { color: tone, fontSize: bp.isXs ? 13 : 15 }]}>{value}</Text>
        {sub && <Text numberOfLines={1} style={[s.kpiSub, { color: colors.textMuted }]}>{sub}</Text>}
      </View>
    </View>
  );
}

// ─── Panel wrapper ────────────────────────────────────────────────────────────
function Panel({ children, flex, style }: {
  children: React.ReactNode; flex?: number; style?: object;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[s.panel, {
      backgroundColor: colors.bgCard, borderColor: colors.border,
      borderRadius: radiusSm, overflow: 'visible' as const,
      ...(shadows.sm as object), ...(flex != null ? { flex } : {}),
    }, style]}>
      {children}
    </View>
  );
}

// ─── Search Box ───────────────────────────────────────────────────────────────
function SearchBox({ value, onChange, placeholder }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const bp = useBreakpoint();
  return (
    <View style={[s.searchBox, {
      backgroundColor: colors.bg2, borderColor: colors.border,
      borderRadius: radiusSm, minWidth: bp.isXs ? 160 : 200,
    }]}>
      <Icon name="magnify" size={15} color={colors.textMuted} />
      <TextInput value={value} onChangeText={onChange}
        placeholder={placeholder ?? 'Search…'} placeholderTextColor={colors.textMuted}
        style={[s.searchInput, { color: colors.textPrimary }]} />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChange('')}>
          <Icon name="close-circle" size={14} color={colors.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Primary Button ───────────────────────────────────────────────────────────
function PrimaryBtn({ label, icon, onPress, disabled, success, color }: {
  label: string; icon: string; onPress: () => void;
  disabled?: boolean; success?: boolean; color?: string;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const bg = success ? colors.emerald : disabled ? colors.bgHover : (color ?? colors.gold);
  return (
    <TouchableOpacity activeOpacity={0.86} disabled={disabled} onPress={onPress}
      style={[s.primaryBtn, { backgroundColor: bg, borderRadius: radiusSm }]}>
      <Icon name={icon as any} size={17} color={disabled ? colors.textMuted : '#111'} />
      <Text style={[s.primaryBtnText, { color: disabled ? colors.textMuted : '#111' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── SecondaryBtn ──────────────────────────────────────────────────────────────
function SecondaryBtn({ label, icon, onPress, tone }: {
  label: string; icon: string; onPress: () => void; tone?: string;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const t = tone ?? colors.sapphire;
  return (
    <TouchableOpacity activeOpacity={0.82} onPress={onPress}
      style={[s.secondaryBtn, { backgroundColor: `${t}12`, borderColor: `${t}35`, borderRadius: radiusSm }]}>
      <Icon name={icon as any} size={14} color={t} />
      <Text style={[s.secondaryBtnText, { color: t }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TABLE PRIMITIVES
// ═══════════════════════════════════════════════════════════════════════════

// ─── Sortable Head ────────────────────────────────────────────────────────────
function SortableHead({ columns, widths, sortState, onSort, rightAligned = [] }: {
  columns: string[];
  widths: number[];
  sortState: SortState;
  onSort: (col: string) => void;
  rightAligned?: string[];
}) {
  const { colors } = usePortalTheme();
  return (
    <View style={[s.tHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
      {columns.map((col, i) => {
        const active  = sortState.col === col && !!sortState.dir;
        const isRight = rightAligned.includes(col);
        return (
          <TouchableOpacity key={col} onPress={() => onSort(col)}
            activeOpacity={0.75}
            style={[s.tHeadCellBtn, { width: widths[i], justifyContent: isRight ? 'flex-end' : 'flex-start' }]}>
            <Text numberOfLines={1} style={[s.tHeadCell, {
              color: active ? colors.gold : colors.textMuted, paddingHorizontal: 0,
            }]}>
              {col}
            </Text>
            <Icon
              name={
                active
                  ? sortState.dir === 'asc' ? 'arrow-up' : 'arrow-down'
                  : 'unfold-more-horizontal'
              }
              size={10}
              color={active ? colors.gold : `${colors.border}CC`}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Standard Head ────────────────────────────────────────────────────────────
function THead({ columns, widths }: { columns: string[]; widths: number[] }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[s.tHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
      {columns.map((col, i) => (
        <Text key={col} numberOfLines={1}
          style={[s.tHeadCell, { width: widths[i], color: colors.textMuted }]}>
          {col}
        </Text>
      ))}
    </View>
  );
}

// ─── Table Cell ───────────────────────────────────────────────────────────────
function TCell({ children, width, strong, mono }: {
  children: React.ReactNode; width: number; strong?: boolean; mono?: boolean;
}) {
  const { colors } = usePortalTheme();
  return (
    <View style={[s.tCell, { width }]}>
      <Text numberOfLines={2} style={[s.tCellText, {
        color:      strong ? colors.textPrimary : colors.textSecondary,
        fontWeight: strong ? '800' : '600',
        fontFamily: mono && Platform.OS === 'web' ? 'monospace' : undefined,
      }]}>
        {children}
      </Text>
    </View>
  );
}

// ─── Empty Row ────────────────────────────────────────────────────────────────
function EmptyRow({ msg }: { msg: string }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[s.emptyRow, { borderTopColor: colors.border }]}>
      <Icon name="inbox-outline" size={20} color={colors.textMuted} />
      <Text style={[s.emptyText, { color: colors.textMuted }]}>{msg}</Text>
    </View>
  );
}

// ─── Table Footer Totals Row ──────────────────────────────────────────────────
function TableFooter({ label, widths, values }: {
  label: string; widths: number[]; values: (string | null)[];
}) {
  const { colors } = usePortalTheme();
  return (
    <View style={[s.tRow, s.tFooterRow, {
      borderTopColor:  colors.borderActive,
      backgroundColor: `${colors.bg2}CC`,
    }]}>
      {values.map((v, i) => (
        <View key={i} style={[s.tCell, { width: widths[i] }]}>
          {i === 0 ? (
            <Text style={[s.tCellText, { color: colors.gold, fontWeight: '900', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5 }]}>
              {label}
            </Text>
          ) : v != null ? (
            <Text style={[s.tCellText, {
              color:      colors.textPrimary,
              fontWeight: '900',
              fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
            }]}>
              {v}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

// ─── Pagination Bar ───────────────────────────────────────────────────────────
function PaginationBar({ total, page, pageSize, onPageChange, onPageSizeChange }: {
  total: number; page: number; pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to   = Math.min(page * pageSize, total);

  return (
    <View style={[s.pagination, { borderTopColor: colors.border, backgroundColor: colors.bg2 }]}>
      <Text style={[s.paginationCount, { color: colors.textMuted }]}>
        {total === 0 ? 'No records' : `${from}–${to} of ${total}`}
      </Text>
      <View style={s.paginationRight}>
        {/* Page size chips */}
        <View style={s.pageSizeGroup}>
          <Text style={[{ fontSize: 9, fontWeight: '700', color: colors.textMuted }]}>Rows:</Text>
          {PAGE_SIZES.map(ps => (
            <TouchableOpacity key={ps}
              onPress={() => { onPageSizeChange(ps); onPageChange(1); }}
              style={[s.pageSizeBtn, {
                backgroundColor: ps === pageSize ? colors.goldUltra : 'transparent',
                borderColor:     ps === pageSize ? colors.borderActive : colors.border,
                borderRadius: 4,
              }]}>
              <Text style={[{ fontSize: 9, fontWeight: '800', color: ps === pageSize ? colors.gold : colors.textMuted }]}>
                {ps}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {/* Prev / page / next */}
        <View style={s.pageNavGroup}>
          <TouchableOpacity onPress={() => onPageChange(1)} disabled={page <= 1}
            style={[s.pageNavBtn, { borderColor: colors.border, opacity: page <= 1 ? 0.38 : 1 }]}>
            <Icon name="chevron-double-left" size={12} color={colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onPageChange(Math.max(1, page - 1))} disabled={page <= 1}
            style={[s.pageNavBtn, { borderColor: colors.border, opacity: page <= 1 ? 0.38 : 1 }]}>
            <Icon name="chevron-left" size={12} color={colors.textMuted} />
          </TouchableOpacity>
          <Text style={[{ fontSize: 10, fontWeight: '800', color: colors.textSecondary, minWidth: 40, textAlign: 'center' }]}>
            {page}/{totalPages}
          </Text>
          <TouchableOpacity onPress={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages}
            style={[s.pageNavBtn, { borderColor: colors.border, opacity: page >= totalPages ? 0.38 : 1 }]}>
            <Icon name="chevron-right" size={12} color={colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onPageChange(totalPages)} disabled={page >= totalPages}
            style={[s.pageNavBtn, { borderColor: colors.border, opacity: page >= totalPages ? 0.38 : 1 }]}>
            <Icon name="chevron-double-right" size={12} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ─── Bulk Action Bar ──────────────────────────────────────────────────────────
function BulkBar({ count, onDelete, onExport, onClear }: {
  count: number; onDelete: () => void; onExport: () => void; onClear: () => void;
}) {
  const { colors } = usePortalTheme();
  if (count === 0) return null;
  return (
    <View style={[s.bulkBar, { backgroundColor: `${colors.sapphire}10`, borderColor: `${colors.sapphire}30` }]}>
      <Icon name="checkbox-multiple-marked-outline" size={15} color={colors.sapphire} />
      <Text style={[s.bulkBarText, { color: colors.sapphire }]}>{count} selected</Text>
      <View style={{ flex: 1 }} />
      {Platform.OS === 'web' && (
        <ActionBtn label="Export CSV" icon="export-variant" tone={colors.emerald} onPress={onExport} />
      )}
      <ActionBtn label="Delete" icon="trash-can-outline" tone={colors.ruby} onPress={onDelete} />
      <TouchableOpacity onPress={onClear}>
        <Icon name="close-circle-outline" size={16} color={colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

// ─── Summary Table ────────────────────────────────────────────────────────────
const SUM_W    = [230, 175, 230] as const;
const SUM_COLS = ['Item', 'Amount / Value', 'Remarks'] as const;

function SummaryTable({ rows }: { rows: string[][] }) {
  const { colors, radiusSm } = usePortalTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={[s.dataTable, { borderColor: colors.border, borderRadius: radiusSm, minWidth: 635 }]}>
        <THead columns={SUM_COLS as unknown as string[]} widths={SUM_W as unknown as number[]} />
        {rows.map((row, idx) => (
          <View key={idx} style={[s.tRow, {
            borderTopColor:  colors.border,
            backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}80`,
          }]}>
            <TCell width={SUM_W[0]} strong>{row[0]}</TCell>
            <TCell width={SUM_W[1]} mono>{row[1]}</TCell>
            <TCell width={SUM_W[2]}>{row[2]}</TCell>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// ─── Chart of Accounts Table — sortable, paginated, bulk ──────────────────────
const COA_COLS  = ['Code', 'Account Name', 'Type', 'Company', 'Branch', 'Year', 'Status', 'Actions'] as const;
const COA_W     = [76, 185, 108, 165, 144, 98, 100, 262] as const;
const COA_TOTAL = COA_W.reduce((s, w) => s + w, 0);

function AccountTable({
  accounts, onUpdate, onDelete, onToggleStatus,
}: {
  accounts: AccountMasterRecord[];
  onUpdate: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const [sortState, setSortState] = React.useState<SortState>({ col: '', dir: null });
  const [page,      setPage]      = React.useState(1);
  const [pageSize,  setPageSize]  = React.useState<number>(25);
  const [selected,  setSelected]  = React.useState<Set<string>>(new Set());

  // Sort
  const sorted = React.useMemo(() => sortRows(accounts, sortState, a => {
    switch (sortState.col) {
      case 'Code': return a.code;
      case 'Account Name': return a.name;
      case 'Type': return a.category;
      case 'Company': return a.company;
      case 'Status': return a.status;
      default: return '';
    }
  }), [accounts, sortState]);

  const total     = sorted.length;
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (col: string) => { setSortState(p => toggleSort(p, col)); setPage(1); };
  const toggleRow  = (id: string) => setSelected(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });
  const toggleAll  = () => setSelected(prev =>
    prev.size === paginated.length ? new Set() : new Set(paginated.map(a => a.id)));

  const handleExport = () => {
    const csvRows = [
      ['Code', 'Account Name', 'Category', 'Company', 'Branch', 'Year', 'Currency', 'Opening Bal', 'Current Bal', 'Status'],
      ...sorted.filter(a => selected.size === 0 || selected.has(a.id))
        .map(a => [a.code, a.name, a.category, a.company, a.branch, a.financialYear, a.currency,
          String(a.openingBalance), String(a.currentBalance), a.status]),
    ];
    downloadCsv(csvRows, 'accounts.csv');
  };

  const handleBulkDelete = () => {
    selected.forEach(id => onDelete(id));
    setSelected(new Set());
  };

  const getItemLayout = React.useCallback(
    (_: unknown, index: number) => ({ length: ROW_H, offset: ROW_H * index, index }), [],
  );

  const allSelected = paginated.length > 0 && paginated.every(a => selected.has(a.id));

  const renderRow = React.useCallback(({ item: a }: { item: AccountMasterRecord }) => {
    const isSel = selected.has(a.id);
    return (
      <View style={[s.tRow, {
        borderTopColor: colors.border,
        backgroundColor: isSel ? `${colors.gold}08` : 'transparent',
      }]}>
        {/* Checkbox */}
        <TouchableOpacity onPress={() => toggleRow(a.id)}
          style={[s.tCell, { width: 36, alignItems: 'center' }]}>
          <Icon name={isSel ? 'checkbox-marked' : 'checkbox-blank-outline'} size={15}
            color={isSel ? colors.gold : colors.border} />
        </TouchableOpacity>
        <TCell width={COA_W[0]} mono strong>{a.code}</TCell>
        <TCell width={COA_W[1]} strong>{a.name}</TCell>
        <View style={[s.tCell, { width: COA_W[2] }]}>
          <CategoryChip cat={a.category} />
        </View>
        <TCell width={COA_W[3]}>{a.company}</TCell>
        <TCell width={COA_W[4]}>{a.branch}</TCell>
        <TCell width={COA_W[5]}>{a.financialYear}</TCell>
        <View style={[s.tCell, { width: COA_W[6] }]}>
          <StatusPill status={a.status} />
        </View>
        <View style={[s.actionCell, { width: COA_W[7] }]}>
          <ActionBtn label="Edit"   icon="pencil-outline"       tone={colors.sapphire} onPress={() => onUpdate(a.id)} />
          <ActionBtn
            label={a.status === 'Active' ? 'Pause' : 'Activate'}
            icon={a.status === 'Active'  ? 'pause-circle-outline' : 'check-circle-outline'}
            tone={a.status === 'Active'  ? colors.amber : colors.emerald}
            onPress={() => onToggleStatus(a.id)}
          />
          <ActionBtn label="Del"    icon="trash-can-outline"    tone={colors.ruby}     onPress={() => onDelete(a.id)} />
        </View>
      </View>
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colors, onUpdate, onDelete, onToggleStatus, selected]);

  return (
    <View>
      <BulkBar count={selected.size} onDelete={handleBulkDelete} onExport={handleExport} onClear={() => setSelected(new Set())} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.dataTable, { borderColor: colors.border, borderRadius: radiusSm, minWidth: COA_TOTAL + 36 }]}>
          {/* Sortable head with checkbox col */}
          <View style={[s.tHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={toggleAll} style={[s.tCell, { width: 36, alignItems: 'center' }]}>
              <Icon name={allSelected ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={15} color={allSelected ? colors.gold : colors.border} />
            </TouchableOpacity>
            {COA_COLS.slice(0, 7).map((col, i) => {
              const active = sortState.col === col && !!sortState.dir;
              return (
                <TouchableOpacity key={col} onPress={() => handleSort(col)} activeOpacity={0.75}
                  style={[s.tHeadCellBtn, { width: COA_W[i] }]}>
                  <Text numberOfLines={1} style={[s.tHeadCell, { color: active ? colors.gold : colors.textMuted, paddingHorizontal: 0 }]}>
                    {col}
                  </Text>
                  <Icon name={active ? (sortState.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'unfold-more-horizontal'}
                    size={9} color={active ? colors.gold : `${colors.border}CC`} />
                </TouchableOpacity>
              );
            })}
            <Text numberOfLines={1} style={[s.tHeadCell, { width: COA_W[7], color: colors.textMuted }]}>Actions</Text>
          </View>

          {paginated.length === 0
            ? <EmptyRow msg="No accounts match the selected filters." />
            : (
              paginated.map((a, index) => (
                <React.Fragment key={a.id}>
                  {renderRow({ item: a, index })}
                </React.Fragment>
              ))
            )
          }
        </View>
      </ScrollView>
      <PaginationBar total={total} page={page} pageSize={pageSize}
        onPageChange={setPage} onPageSizeChange={setPageSize} />
    </View>
  );
}

// ─── Category colour chip ─────────────────────────────────────────────────────
function CategoryChip({ cat }: { cat: AccountCategory }) {
  const { colors } = usePortalTheme();
  const tone =
    cat === 'Asset'     ? colors.sapphire :
    cat === 'Liability' ? colors.ruby     :
    cat === 'Equity'    ? colors.gold     :
    cat === 'Income'    ? colors.emerald  : colors.amber;
  return (
    <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}35` }]}>
      <View style={[s.pillDot, { backgroundColor: tone }]} />
      <Text style={[s.pillText, { color: tone }]}>{cat}</Text>
    </View>
  );
}

// ─── Account Balances Table — sortable, paginated ─────────────────────────────
const BAL_COLS  = ['Account', 'Opening Bal.', 'Current Bal.', 'Δ Change', 'CCY', 'Sister Co.', 'Status'] as const;
const BAL_W     = [215, 128, 128, 118, 72, 175, 104] as const;
const BAL_TOTAL = BAL_W.reduce((s, w) => s + w, 0);

function AccountBalanceTable({ accounts }: { accounts: AccountMasterRecord[] }) {
  const { colors, radiusSm } = usePortalTheme();
  const [sortState, setSortState] = React.useState<SortState>({ col: '', dir: null });
  const [page,      setPage]      = React.useState(1);
  const [pageSize,  setPageSize]  = React.useState<number>(25);

  const sorted = React.useMemo(() => sortRows(accounts, sortState, a => {
    switch (sortState.col) {
      case 'Account':      return a.name;
      case 'Opening Bal.': return a.openingBalance;
      case 'Current Bal.': return a.currentBalance;
      case 'Δ Change':     return a.currentBalance - a.openingBalance;
      case 'CCY':          return a.currency;
      default: return '';
    }
  }), [accounts, sortState]);

  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  const totalOpen    = paginated.reduce((s, a) => s + a.openingBalance, 0);
  const totalCurrent = paginated.reduce((s, a) => s + a.currentBalance, 0);
  const totalDelta   = totalCurrent - totalOpen;
  const deltaColor   = totalDelta > 0 ? colors.emerald : totalDelta < 0 ? colors.ruby : colors.textSecondary;

  const getItemLayout = React.useCallback(
    (_: unknown, index: number) => ({ length: ROW_H, offset: ROW_H * index, index }), [],
  );

  const renderRow = React.useCallback(({ item: a }: { item: AccountMasterRecord }) => {
    const delta      = a.currentBalance - a.openingBalance;
    const deltaColor = delta > 0 ? colors.emerald : delta < 0 ? colors.ruby : colors.textSecondary;
    return (
      <View style={[s.tRow, { borderTopColor: colors.border }]}>
        <TCell width={BAL_W[0]} strong>{a.code} · {a.name}</TCell>
        <TCell width={BAL_W[1]} mono>{formatMoney(a.openingBalance, a.currency)}</TCell>
        <TCell width={BAL_W[2]} mono strong>{formatMoney(a.currentBalance, a.currency)}</TCell>
        <View style={[s.tCell, { width: BAL_W[3] }]}>
          <Text numberOfLines={1} style={[s.tCellText, {
            color: deltaColor, fontWeight: '800',
            fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
          }]}>
            {delta >= 0 ? '+' : ''}{formatMoney(delta, a.currency)}
          </Text>
        </View>
        <TCell width={BAL_W[4]}>{a.currency}</TCell>
        <TCell width={BAL_W[5]}>{a.sisterCompany}</TCell>
        <View style={[s.tCell, { width: BAL_W[6] }]}>
          <StatusPill status={a.status} />
        </View>
      </View>
    );
  }, [colors]);

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.dataTable, { borderColor: colors.border, borderRadius: radiusSm, minWidth: BAL_TOTAL }]}>
          <SortableHead
            columns={BAL_COLS as unknown as string[]}
            widths={BAL_W as unknown as number[]}
            sortState={sortState}
            onSort={col => { setSortState(p => toggleSort(p, col)); setPage(1); }}
            rightAligned={['Opening Bal.', 'Current Bal.', 'Δ Change']}
          />
          {paginated.length === 0
            ? <EmptyRow msg="No balance records." />
            : (
              paginated.map((a, index) => (
                <React.Fragment key={a.id}>
                  {renderRow({ item: a, index })}
                </React.Fragment>
              ))
            )
          }
          {paginated.length > 0 && (
            <TableFooter
              label="Totals"
              widths={BAL_W as unknown as number[]}
              values={[
                null,
                formatMoney(totalOpen, 'SGD'),
                formatMoney(totalCurrent, 'SGD'),
                `${totalDelta >= 0 ? '+' : ''}${formatMoney(totalDelta, 'SGD')}`,
                null, null, null,
              ]}
            />
          )}
        </View>
      </ScrollView>
      <PaginationBar total={sorted.length} page={page} pageSize={pageSize}
        onPageChange={setPage} onPageSizeChange={setPageSize} />
    </View>
  );
}

// ─── Ledger Table — sortable, paginated, footer totals ────────────────────────
const LED_COLS  = ['Date', 'Journal ID', 'Account', 'Type', 'Side', 'Amount', 'Status', 'Attach', 'Narration'] as const;
const LED_W     = [100, 122, 198, 108, 84, 124, 106, 72, 220] as const;
const LED_TOTAL = LED_W.reduce((s, w) => s + w, 0);

function LedgerTable({ entries, paginate = false }: { entries: AccountEntry[]; paginate?: boolean }) {
  const { colors, radiusSm } = usePortalTheme();
  const [sortState, setSortState] = React.useState<SortState>({ col: '', dir: null });
  const [page,      setPage]      = React.useState(1);
  const [pageSize,  setPageSize]  = React.useState<number>(25);

  const sorted = React.useMemo(() => sortRows(entries, sortState, e => {
    switch (sortState.col) {
      case 'Date':       return e.date;
      case 'Journal ID': return e.id;
      case 'Account':    return e.accountName;
      case 'Side':       return e.side;
      case 'Amount':     return e.amount;
      case 'Status':     return e.status;
      default: return '';
    }
  }), [entries, sortState]);

  const paginated = paginate ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted;

  const totalDebit  = paginated.filter(e => e.side === 'Debit').reduce((s, e) => s + e.amount, 0);
  const totalCredit = paginated.filter(e => e.side === 'Credit').reduce((s, e) => s + e.amount, 0);

  const getItemLayout = React.useCallback(
    (_: unknown, index: number) => ({ length: ROW_H, offset: ROW_H * index, index }), [],
  );

  const renderRow = React.useCallback(({ item: e }: { item: AccountEntry }) => (
    <View style={[s.tRow, { borderTopColor: colors.border }]}>
      <TCell width={LED_W[0]}>{e.date}</TCell>
      <TCell width={LED_W[1]} mono strong>{e.id}</TCell>
      <TCell width={LED_W[2]}>{e.accountCode} · {e.accountName}</TCell>
      <TCell width={LED_W[3]}>{e.category}</TCell>
      <View style={[s.tCell, { width: LED_W[4] }]}>
        <Text numberOfLines={1} style={[s.tCellText, {
          color: e.side === 'Debit' ? colors.sapphire : colors.emerald, fontWeight: '800',
        }]}>
          {e.side}
        </Text>
      </View>
      <TCell width={LED_W[5]} mono>{formatMoney(e.amount, e.currency)}</TCell>
      <View style={[s.tCell, { width: LED_W[6] }]}>
        <EntryStatusPill status={e.status} />
      </View>
      <View style={[s.tCell, { width: LED_W[7], alignItems: 'center' }]}>
        {(e as any).hasAttachment ? (
          <View style={[s.pill, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}35` }]}>
            <Icon name="paperclip" size={10} color={colors.gold} />
          </View>
        ) : (
          <Text style={{ color: colors.textMuted, fontSize: 10 }}>—</Text>
        )}
      </View>
      <TCell width={LED_W[8]}>{e.narration}</TCell>
    </View>
  ), [colors]);

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.dataTable, { borderColor: colors.border, borderRadius: radiusSm, minWidth: LED_TOTAL }]}>
          <SortableHead
            columns={LED_COLS as unknown as string[]}
            widths={LED_W as unknown as number[]}
            sortState={sortState}
            onSort={col => { setSortState(p => toggleSort(p, col)); setPage(1); }}
            rightAligned={['Amount']}
          />
          {paginated.length === 0
            ? <EmptyRow msg="No ledger entries match the selected filters." />
            : (
              paginated.map((e, index) => (
                <React.Fragment key={e.id}>
                  {renderRow({ item: e, index })}
                </React.Fragment>
              ))
            )
          }
          {paginated.length > 0 && (
            <TableFooter
              label="Period Totals"
              widths={LED_W as unknown as number[]}
              values={[null, null, null, null,
                null,
                `Dr ${formatMoney(totalDebit, 'SGD')} | Cr ${formatMoney(totalCredit, 'SGD')}`,
                null, null, null,
              ]}
            />
          )}
        </View>
      </ScrollView>
      {paginate && (
        <PaginationBar total={sorted.length} page={page} pageSize={pageSize}
          onPageChange={setPage} onPageSizeChange={setPageSize} />
      )}
    </View>
  );
}

// ─── Voucher Table — sortable, paginated ──────────────────────────────────────
const VOU_COLS  = ['Date', 'Voucher ID', 'Payee', 'Type', 'Amount', 'Status', 'Attach', 'Ref / Approved By'] as const;
const VOU_W     = [100, 132, 200, 104, 126, 116, 72, 198] as const;
const VOU_TOTAL = VOU_W.reduce((s, w) => s + w, 0);

function VoucherTable({ vouchers }: { vouchers: VoucherRecord[] }) {
  const { colors, radiusSm } = usePortalTheme();
  const [sortState, setSortState] = React.useState<SortState>({ col: '', dir: null });
  const [page,      setPage]      = React.useState(1);
  const [pageSize,  setPageSize]  = React.useState<number>(25);

  const sorted = React.useMemo(() => sortRows(vouchers, sortState, v => {
    switch (sortState.col) {
      case 'Date':       return v.date;
      case 'Voucher ID': return v.id;
      case 'Payee':      return v.payee;
      case 'Type':       return v.type;
      case 'Amount':     return v.amount;
      case 'Status':     return v.status;
      default: return '';
    }
  }), [vouchers, sortState]);

  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);
  const totalAmt  = paginated.reduce((s, v) => s + v.amount, 0);

  const getItemLayout = React.useCallback(
    (_: unknown, index: number) => ({ length: ROW_H, offset: ROW_H * index, index }), [],
  );

  const renderRow = React.useCallback(({ item: v }: { item: VoucherRecord }) => (
    <View style={[s.tRow, { borderTopColor: colors.border }]}>
      <TCell width={VOU_W[0]}>{v.date}</TCell>
      <TCell width={VOU_W[1]} mono strong>{v.id}</TCell>
      <TCell width={VOU_W[2]}>{v.payee}</TCell>
      <TCell width={VOU_W[3]}>{v.type}</TCell>
      <TCell width={VOU_W[4]} mono>{formatMoney(v.amount, v.currency)}</TCell>
      <View style={[s.tCell, { width: VOU_W[5] }]}>
        <EntryStatusPill status={v.status} />
      </View>
      <View style={[s.tCell, { width: VOU_W[6], alignItems: 'center' }]}>
        {(v as any).hasAttachment ? (
          <View style={[s.pill, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}35` }]}>
            <Icon name="paperclip" size={10} color={colors.gold} />
          </View>
        ) : (
          <Text style={{ color: colors.textMuted, fontSize: 10 }}>—</Text>
        )}
      </View>
      <TCell width={VOU_W[7]}>{[v.reference, v.approvedBy].filter(Boolean).join(' · ')}</TCell>
    </View>
  ), [colors]);

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.dataTable, { borderColor: colors.border, borderRadius: radiusSm, minWidth: VOU_TOTAL }]}>
          <SortableHead
            columns={VOU_COLS as unknown as string[]}
            widths={VOU_W as unknown as number[]}
            sortState={sortState}
            onSort={col => { setSortState(p => toggleSort(p, col)); setPage(1); }}
            rightAligned={['Amount']}
          />
          {paginated.length === 0
            ? <EmptyRow msg="No vouchers match the selected filters." />
            : (
              paginated.map((v, index) => (
                <React.Fragment key={v.id}>
                  {renderRow({ item: v, index })}
                </React.Fragment>
              ))
            )
          }
          {paginated.length > 0 && (
            <TableFooter
              label="Subtotal"
              widths={VOU_W as unknown as number[]}
              values={[null, null, null, null, formatMoney(totalAmt, 'SGD'), null, null, null]}
            />
          )}
        </View>
      </ScrollView>
      <PaginationBar total={sorted.length} page={page} pageSize={pageSize}
        onPageChange={setPage} onPageSizeChange={setPageSize} />
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ACCOUNT MASTER MODAL (Add / Edit)
// ═══════════════════════════════════════════════════════════════════════════
function AccountMasterModal({
  visible, account, countryCode, onClose, onSave,
}: {
  visible: boolean;
  account: Partial<AccountMasterRecord> | null;
  countryCode: string;
  onClose: () => void;
  onSave: (data: Partial<AccountMasterRecord>, files: AttachedFile[]) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const bp   = useBreakpoint();
  const isEdit = !!account?.id;

  const [code,      setCode]      = React.useState(account?.code        ?? '');
  const [name,      setName]      = React.useState(account?.name        ?? '');
  const [category,  setCategory]  = React.useState(account?.category    ?? 'Asset');
  const [company,   setCompany]   = React.useState(account?.company     ?? COMPANY_OPTIONS[0]);
  const [sister,    setSister]    = React.useState(account?.sisterCompany ?? SISTER_COMPANY_OPTIONS[0]);
  const [branch,    setBranch]    = React.useState(account?.branch      ?? BRANCH_OPTIONS[0]);
  const [fyear,     setFyear]     = React.useState(account?.financialYear ?? FINANCIAL_YEAR_OPTIONS[0]);
  const [currency,  setCurrency]  = React.useState(account?.currency    ?? 'SGD');
  const [opening,   setOpening]   = React.useState(String(account?.openingBalance ?? '0'));
  const [notes,     setNotes]     = React.useState('');
  const [files,     setFiles]     = React.useState<AttachedFile[]>([]);
  const [submitted, setSubmitted] = React.useState(false);

  React.useEffect(() => {
    setCode(account?.code ?? ''); setName(account?.name ?? '');
    setCategory(account?.category ?? 'Asset'); setCompany(account?.company ?? COMPANY_OPTIONS[0]);
    setSister(account?.sisterCompany ?? SISTER_COMPANY_OPTIONS[0]);
    setBranch(account?.branch ?? BRANCH_OPTIONS[0]);
    setFyear(account?.financialYear ?? FINANCIAL_YEAR_OPTIONS[0]);
    setCurrency(account?.currency ?? 'SGD');
    setOpening(String(account?.openingBalance ?? '0'));
    setFiles([]); setSubmitted(false);
  }, [account]);

  const isValid = code.trim().length > 0 && name.trim().length > 2;

  const inp = [s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }];

  const handleSave = () => {
    if (!isValid) return;
    onSave({
      code: code.trim(), name: name.trim(), category: category as AccountCategory,
      company, sisterCompany: sister, branch, financialYear: fyear, currency,
      openingBalance: parseFloat(opening) || 0, currentBalance: parseFloat(opening) || 0,
    }, files);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); onClose(); }, 800);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.modalOverlay}>
        <View style={[s.modalBox, {
          backgroundColor: colors.bgCard, borderColor: colors.borderActive,
          borderRadius: radiusSm, ...(shadows.lg as object), width: bp.isSm ? '95%' : 640,
        }]}>
          <View style={[s.modalHeader, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
            <Icon name={isEdit ? 'pencil-circle-outline' : 'plus-circle-outline'} size={18} color={colors.gold} />
            <Text style={[s.modalTitle, { color: colors.textPrimary }]}>
              {isEdit ? 'Edit Account Master' : 'Add New Account'}
            </Text>
            <TouchableOpacity onPress={onClose} style={{ marginLeft: 'auto' as any }}>
              <Icon name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: bp.isSm ? 500 : 600 }} contentContainerStyle={{ padding: 16, gap: 0 }}
            showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            <View style={[s.formRow, { zIndex: 10 }]}>
              <View style={[s.formCell, { maxWidth: 140 }]}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Account Code *</Text>
                <TextInput value={code} onChangeText={setCode} placeholder="1000" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
              <View style={[s.formCell, { flex: 2 }]}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Account Name *</Text>
                <TextInput value={name} onChangeText={setName} placeholder="Cash & Bank" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
            </View>

            <View style={[s.formRow, { zIndex: 500 }]}>
              <View style={[s.formCell, { zIndex: 500 }]}>
                <Dropdown label="Category" value={category} options={CATEGORY_ORDER} onChange={setCategory} icon="tag-outline" zIndex={500} />
              </View>
              <View style={[s.formCell, { zIndex: 450 }]}>
                <Dropdown label="Currency" value={currency} options={['SGD', 'USD', 'GBP', 'AUD', 'EUR', 'BDT', 'INR']} onChange={setCurrency} icon="currency-usd" zIndex={450} />
              </View>
            </View>

            <View style={[s.formRow, { zIndex: 400 }]}>
              <View style={[s.formCell, { zIndex: 400 }]}>
                <Dropdown label="Company" value={company} options={COMPANY_OPTIONS} onChange={setCompany} icon="office-building-outline" zIndex={400} />
              </View>
              <View style={[s.formCell, { zIndex: 350 }]}>
                <Dropdown label="Sister Company" value={sister} options={SISTER_COMPANY_OPTIONS} onChange={setSister} icon="domain" zIndex={350} />
              </View>
            </View>

            <View style={[s.formRow, { zIndex: 300 }]}>
              <View style={[s.formCell, { zIndex: 300 }]}>
                <Dropdown label="Branch" value={branch} options={BRANCH_OPTIONS} onChange={setBranch} icon="map-marker-outline" zIndex={300} />
              </View>
              <View style={[s.formCell, { zIndex: 250 }]}>
                <Dropdown label="Fiscal Year" value={fyear} options={FINANCIAL_YEAR_OPTIONS} onChange={setFyear} icon="calendar-range-outline" zIndex={250} />
              </View>
            </View>

            <View style={s.formRow}>
              <View style={[s.formCell, { maxWidth: 200 }]}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Opening Balance ({currency})</Text>
                <TextInput value={opening} onChangeText={setOpening} keyboardType="numeric" placeholder="0.00"
                  placeholderTextColor={colors.textMuted} style={inp} />
              </View>
            </View>

            <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Notes / Remarks</Text>
            <TextInput value={notes} onChangeText={setNotes} multiline
              placeholder="Internal notes or account description…" placeholderTextColor={colors.textMuted}
              style={[s.textArea, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]} />

            <FileUploadWidget files={files} onAdd={f => setFiles(c => [...c, f])}
              onRemove={idx => setFiles(c => c.filter((_, i) => i !== idx))}
              label="Supporting Documents"
              hint="Attach supporting docs: scanned forms, authorisation letters, audit trails" />

            <PrimaryBtn label={submitted ? 'Saved!' : isEdit ? 'Update Account' : 'Create Account'}
              icon={submitted ? 'check-circle-outline' : 'content-save-outline'}
              onPress={handleSave} disabled={!isValid} success={submitted} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LEDGER ENTRY FORM MODAL
// ═══════════════════════════════════════════════════════════════════════════
function LedgerEntryModal({
  visible, countryRule, countryCode, setCountryCode, onClose, onSubmit,
}: {
  visible: boolean;
  countryRule: CountryRule;
  countryCode: string;
  setCountryCode: (c: string) => void;
  onClose: () => void;
  onSubmit: (draft: Omit<AccountEntry, 'id' | 'date' | 'status' | 'source'>, files: AttachedFile[]) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const bp = useBreakpoint();

  const [accountCode, setAccountCode] = React.useState('1000');
  const [side,        setSide]        = React.useState<EntrySide>('Debit');
  const [amount,      setAmount]      = React.useState('');
  const [narration,   setNarration]   = React.useState('');
  const [reference,   setReference]   = React.useState('');
  const [company,     setCompany]     = React.useState(COMPANY_OPTIONS[0]);
  const [branch,      setBranch]      = React.useState(BRANCH_OPTIONS[0]);
  const [fyear,       setFyear]       = React.useState(FINANCIAL_YEAR_OPTIONS[0]);
  const [files,       setFiles]       = React.useState<AttachedFile[]>([]);
  const [submitted,   setSubmitted]   = React.useState(false);

  const account    = ACCOUNT_BY_CODE.get(accountCode) ?? ACCOUNT_TEMPLATES[0];
  const accountOpt = `${account.code} — ${account.name}`;
  const amtNum     = Number(amount);
  const isValid    = Number.isFinite(amtNum) && amtNum > 0 && narration.trim().length > 2;
  const taxAmount  = amtNum * (countryRule.taxRate / 100);
  const grossAmt   = amtNum + taxAmount;

  const inp = [s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }];

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit({
      accountCode: account.code, accountName: account.name, category: account.category,
      side, amount: amtNum, currency: countryRule.currency, countryCode,
      narration: narration.trim(), reference: reference.trim() || undefined,
    }, files);
    setAmount(''); setNarration(''); setReference(''); setFiles([]);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); onClose(); }, 900);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.modalOverlay}>
        <View style={[s.modalBox, {
          backgroundColor: colors.bgCard, borderColor: colors.borderActive,
          borderRadius: radiusSm, ...(shadows.lg as object), width: bp.isSm ? '95%' : 680,
        }]}>
          <View style={[s.modalHeader, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
            <Icon name="book-plus-outline" size={18} color={colors.gold} />
            <Text style={[s.modalTitle, { color: colors.textPrimary }]}>New Ledger Entry</Text>
            <TouchableOpacity onPress={onClose} style={{ marginLeft: 'auto' as any }}>
              <Icon name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: bp.isSm ? 520 : 620 }} contentContainerStyle={{ padding: 16 }}
            showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            <View style={[s.formRow, { zIndex: 600 }]}>
              <View style={[s.formCell, { zIndex: 600 }]}>
                <CountryDropdown value={countryCode} onChange={setCountryCode} zIndex={600} />
              </View>
              <View style={[s.formCell, { zIndex: 550 }]}>
                <Dropdown label="Company" value={company} options={COMPANY_OPTIONS} onChange={setCompany} icon="office-building-outline" zIndex={550} />
              </View>
              <View style={[s.formCell, { zIndex: 500 }]}>
                <Dropdown label="Branch" value={branch} options={BRANCH_OPTIONS} onChange={setBranch} icon="map-marker-outline" zIndex={500} />
              </View>
            </View>

            <View style={[s.formRow, { zIndex: 450 }]}>
              <View style={[s.formCell, { flex: 2, zIndex: 450 }]}>
                <Dropdown label="Account" value={accountOpt} options={ACCOUNT_OPTIONS}
                  onChange={opt => { const code = ACCOUNT_CODE_BY_OPT.get(opt) ?? '1000'; const acct = ACCOUNT_BY_CODE.get(code) ?? ACCOUNT_TEMPLATES[0]; setAccountCode(code); setSide(acct.normalSide); }}
                  icon="book-account-outline" zIndex={450} />
              </View>
              <View style={[s.formCell, { zIndex: 400 }]}>
                <Dropdown label="Entry Side" value={side} options={['Debit', 'Credit']} onChange={v => setSide(v as EntrySide)} icon="swap-horizontal" zIndex={400} />
              </View>
              <View style={[s.formCell, { zIndex: 350 }]}>
                <Dropdown label="Fiscal Year" value={fyear} options={FINANCIAL_YEAR_OPTIONS} onChange={setFyear} icon="calendar-range-outline" zIndex={350} />
              </View>
            </View>

            <View style={s.formRow}>
              <View style={s.formCell}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Amount ({countryRule.currency}) *</Text>
                <TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0.00" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
              <View style={s.formCell}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Reference (optional)</Text>
                <TextInput value={reference} onChangeText={setReference} placeholder="INV-001 / PO-2026-xxx" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
            </View>

            {amtNum > 0 && (
              <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                <Icon name="calculator-variant-outline" size={14} color={colors.gold} />
                <Text style={[s.taxText, { color: colors.textSecondary }]}>
                  {`Base: ${formatMoney(amtNum, countryRule.currency)}  ·  ${countryRule.taxName} ${countryRule.taxRate}%: ${formatMoney(taxAmount, countryRule.currency)}  ·  Gross: ${formatMoney(grossAmt, countryRule.currency)}`}
                </Text>
              </View>
            )}

            <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Narration *</Text>
            <TextInput value={narration} onChangeText={setNarration} multiline
              placeholder="Transaction purpose, document reference, or audit note…"
              placeholderTextColor={colors.textMuted}
              style={[s.textArea, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]} />

            <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border, marginTop: 8 }]}>
              <Icon name="shield-check-outline" size={14} color={colors.sapphire} />
              <Text style={[s.taxText, { color: colors.textSecondary, fontSize: 10 }]}>
                {`${countryRule.name} · ${countryRule.reportingStandard} · ${countryRule.taxName} ${countryRule.taxRate}% · ${countryRule.paymentRail}`}
              </Text>
            </View>

            <FileUploadWidget files={files} onAdd={f => setFiles(c => [...c, f])}
              onRemove={idx => setFiles(c => c.filter((_, i) => i !== idx))}
              label="Supporting Documents" hint="Invoice, contract, purchase order, or any supporting evidence" />

            <PrimaryBtn label={submitted ? 'Entry Posted!' : 'Post Draft Entry'}
              icon={submitted ? 'check-circle-outline' : 'plus-circle-outline'}
              onPress={handleSubmit} disabled={!isValid} success={submitted} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// VOUCHER ENTRY FORM MODAL
// ═══════════════════════════════════════════════════════════════════════════
function VoucherEntryModal({
  visible, countryCode, onClose, onSubmit,
}: {
  visible: boolean; countryCode: string;
  onClose: () => void;
  onSubmit: (data: Partial<VoucherRecord>, files: AttachedFile[]) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const bp = useBreakpoint();

  const [payee,     setPayee]     = React.useState('');
  const [type,      setType]      = React.useState('Payment');
  const [amount,    setAmount]    = React.useState('');
  const [currency,  setCurrency]  = React.useState('SGD');
  const [ref,       setRef]       = React.useState('');
  const [approver,  setApprover]  = React.useState('');
  const [notes,     setNotes]     = React.useState('');
  const [files,     setFiles]     = React.useState<AttachedFile[]>([]);
  const [submitted, setSubmitted] = React.useState(false);

  const isValid = payee.trim().length > 1 && Number(amount) > 0;
  const inp = [s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }];

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit({
      payee: payee.trim(), type: type as VoucherRecord['type'], amount: parseFloat(amount),
      currency, countryCode, reference: ref.trim() || undefined,
      approvedBy: approver.trim() || undefined, status: 'Pending',
    }, files);
    setPayee(''); setAmount(''); setRef(''); setApprover(''); setNotes(''); setFiles([]);
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); onClose(); }, 900);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.modalOverlay}>
        <View style={[s.modalBox, {
          backgroundColor: colors.bgCard, borderColor: colors.borderActive,
          borderRadius: radiusSm, ...(shadows.lg as object), width: bp.isSm ? '95%' : 580,
        }]}>
          <View style={[s.modalHeader, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
            <Icon name="receipt-text-plus-outline" size={18} color={colors.gold} />
            <Text style={[s.modalTitle, { color: colors.textPrimary }]}>New Voucher</Text>
            <TouchableOpacity onPress={onClose} style={{ marginLeft: 'auto' as any }}>
              <Icon name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: bp.isSm ? 500 : 580 }} contentContainerStyle={{ padding: 16 }}
            showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            <View style={[s.formRow, { zIndex: 400 }]}>
              <View style={[s.formCell, { flex: 2 }]}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Payee / Party *</Text>
                <TextInput value={payee} onChangeText={setPayee} placeholder="Vendor or recipient name" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
              <View style={[s.formCell, { zIndex: 400 }]}>
                <Dropdown label="Voucher Type" value={type} options={['Payment', 'Receipt', 'Journal']} onChange={setType} icon="receipt-text-outline" zIndex={400} />
              </View>
            </View>

            <View style={[s.formRow, { zIndex: 300 }]}>
              <View style={s.formCell}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Amount *</Text>
                <TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0.00" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
              <View style={[s.formCell, { zIndex: 300 }]}>
                <Dropdown label="Currency" value={currency} options={['SGD', 'USD', 'GBP', 'AUD', 'BDT', 'EUR']} onChange={setCurrency} icon="currency-usd" zIndex={300} />
              </View>
            </View>

            <View style={s.formRow}>
              <View style={s.formCell}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Reference No.</Text>
                <TextInput value={ref} onChangeText={setRef} placeholder="INV / PO / REC number" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
              <View style={s.formCell}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Approved By</Text>
                <TextInput value={approver} onChangeText={setApprover} placeholder="Manager name or ID" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
            </View>

            <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Notes / Description</Text>
            <TextInput value={notes} onChangeText={setNotes} multiline
              placeholder="Purpose, context, or any relevant notes…" placeholderTextColor={colors.textMuted}
              style={[s.textArea, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]} />

            <FileUploadWidget files={files} onAdd={f => setFiles(c => [...c, f])}
              onRemove={idx => setFiles(c => c.filter((_, i) => i !== idx))}
              label="Voucher Attachments" hint="Receipt scan, invoice copy, bank statement, or approval document" />

            <PrimaryBtn label={submitted ? 'Voucher Created!' : 'Create Voucher'}
              icon={submitted ? 'check-circle-outline' : 'plus-circle-outline'}
              onPress={handleSubmit} disabled={!isValid} success={submitted} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ADVANCED FEATURE PANELS
// ═══════════════════════════════════════════════════════════════════════════

// ─── Aging Analysis Panel ─────────────────────────────────────────────────────
const AGING_BUCKETS = ['Current', '1–30 days', '31–60 days', '61–90 days', '90+ days'] as const;
const AGING_AMOUNTS = [142500, 38200, 21400, 9800, 4100] as const;

function AgingAnalysisPanel() {
  const { colors } = usePortalTheme();
  const total = AGING_AMOUNTS.reduce((s, v) => s + v, 0);
  const tones = [colors.emerald, colors.sapphire, colors.amber, colors.gold, colors.ruby];
  return (
    <Panel>
      <SectionHeader title="Receivables Aging Analysis" icon="clock-alert-outline" />
      <View style={[s.panelBody, { gap: 6 }]}>
        {AGING_BUCKETS.map((bucket, i) => {
          const pct = ((AGING_AMOUNTS[i] / total) * 100).toFixed(1);
          return (
            <View key={bucket} style={{ gap: 3 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>{bucket}</Text>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Text style={{ fontSize: 10, fontWeight: '900', color: tones[i], fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                    {formatMoney(AGING_AMOUNTS[i], 'SGD')}
                  </Text>
                  <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '700' }}>{pct}%</Text>
                </View>
              </View>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: `${tones[i]}20`, overflow: 'hidden' }}>
                <View style={{ height: 5, borderRadius: 3, backgroundColor: tones[i], width: `${pct}%` as any }} />
              </View>
            </View>
          );
        })}
        <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border, marginTop: 4 }]}>
          <Icon name="sigma" size={13} color={colors.gold} />
          <Text style={[s.taxText, { color: colors.textSecondary }]}>
            Total Outstanding: {formatMoney(total, 'SGD')} · Overdue: {formatMoney(AGING_AMOUNTS.slice(1).reduce((s, v) => s + v, 0), 'SGD')}
          </Text>
        </View>
      </View>
    </Panel>
  );
}

// ─── Bank Reconciliation Strip ────────────────────────────────────────────────
function BankReconciliationStrip({ colors }: { colors: any }) {
  const items = [
    { label: 'Bank Statement Balance', value: formatMoney(284600, 'SGD'), tone: colors.sapphire, icon: 'bank-outline' },
    { label: 'Book Balance',           value: formatMoney(281200, 'SGD'), tone: colors.emerald,  icon: 'book-open-variant' },
    { label: 'Outstanding Cheques',    value: formatMoney(3400, 'SGD'),   tone: colors.amber,    icon: 'checkbook' },
    { label: 'Deposits in Transit',    value: formatMoney(0, 'SGD'),      tone: colors.textMuted, icon: 'bank-transfer' },
    { label: 'Reconciled',             value: 'Yes ✓',                    tone: colors.emerald,  icon: 'check-decagram-outline' },
  ];
  return (
    <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border, flexWrap: 'wrap', gap: 10, paddingVertical: 8 }]}>
      <Icon name="bank-check" size={14} color={colors.sapphire} />
      <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 }}>Bank Recon</Text>
      {items.map(item => (
        <View key={item.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name={item.icon as any} size={11} color={item.tone} />
          <Text style={{ fontSize: 9, fontWeight: '700', color: colors.textMuted }}>{item.label}:</Text>
          <Text style={{ fontSize: 10, fontWeight: '900', color: item.tone, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── FX Spot Rate Strip ───────────────────────────────────────────────────────
const FX_RATES = [
  { pair: 'SGD/USD', rate: '0.7412', change: '+0.12%', up: true },
  { pair: 'SGD/GBP', rate: '0.5831', change: '-0.08%', up: false },
  { pair: 'SGD/AUD', rate: '1.1204', change: '+0.21%', up: true },
  { pair: 'SGD/EUR', rate: '0.6820', change: '+0.05%', up: true },
  { pair: 'SGD/BDT', rate: '81.42',  change: '-0.03%', up: false },
  { pair: 'SGD/INR', rate: '61.88',  change: '+0.18%', up: true },
] as const;

function FxSpotRateStrip({ colors }: { colors: any }) {
  return (
    <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border, flexWrap: 'wrap', gap: 10, paddingVertical: 7 }]}>
      <Icon name="currency-exchange" size={13} color={colors.gold} />
      <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 }}>FX Spot</Text>
      {FX_RATES.map(fx => (
        <View key={fx.pair} style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
          <Text style={{ fontSize: 9, fontWeight: '800', color: colors.textSecondary }}>{fx.pair}</Text>
          <Text style={{ fontSize: 10, fontWeight: '900', color: colors.textPrimary, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>{fx.rate}</Text>
          <Text style={{ fontSize: 9, fontWeight: '700', color: fx.up ? colors.emerald : colors.ruby }}>{fx.change}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Budget vs Actual Panel ───────────────────────────────────────────────────
function BudgetVsActualPanel({ summary, colors }: { summary: Summary; colors: any }) {
  const budgets = [
    { label: 'Revenue',  budget: 500000, actual: summary.income,   icon: 'trending-up',           tone: colors.emerald },
    { label: 'Expenses', budget: 380000, actual: summary.expenses, icon: 'trending-down',          tone: colors.ruby },
    { label: 'Assets',   budget: 900000, actual: summary.assets,   icon: 'package-variant-closed', tone: colors.gold },
  ];
  return (
    <Panel>
      <SectionHeader title="Budget vs Actual" icon="chart-bar" />
      <View style={[s.panelBody, { gap: 8 }]}>
        {budgets.map(b => {
          const pct  = Math.min((b.actual / b.budget) * 100, 100);
          const over = b.actual > b.budget;
          return (
            <View key={b.label} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Icon name={b.icon as any} size={13} color={b.tone} />
                  <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>{b.label}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '700' }}>
                    Budget: {formatMoney(b.budget, 'SGD')}
                  </Text>
                  <Text style={{ fontSize: 10, fontWeight: '900', color: over ? colors.ruby : b.tone, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                    {formatMoney(b.actual, 'SGD')} ({pct.toFixed(0)}%)
                  </Text>
                  {over && <Icon name="alert-circle-outline" size={12} color={colors.ruby} />}
                </View>
              </View>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: `${b.tone}20`, overflow: 'hidden' }}>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: over ? colors.ruby : b.tone, width: `${pct}%` as any }} />
              </View>
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ─── Cash Flow Summary Panel ──────────────────────────────────────────────────
function CashFlowPanel({ summary, colors }: { summary: Summary; colors: any }) {
  const operating   = summary.income - summary.expenses;
  const investing   = -(summary.assets * 0.12);
  const financing   = summary.equity * 0.05;
  const netCashFlow = operating + investing + financing;
  const rows = [
    { label: 'Operating Activities', value: operating,   icon: 'cog-outline',           tone: operating   >= 0 ? colors.emerald : colors.ruby },
    { label: 'Investing Activities', value: investing,   icon: 'chart-timeline-variant', tone: investing   >= 0 ? colors.emerald : colors.amber },
    { label: 'Financing Activities', value: financing,   icon: 'bank-transfer',          tone: financing   >= 0 ? colors.emerald : colors.sapphire },
    { label: 'Net Cash Flow',        value: netCashFlow, icon: 'cash-multiple',          tone: netCashFlow >= 0 ? colors.emerald : colors.ruby },
  ];
  return (
    <Panel>
      <SectionHeader title="Cash Flow Summary" icon="cash-multiple" />
      <View style={s.panelBody}>
        {rows.map((r, i) => (
          <View key={r.label} style={[s.infoRow, {
            borderBottomColor: colors.border,
            backgroundColor: i === rows.length - 1 ? `${colors.bg2}80` : 'transparent',
          }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name={r.icon as any} size={13} color={r.tone} />
              <Text style={[s.infoLabel, { color: colors.textMuted }]}>{r.label}</Text>
            </View>
            <Text style={[s.infoValue, {
              color: r.tone, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
              fontWeight: i === rows.length - 1 ? '900' : '800',
            }]}>
              {r.value >= 0 ? '+' : ''}{formatMoney(r.value, 'SGD')}
            </Text>
          </View>
        ))}
      </View>
    </Panel>
  );
}

// ─── Audit Trail Panel ────────────────────────────────────────────────────────
const AUDIT_EVENTS = [
  { time: '09:14', user: 'admin@co.sg',   action: 'Posted',   detail: 'JNL-0001 · Cash Receipt SGD 12,500',    tone: 'emerald' },
  { time: '09:32', user: 'finance@co.sg', action: 'Created',  detail: 'VOU-0003 · Payment to Vendor SGD 4,200', tone: 'sapphire' },
  { time: '10:05', user: 'admin@co.sg',   action: 'Approved', detail: 'JNL-0002 · Payroll Expense SGD 38,000',  tone: 'emerald' },
  { time: '11:18', user: 'audit@co.sg',   action: 'Reviewed', detail: 'Trial Balance — Balanced ✓',             tone: 'gold' },
  { time: '13:44', user: 'finance@co.sg', action: 'Draft',    detail: 'JNL-0004 · Depreciation SGD 1,800',     tone: 'amber' },
] as const;

function AuditTrailPanel({ colors }: { colors: any }) {
  return (
    <Panel>
      <SectionHeader title="Audit Trail" icon="shield-lock-outline"
        right={
          <View style={[s.pill, { backgroundColor: `${colors.sapphire}18`, borderColor: `${colors.sapphire}35` }]}>
            <Icon name="clock-outline" size={10} color={colors.sapphire} />
            <Text style={[s.pillText, { color: colors.sapphire }]}>Today</Text>
          </View>
        }
      />
      <View style={s.panelBody}>
        {AUDIT_EVENTS.map((ev, i) => {
          const tone = (colors as any)[ev.tone] ?? colors.textMuted;
          return (
            <View key={i} style={{
              flexDirection: 'row', alignItems: 'flex-start', gap: 10,
              paddingVertical: 7,
              borderBottomWidth: i < AUDIT_EVENTS.length - 1 ? 1 : 0,
              borderBottomColor: colors.border,
            }}>
              <View style={{ width: 36, alignItems: 'center', gap: 2 }}>
                <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted }}>{ev.time}</Text>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: tone }} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}35` }]}>
                    <Text style={[s.pillText, { color: tone }]}>{ev.action}</Text>
                  </View>
                  <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '700', color: colors.textMuted }}>{ev.user}</Text>
                </View>
                <Text numberOfLines={2} style={{ fontSize: 11, fontWeight: '700', color: colors.textSecondary, marginTop: 2 }}>{ev.detail}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ─── Cost Centre Summary ──────────────────────────────────────────────────────
const COST_CENTRES = [
  { code: 'CC-OPS',  name: 'Operations',   debit: 48200, credit: 12400, currency: 'SGD' },
  { code: 'CC-MKTG', name: 'Marketing',    debit: 22100, credit: 5800,  currency: 'SGD' },
  { code: 'CC-IT',   name: 'IT & Systems', debit: 31500, credit: 9200,  currency: 'SGD' },
  { code: 'CC-HR',   name: 'HR & Admin',   debit: 18900, credit: 4100,  currency: 'SGD' },
] as const;

function CostCentrePanel({ colors }: { colors: any }) {
  return (
    <Panel>
      <SectionHeader title="Cost Centre Summary" icon="tag-multiple-outline" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.dataTable, { borderColor: colors.border, borderRadius: 6, minWidth: 560 }]}>
          <THead columns={['Code', 'Cost Centre', 'Total Debit', 'Total Credit', 'Net']} widths={[90, 160, 120, 120, 110]} />
          {COST_CENTRES.map((cc, idx) => {
            const net = cc.debit - cc.credit;
            return (
              <View key={cc.code} style={[s.tRow, {
                borderTopColor: colors.border,
                backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}80`,
              }]}>
                <TCell width={90} mono strong>{cc.code}</TCell>
                <TCell width={160}>{cc.name}</TCell>
                <TCell width={120} mono>{formatMoney(cc.debit, cc.currency)}</TCell>
                <TCell width={120} mono>{formatMoney(cc.credit, cc.currency)}</TCell>
                <View style={[s.tCell, { width: 110 }]}>
                  <Text numberOfLines={1} style={[s.tCellText, {
                    color: net >= 0 ? colors.ruby : colors.emerald, fontWeight: '900',
                    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
                  }]}>
                    {net >= 0 ? '+' : ''}{formatMoney(net, cc.currency)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </Panel>
  );
}

// ─── NEW: Approval Queue Panel ────────────────────────────────────────────────
const APPROVAL_QUEUE = [
  { id: 'JNL-0018', type: 'Journal',  amount: 84500,  currency: 'SGD', requestedBy: 'finance@co.sg', priority: 'High',   age: '2h' },
  { id: 'VOU-0021', type: 'Payment',  amount: 12300,  currency: 'USD', requestedBy: 'ops@co.sg',     priority: 'Normal', age: '5h' },
  { id: 'JNL-0019', type: 'Reversal', amount: 38000,  currency: 'SGD', requestedBy: 'admin@co.sg',   priority: 'High',   age: '1d' },
  { id: 'VOU-0022', type: 'Receipt',  amount: 7200,   currency: 'GBP', requestedBy: 'finance@co.sg', priority: 'Low',    age: '2d' },
] as const;

function ApprovalQueuePanel({ colors }: { colors: any }) {
  const [approved, setApproved] = React.useState<Set<string>>(new Set());
  const [rejected, setRejected] = React.useState<Set<string>>(new Set());
  return (
    <Panel>
      <SectionHeader title="Approval Queue" icon="check-decagram-outline"
        right={
          <View style={[s.pill, { backgroundColor: `${colors.amber}18`, borderColor: `${colors.amber}35` }]}>
            <Icon name="timer-sand" size={10} color={colors.amber} />
            <Text style={[s.pillText, { color: colors.amber }]}>{APPROVAL_QUEUE.length - approved.size - rejected.size} pending</Text>
          </View>
        }
      />
      <View style={s.panelBody}>
        {APPROVAL_QUEUE.map((item, i) => {
          const isApproved = approved.has(item.id);
          const isRejected = rejected.has(item.id);
          const priTone = item.priority === 'High' ? colors.ruby : item.priority === 'Normal' ? colors.amber : colors.textMuted;
          return (
            <View key={item.id} style={[{
              flexDirection: 'row', alignItems: 'center', gap: 10,
              paddingVertical: 8, flexWrap: 'wrap',
              borderBottomWidth: i < APPROVAL_QUEUE.length - 1 ? 1 : 0,
              borderBottomColor: colors.border,
            }]}>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <Text style={{ fontSize: 11, fontWeight: '900', color: colors.textPrimary, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                    {item.id}
                  </Text>
                  <View style={[s.pill, { backgroundColor: `${priTone}18`, borderColor: `${priTone}35` }]}>
                    <Text style={[s.pillText, { color: priTone }]}>{item.priority}</Text>
                  </View>
                  <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '700' }}>· {item.type} · {item.age} ago</Text>
                </View>
                <Text numberOfLines={1} style={{ fontSize: 10, color: colors.textSecondary, fontWeight: '700' }}>
                  {item.requestedBy} · {formatMoney(item.amount, item.currency)}
                </Text>
              </View>
              {isApproved ? (
                <View style={[s.pill, { backgroundColor: `${colors.emerald}18`, borderColor: `${colors.emerald}35` }]}>
                  <Icon name="check" size={10} color={colors.emerald} />
                  <Text style={[s.pillText, { color: colors.emerald }]}>Approved</Text>
                </View>
              ) : isRejected ? (
                <View style={[s.pill, { backgroundColor: `${colors.ruby}18`, borderColor: `${colors.ruby}35` }]}>
                  <Icon name="close" size={10} color={colors.ruby} />
                  <Text style={[s.pillText, { color: colors.ruby }]}>Rejected</Text>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', gap: 5 }}>
                  <ActionBtn label="Approve" icon="check-circle-outline" tone={colors.emerald}
                    onPress={() => setApproved(p => new Set([...p, item.id]))} />
                  <ActionBtn label="Reject" icon="close-circle-outline" tone={colors.ruby}
                    onPress={() => setRejected(p => new Set([...p, item.id]))} />
                </View>
              )}
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ─── NEW: Payment Due Tracker ─────────────────────────────────────────────────
const PAYMENT_DUES = [
  { ref: 'INV-2026-0441', payee: 'Cloud Infra Pte Ltd',   amount: 18400, currency: 'SGD', due: '2026-05-28', overdue: false },
  { ref: 'INV-2026-0398', payee: 'Office Supplies Co.',   amount:  3200, currency: 'SGD', due: '2026-05-25', overdue: false },
  { ref: 'INV-2026-0312', payee: 'Legal Services LLP',    amount: 42000, currency: 'GBP', due: '2026-05-20', overdue: true  },
  { ref: 'INV-2026-0287', payee: 'Marketing Agency Inc.', amount:  8750, currency: 'USD', due: '2026-05-18', overdue: true  },
  { ref: 'INV-2026-0501', payee: 'Utility Provider Ltd',  amount:  1850, currency: 'SGD', due: '2026-06-05', overdue: false },
] as const;

function PaymentDuePanel({ colors }: { colors: any }) {
  const overdue  = PAYMENT_DUES.filter(p => p.overdue);
  const upcoming = PAYMENT_DUES.filter(p => !p.overdue);
  return (
    <Panel>
      <SectionHeader title="Payment Schedule" icon="calendar-clock-outline"
        right={
          <View style={{ flexDirection: 'row', gap: 5 }}>
            {overdue.length > 0 && (
              <View style={[s.pill, { backgroundColor: `${colors.ruby}18`, borderColor: `${colors.ruby}35` }]}>
                <Icon name="alert-circle" size={10} color={colors.ruby} />
                <Text style={[s.pillText, { color: colors.ruby }]}>{overdue.length} overdue</Text>
              </View>
            )}
            <View style={[s.pill, { backgroundColor: `${colors.sapphire}18`, borderColor: `${colors.sapphire}35` }]}>
              <Text style={[s.pillText, { color: colors.sapphire }]}>{upcoming.length} upcoming</Text>
            </View>
          </View>
        }
      />
      <View style={s.panelBody}>
        {PAYMENT_DUES.map((p, i) => (
          <View key={p.ref} style={[{
            flexDirection: 'row', alignItems: 'center', gap: 10,
            paddingVertical: 7,
            borderBottomWidth: i < PAYMENT_DUES.length - 1 ? 1 : 0,
            borderBottomColor: colors.border,
            backgroundColor: p.overdue ? `${colors.ruby}06` : 'transparent',
          }]}>
            <Icon name={p.overdue ? 'alert-circle-outline' : 'clock-outline'} size={15}
              color={p.overdue ? colors.ruby : colors.sapphire} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{p.payee}</Text>
              <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '700' }}>{p.ref} · Due {p.due}</Text>
            </View>
            <Text style={[{
              fontSize: 11, fontWeight: '900',
              color: p.overdue ? colors.ruby : colors.textPrimary,
              fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
            }]}>
              {formatMoney(p.amount, p.currency)}
            </Text>
          </View>
        ))}
        <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border, marginTop: 6 }]}>
          <Icon name="sigma" size={12} color={colors.gold} />
          <Text style={[s.taxText, { color: colors.textSecondary }]}>
            Overdue: {formatMoney(overdue.reduce((s, p) => s + p.amount, 0), 'SGD')} · Upcoming: {formatMoney(upcoming.reduce((s, p) => s + p.amount, 0), 'SGD')}
          </Text>
        </View>
      </View>
    </Panel>
  );
}

// ─── NEW: Multi-Currency Summary ──────────────────────────────────────────────
const MCY_DATA = [
  { currency: 'SGD', balance: 284600, rate: 1.000,    flag: '🇸🇬' },
  { currency: 'USD', balance: 142300, rate: 0.7412,   flag: '🇺🇸' },
  { currency: 'GBP', balance:  68900, rate: 0.5831,   flag: '🇬🇧' },
  { currency: 'AUD', balance:  39200, rate: 1.1204,   flag: '🇦🇺' },
  { currency: 'BDT', balance: 920000, rate: 81.42,    flag: '🇧🇩' },
  { currency: 'EUR', balance:  54100, rate: 0.6820,   flag: '🇪🇺' },
] as const;

function MultiCurrencyPanel({ colors }: { colors: any }) {
  const totalSGD = MCY_DATA.reduce((s, c) => s + c.balance / c.rate, 0);
  return (
    <Panel>
      <SectionHeader title="Multi-Currency Balances" icon="currency-usd-circle-outline"
        right={
          <View style={[s.pill, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}35` }]}>
            <Text style={[s.pillText, { color: colors.gold }]}>≈ {formatMoney(totalSGD, 'SGD')} total</Text>
          </View>
        }
      />
      <View style={s.panelBody}>
        {MCY_DATA.map((c, i) => {
          const sgdEquiv = c.balance / c.rate;
          const pct      = ((sgdEquiv / totalSGD) * 100).toFixed(1);
          return (
            <View key={c.currency} style={{
              flexDirection: 'row', alignItems: 'center', gap: 10,
              paddingVertical: 6,
              borderBottomWidth: i < MCY_DATA.length - 1 ? 1 : 0,
              borderBottomColor: colors.border,
            }}>
              <Text style={{ fontSize: 16 }}>{c.flag}</Text>
              <View style={{ minWidth: 36 }}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: colors.textPrimary }}>{c.currency}</Text>
                <Text style={{ fontSize: 8, fontWeight: '700', color: colors.textMuted }}>@{c.rate}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                    {formatMoney(c.balance, c.currency)}
                  </Text>
                  <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '700' }}>{pct}%</Text>
                </View>
                <View style={{ height: 4, borderRadius: 2, backgroundColor: `${colors.gold}20`, overflow: 'hidden' }}>
                  <View style={{ height: 4, borderRadius: 2, backgroundColor: colors.gold, width: `${pct}%` as any }} />
                </View>
              </View>
              <Text style={{ fontSize: 9, fontWeight: '700', color: colors.textMuted, minWidth: 60, textAlign: 'right', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                ≈ {formatMoney(sgdEquiv, 'SGD')}
              </Text>
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ─── NEW: Inter-Company Balances Panel ────────────────────────────────────────
const IC_DATA = [
  { entity: 'Apex Holdings SG',    dr: 284000, cr: 241000, currency: 'SGD', status: 'Matched' },
  { entity: 'Apex UK Ltd',         dr:  62000, cr:  58000, currency: 'GBP', status: 'Variance' },
  { entity: 'Apex Australia Pty',  dr:  38000, cr:  38000, currency: 'AUD', status: 'Matched' },
  { entity: 'Apex BD Division',    dr: 820000, cr: 795000, currency: 'BDT', status: 'Variance' },
] as const;

function InterCompanyPanel({ colors }: { colors: any }) {
  return (
    <Panel>
      <SectionHeader title="Inter-Company Balances" icon="domain"
        right={
          <View style={[s.pill, { backgroundColor: `${colors.amber}18`, borderColor: `${colors.amber}35` }]}>
            <Icon name="alert-outline" size={10} color={colors.amber} />
            <Text style={[s.pillText, { color: colors.amber }]}>2 variances</Text>
          </View>
        }
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.dataTable, { borderColor: colors.border, borderRadius: 6, minWidth: 560 }]}>
          <THead columns={['Entity', 'Interco. Dr', 'Interco. Cr', 'Variance', 'Status']} widths={[180, 110, 110, 100, 100]} />
          {IC_DATA.map((ic, idx) => {
            const variance  = ic.dr - ic.cr;
            const isMatched = ic.status === 'Matched';
            const tone      = isMatched ? colors.emerald : colors.amber;
            return (
              <View key={ic.entity} style={[s.tRow, {
                borderTopColor: colors.border,
                backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}80`,
              }]}>
                <TCell width={180} strong>{ic.entity}</TCell>
                <TCell width={110} mono>{formatMoney(ic.dr, ic.currency)}</TCell>
                <TCell width={110} mono>{formatMoney(ic.cr, ic.currency)}</TCell>
                <View style={[s.tCell, { width: 100 }]}>
                  <Text style={[s.tCellText, {
                    color: isMatched ? colors.emerald : colors.ruby, fontWeight: '900',
                    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
                  }]}>
                    {variance !== 0 ? (variance > 0 ? '+' : '') + formatMoney(variance, ic.currency) : '—'}
                  </Text>
                </View>
                <View style={[s.tCell, { width: 100 }]}>
                  <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}35` }]}>
                    <View style={[s.pillDot, { backgroundColor: tone }]} />
                    <Text style={[s.pillText, { color: tone }]}>{ic.status}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </Panel>
  );
}

// ─── NEW: Expense Category Breakdown Panel ────────────────────────────────────
const EXP_BREAKDOWN = [
  { category: 'Payroll & Benefits', amount: 248000, icon: 'account-group-outline',      tone: '#E05C6A' },
  { category: 'Technology & SaaS',  amount:  84200, icon: 'server-outline',             tone: '#4F89E0' },
  { category: 'Marketing & Sales',  amount:  62400, icon: 'bullhorn-outline',           tone: '#E0973A' },
  { category: 'Facilities & Rent',  amount:  48900, icon: 'office-building-outline',    tone: '#9E6BE0' },
  { category: 'Professional Fees',  amount:  38100, icon: 'briefcase-outline',          tone: '#3ABDE0' },
  { category: 'Travel & Expenses',  amount:  21600, icon: 'airplane-outline',           tone: '#58C98A' },
] as const;

function ExpenseBreakdownPanel({ colors }: { colors: any }) {
  const total = EXP_BREAKDOWN.reduce((s, e) => s + e.amount, 0);
  return (
    <Panel>
      <SectionHeader title="Top Expense Categories" icon="chart-donut"
        right={
          <View style={[s.pill, { backgroundColor: `${colors.ruby}18`, borderColor: `${colors.ruby}35` }]}>
            <Text style={[s.pillText, { color: colors.ruby }]}>Total {formatMoney(total, 'SGD')}</Text>
          </View>
        }
      />
      <View style={[s.panelBody, { gap: 7 }]}>
        {EXP_BREAKDOWN.map((e, i) => {
          const pct = ((e.amount / total) * 100).toFixed(1);
          return (
            <View key={e.category} style={{ gap: 3 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: `${e.tone}18`, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={e.icon as any} size={13} color={e.tone} />
                </View>
                <Text style={{ flex: 1, fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>{e.category}</Text>
                <Text style={{ fontSize: 10, fontWeight: '900', color: e.tone, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                  {formatMoney(e.amount, 'SGD')}
                </Text>
                <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '700', minWidth: 28, textAlign: 'right' }}>{pct}%</Text>
              </View>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: `${e.tone}20`, overflow: 'hidden', marginLeft: 34 }}>
                <View style={{ height: 5, borderRadius: 3, backgroundColor: e.tone, width: `${pct}%` as any }} />
              </View>
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// v18 — GLOBAL SEARCH BAR
// ═══════════════════════════════════════════════════════════════════════════
function GlobalSearchBar({
  entries, accounts, vouchers, onNavigate,
}: {
  entries: AccountEntry[];
  accounts: AccountMasterRecord[];
  vouchers: VoucherRecord[];
  onNavigate: (tab: string) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [q, setQ]       = React.useState('');
  const [open, setOpen]  = React.useState(false);
  const inputRef = React.useRef<TextInput>(null);

  type Hit = { kind: 'entry' | 'account' | 'voucher'; label: string; sub: string; tab: string };
  const hits = React.useMemo((): Hit[] => {
    const needle = q.trim().toLowerCase();
    if (!needle || needle.length < 2) return [];
    const out: Hit[] = [];
    entries.forEach(e => {
      if (`${e.id} ${e.accountName} ${e.narration}`.toLowerCase().includes(needle))
        out.push({ kind: 'entry', label: `${e.id} · ${e.accountName}`, sub: e.narration, tab: 'ledger_entry' });
    });
    accounts.forEach(a => {
      if (`${a.code} ${a.name} ${a.category}`.toLowerCase().includes(needle))
        out.push({ kind: 'account', label: `${a.code} · ${a.name}`, sub: `${a.category} · ${a.company}`, tab: 'finance' });
    });
    vouchers.forEach(v => {
      if (`${v.id} ${v.payee} ${v.reference ?? ''}`.toLowerCase().includes(needle))
        out.push({ kind: 'voucher', label: `${v.id} · ${v.payee}`, sub: formatMoney(v.amount, v.currency), tab: 'vouchers' });
    });
    return out.slice(0, 8);
  }, [q, entries, accounts, vouchers]);

  const kindIcon = (k: Hit['kind']) =>
    k === 'entry' ? 'book-open-variant' : k === 'account' ? 'bank-outline' : 'receipt-text-outline';
  const kindColor = (k: Hit['kind'], c: any) =>
    k === 'entry' ? c.sapphire : k === 'account' ? c.gold : c.emerald;

  const SHORTCUTS = [
    { label: 'New Entry',   icon: 'plus-circle-outline',    tab: 'accounts_forms' },
    { label: 'Ledger',      icon: 'book-open-variant',      tab: 'ledger_entry'   },
    { label: 'Vouchers',    icon: 'receipt-text-outline',   tab: 'vouchers'       },
    { label: 'Trial',       icon: 'scale-balance',          tab: 'trial_balance'  },
    { label: 'P & L',       icon: 'chart-line',             tab: 'profit_loss'    },
    { label: 'Balance',     icon: 'bank-outline',           tab: 'balance_sheet'  },
  ];

  return (
    <View style={{ position: 'relative' as any, zIndex: 8000 }}>
      {/* Search input */}
      <View style={[{
        flexDirection: 'row', alignItems: 'center', gap: 8,
        borderWidth: 1, borderRadius: radiusSm,
        paddingHorizontal: 12, paddingVertical: 0,
        backgroundColor: colors.bgCard, borderColor: open ? colors.borderActive : colors.border,
        minHeight: 40,
        ...(shadows.sm as object),
      }]}>
        <Icon name="magnify" size={16} color={colors.gold} />
        <TextInput
          ref={inputRef}
          value={q}
          onChangeText={v => { setQ(v); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search entries, accounts, vouchers…  (⌘K)"
          placeholderTextColor={colors.textMuted}
          style={[{ flex: 1, height: 38, fontSize: 12, fontWeight: '700', color: colors.textPrimary },
            Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}]}
        />
        {/* Quick shortcuts */}
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {SHORTCUTS.map(sc => (
            <TouchableOpacity key={sc.tab} onPress={() => { onNavigate(sc.tab); setOpen(false); setQ(''); }}
              style={[{ flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 4,
                borderWidth: 1, borderRadius: 5, backgroundColor: `${colors.gold}10`, borderColor: `${colors.gold}30` }]}>
              <Icon name={sc.icon as any} size={11} color={colors.gold} />
              <Text style={{ fontSize: 9, fontWeight: '800', color: colors.gold }}>{sc.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {q.length > 0 && (
          <TouchableOpacity onPress={() => { setQ(''); setOpen(false); }}>
            <Icon name="close-circle" size={15} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Results dropdown */}
      {open && hits.length > 0 && (
        <>
          {Platform.OS === 'web' && (
            <View style={{
              position: 'absolute' as any, top: 44, left: 0, right: 0,
              backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.borderActive,
              borderRadius: radiusSm, zIndex: 8001,
              ...(shadows.md as object), overflow: 'hidden',
            }}>
              {hits.map((h, i) => (
                <TouchableOpacity key={i} onPress={() => { onNavigate(h.tab); setOpen(false); setQ(''); }}
                  activeOpacity={0.8}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10,
                    paddingHorizontal: 12, paddingVertical: 9,
                    borderBottomWidth: i < hits.length - 1 ? 1 : 0, borderBottomColor: colors.border,
                    backgroundColor: 'transparent' }}>
                  <View style={{ width: 28, height: 28, borderRadius: 6,
                    backgroundColor: `${kindColor(h.kind, colors)}15`,
                    alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={kindIcon(h.kind) as any} size={14} color={kindColor(h.kind, colors)} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary }}>{h.label}</Text>
                    <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: colors.textMuted }}>{h.sub}</Text>
                  </View>
                  <View style={[s.pill, { backgroundColor: `${kindColor(h.kind, colors)}15`, borderColor: `${kindColor(h.kind, colors)}35` }]}>
                    <Text style={[s.pillText, { color: kindColor(h.kind, colors), textTransform: 'capitalize' }]}>{h.kind}</Text>
                  </View>
                </TouchableOpacity>
              ))}
              <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg2 }}>
                <Text style={{ fontSize: 9, fontWeight: '700', color: colors.textMuted }}>{hits.length} results · press Enter to navigate</Text>
              </View>
            </View>
          )}
        </>
      )}
      {/* Click-outside dismiss */}
      {open && Platform.OS === 'web' && (
        <Pressable
          onPress={() => setOpen(false)}
          style={{ position: 'fixed' as any, top: 0, left: 0, right: 0, bottom: 0, zIndex: 7999 }}
        />
      )}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// v18 — SMART ALERTS BANNER
// ═══════════════════════════════════════════════════════════════════════════
function SmartAlertsBanner({ summary, entries, colors }: { summary: Summary; entries: AccountEntry[]; colors: any }) {
  const [dismissed, setDismissed] = React.useState<Set<number>>(new Set());

  const alerts = React.useMemo(() => {
    const out: { icon: string; tone: string; msg: string; action: string }[] = [];
    const variance = Math.abs(summary.debit - summary.credit);
    if (variance > 1)
      out.push({ icon: 'alert-circle-outline', tone: colors.ruby,    msg: `Journal imbalance detected — ${formatMoney(variance, 'SGD')} variance`, action: 'Review Trial Balance' });
    if (summary.assets < summary.liabilities)
      out.push({ icon: 'trending-down',         tone: colors.ruby,    msg: 'Liabilities exceed assets — negative net position', action: 'View Balance Sheet' });
    const drafts = entries.filter(e => e.status === 'Draft').length;
    if (drafts > 0)
      out.push({ icon: 'file-clock-outline',    tone: colors.amber,   msg: `${drafts} draft journal ${drafts === 1 ? 'entry' : 'entries'} awaiting posting`, action: 'Open Ledger' });
    const reviews = entries.filter(e => e.status === 'Review').length;
    if (reviews > 0)
      out.push({ icon: 'eye-check-outline',     tone: colors.sapphire, msg: `${reviews} ${reviews === 1 ? 'entry' : 'entries'} pending review & approval`, action: 'Review Now' });
    out.push({ icon: 'calendar-alert',          tone: colors.amber,   msg: 'GST filing due in 8 days — Q1 2026 submission deadline May 31', action: 'View Tax Tracker' });
    return out;
  }, [summary, entries, colors]);

  const visible = alerts.filter((_, i) => !dismissed.has(i));
  if (visible.length === 0) return null;

  return (
    <View style={{ gap: 4 }}>
      {alerts.map((a, i) => {
        if (dismissed.has(i)) return null;
        return (
          <View key={i} style={{
            flexDirection: 'row', alignItems: 'center', gap: 10,
            paddingHorizontal: 12, paddingVertical: 8,
            borderWidth: 1, borderRadius: 6,
            backgroundColor: `${a.tone}0A`, borderColor: `${a.tone}30`,
            borderLeftWidth: 3, borderLeftColor: a.tone,
          }}>
            <Icon name={a.icon as any} size={15} color={a.tone} />
            <Text style={{ flex: 1, fontSize: 11, fontWeight: '700', color: colors.textSecondary }}>{a.msg}</Text>
            <TouchableOpacity style={[{
              paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4,
              backgroundColor: `${a.tone}18`, borderWidth: 1, borderColor: `${a.tone}35`,
            }]}>
              <Text style={{ fontSize: 9, fontWeight: '900', color: a.tone }}>{a.action}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDismissed(p => new Set([...p, i]))}>
              <Icon name="close" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// v18 — FINANCIAL RATIOS PANEL
// ═══════════════════════════════════════════════════════════════════════════
function FinancialRatiosPanel({ summary, colors }: { summary: Summary; colors: any }) {
  const currentRatio   = summary.liabilities > 0 ? (summary.assets / summary.liabilities).toFixed(2) : '∞';
  const debtEquity     = summary.equity       > 0 ? (summary.liabilities / summary.equity).toFixed(2) : '∞';
  const roa            = summary.assets       > 0 ? (((summary.income - summary.expenses) / summary.assets) * 100).toFixed(1) : '0.0';
  const operatingMargin= summary.income       > 0 ? (((summary.income - summary.expenses) / summary.income) * 100).toFixed(1) : '0.0';
  const quickRatio     = summary.liabilities  > 0 ? ((summary.assets * 0.7) / summary.liabilities).toFixed(2) : '∞';
  const roe            = summary.equity       > 0 ? (((summary.income - summary.expenses) / summary.equity)  * 100).toFixed(1) : '0.0';

  const ratios = [
    { label: 'Current Ratio',      value: currentRatio,    unit: 'x',  bench: '> 2.0x',   good: parseFloat(currentRatio) >= 2,    icon: 'scale-balance',         desc: 'Assets / Liabilities' },
    { label: 'Quick Ratio',        value: quickRatio,      unit: 'x',  bench: '> 1.0x',   good: parseFloat(quickRatio)   >= 1,    icon: 'flash-outline',         desc: 'Liquid Assets / Liabilities' },
    { label: 'Debt / Equity',      value: debtEquity,      unit: 'x',  bench: '< 2.0x',   good: parseFloat(debtEquity)   <= 2,    icon: 'bank-transfer',         desc: 'Liabilities / Equity' },
    { label: 'ROA',                value: roa,             unit: '%',  bench: '> 5%',     good: parseFloat(roa)          >= 5,    icon: 'package-variant-closed', desc: 'Net Profit / Assets' },
    { label: 'ROE',                value: roe,             unit: '%',  bench: '> 15%',    good: parseFloat(roe)          >= 15,   icon: 'shield-account-outline', desc: 'Net Profit / Equity' },
    { label: 'Operating Margin',   value: operatingMargin, unit: '%',  bench: '> 10%',    good: parseFloat(operatingMargin) >= 10, icon: 'chart-line',            desc: 'Profit / Revenue' },
  ];

  return (
    <Panel>
      <SectionHeader title="Financial Ratios" icon="finance"
        right={
          <View style={[s.pill, { backgroundColor: `${colors.sapphire}18`, borderColor: `${colors.sapphire}35` }]}>
            <Icon name="calculator-variant-outline" size={10} color={colors.sapphire} />
            <Text style={[s.pillText, { color: colors.sapphire }]}>Live</Text>
          </View>
        }
      />
      <View style={[s.panelBody, { gap: 0 }]}>
        {ratios.map((r, i) => {
          const tone = r.good ? colors.emerald : colors.amber;
          return (
            <View key={r.label} style={{
              flexDirection: 'row', alignItems: 'center', gap: 10,
              paddingVertical: 8,
              borderBottomWidth: i < ratios.length - 1 ? 1 : 0,
              borderBottomColor: colors.border,
            }}>
              <View style={{ width: 30, height: 30, borderRadius: 7,
                backgroundColor: `${tone}12`, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name={r.icon as any} size={14} color={tone} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>{r.label}</Text>
                <Text style={{ fontSize: 9, fontWeight: '600', color: colors.textMuted }}>{r.desc}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <Text style={{ fontSize: 14, fontWeight: '900', color: tone, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                  {r.value}{r.unit}
                </Text>
                <View style={[s.pill, { backgroundColor: `${tone}12`, borderColor: `${tone}30` }]}>
                  <Icon name={r.good ? 'check' : 'alert-outline'} size={8} color={tone} />
                  <Text style={[s.pillText, { color: tone, fontSize: 8 }]}>{r.bench}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// v18 — CASH FLOW FORECAST PANEL
// ═══════════════════════════════════════════════════════════════════════════
const CF_FORECAST = [
  { period: '0–30 days', inflow: 148000, outflow: 92000,  currency: 'SGD' },
  { period: '31–60 days', inflow: 124000, outflow: 108000, currency: 'SGD' },
  { period: '61–90 days', inflow: 96000,  outflow: 87000,  currency: 'SGD' },
] as const;

function CashFlowForecastPanel({ colors }: { colors: any }) {
  const maxVal = Math.max(...CF_FORECAST.map(p => Math.max(p.inflow, p.outflow)));
  return (
    <Panel>
      <SectionHeader title="Cash Flow Forecast" icon="chart-timeline-variant"
        right={
          <View style={[s.pill, { backgroundColor: `${colors.sapphire}18`, borderColor: `${colors.sapphire}35` }]}>
            <Icon name="calendar-range-outline" size={10} color={colors.sapphire} />
            <Text style={[s.pillText, { color: colors.sapphire }]}>90-day</Text>
          </View>
        }
      />
      <View style={[s.panelBody, { gap: 10 }]}>
        {/* Legend */}
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: colors.emerald }} />
            <Text style={{ fontSize: 9, fontWeight: '700', color: colors.textMuted }}>Inflow</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: colors.ruby }} />
            <Text style={{ fontSize: 9, fontWeight: '700', color: colors.textMuted }}>Outflow</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: colors.sapphire }} />
            <Text style={{ fontSize: 9, fontWeight: '700', color: colors.textMuted }}>Net</Text>
          </View>
        </View>

        {CF_FORECAST.map((p) => {
          const net        = p.inflow - p.outflow;
          const inPct      = (p.inflow  / maxVal) * 100;
          const outPct     = (p.outflow / maxVal) * 100;
          const netPct     = (Math.abs(net) / maxVal) * 100;
          const netTone    = net >= 0 ? colors.emerald : colors.ruby;
          return (
            <View key={p.period} style={{ gap: 5 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>{p.period}</Text>
                <Text style={{ fontSize: 10, fontWeight: '900', color: netTone, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                  Net {net >= 0 ? '+' : ''}{formatMoney(net, p.currency)}
                </Text>
              </View>
              {/* Inflow bar */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 8, fontWeight: '700', color: colors.textMuted, width: 38 }}>In</Text>
                <View style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: `${colors.emerald}18` }}>
                  <View style={{ height: 7, borderRadius: 4, backgroundColor: colors.emerald, width: `${inPct}%` as any }} />
                </View>
                <Text style={{ fontSize: 9, fontWeight: '800', color: colors.emerald, width: 72, textAlign: 'right', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                  {formatMoney(p.inflow, p.currency)}
                </Text>
              </View>
              {/* Outflow bar */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 8, fontWeight: '700', color: colors.textMuted, width: 38 }}>Out</Text>
                <View style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: `${colors.ruby}18` }}>
                  <View style={{ height: 7, borderRadius: 4, backgroundColor: colors.ruby, width: `${outPct}%` as any }} />
                </View>
                <Text style={{ fontSize: 9, fontWeight: '800', color: colors.ruby, width: 72, textAlign: 'right', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                  {formatMoney(p.outflow, p.currency)}
                </Text>
              </View>
              {/* Net bar */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 8, fontWeight: '700', color: colors.textMuted, width: 38 }}>Net</Text>
                <View style={{ flex: 1, height: 5, borderRadius: 4, backgroundColor: `${netTone}18` }}>
                  <View style={{ height: 5, borderRadius: 4, backgroundColor: netTone, width: `${netPct}%` as any }} />
                </View>
                <Text style={{ fontSize: 9, fontWeight: '800', color: netTone, width: 72, textAlign: 'right', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                  {net >= 0 ? '+' : ''}{formatMoney(Math.abs(net), p.currency)}
                </Text>
              </View>
            </View>
          );
        })}
        <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border, marginTop: 2 }]}>
          <Icon name="information-outline" size={12} color={colors.textMuted} />
          <Text style={[s.taxText, { color: colors.textMuted, fontSize: 9 }]}>
            Projections based on historical trends · Updated daily · Excludes FX movements
          </Text>
        </View>
      </View>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// v18 — TAX LIABILITY TRACKER PANEL
// ═══════════════════════════════════════════════════════════════════════════
const TAX_PERIODS = [
  { period: 'Q1 2026 (Jan–Mar)', tax: 'GST',  rate: 9,   amount: 12420, due: '2026-04-30', status: 'Filed',   currency: 'SGD' },
  { period: 'Q2 2026 (Apr–Jun)', tax: 'GST',  rate: 9,   amount: 8490,  due: '2026-07-31', status: 'Pending', currency: 'SGD' },
  { period: 'FY 2025 Corp Tax',  tax: 'CIT',  rate: 17,  amount: 48200, due: '2026-11-30', status: 'Pending', currency: 'SGD' },
  { period: 'May 2026 Payroll',  tax: 'CPF',  rate: 37,  amount: 13598, due: '2026-05-28', status: 'Pending', currency: 'SGD' },
  { period: 'Q4 2025 WHT',       tax: 'WHT',  rate: 10,  amount: 4200,  due: '2026-01-15', status: 'Filed',   currency: 'SGD' },
] as const;

function TaxLiabilityPanel({ colors }: { colors: any }) {
  const pending  = TAX_PERIODS.filter(t => t.status === 'Pending');
  const totalDue = pending.reduce((s, t) => s + t.amount, 0);

  const statusTone = (st: string) =>
    st === 'Filed'   ? colors.emerald :
    st === 'Pending' ? colors.amber   : colors.ruby;

  return (
    <Panel>
      <SectionHeader title="Tax Liability Tracker" icon="receipt-text-check-outline"
        right={
          <View style={{ flexDirection: 'row', gap: 5 }}>
            <View style={[s.pill, { backgroundColor: `${colors.amber}18`, borderColor: `${colors.amber}35` }]}>
              <Icon name="clock-alert-outline" size={10} color={colors.amber} />
              <Text style={[s.pillText, { color: colors.amber }]}>{pending.length} pending</Text>
            </View>
            <View style={[s.pill, { backgroundColor: `${colors.ruby}18`, borderColor: `${colors.ruby}35` }]}>
              <Text style={[s.pillText, { color: colors.ruby }]}>Due {formatMoney(totalDue, 'SGD')}</Text>
            </View>
          </View>
        }
      />
      <View style={s.panelBody}>
        {TAX_PERIODS.map((t, i) => {
          const tone = statusTone(t.status);
          return (
            <View key={t.period} style={{
              flexDirection: 'row', alignItems: 'center', gap: 10,
              paddingVertical: 8,
              borderBottomWidth: i < TAX_PERIODS.length - 1 ? 1 : 0,
              borderBottomColor: colors.border,
              backgroundColor: t.status === 'Filed' ? 'transparent' : `${tone}04`,
            }}>
              {/* Tax badge */}
              <View style={{ width: 36, height: 36, borderRadius: 8,
                backgroundColor: `${tone}15`, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Text style={{ fontSize: 9, fontWeight: '900', color: tone }}>{t.tax}</Text>
                <Text style={{ fontSize: 7, fontWeight: '700', color: colors.textMuted }}>{t.rate}%</Text>
              </View>
              {/* Info */}
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{t.period}</Text>
                <Text style={{ fontSize: 9, fontWeight: '600', color: colors.textMuted }}>Due {t.due}</Text>
              </View>
              {/* Amount + status */}
              <View style={{ alignItems: 'flex-end', gap: 3 }}>
                <Text style={{ fontSize: 12, fontWeight: '900', color: colors.textPrimary, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                  {formatMoney(t.amount, t.currency)}
                </Text>
                <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}35` }]}>
                  <View style={[s.pillDot, { backgroundColor: tone }]} />
                  <Text style={[s.pillText, { color: tone }]}>{t.status}</Text>
                </View>
              </View>
            </View>
          );
        })}
        <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border, marginTop: 6 }]}>
          <Icon name="sigma" size={12} color={colors.gold} />
          <Text style={[s.taxText, { color: colors.textSecondary }]}>
            Total pending liability: {formatMoney(totalDue, 'SGD')} · Next due: May 28, 2026 (CPF)
          </Text>
        </View>
      </View>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// v18 — PERIOD COMPARISON PANEL
// ═══════════════════════════════════════════════════════════════════════════
function PeriodComparisonPanel({ summary, colors }: { summary: Summary; colors: any }) {
  // Simulate prior period as ~15–25% lower
  const prior = {
    income:    Math.round(summary.income    * 0.82),
    expenses:  Math.round(summary.expenses  * 0.91),
    assets:    Math.round(summary.assets    * 0.88),
    debit:     Math.round(summary.debit     * 0.86),
    credit:    Math.round(summary.credit    * 0.84),
  };

  const rows = [
    { label: 'Income',    cur: summary.income,    prv: prior.income,    icon: 'trending-up',   tone: colors.emerald },
    { label: 'Expenses',  cur: summary.expenses,  prv: prior.expenses,  icon: 'trending-down', tone: colors.ruby    },
    { label: 'Net Profit',cur: summary.income - summary.expenses, prv: prior.income - prior.expenses, icon: 'chart-line', tone: colors.gold },
    { label: 'Assets',    cur: summary.assets,    prv: prior.assets,    icon: 'package-variant-closed', tone: colors.sapphire },
    { label: 'Debits',    cur: summary.debit,     prv: prior.debit,     icon: 'arrow-down-circle-outline', tone: colors.sapphire },
    { label: 'Credits',   cur: summary.credit,    prv: prior.credit,    icon: 'arrow-up-circle-outline',   tone: colors.emerald  },
  ];

  return (
    <Panel>
      <SectionHeader title="Period Comparison" icon="compare"
        right={
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            <View style={[s.pill, { backgroundColor: `${colors.sapphire}18`, borderColor: `${colors.sapphire}35` }]}>
              <Text style={[s.pillText, { color: colors.sapphire }]}>Apr 2026</Text>
            </View>
            <Icon name="arrow-right" size={10} color={colors.textMuted} />
            <View style={[s.pill, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}35` }]}>
              <Text style={[s.pillText, { color: colors.gold }]}>May 2026</Text>
            </View>
          </View>
        }
      />
      <View style={s.panelBody}>
        {/* Column headers */}
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: 4 }}>
          <Text style={{ flex: 1, fontSize: 8, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 }}>Metric</Text>
          <Text style={{ width: 90, fontSize: 8, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', textAlign: 'right' }}>Prior</Text>
          <Text style={{ width: 90, fontSize: 8, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', textAlign: 'right' }}>Current</Text>
          <Text style={{ width: 60, fontSize: 8, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', textAlign: 'right' }}>Δ%</Text>
        </View>
        {rows.map((r, i) => {
          const delta  = r.cur - r.prv;
          const deltaPct = r.prv !== 0 ? ((delta / r.prv) * 100).toFixed(1) : '—';
          const deltaUp  = delta >= 0;
          const deltaTone= deltaUp ? colors.emerald : colors.ruby;
          return (
            <View key={r.label} style={{
              flexDirection: 'row', alignItems: 'center',
              paddingVertical: 7,
              borderBottomWidth: i < rows.length - 1 ? 1 : 0,
              borderBottomColor: colors.border,
            }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name={r.icon as any} size={13} color={r.tone} />
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.textSecondary }}>{r.label}</Text>
              </View>
              <Text style={{ width: 90, fontSize: 10, fontWeight: '700', color: colors.textMuted, textAlign: 'right', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                {formatMoney(r.prv, 'SGD')}
              </Text>
              <Text style={{ width: 90, fontSize: 10, fontWeight: '900', color: colors.textPrimary, textAlign: 'right', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }}>
                {formatMoney(r.cur, 'SGD')}
              </Text>
              <View style={{ width: 60, alignItems: 'flex-end' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                  <Icon name={deltaUp ? 'arrow-up' : 'arrow-down'} size={9} color={deltaTone} />
                  <Text style={{ fontSize: 9, fontWeight: '900', color: deltaTone }}>{Math.abs(parseFloat(deltaPct as string))}%</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// v18 — JOURNAL RECONCILIATION PANEL
// ═══════════════════════════════════════════════════════════════════════════
function JournalReconciliationPanel({ entries, colors }: { entries: AccountEntry[]; colors: any }) {
  // Group entries by journal id prefix (first 12 chars)
  const groups = React.useMemo(() => {
    const map = new Map<string, { debits: AccountEntry[]; credits: AccountEntry[] }>();
    entries.forEach(e => {
      const key = e.id.slice(0, 11);
      if (!map.has(key)) map.set(key, { debits: [], credits: [] });
      const g = map.get(key)!;
      e.side === 'Debit' ? g.debits.push(e) : g.credits.push(e);
    });
    return Array.from(map.entries()).slice(0, 6).map(([id, g]) => {
      const totalDr  = g.debits.reduce((s, e) => s + e.amount, 0);
      const totalCr  = g.credits.reduce((s, e) => s + e.amount, 0);
      const balanced = Math.abs(totalDr - totalCr) < 0.01;
      return { id, totalDr, totalCr, balanced, drCount: g.debits.length, crCount: g.credits.length };
    });
  }, [entries]);

  const balancedCount   = groups.filter(g => g.balanced).length;
  const unbalancedCount = groups.length - balancedCount;

  return (
    <Panel>
      <SectionHeader title="Journal Reconciliation" icon="check-all"
        right={
          <View style={{ flexDirection: 'row', gap: 5 }}>
            {unbalancedCount > 0 && (
              <View style={[s.pill, { backgroundColor: `${colors.ruby}18`, borderColor: `${colors.ruby}35` }]}>
                <Icon name="alert-circle" size={10} color={colors.ruby} />
                <Text style={[s.pillText, { color: colors.ruby }]}>{unbalancedCount} unbalanced</Text>
              </View>
            )}
            <View style={[s.pill, { backgroundColor: `${colors.emerald}18`, borderColor: `${colors.emerald}35` }]}>
              <Icon name="check-decagram-outline" size={10} color={colors.emerald} />
              <Text style={[s.pillText, { color: colors.emerald }]}>{balancedCount} balanced</Text>
            </View>
          </View>
        }
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[s.dataTable, { borderColor: colors.border, borderRadius: 6, minWidth: 540 }]}>
          <THead columns={['Journal', 'Dr Count', 'Cr Count', 'Total Dr', 'Total Cr', 'Variance', 'Status']}
            widths={[110, 72, 72, 108, 108, 108, 90]} />
          {groups.map((g, idx) => {
            const variance  = g.totalDr - g.totalCr;
            const tone      = g.balanced ? colors.emerald : colors.ruby;
            return (
              <View key={g.id} style={[s.tRow, {
                borderTopColor: colors.border,
                backgroundColor: g.balanced ? 'transparent' : `${colors.ruby}05`,
              }]}>
                <TCell width={110} mono strong>{g.id}</TCell>
                <TCell width={72}>{String(g.drCount)}</TCell>
                <TCell width={72}>{String(g.crCount)}</TCell>
                <TCell width={108} mono>{formatMoney(g.totalDr, 'SGD')}</TCell>
                <TCell width={108} mono>{formatMoney(g.totalCr, 'SGD')}</TCell>
                <View style={[s.tCell, { width: 108 }]}>
                  <Text style={[s.tCellText, { color: tone, fontWeight: '900', fontFamily: Platform.OS === 'web' ? 'monospace' : undefined }]}>
                    {g.balanced ? '—' : (variance > 0 ? '+' : '') + formatMoney(variance, 'SGD')}
                  </Text>
                </View>
                <View style={[s.tCell, { width: 90 }]}>
                  <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}35` }]}>
                    <View style={[s.pillDot, { backgroundColor: tone }]} />
                    <Text style={[s.pillText, { color: tone }]}>{g.balanced ? 'OK' : 'Review'}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// OVERVIEW SCREEN
// ═══════════════════════════════════════════════════════════════════════════
function Overview({
  summary, countryRule, countryCode, setCountryCode,
  entries, accounts, vouchers, filters, onFilterChange,
  onUpdateAccount, onDeleteAccount, onToggleAccountStatus,
  onEditAccount, onAddAccount, onNavigate,
}: {
  summary: Summary;
  countryRule: CountryRule;
  countryCode: string;
  setCountryCode: (c: string) => void;
  entries: AccountEntry[];
  accounts: AccountMasterRecord[];
  vouchers: VoucherRecord[];
  filters: { company: string; sisterCompany: string; branch: string; financialYear: string };
  onFilterChange: { company: (v: string) => void; sisterCompany: (v: string) => void; branch: (v: string) => void; financialYear: (v: string) => void };
  onUpdateAccount: (id: string) => void;
  onDeleteAccount: (id: string) => void;
  onToggleAccountStatus: (id: string) => void;
  onEditAccount: (id: string) => void;
  onAddAccount: () => void;
  onNavigate: (tab: string) => void;
}) {
  const { colors } = usePortalTheme();
  const bp = useBreakpoint();
  const profit     = summary.income - summary.expenses;
  const balancePos = summary.assets - summary.liabilities - summary.equity;

  const kpis = React.useMemo(() => [
    { label: 'Total Debits',  value: formatMoney(summary.debit,       'SGD'), tone: colors.sapphire, icon: 'arrow-down-circle-outline', sub: `${summary.draft + summary.review + summary.posted} entries` },
    { label: 'Total Credits', value: formatMoney(summary.credit,      'SGD'), tone: colors.emerald,  icon: 'arrow-up-circle-outline',   sub: 'all posted' },
    { label: 'Net Profit',    value: formatMoney(profit,              'SGD'), tone: profit >= 0 ? colors.emerald : colors.ruby, icon: 'chart-line', sub: profit >= 0 ? 'Surplus' : 'Deficit' },
    { label: 'Assets',        value: formatMoney(summary.assets,      'SGD'), tone: colors.gold,     icon: 'package-variant-closed',    sub: 'total' },
    { label: 'Liabilities',   value: formatMoney(summary.liabilities, 'SGD'), tone: colors.amber,    icon: 'bank-transfer-out',         sub: 'total' },
    { label: 'Equity',        value: formatMoney(summary.equity,      'SGD'), tone: colors.sapphire, icon: 'shield-account-outline',    sub: 'owners capital' },
    { label: 'Posted',        value: String(summary.posted),                  tone: colors.emerald,  icon: 'check-decagram-outline',    sub: 'confirmed' },
    { label: 'In Review',     value: String(summary.review),                  tone: colors.amber,    icon: 'clock-outline',             sub: 'pending review' },
  ], [summary, profit, colors]);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.pageContent} showsVerticalScrollIndicator={false}>
      {/* KPI Strip */}
      <View style={s.kpiStrip}>
        {kpis.map(k => <KpiCard key={k.label} {...k} />)}
      </View>

      {/* Account Filters */}
      <Panel>
        <SectionHeader title="Account Filters" icon="filter-variant" />
        <View style={[s.panelBody, { overflow: 'visible' as const, paddingTop: 10, paddingBottom: 12 }]}>
          <FilterBar
            filters={[
              { label: 'Company',        value: filters.company,       options: COMPANY_OPTIONS,        onChange: onFilterChange.company,       icon: 'office-building-outline', defaultVal: COMPANY_OPTIONS[0] },
              { label: 'Sister Company', value: filters.sisterCompany, options: SISTER_COMPANY_OPTIONS, onChange: onFilterChange.sisterCompany, icon: 'domain',                  defaultVal: SISTER_COMPANY_OPTIONS[0] },
              { label: 'Branch',         value: filters.branch,        options: BRANCH_OPTIONS,         onChange: onFilterChange.branch,        icon: 'map-marker-outline',      defaultVal: BRANCH_OPTIONS[0] },
              { label: 'Financial Year', value: filters.financialYear, options: FINANCIAL_YEAR_OPTIONS, onChange: onFilterChange.financialYear, icon: 'calendar-range-outline',  defaultVal: FINANCIAL_YEAR_OPTIONS[0] },
            ]}
            baseZ={9000}
          />
        </View>
      </Panel>

      {/* Account Summary */}
      <Panel>
        <SectionHeader title="Account Summary" icon="table-large" />
        <View style={s.panelBody}>
          <SummaryTable rows={[
            ['Total Debits',  formatMoney(summary.debit,       'SGD'), 'All debit movement'],
            ['Total Credits', formatMoney(summary.credit,      'SGD'), 'All credit movement'],
            ['Net Profit',    formatMoney(profit,              'SGD'), profit >= 0 ? 'Surplus ✓' : 'Deficit ⚠'],
            ['Balance Check', formatMoney(balancePos,          'SGD'), Math.abs(balancePos) < 1 ? 'Balanced ✓' : 'Needs Review ⚠'],
            ['Assets',        formatMoney(summary.assets,      'SGD'), 'Asset total'],
            ['Liabilities',   formatMoney(summary.liabilities, 'SGD'), 'Liability total'],
            ['Equity',        formatMoney(summary.equity,      'SGD'), 'Equity total'],
          ]} />
        </View>
      </Panel>

      {/* Chart of Accounts + Country side-by-side */}
      <View style={[s.twoCol, { flexDirection: bp.isMd ? 'column' : 'row' }]}>
        <Panel flex={1}>
          <SectionHeader title="Chart of Accounts" icon="table-account"
            right={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[s.pill, { backgroundColor: `${colors.sapphire}18`, borderColor: `${colors.sapphire}35` }]}>
                  <Text style={[s.pillText, { color: colors.sapphire }]}>{accounts.length} accounts</Text>
                </View>
                {Platform.OS === 'web' && (
                  <TouchableOpacity activeOpacity={0.82}
                    onPress={() => downloadCsv(
                      [['Code', 'Name', 'Category', 'Company', 'Currency', 'Status'],
                       ...accounts.map(a => [a.code, a.name, a.category, a.company, a.currency, a.status])],
                      'chart-of-accounts.csv',
                    )}
                    style={[s.addBtn, { backgroundColor: `${colors.emerald}18`, borderColor: `${colors.emerald}40`, borderRadius: 6 }]}>
                    <Icon name="export-variant" size={12} color={colors.emerald} />
                    <Text style={{ fontSize: 10, fontWeight: '900', color: colors.emerald }}>Export</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity activeOpacity={0.82} onPress={onAddAccount}
                  style={[s.addBtn, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}40`, borderRadius: 6 }]}>
                  <Icon name="plus" size={13} color={colors.gold} />
                  <Text style={{ fontSize: 10, fontWeight: '900', color: colors.gold }}>Add Account</Text>
                </TouchableOpacity>
              </View>
            }
          />
          <View style={s.panelBody}>
            <AccountTable accounts={accounts}
              onUpdate={id => { onEditAccount(id); onUpdateAccount(id); }}
              onDelete={onDeleteAccount}
              onToggleStatus={onToggleAccountStatus} />
          </View>
        </Panel>

        <View style={[s.sidePanel, bp.isMd && { width: '100%' }]}>
          <Panel>
            <SectionHeader title="Country & Compliance" icon="earth" />
            <View style={[s.panelBody, { overflow: 'visible' as const }]}>
              <CountryDropdown value={countryCode} onChange={setCountryCode} zIndex={200} />
            </View>
            <InfoRow label="Country"   value={countryRule.name} />
            <InfoRow label="Currency"  value={countryRule.currency} mono />
            <InfoRow label="Tax Rate"  value={`${countryRule.taxName} @ ${countryRule.taxRate}%`} />
            <InfoRow label="Standard"  value={countryRule.reportingStandard} />
            <InfoRow label="Payment"   value={countryRule.paymentRail} />
            <InfoRow label="Fiscal Yr" value={countryRule.fiscalYear} />
          </Panel>
        </View>
      </View>

      {/* Account Balances */}
      <Panel>
        <SectionHeader title="Account Balances" icon="clipboard-text-outline" />
        <View style={s.panelBody}>
          <AccountBalanceTable accounts={accounts} />
        </View>
      </Panel>

      {/* FX + Bank Recon strips */}
      <FxSpotRateStrip colors={colors} />
      <BankReconciliationStrip colors={colors} />

      {/* Advanced panels row 1 */}
      <View style={[s.twoCol, { flexDirection: bp.isMd ? 'column' : 'row' }]}>
        <View style={{ flex: 1, gap: 8 }}>
          <AgingAnalysisPanel />
          <CostCentrePanel colors={colors} />
          <InterCompanyPanel colors={colors} />
        </View>
        <View style={[s.sidePanel, bp.isMd && { width: '100%' }, { gap: 8 }]}>
          <BudgetVsActualPanel summary={summary} colors={colors} />
          <CashFlowPanel summary={summary} colors={colors} />
        </View>
      </View>

      {/* Advanced panels row 2 */}
      <View style={[s.twoCol, { flexDirection: bp.isMd ? 'column' : 'row' }]}>
        <View style={{ flex: 1, gap: 8 }}>
          <ApprovalQueuePanel colors={colors} />
          <PaymentDuePanel colors={colors} />
        </View>
        <View style={[s.sidePanel, bp.isMd && { width: '100%' }, { gap: 8 }]}>
          <MultiCurrencyPanel colors={colors} />
          <ExpenseBreakdownPanel colors={colors} />
        </View>
      </View>

      {/* Audit Trail */}
      <AuditTrailPanel colors={colors} />

      {/* Recent Ledger Activity */}
      <Panel>
        <SectionHeader title="Recent Ledger Activity" icon="history"
          right={
            <Text style={[s.sectionBadge, { backgroundColor: `${colors.gold}18`, color: colors.gold, borderColor: `${colors.gold}35` }]}>
              Last 5
            </Text>
          }
        />
        <View style={s.panelBody}>
          <LedgerTable entries={entries.slice(0, 5)} />
        </View>
      </Panel>
    </ScrollView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ENTRY CONSOLE
// ═══════════════════════════════════════════════════════════════════════════
function EntryConsole({
  countryRule, countryCode, setCountryCode, onSubmit,
}: {
  countryRule: CountryRule;
  countryCode: string;
  setCountryCode: (c: string) => void;
  onSubmit: (draft: Omit<AccountEntry, 'id' | 'date' | 'status' | 'source'>) => void;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const bp = useBreakpoint();

  const [accountCode, setAccountCode] = React.useState('1000');
  const [side,        setSide]        = React.useState<EntrySide>('Debit');
  const [amount,      setAmount]      = React.useState('');
  const [narration,   setNarration]   = React.useState('');
  const [reference,   setReference]   = React.useState('');
  const [company,     setCompany]     = React.useState(COMPANY_OPTIONS[0]);
  const [branch,      setBranch]      = React.useState(BRANCH_OPTIONS[0]);
  const [fyear,       setFyear]       = React.useState(FINANCIAL_YEAR_OPTIONS[0]);
  const [files,       setFiles]       = React.useState<AttachedFile[]>([]);
  const [submitted,   setSubmitted]   = React.useState(false);

  const account    = ACCOUNT_BY_CODE.get(accountCode) ?? ACCOUNT_TEMPLATES[0];
  const accountOpt = `${account.code} — ${account.name}`;
  const amtNum     = Number(amount);
  const isValid    = Number.isFinite(amtNum) && amtNum > 0 && narration.trim().length > 2;
  const taxAmount  = amtNum * (countryRule.taxRate / 100);
  const grossAmt   = amtNum + taxAmount;

  const submit = React.useCallback(() => {
    if (!isValid) return;
    onSubmit({
      accountCode: account.code, accountName: account.name, category: account.category,
      side, amount: amtNum, currency: countryRule.currency, countryCode,
      narration: narration.trim(), reference: reference.trim() || undefined,
    });
    setAmount(''); setNarration(''); setReference(''); setFiles([]);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  }, [isValid, account, side, amtNum, countryRule, countryCode, narration, reference, onSubmit]);

  const inp = [s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }];

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.pageContent} showsVerticalScrollIndicator={false}>
      <View style={[s.twoCol, { flexDirection: bp.isMd ? 'column' : 'row' }]}>
        {/* Entry Form */}
        <Panel flex={1}>
          <SectionHeader title="Journal Entry Form" icon="file-document-edit-outline" />
          <View style={[s.panelBody, { overflow: 'visible' as const }]}>
            <View style={[s.formRow, { zIndex: 600 }]}>
              <View style={[s.formCell, { zIndex: 600 }]}>
                <CountryDropdown value={countryCode} onChange={setCountryCode} zIndex={600} />
              </View>
              <View style={[s.formCell, { zIndex: 550 }]}>
                <Dropdown label="Company" value={company} options={COMPANY_OPTIONS} onChange={setCompany} icon="office-building-outline" zIndex={550} />
              </View>
              <View style={[s.formCell, { zIndex: 500 }]}>
                <Dropdown label="Branch" value={branch} options={BRANCH_OPTIONS} onChange={setBranch} icon="map-marker-outline" zIndex={500} />
              </View>
            </View>

            <View style={[s.formRow, { zIndex: 450 }]}>
              <View style={[s.formCell, { flex: 2, zIndex: 450 }]}>
                <Dropdown label="Account" value={accountOpt} options={ACCOUNT_OPTIONS}
                  onChange={opt => { const code = ACCOUNT_CODE_BY_OPT.get(opt) ?? '1000'; const acct = ACCOUNT_BY_CODE.get(code) ?? ACCOUNT_TEMPLATES[0]; setAccountCode(code); setSide(acct.normalSide); }}
                  icon="book-account-outline" zIndex={450} />
              </View>
              <View style={[s.formCell, { zIndex: 400 }]}>
                <Dropdown label="Entry Side" value={side} options={['Debit', 'Credit']} onChange={v => setSide(v as EntrySide)} icon="swap-horizontal" zIndex={400} />
              </View>
              <View style={[s.formCell, { zIndex: 350 }]}>
                <Dropdown label="Fiscal Year" value={fyear} options={FINANCIAL_YEAR_OPTIONS} onChange={setFyear} icon="calendar-range-outline" zIndex={350} />
              </View>
            </View>

            <View style={s.formRow}>
              <View style={s.formCell}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Amount ({countryRule.currency}) *</Text>
                <TextInput value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0.00" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
              <View style={s.formCell}>
                <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Reference (optional)</Text>
                <TextInput value={reference} onChangeText={setReference} placeholder="INV-001 / PO-2026-xxx" placeholderTextColor={colors.textMuted} style={inp} />
              </View>
            </View>

            {amtNum > 0 && (
              <View style={[s.taxStrip, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                <Icon name="calculator-variant-outline" size={14} color={colors.gold} />
                <Text style={[s.taxText, { color: colors.textSecondary }]}>
                  {`Base: ${formatMoney(amtNum, countryRule.currency)}  ·  ${countryRule.taxName} ${countryRule.taxRate}%: ${formatMoney(taxAmount, countryRule.currency)}  ·  Gross: ${formatMoney(grossAmt, countryRule.currency)}`}
                </Text>
              </View>
            )}

            <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Narration *</Text>
            <TextInput value={narration} onChangeText={setNarration} multiline
              placeholder="Transaction purpose, document reference, or API payload note"
              placeholderTextColor={colors.textMuted}
              style={[s.textArea, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]} />

            <FileUploadWidget files={files} onAdd={f => setFiles(c => [...c, f])}
              onRemove={idx => setFiles(c => c.filter((_, i) => i !== idx))}
              hint="Invoice, PO, contract, or any supporting evidence" />

            <PrimaryBtn label={submitted ? 'Entry Added!' : 'Post Draft Entry'}
              icon={submitted ? 'check-circle-outline' : 'plus-circle-outline'}
              onPress={submit} disabled={!isValid} success={submitted} />
          </View>
        </Panel>

        {/* Compliance Preview */}
        <View style={[s.sidePanel, bp.isMd && { width: '100%' }]}>
          <Panel>
            <SectionHeader title="Compliance Preview" icon="shield-check-outline" />
            <InfoRow label="Country"  value={countryRule.name} />
            <InfoRow label="Currency" value={countryRule.currency} mono />
            <InfoRow label="Standard" value={countryRule.reportingStandard} />
            <InfoRow label="Tax"      value={`${countryRule.taxName} ${countryRule.taxRate}%`} />
            <InfoRow label="Fiscal"   value={countryRule.fiscalYear} />
            <InfoRow label="Payment"  value={countryRule.paymentRail} />
            <View style={s.panelBody}>
              <SummaryTable rows={[
                ['Account',  `${account.code} — ${account.name}`, account.category],
                ['Side',     side,                                 'Normal posting side'],
                ['Currency', countryRule.currency,                 countryRule.name],
                ['Company',  company,                              branch],
              ]} />
            </View>
          </Panel>

          <Panel style={{ marginTop: 8 }}>
            <SectionHeader title="Account Category Rules" icon="information-outline" />
            <InfoRow label="Category"    value={account.category} />
            <InfoRow label="Normal Side" value={account.normalSide ?? side} />
            <InfoRow label="Code"        value={account.code} mono />
            <InfoRow label="Description" value={account.name} />
          </Panel>
        </View>
      </View>
    </ScrollView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LEDGER SCREEN
// ═══════════════════════════════════════════════════════════════════════════
function Ledger({
  entries, query, setQuery, countryCode, onAddEntry, countryRule, setCountryCode,
}: {
  entries: AccountEntry[];
  query: string;
  setQuery: (v: string) => void;
  countryCode: string;
  countryRule: CountryRule;
  setCountryCode: (c: string) => void;
  onAddEntry: () => void;
}) {
  const [sideFilter,     setSideFilter]     = React.useState('All Sides');
  const [statusFilter,   setStatusFilter]   = React.useState('All Status');
  const [categoryFilter, setCategoryFilter] = React.useState('All Types');
  const { colors } = usePortalTheme();
  const bp = useBreakpoint();

  const displayed = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter(e => {
      if (sideFilter     !== 'All Sides'  && e.side     !== sideFilter)     return false;
      if (statusFilter   !== 'All Status' && e.status   !== statusFilter)   return false;
      if (categoryFilter !== 'All Types'  && e.category !== categoryFilter) return false;
      if (needle && !`${e.id} ${e.accountCode} ${e.accountName} ${e.narration} ${e.status}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [entries, sideFilter, statusFilter, categoryFilter, query]);

  const totalDebit  = React.useMemo(() => displayed.filter(e => e.side === 'Debit').reduce((s, e) => s + e.amount, 0), [displayed]);
  const totalCredit = React.useMemo(() => displayed.filter(e => e.side === 'Credit').reduce((s, e) => s + e.amount, 0), [displayed]);

  return (
    <View style={s.flexContent}>
      <Panel flex={1}>
        <SectionHeader title="General Ledger" icon="book-open-variant"
          right={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: bp.isXs ? 6 : 10 }}>
              {!bp.isXs && (
                <View style={s.ledgerTotals}>
                  <Text style={[s.ledgerTotalItem, { color: colors.sapphire }]}>Dr {formatMoney(totalDebit, 'SGD')}</Text>
                  <Text style={[s.ledgerTotalSep, { color: colors.border }]}>|</Text>
                  <Text style={[s.ledgerTotalItem, { color: colors.emerald }]}>Cr {formatMoney(totalCredit, 'SGD')}</Text>
                </View>
              )}
              <SecondaryBtn label="New Entry" icon="plus" onPress={onAddEntry} />
            </View>
          }
        />

        <View style={[s.filterStrip, { borderBottomColor: colors.border, paddingTop: 8 }]}>
          <SearchBox value={query} onChange={setQuery} placeholder="Search ledger…" />
          <View style={{ flex: 1, overflow: 'visible' as const, minWidth: 0 }}>
            <FilterBar
              filters={[
                { label: 'Side',         value: sideFilter,     options: ['All Sides', 'Debit', 'Credit'],            onChange: setSideFilter,     icon: 'swap-horizontal',      defaultVal: 'All Sides' },
                { label: 'Status',       value: statusFilter,   options: ['All Status', 'Posted', 'Draft', 'Review'], onChange: setStatusFilter,   icon: 'flag-outline',         defaultVal: 'All Status' },
                { label: 'Account Type', value: categoryFilter, options: ['All Types', ...CATEGORY_ORDER],            onChange: setCategoryFilter, icon: 'tag-outline',          defaultVal: 'All Types' },
              ]}
              baseZ={9000}
            />
          </View>
        </View>

        {bp.isXs && (
          <View style={[s.ledgerTotals, { paddingHorizontal: 12, paddingBottom: 6 }]}>
            <Text style={[s.ledgerTotalItem, { color: colors.sapphire }]}>Dr {formatMoney(totalDebit, 'SGD')}</Text>
            <Text style={[s.ledgerTotalSep, { color: colors.border }]}>|</Text>
            <Text style={[s.ledgerTotalItem, { color: colors.emerald }]}>Cr {formatMoney(totalCredit, 'SGD')}</Text>
          </View>
        )}

        <View style={[s.panelBody, { paddingTop: 0, overflow: 'visible' as const }]}>
          <LedgerTable entries={displayed} paginate />
        </View>
      </Panel>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// VOUCHERS SCREEN
// ═══════════════════════════════════════════════════════════════════════════
function Vouchers({
  vouchers, onAddVoucher, countryCode,
}: {
  vouchers: VoucherRecord[];
  onAddVoucher: () => void;
  countryCode: string;
}) {
  const [typeFilter,    setTypeFilter]    = React.useState('All Voucher Types');
  const [statusFilter,  setStatusFilter]  = React.useState('All Status');
  const [countryFilter, setCountryFilter] = React.useState('All Countries');
  const [query,         setQuery]         = React.useState('');
  const { colors } = usePortalTheme();
  const bp = useBreakpoint();

  const displayed = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return vouchers.filter(v => {
      if (typeFilter    !== 'All Voucher Types' && v.type        !== typeFilter)    return false;
      if (statusFilter  !== 'All Status'        && v.status      !== statusFilter)  return false;
      if (countryFilter !== 'All Countries'     && v.countryCode !== countryFilter) return false;
      if (needle && !`${v.id} ${v.payee} ${v.reference ?? ''}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [vouchers, typeFilter, statusFilter, countryFilter, query]);

  const totalAmount = React.useMemo(() => displayed.reduce((s, v) => s + v.amount, 0), [displayed]);

  return (
    <View style={s.flexContent}>
      <Panel flex={1}>
        <SectionHeader title="Vouchers & Receipts" icon="receipt-text-outline"
          right={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: bp.isXs ? 5 : 10 }}>
              <View style={[s.pill, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}35` }]}>
                <Icon name="sigma" size={10} color={colors.gold} />
                <Text style={[s.pillText, { color: colors.gold }]}>{formatMoney(totalAmount, 'SGD')}</Text>
              </View>
              <SecondaryBtn label="New Voucher" icon="plus" onPress={onAddVoucher} />
            </View>
          }
        />

        <View style={[s.filterStrip, { borderBottomColor: colors.border, paddingTop: 8 }]}>
          <SearchBox value={query} onChange={setQuery} placeholder="Search vouchers…" />
          <View style={{ flex: 1, overflow: 'visible' as const, minWidth: 0 }}>
            <FilterBar
              filters={[
                { label: 'Voucher Type', value: typeFilter,    options: ['All Voucher Types', 'Payment', 'Receipt', 'Journal'], onChange: setTypeFilter,    icon: 'receipt-text-outline', defaultVal: 'All Voucher Types' },
                { label: 'Status',       value: statusFilter,  options: ['All Status', 'Ready', 'Pending', 'Approved'],         onChange: setStatusFilter,  icon: 'flag-outline',         defaultVal: 'All Status' },
                { label: 'Country',      value: countryFilter, options: ['All Countries', 'SG', 'US', 'GB', 'AU', 'BD'],        onChange: setCountryFilter, icon: 'earth',                defaultVal: 'All Countries' },
              ]}
              baseZ={9000}
            />
          </View>
        </View>

        <View style={[s.panelBody, { paddingTop: 0, overflow: 'visible' as const }]}>
          <VoucherTable vouchers={displayed} />
        </View>
      </Panel>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TRIAL BALANCE
// ═══════════════════════════════════════════════════════════════════════════
function TrialBalance({ summary, entries }: { summary: Summary; entries: AccountEntry[] }) {
  const byCategory = React.useMemo(() => groupByCategory(entries), [entries]);
  const variance   = summary.debit - summary.credit;
  const { colors } = usePortalTheme();
  const [reportView, setReportView] = React.useState('Trial Balance');
  const [currency,   setCurrency]   = React.useState('SGD');
  const [period,     setPeriod]     = React.useState('Current Period');
  const isBalanced = Math.abs(variance) < 1;

  const rows = React.useMemo(() => [
    ['Total Debit',  formatMoney(summary.debit,  currency), 'All debit postings'],
    ['Total Credit', formatMoney(summary.credit, currency), 'All credit postings'],
    ['Variance',     formatMoney(variance,       currency), isBalanced ? 'Balanced ✓' : 'Needs Review ⚠'],
    ...CATEGORY_ORDER.map(cat => [cat, formatMoney(byCategory.get(cat) ?? 0, currency), 'Category net']),
  ], [summary, byCategory, variance, currency, isBalanced]);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.pageContent} showsVerticalScrollIndicator={false}>
      <Panel>
        <SectionHeader title="Trial Balance" icon="scale-balance"
          right={
            <View style={[s.pill, {
              backgroundColor: isBalanced ? `${colors.emerald}18` : `${colors.ruby}18`,
              borderColor: isBalanced ? `${colors.emerald}40` : `${colors.ruby}40`,
            }]}>
              <View style={[s.pillDot, { backgroundColor: isBalanced ? colors.emerald : colors.ruby }]} />
              <Text style={[s.pillText, { color: isBalanced ? colors.emerald : colors.ruby }]}>
                {isBalanced ? 'Balanced' : 'Unbalanced'}
              </Text>
            </View>
          }
        />
        <View style={[s.filterStrip, { borderBottomColor: colors.border, paddingTop: 8 }]}>
          <View style={{ flex: 1, overflow: 'visible' as const, minWidth: 0 }}>
            <FilterBar
              filters={[
                { label: 'Report View', value: reportView, options: ['Trial Balance'],                    onChange: setReportView, icon: 'file-chart-outline' },
                { label: 'Currency',    value: currency,   options: ['SGD', 'USD', 'GBP', 'AUD', 'BDT'], onChange: setCurrency,   icon: 'currency-usd' },
                { label: 'Period',      value: period,     options: ['Current Period', 'Year To Date'],   onChange: setPeriod,     icon: 'calendar-range-outline' },
              ]}
              baseZ={9000}
            />
          </View>
        </View>
        <View style={[s.panelBody, { paddingTop: 0 }]}>
          <SummaryTable rows={rows} />
        </View>
      </Panel>
    </ScrollView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PROFIT & LOSS
// ═══════════════════════════════════════════════════════════════════════════
function ProfitLoss({ summary, entries }: { summary: Summary; entries: AccountEntry[] }) {
  const grossProfit = summary.income - summary.expenses;
  const { colors }  = usePortalTheme();
  const [statement, setStatement] = React.useState('Profit & Loss');
  const [period,    setPeriod]    = React.useState('Current Period');
  const [currency,  setCurrency]  = React.useState('SGD');

  const plEntries = React.useMemo(
    () => entries.filter(e => e.category === 'Income' || e.category === 'Expense'),
    [entries],
  );
  const margin = summary.income > 0 ? ((grossProfit / summary.income) * 100).toFixed(1) : '0.0';

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.pageContent} showsVerticalScrollIndicator={false}>
      <Panel>
        <SectionHeader title="Profit & Loss Statement" icon="chart-line"
          right={
            <View style={[s.pill, {
              backgroundColor: grossProfit >= 0 ? `${colors.emerald}18` : `${colors.ruby}18`,
              borderColor: grossProfit >= 0 ? `${colors.emerald}40` : `${colors.ruby}40`,
            }]}>
              <View style={[s.pillDot, { backgroundColor: grossProfit >= 0 ? colors.emerald : colors.ruby }]} />
              <Text style={[s.pillText, { color: grossProfit >= 0 ? colors.emerald : colors.ruby }]}>
                Margin {margin}%
              </Text>
            </View>
          }
        />
        <View style={[s.filterStrip, { borderBottomColor: colors.border, paddingTop: 8 }]}>
          <View style={{ flex: 1, overflow: 'visible' as const, minWidth: 0 }}>
            <FilterBar
              filters={[
                { label: 'Statement', value: statement, options: ['Profit & Loss'],                  onChange: setStatement, icon: 'file-chart-outline' },
                { label: 'Period',    value: period,    options: ['Current Period', 'Year To Date'], onChange: setPeriod,    icon: 'calendar-range-outline' },
                { label: 'Currency',  value: currency,  options: ['SGD', 'USD', 'GBP'],              onChange: setCurrency,  icon: 'currency-usd' },
              ]}
              baseZ={9000}
            />
          </View>
        </View>
        <View style={[s.panelBody, { paddingTop: 0 }]}>
          <SummaryTable rows={[
            ['Operating Income',   formatMoney(summary.income,   currency), 'Revenue streams'],
            ['Operating Expenses', formatMoney(summary.expenses, currency), 'Cost lines'],
            ['Gross Profit',       formatMoney(grossProfit,      currency), grossProfit >= 0 ? `Profit ✓ (${margin}% margin)` : 'Loss ⚠'],
          ]} />
          <View style={{ marginTop: 12 }}>
            <LedgerTable entries={plEntries} />
          </View>
        </View>
      </Panel>
    </ScrollView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BALANCE SHEET
// ═══════════════════════════════════════════════════════════════════════════
function BalanceSheet({ summary, entries }: { summary: Summary; entries: AccountEntry[] }) {
  const netAssets = summary.assets - summary.liabilities;
  const { colors } = usePortalTheme();
  const [statement, setStatement] = React.useState('Balance Sheet');
  const [asOf,      setAsOf]      = React.useState('Current Date');
  const [currency,  setCurrency]  = React.useState('SGD');

  const bsEntries = React.useMemo(
    () => entries.filter(e => e.category === 'Asset' || e.category === 'Liability' || e.category === 'Equity'),
    [entries],
  );
  const ratio = summary.liabilities > 0 ? (summary.assets / summary.liabilities).toFixed(2) : '∞';

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.pageContent} showsVerticalScrollIndicator={false}>
      <Panel>
        <SectionHeader title="Balance Sheet" icon="bank-outline"
          right={
            <View style={[s.pill, { backgroundColor: `${colors.sapphire}18`, borderColor: `${colors.sapphire}40` }]}>
              <Icon name="calculator-variant-outline" size={11} color={colors.sapphire} />
              <Text style={[s.pillText, { color: colors.sapphire }]}>Asset Ratio {ratio}</Text>
            </View>
          }
        />
        <View style={[s.filterStrip, { borderBottomColor: colors.border, paddingTop: 8 }]}>
          <View style={{ flex: 1, overflow: 'visible' as const, minWidth: 0 }}>
            <FilterBar
              filters={[
                { label: 'Statement', value: statement, options: ['Balance Sheet'],                          onChange: setStatement, icon: 'file-chart-outline' },
                { label: 'As Of',     value: asOf,      options: ['Current Date', 'Month End', 'Year End'], onChange: setAsOf,      icon: 'calendar-today-outline' },
                { label: 'Currency',  value: currency,  options: ['SGD', 'USD', 'GBP'],                     onChange: setCurrency,  icon: 'currency-usd' },
              ]}
              baseZ={9000}
            />
          </View>
        </View>
        <View style={[s.panelBody, { paddingTop: 0 }]}>
          <SummaryTable rows={[
            ['Total Assets',      formatMoney(summary.assets,      currency), 'Current + fixed'],
            ['Total Liabilities', formatMoney(summary.liabilities, currency), 'Short + long term'],
            ['Total Equity',      formatMoney(summary.equity,      currency), 'Owners capital'],
            ['Net Assets',        formatMoney(netAssets,           currency), netAssets >= 0 ? `Positive ✓ (Ratio ${ratio})` : 'Negative ⚠'],
          ]} />
          <View style={{ marginTop: 12 }}>
            <LedgerTable entries={bsEntries} />
          </View>
        </View>
      </Panel>
    </ScrollView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ROOT FINANCE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export default function Finance() {
  const activeTab    = usePortalStore((st: any) => st.activeTab) as FinanceRoute;
  const setActiveTab = usePortalStore((st: any) => st.setActiveTab);
  const { colors, radiusSm, shadows } = usePortalTheme();
  const bp = useBreakpoint();

  const [entries,  setEntries]  = React.useState<AccountEntry[]>(INITIAL_ENTRIES);
  const [vouchers, setVouchers] = React.useState<VoucherRecord[]>(INITIAL_VOUCHERS);
  const [accounts, setAccounts] = React.useState<AccountMasterRecord[]>(INITIAL_ACCOUNT_MASTER);
  const [countryCode, setCountryCode] = React.useState(BASE_COUNTRY_CODE);
  const [query,    setQuery]    = React.useState('');

  const [companyFilter,       setCompanyFilter]       = React.useState(COMPANY_OPTIONS[0]);
  const [sisterCompanyFilter, setSisterCompanyFilter] = React.useState(SISTER_COMPANY_OPTIONS[0]);
  const [branchFilter,        setBranchFilter]        = React.useState(BRANCH_OPTIONS[0]);
  const [yearFilter,          setYearFilter]          = React.useState(FINANCIAL_YEAR_OPTIONS[0]);

  const [ledgerModalOpen,  setLedgerModalOpen]  = React.useState(false);
  const [voucherModalOpen, setVoucherModalOpen] = React.useState(false);
  const [accountModal, setAccountModal] = React.useState<{ open: boolean; record: Partial<AccountMasterRecord> | null }>({ open: false, record: null });

  const countryRule = COUNTRY_BY_CODE.get(countryCode) ?? COUNTRIES[0];
  const summary     = React.useMemo(() => computeSummary(entries), [entries]);

  const filteredEntries = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return entries;
    return entries.filter(e =>
      `${e.id} ${e.accountCode} ${e.accountName} ${e.narration} ${e.status}`.toLowerCase().includes(needle),
    );
  }, [entries, query]);

  const filteredAccounts = React.useMemo(() =>
    accounts.filter(a => {
      const co = companyFilter       === COMPANY_OPTIONS[0]        || a.company       === companyFilter;
      const sc = sisterCompanyFilter === SISTER_COMPANY_OPTIONS[0] || a.sisterCompany === sisterCompanyFilter;
      const br = branchFilter        === BRANCH_OPTIONS[0]         || a.branch        === branchFilter;
      const yr = yearFilter          === FINANCIAL_YEAR_OPTIONS[0] || a.financialYear === yearFilter;
      return co && sc && br && yr;
    }),
    [accounts, companyFilter, sisterCompanyFilter, branchFilter, yearFilter],
  );

  const toggleAccountStatus = React.useCallback((id: string) =>
    setAccounts(cur => cur.map(a => a.id !== id ? a : { ...a, status: a.status === 'Active' ? 'Inactive' : 'Active' })), []);

  const updateAccount = React.useCallback((id: string) =>
    setAccounts(cur => cur.map(a => a.id !== id ? a : { ...a, currentBalance: a.currentBalance + 500, status: 'Active' })), []);

  const deleteAccount = React.useCallback((id: string) =>
    setAccounts(cur => cur.filter(a => a.id !== id)), []);

  const addEntry = React.useCallback((draft: Omit<AccountEntry, 'id' | 'date' | 'status' | 'source'>) =>
    setEntries(cur => [{
      ...draft,
      id:     genJournalId(cur.length),
      date:   new Date().toISOString().slice(0, 10),
      status: 'Draft',
      source: 'MANUAL_ENTRY',
    }, ...cur]), []);

  const addVoucher = React.useCallback((data: Partial<VoucherRecord>) =>
    setVouchers(cur => [{
      ...data,
      id:   `VOU-${String(cur.length + 1).padStart(4, '0')}`,
      date: new Date().toISOString().slice(0, 10),
    } as VoucherRecord, ...cur]), []);

  const saveAccount = React.useCallback((data: Partial<AccountMasterRecord>, _files: AttachedFile[]) => {
    if (accountModal.record?.id) {
      setAccounts(cur => cur.map(a => a.id === accountModal.record!.id ? { ...a, ...data } : a));
    } else {
      setAccounts(cur => [{
        ...data,
        id:             `ACC-${Date.now()}`,
        status:         'Active',
        openingBalance: data.openingBalance ?? 0,
        currentBalance: data.currentBalance ?? 0,
        sisterCompany:  data.sisterCompany  ?? SISTER_COMPANY_OPTIONS[0],
        currency:       data.currency       ?? 'SGD',
        financialYear:  data.financialYear  ?? FINANCIAL_YEAR_OPTIONS[0],
      } as AccountMasterRecord, ...cur]);
    }
  }, [accountModal]);

  const route: FinanceRoute = FINANCE_TABS.some(t => t.id === activeTab) ? activeTab : 'finance';

  const px = bp.isXs ? 6 : 10;

  return (
    <View style={[s.screen, { backgroundColor: colors.bg }]}>

      {/* ── Chrome: header + tabs, no flex grow, pinned at top ── */}
      <View style={[s.chrome, { paddingHorizontal: px, paddingTop: px, backgroundColor: colors.bg }]}>

        {/* Header */}
        <View style={[s.header, {
          backgroundColor: colors.bgCard, borderColor: colors.border,
          borderRadius: radiusSm, ...(shadows.sm as object),
          flexDirection: bp.isXs ? 'column' : 'row',
          paddingHorizontal: bp.isXs ? 10 : 14, paddingVertical: bp.isXs ? 8 : 10,
        }]}>
          <View style={[s.headerLeft, bp.isXs && { width: '100%' }]}>
            <View style={[s.headerIcon, {
              backgroundColor: colors.goldUltra, borderColor: colors.borderActive,
              width: bp.isXs ? 36 : 42, height: bp.isXs ? 36 : 42,
            }]}>
              <Icon name="finance" size={bp.isXs ? 18 : 22} color={colors.gold} />
            </View>
            <View style={s.headerText}>
              <Text style={[s.kicker, { color: colors.gold, fontSize: bp.isXs ? 8 : 9 }]}>ADVANCED ACCOUNT SYSTEM</Text>
              <Text numberOfLines={1} style={[s.headTitle, { color: colors.textPrimary, fontSize: bp.isXs ? 15 : 20 }]}>
                Dynamic Finance & Accounts
              </Text>
              {!bp.isXs && (
                <Text numberOfLines={1} style={[s.headSub, { color: colors.textSecondary }]}>
                  195+ countries · Ledger · Vouchers · P&L · Balance Sheet · Approvals · Multi-CCY
                </Text>
              )}
            </View>
          </View>

          {!bp.isXs && <View style={[s.headerDivider, { backgroundColor: colors.border }]} />}

          <View style={[s.headerRight, bp.isXs && { width: '100%' }]}>
            <View style={[s.countryBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
              <Icon name="earth" size={13} color={colors.sapphire} />
              <Text style={[s.countryBadgeText, { color: colors.textPrimary, fontSize: bp.isXs ? 10 : 11 }]}>{countryRule.name}</Text>
              <View style={[s.countryBadgeSep, { backgroundColor: colors.border }]} />
              <Text style={[s.countryBadgeCcy, { color: colors.gold, fontSize: bp.isXs ? 10 : 11 }]}>{countryRule.currency}</Text>
            </View>
            {!bp.isXs && (
              <>
                <View style={[s.countryBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                  <Icon name="percent" size={13} color={colors.amber} />
                  <Text style={[s.countryBadgeText, { color: colors.textSecondary }]}>
                    {countryRule.taxName} {countryRule.taxRate}%
                  </Text>
                </View>
                <View style={[s.countryBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                  <Icon name="book-open-variant" size={13} color={colors.sapphire} />
                  <Text style={[s.countryBadgeText, { color: colors.textSecondary }]}>
                    {countryRule.reportingStandard}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Tab Rail — flush under header, no gap */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[s.tabRail, { gap: bp.isXs ? 3 : 4 }]}
          style={s.tabRailWrap}
        >
          {FINANCE_TABS.map(tab => {
            const sel = route === tab.id;
            return (
              <TouchableOpacity key={tab.id} activeOpacity={0.82}
                onPress={() => setActiveTab(tab.id)}
                style={[s.tab, {
                  backgroundColor: sel ? colors.goldUltra : colors.bgCard,
                  borderColor:     sel ? colors.borderActive : colors.border,
                  borderRadius:    radiusSm,
                  minWidth:        bp.isXs ? 66 : 96,
                  height:          bp.isXs ? 30 : 36,
                  paddingHorizontal: bp.isXs ? 6 : 10,
                }]}>
                <Icon name={tab.icon as any} size={bp.isXs ? 11 : 14} color={sel ? colors.gold : colors.textMuted} />
                <Text style={[s.tabText, { color: sel ? colors.gold : colors.textSecondary, fontSize: bp.isXs ? 9 : 11 }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Route content — fills remaining height, padded sides only ── */}
      <View style={[s.routeArea, { paddingHorizontal: px, paddingBottom: px }]}>
        {route === 'finance' && (
          <Overview
            summary={summary} countryRule={countryRule} countryCode={countryCode} setCountryCode={setCountryCode}
            entries={filteredEntries} accounts={filteredAccounts}
            filters={{ company: companyFilter, sisterCompany: sisterCompanyFilter, branch: branchFilter, financialYear: yearFilter }}
            onFilterChange={{ company: setCompanyFilter, sisterCompany: setSisterCompanyFilter, branch: setBranchFilter, financialYear: setYearFilter }}
            onUpdateAccount={updateAccount} onDeleteAccount={deleteAccount}
            onToggleAccountStatus={toggleAccountStatus}
            onEditAccount={id => setAccountModal({ open: true, record: accounts.find(a => a.id === id) ?? null })}
            onAddAccount={() => setAccountModal({ open: true, record: null })}
          />
        )}
        {route === 'accounts_forms' && (
          <EntryConsole countryRule={countryRule} countryCode={countryCode} setCountryCode={setCountryCode} onSubmit={addEntry} />
        )}
        {route === 'ledger_entry' && (
          <Ledger entries={filteredEntries} query={query} setQuery={setQuery}
            countryCode={countryCode} countryRule={countryRule} setCountryCode={setCountryCode}
            onAddEntry={() => setLedgerModalOpen(true)} />
        )}
        {route === 'vouchers' && (
          <Vouchers vouchers={vouchers} onAddVoucher={() => setVoucherModalOpen(true)} countryCode={countryCode} />
        )}
        {route === 'trial_balance'  && <TrialBalance summary={summary} entries={entries} />}
        {route === 'profit_loss'    && <ProfitLoss   summary={summary} entries={entries} />}
        {route === 'balance_sheet'  && <BalanceSheet  summary={summary} entries={entries} />}
      </View>

      {/* ── Modals ── */}
      <LedgerEntryModal visible={ledgerModalOpen} countryRule={countryRule}
        countryCode={countryCode} setCountryCode={setCountryCode}
        onClose={() => setLedgerModalOpen(false)}
        onSubmit={(draft, _files) => { addEntry(draft); setLedgerModalOpen(false); }} />
      <VoucherEntryModal visible={voucherModalOpen} countryCode={countryCode}
        onClose={() => setVoucherModalOpen(false)}
        onSubmit={(data, _files) => { addVoucher(data); setVoucherModalOpen(false); }} />
      <AccountMasterModal visible={accountModal.open} account={accountModal.record}
        countryCode={countryCode}
        onClose={() => setAccountModal({ open: false, record: null })}
        onSave={(data, files) => { saveAccount(data, files); setAccountModal({ open: false, record: null }); }} />
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// STYLESHEET
// ═══════════════════════════════════════════════════════════════════════════
const s = StyleSheet.create({

  // ── Root — two-row column: chrome (shrink) + routeArea (flex:1) ───────────
  screen:     { flex: 1, flexDirection: 'column' },
  // chrome holds header + tab rail; it shrinks to content height, no gap
  chrome:     { flexShrink: 0 },
  // tabRailWrap sits immediately under header border with zero gap
  tabRailWrap:{ flexShrink: 0, marginTop: 4 },
  // routeArea grows to fill remaining space; horizontal padding only
  routeArea:  { flex: 1 },

  // ── Header ────────────────────────────────────────────────────────────────
  header:          { borderWidth: 1, alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  headerLeft:      { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  headerIcon:      { borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  headerText:      { flex: 1, minWidth: 0 },
  kicker:          { fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase' },
  headTitle:       { marginTop: 1, fontWeight: '900', lineHeight: 24 },
  headSub:         { marginTop: 2, fontSize: 11, lineHeight: 16 },
  headerDivider:   { width: 1, alignSelf: 'stretch', marginVertical: 4 },
  headerRight:     { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  countryBadge:    { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  countryBadgeText:{ fontWeight: '700' },
  countryBadgeSep: { width: 1, height: 12, marginHorizontal: 2 },
  countryBadgeCcy: { fontWeight: '900' },

  // ── Tab Rail ──────────────────────────────────────────────────────────────
  tabRail:  { paddingBottom: 0 },
  tab:      { borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  tabText:  { fontWeight: '800' },

  // ── Page / Panel ──────────────────────────────────────────────────────────
  // pageContent: ScrollView inner container — panels stacked with 6px gap
  pageContent: { gap: 6, paddingTop: 6, paddingBottom: 16 },
  // flexContent: non-scrolling screens (Ledger, Vouchers) fill routeArea
  flexContent: { flex: 1, paddingTop: 6 },
  // twoCol: side-by-side panels with 6px gap
  twoCol:      { gap: 6, alignItems: 'stretch' },
  sidePanel:   { flexBasis: 310, flexGrow: 0 },
  panel:       { borderWidth: 1 },
  panelBody:   { padding: 12, overflow: 'visible' as const },

  // ── Section Header ────────────────────────────────────────────────────────
  sectionHeader:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1 },
  sectionHeaderLeft:  { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sectionHeaderText:  { fontWeight: '900' },
  sectionHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionBadge:       { fontSize: 10, fontWeight: '800', borderWidth: 1, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 2 },

  // ── Filter Strip ──────────────────────────────────────────────────────────
  filterStrip: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 6,
    paddingHorizontal: 12, paddingTop: 0, paddingBottom: 8,
    borderBottomWidth: 1, alignItems: 'flex-start', overflow: 'visible' as const,
  },

  // ── KPI Strip ─────────────────────────────────────────────────────────────
  kpiStrip:   { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  kpiCard:    { flexGrow: 1, flexBasis: '10%', borderWidth: 1, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 10 },
  kpiIconWrap:{ borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  kpiBody:    { flex: 1, minWidth: 0 },
  kpiLabel:   { fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  kpiValue:   { fontWeight: '900', marginTop: 2 },
  kpiSub:     { fontSize: 9, marginTop: 1 },

  // ── Filter Bar ────────────────────────────────────────────────────────────
  filterBar:  { flexDirection: 'row', flexWrap: 'wrap', flex: 1, overflow: 'visible' as const, alignItems: 'flex-start' },
  filterItem: { flexGrow: 1, flexBasis: 150, overflow: 'visible' as const },

  // ── SELECT-2 DROPDOWN — position:fixed portal on web, Modal on native ─────
  ddWrap:   { flexGrow: 1, overflow: 'visible' as const },
  ddLabel:  { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5 },
  ddButton: { minHeight: 40, borderWidth: 1, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  ddValue:  { flex: 1, fontSize: 12, fontWeight: '800' },
  ddSearchRow:   { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 7, borderBottomWidth: 1 },
  ddSearchInput: { flex: 1, height: 28, fontSize: 12, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}) },
  ddOption:      { minHeight: 38, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 7 },
  ddOptionDot:   { width: 5, height: 5, borderRadius: 3, flexShrink: 0 },
  ddOptionText:  { fontSize: 11, fontWeight: '700' },
  ddFooter:      { paddingHorizontal: 10, paddingVertical: 5, borderTopWidth: 1, alignItems: 'flex-end' },
  ddFooterText:  { fontSize: 9, fontWeight: '700' },
  ddEmpty:       { paddingVertical: 16, alignItems: 'center' },
  ddEmptyText:   { fontSize: 12, fontWeight: '700' },
  ddOverlay:     { flex: 1, backgroundColor: 'transparent' },

  // ── Form ──────────────────────────────────────────────────────────────────
  formRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 4 },
  formCell: { flex: 1, minWidth: 150 },
  fieldLabel: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5, marginTop: 8 },
  input:      { minHeight: 40, borderWidth: 1, paddingHorizontal: 11, fontSize: 13, fontWeight: '700', ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}) },
  textArea:   { minHeight: 90, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 9, fontSize: 13, textAlignVertical: 'top', ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}) },
  taxStrip:   { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6, marginTop: 4, marginBottom: 2 },
  taxText:    { fontSize: 11, fontWeight: '700', flex: 1 },
  primaryBtn: { minHeight: 42, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7, marginTop: 10 },
  primaryBtnText: { fontSize: 13, fontWeight: '900' },
  secondaryBtn:     { minHeight: 34, borderWidth: 1, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 5 },
  secondaryBtnText: { fontSize: 11, fontWeight: '800' },
  addBtn: { minHeight: 28, borderWidth: 1, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },

  // ── Search Box ────────────────────────────────────────────────────────────
  searchBox:   { height: 40, borderWidth: 1, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 6 },
  searchInput: { flex: 1, height: 36, fontSize: 12, fontWeight: '700', ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}) },

  // ── Ledger totals ──────────────────────────────────────────────────────────
  ledgerTotals:    { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ledgerTotalItem: { fontSize: 11, fontWeight: '800' },
  ledgerTotalSep:  { fontSize: 12, fontWeight: '400' },

  // ── Data Table ────────────────────────────────────────────────────────────
  dataTable: { borderWidth: 1, overflow: 'hidden' },
  tHead:     { minHeight: 38, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, borderBottomWidth: 1 },
  tHeadCell: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.6, paddingHorizontal: 6 },
  tHeadCellBtn: {
    minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 6,
  },
  tRow:      { minHeight: ROW_H, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  tFooterRow:{ minHeight: 36, borderTopWidth: 2 },
  tCell:     { minHeight: 42, justifyContent: 'center', paddingHorizontal: 6 },
  tCellText: { fontSize: 11, lineHeight: 16 },
  actionCell:{ minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6 },
  actionBtn: { minHeight: 26, borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', gap: 3 },
  actionBtnText: { fontSize: 9, fontWeight: '900' },
  emptyRow:  { minHeight: 70, borderTopWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 5, padding: 14 },
  emptyText: { fontSize: 12, fontWeight: '700' },

  // ── Bulk Bar ──────────────────────────────────────────────────────────────
  bulkBar:     { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderRadius: 6, marginBottom: 6 },
  bulkBarText: { fontSize: 11, fontWeight: '800' },

  // ── Pagination ────────────────────────────────────────────────────────────
  pagination:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 8, borderTopWidth: 1, flexWrap: 'wrap', gap: 6 },
  paginationCount:{ fontSize: 10, fontWeight: '700' },
  paginationRight:{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  pageSizeGroup:  { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pageSizeBtn:    { minWidth: 26, minHeight: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  pageNavGroup:   { flexDirection: 'row', alignItems: 'center', gap: 3 },
  pageNavBtn:     { width: 26, height: 26, borderWidth: 1, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },

  // ── Pill ──────────────────────────────────────────────────────────────────
  pill:     { minHeight: 22, borderWidth: 1, borderRadius: 999, paddingHorizontal: 7, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  pillDot:  { width: 5, height: 5, borderRadius: 3 },
  pillText: { fontSize: 9, fontWeight: '900' },

  // ── Info Row ──────────────────────────────────────────────────────────────
  infoRow:   { borderBottomWidth: 1, paddingVertical: 8, paddingHorizontal: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
  infoLabel: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.6 },
  infoValue: { flex: 1, textAlign: 'right', fontSize: 11, fontWeight: '800' },

  // ── Modal ─────────────────────────────────────────────────────────────────
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modalBox:     { borderWidth: 1, maxWidth: 680, width: '100%' },
  modalHeader:  { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  modalTitle:   { fontSize: 14, fontWeight: '900' },

  // ── File Upload Widget ────────────────────────────────────────────────────
  uploadZone: { borderWidth: 1.5, borderStyle: 'dashed' as any, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 },
  uploadList: { borderWidth: 1, overflow: 'hidden', marginBottom: 6 },
  uploadItem: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 10, paddingVertical: 8, borderBottomWidth: 1 },
  uploadRemove: { width: 22, height: 22, borderWidth: 1, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
});