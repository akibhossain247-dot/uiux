import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, TextInput, Modal, useWindowDimensions, KeyboardAvoidingView, Animated, Easing } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

// ============== RESPONSIVE CENTERED MODAL COMPONENT ==============
export const CenteredModal = ({
  visible,
  onClose,
  children,
  title,
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}) => {
  const { colors } = usePortalTheme();
  const { width, height } = useWindowDimensions();
  // Enhanced device detection with precise breakpoints
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  
  // Hardware-accelerated animation refs
  const backdropAnim = React.useRef(new Animated.Value(0)).current;
  const modalAnim = React.useRef(new Animated.Value(0)).current;
  
  // Initialize animations
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropAnim, { 
          toValue: 1, 
          duration: isMobile ? 250 : 300, 
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true 
        }),
        Animated.spring(modalAnim, { 
          toValue: isMobile ? height * 0.85 : height * 0.9,
          tension: isMobile ? 65 : 85,
          friction: isMobile ? 10 : 14,
          useNativeDriver: true 
        })
      ]).start();
    } else {
      backdropAnim.setValue(0);
      modalAnim.setValue(0);
    }
  }, [visible]);
  
  // Device-specific dimensions
  const modalWidth = isMobile 
    ? '92%' 
    : isTablet 
      ? Math.min(540, width * 0.85) 
      : 540;
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none" // Using custom animations instead
      onRequestClose={onClose}
      supportedOrientations={['portrait', 'landscape']}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={centerModalStyles.overlay}
      >
        {/* Backdrop with animated opacity */}
        <Animated.View 
          style={[
            centerModalStyles.backdrop,
            { opacity: backdropAnim }
          ]}
        />
        
        {/* Modal content with animated positioning */}
        <Animated.View 
          style={[
            centerModalStyles.container,
            {
              backgroundColor: colors.bgCard,
              borderColor: colors.border,
              width: modalWidth,
              transform: [
                { translateY: modalAnim.interpolate({
                    inputRange: [0, isMobile ? height * 0.85 : height * 0.9],
                    outputRange: [isMobile ? height * 0.1 : height * 0.05, 0]
                  })
                }
              ],
              maxHeight: isMobile ? '85%' : '90%',
              overflow: 'hidden',
            }
          ]}
        >
          {title && (
            <View style={[centerModalStyles.header, { borderBottomColor: colors.border }]}> 
              <Text style={[centerModalStyles.title, { color: colors.textPrimary }]}>{title}</Text>
              <TouchableOpacity onPress={onClose} style={centerModalStyles.closeBtn}>
                <Text style={{ fontSize: 22, color: colors.textMuted }}>×</Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={centerModalStyles.body}>
            {children}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const centerModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  container: {
    borderRadius: 16,
    borderWidth: 1,
    maxHeight: '90%',
    zIndex: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flexGrow: 0,
  },
});

// ============== SSELECT COMPONENT ==============
interface SelectOption {
  value: string;
  label: string;
}

interface SSelectProps {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  width?: number;
}

export const SSelect = ({ label, options, value, onChange, width }: SSelectProps) => {
  const { colors } = usePortalTheme();
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(o => o.value === value);

  return (
    <View style={[selectStyles.container, { width: width }]}>
      {label && <Text style={[selectStyles.label, { color: colors.textMuted }]}>{label}</Text>}
      <TouchableOpacity
        onPress={() => setIsOpen(!isOpen)}
        style={[selectStyles.button, { backgroundColor: colors.bg2, borderColor: isOpen ? colors.gold : colors.border }]}
      >
        <Text style={[selectStyles.buttonText, { color: colors.textPrimary }]}>{selectedOption?.label || 'Select...'}</Text>
        <Text style={[selectStyles.arrow, { color: colors.textMuted }]}>{isOpen ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {isOpen && (
        <View style={[selectStyles.dropdown, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => { onChange(opt.value); setIsOpen(false); }}
              style={[selectStyles.option, opt.value === value && { backgroundColor: colors.gold + '20' }]}
            >
              <Text style={[selectStyles.optionText, { color: opt.value === value ? colors.gold : colors.textPrimary }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const selectStyles = StyleSheet.create({
  container: { position: 'relative', minWidth: 100 },
  label: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  button: { height: 36, borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  buttonText: { flex: 1, fontSize: 11, fontWeight: '600' },
  arrow: { fontSize: 9 },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 4,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 100,
    maxHeight: 200,
    overflow: 'hidden',
  },
  option: { paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  optionText: { fontSize: 12, fontWeight: '600' },
});

// High-Density Data Card with subtle gradients or elevation
export const DataCard = ({ label, value, subValue, color, icon, style }: any) => {
  const { colors } = usePortalTheme();
  return (
    <View style={[
      styles.card, 
      { 
        backgroundColor: colors.bgCard, 
        borderColor: colors.border, 
        borderTopColor: color,
        shadowColor: color,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      }, 
      style
    ]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardLabel, { color: colors.textMuted }]}>{label}</Text>
        <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
          <Text style={{ fontSize: 14 }}>{icon}</Text>
        </View>
      </View>
      <Text style={[styles.cardValue, { color: colors.textPrimary }]}>{value}</Text>
      {subValue && (
        <View style={styles.subValueRow}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={[styles.cardSub, { color: colors.textMuted }]}>{subValue}</Text>
        </View>
      )}
    </View>
  );
};

// Specialized Status Badge
export const StatusBadge = ({ label, type }: { label: string, type: 'success' | 'warning' | 'error' | 'info' | 'gold' | 'purple' | 'teal' }) => {
  const { colors } = usePortalTheme();
  const themeColors = {
    success: { bg: colors.emerald + '15', text: colors.emerald, border: colors.emerald + '30' },
    warning: { bg: colors.amber + '15', text: colors.amber, border: colors.amber + '30' },
    error: { bg: colors.ruby + '15', text: colors.ruby, border: colors.ruby + '30' },
    info: { bg: colors.sapphire + '15', text: colors.sapphire, border: colors.sapphire + '30' },
    gold: { bg: colors.gold + '15', text: colors.gold, border: colors.gold + '30' },
    purple: { bg: colors.violet + '15', text: colors.violet, border: colors.violet + '30' },
    teal: { bg: colors.teal + '15', text: colors.teal, border: colors.teal + '30' },
  };
  const c = themeColors[type] || themeColors.info;
  
  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Text style={[styles.badgeText, { color: c.text }]}>{label.toUpperCase()}</Text>
    </View>
  );
};

// High-Density Dropdown with better UX
export const PayrollDropdown = ({ label, value, options, onChange, style }: any) => {
  const { colors } = usePortalTheme();
  
  return (
    <View style={[styles.dropdownContainer, style]}>
      <Text style={[styles.dropdownLabel, { color: colors.textMuted }]}>{label}</Text>
      <View style={[styles.dropdown, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
        {Platform.OS === 'web' ? (
          <select 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            style={{ 
              width: '100%', 
              height: '100%', 
              border: 'none', 
              backgroundColor: 'transparent', 
              color: colors.textPrimary,
              fontSize: 11,
              fontWeight: '600',
              outline: 'none',
              paddingLeft: 8,
              cursor: 'pointer'
            }}
          >
            {options.map((opt: any) => (
              <option key={opt.id || opt.value} value={opt.id || opt.value}>
                {opt.name || opt.label}
              </option>
            ))}
          </select>
        ) : (
          <TouchableOpacity style={styles.mobileSelect}>
            <Text style={{ fontSize: 11, color: colors.textPrimary, fontWeight: '600' }}>
              {options.find((o: any) => (o.id || o.value) === value)?.name || 'Select...'}
            </Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>▼</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

// Search Input
export const SearchInput = ({ value, onChange, placeholder }: any) => {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.searchBox, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
      <Text style={{ fontSize: 14, marginRight: 8 }}>🔍</Text>
      <TextInput 
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={{ flex: 1, fontSize: 12, color: colors.textPrimary, outlineStyle: 'none' } as any}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderWidth: 1,
    borderTopWidth: 4,
    borderRadius: 12,
    minWidth: 160,
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
  subValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  cardSub: {
    fontSize: 10,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  dropdownContainer: {
    gap: 4,
  },
  dropdownLabel: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dropdown: {
    height: 32,
    borderWidth: 1,
    borderRadius: 6,
    justifyContent: 'center',
    minWidth: 130,
  },
  mobileSelect: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minWidth: 200,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
