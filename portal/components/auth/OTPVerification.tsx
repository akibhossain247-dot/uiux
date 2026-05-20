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
} from 'react-native';
import { useRouter } from 'expo-router';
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
  Orb,
  useOrbPulse,
  ShieldIcon,
  Divider,
} from './AuthComponents';
import AuthLayout from './AuthLayout';

/**
 * ─────────────────────────────────────────────────────────────
 * OTPVerification.tsx  —  S&P Group Portal
 * 2FA / MFA verification. Fully responsive 5-breakpoint.
 * ─────────────────────────────────────────────────────────────
 */

export default function OTPVerification() {
  const router = useRouter();
  const { verifyOTP } = useAuth();
  const resp = useResponsive();
  const { r, showSplit } = resp;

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
      await verifyOTP(fullCode);
    } catch (err) {
      setError('Invalid verification code. Please try again.');
      setIsLoading(false);
      shakeAnim.shake();
    }
  }, [code, verifyOTP, shakeAnim]);

  const pad = r(22, 30, 40, 48, 56);
  const maxW = r(340, 380, 400, 440, 480);
  const titleSz = r(30, 34, 38, 42, 48);
  const subSz = r(13, 13, 14, 14, 15);
  const otpSize = r(46, 50, 54, 58, 62);
  const btnH = r(52, 54, 56, 58, 62);
  const labelFt = r(10, 10, 11, 11, 11);
  const optFt = r(12, 12, 13, 13, 14);
  const radius = r(10, 11, 12, 13, 14);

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
            <Text style={[frm.eyebrow, { fontSize: labelFt }]}>Identity Verification</Text>
          </View>

          <Text style={[frm.title, { fontSize: titleSz }]}>{'Verify\naccess.'}</Text>
          <Text style={[frm.subtitle, { fontSize: subSz }]}>
            We've sent a security code to your registered device. Enter the 6-digit code below.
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
                  style={[frm.otpInput, { fontSize: r(20, 22, 24, 26, 28), color: C.white }]}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={digit}
                  onChangeText={text => handleChange(text, i)}
                  onKeyPress={e => handleKeyPress(e, i)}
                  onFocus={() => setFocused(i)}
                  onBlur={() => setFocused(null)}
                  editable={!isLoading}
                  selectionColor={C.gold}
                />
              </View>
            ))}
          </View>

          {!!error && <ErrorBar message={error} fontSize={labelFt + 2} radius={radius} shakeX={shakeAnim.x} />}

          <AuthButton
            onPress={handleVerify}
            title="Verify access"
            isLoading={isLoading}
            loadingTitle="Verifying..."
            height={btnH}
            radius={radius}
            fontSize={r(13, 13, 14, 14, 15)}
          />

          <View style={frm.resendRow}>
            <Text style={[frm.resendText, { fontSize: optFt }]}>Didn't receive the code? </Text>
            {timer > 0 ? (
              <Text style={[frm.timer, { fontSize: optFt }]}>Resend in {timer}s</Text>
            ) : (
              <TouchableOpacity onPress={() => setTimer(59)}>
                <Text style={[frm.resendLink, { fontSize: optFt }]}>Resend Code</Text>
              </TouchableOpacity>
            )}
          </View>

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
  subtitle: { fontFamily: F.sans, color: C.muted, lineHeight: 22, marginBottom: 24 },
  
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  otpBox: { borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  otpInput: { fontFamily: F.sansBold, textAlign: 'center', width: '100%', height: '100%' },

  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  resendText: { fontFamily: F.sans, color: C.muted },
  timer: { fontFamily: F.sansBold, color: 'rgba(253,250,245,0.25)' },
  resendLink: { fontFamily: F.sansBold, color: C.gold },

  backBtn: { alignSelf: 'center', paddingVertical: 10 },
  backText: { fontFamily: F.sansBold, color: C.muted },
});
