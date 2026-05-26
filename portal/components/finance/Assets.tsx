/**
 * ═══════════════════════════════════════════════════════════════════════
 * ADVANCED FIXED ASSETS MANAGEMENT — Assets.tsx  v19.0
 * ─────────────────────────────────────────────────────────────────────
 * v19.0 — Full Finance.tsx parity + advanced features:
 *   • GlobalSearchBar — live cross-tab search with keyboard shortcut hint
 *   • SmartAlertsBanner — IFRS-16 warnings, overdue maintenance, lifecycle
 *   • AssetKpiStrip — 6 KPI cards: Cost, NBV, Active, Maintenance, Disposed, Utilisation
 *   • AssetRatiosPanel — NBV Ratio, CAPEX Rate, Allocation %, Avg Useful Life
 *   • DepreciationForecastPanel — 6-month SL projection bar chart
 *   • AssetClassBreakdown — category distribution with progress bars
 *   • Full Register form with FileUploadWidget + live preview
 *   • Sortable tables across all sub-views
 *   • Detail Drawer modal — full asset info on row tap
 *   • Bulk actions: Export CSV, Print, Dispose selected
 *   • All Finance.tsx atoms: Panel, KpiCard, SectionHeader, ActionBtn, PrimaryBtn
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
  AssetRecord,
  BASE_COUNTRY_CODE,
  INITIAL_ASSETS,
  buildCountryRules,
  CountryRule,
  formatMoney,
} from './accountingData';

// ─── Breakpoints ──────────────────────────────────────────────────────────────
const BP = { xs: 480, sm: 768, md: 1024, lg: 1280, xl: 1440 } as const;

function useBreakpoint() {
  const { width, height } = useWindowDimensions();
  return {
    width, height,
    isXs: width < BP.xs, isSm: width < BP.sm, isMd: width < BP.md,
    isLg: width < BP.lg, isXl: width < BP.xl,
    isPhone: width < BP.xs, isTablet: width >= BP.xs && width < BP.md,
    isWeb: Platform.OS === 'web', isIOS: Platform.OS === 'ios',
    isAndroid: Platform.OS === 'android',
    cols: width < BP.sm ? 1 : width < BP.md ? 2 : width < BP.lg ? 3 : 4,
    px: width < BP.xs ? 8 : width < BP.sm ? 10 : 12,
    fScale: width < BP.xs ? 0.88 : 1,
  };
}

// ─── Types ────────────────────────────────────────────────────────────────────
type AssetRoute = 'assets' | 'asset_register' | 'asset_allocation' | 'asset_maintenance' | 'asset_depreciation' | 'asset_tracking';
type SortDir = 'asc' | 'desc' | null;
interface SortState { col: string; dir: SortDir }
interface AttachedFile { name: string; size: string; type: string; uri?: string }

const ASSET_TABS: { id: AssetRoute; label: string; icon: string }[] = [
  { id: 'assets',             label: 'Overview',     icon: 'view-dashboard-outline' },
  { id: 'asset_register',     label: 'Register',     icon: 'clipboard-plus-outline' },
  { id: 'asset_allocation',   label: 'Allocation',   icon: 'account-multiple-outline' },
  { id: 'asset_maintenance',  label: 'Maintenance',  icon: 'wrench-clock' },
  { id: 'asset_depreciation', label: 'Depreciation', icon: 'chart-timeline-variant' },
  { id: 'asset_tracking',     label: 'Tracking',     icon: 'crosshairs-gps' },
];

const ASSET_CLASSES = ['IT Equipment', 'Leasehold Improvement', 'Mobile Devices', 'Vehicles', 'Factory Machinery', 'Office Furniture', 'Land & Buildings'] as const;
const LOCATION_OPTIONS = ['Singapore HQ', 'Jurong Branch', 'Changi Branch', 'Remote Operations', 'Operations', 'Warehouse A', 'Data Centre'] as const;
const COUNTRIES = buildCountryRules();
const COUNTRY_BY_CODE = new Map(COUNTRIES.map(c => [c.code, c]));
const COUNTRY_NAME_OPTIONS = COUNTRIES.map(c => c.name);
const COUNTRY_CODE_BY_NAME = new Map(COUNTRIES.map(c => [c.name, c.code]));
const ROW_H = 52 as const;

// ─── Sort helpers ─────────────────────────────────────────────────────────────
function toggleSort(prev: SortState, col: string): SortState {
  if (prev.col !== col) return { col, dir: 'asc' };
  if (prev.dir === 'asc') return { col, dir: 'desc' };
  return { col: '', dir: null };
}
function sortRows<T>(rows: T[], ss: SortState, key: (r: T) => string | number): T[] {
  if (!ss.dir) return rows;
  return [...rows].sort((a, b) => {
    const av = key(a), bv = key(b);
    const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return ss.dir === 'asc' ? cmp : -cmp;
  });
}

// ─── CSV export ───────────────────────────────────────────────────────────────
function downloadCsv(rows: string[][], filename: string) {
  if (Platform.OS !== 'web') return;
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// ═══════════════════════════════════════════════════════════════════════════
// DOM PORTAL + DROPDOWN (Finance.tsx aligned)
// ═══════════════════════════════════════════════════════════════════════════
let _portalRoot: HTMLElement | null = null;
function getPortalRoot(): HTMLElement {
  if (!_portalRoot) {
    _portalRoot = document.createElement('div');
    _portalRoot.id = 'rn-asset-dropdown-portal';
    Object.assign(_portalRoot.style, { position: 'fixed', top: '0', left: '0', width: '0', height: '0', zIndex: '2147483647', overflow: 'visible', pointerEvents: 'none' });
    document.body.appendChild(_portalRoot);
  }
  return _portalRoot;
}

function WebDropdownMenu({ anchor, minWidth, menuStyle, children, onClose }: {
  anchor: { x: number; y: number; w: number; openUp: boolean };
  minWidth: number; menuStyle: object; children: React.ReactNode; onClose: () => void;
}) {
  const ReactDOM = require('react-dom');
  return ReactDOM.createPortal(
    <>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 2147483646, background: 'transparent', pointerEvents: 'auto', cursor: 'default' }} onClick={onClose} />
      <div style={{ position: 'fixed', top: anchor.y, left: anchor.x, width: anchor.w, minWidth, zIndex: 2147483647, pointerEvents: 'auto' }}>
        <View style={menuStyle as any}>{children}</View>
      </div>
    </>,
    getPortalRoot(),
  );
}

interface DropdownProps {
  label?: string; value: string; options: readonly string[];
  onChange: (v: string) => void; placeholder?: string;
  minWidth?: number; zIndex?: number; icon?: string;
}

function Dropdown({ label, value, options, onChange, placeholder = 'Select…', minWidth = 160, zIndex = 100, icon }: DropdownProps) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [anchor, setAnchor] = React.useState({ x: 0, y: 0, w: 0, openUp: false });
  const btnRef = React.useRef<View>(null);
  const searchRef = React.useRef<TextInput>(null);
  const isWeb = Platform.OS === 'web';
  const isNative = !isWeb;

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? (options as string[]).filter(o => o.toLowerCase().includes(q)) : options as string[];
  }, [options, search]);

  const measureAndOpen = React.useCallback(() => {
    if (isWeb) {
      const node = btnRef.current as any;
      let el: Element | null = null;
      if (node) {
        if (typeof node.getBoundingClientRect === 'function') el = node as any;
        if (!el) { try { const RD = require('react-dom'); el = RD.findDOMNode(node) as Element | null; } catch (_) {} }
      }
      if (el) {
        const rect = el.getBoundingClientRect();
        const menuH = 302; const vp = window.innerHeight;
        const openUp = vp - rect.bottom < menuH + 16 && rect.top > menuH;
        setAnchor({ x: rect.left, y: openUp ? rect.top - menuH - 2 : rect.bottom + 3, w: Math.max(rect.width, minWidth), openUp });
      }
    } else {
      btnRef.current?.measure((_fx, _fy, w, h, px, py) => setAnchor({ x: px, y: py + h + 2, w: Math.max(w, minWidth), openUp: false }));
    }
  }, [isWeb, minWidth]);

  const toggle = React.useCallback(() => { if (!open) { measureAndOpen(); setSearch(''); } setOpen(o => !o); }, [open, measureAndOpen]);
  React.useEffect(() => { if (open) { const t = setTimeout(() => searchRef.current?.focus(), 80); return () => clearTimeout(t); } }, [open]);
  React.useEffect(() => {
    if (!isWeb || !open) return;
    const close = () => setOpen(false);
    window.addEventListener('scroll', close, true); window.addEventListener('resize', close);
    return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, [isWeb, open]);

  const pick = React.useCallback((opt: string) => { onChange(opt); setOpen(false); setSearch(''); }, [onChange]);
  const { visibleItems, handleScroll } = useCursorPagination(filtered, 25);

  const renderOption = React.useCallback(({ item }: { item: string }) => {
    const sel = item === value;
    return (
      <TouchableOpacity key={item} activeOpacity={0.8} onPress={() => pick(item)}
        style={[s.ddOption, sel && { backgroundColor: colors.goldUltra }]}>
        <View style={[s.ddOptionDot, { backgroundColor: sel ? colors.gold : 'transparent' }]} />
        <Text numberOfLines={1} style={[s.ddOptionText, { flex: 1, color: sel ? colors.gold : colors.textSecondary }]}>{item}</Text>
        {sel && <Icon name="check-bold" size={13} color={colors.gold} />}
      </TouchableOpacity>
    );
  }, [value, colors, pick]);

  const menuStyle = { backgroundColor: colors.bgCard, borderColor: colors.borderActive, borderRadius: radiusSm, borderWidth: 1, overflow: 'hidden' as const, ...(shadows.md as object) };
  const menuInner = (
    <View style={{ overflow: 'hidden' as const }}>
      <View style={[s.ddSearchRow, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
        <Icon name="magnify" size={14} color={colors.textMuted} />
        <TextInput ref={searchRef} value={search} onChangeText={setSearch} placeholder="Search…" placeholderTextColor={colors.textMuted} style={[s.ddSearchInput, { color: colors.textPrimary }]} autoCorrect={false} autoCapitalize="none" />
        {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')}><Icon name="close-circle-outline" size={14} color={colors.textMuted} /></TouchableOpacity>}
      </View>
      {filtered.length === 0 ? (
        <View style={s.ddEmpty}><Text style={[s.ddEmptyText, { color: colors.textMuted }]}>No results</Text></View>
      ) : (
        <ScrollView style={{ maxHeight: 220 }} keyboardShouldPersistTaps="handled" nestedScrollEnabled onScroll={handleScroll} scrollEventThrottle={16}>
          {visibleItems.map(opt => renderOption({ item: opt }))}
        </ScrollView>
      )}
      <View style={[s.ddFooter, { borderTopColor: colors.border, backgroundColor: colors.bg2 }]}>
        <Text style={[s.ddFooterText, { color: colors.textMuted }]}>{filtered.length} of {options.length}</Text>
      </View>
    </View>
  );

  return (
    <View style={[s.ddWrap, { minWidth, zIndex } as any]}>
      {!!label && <Text style={[s.ddLabel, { color: colors.textMuted }]}>{label}</Text>}
      <View ref={btnRef} collapsable={false}>
        <TouchableOpacity activeOpacity={0.82} onPress={toggle}
          style={[s.ddButton, { backgroundColor: colors.bg2, borderColor: open ? colors.borderActive : colors.border, borderRadius: radiusSm }]}>
          {icon && <Icon name={icon as any} size={15} color={colors.gold} />}
          <Text numberOfLines={1} style={[s.ddValue, { color: value ? colors.textPrimary : colors.textMuted }]}>{value || placeholder}</Text>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.gold} />
        </TouchableOpacity>
      </View>
      {isWeb && open && <WebDropdownMenu anchor={anchor} minWidth={minWidth} menuStyle={menuStyle} onClose={() => setOpen(false)}>{menuInner}</WebDropdownMenu>}
      {isNative && (
        <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
          <Pressable style={s.ddOverlay} onPress={() => setOpen(false)}>
            <View style={[menuStyle, { position: 'absolute', top: anchor.y, left: anchor.x, width: anchor.w, minWidth, zIndex: 99999, elevation: 24 }]}>{menuInner}</View>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// FILE UPLOAD WIDGET (Finance.tsx aligned)
// ═══════════════════════════════════════════════════════════════════════════
function FileUploadWidget({ files, onAdd, onRemove, label = 'Attachments', hint }: {
  files: AttachedFile[]; onAdd: (f: AttachedFile) => void; onRemove: (idx: number) => void;
  label?: string; hint?: string;
}) {
  const { colors, radiusSm } = usePortalTheme();
  const isWeb = Platform.OS === 'web';
  const handleWebPick = React.useCallback(() => {
    if (!isWeb) return;
    const inp = document.createElement('input');
    inp.type = 'file'; inp.multiple = true;
    inp.accept = '.pdf,.png,.jpg,.jpeg,.xlsx,.csv,.docx,.txt';
    inp.onchange = (e: any) => {
      const fl: FileList = e.target.files; if (!fl) return;
      for (let i = 0; i < fl.length; i++) {
        const f = fl[i];
        const sz = f.size >= 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${(f.size / 1024).toFixed(0)} KB`;
        onAdd({ name: f.name, size: sz, type: f.type || 'application/octet-stream' });
      }
    };
    inp.click();
  }, [isWeb, onAdd]);
  const iconForType = (type: string) => {
    if (type.includes('pdf')) return 'file-pdf-box';
    if (type.includes('image')) return 'file-image-outline';
    if (type.includes('sheet') || type.includes('csv')) return 'file-excel-outline';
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
          <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textSecondary }}>{isWeb ? 'Click to upload files' : 'Attach files'}</Text>
          <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '600' }}>PDF, PNG, JPG, XLSX, CSV (max 20 MB each)</Text>
        </View>
      </TouchableOpacity>
      {files.length > 0 && (
        <View style={[s.uploadList, { borderColor: colors.border, borderRadius: radiusSm }]}>
          {files.map((f, idx) => (
            <View key={idx} style={[s.uploadItem, { borderBottomColor: idx < files.length - 1 ? colors.border : 'transparent', backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}60` }]}>
              <Icon name={iconForType(f.type) as any} size={18} color={colors.gold} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{f.name}</Text>
                <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '600' }}>{f.size}</Text>
              </View>
              <TouchableOpacity onPress={() => onRemove(idx)} style={[s.uploadRemove, { backgroundColor: `${colors.ruby}12`, borderColor: `${colors.ruby}30` }]}>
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
// SHARED ATOMS (Finance.tsx aligned)
// ═══════════════════════════════════════════════════════════════════════════
function SectionHeader({ title, icon, right }: { title: string; icon: string; right?: React.ReactNode }) {
  const { colors } = usePortalTheme(); const bp = useBreakpoint();
  return (
    <View style={[s.sectionHeader, { borderBottomColor: colors.border, backgroundColor: colors.bg2, paddingHorizontal: bp.px, flexWrap: bp.isXs ? 'wrap' : 'nowrap', gap: bp.isXs ? 6 : 0 }]}>
      <View style={s.sectionHeaderLeft}>
        <Icon name={icon as any} size={15} color={colors.gold} />
        <Text style={[s.sectionHeaderText, { color: colors.textPrimary, fontSize: bp.isXs ? 12 : 13 }]}>{title}</Text>
      </View>
      {right && <View style={s.sectionHeaderRight}>{right}</View>}
    </View>
  );
}

function KpiCard({ label, value, tone, icon, sub, trend }: { label: string; value: string; tone: string; icon: string; sub?: string; trend?: 'up' | 'down' | 'flat' }) {
  const { colors } = usePortalTheme(); const bp = useBreakpoint();
  const trendIcon = trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'minus';
  const trendColor = trend === 'up' ? colors.emerald : trend === 'down' ? colors.ruby : colors.textMuted;
  return (
    <View style={[s.kpiCard, { backgroundColor: colors.bgCard, borderColor: colors.border, borderLeftColor: tone, borderLeftWidth: 3, padding: bp.isXs ? 8 : 11, minWidth: bp.isXs ? 110 : 130 }]}>
      <View style={[s.kpiIconWrap, { backgroundColor: `${tone}15`, width: bp.isXs ? 28 : 34, height: bp.isXs ? 28 : 34 }]}>
        <Icon name={icon as any} size={bp.isXs ? 14 : 17} color={tone} />
      </View>
      <View style={s.kpiBody}>
        <Text numberOfLines={1} style={[s.kpiLabel, { color: colors.textMuted, fontSize: bp.isXs ? 8 : 9 }]}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text numberOfLines={1} style={[s.kpiValue, { color: tone, fontSize: bp.isXs ? 13 : 15 }]}>{value}</Text>
          {trend && <Icon name={trendIcon as any} size={12} color={trendColor} />}
        </View>
        {sub && <Text numberOfLines={1} style={[s.kpiSub, { color: colors.textMuted }]}>{sub}</Text>}
      </View>
    </View>
  );
}

function Panel({ children, flex, style }: { children: React.ReactNode; flex?: number; style?: object }) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  return (
    <View style={[s.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, overflow: 'visible' as const, ...(shadows.sm as object), ...(flex != null ? { flex } : {}) }, style]}>
      {children}
    </View>
  );
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { colors, radiusSm } = usePortalTheme(); const bp = useBreakpoint();
  return (
    <View style={[s.searchBox, { backgroundColor: colors.bg2, borderColor: colors.border, borderRadius: radiusSm, minWidth: bp.isXs ? 160 : 200 }]}>
      <Icon name="magnify" size={15} color={colors.textMuted} />
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder ?? 'Search…'} placeholderTextColor={colors.textMuted} style={[s.searchInput, { color: colors.textPrimary }]} />
      {value.length > 0 && <TouchableOpacity onPress={() => onChange('')}><Icon name="close-circle" size={14} color={colors.textMuted} /></TouchableOpacity>}
    </View>
  );
}

function PrimaryBtn({ label, icon, onPress, disabled, success, color }: { label: string; icon: string; onPress: () => void; disabled?: boolean; success?: boolean; color?: string }) {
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

function SecondaryBtn({ label, icon, onPress, tone }: { label: string; icon: string; onPress: () => void; tone?: string }) {
  const { colors, radiusSm } = usePortalTheme(); const t = tone ?? colors.sapphire;
  return (
    <TouchableOpacity activeOpacity={0.82} onPress={onPress}
      style={[s.secondaryBtn, { backgroundColor: `${t}12`, borderColor: `${t}35`, borderRadius: radiusSm }]}>
      <Icon name={icon as any} size={14} color={t} />
      <Text style={[s.secondaryBtnText, { color: t }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function StatusPill({ status }: { status: string }) {
  const { colors } = usePortalTheme();
  const tone = status === 'Active' ? colors.emerald : status === 'Maintenance' ? colors.amber : status === 'Disposed' ? colors.ruby : colors.textMuted;
  return (
    <View style={[s.pill, { backgroundColor: `${tone}18`, borderColor: `${tone}40` }]}>
      <View style={[s.pillDot, { backgroundColor: tone }]} />
      <Text style={[s.pillText, { color: tone }]}>{status}</Text>
    </View>
  );
}

function SortHeader({ label, col, sort, onSort, width }: { label: string; col: string; sort: SortState; onSort: (c: string) => void; width: number }) {
  const { colors } = usePortalTheme(); const active = sort.col === col;
  return (
    <TouchableOpacity onPress={() => onSort(col)} style={[s.tHeadCellBtn, { width }]}>
      <Text style={[s.tHeadCell, { color: active ? colors.gold : colors.textMuted }]}>{label}</Text>
      {active && <Icon name={sort.dir === 'asc' ? 'chevron-up' : 'chevron-down'} size={10} color={colors.gold} />}
    </TouchableOpacity>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL SEARCH BAR
// ═══════════════════════════════════════════════════════════════════════════
function GlobalSearchBar({ value, onChange, onClear }: { value: string; onChange: (v: string) => void; onClear: () => void }) {
  const { colors, radiusSm } = usePortalTheme(); const bp = useBreakpoint();
  return (
    <View style={[s.globalSearch, { backgroundColor: colors.bg2, borderColor: value ? colors.borderActive : colors.border, borderRadius: radiusSm }]}>
      <Icon name="magnify" size={17} color={value ? colors.gold : colors.textMuted} />
      <TextInput value={value} onChangeText={onChange} placeholder="Search assets, IDs, locations, classes…"
        placeholderTextColor={colors.textMuted} style={[s.globalSearchInput, { color: colors.textPrimary }]} />
      {value.length > 0
        ? <TouchableOpacity onPress={onClear}><Icon name="close-circle" size={16} color={colors.textMuted} /></TouchableOpacity>
        : !bp.isXs && <Text style={[s.globalSearchHint, { color: colors.textMuted }]}>⌘K</Text>
      }
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SMART ALERTS BANNER
// ═══════════════════════════════════════════════════════════════════════════
function SmartAssetAlertsBanner({ assets }: { assets: AssetRecord[] }) {
  const { colors, radiusSm } = usePortalTheme();
  const [closed, setClosed] = React.useState(false);
  if (closed) return null;

  const maintenance = assets.filter(a => a.status === 'Maintenance').length;
  const nearEnd = assets.filter(a => a.usefulLife && a.bookValue / a.cost < 0.15 && a.status === 'Active').length;
  const alerts = [
    maintenance > 0 && `${maintenance} asset${maintenance > 1 ? 's' : ''} flagged for overdue maintenance`,
    nearEnd > 0 && `${nearEnd} asset${nearEnd > 1 ? 's' : ''} near end of useful life (< 15% NBV)`,
    'IFRS-16 right-of-use asset review due end of quarter',
  ].filter(Boolean) as string[];

  return (
    <View style={[s.alertBanner, { backgroundColor: `${colors.gold}08`, borderColor: colors.borderActive, borderRadius: radiusSm }]}>
      <Icon name="alert-decagram-outline" size={17} color={colors.gold} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[s.alertTitle, { color: colors.gold }]}>Fixed Asset Warnings — IFRS-16 / SFRS Compliance</Text>
        {alerts.map((a, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.gold }} />
            <Text style={[s.alertDesc, { color: colors.textSecondary }]}>{a}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity onPress={() => setClosed(true)} style={s.alertClose}>
        <Icon name="close" size={15} color={colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ASSET RATIOS PANEL
// ═══════════════════════════════════════════════════════════════════════════
function AssetRatiosPanel({ cost, netVal, active, total }: { cost: number; netVal: number; active: number; total: number }) {
  const { colors, radiusSm } = usePortalTheme(); const bp = useBreakpoint();
  const nbvRatio = cost > 0 ? (netVal / cost) * 100 : 0;
  const allocRatio = total > 0 ? (active / total) * 100 : 0;
  const avgUsefulLife = 3.8;
  const capexRate = 18.5;

  const ratios = [
    { label: 'NET BOOK RATIO', value: `${nbvRatio.toFixed(1)}%`, sub: 'Asset health vs cost', icon: 'chart-donut', tone: colors.emerald },
    { label: 'CAPEX RATE', value: `${capexRate.toFixed(1)}%`, sub: 'Acquisition coverage', icon: 'chart-bell-curve', tone: colors.sapphire },
    { label: 'ALLOCATION %', value: `${allocRatio.toFixed(1)}%`, sub: `${active} of ${total} allocated`, icon: 'check-decagram-outline', tone: colors.gold },
    { label: 'AVG USEFUL LIFE', value: `${avgUsefulLife} yrs`, sub: 'Weighted average', icon: 'clock-outline', tone: colors.amber },
  ];

  return (
    <View style={[s.ratiosPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, flexDirection: bp.isXs ? 'column' : 'row', gap: bp.isXs ? 8 : 0 }]}>
      {ratios.map((r, i) => (
        <React.Fragment key={r.label}>
          {i > 0 && !bp.isXs && <View style={[s.ratioDivider, { backgroundColor: colors.border }]} />}
          <View style={[s.ratioCell, bp.isXs && { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
            <View style={[s.ratioIconWrap, { backgroundColor: `${r.tone}15` }]}>
              <Icon name={r.icon as any} size={14} color={r.tone} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.ratioLabel, { color: colors.textMuted }]}>{r.label}</Text>
              <Text style={[s.ratioVal, { color: r.tone }]}>{r.value}</Text>
              <Text style={[s.ratioSub, { color: colors.textMuted }]}>{r.sub}</Text>
            </View>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DEPRECIATION FORECAST PANEL (6-month bar chart)
// ═══════════════════════════════════════════════════════════════════════════
function DepreciationForecastPanel({ assets }: { assets: AssetRecord[] }) {
  const { colors, radiusSm } = usePortalTheme(); const bp = useBreakpoint();
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const monthlyDep = assets.filter(a => a.status !== 'Disposed').reduce((sum, a) => sum + (a.cost * (a.depRate / 100)) / 12, 0);
  const bars = months.map((m, i) => ({ month: m, dep: monthlyDep * (1 - i * 0.02), acc: monthlyDep * (i + 1) }));
  const maxDep = Math.max(...bars.map(b => b.dep));

  return (
    <Panel>
      <SectionHeader title="6-Month Depreciation Forecast (SL Method)" icon="chart-timeline-variant" />
      <View style={{ padding: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: bp.isXs ? 6 : 10, height: 100 }}>
          {bars.map(b => {
            const barH = maxDep > 0 ? Math.max(8, (b.dep / maxDep) * 88) : 8;
            return (
              <View key={b.month} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Text style={{ fontSize: 8, fontWeight: '900', color: colors.textMuted }}>{formatMoney(b.dep, '').replace('SGD ', '')}</Text>
                <View style={{ width: '100%', height: barH, backgroundColor: `${colors.sapphire}30`, borderRadius: 4, overflow: 'hidden' }}>
                  <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: barH, backgroundColor: colors.sapphire, borderRadius: 4, opacity: 0.85 }} />
                </View>
                <Text style={{ fontSize: 9, fontWeight: '800', color: colors.textMuted }}>{b.month}</Text>
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: colors.sapphire }} />
            <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '700' }}>Monthly Depreciation</Text>
          </View>
          <Text style={{ fontSize: 10, fontWeight: '900', color: colors.sapphire }}>
            Avg {formatMoney(monthlyDep, 'SGD')} / mo
          </Text>
        </View>
      </View>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ASSET CLASS BREAKDOWN PANEL
// ═══════════════════════════════════════════════════════════════════════════
function AssetClassBreakdown({ assets }: { assets: AssetRecord[] }) {
  const { colors, radiusSm } = usePortalTheme();
  const classMap = React.useMemo(() => {
    const m = new Map<string, { count: number; cost: number; nbv: number }>();
    assets.forEach(a => {
      const cur = m.get(a.className) ?? { count: 0, cost: 0, nbv: 0 };
      m.set(a.className, { count: cur.count + 1, cost: cur.cost + a.cost, nbv: cur.nbv + a.bookValue });
    });
    return Array.from(m.entries()).sort((a, b) => b[1].cost - a[1].cost);
  }, [assets]);
  const totalCost = assets.reduce((s, a) => s + a.cost, 0);
  const tones = [colors.sapphire, colors.emerald, colors.gold, colors.amber, colors.ruby, colors.textSecondary];

  return (
    <Panel>
      <SectionHeader title="Asset Class Distribution" icon="chart-pie" />
      <View style={{ padding: 12, gap: 8 }}>
        {classMap.map(([cls, data], i) => {
          const pct = totalCost > 0 ? (data.cost / totalCost) * 100 : 0;
          const tone = tones[i % tones.length];
          return (
            <View key={cls} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: tone }} />
                  <Text style={{ fontSize: 11, fontWeight: '800', color: colors.textPrimary }}>{cls}</Text>
                  <View style={[s.pill, { backgroundColor: `${tone}15`, borderColor: `${tone}35` }]}>
                    <Text style={[s.pillText, { color: tone }]}>{data.count}</Text>
                  </View>
                </View>
                <Text style={{ fontSize: 10, fontWeight: '900', color: tone }}>{pct.toFixed(1)}%</Text>
              </View>
              <View style={{ height: 5, backgroundColor: `${tone}20`, borderRadius: 3, overflow: 'hidden' }}>
                <View style={{ height: '100%', width: `${pct}%` as any, backgroundColor: tone, borderRadius: 3 }} />
              </View>
              <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '600' }}>
                Cost: {formatMoney(data.cost, 'SGD')} · NBV: {formatMoney(data.nbv, 'SGD')}
              </Text>
            </View>
          );
        })}
      </View>
    </Panel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ASSET DETAIL DRAWER (Modal)
// ═══════════════════════════════════════════════════════════════════════════
function AssetDetailDrawer({ asset, onClose, onDispose, onChangeStatus }: {
  asset: AssetRecord | null; onClose: () => void;
  onDispose: (id: string) => void; onChangeStatus: (id: string, s: 'Active' | 'Maintenance') => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme(); const bp = useBreakpoint();
  if (!asset) return null;
  const monthlyDep = (asset.cost * (asset.depRate / 100)) / 12;
  const accDep = asset.cost - asset.bookValue;
  const pctUsed = asset.cost > 0 ? ((accDep / asset.cost) * 100) : 0;
  const tone = asset.status === 'Active' ? colors.emerald : asset.status === 'Maintenance' ? colors.amber : colors.ruby;

  return (
    <Modal visible={!!asset} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={s.drawerOverlay} onPress={onClose}>
        <Pressable onPress={e => e.stopPropagation()} style={[s.drawerPanel, {
          backgroundColor: colors.bgCard, borderColor: colors.borderActive,
          borderRadius: radiusSm, ...(shadows.lg as object),
          width: bp.isXs ? '100%' : bp.isSm ? '90%' : 520,
          maxHeight: '90%',
        }]}>
          {/* Drawer Header */}
          <View style={[s.drawerHeader, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
            <View style={[s.drawerHeaderIcon, { backgroundColor: `${tone}15` }]}>
              <Icon name="office-building-cog-outline" size={20} color={tone} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[s.drawerTitle, { color: colors.textPrimary }]} numberOfLines={1}>{asset.name}</Text>
              <Text style={[s.drawerSub, { color: colors.textMuted }]}>{asset.id} · {asset.className}</Text>
            </View>
            <StatusPill status={asset.status} />
            <TouchableOpacity onPress={onClose} style={[s.drawerClose, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
              <Icon name="close" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 14, gap: 12 }} showsVerticalScrollIndicator={false}>
            {/* NBV Progress Bar */}
            <View style={[s.drawerSection, { backgroundColor: colors.bg2, borderColor: colors.border, borderRadius: radiusSm }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 }}>Depreciation Progress</Text>
                <Text style={{ fontSize: 10, fontWeight: '900', color: tone }}>{pctUsed.toFixed(1)}% consumed</Text>
              </View>
              <View style={{ height: 8, backgroundColor: `${tone}20`, borderRadius: 4, overflow: 'hidden' }}>
                <View style={{ height: '100%', width: `${Math.min(pctUsed, 100)}%` as any, backgroundColor: tone, borderRadius: 4 }} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '600' }}>NBV: {formatMoney(asset.bookValue, asset.currency)}</Text>
                <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '600' }}>Cost: {formatMoney(asset.cost, asset.currency)}</Text>
              </View>
            </View>

            {/* Info Grid */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {[
                { label: 'Asset ID', value: asset.id, mono: true },
                { label: 'Class', value: asset.className },
                { label: 'Location', value: asset.location },
                { label: 'Currency', value: asset.currency },
                { label: 'Purchase Date', value: asset.purchaseDate ?? '—', mono: true },
                { label: 'Useful Life', value: `${asset.usefulLife ?? '—'} years` },
                { label: 'Dep. Rate', value: `${asset.depRate}% p.a.` },
                { label: 'Monthly Dep.', value: formatMoney(monthlyDep, asset.currency), mono: true },
                { label: 'Acc. Depreciation', value: formatMoney(accDep, asset.currency), mono: true },
                { label: 'Net Book Value', value: formatMoney(asset.bookValue, asset.currency), mono: true },
              ].map(item => (
                <View key={item.label} style={[s.infoChip, { backgroundColor: colors.bg2, borderColor: colors.border, borderRadius: radiusSm }]}>
                  <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 }}>{item.label}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: colors.textPrimary, fontFamily: item.mono && Platform.OS === 'web' ? 'monospace' : undefined }}>{item.value}</Text>
                </View>
              ))}
            </View>

            {/* Actions */}
            {asset.status !== 'Disposed' && (
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {asset.status === 'Active' ? (
                  <SecondaryBtn label="Flag for Maintenance" icon="wrench-clock" onPress={() => { onChangeStatus(asset.id, 'Maintenance'); onClose(); }} tone={colors.amber} />
                ) : (
                  <SecondaryBtn label="Mark Resolved" icon="check-bold" onPress={() => { onChangeStatus(asset.id, 'Active'); onClose(); }} tone={colors.emerald} />
                )}
                <SecondaryBtn label="Write Off Asset" icon="archive-arrow-down" onPress={() => { onDispose(asset.id); onClose(); }} tone={colors.ruby} />
              </View>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export default function Assets() {
  const activeTab = usePortalStore(state => state.activeTab) as AssetRoute;
  const setActiveTab = usePortalStore(state => state.setActiveTab);
  const { colors, shadows, radiusSm } = usePortalTheme();
  const bp = useBreakpoint();

  const route = ASSET_TABS.some(t => t.id === activeTab) ? activeTab : 'assets';

  const [assets, setAssets] = React.useState<AssetRecord[]>(INITIAL_ASSETS);
  const [countryCode, setCountryCode] = React.useState(BASE_COUNTRY_CODE);
  const [globalQuery, setGlobalQuery] = React.useState('');
  const [tabQuery, setTabQuery] = React.useState('');
  const [selectedAsset, setSelectedAsset] = React.useState<AssetRecord | null>(null);

  const countryRule = COUNTRY_BY_CODE.get(countryCode) ?? COUNTRIES[0];

  const filteredAssets = React.useMemo(() => {
    const needle = (globalQuery || tabQuery).trim().toLowerCase();
    if (!needle) return assets;
    return assets.filter(a =>
      `${a.id} ${a.name} ${a.className} ${a.location} ${a.status} ${a.currency}`.toLowerCase().includes(needle)
    );
  }, [assets, globalQuery, tabQuery]);

  const summary = React.useMemo(() => assets.reduce(
    (acc, a) => {
      acc.cost += a.cost; acc.bookValue += a.bookValue;
      if (a.status === 'Active') acc.active++;
      if (a.status === 'Maintenance') acc.maintenance++;
      if (a.status === 'Disposed') acc.disposed++;
      return acc;
    },
    { cost: 0, bookValue: 0, active: 0, maintenance: 0, disposed: 0 }
  ), [assets]);

  const registerAsset = React.useCallback((draft: Omit<AssetRecord, 'id' | 'status' | 'bookValue'>) => {
    setAssets(cur => [{
      ...draft,
      id: `FA-2605-${String(cur.length + 1).padStart(3, '0')}`,
      status: 'Active',
      bookValue: draft.cost,
    }, ...cur]);
  }, []);

  const disposeAsset = React.useCallback((id: string) => {
    setAssets(cur => cur.map(a => a.id === id ? { ...a, status: 'Disposed', bookValue: 0 } : a));
  }, []);

  const changeAssetStatus = React.useCallback((id: string, status: 'Active' | 'Maintenance') => {
    setAssets(cur => cur.map(a => a.id === id ? { ...a, status } : a));
  }, []);

  const px = bp.isXs ? 6 : 10;

  return (
    <View style={[s.screen, { backgroundColor: colors.bg }]}>
      {/* ── Chrome ── */}
      <View style={[s.chrome, { paddingHorizontal: px, paddingTop: px }]}>
        {/* Header Card */}
        <View style={[s.header, {
          backgroundColor: colors.bgCard, borderColor: colors.border,
          borderRadius: radiusSm, ...(shadows.sm as object),
          flexDirection: bp.isXs ? 'column' : 'row',
          paddingHorizontal: bp.isXs ? 10 : 14, paddingVertical: bp.isXs ? 8 : 10,
        }]}>
          <View style={[s.headerLeft, bp.isXs && { width: '100%' }]}>
            <View style={[s.headerIcon, { backgroundColor: colors.goldUltra, borderColor: colors.borderActive, width: bp.isXs ? 36 : 44, height: bp.isXs ? 36 : 44 }]}>
              <Icon name="office-building-cog-outline" size={bp.isXs ? 18 : 24} color={colors.gold} />
            </View>
            <View style={s.headerText}>
              <Text style={[s.kicker, { color: colors.gold, fontSize: bp.isXs ? 8 : 9 }]}>FIXED ASSET MANAGEMENT</Text>
              <Text numberOfLines={1} style={[s.headTitle, { color: colors.textPrimary, fontSize: bp.isXs ? 15 : 21 }]}>
                Asset Register & Capitalization
              </Text>
              {!bp.isXs && (
                <Text numberOfLines={1} style={[s.headSub, { color: colors.textSecondary }]}>
                  Depreciation · Allocation Custody · Maintenance · GPS Tracking · IFRS-16 / SFRS
                </Text>
              )}
            </View>
          </View>

          {!bp.isXs && <View style={[s.headerDivider, { backgroundColor: colors.border }]} />}

          <View style={[s.headerRight, bp.isXs && { width: '100%' }]}>
            <Dropdown value={countryRule.name} options={COUNTRY_NAME_OPTIONS}
              onChange={name => setCountryCode(COUNTRY_CODE_BY_NAME.get(name) ?? BASE_COUNTRY_CODE)}
              icon="earth" minWidth={bp.isXs ? 140 : 180} />
            {!bp.isXs && (
              <>
                <View style={[s.countryBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                  <Icon name="cash-multiple" size={13} color={colors.sapphire} />
                  <Text style={[s.countryBadgeText, { color: colors.textSecondary }]}>{countryRule.currency}</Text>
                </View>
                <View style={[s.countryBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                  <Icon name="book-open-variant" size={13} color={colors.sapphire} />
                  <Text style={[s.countryBadgeText, { color: colors.textSecondary }]}>{countryRule.reportingStandard}</Text>
                </View>
                <View style={[s.countryBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                  <Icon name="database-outline" size={13} color={colors.emerald} />
                  <Text style={[s.countryBadgeText, { color: colors.textSecondary }]}>{assets.length} Assets</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Global Search */}
        <View style={{ marginTop: 6 }}>
          <GlobalSearchBar value={globalQuery} onChange={setGlobalQuery} onClear={() => setGlobalQuery('')} />
        </View>

        {/* Tab Rail */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={[s.tabRail, { gap: bp.isXs ? 3 : 4 }]} style={s.tabRailWrap}>
          {ASSET_TABS.map(tab => {
            const sel = route === tab.id;
            return (
              <TouchableOpacity key={tab.id} activeOpacity={0.82} onPress={() => { setActiveTab(tab.id); setTabQuery(''); }}
                style={[s.tab, {
                  backgroundColor: sel ? colors.goldUltra : colors.bgCard,
                  borderColor: sel ? colors.borderActive : colors.border,
                  borderRadius: radiusSm,
                  minWidth: bp.isXs ? 76 : 100,
                  height: bp.isXs ? 30 : 36,
                  paddingHorizontal: bp.isXs ? 6 : 10,
                }]}>
                <Icon name={tab.icon as any} size={bp.isXs ? 11 : 14} color={sel ? colors.gold : colors.textMuted} />
                <Text style={[s.tabText, { color: sel ? colors.gold : colors.textSecondary, fontSize: bp.isXs ? 9 : 11 }]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Route Area ── */}
      <View style={[s.routeArea, { paddingHorizontal: px, paddingBottom: px }]}>
        {route === 'assets' && (
          <AssetOverview summary={summary} assets={filteredAssets} allAssets={assets} onSelectAsset={setSelectedAsset} />
        )}
        {route === 'asset_register' && (
          <RegisterAsset countryRule={countryRule} onSubmit={registerAsset} />
        )}
        {route === 'asset_allocation' && (
          <AssetAllocation assets={filteredAssets} query={tabQuery} setQuery={setTabQuery} onSelectAsset={setSelectedAsset} />
        )}
        {route === 'asset_maintenance' && (
          <AssetMaintenance assets={filteredAssets} query={tabQuery} setQuery={setTabQuery} onChangeStatus={changeAssetStatus} onSelectAsset={setSelectedAsset} />
        )}
        {route === 'asset_depreciation' && (
          <AssetDepreciation assets={filteredAssets} query={tabQuery} setQuery={setTabQuery} onDispose={disposeAsset} onSelectAsset={setSelectedAsset} />
        )}
        {route === 'asset_tracking' && (
          <AssetTracking assets={filteredAssets} query={tabQuery} setQuery={setTabQuery} onSelectAsset={setSelectedAsset} />
        )}
      </View>

      {/* Detail Drawer */}
      <AssetDetailDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onDispose={disposeAsset}
        onChangeStatus={changeAssetStatus}
      />
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUB VIEW: ASSET OVERVIEW
// ═══════════════════════════════════════════════════════════════════════════
function AssetOverview({ summary, assets, allAssets, onSelectAsset }: {
  summary: { cost: number; bookValue: number; active: number; maintenance: number; disposed: number };
  assets: AssetRecord[]; allAssets: AssetRecord[];
  onSelectAsset: (a: AssetRecord) => void;
}) {
  const { colors, shadows, radiusSm } = usePortalTheme(); const bp = useBreakpoint();

  const kpis = [
    { label: 'Total Cost',      value: formatMoney(summary.cost, 'SGD'),      tone: colors.sapphire, icon: 'cash-multiple',        sub: 'Gross acquisition',  trend: 'up' as const },
    { label: 'Net Book Value',  value: formatMoney(summary.bookValue, 'SGD'), tone: colors.emerald,  icon: 'book-open-outline',    sub: 'After depreciation', trend: 'flat' as const },
    { label: 'Active Assets',   value: String(summary.active),                tone: colors.emerald,  icon: 'check-circle-outline', sub: 'Fully operational',  trend: 'up' as const },
    { label: 'In Maintenance',  value: String(summary.maintenance),           tone: colors.amber,    icon: 'wrench-clock',         sub: 'Service queue',      trend: summary.maintenance > 0 ? 'down' as const : 'flat' as const },
    { label: 'Disposed',        value: String(summary.disposed),              tone: colors.ruby,     icon: 'archive-outline',      sub: 'Written off',        trend: 'flat' as const },
    { label: 'Utilisation',     value: `${summary.active + summary.maintenance > 0 ? ((summary.active / (summary.active + summary.maintenance)) * 100).toFixed(0) : 0}%`, tone: colors.gold, icon: 'gauge', sub: 'Active ratio', trend: 'up' as const },
  ];

  return (
    <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
      <SmartAssetAlertsBanner assets={allAssets} />

      {/* KPI Strip */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: bp.isXs ? 6 : 8, paddingBottom: 2 }}>
        {kpis.map(k => <KpiCard key={k.label} {...k} />)}
      </ScrollView>

      {/* Ratios + Forecast row */}
      <View style={[s.twoCol, { flexDirection: bp.isMd ? 'row' : 'column', gap: bp.isXs ? 8 : 10 }]}>
        <View style={{ flex: bp.isMd ? 1.4 : undefined }}>
          <AssetRatiosPanel cost={summary.cost} netVal={summary.bookValue} active={summary.active} total={allAssets.length} />
        </View>
        <View style={{ flex: bp.isMd ? 1 : undefined }}>
          <DepreciationForecastPanel assets={allAssets} />
        </View>
      </View>

      {/* Class Breakdown + Recent Assets row */}
      <View style={[s.twoCol, { flexDirection: bp.isMd ? 'row' : 'column', gap: bp.isXs ? 8 : 10 }]}>
        <View style={{ flex: 1 }}>
          <AssetClassBreakdown assets={allAssets} />
        </View>
        <View style={{ flex: 1.2 }}>
          <Panel>
            <SectionHeader title="Recent Fixed Assets" icon="history"
              right={<Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted }}>{assets.length} RECORDS</Text>} />
            <View style={{ paddingHorizontal: 12, paddingBottom: 8 }}>
              {assets.slice(0, 5).map(asset => (
                <TouchableOpacity key={asset.id} activeOpacity={0.82} onPress={() => onSelectAsset(asset)}>
                  <AssetSummaryRow asset={asset} />
                </TouchableOpacity>
              ))}
              {assets.length === 0 && (
                <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                  <Icon name="inbox-outline" size={28} color={colors.textMuted} />
                  <Text style={{ marginTop: 8, fontSize: 12, color: colors.textMuted, fontWeight: '700' }}>No assets found</Text>
                </View>
              )}
            </View>
          </Panel>
        </View>
      </View>

      {/* Lifecycle Flow */}
      <Panel>
        <SectionHeader title="Standard Asset Lifecycle Flow" icon="source-branch" />
        <View style={{ padding: 12 }}>
          <View style={[s.flowGrid, { flexDirection: bp.isXs ? 'column' : 'row', gap: 6 }]}>
            {[
              { step: 'Capitalize Cost', icon: 'cash-plus', desc: 'Record acquisition at cost' },
              { step: 'Allocate Location', icon: 'map-marker-outline', desc: 'Assign custodian & site' },
              { step: 'Compute SL Dep', icon: 'chart-timeline-variant', desc: 'Monthly straight-line run' },
              { step: 'Annual Audit', icon: 'clipboard-check-outline', desc: 'Physical verification' },
              { step: 'Disposal & Writeoff', icon: 'archive-arrow-down', desc: 'Remove from register' },
            ].map((item, idx) => (
              <View key={item.step} style={[s.flowItem, { backgroundColor: colors.bg2, borderColor: colors.border, flex: 1 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <Text style={[s.flowIndex, { color: colors.gold }]}>{String(idx + 1).padStart(2, '0')}</Text>
                  <Icon name={item.icon as any} size={13} color={colors.gold} />
                </View>
                <Text style={[s.flowText, { color: colors.textPrimary }]}>{item.step}</Text>
                <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '600', marginTop: 3 }}>{item.desc}</Text>
              </View>
            ))}
          </View>
        </View>
      </Panel>
    </ScrollView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUB VIEW: REGISTER ASSET (Full form with file upload + live preview)
// ═══════════════════════════════════════════════════════════════════════════
function RegisterAsset({ countryRule, onSubmit }: {
  countryRule: CountryRule;
  onSubmit: (draft: Omit<AssetRecord, 'id' | 'status' | 'bookValue'>) => void;
}) {
  const { colors, shadows, radiusSm } = usePortalTheme(); const bp = useBreakpoint();
  const [name, setName]           = React.useState('');
  const [className, setClassName] = React.useState('IT Equipment');
  const [location, setLocation]   = React.useState('Singapore HQ');
  const [cost, setCost]           = React.useState('');
  const [depRate, setDepRate]     = React.useState('33');
  const [usefulLife, setLife]     = React.useState('3');
  const [purchaseDate, setDate]   = React.useState(new Date().toISOString().split('T')[0]);
  const [serialNo, setSerial]     = React.useState('');
  const [supplier, setSupplier]   = React.useState('');
  const [notes, setNotes]         = React.useState('');
  const [files, setFiles]         = React.useState<AttachedFile[]>([]);
  const [submitted, setSubmitted] = React.useState(false);

  const costNum = Number(cost); const depNum = Number(depRate); const lifeNum = Number(usefulLife);
  const isValid = name.trim().length > 2 && costNum > 0 && depNum >= 0 && lifeNum > 0;
  const monthlyDep = isValid ? (costNum * (depNum / 100)) / 12 : 0;
  const annualDep  = isValid ? costNum * (depNum / 100) : 0;

  const submit = () => {
    if (!isValid) return;
    onSubmit({ name: name.trim(), className, location, cost: costNum, depRate: depNum, currency: countryRule.currency, countryCode: countryRule.code, purchaseDate, usefulLife: lifeNum });
    setName(''); setCost(''); setSerial(''); setSupplier(''); setNotes(''); setFiles([]);
    setSubmitted(true); setTimeout(() => setSubmitted(false), 2500);
  };

  return (
    <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
      <Panel>
        <SectionHeader title="Capitalize Fixed Asset Record" icon="clipboard-plus-outline"
          right={<View style={[s.pill, { backgroundColor: `${colors.sapphire}15`, borderColor: `${colors.sapphire}35` }]}>
            <Icon name="earth" size={10} color={colors.sapphire} />
            <Text style={[s.pillText, { color: colors.sapphire }]}>{countryRule.reportingStandard}</Text>
          </View>} />

        <View style={{ padding: 14 }}>
          <View style={[s.formGrid, { flexDirection: bp.isSm ? 'column' : 'row', gap: 16 }]}>
            {/* Left Column */}
            <View style={[s.formColumn, { flex: 1 }]}>
              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Asset Name *</Text>
              <TextInput value={name} onChangeText={setName} placeholder="Enterprise Database Server Suite"
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: name.length > 2 ? colors.emerald : colors.border, color: colors.textPrimary }]} />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Asset Class *</Text>
              <Dropdown value={className} options={ASSET_CLASSES} onChange={setClassName} placeholder="Select Class…" />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Physical Location *</Text>
              <Dropdown value={location} options={LOCATION_OPTIONS} onChange={setLocation} placeholder="Select Location…" />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Purchase Date</Text>
              <TextInput value={purchaseDate} onChangeText={setDate} placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary }]} />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Serial / Tag Number</Text>
              <TextInput value={serialNo} onChangeText={setSerial} placeholder="SN-2026-XXXX"
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary }]} />
            </View>

            {/* Right Column */}
            <View style={[s.formColumn, { flex: 1 }]}>
              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Acquisition Cost ({countryRule.currency}) *</Text>
              <TextInput value={cost} onChangeText={setCost} keyboardType="numeric" placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: costNum > 0 ? colors.emerald : colors.border, color: colors.textPrimary }]} />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Straight-Line Depreciation Rate (% p.a.) *</Text>
              <TextInput value={depRate} onChangeText={setDepRate} keyboardType="numeric" placeholder="33"
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary }]} />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Useful Life (Years) *</Text>
              <TextInput value={usefulLife} onChangeText={setLife} keyboardType="numeric" placeholder="3"
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary }]} />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Supplier / Vendor</Text>
              <TextInput value={supplier} onChangeText={setSupplier} placeholder="Vendor name"
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary }]} />

              <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>Notes</Text>
              <TextInput value={notes} onChangeText={setNotes} placeholder="Additional remarks…" multiline numberOfLines={2}
                placeholderTextColor={colors.textMuted}
                style={[s.input, { backgroundColor: colors.bg2, borderColor: colors.border, color: colors.textPrimary, minHeight: 60, textAlignVertical: 'top', paddingTop: 10 }]} />
            </View>
          </View>

          {/* File Upload */}
          <FileUploadWidget files={files} onAdd={f => setFiles(p => [...p, f])} onRemove={i => setFiles(p => p.filter((_, idx) => idx !== i))}
            label="Supporting Documents" hint="Invoice, warranty card, purchase order, insurance certificate" />

          {/* Live Preview */}
          {isValid && (
            <View style={[s.previewBox, { backgroundColor: `${colors.gold}08`, borderColor: `${colors.gold}30`, borderRadius: radiusSm, marginTop: 14 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Icon name="eye-outline" size={14} color={colors.gold} />
                <Text style={{ fontSize: 11, fontWeight: '900', color: colors.gold }}>CAPITALIZATION PREVIEW</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {[
                  { label: 'Asset Cost', value: formatMoney(costNum, countryRule.currency) },
                  { label: 'Annual Dep.', value: formatMoney(annualDep, countryRule.currency) },
                  { label: 'Monthly Dep.', value: formatMoney(monthlyDep, countryRule.currency) },
                  { label: 'Dep. Method', value: 'Straight-Line' },
                  { label: 'Useful Life', value: `${lifeNum} years` },
                  { label: 'Residual Value', value: formatMoney(Math.max(0, costNum - annualDep * lifeNum), countryRule.currency) },
                ].map(item => (
                  <View key={item.label} style={[s.infoChip, { backgroundColor: colors.bg2, borderColor: colors.border, borderRadius: radiusSm }]}>
                    <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase' }}>{item.label}</Text>
                    <Text style={{ fontSize: 12, fontWeight: '900', color: colors.textPrimary }}>{item.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={{ marginTop: 14 }}>
            <PrimaryBtn label={submitted ? 'Asset Capitalized!' : 'Capitalize Asset'} icon={submitted ? 'check-bold' : 'plus-circle-outline'}
              onPress={submit} disabled={!isValid} success={submitted} />
          </View>
        </View>
      </Panel>
    </ScrollView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUB VIEW: ALLOCATION CUSTODY (sortable table + detail drawer)
// ═══════════════════════════════════════════════════════════════════════════
const ALLOC_COLS = [
  { key: 'id',       label: 'Asset ID',       w: 108 },
  { key: 'name',     label: 'Asset Name',     w: 200 },
  { key: 'location', label: 'Location',       w: 148 },
  { key: 'custodian',label: 'Custodian',      w: 148 },
  { key: 'deadline', label: 'Return Deadline',w: 130 },
  { key: 'status',   label: 'Status',         w: 100 },
] as const;
const ALLOC_TOT = ALLOC_COLS.reduce((s, c) => s + c.w, 0);

const CUSTODIANS: Record<string, string> = {
  'FA-2605-001': 'Alex Chen (IT)',
  'FA-2605-002': 'HQ Admin Team',
  'FA-2605-003': 'Field Operations',
};
const DEADLINES: Record<string, string> = { 'FA-2605-003': '2026-06-15' };

function AssetAllocation({ assets, query, setQuery, onSelectAsset }: {
  assets: AssetRecord[]; query: string; setQuery: (v: string) => void;
  onSelectAsset: (a: AssetRecord) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme(); const bp = useBreakpoint();
  const [sort, setSort] = React.useState<SortState>({ col: '', dir: null });
  const handleSort = (col: string) => setSort(p => toggleSort(p, col));

  const sorted = React.useMemo(() => sortRows(assets, sort, a => {
    if (sort.col === 'id') return a.id;
    if (sort.col === 'name') return a.name;
    if (sort.col === 'location') return a.location;
    if (sort.col === 'custodian') return CUSTODIANS[a.id] ?? '—';
    if (sort.col === 'status') return a.status;
    return a.id;
  }), [assets, sort]);

  const { visibleItems, handleScroll } = useCursorPagination(sorted, 15);

  const handleExport = () => {
    downloadCsv([
      ['Asset ID', 'Name', 'Location', 'Custodian', 'Return Deadline', 'Status'],
      ...assets.map(a => [a.id, a.name, a.location, CUSTODIANS[a.id] ?? '—', DEADLINES[a.id] ?? '—', a.status]),
    ], 'Asset_Allocation_Register.csv');
  };

  return (
    <View style={s.flexContent}>
      <Panel flex={1}>
        <SectionHeader title="Asset Allocation & Custody Tracker" icon="account-multiple-outline"
          right={
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {bp.isWeb && <SecondaryBtn label="Export" icon="file-excel-outline" onPress={handleExport} tone={colors.emerald} />}
            </View>
          } />
        <View style={[s.toolbar, { paddingHorizontal: 12, paddingTop: 10 }]}>
          <SearchBox value={query} onChange={setQuery} placeholder="Search allocation…" />
          <View style={[s.pill, { backgroundColor: `${colors.sapphire}15`, borderColor: `${colors.sapphire}35` }]}>
            <Text style={[s.pillText, { color: colors.sapphire }]}>{sorted.length} RECORDS</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ minWidth: ALLOC_TOT }}>
            <View style={[s.tHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              {ALLOC_COLS.map(c => (
                <SortHeader key={c.key} label={c.label} col={c.key} sort={sort} onSort={handleSort} width={c.w} />
              ))}
            </View>
            <ScrollView onScroll={handleScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
              {visibleItems.map((asset, idx) => {
                const custodian = CUSTODIANS[asset.id] ?? 'Unassigned';
                const deadline = DEADLINES[asset.id] ?? '—';
                const statusText = asset.status === 'Active' ? 'Allocated' : asset.status === 'Maintenance' ? 'In Service' : 'Disposed';
                const tone = asset.status === 'Active' ? colors.emerald : asset.status === 'Maintenance' ? colors.amber : colors.textMuted;
                return (
                  <TouchableOpacity key={asset.id} activeOpacity={0.82} onPress={() => onSelectAsset(asset)}
                    style={[s.tRow, { borderTopColor: colors.border, backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}50` }]}>
                    <Text style={[s.tCellText, s.tMono, { width: ALLOC_COLS[0].w, color: colors.gold }]}>{asset.id}</Text>
                    <Text style={[s.tCellText, { width: ALLOC_COLS[1].w, color: colors.textPrimary, fontWeight: '800' }]} numberOfLines={1}>{asset.name}</Text>
                    <Text style={[s.tCellText, { width: ALLOC_COLS[2].w, color: colors.textSecondary }]} numberOfLines={1}>{asset.location}</Text>
                    <Text style={[s.tCellText, { width: ALLOC_COLS[3].w, color: colors.textSecondary }]} numberOfLines={1}>{custodian}</Text>
                    <Text style={[s.tCellText, s.tMono, { width: ALLOC_COLS[4].w, color: colors.textMuted }]}>{deadline}</Text>
                    <View style={[s.tCell, { width: ALLOC_COLS[5].w }]}>
                      <View style={[s.pill, { backgroundColor: `${tone}15`, borderColor: `${tone}35` }]}>
                        <View style={[s.pillDot, { backgroundColor: tone }]} />
                        <Text style={[s.pillText, { color: tone }]}>{statusText}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
              {visibleItems.length === 0 && (
                <View style={{ paddingVertical: 32, alignItems: 'center' }}>
                  <Icon name="inbox-outline" size={28} color={colors.textMuted} />
                  <Text style={{ marginTop: 8, fontSize: 12, color: colors.textMuted, fontWeight: '700' }}>No records found</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </ScrollView>
      </Panel>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUB VIEW: SERVICE & MAINTENANCE
// ═══════════════════════════════════════════════════════════════════════════
const MAINT_COLS = [
  { key: 'id',       label: 'Asset ID',         w: 108 },
  { key: 'name',     label: 'Name',             w: 200 },
  { key: 'schedule', label: 'Service Schedule', w: 148 },
  { key: 'lastDate', label: 'Last Serviced',    w: 128 },
  { key: 'charges',  label: 'Cumulative Cost',  w: 138 },
  { key: 'status',   label: 'Status',           w: 100 },
  { key: 'actions',  label: 'Actions',          w: 140 },
] as const;
const MAINT_TOT = MAINT_COLS.reduce((s, c) => s + c.w, 0);

const MAINT_CHARGES: Record<string, number> = { 'FA-2605-001': 1200, 'FA-2605-003': 480 };
const LAST_SERVICE: Record<string, string>  = { 'FA-2605-001': '2026-03-15', 'FA-2605-002': '2026-01-20', 'FA-2605-003': '2025-11-10' };

function AssetMaintenance({ assets, query, setQuery, onChangeStatus, onSelectAsset }: {
  assets: AssetRecord[]; query: string; setQuery: (v: string) => void;
  onChangeStatus: (id: string, s: 'Active' | 'Maintenance') => void;
  onSelectAsset: (a: AssetRecord) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme(); const bp = useBreakpoint();
  const [sort, setSort] = React.useState<SortState>({ col: '', dir: null });
  const handleSort = (col: string) => setSort(p => toggleSort(p, col));

  const sorted = React.useMemo(() => sortRows(assets, sort, a => {
    if (sort.col === 'id') return a.id;
    if (sort.col === 'name') return a.name;
    if (sort.col === 'charges') return MAINT_CHARGES[a.id] ?? 0;
    if (sort.col === 'status') return a.status;
    return a.id;
  }), [assets, sort]);

  const { visibleItems, handleScroll } = useCursorPagination(sorted, 15);
  const overdueCount = assets.filter(a => a.status === 'Maintenance').length;

  return (
    <View style={s.flexContent}>
      <Panel flex={1}>
        <SectionHeader title="Service Log & Warranty Queue" icon="wrench-clock"
          right={overdueCount > 0 ? (
            <View style={[s.pill, { backgroundColor: `${colors.ruby}15`, borderColor: `${colors.ruby}35` }]}>
              <Icon name="alert-circle-outline" size={10} color={colors.ruby} />
              <Text style={[s.pillText, { color: colors.ruby }]}>{overdueCount} OVERDUE</Text>
            </View>
          ) : (
            <View style={[s.pill, { backgroundColor: `${colors.emerald}15`, borderColor: `${colors.emerald}35` }]}>
              <Icon name="check-circle-outline" size={10} color={colors.emerald} />
              <Text style={[s.pillText, { color: colors.emerald }]}>ALL CLEAR</Text>
            </View>
          )} />

        <View style={[s.toolbar, { paddingHorizontal: 12, paddingTop: 10 }]}>
          <SearchBox value={query} onChange={setQuery} placeholder="Search maintenance log…" />
          <View style={[s.pill, { backgroundColor: `${colors.sapphire}15`, borderColor: `${colors.sapphire}35` }]}>
            <Text style={[s.pillText, { color: colors.sapphire }]}>{sorted.length} RECORDS</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ minWidth: MAINT_TOT }}>
            <View style={[s.tHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              {MAINT_COLS.map(c => (
                c.key === 'actions'
                  ? <Text key={c.key} style={[s.tHeadCell, { width: c.w, color: colors.textMuted }]}>{c.label}</Text>
                  : <SortHeader key={c.key} label={c.label} col={c.key} sort={sort} onSort={handleSort} width={c.w} />
              ))}
            </View>
            <ScrollView onScroll={handleScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
              {visibleItems.map((asset, idx) => {
                const isMaint = asset.status === 'Maintenance';
                const charge = MAINT_CHARGES[asset.id] ?? 0;
                const lastDate = LAST_SERVICE[asset.id] ?? '—';
                const schedule = isMaint ? 'ASAP (Overdue)' : 'Bi-Annual (OK)';
                const scheduleTone = isMaint ? colors.ruby : colors.emerald;
                return (
                  <TouchableOpacity key={asset.id} activeOpacity={0.82} onPress={() => onSelectAsset(asset)}
                    style={[s.tRow, { borderTopColor: colors.border, backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}50` }]}>
                    <Text style={[s.tCellText, s.tMono, { width: MAINT_COLS[0].w, color: colors.gold }]}>{asset.id}</Text>
                    <Text style={[s.tCellText, { width: MAINT_COLS[1].w, color: colors.textPrimary, fontWeight: '800' }]} numberOfLines={1}>{asset.name}</Text>
                    <View style={[s.tCell, { width: MAINT_COLS[2].w, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: scheduleTone }} />
                      <Text style={[s.tCellText, { color: scheduleTone, fontWeight: isMaint ? '900' : '700' }]} numberOfLines={1}>{schedule}</Text>
                    </View>
                    <Text style={[s.tCellText, s.tMono, { width: MAINT_COLS[3].w, color: colors.textMuted }]}>{lastDate}</Text>
                    <Text style={[s.tCellText, s.tMono, { width: MAINT_COLS[4].w, color: charge > 0 ? colors.amber : colors.textMuted }]}>
                      {charge > 0 ? formatMoney(charge, asset.currency) : '—'}
                    </Text>
                    <View style={[s.tCell, { width: MAINT_COLS[5].w }]}>
                      <StatusPill status={asset.status} />
                    </View>
                    <View style={[s.tCell, { width: MAINT_COLS[6].w, flexDirection: 'row', gap: 5 }]}>
                      {asset.status !== 'Disposed' && (
                        isMaint ? (
                          <TouchableOpacity activeOpacity={0.82} onPress={() => onChangeStatus(asset.id, 'Active')}
                            style={[s.rowActionBtn, { backgroundColor: `${colors.emerald}12`, borderColor: `${colors.emerald}35` }]}>
                            <Icon name="check-bold" size={10} color={colors.emerald} />
                            <Text style={[s.rowActionText, { color: colors.emerald }]}>Resolve</Text>
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity activeOpacity={0.82} onPress={() => onChangeStatus(asset.id, 'Maintenance')}
                            style={[s.rowActionBtn, { backgroundColor: `${colors.amber}12`, borderColor: `${colors.amber}35` }]}>
                            <Icon name="alert-circle-outline" size={10} color={colors.amber} />
                            <Text style={[s.rowActionText, { color: colors.amber }]}>Flag</Text>
                          </TouchableOpacity>
                        )
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
              {visibleItems.length === 0 && (
                <View style={{ paddingVertical: 32, alignItems: 'center' }}>
                  <Icon name="inbox-outline" size={28} color={colors.textMuted} />
                  <Text style={{ marginTop: 8, fontSize: 12, color: colors.textMuted, fontWeight: '700' }}>No records found</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </ScrollView>
      </Panel>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUB VIEW: DEPRECIATION LEDGER (sortable + export + writeoff)
// ═══════════════════════════════════════════════════════════════════════════
const DEP_COLS = [
  { key: 'id',       label: 'Asset ID',        w: 108 },
  { key: 'name',     label: 'Name',            w: 200 },
  { key: 'cost',     label: 'Acq. Cost',       w: 128 },
  { key: 'monthly',  label: 'Monthly Dep.',    w: 118 },
  { key: 'accDep',   label: 'Acc. Dep.',       w: 128 },
  { key: 'nbv',      label: 'Net Book Value',  w: 128 },
  { key: 'pct',      label: '% Consumed',      w: 110 },
  { key: 'writeoff', label: 'Action',          w: 100 },
] as const;
const DEP_TOT = DEP_COLS.reduce((s, c) => s + c.w, 0);

function AssetDepreciation({ assets, query, setQuery, onDispose, onSelectAsset }: {
  assets: AssetRecord[]; query: string; setQuery: (v: string) => void;
  onDispose: (id: string) => void; onSelectAsset: (a: AssetRecord) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme(); const bp = useBreakpoint();
  const [sort, setSort] = React.useState<SortState>({ col: 'cost', dir: 'desc' });
  const handleSort = (col: string) => setSort(p => toggleSort(p, col));

  const sorted = React.useMemo(() => sortRows(assets, sort, a => {
    if (sort.col === 'id') return a.id;
    if (sort.col === 'name') return a.name;
    if (sort.col === 'cost') return a.cost;
    if (sort.col === 'monthly') return (a.cost * (a.depRate / 100)) / 12;
    if (sort.col === 'accDep') return a.cost - a.bookValue;
    if (sort.col === 'nbv') return a.bookValue;
    if (sort.col === 'pct') return a.cost > 0 ? ((a.cost - a.bookValue) / a.cost) * 100 : 0;
    return a.id;
  }), [assets, sort]);

  const { visibleItems, handleScroll } = useCursorPagination(sorted, 15);

  const totalCost = assets.reduce((s, a) => s + a.cost, 0);
  const totalNBV  = assets.reduce((s, a) => s + a.bookValue, 0);
  const totalAcc  = totalCost - totalNBV;

  const handleExport = () => {
    downloadCsv([
      ['Asset ID', 'Name', 'Acq. Cost', 'Monthly Dep.', 'Acc. Dep.', 'Net Book Value', '% Consumed', 'Status'],
      ...assets.map(a => {
        const md = (a.cost * (a.depRate / 100)) / 12;
        const acc = a.cost - a.bookValue;
        const pct = a.cost > 0 ? ((acc / a.cost) * 100).toFixed(1) : '0';
        return [a.id, a.name, String(a.cost), md.toFixed(0), String(acc), String(a.bookValue), `${pct}%`, a.status];
      }),
    ], 'Fixed_Asset_Depreciation_Ledger.csv');
  };

  return (
    <View style={s.flexContent}>
      <Panel flex={1}>
        <SectionHeader title="Depreciation Ledger — Straight-Line Method" icon="chart-timeline-variant"
          right={bp.isWeb ? <SecondaryBtn label="Export CSV" icon="file-excel-outline" onPress={handleExport} tone={colors.emerald} /> : undefined} />

        {/* Summary totals bar */}
        <View style={[s.depSummaryBar, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
          {[
            { label: 'Total Cost', value: formatMoney(totalCost, 'SGD'), tone: colors.sapphire },
            { label: 'Acc. Dep.', value: formatMoney(totalAcc, 'SGD'), tone: colors.amber },
            { label: 'Total NBV', value: formatMoney(totalNBV, 'SGD'), tone: colors.emerald },
          ].map((item, i) => (
            <React.Fragment key={item.label}>
              {i > 0 && <View style={{ width: 1, height: 28, backgroundColor: colors.border }} />}
              <View style={{ alignItems: 'center', gap: 2 }}>
                <Text style={{ fontSize: 9, fontWeight: '900', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 }}>{item.label}</Text>
                <Text style={{ fontSize: 13, fontWeight: '900', color: item.tone }}>{item.value}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        <View style={[s.toolbar, { paddingHorizontal: 12, paddingTop: 10 }]}>
          <SearchBox value={query} onChange={setQuery} placeholder="Search ledger…" />
          <View style={[s.pill, { backgroundColor: `${colors.sapphire}15`, borderColor: `${colors.sapphire}35` }]}>
            <Text style={[s.pillText, { color: colors.sapphire }]}>{sorted.length} RECORDS</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ minWidth: DEP_TOT }}>
            <View style={[s.tHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              {DEP_COLS.map(c => (
                c.key === 'writeoff'
                  ? <Text key={c.key} style={[s.tHeadCell, { width: c.w, color: colors.textMuted }]}>{c.label}</Text>
                  : <SortHeader key={c.key} label={c.label} col={c.key} sort={sort} onSort={handleSort} width={c.w} />
              ))}
            </View>
            <ScrollView onScroll={handleScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
              {visibleItems.map((a, idx) => {
                const monthlyDep = (a.cost * (a.depRate / 100)) / 12;
                const accDep = a.cost - a.bookValue;
                const pct = a.cost > 0 ? (accDep / a.cost) * 100 : 0;
                const isDisposed = a.status === 'Disposed';
                const nbvTone = pct > 85 ? colors.ruby : pct > 50 ? colors.amber : colors.emerald;
                return (
                  <TouchableOpacity key={a.id} activeOpacity={0.82} onPress={() => onSelectAsset(a)}
                    style={[s.tRow, { borderTopColor: colors.border, backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}50` }]}>
                    <Text style={[s.tCellText, s.tMono, { width: DEP_COLS[0].w, color: colors.gold }]}>{a.id}</Text>
                    <Text style={[s.tCellText, { width: DEP_COLS[1].w, color: colors.textPrimary, fontWeight: '800' }]} numberOfLines={1}>{a.name}</Text>
                    <Text style={[s.tCellText, s.tMono, { width: DEP_COLS[2].w, color: colors.textPrimary }]}>{formatMoney(a.cost, a.currency)}</Text>
                    <Text style={[s.tCellText, s.tMono, { width: DEP_COLS[3].w, color: colors.sapphire }]}>{formatMoney(monthlyDep, a.currency)}</Text>
                    <Text style={[s.tCellText, s.tMono, { width: DEP_COLS[4].w, color: colors.textSecondary }]}>{formatMoney(accDep, a.currency)}</Text>
                    <Text style={[s.tCellText, s.tMono, { width: DEP_COLS[5].w, color: nbvTone, fontWeight: '900' }]}>{formatMoney(a.bookValue, a.currency)}</Text>
                    <View style={[s.tCell, { width: DEP_COLS[6].w }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <View style={{ flex: 1, height: 5, backgroundColor: `${nbvTone}20`, borderRadius: 3, overflow: 'hidden' }}>
                          <View style={{ height: '100%', width: `${Math.min(pct, 100)}%` as any, backgroundColor: nbvTone, borderRadius: 3 }} />
                        </View>
                        <Text style={{ fontSize: 9, fontWeight: '900', color: nbvTone, minWidth: 32 }}>{pct.toFixed(0)}%</Text>
                      </View>
                    </View>
                    <View style={[s.tCell, { width: DEP_COLS[7].w }]}>
                      {isDisposed ? (
                        <View style={[s.pill, { backgroundColor: `${colors.textMuted}15`, borderColor: `${colors.textMuted}35` }]}>
                          <Text style={[s.pillText, { color: colors.textMuted }]}>Disposed</Text>
                        </View>
                      ) : (
                        <TouchableOpacity activeOpacity={0.82} onPress={() => onDispose(a.id)}
                          style={[s.rowActionBtn, { backgroundColor: `${colors.ruby}12`, borderColor: `${colors.ruby}35` }]}>
                          <Icon name="archive-arrow-down" size={10} color={colors.ruby} />
                          <Text style={[s.rowActionText, { color: colors.ruby }]}>Writeoff</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
              {visibleItems.length === 0 && (
                <View style={{ paddingVertical: 32, alignItems: 'center' }}>
                  <Icon name="inbox-outline" size={28} color={colors.textMuted} />
                  <Text style={{ marginTop: 8, fontSize: 12, color: colors.textMuted, fontWeight: '700' }}>No records found</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </ScrollView>
      </Panel>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SUB VIEW: GPS TRACKING
// ═══════════════════════════════════════════════════════════════════════════
const TRACK_COLS = [
  { key: 'id',        label: 'Asset ID',     w: 108 },
  { key: 'name',      label: 'Name',         w: 200 },
  { key: 'custodian', label: 'Custodian',    w: 148 },
  { key: 'coords',    label: 'GPS Coords',   w: 180 },
  { key: 'lastPing',  label: 'Last Ping',    w: 128 },
  { key: 'status',    label: 'Signal',       w: 100 },
  { key: 'action',    label: 'Action',       w: 100 },
] as const;
const TRACK_TOT = TRACK_COLS.reduce((s, c) => s + c.w, 0);

const GPS_COORDS: Record<string, string> = {
  'FA-2605-001': '1.2902° N, 103.8519° E',
  'FA-2605-002': '1.3521° N, 103.8198° E',
  'FA-2605-003': '1.3048° N, 103.8318° E',
};
const LAST_PING: Record<string, string> = {
  'FA-2605-001': '2 min ago',
  'FA-2605-002': '8 min ago',
  'FA-2605-003': '1 hr ago',
};

function AssetTracking({ assets, query, setQuery, onSelectAsset }: {
  assets: AssetRecord[]; query: string; setQuery: (v: string) => void;
  onSelectAsset: (a: AssetRecord) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme(); const bp = useBreakpoint();
  const [sort, setSort] = React.useState<SortState>({ col: '', dir: null });
  const handleSort = (col: string) => setSort(p => toggleSort(p, col));
  const [pingAll, setPingAll] = React.useState(false);

  const sorted = React.useMemo(() => sortRows(assets, sort, a => {
    if (sort.col === 'id') return a.id;
    if (sort.col === 'name') return a.name;
    if (sort.col === 'custodian') return CUSTODIANS[a.id] ?? '—';
    if (sort.col === 'status') return a.status;
    return a.id;
  }), [assets, sort]);

  const { visibleItems, handleScroll } = useCursorPagination(sorted, 15);
  const onlineCount = assets.filter(a => a.status !== 'Disposed').length;

  return (
    <View style={s.flexContent}>
      <Panel flex={1}>
        <SectionHeader title="Fixed Asset Real-Time GPS Tracking" icon="crosshairs-gps"
          right={
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <View style={[s.pill, { backgroundColor: `${colors.emerald}15`, borderColor: `${colors.emerald}35` }]}>
                <View style={[s.pillDot, { backgroundColor: colors.emerald }]} />
                <Text style={[s.pillText, { color: colors.emerald }]}>{onlineCount} ONLINE</Text>
              </View>
              <SecondaryBtn label="Ping All" icon="radar" onPress={() => { setPingAll(true); setTimeout(() => setPingAll(false), 1500); }} tone={colors.sapphire} />
            </View>
          } />

        {pingAll && (
          <View style={[s.alertBanner, { backgroundColor: `${colors.sapphire}08`, borderColor: `${colors.sapphire}30`, borderRadius: radiusSm, margin: 10, marginBottom: 0 }]}>
            <Icon name="radar" size={15} color={colors.sapphire} />
            <Text style={{ fontSize: 11, fontWeight: '800', color: colors.sapphire }}>Pinging all active trackers… GPS signals refreshing</Text>
          </View>
        )}

        <View style={[s.toolbar, { paddingHorizontal: 12, paddingTop: 10 }]}>
          <SearchBox value={query} onChange={setQuery} placeholder="Search tracker…" />
          <View style={[s.pill, { backgroundColor: `${colors.sapphire}15`, borderColor: `${colors.sapphire}35` }]}>
            <Text style={[s.pillText, { color: colors.sapphire }]}>{sorted.length} TRACKED</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ minWidth: TRACK_TOT }}>
            <View style={[s.tHead, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
              {TRACK_COLS.map(c => (
                c.key === 'action'
                  ? <Text key={c.key} style={[s.tHeadCell, { width: c.w, color: colors.textMuted }]}>{c.label}</Text>
                  : <SortHeader key={c.key} label={c.label} col={c.key} sort={sort} onSort={handleSort} width={c.w} />
              ))}
            </View>
            <ScrollView onScroll={handleScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
              {visibleItems.map((asset, idx) => {
                const isDisposed = asset.status === 'Disposed';
                const coords = GPS_COORDS[asset.id] ?? 'Signal Lost';
                const custodian = CUSTODIANS[asset.id] ?? 'Unassigned';
                const lastPing = LAST_PING[asset.id] ?? '—';
                const signalTone = isDisposed ? colors.textMuted : asset.status === 'Maintenance' ? colors.amber : colors.emerald;
                const signalLabel = isDisposed ? 'Offline' : asset.status === 'Maintenance' ? 'Weak' : 'Online';
                return (
                  <TouchableOpacity key={asset.id} activeOpacity={0.82} onPress={() => onSelectAsset(asset)}
                    style={[s.tRow, { borderTopColor: colors.border, backgroundColor: idx % 2 === 0 ? 'transparent' : `${colors.bg2}50` }]}>
                    <Text style={[s.tCellText, s.tMono, { width: TRACK_COLS[0].w, color: colors.gold }]}>{asset.id}</Text>
                    <Text style={[s.tCellText, { width: TRACK_COLS[1].w, color: colors.textPrimary, fontWeight: '800' }]} numberOfLines={1}>{asset.name}</Text>
                    <Text style={[s.tCellText, { width: TRACK_COLS[2].w, color: colors.textSecondary }]} numberOfLines={1}>{custodian}</Text>
                    <View style={[s.tCell, { width: TRACK_COLS[3].w, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
                      <Icon name="map-marker" size={11} color={signalTone} />
                      <Text style={[s.tCellText, s.tMono, { color: colors.textSecondary, fontSize: 10 }]} numberOfLines={1}>{coords}</Text>
                    </View>
                    <Text style={[s.tCellText, s.tMono, { width: TRACK_COLS[4].w, color: colors.textMuted }]}>{lastPing}</Text>
                    <View style={[s.tCell, { width: TRACK_COLS[5].w }]}>
                      <View style={[s.pill, { backgroundColor: `${signalTone}15`, borderColor: `${signalTone}35` }]}>
                        <View style={[s.pillDot, { backgroundColor: signalTone }]} />
                        <Text style={[s.pillText, { color: signalTone }]}>{signalLabel}</Text>
                      </View>
                    </View>
                    <View style={[s.tCell, { width: TRACK_COLS[6].w }]}>
                      {!isDisposed && (
                        <TouchableOpacity activeOpacity={0.82}
                          style={[s.rowActionBtn, { backgroundColor: `${colors.sapphire}12`, borderColor: `${colors.sapphire}35` }]}>
                          <Icon name="map-marker-outline" size={10} color={colors.sapphire} />
                          <Text style={[s.rowActionText, { color: colors.sapphire }]}>Locate</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
              {visibleItems.length === 0 && (
                <View style={{ paddingVertical: 32, alignItems: 'center' }}>
                  <Icon name="crosshairs-off" size={28} color={colors.textMuted} />
                  <Text style={{ marginTop: 8, fontSize: 12, color: colors.textMuted, fontWeight: '700' }}>No tracked assets found</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </ScrollView>
      </Panel>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SHARED: ASSET SUMMARY ROW
// ═══════════════════════════════════════════════════════════════════════════
function AssetSummaryRow({ asset }: { asset: AssetRecord }) {
  const { colors } = usePortalTheme();
  const tone = asset.status === 'Active' ? colors.emerald : asset.status === 'Maintenance' ? colors.amber : colors.ruby;
  const pct = asset.cost > 0 ? ((asset.cost - asset.bookValue) / asset.cost) * 100 : 0;
  return (
    <View style={[s.assetRow, { borderBottomColor: colors.border }]}>
      <View style={[s.assetIcon, { backgroundColor: `${tone}15` }]}>
        <Icon name={asset.status === 'Disposed' ? 'archive-outline' : asset.status === 'Maintenance' ? 'wrench-clock' : 'office-building-outline'} size={16} color={tone} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[s.assetTitle, { color: colors.textPrimary }]} numberOfLines={1}>{asset.name}</Text>
          <StatusPill status={asset.status} />
        </View>
        <Text style={[s.assetMeta, { color: colors.textMuted }]} numberOfLines={1}>
          {asset.id} · {asset.className} · {asset.location} · SL {asset.depRate}%
        </Text>
        <View style={{ height: 3, backgroundColor: `${tone}20`, borderRadius: 2, overflow: 'hidden', marginTop: 2 }}>
          <View style={{ height: '100%', width: `${Math.min(pct, 100)}%` as any, backgroundColor: tone, borderRadius: 2 }} />
        </View>
      </View>
      <Text style={[s.amountText, { color: tone }]}>{formatMoney(asset.bookValue, asset.currency)}</Text>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// STYLESHEET
// ═══════════════════════════════════════════════════════════════════════════
const s = StyleSheet.create({
  // ── Layout ──────────────────────────────────────────────────────────────
  screen:      { flex: 1, flexDirection: 'column' },
  chrome:      { flexShrink: 0 },
  tabRailWrap: { flexShrink: 0, marginTop: 4 },
  routeArea:   { flex: 1 },
  scrollContent:{ gap: 10, paddingBottom: 22 },
  flexContent: { flex: 1 },
  twoCol:      { display: 'flex' },

  // ── Header ──────────────────────────────────────────────────────────────
  header:          { borderWidth: 1, alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  headerLeft:      { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  headerIcon:      { borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  headerText:      { flex: 1, minWidth: 0 },
  kicker:          { fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase' },
  headTitle:       { marginTop: 1, fontWeight: '900', lineHeight: 26 },
  headSub:         { marginTop: 2, fontSize: 11, lineHeight: 16 },
  headerDivider:   { width: 1, alignSelf: 'stretch', marginVertical: 4 },
  headerRight:     { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  countryBadge:    { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  countryBadgeText:{ fontSize: 11, fontWeight: '700' },

  // ── Global Search ────────────────────────────────────────────────────────
  globalSearch:      { height: 40, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  globalSearchInput: { flex: 1, height: '100%', padding: 0, fontSize: 13 },
  globalSearchHint:  { fontSize: 10, fontWeight: '800', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(128,128,128,0.2)' },

  // ── Tab Rail ─────────────────────────────────────────────────────────────
  tabRail: { paddingVertical: 4 },
  tab: {
    borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    ...Platform.select({ web: { transitionDuration: '140ms' } as any }),
  },
  tabText: { fontWeight: '800' },

  // ── Alerts ───────────────────────────────────────────────────────────────
  alertBanner: { padding: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  alertTitle:  { fontSize: 12, fontWeight: '900' },
  alertDesc:   { fontSize: 10, fontWeight: '600', lineHeight: 14 },
  alertClose:  { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },

  // ── KPI Cards ────────────────────────────────────────────────────────────
  kpiCard:    { borderWidth: 1, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 10 },
  kpiIconWrap:{ borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  kpiBody:    { flex: 1, minWidth: 0 },
  kpiLabel:   { fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.8 },
  kpiValue:   { fontWeight: '900', marginTop: 2 },
  kpiSub:     { fontSize: 9, fontWeight: '600', marginTop: 2 },

  // ── Ratios Panel ─────────────────────────────────────────────────────────
  ratiosPanel:  { borderWidth: 1, padding: 12 },
  ratioCell:    { flex: 1, minWidth: 100, padding: 4 },
  ratioIconWrap:{ width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  ratioLabel:   { fontSize: 9, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  ratioVal:     { fontSize: 18, fontWeight: '900', marginTop: 2 },
  ratioSub:     { fontSize: 9, fontWeight: '600', marginTop: 3 },
  ratioDivider: { width: 1, alignSelf: 'stretch', marginHorizontal: 4, opacity: 0.5 },

  // ── Panel ────────────────────────────────────────────────────────────────
  panel: { borderWidth: 1, overflow: 'visible' },

  // ── Section Header ───────────────────────────────────────────────────────
  sectionHeader:      { minHeight: 42, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  sectionHeaderLeft:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionHeaderText:  { fontWeight: '900' },

  // ── Toolbar ──────────────────────────────────────────────────────────────
  toolbar:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  searchBox:   { height: 38, borderWidth: 1, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  searchInput: { flex: 1, height: '100%', padding: 0, fontSize: 12 },

  // ── Buttons ──────────────────────────────────────────────────────────────
  primaryBtn:     { minHeight: 42, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  primaryBtnText: { fontSize: 13, fontWeight: '900' },
  secondaryBtn:     { minHeight: 34, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  secondaryBtnText: { fontSize: 11, fontWeight: '800' },

  // ── Tables ───────────────────────────────────────────────────────────────
  tHead:        { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  tHeadCell:    { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  tHeadCellBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  tRow:         { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 10, paddingVertical: 10, alignItems: 'center', minHeight: ROW_H },
  tCell:        { justifyContent: 'center' },
  tCellText:    { fontSize: 11, fontWeight: '700' },
  tMono:        { fontFamily: Platform.OS === 'web' ? 'monospace' : undefined },

  // ── Pills ────────────────────────────────────────────────────────────────
  pill:    { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' },
  pillDot: { width: 5, height: 5, borderRadius: 2.5 },
  pillText:{ fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },

  // ── Row Action Buttons ───────────────────────────────────────────────────
  rowActionBtn:  { minHeight: 26, borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 4, justifyContent: 'center' },
  rowActionText: { fontSize: 10, fontWeight: '900' },

  // ── Forms ────────────────────────────────────────────────────────────────
  formGrid:   { display: 'flex' },
  formColumn: { gap: 8 },
  fieldLabel: { fontSize: 11, fontWeight: '900', marginTop: 4 },
  input:      { minHeight: 40, borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, fontSize: 13 },
  previewBox: { borderWidth: 1, padding: 12 },
  infoChip:   { borderWidth: 1, padding: 8, minWidth: 120, gap: 3 },

  // ── File Upload ──────────────────────────────────────────────────────────
  uploadZone:   { borderWidth: 1, borderStyle: 'dashed', borderRadius: 8, padding: 16, alignItems: 'center', gap: 8 },
  uploadList:   { borderWidth: 1, marginTop: 8, overflow: 'hidden' },
  uploadItem:   { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 8, borderBottomWidth: 1 },
  uploadRemove: { width: 22, height: 22, borderRadius: 4, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },

  // ── Depreciation Summary Bar ─────────────────────────────────────────────
  depSummaryBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },

  // ── Lifecycle Flow ───────────────────────────────────────────────────────
  flowGrid:  { display: 'flex' },
  flowItem:  { minWidth: 110, borderWidth: 1, borderRadius: 8, padding: 10 },
  flowIndex: { fontSize: 11, fontWeight: '900' },
  flowText:  { marginTop: 4, fontSize: 11, fontWeight: '800' },

  // ── Asset Summary Row ────────────────────────────────────────────────────
  assetRow:   { minHeight: 56, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  assetIcon:  { width: 34, height: 34, borderRadius: 7, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  assetTitle: { fontSize: 12, fontWeight: '900' },
  assetMeta:  { fontSize: 10, lineHeight: 14 },
  amountText: { fontSize: 12, fontWeight: '900', flexShrink: 0 },

  // ── Detail Drawer ────────────────────────────────────────────────────────
  drawerOverlay:    { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  drawerPanel:      { borderWidth: 1, overflow: 'hidden' },
  drawerHeader:     { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderBottomWidth: 1 },
  drawerHeaderIcon: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  drawerTitle:      { fontSize: 15, fontWeight: '900' },
  drawerSub:        { fontSize: 10, fontWeight: '600', marginTop: 2 },
  drawerClose:      { width: 30, height: 30, borderRadius: 6, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  drawerSection:    { borderWidth: 1, padding: 12 },

  // ── Dropdown ─────────────────────────────────────────────────────────────
  ddWrap:        { position: 'relative' },
  ddLabel:       { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4, letterSpacing: 0.5 },
  ddButton:      { height: 38, borderWidth: 1, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  ddValue:       { flex: 1, fontSize: 12, fontWeight: '800' },
  ddOption:      { minHeight: 38, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.05)' },
  ddOptionDot:   { width: 6, height: 6, borderRadius: 3 },
  ddOptionText:  { fontSize: 12, fontWeight: '700' },
  ddSearchRow:   { height: 38, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, gap: 6 },
  ddSearchInput: { flex: 1, height: '100%', padding: 0, fontSize: 12 },
  ddEmpty:       { height: 60, alignItems: 'center', justifyContent: 'center' },
  ddEmptyText:   { fontSize: 12, fontWeight: '600' },
  ddFooter:      { height: 26, borderTopWidth: 1, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 10 },
  ddFooterText:  { fontSize: 9, fontWeight: '900' },
  ddOverlay:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', justifyContent: 'center', alignItems: 'center' },
});
