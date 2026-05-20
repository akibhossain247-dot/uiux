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
  Select,
  AuthButton,
  ErrorBar,
  TrustStrip,
  VersionChip,
  UserIcon,
  LockIcon,
  PersonIcon,
  BuildingIcon,
} from './AuthComponents';
import AuthLayout from './AuthLayout';

/**
 * ─────────────────────────────────────────────────────────────
 * RegisterForm.tsx  —  S&P Group Portal
 * Advanced access-request form with compressed 2-column UI.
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
  const resp = useResponsive();
  const { r, showSplit } = resp;

  // Form State
  const [form, setForm] = useState({
    username: '',
    password: '',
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

  const entrance = useEntrance(showSplit ? 5 : 0);
  const shakeAnim = useShake();

  const update = (key: keyof typeof form, val: string) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = useCallback(async () => {
    const isInvalid = Object.values(form).some(v => !v.trim());
    if (isInvalid) {
      setError('Please fill in all mandatory fields.');
      shakeAnim.shake();
      return;
    }
    setError('');
    setIsLoading(true);
    // Mock submission
    setTimeout(() => {
      setIsLoading(false);
      router.push('/(auth)/otp-verification');
    }, 1500);
  }, [form, shakeAnim]);

  // Compressed Responsive Tokens
  const pad = r(0, 0, 0, 0, 0);
  const titleSz = r(18, 22, 24, 28, 30);
  const subSz = r(8, 9, 10, 10, 11);
  const inputH = r(40, 42, 44, 46, 48);
  const btnH = r(42, 44, 46, 48, 50);
  const labelFt = r(8, 8, 9, 9, 10);
  const inputFt = r(12, 12, 13, 14, 15);
  const radius = r(8, 9, 10, 11, 12);

  return (
    <AuthLayout>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={[st.scroll, { padding: pad }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[st.inner, { opacity: entrance.opacity, transform: [{ translateY: entrance.translateY }] }]}>

          <View style={st.header}>
            <Text style={[st.title, { fontSize: titleSz }]}>Create Account.</Text>
            <Text style={[st.subtitle, { fontSize: subSz }]}>Submit your request for portal access.</Text>
          </View>

          {!!error && <ErrorBar message={error} fontSize={labelFt + 1} radius={radius} shakeX={shakeAnim.x} />}

          {/* Row 1: Identity */}
          <View style={st.row}>
            <View style={st.col}>
              <Field
                label="User Name"
                placeholder="Use on login Time - Sajad258"
                value={form.username}
                onChangeText={v => update('username', v)}
                focused={focused === 'user'}
                onFocus={() => setFocused('user')}
                onBlur={() => setFocused(null)}
                editable={!isLoading}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={radius}
                icon={<UserIcon />}
              />
            </View>
            <View style={st.col}>
              <Field
                label="Password"
                placeholder="••••••••"
                value={form.password}
                onChangeText={v => update('password', v)}
                secure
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
            </View>
          </View>

          {/* Row 2: Family */}
          <View style={st.row}>
            <View style={st.col}>
              <Field
                label="Father's Name"
                placeholder="Md Sajadul Islam"
                value={form.fatherName}
                onChangeText={v => update('fatherName', v)}
                focused={focused === 'father'}
                onFocus={() => setFocused('father')}
                onBlur={() => setFocused(null)}
                editable={!isLoading}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={radius}
                icon={<PersonIcon />}
              />
            </View>
            <View style={st.col}>
              <Field
                label="Mother's Name"
                placeholder="Full Name"
                value={form.motherName}
                onChangeText={v => update('motherName', v)}
                focused={focused === 'mother'}
                onFocus={() => setFocused('mother')}
                onBlur={() => setFocused(null)}
                editable={!isLoading}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={radius}
                icon={<PersonIcon />}
              />
            </View>
          </View>

          {/* Row 3: Contact & ID */}
          <View style={st.row}>
            <View style={st.col}>
              <Field
                label="Phone"
                placeholder="+65 0000 0000"
                value={form.phone}
                onChangeText={v => update('phone', v)}
                keyboardType="phone-pad"
                focused={focused === 'phone'}
                onFocus={() => setFocused('phone')}
                onBlur={() => setFocused(null)}
                editable={!isLoading}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={radius}
                icon={<UserIcon />}
              />
            </View>
            <View style={st.col}>
              <Field
                label="Join Date"
                placeholder="YYYY-MM-DD"
                value={form.joinDate}
                onChangeText={v => update('joinDate', v)}
                focused={focused === 'join'}
                onFocus={() => setFocused('join')}
                onBlur={() => setFocused(null)}
                editable={!isLoading}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={radius}
                icon={<BuildingIcon />}
              />
            </View>
          </View>

          {/* Row 4: Prof (Grouped) */}
          <View style={st.row}>
            <View style={st.col}>
              <Select
                label="Department"
                placeholder="Select Dept"
                value={form.department}
                onSelect={v => update('department', v)}
                options={DEPARTMENTS}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={radius}
                icon={<BuildingIcon />}
              />
            </View>
            <View style={st.col}>
              <Select
                label="Designation"
                placeholder="Select Title"
                value={form.designation}
                onSelect={v => update('designation', v)}
                options={DESIGNATIONS}
                inputHeight={inputH}
                fontSize={inputFt}
                labelSize={labelFt}
                radius={radius}
                icon={<BuildingIcon />}
              />
            </View>
          </View>

          {/* Row 5: Address (Full Width) */}
          <Field
            label="Home Address"
            placeholder="House, Street, City"
            value={form.address}
            onChangeText={v => update('address', v)}
            focused={focused === 'addr'}
            onFocus={() => setFocused('addr')}
            onBlur={() => setFocused(null)}
            editable={!isLoading}
            inputHeight={inputH}
            fontSize={inputFt}
            labelSize={labelFt}
            radius={radius}
            icon={<UserIcon />}
          />

          <View style={{ height: 2 }} />

          <AuthButton
            onPress={handleSubmit}
            title="Submit Access Request"
            isLoading={isLoading}
            loadingTitle="Processing..."
            height={btnH}
            radius={radius}
            fontSize={inputFt}
          />

          <View style={{ height: 6 }} />
          <TrustStrip fontSize={labelFt} />

          <View style={st.footerRow}>
            <Text style={[st.footerText, { fontSize: inputFt - 2 }]}>Already a member? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} activeOpacity={0.7}>
              <Text style={[st.footerLink, { fontSize: inputFt - 2 }]}>Sign In →</Text>
            </TouchableOpacity>
          </View>

          <VersionChip fontSize={r(8, 9, 9, 10)} />

        </Animated.View>
      </ScrollView>
    </AuthLayout>
  );
}

const st = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  inner: { width: '100%', alignSelf: 'center', maxWidth: 480 },
  header: { alignItems: 'center', marginBottom: 12 },
  title: { fontFamily: F.serifLight, color: C.white, letterSpacing: -0.5, marginBottom: 2 },
  subtitle: { fontFamily: F.sans, color: C.muted, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  col: { flex: 1 },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  footerText: { fontFamily: F.sans, color: C.muted },
  footerLink: { fontFamily: F.sansBold, color: C.gold },
});