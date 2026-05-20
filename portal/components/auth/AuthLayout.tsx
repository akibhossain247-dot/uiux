import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  Animated,
  Easing,
  StatusBar,
  SafeAreaView,
  useWindowDimensions,
} from 'react-native';

// ─────────────────────────────────────────────────────────────────────────────
// TOKENS
// ─────────────────────────────────────────────────────────────────────────────

const C = {
  n0: '#050c18',
  n1: '#080f1e',
  n2: '#0b1526',
  n3: '#101d30',
  n4: '#16263d',
  gold: '#c99b3a',
  goldL: '#ddb060',
  goldD: '#a07828',
  goldP: 'rgba(201,155,58,0.11)',
  goldB: 'rgba(201,155,58,0.18)',
  w0: 'rgba(253,250,245,1)',
  w1: 'rgba(253,250,245,0.72)',
  w2: 'rgba(253,250,245,0.42)',
  w3: 'rgba(253,250,245,0.22)',
  w4: 'rgba(253,250,245,0.10)',
  ok: '#2fa86a',
  danger: '#e05c5c',
} as const;

const F = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  serifIt: Platform.select({ ios: 'Georgia-Italic', android: 'serif', default: 'Georgia' }),
  sans: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
  sansMed: Platform.select({ ios: 'System', android: 'Roboto-Medium', default: 'System' }),
  sansBold: Platform.select({ ios: 'System', android: 'Roboto-Bold', default: 'System' }),
  mono: Platform.select({ ios: 'Courier New', android: 'monospace', default: 'Courier New' }),
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSIVE HOOK
// ─────────────────────────────────────────────────────────────────────────────

type ResponsiveBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

function useResponsive() {
  const { width, height } = useWindowDimensions();

  const bp: ResponsiveBreakpoint =
    width >= 1280 ? 'xl' :
      width >= 1024 ? 'lg' :
        width >= 768 ? 'md' :
          width >= 480 ? 'sm' : 'xs';

  const isMobile = bp === 'xs' || bp === 'sm';
  const isTablet = bp === 'md';
  const isDesktop = bp === 'lg' || bp === 'xl';
  const showSplit = !isMobile;
  const isLandscape = width > height;

  /** Pick value by breakpoint. Falls back left if not provided. */
  function r(xs: number, sm?: number, md?: number, lg?: number, xl?: number): number {
    if (bp === 'xl' && xl !== undefined) return xl;
    if ((bp === 'xl' || bp === 'lg') && lg !== undefined) return lg;
    if ((bp === 'xl' || bp === 'lg' || bp === 'md') && md !== undefined) return md;
    if (bp !== 'xs' && sm !== undefined) return sm;
    return xs;
  }

  return { width, height, bp, isMobile, isTablet, isDesktop, showSplit, isLandscape, r };
}

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION HOOKS
// ─────────────────────────────────────────────────────────────────────────────

function useEntrance(delay = 0) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;
  const scale = useRef(new Animated.Value(0.97)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 560, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 560, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 560, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timeout);
  }, []);

  return { opacity, translateY, scale };
}

function useOrbPulse() {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  return anim;
}

function useFadeLoop(interval = 3500, itemCount = 4) {
  const [index, setIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setInterval(() => {
      Animated.sequence([
        Animated.timing(fade, { toValue: 0, duration: 280, useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
      setIndex(prev => (prev + 1) % itemCount);
    }, interval);
    return () => clearInterval(timer);
  }, []);

  return { index, fade };
}

// ─────────────────────────────────────────────────────────────────────────────
// STATIC DATA
// ─────────────────────────────────────────────────────────────────────────────

const STATS = [
  { num: '4.8k', label: 'Active Staff', sym: '◈' },
  { num: '99.9%', label: 'Uptime SLA', sym: '◉' },
  { num: '256-b', label: 'Encryption', sym: '◆' },
  { num: '48ms', label: 'Avg Response', sym: '◎' },
] as const;

const FEATURES = [
  { sym: '◈', text: 'Role-based access control' },
  { sym: '◉', text: 'Real-time audit logging' },
  { sym: '◆', text: 'Zero-trust security model' },
  { sym: '✦', text: 'SOC 2 Type II compliant' },
  { sym: '◎', text: 'End-to-end encrypted sessions' },
] as const;

const TRUST_BADGES = ['SOC 2', 'ISO 27001', 'GDPR', 'AES-256'] as const;

const ACTIVITY_EVENTS = [
  'Staff member signed in · 2m ago',
  'Report generated · 5m ago',
  'Access granted · 11m ago',
  'Audit log exported · 18m ago',
] as const;

const AVATARS = ['S', 'R', 'K', 'M'] as const;

// ─────────────────────────────────────────────────────────────────────────────
// BACKGROUND DECORATIONS
// ─────────────────────────────────────────────────────────────────────────────

function GridOverlay() {
  const lines: React.ReactElement[] = [];
  const { width, height } = useWindowDimensions();
  const STEP = 48;
  const cols = Math.ceil(width / STEP) + 1;
  const rows = Math.ceil(height / STEP) + 1;

  for (let i = 0; i < cols; i++) {
    lines.push(<View key={`v${i}`} style={[s.gridLine, { left: i * STEP, top: 0, bottom: 0, width: 1 }]} />);
  }
  for (let i = 0; i < rows; i++) {
    lines.push(<View key={`h${i}`} style={[s.gridLine, { top: i * STEP, left: 0, right: 0, height: 1 }]} />);
  }
  return <View style={StyleSheet.absoluteFill} pointerEvents="none">{lines}</View>;
}

interface OrbProps {
  size: number;
  color: string;
  top?: number | string;
  bottom?: number | string;
  left?: number | string;
  right?: number | string;
  anim: Animated.Value;
  delay?: number;
}

function Orb({ size, color, top, bottom, left, right, anim, delay = 0 }: OrbProps) {
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        s.orb,
        {
          width: size, height: size, borderRadius: size / 2, backgroundColor: color,
          top: top as any, bottom: bottom as any, left: left as any, right: right as any,
          transform: [{ scale }]
        },
      ]}
    />
  );
}

function ScanLine() {
  const y = useRef(new Animated.Value(0)).current;
  const { height } = useWindowDimensions();

  useEffect(() => {
    Animated.loop(
      Animated.timing(y, { toValue: 1, duration: 3800, easing: Easing.linear, useNativeDriver: true }),
    ).start();
  }, [height]);

  const translateY = y.interpolate({ inputRange: [0, 1], outputRange: [-2, height] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[s.scanLine, { transform: [{ translateY }] }]}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BRAND PANEL COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function LogoBadge({ r }: { r: ReturnType<typeof useResponsive>['r'] }) {
  return (
    <View style={s.logoRow}>
      <View style={[s.logoBadge, { width: r(40, 42, 44, 46), height: r(40, 42, 44, 46), borderRadius: r(10, 11, 12, 13) }]}>
        <Text style={[s.logoBadgeText, { fontSize: r(10, 11, 11, 12) }]}>S&P</Text>
      </View>
      <View>
        <Text style={[s.logoName, s.proofCaption, { fontSize: r(10, 11, 12, 13) }]}>Group Portal   <ActivityTicker r={r} /></Text>
        <Text style={[s.logoSub, { fontSize: r(7, 7, 8, 8) }]}>DATA INTELLIGENCE  </Text>
      </View>
    </View>
  );
}

function StatGrid({ r }: { r: ReturnType<typeof useResponsive>['r'] }) {
  return (
    <View style={s.statGrid}>
      {STATS.map(({ num, label, sym }, i) => (
        <View
          key={label}
          style={[
            s.statCell,
            i % 2 === 0 && s.statCellBR,
            i < 2 && s.statCellBB,
          ]}
        >
          <Text style={[s.statSym, { fontSize: r(10, 10, 11, 11) }]}>{sym}</Text>
          <Text style={[s.statNum, { fontSize: r(20, 22, 24, 26) }]}>{num}</Text>
          <Text style={[s.statLbl, { fontSize: r(8, 9, 9, 10) }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

function FeatureList({ r }: { r: ReturnType<typeof useResponsive>['r'] }) {
  return (
    <View style={s.featureList}>
      {FEATURES.map(({ sym, text }) => (
        <View key={text} style={s.featureItem}>
          <Text style={[s.featureSym, { fontSize: r(10, 10, 11, 11) }]}>{sym}</Text>
          <Text style={[s.featureText, { fontSize: r(11, 11, 12, 12) }]}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

function SocialProof({ r }: { r: ReturnType<typeof useResponsive>['r'] }) {
  return (
    <View style={s.proofRow}>
      <View style={s.avatarRow}>
        {AVATARS.map((initial, i) => (
          <View
            key={i}
            style={[s.avatar, {
              marginLeft: i === 0 ? 0 : -9, zIndex: AVATARS.length - i,
              width: r(24, 26, 27, 28), height: r(24, 26, 27, 28), borderRadius: r(12, 13, 14, 14)
            }]}
          >
            <Text style={[s.avatarText, { fontSize: r(8, 9, 9, 10) }]}>{initial}</Text>
          </View>
        ))}
        <View style={s.plusBadge}>
          <Text style={[s.plusText, { fontSize: r(8, 9, 9, 10) }]}>+240</Text>
        </View>
      </View>
      <Text style={[s.proofCaption, { fontSize: r(10, 10, 11, 11) }]}>Staff trust S&P daily</Text>
    </View>
  );
}

function ActivityTicker({ r }: { r: ReturnType<typeof useResponsive>['r'] }) {
  const { index, fade } = useFadeLoop(3500, ACTIVITY_EVENTS.length);
  const blink = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0.2, duration: 1100, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 1100, useNativeDriver: true }),
      ]),
    ).start();
  }, []);

  return (
    <View style={s.tickerWrap}>
      <Animated.View style={[s.tickerDot, { opacity: blink }]} />
      <Animated.Text style={[s.tickerText, { fontSize: r(9, 9, 9, 10), opacity: fade }]}>
        {ACTIVITY_EVENTS[index]}
      </Animated.Text>
    </View>
  );
}

function TrustBadges({ r }: { r: ReturnType<typeof useResponsive>['r'] }) {
  return (
    <View style={s.trustRow}>
      {TRUST_BADGES.map(badge => (
        <View key={badge} style={s.trustBadge}>
          <Text style={[s.trustText, { fontSize: r(8, 8, 9, 9) }]}>{badge}</Text>
        </View>
      ))}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BRAND PANEL
// ─────────────────────────────────────────────────────────────────────────────

function BrandPanel({ r, isTablet, isDesktop }: {
  r: ReturnType<typeof useResponsive>['r'];
  isTablet: boolean;
  isDesktop: boolean;
}) {
  const orb = useOrbPulse();
  const ent = useEntrance(60);

  return (
    <View style={s.brand}>
      <GridOverlay />
      <ScanLine />

      <Orb size={r(200, 260, 320, 400)} color="rgba(201,155,58,0.07)" top={-90} right={-80} anim={orb} />
      <Orb size={r(160, 200, 260, 300)} color="rgba(8,15,30,0.85)" bottom={20} left={-80} anim={orb} delay={3500} />
      <Orb size={r(100, 120, 160, 180)} color="rgba(201,155,58,0.04)" bottom={-40} right={40} anim={orb} delay={1750} />

      <LogoBadge r={r} />

      <Animated.View style={[s.brandBody, { opacity: ent.opacity, transform: [{ translateY: ent.translateY }] }]}>
        {/* Eyebrow */}
        <View style={s.eyebrow}>
          <View style={s.eyebrowLine} />
          <Text style={[s.eyebrowText, { fontSize: r(8, 9, 9, 10) }]}>STAFF PORTAL · v2.0   </Text>
        </View>

        {/* Headline */}
        <Text style={[s.headline, { fontSize: r(28, 34, 38, 46) }]}>
          {'One portal.\n'}
          <Text style={s.headlineAccent}>Every insight.</Text>
        </Text>

        {/* Sub */}
        <Text style={[s.sub, { fontSize: r(11, 12, 12, 13) }]}>
          Secure, unified access to your organisation's intelligence — built for the people who run it.
        </Text>

        <StatGrid r={r} />

        <View style={s.divider} />

        <FeatureList r={r} />
      </Animated.View>

      {/* Footer */}
      <Animated.View style={[s.brandFooter, { opacity: ent.opacity }]}>
        <View style={s.divider} />

        <TrustBadges r={r} />
      </Animated.View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MOBILE STRIP (shown on phones instead of brand panel)
// ─────────────────────────────────────────────────────────────────────────────

function MobileStrip({ r }: { r: ReturnType<typeof useResponsive>['r'] }) {
  return (
    <View style={s.mobileStrip}>
      <View style={s.mobileLogoRow}>
        <View style={[s.mobileBadge, { width: r(36, 40), height: r(36, 40), borderRadius: r(9, 10) }]}>
          <Text style={[s.mobileBadgeText, { fontSize: r(10, 11) }]}>S&P</Text>
        </View>
        <View>
          <Text style={[s.mobileName, { fontSize: r(14, 15) }]}>Group Portal</Text>
          <Text style={[s.mobileSub, { fontSize: r(7, 8) }]}>DATA INTELLIGENCE</Text>
        </View>
      </View>
      <View style={s.mobileStats}>
        {STATS.slice(0, 3).map(({ num, label }) => (
          <View key={label} style={s.mobileStat}>
            <Text style={[s.mobileStatNum, { fontSize: r(14, 16) }]}>{num}</Text>
            <Text style={[s.mobileStatLbl, { fontSize: r(8, 9) }]}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FORM PANEL
// ─────────────────────────────────────────────────────────────────────────────

type Tab = 'password' | 'magic';

interface FieldProps {
  label: string;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  value: string;
  onChangeText: (v: string) => void;
  r: ReturnType<typeof useResponsive>['r'];
}

function Field({ label, placeholder, secureTextEntry, keyboardType = 'default', value, onChangeText, r }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={s.fieldWrap}>
      <Text style={[s.fieldLabel, { fontSize: r(10, 11, 11, 12) }]}>{label}</Text>
      <TextInput
        style={[
          s.fieldInput,
          { fontSize: r(13, 13, 14, 14), paddingVertical: r(11, 12, 13, 14) },
          focused && s.fieldInputFocused,
        ]}
        placeholder={placeholder}
        placeholderTextColor={C.w3}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

function FormPanel({ r, isMobile }: {
  r: ReturnType<typeof useResponsive>['r'];
  isMobile: boolean;
}) {
  const [tab, setTab] = useState<Tab>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const ent = useEntrance(isMobile ? 100 : 200);

  const tabAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(tabAnim, {
      toValue: tab === 'password' ? 0 : 1,
      duration: 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [tab]);

  return (
    <Animated.View
      style={[
        s.formPanel,
        { opacity: ent.opacity, transform: [{ translateY: ent.translateY }] },
      ]}
    >
      {/* Header */}
      <View style={[s.formHeader, { marginBottom: r(20, 22, 26, 28) }]}>
        <Text style={[s.formTitle, { fontSize: r(24, 26, 28, 30) }]}>Welcome back</Text>
        <Text style={[s.formSub, { fontSize: r(11, 12, 12, 13) }]}>Sign in to your workspace</Text>
      </View>

      {/* Tabs */}
      <View style={[s.tabs, { borderRadius: r(10, 11, 11, 12), marginBottom: r(18, 20, 22, 24) }]}>
        {(['password', 'magic'] as Tab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[s.tab, tab === t && s.tabActive, { borderRadius: r(8, 9, 9, 10) }]}
            onPress={() => setTab(t)}
            activeOpacity={0.75}
          >
            <Text style={[s.tabText, { fontSize: r(11, 12, 12, 13) }, tab === t && s.tabTextActive]}>
              {t === 'password' ? 'Password' : 'Magic link'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Password form */}
      {tab === 'password' && (
        <View>
          <Field
            label="Email address"
            placeholder="you@spgroup.com"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            r={r}
          />
          <View style={{ height: r(12, 14, 15, 16) }} />
          <Field
            label="Password"
            placeholder="••••••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            r={r}
          />
          <TouchableOpacity style={s.forgotRow} activeOpacity={0.7}>
            <Text style={[s.forgotText, { fontSize: r(11, 11, 12, 12) }]}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.btnPrimary, { borderRadius: r(11, 12, 12, 13), marginTop: r(18, 20, 22, 24) }]} activeOpacity={0.8}>
            <Text style={[s.btnPrimaryText, { fontSize: r(13, 13, 14, 14) }]}>Sign in to portal  →</Text>
          </TouchableOpacity>

          <View style={[s.orRow, { marginVertical: r(14, 15, 16, 18) }]}>
            <View style={s.orLine} />
            <Text style={[s.orText, { fontSize: r(10, 10, 11, 11) }]}>OR</Text>
            <View style={s.orLine} />
          </View>


        </View>
      )}

      {/* Magic link form */}
      {tab === 'magic' && (
        <View>
          <Field
            label="Email address"
            placeholder="you@spgroup.com"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            r={r}
          />
          <TouchableOpacity style={[s.btnPrimary, { borderRadius: r(11, 12, 12, 13), marginTop: r(18, 20, 22, 24) }]} activeOpacity={0.8}>
            <Text style={[s.btnPrimaryText, { fontSize: r(13, 13, 14, 14) }]}>Send magic link  →</Text>
          </TouchableOpacity>
          <Text style={[s.magicNote, { fontSize: r(11, 11, 12, 12), marginTop: r(12, 14, 14, 16) }]}>
            A secure one-time link will be sent to your inbox. No password required.
          </Text>
        </View>
      )}

      {/* Security note */}
      <View style={[s.secNote, { marginTop: r(18, 20, 22, 24) }]}>
        <Text style={[s.secIcon, { fontSize: r(11, 12, 12, 13) }]}>🔒</Text>
        <Text style={[s.secText, { fontSize: r(9, 10, 10, 11) }]}>
          256-bit encrypted · Zero-trust · SOC 2 certified
        </Text>
      </View>

      {/* Footer */}
      <View style={[s.formFooter, { marginTop: r(16, 18, 20, 22) }]}>
        <Text style={[s.formFooterText, { fontSize: r(10, 10, 11, 11) }]}>
          Need access? Contact your administrator.
        </Text>
        <Text style={[s.formFooterText, { fontSize: r(10, 10, 11, 11), marginTop: 4 }]}>
          © 2026 S&P Group · Privacy · Terms
        </Text>
      </View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export default function AuthLayout({ children }: { children?: React.ReactNode }) {
  const { width, height, isMobile, isTablet, isDesktop, showSplit, isLandscape, r } = useResponsive();
  const orb = useOrbPulse();
  const ent = useEntrance(0);

  const brandFlex = isDesktop ? 44 : 46;
  const formFlex = isDesktop ? 56 : 54;

  const cardStyle = showSplit ? {
    width: Math.min(width * 0.92, isDesktop ? 1180 : 900),
    height: Math.min(height * 0.88, isDesktop ? 780 : 680),
    borderRadius: r(18, 18, 20, 20),
    borderWidth: 1,
    borderColor: C.goldB,
    overflow: 'hidden' as const,
  } : {
    flex: 1,
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: C.n0 }]}>
      <StatusBar barStyle="light-content" backgroundColor={C.n0} />

      <KeyboardAvoidingView
        style={s.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        {/* Global background */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <GridOverlay />
          <Orb size={r(300, 500, 700, 900)} color="rgba(201,155,58,0.04)" top={-100} left={-100} anim={orb} />
          <Orb size={r(250, 400, 600, 800)} color="rgba(8,15,30,0.7)" bottom={-80} right={-100} anim={orb} delay={3500} />
        </View>

        <View style={[s.root, showSplit && s.rootCentered]}>
          <Animated.View
            style={[
              showSplit ? s.card : s.cardFull,
              cardStyle,
              { opacity: ent.opacity, transform: [{ translateY: ent.translateY }, { scale: ent.scale }] },
            ]}
          >
            <View style={[showSplit ? s.row : s.col, { flex: 1 }]}>

              {/* ── Left brand panel (tablet / desktop) ── */}
              {showSplit && (
                <View style={{ flex: brandFlex }}>
                  <BrandPanel r={r} isTablet={isTablet} isDesktop={isDesktop} />
                </View>
              )}

              {/* ── Right / full-screen form side ── */}
              <View style={[{ flex: showSplit ? formFlex : 1 }, s.formSide]}>
                {/* Mobile strip replaces brand panel on phones */}
                {!showSplit && <MobileStrip r={r} />}

                {/* Fixed Top-Right Social Proof Overlay (Desktop/Tablet) */}
                {showSplit && (
                  <View style={s.topRightProof}>
                    <SocialProof r={r} />
                  </View>
                )}

                <ScrollView
                  contentContainerStyle={[
                    s.scrollContent,
                    { paddingHorizontal: r(20, 28, 40, 52), paddingVertical: r(24, 28, 36, 44) },
                  ]}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  {/* Render children OR default form panel */}
                  {children ?? (
                    <FormPanel r={r} isMobile={isMobile} />
                  )}
                </ScrollView>
              </View>

            </View>
          </Animated.View>
        </View>

        {/* Mobile gold accent bar */}
        {!showSplit && <View style={s.topAccent} />}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // ── Root shells ──
  safe: { flex: 1 },
  kav: { flex: 1 },
  root: { flex: 1 },
  rootCentered: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: C.n0, overflow: 'hidden' },
  cardFull: { flex: 1, overflow: 'hidden' },
  row: { flexDirection: 'row' },
  col: { flexDirection: 'column' },
  topAccent: { height: 2, backgroundColor: C.gold, opacity: 0.5, position: 'absolute', bottom: 0, left: 0, right: 0 },

  // ── Background ──
  gridLine: { position: 'absolute', backgroundColor: 'rgba(201,155,58,0.032)' },
  orb: { position: 'absolute' },
  scanLine: { position: 'absolute', left: 0, right: 0, height: 1.5, backgroundColor: C.goldL, opacity: 0.22 },

  // ── Brand panel ──
  brand: {
    flex: 1, backgroundColor: C.n1,
    borderRightWidth: 1, borderRightColor: C.goldB,
    padding: 36, justifyContent: 'space-between', overflow: 'hidden',
  },
  brandBody: { flex: 1, zIndex: 2 },
  brandFooter: { zIndex: 2 },

  // Logo
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 30, zIndex: 2 },
  logoBadge: { borderWidth: 1.5, borderColor: C.gold, backgroundColor: C.goldP, alignItems: 'center', justifyContent: 'center' },
  logoBadgeText: { fontFamily: F.mono, color: C.gold, letterSpacing: -0.5, fontWeight: '500' },
  logoName: { fontFamily: F.sansMed, color: C.w2, letterSpacing: 2.5, textTransform: 'uppercase', fontWeight: '500' },
  logoSub: { fontFamily: F.sansBold, color: C.gold, letterSpacing: 3.5, textTransform: 'uppercase', marginTop: 2, fontWeight: '600' },

  // Eyebrow
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 13, zIndex: 2 },
  eyebrowLine: { width: 18, height: 1.5, backgroundColor: C.gold },
  eyebrowText: { fontFamily: F.sansBold, color: C.gold, letterSpacing: 3, textTransform: 'uppercase', fontWeight: '600' },

  // Headline
  headline: { fontFamily: F.serif, color: C.w0, letterSpacing: -0.5, marginBottom: 12, zIndex: 2 },
  headlineAccent: { fontFamily: F.serifIt, color: C.goldL, fontStyle: 'italic' },
  sub: { fontFamily: F.sans, color: C.w2, lineHeight: 20, marginBottom: 0, zIndex: 2 },

  // Divider
  divider: { height: 1, backgroundColor: C.goldB, marginVertical: 16, opacity: 0.6, zIndex: 2 },

  // Stats
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', borderWidth: 1, borderColor: C.goldB, borderRadius: 13, overflow: 'hidden', marginTop: 20, marginBottom: 0, zIndex: 2 },
  statCell: { width: '50%', padding: 14, backgroundColor: C.n1 },
  statCellBR: { borderRightWidth: 1, borderRightColor: C.goldB },
  statCellBB: { borderBottomWidth: 1, borderBottomColor: C.goldB },
  statSym: { color: C.gold, opacity: 0.65, marginBottom: 2 },
  statNum: { fontFamily: F.serifIt, color: C.goldL, fontStyle: 'italic' },
  statLbl: { fontFamily: F.sans, color: C.w3, letterSpacing: 1, textTransform: 'uppercase', marginTop: 3, fontWeight: '500' },

  // Features
  featureList: { gap: 9, zIndex: 2 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureSym: { color: C.gold, opacity: 0.75 },
  featureText: { fontFamily: F.sans, color: C.w2 },

  // Social proof
  proofRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  avatarRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { backgroundColor: C.n4, borderWidth: 1.5, borderColor: C.goldB, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: F.sansBold, color: C.goldL, fontWeight: '600' },
  plusBadge: { marginLeft: 7, backgroundColor: C.goldP, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: C.goldB },
  plusText: { fontFamily: F.sansBold, color: C.gold, fontWeight: '600' },
  proofCaption: { fontFamily: F.sans, color: C.w3, flex: 1 },

  // Ticker
  tickerWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9 },
  tickerDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.ok, flexShrink: 0 },
  tickerText: { fontFamily: F.mono, color: 'rgba(76,175,125,0.75)', flex: 1 },

  // Trust
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  trustBadge: { borderWidth: 1, borderColor: C.w4, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 2 },
  trustText: { fontFamily: F.mono, color: C.w3, letterSpacing: 0.6 },

  // ── Mobile strip ──
  mobileStrip: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.goldB },
  mobileLogoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  mobileBadge: { borderWidth: 1.5, borderColor: C.gold, backgroundColor: C.goldP, alignItems: 'center', justifyContent: 'center' },
  mobileBadgeText: { fontFamily: F.mono, color: C.gold, fontWeight: '500' },
  mobileName: { fontFamily: F.sansBold, color: C.w0, letterSpacing: 0.5, fontWeight: '600' },
  mobileSub: { fontFamily: F.sansBold, color: C.gold, letterSpacing: 2.5, textTransform: 'uppercase', fontWeight: '600' },
  mobileStats: { flexDirection: 'row', gap: 8 },
  mobileStat: { flex: 1, backgroundColor: C.n2, borderRadius: 10, padding: 10, borderWidth: 1, borderColor: C.goldB, alignItems: 'center' },
  mobileStatNum: { fontFamily: F.serifIt, color: C.goldL, fontStyle: 'italic' },
  mobileStatLbl: { fontFamily: F.sans, color: C.w3, letterSpacing: 1, textTransform: 'uppercase', marginTop: 2, fontWeight: '500' },

  // ── Form side ──
  formSide: { backgroundColor: C.n0 },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },

  // Form panel
  formPanel: { width: '100%', maxWidth: 380, alignSelf: 'center' },
  formHeader: { alignItems: 'center' },
  formTitle: { fontFamily: F.serif, color: C.w0, marginBottom: 5 },
  formSub: { fontFamily: F.sans, color: C.w3 },

  // Tabs
  tabs: { flexDirection: 'row', backgroundColor: C.w4, borderWidth: 1, borderColor: C.goldB, padding: 3 },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: C.goldP, borderWidth: 1, borderColor: C.goldB },
  tabText: { fontFamily: F.sansMed, color: C.w3, fontWeight: '500' },
  tabTextActive: { color: C.goldL },

  // Fields
  fieldWrap: { gap: 0 },
  fieldLabel: { fontFamily: F.sansMed, color: C.w3, letterSpacing: 0.4, marginBottom: 7, fontWeight: '500' },
  fieldInput: { fontFamily: F.sans, color: C.w0, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(201,155,58,0.18)', borderRadius: 11, paddingHorizontal: 14 },
  fieldInputFocused: { borderColor: 'rgba(201,155,58,0.55)', backgroundColor: 'rgba(255,255,255,0.06)' },

  // Forgot
  forgotRow: { alignItems: 'flex-end', marginTop: 8 },
  forgotText: { fontFamily: F.sans, color: 'rgba(201,155,58,0.6)' },

  // Primary button
  btnPrimary: { borderWidth: 1.5, borderColor: C.gold, backgroundColor: C.goldP, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  btnPrimaryText: { fontFamily: F.sansBold, color: C.goldL, letterSpacing: 0.3, fontWeight: '600' },

  // OR divider
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: 1, backgroundColor: C.goldB },
  orText: { fontFamily: F.sansMed, color: C.w3, letterSpacing: 1, fontWeight: '500' },

  // SSO button
  btnSSO: { borderWidth: 1, borderColor: C.goldB, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, paddingVertical: 12 },
  btnSSOText: { fontFamily: F.sansMed, color: C.w2, fontWeight: '500' },
  ssoIcon: { backgroundColor: C.goldP, borderWidth: 1, borderColor: C.goldB, alignItems: 'center', justifyContent: 'center' },

  // Top Right Proof
  topRightProof: {
    position: 'absolute',
    top: 24,
    right: 24,
    zIndex: 100,
  },

  // Magic note
  magicNote: { fontFamily: F.sans, color: C.w3, textAlign: 'center', lineHeight: 18 },

  // Security note
  secNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  secIcon: {},
  secText: { fontFamily: F.sans, color: C.w3, textAlign: 'center', flex: 1 },

  // Form footer
  formFooter: { alignItems: 'center' },
  formFooterText: { fontFamily: F.sans, color: C.w4, textAlign: 'center' },
});