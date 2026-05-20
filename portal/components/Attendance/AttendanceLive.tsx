// ─────────────────────────────────────────────────────────────────────────────
// AttendanceLive.tsx — GPS Command Center v3
// Break Tracking · Fraud Signals · 9-hr Shift Timer · Responsive
// NO padding · NO margin · NO gap · NO borderRadius · Dark Industrial
// ─────────────────────────────────────────────────────────────────────────────

import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Animated, Platform, useWindowDimensions, Easing,
} from 'react-native';
import { DS } from '../../../src/types/attendance';
import { useAttendance } from './useAttendance';
import { formatDistance } from './geoUtils';

const V = ({ n }: { n: number }) => <View style={{ height: n }} />;
const H = ({ n }: { n: number }) => <View style={{ width: n }} />;

// ─── Pulse Ring ───────────────────────────────────────────────────────────────
function PulseRing({ active, color }: { active: boolean; color: string }) {
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) { ring1.setValue(0); ring2.setValue(0); return; }
    const pulse = (val: Animated.Value, delay: number) =>
      Animated.loop(Animated.sequence([
        Animated.delay(delay),
        Animated.timing(val, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(val, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]));
    const a1 = pulse(ring1, 0);
    const a2 = pulse(ring2, 800);
    a1.start(); a2.start();
    return () => { ring1.stopAnimation(); ring2.stopAnimation(); };
  }, [active]);

  const ringStyle = (val: Animated.Value) => ({
    position: 'absolute' as const,
    width: 120, height: 120,
    borderWidth: 1.5, borderColor: color,
    opacity: val.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
    transform: [{ scale: val.interpolate({ inputRange: [0, 1], outputRange: [0.9, 2.2] }) }],
  });

  return (
    <View style={{ width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={ringStyle(ring1)} />
      <Animated.View style={ringStyle(ring2)} />
      <View style={[styles.gpsCore, { backgroundColor: active ? color : DS.wire }]}>
        <Text style={[styles.gpsCoreIcon, { color: active ? DS.obsidian : DS.silver }]}>◎</Text>
      </View>
    </View>
  );
}

// ─── Signal Bars ──────────────────────────────────────────────────────────────
function SignalBars({ quality }: { quality: 'excellent' | 'good' | 'fair' | 'poor' }) {
  const levels = { excellent: 4, good: 3, fair: 2, poor: 1 };
  const filled = levels[quality] ?? 0;
  const color = filled >= 3 ? DS.phosphor : filled === 2 ? DS.amber : DS.ruby;
  return (
    <View style={styles.signalBars}>
      {[1, 2, 3, 4].map(i => (
        <View key={i} style={[styles.signalBar, {
          height: 5 + i * 4,
          backgroundColor: i <= filled ? color : DS.wire,
        }]} />
      ))}
    </View>
  );
}

// ─── Fraud Signal Row ─────────────────────────────────────────────────────────
function FraudRow({ code, desc, severity, score }: {
  code: string; desc: string; severity: string; score: number;
}) {
  const color = severity === 'critical' ? DS.ruby
    : severity === 'high' ? DS.amber
      : severity === 'medium' ? DS.cobalt
        : DS.silver;
  return (
    <View style={styles.fraudRow}>
      <View style={[styles.fraudSev, { backgroundColor: color + '28', borderLeftWidth: 2, borderLeftColor: color }]}>
        <Text style={[styles.fraudSevText, { color }]}>{severity.toUpperCase().slice(0, 4)}</Text>
      </View>
      <H n={10} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.fraudCode, { color }]}>{code}</Text>
        <Text style={styles.fraudDesc} numberOfLines={2}>{desc}</Text>
      </View>
      <H n={10} />
      <Text style={[styles.fraudScoreVal, { color }]}>+{score}</Text>
    </View>
  );
}

// ─── Metric Row ───────────────────────────────────────────────────────────────
function MetricRow({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricVal, accent ? { color: accent } : {}]}>{value}</Text>
    </View>
  );
}

// ─── Break Record Row ─────────────────────────────────────────────────────────
function BreakItem({ index, startedAt, durationSeconds }: {
  index: number; startedAt: number; durationSeconds?: number;
}) {
  const dur = durationSeconds ?? 0;
  const m = Math.floor(dur / 60);
  const s = dur % 60;
  const startFmt = new Date(startedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return (
    <View style={styles.breakItem}>
      <Text style={styles.breakIdx}>#{index + 1}</Text>
      <H n={10} />
      <Text style={styles.breakTime}>{startFmt}</Text>
      <H n={10} />
      <Text style={styles.breakDur}>{m}m {s}s</Text>
    </View>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHead({ title, meta, accentColor }: {
  title: string; meta?: string; accentColor?: string;
}) {
  return (
    <View style={[styles.sectionHead, { borderLeftColor: accentColor ?? DS.gold }]}>
      <Text style={[styles.sectionTitle, { color: accentColor ?? DS.gold }]}>{title}</Text>
      {meta ? <Text style={styles.sectionMeta}>{meta}</Text> : null}
    </View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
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

  const { width: SW } = useWindowDimensions();
  const isMobile = SW < 600;
  const isTablet = SW >= 600 && SW < 1024;
  const isDesktop = SW >= 1024;

  const timerScale = useRef(new Animated.Value(1)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const breakAnim = useRef(new Animated.Value(0)).current;

  // Tick animation on each minute
  useEffect(() => {
    if (isManualCheckedIn) {
      Animated.sequence([
        Animated.spring(timerScale, { toValue: 1.04, useNativeDriver: true, speed: 22, bounciness: 6 }),
        Animated.spring(timerScale, { toValue: 1, useNativeDriver: true, speed: 22, bounciness: 6 }),
      ]).start();
    }
  }, [Math.floor(elapsedSeconds / 60)]);

  // Progress bar
  useEffect(() => {
    const pct = Math.min(elapsedSeconds / 32400, 1);
    Animated.timing(progressWidth, { toValue: pct, duration: 1000, useNativeDriver: false }).start();
  }, [elapsedSeconds]);

  // Break pulse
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

  const shiftPct = Math.min(Math.round((elapsedSeconds / 32400) * 100), 100);
  const netSeconds = elapsedSeconds - totalBreakSeconds;

  const statusColor = isManualCheckedIn ? DS.phosphor
    : isInside && isHighAccuracy ? DS.gold
      : DS.ruby;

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

  return (
    <ScrollView style={styles.root} showsVerticalScrollIndicator={false} bounces={false}>

      {/* ── Status Command Bar ── */}
      <View style={[styles.cmdBar, { borderLeftColor: statusColor }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cmdLabel}>SYSTEM STATUS</Text>
          <Text style={[styles.cmdStatus, { color: statusColor }]}>
            {statusLabel[shiftStatus] ?? shiftStatus}
          </Text>
        </View>
        <View style={styles.cmdRight}>
          <Text style={styles.siteFlag}>{activeOffice.flag ?? '🏢'}</Text>
          <H n={8} />
          <View>
            <Text style={styles.siteName}>{activeOffice.shortName}</Text>
            <Text style={styles.siteCountry}>{activeOffice.country.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      {/* ── GPS Radar + Shift Timer ── */}
      <View style={isMobile ? styles.centerColMobile : styles.centerRow}>

        {/* GPS Radar */}
        <View style={styles.radarSection}>
          <PulseRing active={isHighAccuracy && isInside} color={statusColor} />
          <V n={14} />
          <View style={styles.signalRow}>
            <SignalBars quality={signalStrength ?? 'poor'} />
            <H n={10} />
            <Text style={[styles.accuracyVal, { color: isHighAccuracy ? DS.phosphor : DS.amber }]}>
              {accuracy != null ? `${accuracy.toFixed(1)}m` : '---'}
            </Text>
          </View>
          <V n={6} />
          <Text style={styles.distLabel}>
            {dist != null
              ? `${dist >= 1000 ? (dist / 1000).toFixed(2) + ' KM' : dist.toFixed(0) + ' M'} FROM SITE`
              : 'LOCATING...'}
          </Text>
          <V n={4} />
          {proximityAlert && (
            <View style={[styles.proximityBadge, {
              backgroundColor:
                proximityAlert.level === 'in_zone' ? DS.phosphBg2 :
                  proximityAlert.level === 'approaching' ? DS.amberBg2 : DS.rubyBg2,
              borderColor:
                proximityAlert.level === 'in_zone' ? DS.phosphDim :
                  proximityAlert.level === 'approaching' ? DS.amber + '60' : DS.rubyDim,
            }]}>
              <Text style={[styles.proximityText, {
                color:
                  proximityAlert.level === 'in_zone' ? DS.phosphor :
                    proximityAlert.level === 'approaching' ? DS.amber : DS.ruby,
              }]}>
                {proximityAlert.level === 'in_zone' ? '✓ IN ZONE' :
                  proximityAlert.level === 'approaching' ? '◎ APPROACHING' : '⚠ OUT OF ZONE'}
              </Text>
            </View>
          )}
        </View>

        {!isMobile && <View style={styles.vertDiv} />}

        {/* Shift Timer */}
        <View style={styles.timerSection}>
          {isManualCheckedIn ? (
            <>
              {isOnBreak ? (
                <>
                  <Animated.Text style={[styles.timerLabel, { color: DS.amber, opacity: breakAnim }]}>
                    ⏸ ON BREAK
                  </Animated.Text>
                  <V n={6} />
                  <Animated.Text style={[styles.timerVal, { color: DS.amber, transform: [{ scale: timerScale }] }]}>
                    {formatTime(elapsedSeconds)}
                  </Animated.Text>
                </>
              ) : (
                <>
                  <Text style={styles.timerLabel}>ELAPSED WORK TIME</Text>
                  <V n={6} />
                  <Animated.Text style={[styles.timerVal, { transform: [{ scale: timerScale }] }]}>
                    {formatTime(elapsedSeconds)}
                  </Animated.Text>
                </>
              )}
              <V n={12} />
              <View style={styles.progressTrack}>
                <Animated.View style={[
                  styles.progressFill,
                  {
                    width: progressWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                    backgroundColor: elapsedSeconds > 28800 ? DS.ruby : isOnBreak ? DS.amber : DS.phosphor,
                  },
                ]} />
              </View>
              <V n={4} />
              <Text style={styles.progressLabel}>{shiftPct}% · {formatTime(netSeconds)} NET</Text>
              <V n={8} />
              <Text style={styles.checkInTime}>CHECK-IN: {checkInTimestamp}</Text>
              {totalBreakSeconds > 0 && (
                <>
                  <V n={4} />
                  <Text style={styles.breakTotal}>BREAK: {formatTime(totalBreakSeconds)}</Text>
                </>
              )}
            </>
          ) : (
            <View style={styles.idleCenter}>
              <Text style={styles.idleIcon}>◎</Text>
              <V n={10} />
              <Text style={styles.idleTitle}>SHIFT NOT STARTED</Text>
              <V n={6} />
              <Text style={styles.idleSub}>
                {isInside && isHighAccuracy
                  ? 'Location verified. Ready to check in.'
                  : !isHighAccuracy
                    ? 'Waiting for GPS high-accuracy lock...'
                    : 'Move within the authorized geofence zone.'}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* ── Status Indicators ── */}
      <View style={styles.indicators}>
        {[
          { dot: isInside ? DS.phosphor : DS.ruby, label: isInside ? 'INSIDE ZONE' : 'OUTSIDE ZONE' },
          { dot: isHighAccuracy ? DS.phosphor : DS.amber, label: isHighAccuracy ? 'ACCURACY OK' : 'LOW ACCURACY' },
          { dot: isManualCheckedIn ? DS.phosphor : DS.wire, label: isManualCheckedIn ? 'SHIFT ACTIVE' : 'SHIFT IDLE' },
          { dot: isOnBreak ? DS.amber : DS.wire, label: isOnBreak ? 'ON BREAK' : 'WORKING' },
          { dot: fraudResult && !fraudResult.passed ? DS.ruby : DS.wire, label: fraudResult ? `FRAUD: ${fraudResult.score}` : 'FRAUD: --' },
        ].map((ind, i) => (
          <View key={i} style={styles.indicator}>
            <View style={[styles.indicatorDot, { backgroundColor: ind.dot }]} />
            <H n={5} />
            <Text style={styles.indicatorLabel}>{ind.label}</Text>
          </View>
        ))}
      </View>

      {/* ── Control Zone ── */}
      <View style={styles.controlZone}>
        {errorMsg ? (
          <View style={styles.errorBlock}>
            <Text style={styles.errorText}>⚠ {errorMsg.toUpperCase()}</Text>
            <V n={10} />
            <TouchableOpacity style={styles.retryBtn} onPress={retry} activeOpacity={0.8}>
              <Text style={styles.retryBtnText}>↺ RETRY CONNECTION</Text>
            </TouchableOpacity>
          </View>
        ) : isManualCheckedIn ? (
          <View>
            {/* Break controls */}
            <View style={styles.breakControlRow}>
              {isOnBreak ? (
                <TouchableOpacity style={[styles.breakBtn, { backgroundColor: DS.phosphor }]} onPress={endBreak} activeOpacity={0.85}>
                  <Text style={[styles.breakBtnText, { color: DS.obsidian }]}>▶ END BREAK</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={[styles.breakBtn, { backgroundColor: DS.amberBg2, borderColor: DS.amber + '80', borderWidth: 1 }]} onPress={startBreak} activeOpacity={0.85}>
                  <Text style={[styles.breakBtnText, { color: DS.amber }]}>⏸ START BREAK</Text>
                </TouchableOpacity>
              )}
            </View>
            <V n={8} />
            <TouchableOpacity style={styles.btnCheckOut} onPress={manualCheckOut} activeOpacity={0.85}>
              <Text style={styles.btnText}>◼ TERMINATE SHIFT ENTRY</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.btnCheckIn, !canCheckIn && styles.btnDisabled]}
            disabled={!canCheckIn}
            onPress={manualCheckIn}
            activeOpacity={0.85}
          >
            <Text style={[styles.btnText, !canCheckIn && { color: DS.fog }]}>
              {canCheckIn ? '▶ EXECUTE SECURE CHECK-IN' : 'GPS LOCK + SITE MATCH REQUIRED'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── GPS Audit Data ── */}
      <View style={styles.section}>
        <SectionHead title="GPS TELEMETRY" meta={`SITE: ${activeOffice.name}`} accentColor={DS.cobalt} />
        <View style={styles.auditHead}>
          {['PARAMETER', 'DEVICE VALUE', 'SITE REFERENCE'].map(h => (
            <Text key={h} style={[styles.auditLabel, { flex: 1 }]}>{h}</Text>
          ))}
        </View>
        {[
          { label: 'LATITUDE', value: location ? location.latitude.toFixed(6) : '--', site: activeOffice.latitude.toFixed(6) },
          { label: 'LONGITUDE', value: location ? location.longitude.toFixed(6) : '--', site: activeOffice.longitude.toFixed(6) },
          { label: 'ACCURACY', value: accuracy != null ? `${accuracy.toFixed(1)}m` : '--', site: `≤${activeOffice.radius}m GATE` },
          { label: 'DISTANCE', value: dist != null ? formatDistance(dist) : '--', site: `${activeOffice.radius}m FENCE` },
          { label: 'ALTITUDE', value: location?.altitude != null ? `${location.altitude.toFixed(1)}m` : '--', site: '--' },
          { label: 'HEADING', value: location?.heading != null ? `${location.heading.toFixed(0)}°` : '--', site: '--' },
        ].map(row => (
          <View key={row.label} style={styles.auditRow}>
            <Text style={[styles.auditLabel, { flex: 1 }]}>{row.label}</Text>
            <Text style={[styles.auditVal, { flex: 1 }]}>{row.value}</Text>
            <Text style={[styles.auditVal, { flex: 1, color: DS.cloud }]}>{row.site}</Text>
          </View>
        ))}
      </View>

      {/* ── Fraud Analysis ── */}
      {fraudResult && (
        <View style={styles.section}>
          <SectionHead
            title="FRAUD ANALYSIS"
            meta={`SCORE: ${fraudResult.score} · ${fraudResult.riskLevel}`}
            accentColor={fraudResult.riskLevel === 'BLOCKED' ? DS.ruby : fraudResult.riskLevel === 'SUSPICIOUS' ? DS.amber : DS.phosphor}
          />

          {/* Score bar */}
          <View style={styles.fraudScoreBar}>
            <View style={styles.fraudBarTrack}>
              <View style={[
                styles.fraudBarFill,
                {
                  width: `${fraudResult.score}%`,
                  backgroundColor: fraudResult.score > 80 ? DS.ruby : fraudResult.score > 50 ? DS.amber : DS.phosphor,
                },
              ]} />
            </View>
            <H n={10} />
            <Text style={[
              styles.fraudBarLabel,
              { color: fraudResult.score > 80 ? DS.ruby : fraudResult.score > 50 ? DS.amber : DS.phosphor },
            ]}>
              {fraudResult.score}/100
            </Text>
          </View>

          {/* Breakdown */}
          <View style={styles.fraudBreakdownRow}>
            {Object.entries(fraudResult.scoreBreakdown).map(([cat, val]) => (
              <View key={cat} style={styles.fraudBreakCell}>
                <Text style={styles.fraudBreakVal}>{val as number}</Text>
                <Text style={styles.fraudBreakLabel}>{cat.toUpperCase()}</Text>
              </View>
            ))}
          </View>

          {/* Signals */}
          {fraudResult.signals.length > 0 ? (
            fraudResult.signals.map(sig => (
              <FraudRow
                key={sig.code}
                code={sig.code}
                desc={sig.description}
                severity={sig.severity}
                score={sig.score}
              />
            ))
          ) : (
            <View style={styles.fraudCleanRow}>
              <Text style={styles.fraudCleanText}>✓ NO ANOMALIES DETECTED · DEVICE + GPS VERIFIED</Text>
            </View>
          )}

          {/* Device fingerprint */}
          <MetricRow label="FINGERPRINT" value={fraudResult.deviceFingerprint} />
          <MetricRow label="DEVICE ID" value={deviceId} />
        </View>
      )}

      {/* ── Break Log ── */}
      {breaks.length > 0 && (
        <View style={styles.section}>
          <SectionHead title="BREAK LOG" meta={`${breaks.length} BREAK(S) · ${formatTime(totalBreakSeconds)} TOTAL`} accentColor={DS.amber} />
          <View style={styles.auditHead}>
            {['#', 'STARTED', 'DURATION'].map(h => (
              <Text key={h} style={[styles.auditLabel, { flex: h === '#' ? 0.3 : 1 }]}>{h}</Text>
            ))}
          </View>
          {breaks.map((b, i) => (
            <BreakItem key={i} index={i} startedAt={b.startedAt} durationSeconds={b.durationSeconds} />
          ))}
        </View>
      )}

      {/* ── Shift Summary (post checkout) ── */}
      {shiftStatus === 'SHIFT_COMPLETED' && (
        <View style={styles.section}>
          <SectionHead title="SHIFT SUMMARY" accentColor={DS.phosphor} />
          {[
            { label: 'CHECK-IN TIME', value: shiftSummary.checkInTime ?? '--' },
            { label: 'TOTAL TIME', value: formatTime(shiftSummary.totalSeconds) },
            { label: 'BREAK TIME', value: formatTime(shiftSummary.breakSeconds) },
            { label: 'NET WORK TIME', value: formatTime(shiftSummary.netSeconds), accent: DS.phosphor },
            { label: 'FRAUD SCORE', value: String(shiftSummary.fraudScore), accent: shiftSummary.fraudScore > 50 ? DS.ruby : DS.phosphor },
            { label: 'OFFICE', value: shiftSummary.officeId },
          ].map(row => (
            <MetricRow key={row.label} label={row.label} value={row.value} accent={(row as any).accent} />
          ))}
        </View>
      )}

      <V n={40} />
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: DS.obsidian },

  // Command bar
  cmdBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: DS.night,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    borderLeftWidth: 3,
    paddingHorizontal: 20, paddingVertical: 14,
  },
  cmdLabel: { fontSize: DS.xs, fontWeight: '800', color: DS.fog, letterSpacing: 1.5 },
  cmdStatus: { fontSize: DS.md, fontWeight: '900', letterSpacing: 1 },
  cmdRight: { flexDirection: 'row', alignItems: 'center' },
  siteFlag: { fontSize: 22 },
  siteName: { fontSize: DS.sm, fontWeight: '900', color: DS.gold, letterSpacing: 1 },
  siteCountry: { fontSize: DS.xs, fontWeight: '700', color: DS.silver, letterSpacing: 0.5 },

  // Layout
  centerRow: {
    flexDirection: 'row',
    backgroundColor: DS.night,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
  },
  centerColMobile: {
    backgroundColor: DS.night,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
  },
  vertDiv: { width: 1, backgroundColor: DS.wire },

  // Radar
  radarSection: { flex: 1, alignItems: 'center', paddingVertical: 30 },
  gpsCore: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  gpsCoreIcon: { fontSize: 30, fontWeight: '900' },
  signalRow: { flexDirection: 'row', alignItems: 'center' },
  signalBars: { flexDirection: 'row', alignItems: 'flex-end', height: 22 },
  signalBar: { width: 5, marginRight: 3 },
  accuracyVal: { fontSize: DS.xl, fontWeight: '900', letterSpacing: -0.5 },
  distLabel: { fontSize: DS.xs, fontWeight: '700', color: DS.silver, letterSpacing: 1 },
  proximityBadge: {
    borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4,
  },
  proximityText: { fontSize: DS.xs, fontWeight: '900', letterSpacing: 1 },

  // Timer
  timerSection: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 30, paddingHorizontal: 16,
  },
  timerLabel: { fontSize: DS.xs, fontWeight: '800', color: DS.fog, letterSpacing: 1.5 },
  timerVal: {
    fontSize: Platform.select({ ios: 50, android: 46, default: 48 }),
    fontWeight: '900',
    color: DS.ghost,
    fontFamily: DS.mono,
    letterSpacing: 2,
  },
  progressTrack: { width: '90%', height: 3, backgroundColor: DS.grid },
  progressFill: { height: '100%' },
  progressLabel: { fontSize: DS.xs, fontWeight: '700', color: DS.silver, letterSpacing: 0.5 },
  checkInTime: { fontSize: DS.xs, fontWeight: '700', color: DS.phosphor, letterSpacing: 1 },
  breakTotal: { fontSize: DS.xs, fontWeight: '700', color: DS.amber, letterSpacing: 1 },

  idleCenter: { alignItems: 'center' },
  idleIcon: { fontSize: 40, color: DS.wire },
  idleTitle: { fontSize: DS.md, fontWeight: '900', color: DS.silver, letterSpacing: 1.5 },
  idleSub: { fontSize: DS.sm, fontWeight: '500', color: DS.fog, textAlign: 'center' },

  // Indicators
  indicators: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: DS.steel,
    borderTopWidth: 1, borderTopColor: DS.wire,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingVertical: 12, paddingHorizontal: 8,
    flexWrap: 'wrap',
  },
  indicator: { flexDirection: 'row', alignItems: 'center' },
  indicatorDot: { width: 8, height: 8 },
  indicatorLabel: { fontSize: DS.xs, fontWeight: '800', color: DS.fog, letterSpacing: 0.5 },

  // Control
  controlZone: { paddingHorizontal: 20, paddingVertical: 16 },
  breakControlRow: { flexDirection: 'row' },
  breakBtn: {
    flex: 1, height: 44,
    alignItems: 'center', justifyContent: 'center',
  },
  breakBtnText: { fontSize: DS.sm, fontWeight: '900', letterSpacing: 1.5 },
  btnCheckIn: {
    height: 60, backgroundColor: DS.gold,
    alignItems: 'center', justifyContent: 'center',
  },
  btnCheckOut: {
    height: 60, backgroundColor: DS.ruby,
    alignItems: 'center', justifyContent: 'center',
  },
  btnDisabled: { backgroundColor: DS.grid },
  btnText: { fontSize: DS.sm, fontWeight: '900', color: DS.obsidian, letterSpacing: 2 },

  errorBlock: {
    backgroundColor: DS.rubyBg, borderWidth: 1, borderColor: DS.ruby,
    paddingHorizontal: 20, paddingVertical: 16,
  },
  errorText: { fontSize: DS.xs, fontWeight: '900', color: DS.ruby, letterSpacing: 0.5 },
  retryBtn: {
    alignSelf: 'flex-start', backgroundColor: DS.ruby,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  retryBtnText: { fontSize: DS.xs, fontWeight: '900', color: DS.white, letterSpacing: 1 },

  // Section
  section: { borderTopWidth: 1, borderTopColor: DS.wire },
  sectionHead: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: DS.steel,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    borderLeftWidth: 2,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  sectionTitle: { fontSize: DS.xs, fontWeight: '900', letterSpacing: 1.5 },
  sectionMeta: { fontSize: DS.xs, fontWeight: '600', color: DS.silver },

  // Audit
  auditHead: {
    flexDirection: 'row',
    backgroundColor: DS.grid,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
    paddingHorizontal: 20, paddingVertical: 7,
  },
  auditRow: {
    flexDirection: 'row',
    borderBottomWidth: 1, borderBottomColor: DS.grid,
    paddingHorizontal: 20, paddingVertical: 11,
    backgroundColor: DS.night,
  },
  auditLabel: { fontSize: DS.xs, fontWeight: '800', color: DS.fog, letterSpacing: 0.8 },
  auditVal: {
    fontSize: DS.sm, fontWeight: '800', color: DS.phosphor,
    fontFamily: DS.mono,
  },

  // Fraud
  fraudScoreBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 12,
    backgroundColor: DS.night,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
  },
  fraudBarTrack: { flex: 1, height: 4, backgroundColor: DS.grid },
  fraudBarFill: { height: '100%' },
  fraudBarLabel: { fontSize: DS.lg, fontWeight: '900', letterSpacing: -0.5 },
  fraudBreakdownRow: {
    flexDirection: 'row',
    backgroundColor: DS.abyss,
    borderBottomWidth: 1, borderBottomColor: DS.wire,
  },
  fraudBreakCell: {
    flex: 1, alignItems: 'center',
    paddingVertical: 10,
    borderRightWidth: 1, borderRightColor: DS.grid,
  },
  fraudBreakVal: { fontSize: DS.lg, fontWeight: '900', color: DS.cloud },
  fraudBreakLabel: { fontSize: DS.xxxs, fontWeight: '900', color: DS.fog, letterSpacing: 1 },
  fraudRow: {
    flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: DS.grid,
    paddingHorizontal: 16, paddingVertical: 11,
    backgroundColor: DS.night,
  },
  fraudSev: { minWidth: 42, paddingHorizontal: 6, paddingVertical: 4, alignItems: 'center' },
  fraudSevText: { fontSize: DS.xs, fontWeight: '900', letterSpacing: 0.5 },
  fraudCode: { fontSize: DS.xs, fontWeight: '900', letterSpacing: 0.5 },
  fraudDesc: { fontSize: DS.xs, fontWeight: '500', color: DS.silver },
  fraudScoreVal: { fontSize: DS.lg, fontWeight: '900', letterSpacing: -0.5 },
  fraudCleanRow: {
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: DS.phosphBg,
    borderBottomWidth: 1, borderBottomColor: DS.phosphDim,
  },
  fraudCleanText: { fontSize: DS.xs, fontWeight: '900', color: DS.phosphor, letterSpacing: 0.5 },

  // Metric
  metricRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: DS.grid,
    backgroundColor: DS.night,
  },
  metricLabel: { fontSize: DS.xs, fontWeight: '800', color: DS.fog, letterSpacing: 0.8 },
  metricVal: {
    fontSize: DS.sm, fontWeight: '800', color: DS.phosphor,
    fontFamily: DS.mono,
  },

  // Break item
  breakItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: DS.grid,
    backgroundColor: DS.night,
  },
  breakIdx: { fontSize: DS.xs, fontWeight: '900', color: DS.fog, width: 24 },
  breakTime: { fontSize: DS.sm, fontWeight: '800', color: DS.cloud, fontFamily: DS.mono, flex: 1 },
  breakDur: { fontSize: DS.sm, fontWeight: '900', color: DS.amber, fontFamily: DS.mono },
});