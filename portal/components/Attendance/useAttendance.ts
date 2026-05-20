// ─────────────────────────────────────────────────────────────────────────────
// useAttendance.ts — Persistent Shift Tracking v3
// State Machine · Break Tracking · Auto-Site Detection · Fraud Scoring
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';
import {
  GeoCoords, OfficeLocation,
  calculateDistance, findNearestOffice, OFFICE_LOCATIONS,
  getAccuracyLabel, getProximityAlert, ProximityAlert,
} from './geoUtils';
import { FraudEngine, FraudResult } from './FraudEngine';

// ─── Platform accuracy gates ──────────────────────────────────────────────────
const ACCURACY_GATE = Platform.OS === 'web' ? 150 : Platform.OS === 'android' ? 30 : 25;
const MAX_SHIFT_SECONDS = 32400; // 9 hours
const BREAK_TIMEOUT_MINUTES = 60; // auto-close break after 1 hour

function safeRemove(sub: any): void {
  if (!sub) return;
  try { typeof sub.remove === 'function' ? sub.remove() : sub.stop?.(); }
  catch (e) { console.warn('[GPS] cleanup:', e); }
}

// ─── State Machine ────────────────────────────────────────────────────────────
export type ShiftStatus =
  | 'INITIALIZING'
  | 'ACQUIRING_GPS'
  | 'GPS_LOCKED'
  | 'SITE_MATCHED'
  | 'SHIFT_ACTIVE'
  | 'ON_BREAK'
  | 'SHIFT_COMPLETED'
  | 'OUTSIDE_ZONE'
  | 'LOW_ACCURACY'
  | 'FRAUD_BLOCKED'
  | 'PERMISSION_DENIED'
  | 'ERROR';

export interface BreakRecord {
  startedAt: number;
  endedAt?: number;
  durationSeconds?: number;
}

export interface ShiftSummary {
  totalSeconds: number;
  breakSeconds: number;
  netSeconds: number;
  checkInTime: string | null;
  checkOutTime: string | null;
  fraudScore: number;
  officeId: string;
}

export function useAttendance() {
  const [shiftStatus, setShiftStatus] = useState<ShiftStatus>('INITIALIZING');
  const [location, setLocation] = useState<GeoCoords | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [activeOffice, setActiveOffice] = useState<OfficeLocation>(OFFICE_LOCATIONS[0]);
  const [isInside, setIsInside] = useState(false);
  const [dist, setDist] = useState<number | null>(null);
  const [isHighAccuracy, setIsHighAccuracy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkInTime, setCheckInTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isManualCheckedIn, setIsManualCheckedIn] = useState(false);
  const [isSilentArrived, setIsSilentArrived] = useState(false);
  const [fraudResult, setFraudResult] = useState<FraudResult | null>(null);
  const [checkInTimestamp, setCheckInTimestamp] = useState<string | null>(null);
  const [signalStrength, setSignalStrength] = useState<'excellent' | 'good' | 'fair' | 'poor'>('poor');
  const [proximityAlert, setProximityAlert] = useState<ProximityAlert | null>(null);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [currentBreakStart, setCurrentBreakStart] = useState<number | null>(null);
  const [breaks, setBreaks] = useState<BreakRecord[]>([]);
  const [totalBreakSeconds, setTotalBreakSeconds] = useState(0);
  const [gpsHistory, setGpsHistory] = useState<GeoCoords[]>([]);
  const [syncPending, setSyncPending] = useState(0);

  const watchRef = useRef<any>(null);
  const tickRef = useRef<any>(null);
  const breakTickRef = useRef<any>(null);
  const deviceId = useRef(`DEV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);

  const stopTracking = useCallback(() => {
    safeRemove(watchRef.current);
    watchRef.current = null;
  }, []);

  // ─── Signal quality ─────────────────────────────────────────────────────────
  const computeSignalQuality = useCallback((acc: number) => {
    return getAccuracyLabel(acc);
  }, []);

  // ─── Break management ────────────────────────────────────────────────────────
  const startBreak = useCallback(() => {
    if (!isManualCheckedIn || isOnBreak) return;
    const now = Date.now();
    setIsOnBreak(true);
    setCurrentBreakStart(now);
    setShiftStatus('ON_BREAK');
  }, [isManualCheckedIn, isOnBreak]);

  const endBreak = useCallback(() => {
    if (!isOnBreak || !currentBreakStart) return;
    const now = Date.now();
    const dur = Math.floor((now - currentBreakStart) / 1000);
    setBreaks(prev => [...prev, { startedAt: currentBreakStart, endedAt: now, durationSeconds: dur }]);
    setTotalBreakSeconds(prev => prev + dur);
    setIsOnBreak(false);
    setCurrentBreakStart(null);
    setShiftStatus('SHIFT_ACTIVE');
  }, [isOnBreak, currentBreakStart]);

  // ─── Manual Check-In ─────────────────────────────────────────────────────────
  const manualCheckIn = useCallback(async () => {
    if (!isInside || !isHighAccuracy || !location) return;
    try {
      const fraud = await FraudEngine.calculateFraudScore(location, deviceId.current);
      setFraudResult(fraud);
      if (!fraud.passed) {
        setShiftStatus('FRAUD_BLOCKED');
        return;
      }
    } catch { }
    const now = Date.now();
    const ts = new Date(now).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    setCheckInTime(now);
    setCheckInTimestamp(ts);
    setIsManualCheckedIn(true);
    setBreaks([]);
    setTotalBreakSeconds(0);
    setShiftStatus('SHIFT_ACTIVE');
  }, [isInside, isHighAccuracy, location]);

  // ─── Manual Check-Out ────────────────────────────────────────────────────────
  const manualCheckOut = useCallback(() => {
    if (isOnBreak) endBreak();
    setCheckInTime(null);
    setElapsedSeconds(0);
    setIsManualCheckedIn(false);
    setCheckInTimestamp(null);
    setShiftStatus('SHIFT_COMPLETED');
    FraudEngine.clearHistory(deviceId.current);
  }, [isOnBreak, endBreak]);

  // ─── Shift timer ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isManualCheckedIn && checkInTime) {
      const update = () => {
        const elapsed = Math.floor((Date.now() - checkInTime) / 1000);
        setElapsedSeconds(elapsed);
        if (elapsed >= MAX_SHIFT_SECONDS) manualCheckOut();
      };
      update();
      tickRef.current = setInterval(update, 1000);
    } else {
      clearInterval(tickRef.current);
    }
    return () => clearInterval(tickRef.current);
  }, [isManualCheckedIn, checkInTime, manualCheckOut]);

  // ─── Break timeout ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isOnBreak && currentBreakStart) {
      breakTickRef.current = setTimeout(() => endBreak(), BREAK_TIMEOUT_MINUTES * 60 * 1000);
    }
    return () => clearTimeout(breakTickRef.current);
  }, [isOnBreak, currentBreakStart, endBreak]);

  // ─── Location update handler ──────────────────────────────────────────────────
  const updateLocationState = useCallback((loc: Location.LocationObject) => {
    const coords: GeoCoords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      accuracy: loc.coords.accuracy ?? 999,
      altitude: loc.coords.altitude,
      heading: loc.coords.heading,
      speed: loc.coords.speed,
      timestamp: loc.timestamp,
    };
    setLocation(coords);
    setAccuracy(coords.accuracy!);
    setSignalStrength(computeSignalQuality(coords.accuracy!));
    setGpsHistory(prev => [...prev.slice(-29), coords]);

    const nearest = findNearestOffice(coords);
    setActiveOffice(nearest);

    const d = calculateDistance(coords, nearest);
    const inside = d <= nearest.radius;
    setDist(d);
    setIsInside(inside);
    setProximityAlert(getProximityAlert(coords, nearest));

    const isAccurate = (coords.accuracy ?? 999) <= ACCURACY_GATE;
    setIsHighAccuracy(isAccurate);

    if (inside && isAccurate && !isSilentArrived) setIsSilentArrived(true);

    if (!isManualCheckedIn && shiftStatus !== 'SHIFT_COMPLETED') {
      if (inside && isAccurate) setShiftStatus('SITE_MATCHED');
      else if (!isAccurate) setShiftStatus('LOW_ACCURACY');
      else setShiftStatus('OUTSIDE_ZONE');
    }
  }, [isSilentArrived, isManualCheckedIn, shiftStatus, computeSignalQuality]);

  // ─── Start GPS tracking ───────────────────────────────────────────────────────
  const startTracking = useCallback(async () => {
    try {
      setShiftStatus('ACQUIRING_GPS');
      setErrorMsg(null);

      const { status: fg } = await Location.requestForegroundPermissionsAsync();
      if (fg !== 'granted') {
        setErrorMsg('Location permission is required to verify your presence.');
        setShiftStatus('PERMISSION_DENIED');
        return;
      }

      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setErrorMsg('GPS is disabled on this device. Please enable in Settings.');
        setShiftStatus('ERROR');
        return;
      }

      stopTracking();

      const initial = await Location.getCurrentPositionAsync({
        accuracy: Platform.OS === 'web'
          ? Location.Accuracy.High
          : Location.Accuracy.BestForNavigation,
      });
      if (initial) {
        updateLocationState(initial);
        setShiftStatus('GPS_LOCKED');
      }

      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Platform.OS === 'web'
            ? Location.Accuracy.High
            : Location.Accuracy.BestForNavigation,
          timeInterval: Platform.OS === 'web' ? 3000 : 2000,
          distanceInterval: Platform.OS === 'web' ? 5 : 1,
        },
        loc => updateLocationState(loc),
      );
    } catch (err: any) {
      setErrorMsg(err.message ?? 'GPS initialization failed. Please try again.');
      setShiftStatus('ERROR');
    }
  }, [stopTracking, updateLocationState]);

  useEffect(() => {
    startTracking();
    return () => {
      stopTracking();
      clearInterval(tickRef.current);
      clearTimeout(breakTickRef.current);
    };
  }, []);

  // ─── Computed shift summary ───────────────────────────────────────────────────
  const shiftSummary = useMemo<ShiftSummary>(() => ({
    totalSeconds: elapsedSeconds,
    breakSeconds: totalBreakSeconds + (isOnBreak && currentBreakStart
      ? Math.floor((Date.now() - currentBreakStart) / 1000) : 0),
    netSeconds: elapsedSeconds - totalBreakSeconds,
    checkInTime: checkInTimestamp,
    checkOutTime: null,
    fraudScore: fraudResult?.score ?? 0,
    officeId: activeOffice.id,
  }), [elapsedSeconds, totalBreakSeconds, isOnBreak, currentBreakStart, checkInTimestamp, fraudResult, activeOffice]);

  const canCheckIn = isInside && isHighAccuracy && !isManualCheckedIn && shiftStatus !== 'SHIFT_COMPLETED';

  return {
    shiftStatus, location, accuracy, activeOffice, isInside, dist,
    isHighAccuracy, isManualCheckedIn, elapsedSeconds,
    errorMsg, fraudResult, checkInTimestamp, signalStrength,
    proximityAlert, isOnBreak, breaks, totalBreakSeconds,
    shiftSummary, gpsHistory, syncPending, canCheckIn,
    manualCheckIn, manualCheckOut, startBreak, endBreak,
    retry: startTracking,
    deviceId: deviceId.current,
  };
}