/**
 * ═══════════════════════════════════════════════════════
 * ATTENDANCE LIVE v4.0 — GPS COMMAND CENTER
 * ═══════════════════════════════════════════════════════
 * Real-time Telemetry · Fraud Analysis · Shift Management
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Animated, Platform, Easing,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePortalTheme, hexToRgba } from '@portal/context/theme';
import { 
  Card, CardHeader, Badge, 
  useBreakpoint, SectionHeader, 
  LiveDot, PrimaryBtn, GhostBtn, ProgressBar
} from '@portal/components/ui/DesignSystem';
import { useAttendance } from './useAttendance';
import { formatDistance } from './geoUtils';

export default function AttendanceLive() {
  const {
    shiftStatus, location, accuracy, activeOffice,
    isInside, dist, isHighAccuracy, isManualCheckedIn, elapsedSeconds,
    errorMsg, fraudResult, checkInTimestamp, signalStrength,
    proximityAlert, isOnBreak, breaks, totalBreakSeconds,
    shiftSummary, canCheckIn,
    manualCheckIn, manualCheckOut, startBreak, endBreak, retry,
    deviceId,
  } = useAttendance();

  const { colors, typography, radiusSm, radiusXs, isDark, borderThickness } = usePortalTheme();
  const { isPhone, isTablet, isDesktop, fontScale, padding } = useBreakpoint();

  const breakAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOnBreak) {
      Animated.loop(Animated.sequence([
        Animated.timing(breakAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(breakAnim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])).start();
    } else {
      breakAnim.setValue(0);
    }
  }, [isOnBreak]);

  const formatTime = (s: number) => {
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${ss}`;
  };

  const statusColor = isManualCheckedIn ? colors.emerald
    : isInside && isHighAccuracy ? colors.gold
    : colors.ruby;

  const statusLabel: Record<string, string> = {
    INITIALIZING: 'INITIALIZING SYSTEM',
    ACQUIRING_GPS: 'ACQUIRING GPS SIGNAL',
    GPS_LOCKED: 'GPS LOCK ACQUIRED',
    SITE_MATCHED: 'SITE VERIFIED — READY',
    SHIFT_ACTIVE: 'SHIFT ACTIVE',
    ON_BREAK: 'ON BREAK',
    SHIFT_COMPLETED: 'SHIFT COMPLETED',
    OUTSIDE_ZONE: 'OUTSIDE AUTHORIZED ZONE',
    LOW_ACCURACY: 'OPTIMIZING PRECISION',
    FRAUD_BLOCKED: 'SECURITY ALERT — BLOCKED',
    PERMISSION_DENIED: 'PERMISSION DENIED',
    ERROR: 'SYSTEM ERROR',
  };

  const fontWeight = typography.fontWeight as any;

  return (
    <ScrollView style={styles.root} showsVerticalScrollIndicator={false}>
      
      {/* ── COMMAND STATUS BAR ── */}
      <View style={[styles.cmdBar, { backgroundColor: isDark ? colors.bgCard : '#FFF', borderBottomColor: colors.border, borderBottomWidth: borderThickness }]}>
        <View style={{ flex: 1, borderLeftWidth: 4, borderLeftColor: statusColor, paddingLeft: 16 }}>
          <Text style={[styles.cmdLabel, { color: colors.textMuted, fontSize: fontScale(9), fontWeight }]}>SYSTEM TELEMETRY</Text>
          <Text style={[styles.cmdStatus, { color: statusColor, fontSize: fontScale(16), fontWeight: '900' }]}>
            {statusLabel[shiftStatus] || shiftStatus}
          </Text>
        </View>
        <View style={styles.cmdRight}>
          <View style={[styles.siteIcon, { backgroundColor: colors.bgHover }]}>
            <Text style={{ fontSize: 20 }}>{activeOffice.flag || '🏢'}</Text>
          </View>
          <View style={{ marginLeft: 10 }}>
            <Text style={[styles.siteName, { color: colors.textPrimary, fontWeight: '800' }]}>{activeOffice.shortName}</Text>
            <Text style={[styles.siteCountry, { color: colors.textMuted, fontWeight }]}>{activeOffice.country.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={{ padding, gap: 16 }}>
        <View style={[styles.topRow, { flexDirection: isPhone ? 'column' : 'row', gap: 16 }]}>
          
          {/* RADAR CARD */}
          <Card style={{ flex: 1 }}>
            <CardHeader title="GPS Radar" right={<LiveDot color={isHighAccuracy ? colors.emerald : colors.gold} />} />
            <View style={styles.radarBody}>
              <PulseRing active={isHighAccuracy && isInside} color={statusColor} />
              <View style={{ height: 16 }} />
              <View style={styles.accuracyRow}>
                <SignalBars quality={signalStrength || 'poor'} />
                <Text style={[styles.accuracyVal, { color: isHighAccuracy ? colors.emerald : colors.gold, marginLeft: 12 }]}>
                  {accuracy != null ? `${accuracy.toFixed(1)}m` : '---'}
                </Text>
              </View>
              <Text style={[styles.distLabel, { color: colors.textSecondary }]}>
                {dist != null ? `${dist.toFixed(0)}m FROM SITE` : 'LOCATING...'}
              </Text>
              {proximityAlert && (
                <View style={[styles.proximityBadge, { backgroundColor: `${statusColor}10`, borderColor: `${statusColor}30`, borderRadius: radiusXs }]}>
                  <Text style={[styles.proximityText, { color: statusColor }]}>{proximityAlert.level.toUpperCase()}</Text>
                </View>
              )}
            </View>
          </Card>

          {/* TIMER CARD */}
          <Card style={{ flex: 1.2 }}>
            <CardHeader title="Shift Timer" />
            <View style={styles.timerBody}>
              {isManualCheckedIn ? (
                <>
                  <Text style={[styles.timerLabel, { color: colors.textSecondary }]}>{isOnBreak ? '⏸ ON BREAK' : 'ACTIVE WORK TIME'}</Text>
                  <Text style={[styles.timerVal, { color: colors.textPrimary, fontFamily: typography.fontMono }]}>
                    {formatTime(elapsedSeconds)}
                  </Text>
                  <View style={{ width: '100%', marginVertical: 12 }}>
                    <ProgressBar value={elapsedSeconds} max={32400} color={isOnBreak ? colors.gold : colors.emerald} height={8} />
                  </View>
                  <View style={styles.timerMeta}>
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>CHECK-IN: {checkInTimestamp}</Text>
                    {totalBreakSeconds > 0 && <Text style={[styles.metaText, { color: colors.gold }]}>BREAK: {formatTime(totalBreakSeconds)}</Text>}
                  </View>
                </>
              ) : (
                <View style={styles.idleState}>
                  <MaterialCommunityIcons name="clock-outline" size={48} color={colors.textXMuted} />
                  <Text style={[styles.idleTitle, { color: colors.textSecondary }]}>SHIFT NOT STARTED</Text>
                  <Text style={[styles.idleSub, { color: colors.textMuted }]}>Ready for secure check-in</Text>
                </View>
              )}
            </View>
          </Card>
        </View>

        {/* ACTIONS */}
        <Card>
          <View style={{ padding: 16 }}>
            {isManualCheckedIn ? (
              <View style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <PrimaryBtn 
                    label={isOnBreak ? 'END BREAK' : 'START BREAK'} 
                    onPress={isOnBreak ? endBreak : startBreak} 
                    color={isOnBreak ? colors.emerald : colors.gold} 
                    style={{ flex: 1 }} 
                  />
                </View>
                <GhostBtn label="TERMINATE SHIFT" onPress={manualCheckOut} color={colors.ruby} />
              </View>
            ) : (
              <PrimaryBtn 
                label="EXECUTE SECURE CHECK-IN" 
                onPress={manualCheckIn} 
                disabled={!canCheckIn} 
                color={colors.gold} 
                icon="shield-check"
              />
            )}
          </View>
        </Card>

        {/* AUDIT DATA */}
        <Card>
          <CardHeader title="GPS Telemetry Audit" />
          <View style={{ padding: 8 }}>
            {[
              { label: 'LATITUDE', value: location ? location.latitude.toFixed(6) : '--', site: activeOffice.latitude.toFixed(6) },
              { label: 'LONGITUDE', value: location ? location.longitude.toFixed(6) : '--', site: activeOffice.longitude.toFixed(6) },
              { label: 'ACCURACY', value: accuracy != null ? `${accuracy.toFixed(1)}m` : '--', site: `≤${activeOffice.radius}m` },
              { label: 'DEVICE ID', value: deviceId.slice(0, 12) + '...', site: 'AUTHORIZED' },
            ].map((row, i) => (
              <View key={i} style={[styles.auditRow, { borderBottomColor: colors.border, borderBottomWidth: i === 3 ? 0 : borderThickness }]}>
                <Text style={[styles.auditLabel, { color: colors.textMuted }]}>{row.label}</Text>
                <Text style={[styles.auditVal, { color: colors.textPrimary }]}>{row.value}</Text>
                <Text style={[styles.auditSite, { color: colors.textSecondary }]}>{row.site}</Text>
              </View>
            ))}
          </View>
        </Card>

      </View>
    </ScrollView>
  );
}

function PulseRing({ active, color }: { active: boolean; color: string }) {
  return (
    <View style={styles.pulseContainer}>
      <View style={[styles.pulseCore, { backgroundColor: active ? color : 'rgba(255,255,255,0.1)' }]}>
        <MaterialCommunityIcons name="crosshairs-gps" size={32} color={active ? "#07101F" : "#555"} />
      </View>
    </View>
  );
}

function SignalBars({ quality }: { quality: string }) {
  const { colors } = usePortalTheme();
  const levels = { excellent: 4, good: 3, fair: 2, poor: 1 } as any;
  const filled = levels[quality] || 1;
  return (
    <View style={styles.signalBars}>
      {[1, 2, 3, 4].map(i => (
        <View key={i} style={[styles.signalBar, { 
          height: 5 + i * 4, 
          backgroundColor: i <= filled ? colors.emerald : colors.border 
        }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  cmdBar: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  cmdLabel: { letterSpacing: 1.2 },
  cmdStatus: { letterSpacing: 0.5 },
  cmdRight: { flexDirection: 'row', alignItems: 'center' },
  siteIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  siteName: { fontSize: 13 },
  siteCountry: { fontSize: 9, letterSpacing: 0.5 },
  topRow: { width: '100%' },
  radarBody: { alignItems: 'center', paddingVertical: 24 },
  pulseContainer: { width: 100, height: 100, alignItems: 'center', justifyContent: 'center' },
  pulseCore: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  accuracyRow: { flexDirection: 'row', alignItems: 'center' },
  accuracyVal: { fontSize: 24, fontWeight: '900' },
  distLabel: { fontSize: 11, fontWeight: '700', marginTop: 8 },
  proximityBadge: { paddingHorizontal: 12, paddingVertical: 4, marginTop: 12, borderWidth: 1 },
  proximityText: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  timerBody: { alignItems: 'center', padding: 24 },
  timerLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  timerVal: { fontSize: 42, fontWeight: '900', marginTop: 8 },
  timerMeta: { flexDirection: 'row', gap: 16 },
  metaText: { fontSize: 10, fontWeight: '700' },
  idleState: { alignItems: 'center', gap: 12 },
  idleTitle: { fontSize: 16, fontWeight: '800' },
  idleSub: { fontSize: 12 },
  auditRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 8 },
  auditLabel: { flex: 1, fontSize: 10, fontWeight: '800' },
  auditVal: { flex: 1.5, fontSize: 12, fontWeight: '700' },
  auditSite: { flex: 1, fontSize: 10, textAlign: 'right' },
  signalBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  signalBar: { width: 6, borderRadius: 1 },
});
