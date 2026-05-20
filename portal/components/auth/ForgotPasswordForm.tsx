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
import { C, F } from '@/shared/theme/tokens';
import {
  useResponsive,
  useEntrance,
  useShake,
  Field,
  AuthButton,
  ErrorBar,
  VersionChip,
  Orb,
  useOrbPulse,
  MailIcon,
  ShieldIcon,
  Divider,
  TrustStrip,
} from './AuthComponents';
import AuthLayout from './AuthLayout';

/**
 * ─────────────────────────────────────────────────────────────
 * ForgotPasswordForm.tsx  —  S&P Group Portal
 * Password recovery flow. Fully responsive 5-breakpoint.
 * ─────────────────────────────────────────────────────────────
 */

export default function ForgotPasswordForm() {
  const router = useRouter();
  const resp = useResponsive();
  const { r, showSplit } = resp;

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(false);

  const entrance = useEntrance(showSplit ? 150 : 0);
  const shakeAnim = useShake();
  const orbAnim = useOrbPulse();

  const handleSubmit = useCallback(async () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid work email address.');
      shakeAnim.shake();
      return;
    }

    setError('');
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setIsLoading(false);
    setIsSuccess(true);
  }, [email, shakeAnim]);

  const pad = r(22, 30, 40, 48, 56);
  const maxW = r(340, 380, 400, 420, 460);
  const titleSz = r(32, 38, 42, 46, 52);
  const subSz = r(13, 13, 14, 14, 15);
  const inputH = r(50, 52, 54, 56, 60);
  const btnH = r(52, 54, 56, 58, 62);
  const labelFt = r(10, 10, 11, 11, 11);
  const inputFt = r(14, 14, 15, 15, 16);
  const optFt = r(12, 12, 13, 13, 14);
  const radius = r(10, 11, 12, 13, 14);

  if (isSuccess) {
    return (
      <AuthLayout>
        <View style={suc.wrap}>
          <Orb size={r(200, 240, 300, 360)} color="rgba(201,150,58,0.08)" top="10%" left="20%" anim={orbAnim} />
          <Animated.View style={[suc.inner, { maxWidth: maxW, opacity: entrance.opacity }]}>
            <View style={[suc.iconWrap, { width: r(80, 96, 110), height: r(80, 96, 110) }]}>
              <Text style={{ fontSize: r(36, 44, 52) }}>📧</Text>
            </View>
            <Text style={[suc.title, { fontSize: r(28, 34, 40) }]}>Check your email</Text>
            <Text style={[suc.body, { fontSize: subSz }]}>
              {"We've sent password reset instructions to\n"}
              <Text style={suc.emailHighlight}>{email}</Text>
            </Text>
            <AuthButton
              onPress={() => router.replace('/(auth)/login')}
              title="Return to Login"
              height={btnH}
              radius={radius}
              fontSize={inputFt}
            />
          </Animated.View>
        </View>
      </AuthLayout>
    );
  }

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
            <ShieldIcon size={labelFt + 4} />
            <Text style={[frm.eyebrow, { fontSize: labelFt }]}>Secure Recovery</Text>
          </View>

          <Text style={[frm.title, { fontSize: titleSz }]}>{'Forgot\npassword?'}</Text>
          <Text style={[frm.subtitle, { fontSize: subSz }]}>
            No worries. Enter your work email below and we'll send you a link to reset it.
          </Text>

          <TrustStrip fontSize={labelFt} />

          <Field
            label="Work Email"
            placeholder="your.email@spgroup.sg"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            focused={focused}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            editable={!isLoading}
            inputHeight={inputH}
            fontSize={inputFt}
            labelSize={labelFt}
            radius={radius}
            icon={<MailIcon />}
            showClear
            onClear={() => setEmail('')}
          />

          {!!error && <ErrorBar message={error} fontSize={labelFt + 2} radius={radius} shakeX={shakeAnim.x} />}

          <AuthButton
            onPress={handleSubmit}
            title="Send reset link"
            isLoading={isLoading}
            loadingTitle="Sending..."
            height={btnH}
            radius={radius}
            fontSize={inputFt}
          />

          <Divider />

          <TouchableOpacity onPress={() => router.back()} style={frm.backBtn}>
            <Text style={[frm.backText, { fontSize: optFt }]}>← Back to login</Text>
          </TouchableOpacity>

          <VersionChip fontSize={r(9, 10, 10, 11)} />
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
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  eyebrow: { fontFamily: F.sansBold, color: C.gold, letterSpacing: 2, textTransform: 'uppercase' },
  title: { fontFamily: F.serifLight, color: C.white, letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontFamily: F.sans, color: C.muted, lineHeight: 22, marginBottom: 28 },
  backBtn: { alignSelf: 'center', paddingVertical: 10 },
  backText: { fontFamily: F.sansBold, color: C.muted },
});

const suc = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  inner: { width: '100%', alignItems: 'center' },
  iconWrap: { backgroundColor: C.goldPale, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 24, borderWidth: 1, borderColor: C.goldBorder },
  title: { fontFamily: F.serifLight, color: C.white, textAlign: 'center', marginBottom: 12 },
  body: { fontFamily: F.sans, color: C.muted, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  emailHighlight: { fontFamily: F.sansBold, color: C.goldLight },
});
