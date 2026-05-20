import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@portal/context/AuthContext';
import { C, F } from '@/shared/theme/tokens';
import {
  useResponsive,
  useEntrance,
  useShake,
  Field,
  AuthButton,
  Checkbox,
  ErrorBar,
  Divider,
  TrustStrip,
  VersionChip,
  Orb,
  useOrbPulse,
  UserIcon,
  LockIcon,
} from './AuthComponents';
import AuthLayout from './AuthLayout';

/**
 * ─────────────────────────────────────────────────────────────
 * LoginForm.tsx  —  S&P Group Portal
 * Premium multi-breakpoint responsive login.
 * ─────────────────────────────────────────────────────────────
 */

export default function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const resp = useResponsive();
  const { r, showSplit } = resp;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  const entrance = useEntrance(showSplit ? 5 : 0);
  const shakeAnim = useShake();
  const orbAnim = useOrbPulse();

  const handleLogin = useCallback(async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your work email and password.');
      shakeAnim.shake();
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please verify your credentials.');
      shakeAnim.shake();
      setIsLoading(false);
    }
  }, [email, password, login, shakeAnim]);

  const pad = r(0, 0, 0, 0, 0);
  const maxW = r(340, 380, 400, 420, 460);
  const titleSz = r(18, 22, 24, 28, 32);
  const subSz = r(8, 10, 11, 11, 12);
  const inputH = r(44, 46, 48, 50, 52);
  const btnH = r(46, 48, 50, 52, 54);
  const labelFt = r(9, 9, 10, 10, 10);
  const inputFt = r(13, 13, 14, 14, 15);
  const optFt = r(11, 11, 12, 12, 13);
  const radius = r(8, 9, 10, 11, 12);

  return (
    <AuthLayout>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={[root.scroll, { padding: pad }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            root.inner,
            {
              maxWidth: maxW,
              opacity: entrance.opacity,
              transform: [{ translateY: entrance.translateY }, { scale: entrance.scale }],
            },
          ]}
        >
          <View style={frm.eyebrowRow}>
            <View style={frm.eyebrowLine} />
            <Text style={[frm.eyebrow, { fontSize: labelFt }]}>SECURE ACCESS</Text>
          </View>

          <Text style={[frm.title, { fontSize: titleSz }]}>{'Sign in to'} <Text style={frm.titleAccent}>Portal.</Text></Text>
          <Text style={[frm.subtitle, { fontSize: subSz }]}>
            Enter your corporate credentials to access the suite.
          </Text>

          {!!error && <ErrorBar message={error} fontSize={labelFt + 2} radius={radius} shakeX={shakeAnim.x} />}

          <Field
            label="Work Email"
            placeholder="john.doe@spgroup.sg"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            focused={focused === 'email'}
            onFocus={() => setFocused('email')}
            onBlur={() => setFocused(null)}
            editable={!isLoading}
            inputHeight={inputH}
            fontSize={inputFt}
            labelSize={labelFt}
            radius={radius}
            icon={<UserIcon />}
            showClear
            onClear={() => setEmail('')}
          />

          <View style={{ height: 8 }} />

          <Field
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secure
            showText={showPass}
            onToggleShow={() => setShowPass(p => !p)}
            focused={focused === 'pass'}
            onFocus={() => setFocused('pass')}
            onBlur={() => setFocused(null)}
            editable={!isLoading}
            inputHeight={inputH}
            fontSize={inputFt}
            labelSize={labelFt}
            radius={radius}
            icon={<LockIcon />}
          />

          <View style={frm.optionsRow}>
            <Checkbox
              checked={rememberMe}
              onToggle={() => setRememberMe(r => !r)}
              label="Remember me"
              fontSize={optFt}
            />
            <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
              <Text style={[frm.forgotLink, { fontSize: optFt }]}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <AuthButton
            onPress={handleLogin}
            title="Sign into Portal"
            isLoading={isLoading}
            loadingTitle="Authenticating..."
            height={btnH}
            radius={radius}
            fontSize={inputFt}
          />

          <View style={{ height: 10 }} />
          <TrustStrip fontSize={labelFt} />

          <View style={frm.footerRow}>
            <Text style={[frm.footerText, { fontSize: optFt }]}>No access? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')} activeOpacity={0.7}>
              <Text style={[frm.footerLink, { fontSize: optFt }]}>Request Access →</Text>
            </TouchableOpacity>
          </View>

          <VersionChip fontSize={r(8, 9, 9, 10)} />

        </Animated.View>
      </ScrollView>
    </AuthLayout>
  );
}

const root = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  inner: { width: '100%', alignSelf: 'center' },
});

const frm = StyleSheet.create({
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  eyebrowLine: { width: 16, height: 1.5, backgroundColor: C.gold },
  eyebrow: { fontFamily: F.sansBold, color: C.gold, letterSpacing: 2, textTransform: 'uppercase' },
  title: { fontFamily: F.serifLight, color: C.white, letterSpacing: -0.5, marginBottom: 2 },
  titleAccent: { fontFamily: F.serifItalic, color: C.goldLight },
  subtitle: { fontFamily: F.sans, color: C.muted, lineHeight: 18, marginBottom: 12 },
  optionsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2, marginBottom: 14 },
  forgotLink: { fontFamily: F.sansBold, color: C.gold },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  footerText: { fontFamily: F.sans, color: C.muted },
  footerLink: { fontFamily: F.sansBold, color: C.gold },
});