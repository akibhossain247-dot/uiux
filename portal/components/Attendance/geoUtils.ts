// ─────────────────────────────────────────────────────────────────────────────
// geoUtils.ts — Core Geofencing & GPS Utilities v3
// Haversine · Bearing · Speed · Dwell · Smoothing · Proximity Alert
// ─────────────────────────────────────────────────────────────────────────────

export interface GeoCoords {
    latitude: number;
    longitude: number;
    accuracy?: number;
    altitude?: number | null;
    altitudeAccuracy?: number | null;
    heading?: number | null;
    speed?: number | null;
    timestamp?: number;
}

export interface OfficeLocation {
    id: string;
    name: string;
    shortName: string;
    latitude: number;
    longitude: number;
    radius: number;       // geofence radius in metres
    warnRadius: number;   // proximity warning radius (radius + buffer)
    country: string;
    timezone?: string;
    flag: string;
    address?: string;
    floor?: string;
}

export interface MovementRecord {
    coords: GeoCoords;
    timestamp: number;
    distanceFromLast: number;
    speed: number;        // km/h
    bearing?: number;     // degrees
}

export interface DwellRecord {
    officeId: string;
    enteredAt: number;
    exitedAt?: number;
    dwellSeconds: number;
}

export interface ProximityAlert {
    level: 'in_zone' | 'approaching' | 'far' | 'outside';
    distanceMetres: number;
    office: OfficeLocation;
    message: string;
}

// ─── Earth constants ──────────────────────────────────────────────────────────
const EARTH_RADIUS_M = 6_371_000;
const TO_RAD = Math.PI / 180;
const TO_DEG = 180 / Math.PI;

// ─── Haversine Distance (metres) ─────────────────────────────────────────────
export function calculateDistance(p1: GeoCoords, p2: GeoCoords): number {
    const phi1 = p1.latitude * TO_RAD;
    const phi2 = p2.latitude * TO_RAD;
    const dPhi = (p2.latitude - p1.latitude) * TO_RAD;
    const dLam = (p2.longitude - p1.longitude) * TO_RAD;
    const a =
        Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
        Math.cos(phi1) * Math.cos(phi2) *
        Math.sin(dLam / 2) * Math.sin(dLam / 2);
    return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Speed from two GPS readings (km/h) ──────────────────────────────────────
export function calculateSpeed(p1: GeoCoords, p2: GeoCoords, elapsedMs: number): number {
    if (elapsedMs <= 0) return 0;
    return (calculateDistance(p1, p2) / (elapsedMs / 1000)) * 3.6;
}

// ─── Bearing (degrees 0–359) ──────────────────────────────────────────────────
export function calculateBearing(from: GeoCoords, to: GeoCoords): number {
    const dLon = (to.longitude - from.longitude) * TO_RAD;
    const lat1 = from.latitude * TO_RAD;
    const lat2 = to.latitude * TO_RAD;
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    return (Math.atan2(y, x) * TO_DEG + 360) % 360;
}

// ─── Compass direction label ──────────────────────────────────────────────────
export function bearingToCompass(bearing: number): string {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(bearing / 45) % 8];
}

// ─── Accuracy Gates ───────────────────────────────────────────────────────────
export const GPS_ACCURACY_GATE_WEB = 150;      // metres
export const GPS_ACCURACY_GATE_ANDROID = 30;
export const GPS_ACCURACY_GATE_IOS = 25;
export const GPS_ACCURACY_EXCELLENT = 5;
export const GPS_ACCURACY_GOOD = 15;
export const GPS_ACCURACY_FAIR = 50;

export function getAccuracyLabel(accuracy: number): 'excellent' | 'good' | 'fair' | 'poor' {
    if (accuracy <= GPS_ACCURACY_EXCELLENT) return 'excellent';
    if (accuracy <= GPS_ACCURACY_GOOD) return 'good';
    if (accuracy <= GPS_ACCURACY_FAIR) return 'fair';
    return 'poor';
}

export function isLocationAccurate(accuracy: number, gate: number): boolean {
    return accuracy <= gate;
}

// ─── Geofence Check ───────────────────────────────────────────────────────────
export function isWithinGeofence(current: GeoCoords, office: OfficeLocation): boolean {
    return calculateDistance(current, office) <= office.radius;
}

// ─── Proximity Alert ──────────────────────────────────────────────────────────
export function getProximityAlert(current: GeoCoords, office: OfficeLocation): ProximityAlert {
    const dist = calculateDistance(current, office);
    if (dist <= office.radius) {
        return { level: 'in_zone', distanceMetres: dist, office, message: `Inside ${office.shortName}` };
    }
    if (dist <= office.warnRadius) {
        return { level: 'approaching', distanceMetres: dist, office, message: `${Math.round(dist - office.radius)}m to ${office.shortName}` };
    }
    if (dist <= office.warnRadius * 3) {
        return { level: 'far', distanceMetres: dist, office, message: `${formatDistance(dist)} from ${office.shortName}` };
    }
    return { level: 'outside', distanceMetres: dist, office, message: `${formatDistance(dist)} from nearest site` };
}

// ─── Distance Formatting ──────────────────────────────────────────────────────
export function formatDistance(metres: number): string {
    if (metres < 1000) return `${Math.round(metres)} m`;
    return `${(metres / 1000).toFixed(2)} km`;
}

// ─── Nearest Office ───────────────────────────────────────────────────────────
export function findNearestOffice(coords: GeoCoords): OfficeLocation {
    return OFFICE_LOCATIONS.reduce<{ office: OfficeLocation; dist: number }>(
        (best, office) => {
            const d = calculateDistance(coords, office);
            return d < best.dist ? { office, dist: d } : best;
        },
        { office: OFFICE_LOCATIONS[0], dist: Infinity }
    ).office;
}

export function getOfficeById(id: string): OfficeLocation | undefined {
    return OFFICE_LOCATIONS.find(o => o.id === id);
}

// ─── GPS Path Smoothing (weighted moving average) ─────────────────────────────
export function smoothPath(history: GeoCoords[], windowSize: number = 3): GeoCoords[] {
    if (history.length < windowSize) return history;
    return history.map((point, i) => {
        if (i < Math.floor(windowSize / 2) || i >= history.length - Math.floor(windowSize / 2)) return point;
        const slice = history.slice(i - Math.floor(windowSize / 2), i + Math.ceil(windowSize / 2));
        const avgLat = slice.reduce((s, p) => s + p.latitude, 0) / slice.length;
        const avgLng = slice.reduce((s, p) => s + p.longitude, 0) / slice.length;
        return { ...point, latitude: avgLat, longitude: avgLng };
    });
}

// ─── Dwell Time Calculator ────────────────────────────────────────────────────
export function calculateDwellSeconds(enteredAt: number | null, exitedAt?: number | null): number {
    if (!enteredAt) return 0;
    const end = exitedAt ?? Date.now();
    return Math.max(0, Math.floor((end - enteredAt) / 1000));
}

// ─── Coordinate entropy (for fraud detection) ─────────────────────────────────
export function getCoordinateDecimalPlaces(coord: number): number {
    const str = coord.toString();
    const dot = str.indexOf('.');
    return dot === -1 ? 0 : str.length - dot - 1;
}

// ─── Estimate arrival time at a given speed ───────────────────────────────────
export function estimateArrivalMinutes(current: GeoCoords, target: OfficeLocation, speedKmh: number = 30): number {
    const distKm = calculateDistance(current, target) / 1000;
    return Math.round((distKm / speedKmh) * 60);
}

// ─── Office Database ──────────────────────────────────────────────────────────
export const OFFICE_LOCATIONS: OfficeLocation[] = [
    {
        id: 'sg_hq_marina_one',
        name: 'Singapore HQ (Marina One)',
        shortName: 'SG-HQ',
        latitude: 1.2764, longitude: 103.8519,
        radius: 50, warnRadius: 150,
        country: 'Singapore', timezone: 'Asia/Singapore', flag: '🇸🇬',
        address: '5 Straits View, Marina One, Singapore 018935',
        floor: 'Level 28–30',
    },
    {
        id: 'bd_kaliganj_site',
        name: 'Kaliganj Power Site',
        shortName: 'BD-KLG',
        latitude: 23.7222583, longitude: 90.4284335,
        radius: 80, warnRadius: 250,
        country: 'Bangladesh', timezone: 'Asia/Dhaka', flag: '🇧🇩',
        address: 'Kaliganj, Gazipur, Dhaka',
    },
    {
        id: 'bd_dhaka_hq',
        name: 'Dhaka Regional HQ',
        shortName: 'BD-DHK',
        latitude: 23.7940, longitude: 90.4043,
        radius: 60, warnRadius: 200,
        country: 'Bangladesh', timezone: 'Asia/Dhaka', flag: '🇧🇩',
        address: 'Gulshan 2, Dhaka 1212, Bangladesh',
        floor: 'Level 12',
    },
    {
        id: 'uk_london_hub',
        name: 'London Finance Hub',
        shortName: 'UK-LON',
        latitude: 51.5074, longitude: -0.1278,
        radius: 50, warnRadius: 150,
        country: 'UK', timezone: 'Europe/London', flag: '🇬🇧',
        address: '1 Canary Wharf, London E14 5AB',
        floor: 'Level 22',
    },
    {
        id: 'us_ny_office',
        name: 'New York Tech Center',
        shortName: 'US-NYC',
        latitude: 40.7128, longitude: -74.0060,
        radius: 50, warnRadius: 150,
        country: 'USA', timezone: 'America/New_York', flag: '🇺🇸',
        address: '1 World Trade Center, New York, NY 10007',
        floor: 'Level 45',
    },
    {
        id: 'my_kl_hub',
        name: 'Kuala Lumpur Hub',
        shortName: 'MY-KL',
        latitude: 3.1390, longitude: 101.6869,
        radius: 60, warnRadius: 180,
        country: 'Malaysia', timezone: 'Asia/Kuala_Lumpur', flag: '🇲🇾',
        address: 'Menara TM, 50672 Kuala Lumpur',
        floor: 'Level 18',
    },
];