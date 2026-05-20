// ─────────────────────────────────────────────────────────────────────────────
// attendance.ts — Shared Types · Advanced Attendance ERP v3
// Extended DS · Richer Types · 60 Mock Employees · Country Compliance
// ─────────────────────────────────────────────────────────────────────────────

import { Platform } from 'react-native';

export type EmployeeStatus = 'Present' | 'Late' | 'Absent' | 'Overtime' | 'Half Day' | 'WFH' | 'On Leave';
export type PunchMethod = 'GPS' | 'Biometric' | 'PIN' | 'Face ID' | 'QR' | 'Manual';
export type ContractType = 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern' | 'Probation';
export type ShiftPattern = 'Standard' | 'Flexi' | 'Night' | 'Rotating' | 'Split';
export type ApprovalStage = 'Supervisor' | 'Manager' | 'ClientHR';
export type LogStatus = 'Pending' | 'Approved' | 'Rejected';
export type LogType = 'Manual Adjustment' | 'Overtime' | 'Leave' | 'Late Excuse' | 'Early Departure';
export type UserRole = 'supervisor' | 'manager' | 'clienthr' | 'admin';
export type BiometricStatus = 'Verified' | 'Unverified' | 'Failed' | 'Bypassed';

export interface Employee {
  id: string;
  name: string;
  department: string;
  designation: string;
  country: string;
  company: string;
  sisterCompany: string;
  branch: string;
  project: string;
  status: EmployeeStatus;
  clockIn: string | null;
  clockOut: string | null;
  location: string;
  gpsAccuracy: number;
  deviceId: string;
  ipAddress: string;
  avatar?: string;
  shiftHours?: number;
  overtimeHours?: number;
  biometricScore?: number;       // 0–100, higher = more trusted
  biometricStatus?: BiometricStatus;
  contractType?: ContractType;
  shiftPattern?: ShiftPattern;
  punchMethod?: PunchMethod;
  fraudScore?: number;           // 0–100
  weeklyHours?: number;
  monthlyAbsences?: number;
  attendanceRate?: number;       // 0–100
  onLeave?: boolean;
}

export interface AttendanceKPI {
  label: string;
  value: number;
  trend: number;
  icon: string;
  color: string;
  bgColor: string;
}

export interface CountryRule {
  flag: string;
  standardHours: number;
  overtimeThreshold: number;
  lateGrace: number;
  geofenceRadius: number;
  annualLeave: number;
  maxOvertime: number;
  payrollCycle: string;
  currency: string;
  framework: string;
  accent: string;
}

export interface StageRecord {
  stage: ApprovalStage;
  by: string;
  at: string;
}

export interface AttendanceLog {
  id: string;
  name: string;
  initials: string;
  department: string;
  type: LogType;
  date: string;
  submittedAt: string;
  currentStage: ApprovalStage | 'Approved';
  stageHistory: StageRecord[];
  description: string;
  hours?: number;
  isRejected: boolean;
  rejectStage?: ApprovalStage;
  rejectReason?: string;
  rejectBy?: string;
  priority?: 'low' | 'medium' | 'high';
  attachmentCount?: number;
}

export interface TimesheetEntry {
  id: string;
  name: string;
  dept: string;
  designation: string;
  clockIn: string;
  clockOut: string;
  hours: number;
  breakMinutes?: number;
  status: 'Normal' | 'Late' | 'Absent' | 'Overtime' | 'Half Day';
  history: string;
  punchMethod?: PunchMethod;
  gpsVerified?: boolean;
  biometricVerified?: boolean;
  fraudScore?: number;
}

// ─── Design System v3 ─────────────────────────────────────────────────────────
export const DS = {
  // ─ Core background layers (darkest → elevated) ───────────────────────────
  void: '#F5F3EE',  // theme.ts light bg
  obsidian: '#F5F3EE',  // root background
  abyss: '#FFFFFF',  // card background
  night: '#FAF8F5',  // section background
  steel: '#F0EDE6',  // elevated sections
  grid: '#F2EFE8',  // panel accents
  wire: '#D8D2C8',  // dividers / borders
  fence: '#C8BFAF',  // outline accents

  // ─ Text hierarchy ─────────────────────────────────────────────────────────
  white: '#FFFFFF',
  ghost: '#1A1815',
  cloud: '#2D2924',
  silver: '#4A4540',
  smoke: '#6C655B',
  fog: '#8B8578',
  dim: '#E3DED5',

  // ─ Brand accent system ────────────────────────────────────────────────────
  gold: '#C9A227',
  goldBrt: '#F2CC50',
  goldDim: '#6B5412',
  phosphor: '#059669',
  phosphBrt: '#047857',
  phosphDim: '#8CCFB8',
  ruby: '#DC2626',
  rubyBrt: '#EF4444',
  rubyDim: '#F1A3A3',
  cobalt: '#2563EB',
  cobaltBrt: '#3B82F6',
  amber: '#D97706',
  amberBrt: '#F59E0B',
  violet: '#7C3AED',
  teal: '#0891B2',
  tealBrt: '#06B6D4',
  coral: '#F97316',

  // ─ Semantic translucent backgrounds ──────────────────────────────────────
  goldBg: '#C9A2270A',
  goldBg2: '#C9A2271C',
  phosphBg: '#0596690F',
  phosphBg2: '#05966924',
  rubyBg: '#DC26260F',
  rubyBg2: '#DC262624',
  cobaltBg: '#2563EB0F',
  cobaltBg2: '#2563EB24',
  amberBg: '#D977060F',
  amberBg2: '#D9770624',
  violetBg: '#7C3AED0F',
  violetBg2: '#7C3AED24',
  tealBg: '#0891B20F',
  tealBg2: '#0891B224',

  // ─ Typography scale (pt) ─────────────────────────────────────────────────
  xxxs: 7,
  xxs: 9,
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 26,
  xxxl: 32,
  h1: 40,
  h0: 54,

  // ─ Spacing units (raw numbers for explicit side padding) ─────────────────
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,

  // ─ Animation durations ───────────────────────────────────────────────────
  fast: 80,
  normal: 180,
  slow: 320,
  verySlow: 600,

  // ─ Platform monospace font ────────────────────────────────────────────────
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: '"Space Mono", "Courier New", monospace',
  }) as string,

  // ─ Platform display font ──────────────────────────────────────────────────
  display: Platform.select({
    ios: 'Helvetica Neue',
    android: 'sans-serif-condensed',
    default: '"Bebas Neue", "Oswald", system-ui, sans-serif',
  }) as string,
} as const;

// ─── Country Compliance Rules ─────────────────────────────────────────────────
export const COUNTRY_RULES: Record<string, CountryRule> = {
  Singapore: { flag: '🇸🇬', standardHours: 8, overtimeThreshold: 44, lateGrace: 15, geofenceRadius: 50, annualLeave: 14, maxOvertime: 72, payrollCycle: 'Monthly', currency: 'SGD', framework: 'MOM', accent: DS.cobalt },
  Bangladesh: { flag: '🇧🇩', standardHours: 8, overtimeThreshold: 48, lateGrace: 10, geofenceRadius: 80, annualLeave: 10, maxOvertime: 100, payrollCycle: 'Monthly', currency: 'BDT', framework: 'Labor Act 2006', accent: DS.phosphor },
  UK: { flag: '🇬🇧', standardHours: 8, overtimeThreshold: 40, lateGrace: 5, geofenceRadius: 50, annualLeave: 28, maxOvertime: 48, payrollCycle: 'Bi-Weekly', currency: 'GBP', framework: 'Working Time Regs', accent: DS.gold },
  USA: { flag: '🇺🇸', standardHours: 8, overtimeThreshold: 40, lateGrace: 10, geofenceRadius: 50, annualLeave: 10, maxOvertime: 60, payrollCycle: 'Bi-Weekly', currency: 'USD', framework: 'FLSA', accent: DS.amber },
  Malaysia: { flag: '🇲🇾', standardHours: 8, overtimeThreshold: 48, lateGrace: 15, geofenceRadius: 60, annualLeave: 12, maxOvertime: 104, payrollCycle: 'Monthly', currency: 'MYR', framework: 'Employment Act', accent: DS.ruby },
};

// ─── Rich Mock Data (60 Employees) ───────────────────────────────────────────
const NAMES = [
  'Lim Wei Ming', 'Sarah Tan', 'Ahmad Fadzil', 'Priya Nair', 'Jason Wong',
  'Raj Kumar', 'Daniel Woo', 'Nurul Asyikin', 'Ahmed Hassan', 'Maria Jose',
  'Kevin Ong', 'Jessica Liu', 'Muhammad Iqbal', 'Anita Sharma', 'David Chong',
  "James O'Brien", 'Fatima Al-Zahra', 'Ravi Krishnan', 'Sophie Chen', 'Omar Abdullah',
];
const DEPTS = ['Engineering', 'Finance', 'Operations', 'IT', 'HR', 'HSE', 'Construction', 'Procurement', 'Marketing', 'Legal'];
const DESIGS = ['Site Engineer', 'Project Manager', 'Foreman', 'Safety Officer', 'HR Executive', 'IT Lead', 'Analyst', 'Site Supervisor', 'Senior Engineer', 'Junior Engineer', 'Finance Manager', 'Legal Counsel', 'Procurement Executive', 'Marketing Lead', 'HSE Officer'];
const STATUSES: EmployeeStatus[] = ['Present', 'Late', 'Absent', 'Overtime', 'WFH', 'Half Day', 'On Leave', 'Present', 'Present', 'Present'];
const PROJECTS = ['Marina Bay MRT', 'Tuas Industrial Zone', 'Changi Airport T5', 'Woodlands Hub', 'Jurong Island Complex', 'One-North Innovation', 'Punggol Digital District'];
const BRANCHES = ['HQ – Jurong East', 'West Branch – Tuas', 'CBD Office – Raffles', 'North Branch – Woodlands', 'East Office – Tampines', 'Remote – Client Site'];
const COMPANIES = ['SP Group Pte Ltd', 'SingPower Holdings', 'Teknik Jaya Sdn Bhd'];
const PUNCH_METHODS: PunchMethod[] = ['GPS', 'Biometric', 'Face ID', 'GPS', 'Biometric'];
const SHIFT_PATTERNS: ShiftPattern[] = ['Standard', 'Flexi', 'Rotating', 'Standard', 'Standard'];
const CONTRACT_TYPES: ContractType[] = ['Full-Time', 'Full-Time', 'Contract', 'Full-Time', 'Probation', 'Part-Time', 'Intern'];
const COUNTRIES = ['Singapore', 'Singapore', 'Singapore', 'Bangladesh', 'UK', 'Singapore', 'Malaysia'];

export const MOCK_EMPLOYEES: Employee[] = Array.from({ length: 60 }, (_, i) => {
  const status = STATUSES[i % STATUSES.length];
  const isPresent = status !== 'Absent' && status !== 'On Leave';
  const biometricScore = Math.floor(70 + Math.random() * 30);
  const fraudScore = status === 'WFH' ? Math.floor(Math.random() * 35) : Math.floor(Math.random() * 20);
  const country = COUNTRIES[i % COUNTRIES.length];
  const hourIn = 7 + (i % 3);
  const minIn = (i * 7) % 60;

  return {
    id: `EMP-${String(i + 1001).padStart(4, '0')}`,
    name: NAMES[i % NAMES.length],
    department: DEPTS[i % DEPTS.length],
    designation: DESIGS[i % DESIGS.length],
    country,
    company: COMPANIES[i % COMPANIES.length],
    sisterCompany: i % 3 === 0 ? 'SingPower Holdings' : 'SP Infrastructure',
    branch: BRANCHES[i % BRANCHES.length],
    project: PROJECTS[i % PROJECTS.length],
    status,
    clockIn: isPresent ? `${String(hourIn).padStart(2, '0')}:${String(minIn).padStart(2, '0')}` : null,
    clockOut: status === 'Overtime' ? `${18 + (i % 3)}:${String((i * 11) % 60).padStart(2, '0')}` : null,
    location: 'Singapore HQ',
    gpsAccuracy: Math.floor(Math.random() * 14) + 2,
    deviceId: `DEV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    ipAddress: `10.${Math.floor(i / 30) + 1}.${Math.floor(i / 10) + 1}.${10 + (i % 40)}`,
    shiftHours: 8 + (i % 3),
    overtimeHours: status === 'Overtime' ? (i % 3) + 1 : 0,
    biometricScore,
    biometricStatus: biometricScore > 85 ? 'Verified' : biometricScore > 60 ? 'Unverified' : 'Failed',
    contractType: CONTRACT_TYPES[i % CONTRACT_TYPES.length],
    shiftPattern: SHIFT_PATTERNS[i % SHIFT_PATTERNS.length],
    punchMethod: PUNCH_METHODS[i % PUNCH_METHODS.length],
    fraudScore,
    weeklyHours: isPresent ? 32 + (i % 12) : 0,
    monthlyAbsences: i % 7 === 0 ? 2 : i % 5 === 0 ? 1 : 0,
    attendanceRate: 100 - (i % 7 === 0 ? 18 : i % 5 === 0 ? 8 : i % 3 === 0 ? 4 : 0),
    onLeave: status === 'On Leave',
  };
});

export const MOCK_LOGS: AttendanceLog[] = [
  {
    id: 'ATL-001', name: 'Lim Wei Ming', initials: 'LW', department: 'Engineering',
    type: 'Manual Adjustment', date: '2025-05-06', submittedAt: '09:12 AM',
    currentStage: 'Supervisor', stageHistory: [],
    description: 'Biometric scanner failed on 5 May. Entry confirmed by security CCTV footage at Gate 3. IT has raised a service ticket for the device.',
    hours: 8.5, isRejected: false, priority: 'medium', attachmentCount: 2,
  },
  {
    id: 'ATL-002', name: 'Raj Kumar', initials: 'RK', department: 'Site Operations',
    type: 'Overtime', date: '2025-05-05', submittedAt: '06:45 PM',
    currentStage: 'Manager',
    stageHistory: [{ stage: 'Supervisor', by: 'SUPERVISOR', at: '2025-05-05 · 07:00 PM' }],
    description: 'Worked 11.5 hrs on critical site milestone delivery. Manager authorised on-site verbally. Completion certificate attached.',
    hours: 11.5, isRejected: false, priority: 'high', attachmentCount: 1,
  },
  {
    id: 'ATL-003', name: "James O'Brien", initials: 'JO', department: 'Client Relations',
    type: 'Leave', date: '2025-05-04', submittedAt: '08:00 AM',
    currentStage: 'ClientHR',
    stageHistory: [
      { stage: 'Supervisor', by: 'SUPERVISOR', at: '2025-05-04 · 09:00 AM' },
      { stage: 'Manager', by: 'MANAGER', at: '2025-05-04 · 11:30 AM' },
    ],
    description: 'Medical leave 5–7 May. MC submitted from Gleneagles Hospital. Diagnosis: Acute Gastroenteritis.',
    isRejected: false, priority: 'low', attachmentCount: 3,
  },
  {
    id: 'ATL-004', name: 'Ahmed Hassan', initials: 'AH', department: 'Logistics',
    type: 'Late Excuse', date: '2025-05-06', submittedAt: '10:30 AM',
    currentStage: 'Supervisor', stageHistory: [],
    description: 'Traffic congestion on CTE due to accident. Arrived 45 min late. No prior notification sent.',
    isRejected: true, rejectStage: 'Supervisor',
    rejectReason: 'Pattern of repeated lateness without prior notice. This is the 4th incident in 30 days.', rejectBy: 'SUPERVISOR',
    priority: 'high',
  },
  {
    id: 'ATL-005', name: 'Priya Nair', initials: 'PN', department: 'Finance',
    type: 'Overtime', date: '2025-05-07', submittedAt: '07:00 PM',
    currentStage: 'Approved',
    stageHistory: [
      { stage: 'Supervisor', by: 'SUPERVISOR', at: '2025-05-07 · 07:30 PM' },
      { stage: 'Manager', by: 'MANAGER', at: '2025-05-07 · 08:00 PM' },
      { stage: 'ClientHR', by: 'CLIENTHR', at: '2025-05-07 · 08:30 PM' },
    ],
    description: 'Month-end closing procedures required extended working hours. All reconciliation completed by 7PM.',
    hours: 10, isRejected: false, priority: 'medium', attachmentCount: 0,
  },
  {
    id: 'ATL-006', name: 'Daniel Woo', initials: 'DW', department: 'IT',
    type: 'Manual Adjustment', date: '2025-05-03', submittedAt: '02:15 PM',
    currentStage: 'Manager',
    stageHistory: [{ stage: 'Supervisor', by: 'SUPERVISOR', at: '2025-05-03 · 03:00 PM' }],
    description: 'VPN check-in system outage on 3 May from 08:00–10:30. Remote work confirmed by team lead. Logs attached.',
    hours: 8, isRejected: false, priority: 'low', attachmentCount: 2,
  },
  {
    id: 'ATL-007', name: 'Nurul Asyikin', initials: 'NA', department: 'HR',
    type: 'Early Departure', date: '2025-05-08', submittedAt: '03:30 PM',
    currentStage: 'Supervisor', stageHistory: [],
    description: 'Family emergency required immediate departure at 3:30 PM. Prior verbal approval from supervisor.',
    hours: 7, isRejected: false, priority: 'medium', attachmentCount: 0,
  },
];

export const MOCK_TIMESHEET: TimesheetEntry[] = [
  { id: 'EMP-1001', name: 'Lim Wei Ming', dept: 'Engineering', designation: 'Senior Engineer', clockIn: '08:05', clockOut: '17:10', hours: 9.08, breakMinutes: 60, status: 'Normal', history: '0 Late, 0 Absent', punchMethod: 'Biometric', gpsVerified: true, biometricVerified: true, fraudScore: 5 },
  { id: 'EMP-1002', name: 'Sarah Tan', dept: 'Operations', designation: 'Ops Manager', clockIn: '09:35', clockOut: '17:00', hours: 7.41, breakMinutes: 30, status: 'Late', history: '3 Late, 1 Absent', punchMethod: 'GPS', gpsVerified: true, biometricVerified: false, fraudScore: 12 },
  { id: 'EMP-1003', name: 'Ahmad Fadzil', dept: 'HSE', designation: 'HSE Officer', clockIn: '--', clockOut: '--', hours: 0, status: 'Absent', history: '1 Late, 2 Absent', punchMethod: 'GPS', gpsVerified: false, biometricVerified: false, fraudScore: 0 },
  { id: 'EMP-1004', name: 'Priya Nair', dept: 'Finance', designation: 'Finance Analyst', clockIn: '08:02', clockOut: '12:00', hours: 3.96, breakMinutes: 0, status: 'Half Day', history: '0 Late, 0 Absent', punchMethod: 'Face ID', gpsVerified: true, biometricVerified: true, fraudScore: 3 },
  { id: 'EMP-1005', name: 'Kevin Ong', dept: 'IT', designation: 'IT Lead', clockIn: '07:50', clockOut: '19:20', hours: 11.5, breakMinutes: 45, status: 'Overtime', history: '0 Late, 0 Absent', punchMethod: 'Biometric', gpsVerified: true, biometricVerified: true, fraudScore: 0 },
  { id: 'EMP-2001', name: 'Raj Kumar', dept: 'Construction', designation: 'Site Supervisor', clockIn: '07:50', clockOut: '19:20', hours: 11.5, breakMinutes: 30, status: 'Overtime', history: '2 Late, 0 Absent', punchMethod: 'GPS', gpsVerified: true, biometricVerified: false, fraudScore: 18 },
  { id: 'EMP-2002', name: 'Anita Sharma', dept: 'HR', designation: 'HR Executive', clockIn: '09:00', clockOut: '18:00', hours: 9.0, breakMinutes: 60, status: 'Normal', history: '0 Late, 0 Absent', punchMethod: 'Biometric', gpsVerified: true, biometricVerified: true, fraudScore: 2 },
  { id: 'EMP-2003', name: 'David Chong', dept: 'Engineering', designation: 'Junior Engineer', clockIn: '08:10', clockOut: '17:05', hours: 8.92, breakMinutes: 60, status: 'Normal', history: '1 Late, 0 Absent', punchMethod: 'Face ID', gpsVerified: true, biometricVerified: true, fraudScore: 7 },
  { id: 'EMP-2004', name: 'Maria Jose', dept: 'Marketing', designation: 'Marketing Lead', clockIn: '--', clockOut: '--', hours: 0, status: 'Absent', history: '0 Late, 3 Absent', punchMethod: 'GPS', gpsVerified: false, biometricVerified: false, fraudScore: 0 },
  { id: 'EMP-2005', name: 'Hassan Ali', dept: 'Procurement', designation: 'Procurement Exec', clockIn: '09:55', clockOut: '17:30', hours: 7.58, breakMinutes: 45, status: 'Late', history: '5 Late, 1 Absent', punchMethod: 'PIN', gpsVerified: true, biometricVerified: false, fraudScore: 30 },
  { id: 'EMP-3001', name: 'Nurul Asyikin', dept: 'Engineering', designation: 'Senior Engineer', clockIn: '08:00', clockOut: '17:00', hours: 9.0, breakMinutes: 60, status: 'Normal', history: '0 Late, 0 Absent', punchMethod: 'Biometric', gpsVerified: true, biometricVerified: true, fraudScore: 4 },
  { id: 'EMP-3002', name: 'Jason Wong', dept: 'IT', designation: 'IT Lead', clockIn: '08:30', clockOut: '20:00', hours: 11.5, breakMinutes: 45, status: 'Overtime', history: '0 Late, 0 Absent', punchMethod: 'GPS', gpsVerified: true, biometricVerified: true, fraudScore: 8 },
  { id: 'EMP-3003', name: 'Sophie Chen', dept: 'Legal', designation: 'Legal Counsel', clockIn: '09:15', clockOut: '18:30', hours: 9.25, breakMinutes: 60, status: 'Normal', history: '0 Late, 0 Absent', punchMethod: 'Face ID', gpsVerified: true, biometricVerified: true, fraudScore: 1 },
  { id: 'EMP-3004', name: 'Omar Abdullah', dept: 'Construction', designation: 'Foreman', clockIn: '07:00', clockOut: '16:00', hours: 9.0, breakMinutes: 60, status: 'Normal', history: '2 Late, 0 Absent', punchMethod: 'GPS', gpsVerified: true, biometricVerified: false, fraudScore: 15 },
  { id: 'EMP-3005', name: 'Muhammad Iqbal', dept: 'HSE', designation: 'Safety Officer', clockIn: '07:45', clockOut: '17:00', hours: 9.25, breakMinutes: 60, status: 'Normal', history: '0 Late, 0 Absent', punchMethod: 'Biometric', gpsVerified: true, biometricVerified: true, fraudScore: 3 },
];
