import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Animated,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { C, F } from '@/shared/theme/tokens';
import { useAuth } from '@portal/context/AuthContext';
import {
  useResponsive,
  useEntrance,
  useShake,
  AuthButton,
  ErrorBar,
  TrustStrip,
  VersionChip,
  useOrbPulse,
  ShieldIcon,
  Divider,
} from './AuthComponents';
import AuthLayout from './AuthLayout';

/**
 * ─────────────────────────────────────────────────────────────
 * OTPVerification.tsx  —  S&P Group Portal
 * 2FA / MFA verification. Fully responsive 5-breakpoint.
 * Integrates with real registration flow.
 * ─────────────────────────────────────────────────────────────
 */

export default function OTPVerification() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { verifyOTP, register, resendOtp } = useAuth();
  const resp = useResponsive();
  const { r, showSplit, width } = resp;

  const email = params.email as string;
  const registrationDataRaw = params.registrationData as string;

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState<number | null>(null);
  const [timer, setTimer] = useState(59);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const entrance = useEntrance(showSplit ? 150 : 0);
  const shakeAnim = useShake();
  const orbAnim = useOrbPulse();

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (text: string, index: number) => {
    const val = text.replace(/[^0-9]/g, '').slice(-1);
    const newCode = [...code];
    newCode[index] = val;
    setCode(newCode);

    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = useCallback(async () => {
    const fullCode = code.join('');
    if (fullCode.length < 6) {
      setError('Please enter the full 6-digit code');
      shakeAnim.shake();
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      // 1. Verify OTP
      await verifyOTP(email, fullCode);

      // 2. If it was a registration flow, complete registration
      if (registrationDataRaw) {
        const userData = JSON.parse(registrationDataRaw);
        await register(userData);
        // register() redirects to /login on success
      } else {
        // Handle other flows (e.g. login 2FA, password reset)
        router.replace('/(portal)/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please try again.');
      setIsLoading(false);
      shakeAnim.shake();
    }
  }, [code, email, registrationDataRaw, verifyOTP, register, shakeAnim, router]);

  const handleResend = async () => {
    try {
      await resendOtp(email);
      setTimer(59);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to resend code');
    }
  };

  const padH = r(22, 30, 40, 48, 56);
  const padV = r(20, 24, 28, 32, 40);
  const maxW = r(340, 380, 400, 440, 480);
  const titleSz = r(26, 30, 34, 38, 42);
  const subSz = r(12, 13, 14, 14, 15);
  const otpSize = r(42, 48, 52, 56, 60);
  const btnH = r(48, 52, 54, 56, 60);
  const labelFt = r(10, 10, 11, 11, 11);
  const optFt = r(12, 12, 13, 13, 14);
  const radius = r(10, 11, 12, 13, 14);

  const isWeb = Platform.OS === 'web';
  const innerWidth = isWeb ? Math.min(width * 0.9, maxW) : '100%';

  return (
    <AuthLayout>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={root.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            root.inner,
            {
              width: innerWidth,
              maxWidth: maxW,
              opacity: entrance.opacity,
              transform: [{ translateY: entrance.translateY }, { scale: entrance.scale }],
            },
          ]}
        >
          <View style={frm.eyebrowRow}>
            <ShieldIcon size={labelFt + 4} />
            <Text style={[frm.eyebrow, { fontSize: labelFt }]}>Identity Verification</Text>
          </View>

          <Text style={[frm.title, { fontSize: titleSz }]}>{'Verify\naccess.'}</Text>
          <Text style={[frm.subtitle, { fontSize: subSz }]}>
            We've sent a security code to <Text style={{ color: C.gold }}>{email || 'your email'}</Text>. Enter the 6-digit code below.
          </Text>

          <TrustStrip fontSize={labelFt} />

          <View style={frm.otpRow}>
            {code.map((digit, i) => (
              <View
                key={i}
                style={[
                  frm.otpBox,
                  {
                    width: otpSize,
                    height: otpSize,
                    borderRadius: radius - 2,
                    borderColor: focused === i ? C.gold : C.faint,
                    backgroundColor: focused === i ? C.goldPale : C.inputBg,
                  },
                ]}
              >
                <TextInput
                  ref={ref => (inputRefs.current[i] = ref)}
                  style={[frm.otpInput, { fontSize: r(18, 20, 22, 24, 26), color: C.white }]}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={digit}
                  onChangeText={text => handleChange(text, i)}
                  onKeyPress={e => handleKeyPress(e, i)}
                  onFocus={() => setFocused(i)}
                  onBlur={() => setFocused(null)}
                  editable={!isLoading}
                  selectionColor={C.gold}
                  {...(isWeb ? { outlineStyle: 'none' } as any : {})}
                />
              </View>
            ))}
          </View>

          {!!error && <ErrorBar message={error} fontSize={labelFt + 2} radius={radius} shakeX={shakeAnim.x} />}

          <AuthButton
            onPress={handleVerify}
            title={registrationDataRaw ? "Complete Registration" : "Verify access"}
            isLoading={isLoading}
            loadingTitle="Processing..."
            height={btnH}
            radius={radius}
            fontSize={r(12, 13, 13, 14, 15)}
          />

          <View style={frm.resendRow}>
            <Text style={[frm.resendText, { fontSize: optFt }]}>Didn't receive the code? </Text>
            {timer > 0 ? (
              <Text style={[frm.timer, { fontSize: optFt }]}>Resend in {timer}s</Text>
            ) : (
              <TouchableOpacity onPress={handleResend}>
                <Text style={[frm.resendLink, { fontSize: optFt }]}>Resend Code</Text>
              </TouchableOpacity>
            )}
          </View>

          <Divider />

          <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={frm.backBtn}>
            <Text style={[frm.backText, { fontSize: optFt }]}>← Back to registration</Text>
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
  subtitle: { fontFamily: F.sans, color: C.muted, lineHeight: 22, marginBottom: 24 },
  
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  otpBox: { borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  otpInput: { fontFamily: F.sansBold, textAlign: 'center', width: '100%', height: '100%', padding: 0 },

  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  resendText: { fontFamily: F.sans, color: C.muted },
  timer: { fontFamily: F.sansBold, color: 'rgba(253,250,245,0.25)' },
  resendLink: { fontFamily: F.sansBold, color: C.gold },

  backBtn: { alignSelf: 'center', paddingVertical: 10 },
  backText: { fontFamily: F.sansBold, color: C.muted },
});
