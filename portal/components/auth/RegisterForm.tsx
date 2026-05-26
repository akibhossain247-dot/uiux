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
import { useAuth } from '@portal/context/AuthContext';
import {
  useResponsive,
  useEntrance,
  useShake,
  Field,
  Select,
  AuthButton,
  ErrorBar,
  TrustStrip,
  VersionChip,
  UserIcon,
  LockIcon,
  PersonIcon,
  BuildingIcon,
  MailIcon,
} from './AuthComponents';
import AuthLayout from './AuthLayout';

/**
 * ─────────────────────────────────────────────────────────────
 * RegisterForm.tsx  —  S&P Group Portal
 * Advanced access-request form with compressed 2-column UI.
 * Fully responsive across Web, Android, iOS.
 * No padding/margin/gap used for layout spacing — uses flex
 * and View spacers only.
 * ─────────────────────────────────────────────────────────────
 */

const DEPARTMENTS = [
  { value: 'it', label: 'Information Technology' },
  { value: 'hr', label: 'Human Resources' },
  { value: 'ops', label: 'Operations' },
  { value: 'fin', label: 'Finance' },
  { value: 'eng', label: 'Engineering' },
];

const DESIGNATIONS = [
  { value: 'associate', label: 'Associate' },
  { value: 'senior', label: 'Senior Specialist' },
  { value: 'lead', label: 'Team Lead' },
  { value: 'manager', label: 'Manager' },
  { value: 'director', label: 'Director' },
];

export default function RegisterForm() {
  const router = useRouter();
  const { sendOtp } = useAuth();
  const resp = useResponsive();
  const { r, width, cardRadius, fontScale } = resp;

  const [form, setForm] = useState({
    username: '',
    password: '',
    email: '',
    firstName: '',
    lastName: '',
    fatherName: '',
    motherName: '',
    phone: '',
    joinDate: '',
    department: '',
    designation: '',
    address: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  const entrance = useEntrance(width >= 768 ? 5 : 0);
  const shakeAnim = useShake();

  const update = (key: keyof typeof form, val: string) =>
    setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = useCallback(async () => {
    const isInvalid =
      !form.username || !form.password || !form.email ||
      !form.firstName || !form.lastName;
    if (isInvalid) {
      setError('Username, Password, Email, and Name are mandatory.');
      shakeAnim.shake();
      return;
    }
    if (!form.email.includes('@')) {
      setError('Please enter a valid email address.');
      shakeAnim.shake();
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await sendOtp(form.email, 'Registration');
      router.push({
        pathname: '/(auth)/otp-verification',
        params: {
          email: form.email,
          registrationData: JSON.stringify(form),
        },
      });
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code.');
      shakeAnim.shake();
    } finally {
      setIsLoading(false);
    }
  }, [form, sendOtp, shakeAnim]);

  // ── Responsive tokens ──────────────────────────────────────
  const titleSz  = fontScale(r(22, 24, 26, 30, 32));
  const subSz    = fontScale(r(11, 12, 12, 13, 13));
  const inputH   = r(44, 46, 48, 50, 52);
  const btnH     = r(48, 50, 52, 54, 56);
  const labelFt  = fontScale(r(9, 9, 10, 10, 11));
  const inputFt  = fontScale(r(13, 14, 14, 15, 15));
  const spacerSm = r(6, 7, 8, 8, 10);   // small vertical spacer
  const spacerMd = r(10, 12, 14, 14, 16); // medium vertical spacer

  // 2-col layout when screen ≥ 600 px
  const twoCol   = width >= 600;
  // inner card width: 90% of screen, capped at 640
  const innerW   = Math.min(width * 0.9, 640);

  // ── Field shared props helper ──────────────────────────────
  const fp = (key: string) => ({
    focused: focused === key,
    onFocus: () => setFocused(key),
    onBlur:  () => setFocused(null),
    editable: !isLoading,
    inputHeight: inputH,
    fontSize: inputFt,
    labelSize: labelFt,
    radius: cardRadius,
  });

  return (
    <AuthLayout>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={st.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            st.inner,
            {
              width: innerW,
              opacity: entrance.opacity,
              transform: [{ translateY: entrance.translateY }],
            },
          ]}
        >
          {/* ── Header ── */}
          <View style={st.header}>
            <Text style={[st.title, { fontSize: titleSz }]}>
              Create Account.
            </Text>
            <Text style={[st.subtitle, { fontSize: subSz }]}>
              Submit your request for portal access.
            </Text>
          </View>

          <View style={{ height: spacerMd }} />

          {!!error && (
            <ErrorBar
              message={error}
              fontSize={labelFt + 2}
              radius={cardRadius}
              shakeX={shakeAnim.x}
            />
          )}

          {/* ── Row 1: Username + Password ── */}
          <View style={[st.row, twoCol && st.rowTwo]}>
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="User Name"
                placeholder="Sajad258"
                value={form.username}
                onChangeText={v => update('username', v)}
                icon={<UserIcon />}
                {...fp('user')}
              />
            </View>
            {twoCol && <View style={st.colSpacer} />}
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="Password"
                placeholder="••••••••"
                value={form.password}
                onChangeText={v => update('password', v)}
                secure
                icon={<LockIcon />}
                {...fp('pass')}
              />
            </View>
          </View>

          <View style={{ height: spacerSm }} />

          {/* ── Row 2: Email (full width) ── */}
          <Field
            label="Email Address"
            placeholder="sajad@example.com"
            value={form.email}
            onChangeText={v => update('email', v)}
            keyboardType="email-address"
            icon={<MailIcon />}
            {...fp('email')}
          />

          <View style={{ height: spacerSm }} />

          {/* ── Row 3: First + Last Name ── */}
          <View style={[st.row, twoCol && st.rowTwo]}>
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="First Name"
                placeholder="Sajadul"
                value={form.firstName}
                onChangeText={v => update('firstName', v)}
                icon={<PersonIcon />}
                {...fp('fname')}
              />
            </View>
            {twoCol && <View style={st.colSpacer} />}
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="Last Name"
                placeholder="Islam"
                value={form.lastName}
                onChangeText={v => update('lastName', v)}
                icon={<PersonIcon />}
                {...fp('lname')}
              />
            </View>
          </View>

          <View style={{ height: spacerSm }} />

          {/* ── Row 4: Father + Mother ── */}
          <View style={[st.row, twoCol && st.rowTwo]}>
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="Father's Name"
                placeholder="Father's Name"
                value={form.fatherName}
                onChangeText={v => update('fatherName', v)}
                icon={<PersonIcon />}
                {...fp('father')}
              />
            </View>
            {twoCol && <View style={st.colSpacer} />}
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="Mother's Name"
                placeholder="Mother's Name"
                value={form.motherName}
                onChangeText={v => update('motherName', v)}
                icon={<PersonIcon />}
                {...fp('mother')}
              />
            </View>
          </View>

          <View style={{ height: spacerSm }} />

          {/* ── Row 5: Phone + Join Date ── */}
          <View style={[st.row, twoCol && st.rowTwo]}>
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="Phone"
                placeholder="+65 0000 0000"
                value={form.phone}
                onChangeText={v => update('phone', v)}
                keyboardType="phone-pad"
                icon={<UserIcon />}
                {...fp('phone')}
              />
            </View>
            {twoCol && <View style={st.colSpacer} />}
            <View style={twoCol ? st.colHalf : st.colFull}>
              <Field
                label="Join Date"
                placeholder="YYYY-MM-DD"
                value={form.joinDate}
                onChangeText={v => update('joinDate', v)}
                icon={<BuildingIcon />}
                {...fp('join')}
              />
            </View>
          </View>

          <View style={{ height: spacerSm }} />

          {/* ── Row 6: Department + Designation ── */}
          <View style={[st.row, twoCol && st.rowTwo]}>
            <View style={[twoCol ? st.colHalf : st.colFull, { zIndex: 20 }]}>
              <Select
                label="Department"
                placeholder="Select Dept"
                value={form.department}
                onSelect={v => update('department', v)}
                options={DEPARTMENTS}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={cardRadius}
                icon={<BuildingIcon />}
              />
            </View>
            {twoCol && <View style={st.colSpacer} />}
            <View style={[twoCol ? st.colHalf : st.colFull, { zIndex: 19 }]}>
              <Select
                label="Designation"
                placeholder="Select Title"
                value={form.designation}
                onSelect={v => update('designation', v)}
                options={DESIGNATIONS}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={cardRadius}
                icon={<BuildingIcon />}
              />
            </View>
          </View>

          <View style={{ height: spacerSm }} />

          {/* ── Row 7: Address (full width) ── */}
          <Field
            label="Home Address"
            placeholder="House, Street, City"
            value={form.address}
            onChangeText={v => update('address', v)}
            icon={<UserIcon />}
            {...fp('addr')}
          />

          <View style={{ height: spacerMd }} />

          <AuthButton
            onPress={handleSubmit}
            title="Submit Access Request"
            isLoading={isLoading}
            loadingTitle="Sending Code..."
            height={btnH}
            radius={cardRadius}
            fontSize={inputFt}
          />

          <View style={{ height: spacerMd }} />
          <TrustStrip fontSize={labelFt} />

          <View style={st.footerRow}>
            <Text style={[st.footerText, { fontSize: inputFt - 1 }]}>
              Already a member?{' '}
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/(auth)/login')}
              activeOpacity={0.7}
            >
              <Text style={[st.footerLink, { fontSize: inputFt - 1 }]}>
                Sign In →
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: spacerSm }} />
          <VersionChip fontSize={fontScale(9)} />
          <View style={{ height: spacerMd }} />
        </Animated.View>
      </ScrollView>
    </AuthLayout>
  );
}

const st = StyleSheet.create({
  // Scroll: grow to fill, center content
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Inner card: full width up to 640
  inner: {
    width: '100%',
    alignSelf: 'center',
    maxWidth: 560,
  },
  // Header block
  header: {
    alignItems: 'center',
  },
  title: {
    fontFamily: F.serifLight,
    color: C.white,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: F.sans,
    color: C.muted,
    textAlign: 'center',
    opacity: 0.8,
  },
  // Row containers
  row: {
    flexDirection: 'column',
    zIndex: 1,
  },
  rowTwo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  // Column sizing
  colFull: {
    width: '100%',
  },
  colHalf: {
    flex: 1,
    minWidth: 0,
  },
  // Spacer between two columns (replaces gap)
  colSpacer: {
    width: 12,
    flexShrink: 0,
  },
  // Footer
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    fontFamily: F.sans,
    color: C.muted,
  },
  footerLink: {
    fontFamily: F.sansBold,
    color: C.gold,
  },
});
