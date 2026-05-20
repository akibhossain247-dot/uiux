// ─────────────────────────────────────────────────────────────────────────────
// FraudEngine.ts — Rule-Based Fraud Detection Engine v3
// Score 0–100 · >50 flagged · >80 hard-blocked · 8 Detection Rules
// ─────────────────────────────────────────────────────────────────────────────

import {
    GeoCoords, calculateDistance, calculateSpeed,
    getCoordinateDecimalPlaces,
} from './geoUtils';

export interface FraudSignal {
    code: string;
    description: string;
    severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
    score: number;
    category: 'gps' | 'device' | 'behavior' | 'temporal';
}

export interface FraudResult {
    score: number;               // 0–100
    passed: boolean;             // score ≤ 50 = clean
    signals: FraudSignal[];
    deviceFingerprint: string;
    timestamp: number;
    riskLevel: 'CLEAN' | 'SUSPICIOUS' | 'BLOCKED';
    summary: string;
    scoreBreakdown: {
        gps: number;
        device: number;
        behavior: number;
        temporal: number;
    };
}

// ─── Device history store ─────────────────────────────────────────────────────
interface DeviceHistory {
    locations: GeoCoords[];
    firstSeen: number;
    punchCount: number;
}

export class FraudEngine {
    private static deviceHistory: Map<string, DeviceHistory> = new Map();

    // ─── Device Fingerprint ─────────────────────────────────────────────────────
    static generateFingerprint(deviceId: string): string {
        const seed = [
            deviceId,
            typeof navigator !== 'undefined' ? navigator.userAgent : 'native',
            typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : '0x0',
            new Date().getTimezoneOffset(),
        ].join('|');
        let hash = 5381;
        for (let i = 0; i < seed.length; i++) hash = (hash * 33) ^ seed.charCodeAt(i);
        return `FP-${Math.abs(hash).toString(16).toUpperCase().padStart(8, '0')}`;
    }

    static async validateDeviceFingerprint(fp: string): Promise<boolean> {
        return fp.startsWith('FP-') && fp.length >= 11;
    }

    // ─── Main Scoring Engine ────────────────────────────────────────────────────
    static async calculateFraudScore(coords: GeoCoords, deviceId: string): Promise<FraudResult> {
        const signals: FraudSignal[] = [];
        const breakdown = { gps: 0, device: 0, behavior: 0, temporal: 0 };
        const fingerprint = this.generateFingerprint(deviceId);

        const history = this.deviceHistory.get(deviceId) ?? {
            locations: [], firstSeen: Date.now(), punchCount: 0,
        };
        const now = coords.timestamp ?? Date.now();
        const accuracy = coords.accuracy ?? 999;

        // ── Rule 1: GPS Accuracy Gate ────────────────────────────────────────────
        if (accuracy > 50) {
            signals.push({ code: 'GPS_ACCURACY_FAIL', description: `GPS accuracy ${accuracy.toFixed(1)}m exceeds 50m threshold`, severity: 'critical', score: 70, category: 'gps' });
            breakdown.gps += 70;
        } else if (accuracy > 15) {
            signals.push({ code: 'GPS_ACCURACY_MARGINAL', description: `GPS accuracy ${accuracy.toFixed(1)}m is outside high-precision threshold`, severity: 'medium', score: 25, category: 'gps' });
            breakdown.gps += 25;
        }

        // ── Rule 2: Teleportation Detection ─────────────────────────────────────
        if (history.locations.length >= 1) {
            const last = history.locations[history.locations.length - 1];
            const elapsedMs = now - (last.timestamp ?? (now - 30000));
            if (elapsedMs > 0) {
                const speedKmh = calculateSpeed(last, coords, elapsedMs);
                if (speedKmh > 1200) {
                    signals.push({ code: 'TELEPORTATION_IMPOSSIBLE', description: `Movement speed ${speedKmh.toFixed(0)} km/h is physically impossible`, severity: 'critical', score: 90, category: 'gps' });
                    breakdown.gps += 90;
                } else if (speedKmh > 500) {
                    signals.push({ code: 'TELEPORTATION_SUSPECTED', description: `Movement speed ${speedKmh.toFixed(0)} km/h indicates GPS spoofing`, severity: 'high', score: 55, category: 'gps' });
                    breakdown.gps += 55;
                } else if (speedKmh > 200) {
                    signals.push({ code: 'HIGH_SPEED_MOVEMENT', description: `Movement speed ${speedKmh.toFixed(0)} km/h is suspicious`, severity: 'medium', score: 20, category: 'gps' });
                    breakdown.gps += 20;
                }
            }
        }

        // ── Rule 3: Low Coordinate Entropy (Mock GPS pattern) ───────────────────
        const latDec = getCoordinateDecimalPlaces(coords.latitude);
        const lngDec = getCoordinateDecimalPlaces(coords.longitude);
        if (latDec < 4 || lngDec < 4) {
            signals.push({ code: 'LOW_ENTROPY_COORDS', description: `Coordinate precision is suspiciously low (lat:${latDec}dp, lng:${lngDec}dp)`, severity: 'high', score: 45, category: 'gps' });
            breakdown.gps += 45;
        }

        // ── Rule 4: Deterministic GPS (Emulator Pattern) ─────────────────────────
        if (accuracy === 0 || accuracy === 1) {
            signals.push({ code: 'DETERMINISTIC_GPS', description: 'Perfect GPS accuracy (0–1m) is characteristic of emulators or mock GPS apps', severity: 'high', score: 50, category: 'device' });
            breakdown.device += 50;
        }

        // ── Rule 5: Static Coordinate Freeze (Repeat Spoof) ─────────────────────
        const frozen = history.locations.filter(
            h => h.latitude === coords.latitude && h.longitude === coords.longitude
        ).length;
        if (frozen >= 4) {
            signals.push({ code: 'STATIC_GPS_FREEZE', description: `Coordinates identical for ${frozen + 1} consecutive readings — frozen spoof pattern`, severity: 'high', score: 45, category: 'gps' });
            breakdown.gps += 45;
        } else if (frozen >= 2) {
            signals.push({ code: 'STATIC_GPS_WARN', description: `Coordinates repeated ${frozen + 1} times — possible GPS freeze`, severity: 'low', score: 10, category: 'gps' });
            breakdown.gps += 10;
        }

        // ── Rule 6: Device Fingerprint Integrity ─────────────────────────────────
        const fpValid = await this.validateDeviceFingerprint(fingerprint);
        if (!fpValid) {
            signals.push({ code: 'FINGERPRINT_TAMPERED', description: 'Device fingerprint failed integrity validation', severity: 'critical', score: 80, category: 'device' });
            breakdown.device += 80;
        }

        // ── Rule 7: Out-of-Hours Punch ───────────────────────────────────────────
        const hour = new Date(now).getHours();
        if (hour < 5 || hour > 22) {
            signals.push({ code: 'OUT_OF_HOURS_PUNCH', description: `Punch at ${hour}:00 — outside standard operating hours (05:00–22:00)`, severity: 'medium', score: 20, category: 'temporal' });
            breakdown.temporal += 20;
        }

        // ── Rule 8: Rapid Repeat Punch ───────────────────────────────────────────
        const timeSinceLast = history.locations.length > 0
            ? now - (history.locations[history.locations.length - 1].timestamp ?? now)
            : Infinity;
        if (timeSinceLast < 30000 && timeSinceLast > 0) {
            signals.push({ code: 'RAPID_REPEAT_PUNCH', description: `Punch detected only ${Math.round(timeSinceLast / 1000)}s after previous — possible replay attack`, severity: 'medium', score: 25, category: 'behavior' });
            breakdown.behavior += 25;
        }

        // ── Update history ────────────────────────────────────────────────────────
        history.locations.push({ ...coords, timestamp: now });
        if (history.locations.length > 25) history.locations.shift();
        history.punchCount++;
        this.deviceHistory.set(deviceId, history);

        // ── Final scoring ─────────────────────────────────────────────────────────
        const rawScore = Object.values(breakdown).reduce((a, b) => a + b, 0);
        const finalScore = Math.min(100, rawScore);
        const riskLevel: FraudResult['riskLevel'] =
            finalScore > 80 ? 'BLOCKED' : finalScore > 50 ? 'SUSPICIOUS' : 'CLEAN';
        const summary =
            finalScore === 0 ? 'No anomalies detected. Device and GPS verified.' :
                riskLevel === 'BLOCKED' ? `${signals.length} critical security violation(s) detected. Check-in blocked.` :
                    riskLevel === 'SUSPICIOUS' ? `${signals.length} suspicious signal(s) flagged. Manual review recommended.` :
                        `${signals.length} minor signal(s) logged. Passed with low risk.`;

        return {
            score: finalScore,
            passed: finalScore <= 50,
            signals,
            deviceFingerprint: fingerprint,
            timestamp: now,
            riskLevel,
            summary,
            scoreBreakdown: breakdown,
        };
    }

    static clearHistory(deviceId: string): void {
        this.deviceHistory.delete(deviceId);
    }

    static getDeviceStats(deviceId: string): { punchCount: number; firstSeen: number } | null {
        const h = this.deviceHistory.get(deviceId);
        return h ? { punchCount: h.punchCount, firstSeen: h.firstSeen } : null;
    }
}