import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
  Easing,
  Platform,
  Dimensions,
  ViewStyle,
} from 'react-native';
import { C, F } from '@/shared/theme/tokens';

/**
 * ─────────────────────────────────────────────────────────────
 * AuthComponents.tsx  —  S&P Group Portal
 * Shared high-performance components for all Auth screens.
 * Design-token driven, fully responsive, zero external icon deps.
 * ─────────────────────────────────────────────────────────────
 */

// ── Responsive hook ───────────────────────────────────────────
export type ResponsiveFn = (
  xs: number, sm?: number, md?: number, lg?: number, xl?: number,
) => number;

export function useResponsive() {
  const win = Dimensions.get('window');
  const [width, setWidth] = React.useState(win.width);

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setWidth(window.width));
    return () => sub.remove();
  }, []);

  const r = useCallback<ResponsiveFn>((xs, sm, md, lg, xl) => {
    if (width >= 1440 && xl !== undefined) return xl;
    if (width >= 1024 && lg !== undefined) return lg;
    if (width >= 768 && md !== undefined) return md;
    if (width >= 480 && sm !== undefined) return sm;
    return xs;
  }, [width]);

  return {
    width,
    showSplit: width >= 768,
    isDesktop: width >= 1024,
    isXL: width >= 1440,
    r,
  };
}

// ── Icon components (pure View, no deps) ─────────────────────

export function UserIcon({ color = C.muted }: { color?: string }) {
  return (
    <View style={iconSt.wrap}>
      <View style={[iconSt.head, { borderColor: color }]} />
      <View style={[iconSt.body, { borderColor: color }]} />
    </View>
  );
}

export function LockIcon({ color = C.muted }: { color?: string }) {
  return (
    <View style={iconSt.wrap}>
      <View style={[iconSt.shackle, { borderColor: color }]} />
      <View style={[iconSt.lockBody, { borderColor: color }]} />
    </View>
  );
}

export function MailIcon({ color = C.muted }: { color?: string }) {
  return (
    <View style={iconSt.wrap}>
      <View style={[iconSt.mailOuter, { borderColor: color }]}>
        <View style={[iconSt.mailFlap, { borderColor: color }]} />
      </View>
    </View>
  );
}

export function EyeIcon({ dim, color = C.muted }: { dim?: boolean; color?: string }) {
  return (
    <View style={[iconSt.wrap, { opacity: dim ? 0.3 : 1 }]}>
      <View style={[iconSt.eyeOval, { borderColor: color }]}>
        <View style={[iconSt.eyePupil, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function ClearIcon({ color = C.muted }: { color?: string }) {
  return (
    <View style={iconSt.wrap}>
      <View style={[iconSt.crossLine, { backgroundColor: color, transform: [{ rotate: '45deg' }] }]} />
      <View style={[iconSt.crossLine, { backgroundColor: color, transform: [{ rotate: '-45deg' }] }]} />
    </View>
  );
}

export function ShieldIcon({ size = 18, color = C.gold }: { size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{
        width: size * 0.72, height: size * 0.82,
        borderWidth: 1.5, borderColor: color,
        borderRadius: size * 0.18,
        borderBottomLeftRadius: size * 0.36, borderBottomRightRadius: size * 0.36,
        backgroundColor: C.goldPale,
      }} />
    </View>
  );
}

export function BuildingIcon({ size = 18, color = C.gold }: { size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.8, height: size * 0.75, borderWidth: 1.5, borderColor: color, borderRadius: 2, justifyContent: 'flex-end', padding: 2 }}>
        <View style={{ flexDirection: 'row', gap: 2, justifyContent: 'center' }}>
          <View style={{ width: 3, height: 4, backgroundColor: color, opacity: 0.6 }} />
          <View style={{ width: 3, height: 4, backgroundColor: color, opacity: 0.6 }} />
          <View style={{ width: 3, height: 4, backgroundColor: color, opacity: 0.6 }} />
        </View>
      </View>
    </View>
  );
}

export function PersonIcon({ size = 18, color = C.gold }: { size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.4, height: size * 0.4, borderRadius: size * 0.2, borderWidth: 1.5, borderColor: color, marginBottom: 1 }} />
      <View style={{ width: size * 0.65, height: size * 0.3, borderTopLeftRadius: size * 0.33, borderTopRightRadius: size * 0.33, borderWidth: 1.5, borderColor: color, borderBottomWidth: 0 }} />
    </View>
  );
}

// ── Spinner ──────────────────────────────────────────────────

export function Spinner({ size = 20, color = C.navy }: { size?: number; color?: string }) {
  const rot = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rot, { toValue: 1, duration: 700, easing: Easing.linear, useNativeDriver: true }),
    ).start();
  }, []);

  const rotate = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={[spinSt.ring, {
      width: size, height: size, borderRadius: size / 2,
      borderTopColor: color, transform: [{ rotate }],
    }]} />
  );
}

// ── Animated Field Input ─────────────────────────────────────

interface FieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  secure?: boolean;
  showText?: boolean;
  onToggleShow?: () => void;
  showClear?: boolean;
  onClear?: () => void;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  editable: boolean;
  inputHeight: number;
  fontSize: number;
  labelSize: number;
  radius: number;
  icon: React.ReactNode;
  hint?: string;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

export const Field = React.forwardRef<TextInput, FieldProps>(({
  label, placeholder, value, onChangeText,
  secure, showText, onToggleShow,
  showClear, onClear,
  focused, onFocus, onBlur, editable,
  inputHeight, fontSize, labelSize, radius, icon,
  hint, keyboardType = 'default', autoCapitalize = 'none',
}, ref) => {
  const borderAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: focused ? 1 : 0,
      duration: 200, useNativeDriver: false,
    }).start();
  }, [focused]);

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1], outputRange: [C.faint, C.gold],
  });
  const bgColor = borderAnim.interpolate({
    inputRange: [0, 1], outputRange: [C.inputBg, C.inputFocused],
  });

  return (
    <View style={fieldSt.wrapper}>
      <View style={fieldSt.labelRow}>
        <Text style={[fieldSt.label, { fontSize: labelSize }]}>{label}</Text>
        {hint && <Text style={[fieldSt.hint, { fontSize: labelSize - 1 }]}>{hint}</Text>}
      </View>
      <Animated.View style={[fieldSt.row, { height: inputHeight, borderRadius: radius, borderColor, backgroundColor: bgColor }]}>
        <View style={fieldSt.iconSlot}>{icon}</View>
        <TextInput
          ref={ref}
          style={[fieldSt.input, { fontSize, color: C.white }]}
          placeholder={placeholder}
          placeholderTextColor="rgba(253,250,245,0.22)"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure === true && showText !== true}
          editable={editable}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          onFocus={onFocus}
          onBlur={onBlur}
          keyboardType={keyboardType}
          selectionColor={C.gold}
          {...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {})}
        />
        {showClear && value.length > 0 && (
          <TouchableOpacity onPress={onClear} style={fieldSt.iconSlot}>
            <ClearIcon />
          </TouchableOpacity>
        )}
        {secure && (
          <TouchableOpacity onPress={onToggleShow} style={fieldSt.iconSlot}>
            <EyeIcon dim={showText} />
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
});

// ── Select / Dropdown Component ───────────────────────────────

interface SelectProps {
  label: string;
  placeholder: string;
  value: string;
  onSelect: (v: string) => void;
  options: { value: string; label: string }[];
  inputHeight: number;
  fontSize: number;
  labelSize: number;
  radius: number;
  icon: React.ReactNode;
}

export function Select({ label, placeholder, value, onSelect, options, inputHeight, fontSize, labelSize, radius, icon }: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedLabel = options.find(o => o.value === value)?.label || placeholder;

  return (
    <View style={fieldSt.wrapper}>
      <Text style={[fieldSt.label, { fontSize: labelSize, marginBottom: 7 }]}>{label}</Text>
      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={() => setIsOpen(!isOpen)}
        style={[fieldSt.row, { height: inputHeight, borderRadius: radius, borderColor: isOpen ? C.gold : C.faint, backgroundColor: isOpen ? C.inputFocused : C.inputBg }]}
      >
        <View style={fieldSt.iconSlot}>{icon}</View>
        <Text style={[fieldSt.input, { fontSize, color: value ? C.white : 'rgba(253,250,245,0.22)', textAlignVertical: 'center', paddingTop: Platform.OS === 'android' ? 0 : 12 }]}>
          {selectedLabel}
        </Text>
        <View style={fieldSt.iconSlot}>
          <Text style={{ color: C.muted, transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>▼</Text>
        </View>
      </TouchableOpacity>
      
      {isOpen && (
        <View style={[selectSt.dropdown, { borderRadius: radius, top: inputHeight + 40 }]}>
          {options.map(opt => (
            <TouchableOpacity 
              key={opt.value} 
              onPress={() => { onSelect(opt.value); setIsOpen(false); }}
              style={selectSt.option}
            >
              <Text style={[selectSt.optionText, { fontSize, color: value === opt.value ? C.gold : C.muted }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const selectSt = StyleSheet.create({
  dropdown: { 
    position: 'absolute', left: 0, right: 0, backgroundColor: '#0d1e35', 
    borderWidth: 1, borderColor: 'rgba(201,150,58,0.22)', zIndex: 1000,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 20,
  },
  option: { padding: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(253,250,245,0.05)' },
  optionText: { fontFamily: F.sansMed },
});

// ── Primary Gold Button ───────────────────────────────────────

interface AuthButtonProps {
  onPress: () => void;
  title: string;
  isLoading?: boolean;
  loadingTitle?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  height?: number;
  radius?: number;
  fontSize?: number;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export function AuthButton({
  onPress, title, isLoading, loadingTitle,
  variant = 'primary', height = 56, radius = 12,
  fontSize = 14, disabled, icon,
}: AuthButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.965, tension: 160, friction: 10, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, tension: 160, friction: 10, useNativeDriver: true }).start();

  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={isLoading || disabled}
      activeOpacity={0.88}
    >
      <Animated.View
        style={[
          btnSt.base,
          {
            height, borderRadius: radius,
            opacity: isLoading || disabled ? 0.76 : 1,
            transform: [{ scale }],
            backgroundColor: isPrimary ? C.gold : 'transparent',
            borderWidth: isSecondary ? 1.5 : 0,
            borderColor: isSecondary ? C.faint : 'transparent',
          },
        ]}
      >
        {isLoading ? (
          <View style={btnSt.inner}>
            <Spinner size={fontSize + 3} color={isPrimary ? C.navy : C.gold} />
            <Text style={[btnSt.text, { fontSize, color: isPrimary ? C.navy : C.muted }]}>
              {loadingTitle ?? 'Loading...'}
            </Text>
          </View>
        ) : (
          <View style={btnSt.inner}>
            {icon && <View>{icon}</View>}
            <Text style={[btnSt.text, { fontSize, color: isPrimary ? C.navy : C.muted }]}>
              {title}
            </Text>
            {!icon && isPrimary && (
              <View style={btnSt.arrowWrap}>
                <View style={btnSt.arrowLine} />
                <View style={btnSt.arrowHead} />
              </View>
            )}
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

// ── Checkbox ─────────────────────────────────────────────────

interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  fontSize?: number;
}

export function Checkbox({ checked, onToggle, label, fontSize = 13 }: CheckboxProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const bounce = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.76, tension: 220, friction: 8, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 220, friction: 8, useNativeDriver: true }),
    ]).start();
  };

  return (
    <TouchableOpacity onPress={() => { bounce(); onToggle(); }} style={cbSt.row} activeOpacity={0.8}>
      <Animated.View style={[cbSt.box, checked && cbSt.boxChecked, { transform: [{ scale }] }]}>
        {checked && <View style={cbSt.tick} />}
      </Animated.View>
      <Text style={[cbSt.label, { fontSize }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Divider ───────────────────────────────────────────────────

export function Divider({ label = 'OR', fontSize = 10 }: { label?: string; fontSize?: number }) {
  return (
    <View style={divSt.row}>
      <View style={divSt.line} />
      <Text style={[divSt.label, { fontSize }]}>{label}</Text>
      <View style={divSt.line} />
    </View>
  );
}

// ── Error Bar ────────────────────────────────────────────────

interface ErrorBarProps {
  message: string;
  fontSize?: number;
  radius?: number;
  shakeX?: Animated.Value;
}

export function ErrorBar({ message, fontSize = 13, radius = 10, shakeX }: ErrorBarProps) {
  return (
    <Animated.View
      style={[
        errSt.bar,
        { borderRadius: radius - 2 },
        shakeX ? { transform: [{ translateX: shakeX }] } : {},
      ]}
    >
      <View style={errSt.dot} />
      <Text style={[errSt.text, { fontSize }]}>{message}</Text>
    </Animated.View>
  );
}

// ── Success Banner ────────────────────────────────────────────

interface SuccessBannerProps {
  message: string;
  fontSize?: number;
  radius?: number;
}

export function SuccessBanner({ message, fontSize = 13, radius = 10 }: SuccessBannerProps) {
  return (
    <View style={[succSt.bar, { borderRadius: radius - 2 }]}>
      <View style={succSt.dot} />
      <Text style={[succSt.text, { fontSize }]}>{message}</Text>
    </View>
  );
}

// ── Trust Strip ───────────────────────────────────────────────

export function TrustStrip({ fontSize = 11 }: { fontSize?: number }) {
  return (
    <View style={trustSt.wrap}>
      <View style={trustSt.dot} />
      <Text style={[trustSt.text, { fontSize }]}>256-bit AES encrypted · Zero logs · SOC 2</Text>
    </View>
  );
}

// ── Version Chip ──────────────────────────────────────────────

export function VersionChip({ fontSize = 10 }: { fontSize?: number }) {
  return (
    <View style={verSt.row}>
      <View style={verSt.dot} />
      <Text style={[verSt.text, { fontSize }]}>v2.0.24 · S&P Group Portal</Text>
      <View style={verSt.dot} />
    </View>
  );
}

// ── Password Strength Meter ────────────────────────────────────

interface StrengthMeterProps {
  strength: 0 | 1 | 2 | 3 | 4;
  fontSize?: number;
}

export function StrengthMeter({ strength, fontSize = 11 }: StrengthMeterProps) {
  const COLORS = ['', C.ruby, C.amber, C.goldLight, C.emerald] as const;
  const LABELS = ['', 'WEAK', 'FAIR', 'GOOD', 'STRONG'] as const;

  const barAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(barAnim, {
      toValue: strength, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start();
  }, [strength]);

  const color = strength > 0 ? COLORS[strength] : C.faint;

  return (
    <View style={smSt.wrap}>
      <View style={smSt.bars}>
        {[1, 2, 3, 4].map(i => (
          <View
            key={i}
            style={[
              smSt.bar,
              { backgroundColor: i <= strength ? color : C.faint, opacity: i <= strength ? 1 : 0.4 },
            ]}
          />
        ))}
      </View>
      <Text style={[smSt.label, { fontSize, color: strength > 0 ? color : 'rgba(253,250,245,0.25)' }]}>
        {strength > 0 ? LABELS[strength] : 'PASSWORD STRENGTH'}
      </Text>
    </View>
  );
}

// ── Ambient Orb ───────────────────────────────────────────────

interface OrbProps {
  size: number;
  color: string;
  top?: number | string;
  bottom?: number | string;
  left?: number | string;
  right?: number | string;
  anim: Animated.Value;
  invertPhase?: boolean;
}

export function Orb({ size, color, top, bottom, left, right, anim, invertPhase }: OrbProps) {
  const scale = anim.interpolate({
    inputRange: [0, 1], outputRange: invertPhase ? [1.2, 0.88] : [0.88, 1.2],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 1], outputRange: invertPhase ? [0.72, 0.28] : [0.28, 0.72],
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[orbSt.orb, { width: size, height: size, borderRadius: size / 2, backgroundColor: color, top, bottom, left, right, opacity, transform: [{ scale }] } as any]}
    />
  );
}

// ── Grid overlay ──────────────────────────────────────────────

export function GridOverlay() {
  const dots = React.useMemo(() => Array.from({ length: 80 }, (_, i) => i), []);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={gridSt.grid}>
        {dots.map(i => (
          <View key={i} style={gridSt.cell}>
            <View style={gridSt.dot} />
          </View>
        ))}
      </View>
    </View>
  );
}

// ── Pulse Orb hook ────────────────────────────────────────────

export function useOrbPulse() {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return anim;
}

// ── Entrance animation hook ───────────────────────────────────

export function useEntrance(delay = 0) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(28)).current;
  const scale = useRef(new Animated.Value(0.97)).current;

  useEffect(() => {
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, tension: 38, friction: 8, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, tension: 38, friction: 8, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(t);
  }, []);

  return { opacity, translateY, scale };
}

// ── Shake hook ────────────────────────────────────────────────

export function useShake() {
  const x = useRef(new Animated.Value(0)).current;

  const shake = useCallback(() => {
    x.setValue(0);
    Animated.sequence([
      Animated.timing(x, { toValue: 12, duration: 50, useNativeDriver: true }),
      Animated.timing(x, { toValue: -12, duration: 50, useNativeDriver: true }),
      Animated.timing(x, { toValue: 9, duration: 45, useNativeDriver: true }),
      Animated.timing(x, { toValue: -9, duration: 45, useNativeDriver: true }),
      Animated.timing(x, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  }, [x]);

  return { x, shake };
}

// ── Stylesheets ───────────────────────────────────────────────

const iconSt = StyleSheet.create({
  wrap: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  head: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.5, marginBottom: 1 },
  body: { width: 12, height: 6, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderWidth: 1.5, borderBottomWidth: 0 },
  shackle: { width: 8, height: 5, borderTopLeftRadius: 4, borderTopRightRadius: 4, borderWidth: 1.5, borderBottomWidth: 0, marginBottom: -1 },
  lockBody: { width: 12, height: 8, borderRadius: 2, borderWidth: 1.5 },
  mailOuter: { width: 14, height: 10, borderRadius: 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'flex-start', overflow: 'hidden' },
  mailFlap: { width: 10, height: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, borderWidth: 1.5, borderTopWidth: 0 },
  eyeOval: { width: 14, height: 9, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  eyePupil: { width: 4, height: 4, borderRadius: 2 },
  crossLine: { position: 'absolute', width: 10, height: 1.5, borderRadius: 1 },
});

const spinSt = StyleSheet.create({
  ring: { borderWidth: 2, borderColor: 'rgba(7,16,31,0.22)', borderTopColor: C.navy },
});

const fieldSt = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 },
  label: { fontFamily: F.sansBold, color: C.muted, letterSpacing: 1.8, textTransform: 'uppercase' },
  hint: { fontFamily: F.sans, color: 'rgba(253,250,245,0.22)', letterSpacing: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, overflow: 'hidden' },
  iconSlot: { width: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontFamily: F.sans, paddingVertical: 0, ...Platform.select({ web: { outlineStyle: 'none' } as any }) },
});

const btnSt = StyleSheet.create({
  base: { width: '100%', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { fontFamily: F.sansBold, letterSpacing: 1.6, textTransform: 'uppercase' },
  arrowWrap: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  arrowLine: { width: 12, height: 1.5, backgroundColor: C.navy },
  arrowHead: { width: 5, height: 5, borderTopWidth: 1.5, borderRightWidth: 1.5, borderColor: C.navy, transform: [{ rotate: '45deg' }], marginLeft: -4 },
});

const cbSt = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  box: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, borderColor: C.faint, backgroundColor: C.inputBg, alignItems: 'center', justifyContent: 'center' },
  boxChecked: { backgroundColor: C.gold, borderColor: C.gold },
  tick: { width: 8, height: 5, borderLeftWidth: 1.5, borderBottomWidth: 1.5, borderColor: C.navy, transform: [{ rotate: '-45deg' }, { translateY: -1 }] },
  label: { fontFamily: F.sans, color: C.muted },
});

const divSt = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 18 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(253,250,245,0.10)' },
  label: { fontFamily: F.sansBold, color: C.muted, marginHorizontal: 14, letterSpacing: 2 },
});

const errSt = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.errorBg, borderWidth: 1, borderColor: C.errorBorder, paddingHorizontal: 12, paddingVertical: 11, marginBottom: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.errorRed, flexShrink: 0 },
  text: { fontFamily: F.sansMed, color: C.errorRed, flex: 1 },
});

const succSt = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.successBg, borderWidth: 1, borderColor: C.successBorder, paddingHorizontal: 12, paddingVertical: 11, marginBottom: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.success, flexShrink: 0 },
  text: { fontFamily: F.sansMed, color: C.success, flex: 1 },
});

const trustSt = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: C.successBg, borderWidth: 1, borderColor: C.successBorder, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 22 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.success },
  text: { fontFamily: F.sansMed, color: 'rgba(76,175,125,0.85)' },
});

const verSt = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20 },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: C.gold, opacity: 0.3 },
  text: { fontFamily: F.mono, color: 'rgba(253,250,245,0.16)', letterSpacing: 0.4 },
});

const smSt = StyleSheet.create({
  wrap: { marginBottom: 18 },
  bars: { flexDirection: 'row', gap: 5, marginBottom: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  label: { fontFamily: F.sansBold, letterSpacing: 1, textTransform: 'uppercase' },
});

const orbSt = StyleSheet.create({
  orb: { position: 'absolute' },
});

const gridSt = StyleSheet.create({
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '12.5%', height: 40, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 2, height: 2, borderRadius: 1, backgroundColor: 'rgba(201,150,58,0.18)' },
});