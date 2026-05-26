import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';
import { usePortalStore } from '@portal/context/PortalState';
import { BP, useBreakpoint } from '@portal/components/ui/DesignSystem';

type RecruitmentTab = 'recruitment' | 'job_post' | 'applicants' | 'interview_flow' | 'onboarding';
type JobStatus = 'Draft' | 'Open' | 'Screening' | 'Interviewing' | 'Closed';
type ApplicantStage = 'Applied' | 'AI Screen' | 'Shortlisted' | 'Interview' | 'Offer' | 'Rejected';
type UserRole = 'HR' | 'Manager' | 'Director' | 'Admin';
type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';
type InterviewMode = 'Video' | 'On-site' | 'Phone';
type InterviewStatus = 'Scheduled' | 'Pending' | 'Completed' | 'Cancelled';
type OnboardingStatus = 'Pending' | 'Ready' | 'Done';

interface SelectOption {
  value: string;
  text: string;
  meta?: string;
  currency?: string;
  salaryMin?: number;
  salaryMax?: number;
}

interface ApprovalEntry {
  role: UserRole;
  status: ApprovalStatus;
  note: string;
  timestamp: string;
}

interface StageHistoryEntry {
  stage: ApplicantStage;
  by: UserRole;
  note: string;
  timestamp: string;
}

interface JobRequisition {
  id: string;
  designation: string;
  department: string;
  serialNo: string;
  jobType: string;
  country: string;
  currency: string;
  experience: string;
  salaryMin: number;
  salaryMax: number;
  company: string;
  sisterCompany: string;
  branch: string;
  project: string;
  projectLocation: string;
  status: JobStatus;
  openings: number;
  description: string;
  requirements: string[];
  publishedAt?: string;
}

interface Candidate {
  id: string;
  name: string;
  email: string;
  targetRole: string;
  experienceYears: number;
  country: string;
  currentCompany: string;
  stage: ApplicantStage;
  score: number;
  salaryExpectation: string;
  source: string;
  strengths: string[];
  concerns: string[];
  cvSummary: string;
  appliedAt: string;
  stageHistory: StageHistoryEntry[];
  approvals: ApprovalEntry[];
  rejectionReason?: string;
  offerDetails?: string;
}

interface InterviewSlot {
  id: string;
  candidateId: string;
  candidateName: string;
  panel: string;
  mode: InterviewMode;
  date: string;
  time: string;
  status: InterviewStatus;
  feedback?: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  scheduledBy: UserRole;
}

interface OnboardingTask {
  id: string;
  owner: string;
  task: string;
  due: string;
  status: OnboardingStatus;
  completedAt?: string;
  completedBy?: string;
  candidateId?: string;
}

// ─── Role-based permissions ───────────────────────────────────────────────────
const ROLE_PERMISSIONS: Record<UserRole, {
  canPublishJob: boolean;
  canShortlist: boolean;
  canScheduleInterview: boolean;
  canMakeOffer: boolean;
  canReject: boolean;
  canOnboard: boolean;
  canViewAll: boolean;
  label: string;
  color: string;
}> = {
  HR: { canPublishJob: true, canShortlist: true, canScheduleInterview: true, canMakeOffer: false, canReject: true, canOnboard: true, canViewAll: true, label: 'HR Officer', color: '#3B82F6' },
  Manager: { canPublishJob: false, canShortlist: true, canScheduleInterview: true, canMakeOffer: true, canReject: true, canOnboard: false, canViewAll: true, label: 'Hiring Manager', color: '#F59E0B' },
  Director: { canPublishJob: true, canShortlist: true, canScheduleInterview: true, canMakeOffer: true, canReject: true, canOnboard: true, canViewAll: true, label: 'Director', color: '#8B5CF6' },
  Admin: { canPublishJob: true, canShortlist: true, canScheduleInterview: true, canMakeOffer: true, canReject: true, canOnboard: true, canViewAll: true, label: 'System Admin', color: '#10B981' },
};

// ─── Static Data ──────────────────────────────────────────────────────────────
const DESIGNATION_OPTIONS: SelectOption[] = [
  { value: 'SITE_ENGINEER', text: 'Site Engineer', meta: 'Construction delivery lead' },
  { value: 'SAFETY_OFFICER', text: 'Safety Officer', meta: 'HSE and WSH compliance' },
  { value: 'PROJECT_COORDINATOR', text: 'Project Coordinator', meta: 'Documentation and reporting' },
  { value: 'PROJECT_MANAGER', text: 'Project Manager', meta: 'End-to-end project ownership' },
  { value: 'QUANTITY_SURVEYOR', text: 'Quantity Surveyor', meta: 'Cost and contract management' },
  { value: 'STRUCTURAL_ENGINEER', text: 'Structural Engineer', meta: 'Structural design and review' },
  { value: 'MEP_ENGINEER', text: 'MEP Engineer', meta: 'Mechanical, electrical, plumbing' },
  { value: 'SITE_SUPERVISOR', text: 'Site Supervisor', meta: 'On-site daily supervision' },
  { value: 'HR_EXECUTIVE', text: 'HR Executive', meta: 'Human resources operations' },
  { value: 'FINANCE_ANALYST', text: 'Finance Analyst', meta: 'Financial reporting and analysis' },
  { value: 'PROCUREMENT_OFFICER', text: 'Procurement Officer', meta: 'Vendor and supply chain' },
  { value: 'IT_ENGINEER', text: 'IT Engineer', meta: 'Systems and infrastructure' },
];

const DEPARTMENT_OPTIONS: SelectOption[] = [
  { value: 'CONSTRUCTION', text: 'Construction Division', meta: 'Site delivery and execution' },
  { value: 'HSE', text: 'Health, Safety & Environment', meta: 'Compliance and risk management' },
  { value: 'PROJECT_MGMT', text: 'Project Management', meta: 'Planning and delivery oversight' },
  { value: 'ENGINEERING', text: 'Engineering', meta: 'Technical design and review' },
  { value: 'QUANTITY_SURVEY', text: 'Quantity Surveying', meta: 'Cost control and contracts' },
  { value: 'HR', text: 'Human Resources', meta: 'Talent and people operations' },
  { value: 'FINANCE', text: 'Finance & Accounts', meta: 'Financial management' },
  { value: 'PROCUREMENT', text: 'Procurement & Supply Chain', meta: 'Vendor and materials' },
  { value: 'IT', text: 'Information Technology', meta: 'Systems and digital infrastructure' },
  { value: 'ADMIN', text: 'Administration', meta: 'Office and facilities support' },
];

const JOB_TYPE_OPTIONS: SelectOption[] = [
  { value: 'FULL_TIME', text: 'Full-Time', meta: 'Permanent monthly payroll' },
  { value: 'CONTRACT', text: 'Contract', meta: 'Fixed project duration' },
  { value: 'PART_TIME', text: 'Part-Time', meta: 'Reduced weekly schedule' },
  { value: 'PROBATION', text: 'Probation', meta: 'Trial employment period' },
];

const EXPERIENCE_OPTIONS: SelectOption[] = [
  { value: 'EXP_1_3', text: '1-3 yrs', meta: 'Junior site support' },
  { value: 'EXP_3_5', text: '3-5 yrs', meta: 'Preferred Site Engineer band' },
  { value: 'EXP_5_8', text: '5-8 yrs', meta: 'Senior delivery profile' },
  { value: 'EXP_8_PLUS', text: '8+ yrs', meta: 'Lead or project manager track' },
];

const SALARY_RANGE_OPTIONS: SelectOption[] = [
  { value: 'SGD_3500_5000', text: 'SGD 3,500 – 5,000', currency: 'SGD', salaryMin: 3500, salaryMax: 5000, meta: 'Coordinator / junior band' },
  { value: 'SGD_4500_6500', text: 'SGD 4,500 – 6,500', currency: 'SGD', salaryMin: 4500, salaryMax: 6500, meta: 'Site Engineer approved band' },
  { value: 'SGD_6000_8500', text: 'SGD 6,000 – 8,500', currency: 'SGD', salaryMin: 6000, salaryMax: 8500, meta: 'Senior engineer band' },
  { value: 'BDT_120000_180000', text: 'BDT 120,000 – 180,000', currency: 'BDT', salaryMin: 120000, salaryMax: 180000, meta: 'Bangladesh equivalent band' },
];

const COUNTRY_OPTIONS: SelectOption[] = [
  { value: 'SG', text: 'Singapore', currency: 'SGD', meta: 'BCA / MOM' },
  { value: 'BD', text: 'Bangladesh', currency: 'BDT', meta: 'Labor Act 2006' },
  { value: 'MY', text: 'Malaysia', currency: 'MYR', meta: 'Employment Act' },
  { value: 'GB', text: 'United Kingdom', currency: 'GBP', meta: 'UK Working Time' },
];

const CURRENCY_OPTIONS: SelectOption[] = [
  { value: 'SGD', text: 'SGD – Singapore Dollar', meta: 'Singapore payroll' },
  { value: 'BDT', text: 'BDT – Bangladeshi Taka', meta: 'Bangladesh payroll' },
  { value: 'MYR', text: 'MYR – Malaysian Ringgit', meta: 'Malaysia payroll' },
  { value: 'GBP', text: 'GBP – Pound Sterling', meta: 'UK payroll' },
];

const COMPANY_OPTIONS: SelectOption[] = [
  { value: 'SP_GROUP', text: 'SP Group Pte Ltd', meta: 'Parent company' },
  { value: 'BUILDMAX', text: 'BuildMax Engineering Pte Ltd', meta: 'Construction employer' },
  { value: 'NEXUS_INFRA', text: 'Nexus Infrastructure Pte Ltd', meta: 'Infrastructure delivery' },
];

const SISTER_COMPANY_OPTIONS: SelectOption[] = [
  { value: 'SP_INFRA', text: 'SP Infrastructure', meta: 'Civil and infra projects' },
  { value: 'SP_PROJECTS', text: 'SP Projects', meta: 'Project management arm' },
  { value: 'SP_FACILITIES', text: 'SP Facilities', meta: 'Facilities operations' },
];

const BRANCH_OPTIONS: SelectOption[] = [
  { value: 'SG_HQ', text: 'Singapore HQ', meta: 'Corporate office' },
  { value: 'JURONG_SITE', text: 'Jurong Site Office', meta: 'West region site base' },
  { value: 'CHANGI_PROJECT', text: 'Changi Project Office', meta: 'Airport project base' },
  { value: 'TUAS_BRANCH', text: 'Tuas Branch', meta: 'Industrial project base' },
];

const PROJECT_OPTIONS: SelectOption[] = [
  { value: 'MB_CIVIL', text: 'Marina Bay Civil Works', meta: 'Downtown construction package' },
  { value: 'CAT5', text: 'Changi Airport T5', meta: 'Airport expansion package' },
  { value: 'TUAS_EXT', text: 'Tuas Industrial Extension', meta: 'Industrial extension works' },
  { value: 'WOODLANDS_HUB', text: 'Woodlands Hub', meta: 'North hub redevelopment' },
];

const PROJECT_LOCATION_OPTIONS: SelectOption[] = [
  { value: 'MB_SITE_A', text: 'Marina Bay Site A – Singapore', meta: 'Primary deployment location' },
  { value: 'JURONG_ZONE_3', text: 'Jurong Zone 3 – Singapore', meta: 'Site office and staging area' },
  { value: 'CHANGI_T5_ZONE_B', text: 'Changi T5 Zone B – Singapore', meta: 'Airport-side construction area' },
  { value: 'TUAS_PLOT_18', text: 'Tuas Plot 18 – Singapore', meta: 'Industrial extension location' },
];

const SITE_ENGINEER_JOB: JobRequisition = {
  id: 'REQ-2026-001', designation: 'Site Engineer', department: 'Construction Division',
  serialNo: '001', jobType: 'Full-Time', country: 'Singapore', currency: 'SGD',
  experience: '3-5 yrs', salaryMin: 4500, salaryMax: 6500,
  company: 'BuildMax Engineering Pte Ltd', sisterCompany: 'SP Infrastructure',
  branch: 'Jurong Site Office', project: 'Marina Bay Civil Works',
  projectLocation: 'Marina Bay Site A – Singapore', status: 'Open', openings: 2,
  description: 'Lead on-site construction activities, coordinate subcontractors, manage safety protocols, and ensure project delivery to BCA standards and client specifications.',
  requirements: ['3-5 years site engineering experience', 'Construction site coordination', 'Subcontractor management', 'Safety protocol ownership', 'BCA standards compliance', 'Project delivery reporting'],
  publishedAt: '2026-05-01 09:00',
};

const INITIAL_JOBS: JobRequisition[] = [
  SITE_ENGINEER_JOB,
  { ...SITE_ENGINEER_JOB, id: 'REQ-2026-002', serialNo: '002', designation: 'Safety Officer', department: 'Health, Safety & Environment', experience: '4-6 yrs', salaryMin: 4200, salaryMax: 5800, status: 'Interviewing', openings: 1, publishedAt: '2026-05-03 10:00', description: 'Own HSE inspections, toolbox meetings, risk controls, incident logs, and statutory site safety reporting.', requirements: ['WSH coordination', 'Risk assessment', 'Incident reporting', 'Toolbox briefings'] },
  { ...SITE_ENGINEER_JOB, id: 'REQ-2026-003', serialNo: '003', designation: 'Project Coordinator', department: 'Project Management', experience: '2-4 yrs', salaryMin: 3600, salaryMax: 5000, project: 'Changi Airport T5', projectLocation: 'Changi T5 Zone B – Singapore', status: 'Draft', openings: 1, publishedAt: undefined, description: 'Coordinate documentation, daily progress reports, material requests, client minutes, and task follow-up.', requirements: ['Document control', 'Progress reporting', 'Material tracking', 'Client coordination'] },
];

const mkHistory = (stage: ApplicantStage, by: UserRole, note: string, ts: string): StageHistoryEntry => ({ stage, by, note, timestamp: ts });
const mkApproval = (role: UserRole, status: ApprovalStatus, note: string, ts: string): ApprovalEntry => ({ role, status, note, timestamp: ts });

const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'CV-1001', name: 'Lim Wei Ming', email: 'wei.ming@example.sg', targetRole: 'Site Engineer',
    experienceYears: 4, country: 'Singapore', currentCompany: 'UrbanBuild Pte Ltd',
    stage: 'Shortlisted', score: 92, salaryExpectation: 'SGD 5,800', source: 'LinkedIn',
    strengths: ['BCA submissions', 'Subcontractor coordination', 'Site safety walks'],
    concerns: ['Notice period 45 days'],
    cvSummary: '4 years as Site Engineer on mixed-use projects with BCA inspection preparation and subcontractor coordination.',
    appliedAt: '2026-05-05 14:22',
    stageHistory: [
      mkHistory('Applied', 'HR', 'Application received via LinkedIn', '2026-05-05 14:22'),
      mkHistory('AI Screen', 'HR', 'AI score 92 — auto-advanced', '2026-05-05 14:22'),
      mkHistory('Shortlisted', 'HR', 'Strong BCA profile, shortlisted for interview', '2026-05-06 09:10'),
    ],
    approvals: [mkApproval('HR', 'Approved', 'Meets all criteria', '2026-05-06 09:10')],
  },
  {
    id: 'CV-1002', name: 'Nur Aisyah Rahman', email: 'aisyah.rahman@example.sg', targetRole: 'Site Engineer',
    experienceYears: 5, country: 'Singapore', currentCompany: 'Northline Construction',
    stage: 'Interview', score: 88, salaryExpectation: 'SGD 6,200', source: 'Agency',
    strengths: ['Daily site planning', 'Safety permits', 'Client reporting'],
    concerns: ['Salary near upper range'],
    cvSummary: '5 years construction delivery with strong daily coordination, permit-to-work process, and client reporting.',
    appliedAt: '2026-05-06 10:00',
    stageHistory: [
      mkHistory('Applied', 'HR', 'Agency submission', '2026-05-06 10:00'),
      mkHistory('AI Screen', 'HR', 'AI score 88', '2026-05-06 10:00'),
      mkHistory('Shortlisted', 'Manager', 'Approved for interview round', '2026-05-07 11:00'),
      mkHistory('Interview', 'Manager', 'Interview scheduled', '2026-05-08 09:00'),
    ],
    approvals: [
      mkApproval('HR', 'Approved', 'Good profile', '2026-05-07 10:00'),
      mkApproval('Manager', 'Approved', 'Proceed to interview', '2026-05-07 11:00'),
    ],
  },
  {
    id: 'CV-1003', name: 'Rafiq Hasan', email: 'rafiq.hasan@example.com', targetRole: 'Site Engineer',
    experienceYears: 2, country: 'Bangladesh', currentCompany: 'Delta Builders',
    stage: 'AI Screen', score: 62, salaryExpectation: 'SGD 4,300', source: 'Career Site',
    strengths: ['Civil site exposure', 'AutoCAD coordination'],
    concerns: ['Below required 3 years', 'No direct BCA project reference'],
    cvSummary: '2 years civil construction experience with site measurements and drawing coordination.',
    appliedAt: '2026-05-07 08:45',
    stageHistory: [
      mkHistory('Applied', 'HR', 'Career site application', '2026-05-07 08:45'),
      mkHistory('AI Screen', 'HR', 'AI score 62 — needs HR review', '2026-05-07 08:45'),
    ],
    approvals: [],
  },
  {
    id: 'CV-1004', name: 'Chloe Tan', email: 'chloe.tan@example.sg', targetRole: 'Safety Officer',
    experienceYears: 6, country: 'Singapore', currentCompany: 'Prime Works',
    stage: 'Applied', score: 76, salaryExpectation: 'SGD 5,500', source: 'Referral',
    strengths: ['WSH inspections', 'Incident reporting'],
    concerns: ['Different target role'],
    cvSummary: 'Safety-focused construction profile with strong inspection and incident reporting background.',
    appliedAt: '2026-05-08 13:00',
    stageHistory: [mkHistory('Applied', 'HR', 'Referral application received', '2026-05-08 13:00')],
    approvals: [],
  },
];

const INITIAL_INTERVIEWS: InterviewSlot[] = [
  { id: 'INT-301', candidateId: 'CV-1002', candidateName: 'Nur Aisyah Rahman', panel: 'Construction Manager + HR', mode: 'On-site', date: '2026-05-20', time: '10:00 AM', status: 'Scheduled', scheduledBy: 'HR' },
  { id: 'INT-302', candidateId: 'CV-1001', candidateName: 'Lim Wei Ming', panel: 'Project Director', mode: 'Video', date: '2026-05-21', time: '02:30 PM', status: 'Pending', scheduledBy: 'Manager' },
];

const INITIAL_ONBOARDING: OnboardingTask[] = [
  { id: 'ONB-01', owner: 'HR', task: 'Issue offer letter and collect acceptance', due: 'Day 0', status: 'Ready' },
  { id: 'ONB-02', owner: 'Admin', task: 'Prepare employment pass / right-to-work checklist', due: 'Day 1', status: 'Pending' },
  { id: 'ONB-03', owner: 'HSE', task: 'Assign site safety induction and PPE', due: 'Day 2', status: 'Pending' },
  { id: 'ONB-04', owner: 'Project', task: 'Assign project code, supervisor, and reporting cadence', due: 'Day 3', status: 'Pending' },
];

// ─── Stage config ─────────────────────────────────────────────────────────────
const STAGE_CONFIG: Record<ApplicantStage, { tone: string; icon: string }> = {
  'Applied': { tone: '#6B7280', icon: '○' },
  'AI Screen': { tone: '#8B5CF6', icon: '◈' },
  'Shortlisted': { tone: '#3B82F6', icon: '◉' },
  'Interview': { tone: '#F59E0B', icon: '◆' },
  'Offer': { tone: '#10B981', icon: '★' },
  'Rejected': { tone: '#EF4444', icon: '✕' },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatMoney(currency: string, value: number) {
  return `${currency} ${value.toLocaleString()}`;
}
function optionByText(options: SelectOption[], text: string): SelectOption {
  return options.find(o => o.text === text) || { value: text, text };
}
function optionByValue(options: SelectOption[], value: string): SelectOption {
  return options.find(o => o.value === value) || { value, text: value };
}
function salaryOptionFor(job: JobRequisition): SelectOption {
  return SALARY_RANGE_OPTIONS.find(o => o.currency === job.currency && o.salaryMin === job.salaryMin && o.salaryMax === job.salaryMax) || {
    value: `${job.currency}_${job.salaryMin}_${job.salaryMax}`,
    text: `${formatMoney(job.currency, job.salaryMin)} – ${formatMoney(job.currency, job.salaryMax)}`,
    currency: job.currency, salaryMin: job.salaryMin, salaryMax: job.salaryMax,
  };
}
function parseYears(text: string) {
  const m = text.match(/(\d+)\s*(?:\+)?\s*(?:years|year|yrs|yr)/i);
  return m ? Number(m[1]) : 0;
}
function scoreCv(cvText: string, job: JobRequisition) {
  const text = cvText.toLowerCase();
  const keywords = ['site engineer', 'construction', 'subcontractor', 'safety', 'bca', 'client', 'project delivery', 'site coordination', 'inspection', 'progress report'];
  const matched = keywords.filter(k => text.includes(k));
  const years = parseYears(cvText);
  const experienceScore = years >= 3 && years <= 5 ? 30 : years > 5 ? 24 : Math.max(0, years * 7);
  const keywordScore = Math.min(45, matched.length * 5);
  const salaryScore = text.includes('6500') || text.includes('6,500') ? 8 : 12;
  const complianceScore = text.includes('bca') || text.includes('safety') ? 13 : 6;
  const score = Math.min(100, Math.round(experienceScore + keywordScore + salaryScore + complianceScore));
  const strengths = matched.slice(0, 4).map(i => i.replace(/\b\w/g, c => c.toUpperCase()));
  if (years >= 3 && years <= 5) strengths.unshift(`${years} years matches required experience`);
  const concerns = [
    years < 3 ? 'Experience below the 3 year minimum' : '',
    years > 5 ? 'Experience may be senior for the salary band' : '',
    matched.includes('bca') ? '' : 'BCA experience not clearly stated',
    matched.includes('safety') ? '' : 'Safety protocol ownership not clearly stated',
  ].filter(Boolean);
  return {
    score, years,
    strengths: strengths.length ? strengths : ['General construction profile detected'],
    concerns: concerns.length ? concerns : ['No major matching gaps detected'],
    stage: score >= 82 ? 'Shortlisted' : score >= 65 ? 'AI Screen' : 'Applied',
    summary: cvText.trim().slice(0, 180) || `Candidate screened against ${job.designation}.`,
  };
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function Recruitment() {
  const { colors, typography, shadows, radiusSm, animationsEnabled } = usePortalTheme();
  const { activeTab } = usePortalStore();
  const { width } = useWindowDimensions();
  const isNarrow = width < 980;
  const isPhone = width < 640;

  // ── Active role switcher (simulates logged-in user role) ──
  const [activeRole, setActiveRole] = useState<UserRole>('HR');

  const [jobs, setJobs] = useState<JobRequisition[]>(INITIAL_JOBS);
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [interviews, setInterviews] = useState<InterviewSlot[]>(INITIAL_INTERVIEWS);
  const [onboardingTasks, setOnboardingTasks] = useState<OnboardingTask[]>(INITIAL_ONBOARDING);
  const [toast, setToast] = useState<{ msg: string; tone: string } | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: animationsEnabled ? 320 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [activeTab, animationsEnabled, fadeAnim]);

  const showToast = (msg: string, tone: string) => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 3000);
  };

  const now = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

  const currentTab = (['recruitment', 'job_post', 'applicants', 'interview_flow', 'onboarding'].includes(activeTab) ? activeTab : 'recruitment') as RecruitmentTab;
  const siteEngineerJob = jobs.find(j => j.designation === 'Site Engineer') || jobs[0];
  const openJobs = jobs.filter(j => j.status !== 'Closed').length;
  const avgScore = candidates.length ? Math.round(candidates.reduce((s, c) => s + c.score, 0) / candidates.length) : 0;
  const shortlisted = candidates.filter(c => ['Shortlisted', 'Interview', 'Offer'].includes(c.stage)).length;
  const perms = ROLE_PERMISSIONS[activeRole];

  // ── Publish job: Draft → Open ──────────────────────────────────────────────
  const publishJob = (job: JobRequisition) => {
    if (!perms.canPublishJob) { showToast('Your role cannot publish jobs', colors.ruby); return; }
    const newJob: JobRequisition = {
      ...job,
      id: `REQ-2026-${String(jobs.length + 1).padStart(3, '0')}`,
      status: 'Open',
      publishedAt: now(),
    };
    setJobs(prev => [newJob, ...prev]);
    showToast(`Job "${job.designation}" published — status: Open`, colors.emerald);
  };

  // ── Update job status ──────────────────────────────────────────────────────
  const updateJobStatus = (jobId: string, status: JobStatus) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status } : j));
    showToast(`Job status updated to ${status}`, colors.gold);
  };

  // ── Add candidate from CV (auto AI screen) ─────────────────────────────────
  const addCandidateFromCv = (payload: { name: string; email: string; cvText: string; salary: string }) => {
    const result = scoreCv(payload.cvText, siteEngineerJob);
    const ts = now();
    const newCandidate: Candidate = {
      id: `CV-${1000 + candidates.length + 1}`,
      name: payload.name || `Candidate ${candidates.length + 1}`,
      email: payload.email || 'pending@email.local',
      targetRole: siteEngineerJob.designation,
      experienceYears: result.years,
      country: siteEngineerJob.country,
      currentCompany: 'CV upload',
      stage: result.stage as ApplicantStage,
      score: result.score,
      salaryExpectation: payload.salary || `${siteEngineerJob.currency} TBD`,
      source: 'AI CV Screen',
      strengths: result.strengths,
      concerns: result.concerns,
      cvSummary: result.summary,
      appliedAt: ts,
      stageHistory: [
        mkHistory('Applied', 'HR', 'CV submitted', ts),
        ...(result.stage !== 'Applied' ? [mkHistory(result.stage as ApplicantStage, 'HR', `AI score ${result.score} — auto-advanced`, ts)] : []),
      ],
      approvals: [],
    };
    setCandidates(prev => [newCandidate, ...prev]);
    // Auto-update job status to Screening if it was Open
    setJobs(prev => prev.map(j => j.id === siteEngineerJob.id && j.status === 'Open' ? { ...j, status: 'Screening' } : j));
    showToast(`${newCandidate.name} added — AI Score: ${result.score} → ${result.stage}`, colors.sapphire);
  };

  // ── Move candidate stage with role-based approval ─────────────────────────
  const moveStage = (candidateId: string, toStage: ApplicantStage, note = '') => {
    const candidate = candidates.find(c => c.id === candidateId);
    if (!candidate) return;

    // Permission checks
    if (toStage === 'Shortlisted' && !perms.canShortlist) { showToast('Your role cannot shortlist candidates', colors.ruby); return; }
    if (toStage === 'Interview' && !perms.canScheduleInterview) { showToast('Your role cannot move to Interview', colors.ruby); return; }
    if (toStage === 'Offer' && !perms.canMakeOffer) { showToast('Only Manager or Director can make offers', colors.ruby); return; }
    if (toStage === 'Rejected' && !perms.canReject) { showToast('Your role cannot reject candidates', colors.ruby); return; }

    const ts = now();
    const entry = mkHistory(toStage, activeRole, note || `Moved to ${toStage} by ${ROLE_PERMISSIONS[activeRole].label}`, ts);
    const approval = mkApproval(activeRole, 'Approved', note || `${toStage} approved`, ts);

    setCandidates(prev => prev.map(c => c.id === candidateId ? {
      ...c,
      stage: toStage,
      stageHistory: [...c.stageHistory, entry],
      approvals: [...c.approvals, approval],
      rejectionReason: toStage === 'Rejected' ? (note || 'Not selected') : c.rejectionReason,
      offerDetails: toStage === 'Offer' ? (note || `Offer extended by ${ROLE_PERMISSIONS[activeRole].label}`) : c.offerDetails,
    } : c));

    // Auto-update job status based on pipeline
    if (toStage === 'Interview') {
      setJobs(prev => prev.map(j => j.id === siteEngineerJob.id && j.status === 'Screening' ? { ...j, status: 'Interviewing' } : j));
    }

    showToast(`${candidate.name} → ${toStage}`, STAGE_CONFIG[toStage].tone);
  };

  // ── Schedule interview ─────────────────────────────────────────────────────
  const scheduleInterview = (candidate: Candidate, mode: InterviewMode = 'Video', date = 'Next available', time = '10:00 AM', panel = 'Construction Manager + HR') => {
    if (!perms.canScheduleInterview) { showToast('Your role cannot schedule interviews', colors.ruby); return; }
    const exists = interviews.some(i => i.candidateId === candidate.id && i.status !== 'Cancelled');
    if (exists) { showToast('Interview already scheduled for this candidate', colors.gold); return; }
    const slot: InterviewSlot = {
      id: `INT-${300 + interviews.length + 1}`,
      candidateId: candidate.id,
      candidateName: candidate.name,
      panel, mode, date, time,
      status: 'Scheduled',
      scheduledBy: activeRole,
    };
    setInterviews(prev => [slot, ...prev]);
    moveStage(candidate.id, 'Interview', `Interview scheduled — ${mode} on ${date}`);
  };

  // ── Update interview ───────────────────────────────────────────────────────
  const updateInterview = (id: string, patch: Partial<InterviewSlot>) => {
    setInterviews(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i));
    if (patch.status === 'Completed') {
      const slot = interviews.find(i => i.id === id);
      if (slot) showToast(`Interview with ${slot.candidateName} marked complete`, colors.emerald);
    }
  };

  // ── Toggle onboarding task ─────────────────────────────────────────────────
  const toggleOnboardingTask = (taskId: string) => {
    if (!perms.canOnboard) { showToast('Your role cannot update onboarding tasks', colors.ruby); return; }
    const ts = now();
    setOnboardingTasks(prev => prev.map(t => t.id === taskId ? {
      ...t,
      status: t.status === 'Done' ? 'Pending' : 'Done',
      completedAt: t.status !== 'Done' ? ts : undefined,
      completedBy: t.status !== 'Done' ? ROLE_PERMISSIONS[activeRole].label : undefined,
    } : t));
  };

  return (
    <View style={[styles.root, { gap: isPhone ? 10 : 12 }]}>
      {/* ── Toast notification ── */}
      {toast && (
        <View style={[styles.toast, { backgroundColor: toast.tone, shadowColor: toast.tone }]}>
          <Text style={styles.toastText}>{toast.msg}</Text>
        </View>
      )}

      {/* ── Header ── */}
      <View style={[styles.header, { backgroundColor: colors.bgCard2, borderColor: colors.borderActive, borderRadius: radiusSm, ...shadows.sm }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.headerBadge, { backgroundColor: `${colors.gold}18`, borderColor: `${colors.gold}35` }]}>
            <Text style={[styles.headerBadgeText, { color: colors.gold, fontFamily: typography.fontMono }]}>RECRUITMENT CONTROL</Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary, fontFamily: typography.fontSerif }]}>AI CV Screening & Hiring Pipeline</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {siteEngineerJob.designation} · {siteEngineerJob.department} · {siteEngineerJob.country} · {formatMoney(siteEngineerJob.currency, siteEngineerJob.salaryMin)}–{formatMoney(siteEngineerJob.currency, siteEngineerJob.salaryMax)}
          </Text>
          {/* Role switcher */}
          <View style={styles.roleSwitcher}>
            <Text style={[styles.roleSwitcherLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>ACTIVE ROLE:</Text>
            {(['HR', 'Manager', 'Director', 'Admin'] as UserRole[]).map(role => {
              const rp = ROLE_PERMISSIONS[role];
              const active = activeRole === role;
              return (
                <TouchableOpacity key={role} activeOpacity={0.8} onPress={() => setActiveRole(role)}
                  style={[styles.roleChip, { borderColor: active ? rp.color : `${rp.color}40`, backgroundColor: active ? `${rp.color}20` : 'transparent' }]}>
                  <View style={[styles.roleDot, { backgroundColor: rp.color }]} />
                  <Text style={[styles.roleChipText, { color: active ? rp.color : colors.textMuted }]}>{rp.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <View style={[styles.stats, { width: isNarrow ? '100%' : 440 }]}>
          <Metric label="Open Jobs" value={openJobs} tone={colors.sapphire} />
          <Metric label="CVs" value={candidates.length} tone={colors.gold} />
          <Metric label="Avg AI Score" value={`${avgScore}%`} tone={colors.emerald} />
          <Metric label="Shortlist" value={shortlisted} tone={colors.violet} />
        </View>
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {currentTab === 'job_post' && <JobPostWorkspace jobs={jobs} onSubmit={publishJob} onStatusChange={updateJobStatus} activeRole={activeRole} isNarrow={isNarrow} />}
        {currentTab === 'applicants' && <ApplicantWorkspace candidates={candidates} targetJob={siteEngineerJob} onAddCandidate={addCandidateFromCv} onMoveStage={moveStage} onScheduleInterview={scheduleInterview} activeRole={activeRole} isNarrow={isNarrow} />}
        {currentTab === 'interview_flow' && <InterviewWorkspace interviews={interviews} candidates={candidates} onScheduleInterview={scheduleInterview} onUpdateInterview={updateInterview} onMoveStage={moveStage} activeRole={activeRole} isNarrow={isNarrow} />}
        {currentTab === 'onboarding' && <OnboardingWorkspace candidates={candidates} tasks={onboardingTasks} onToggleTask={toggleOnboardingTask} onMoveStage={moveStage} activeRole={activeRole} isNarrow={isNarrow} />}
        {currentTab === 'recruitment' && <RecruitmentDashboard jobs={jobs} candidates={candidates} interviews={interviews} targetJob={siteEngineerJob} isNarrow={isNarrow} />}
      </Animated.View>
    </View>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function RecruitmentDashboard({ jobs, candidates, interviews, targetJob, isNarrow }: { jobs: JobRequisition[]; candidates: Candidate[]; interviews: InterviewSlot[]; targetJob: JobRequisition; isNarrow: boolean }) {
  const { colors, shadows, radiusSm, typography } = usePortalTheme();
  const best = [...candidates].sort((a, b) => b.score - a.score).slice(0, 3);
  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={[styles.grid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
        <View style={[styles.panel, styles.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="Priority Requisition" meta={`${targetJob.id} · ${targetJob.status}`} accent />
          <View style={styles.jobHero}>
            <View style={styles.jobTitleBlock}>
              <Text style={[styles.jobTitle, { color: colors.textPrimary }]}>{targetJob.designation}</Text>
              <Text style={[styles.jobSub, { color: colors.textSecondary }]}>{targetJob.department} · {targetJob.jobType} · {targetJob.experience}</Text>
            </View>
            <StatusPill label={targetJob.status} tone={colors.emerald} />
          </View>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>{targetJob.description}</Text>
          <View style={styles.detailGrid}>
            <InfoTile label="Country" value={targetJob.country} />
            <InfoTile label="Currency" value={targetJob.currency} />
            <InfoTile label="Company" value={targetJob.company} />
            <InfoTile label="Sister Company" value={targetJob.sisterCompany} />
            <InfoTile label="Branch" value={targetJob.branch} />
            <InfoTile label="Project" value={targetJob.project} />
            <InfoTile label="Project Location" value={targetJob.projectLocation} />
          </View>
          <View style={styles.requirements}>
            {targetJob.requirements.map(r => (
              <View key={r} style={[styles.reqChip, { backgroundColor: `${colors.sapphire}12`, borderColor: `${colors.sapphire}35` }]}>
                <Text style={[styles.reqText, { color: colors.sapphire }]}>{r}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={[styles.sideStack, { width: isNarrow ? '100%' : 360 }]}>
          <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
            <PanelHeader title="Best AI Matches" meta="Ranked CVs" />
            {best.map(c => <CandidateMini key={c.id} candidate={c} />)}
          </View>
          <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
            <PanelHeader title="Interview Queue" meta={`${interviews.length} slots`} />
            {interviews.map(slot => (
              <View key={slot.id} style={[styles.scheduleRow, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{slot.candidateName}</Text>
                  <Text style={[styles.rowMeta, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{slot.date} · {slot.time}</Text>
                </View>
                <StatusPill label={slot.status} tone={slot.status === 'Scheduled' ? colors.emerald : colors.gold} />
              </View>
            ))}
          </View>
        </View>
      </View>
      <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
        <PanelHeader title="Requisition Register" meta={`${jobs.length} records`} />
        <JobTable jobs={jobs} />
      </View>
    </ScrollView>
  );
}

// ─── Job Post Workspace ───────────────────────────────────────────────────────
function JobPostWorkspace({ jobs, onSubmit, onStatusChange, activeRole, isNarrow }: {
  jobs: JobRequisition[]; onSubmit: (j: JobRequisition) => void;
  onStatusChange: (id: string, s: JobStatus) => void;
  activeRole: UserRole; isNarrow: boolean;
}) {
  const { colors, shadows, radiusSm, typography } = usePortalTheme();
  const [draft, setDraft] = useState<JobRequisition>({ ...SITE_ENGINEER_JOB, status: 'Draft', publishedAt: undefined });
  const perms = ROLE_PERMISSIONS[activeRole];

  const auditOptions = [
    { field: 'Designation', option: optionByText(DESIGNATION_OPTIONS, draft.designation) },
    { field: 'Department', option: optionByText(DEPARTMENT_OPTIONS, draft.department) },
    { field: 'Type of Job', option: optionByText(JOB_TYPE_OPTIONS, draft.jobType) },
    { field: 'Country', option: optionByText(COUNTRY_OPTIONS, draft.country) },
    { field: 'Currency', option: optionByValue(CURRENCY_OPTIONS, draft.currency) },
    { field: 'Experience', option: optionByText(EXPERIENCE_OPTIONS, draft.experience) },
    { field: 'Salary Range', option: salaryOptionFor(draft) },
    { field: 'Company', option: optionByText(COMPANY_OPTIONS, draft.company) },
    { field: 'Sister Company', option: optionByText(SISTER_COMPANY_OPTIONS, draft.sisterCompany) },
    { field: 'Branch', option: optionByText(BRANCH_OPTIONS, draft.branch) },
    { field: 'Project', option: optionByText(PROJECT_OPTIONS, draft.project) },
    { field: 'Project Location', option: optionByText(PROJECT_LOCATION_OPTIONS, draft.projectLocation) },
  ];

  const updateCountry = (o: SelectOption) => setDraft(p => ({ ...p, country: o.text, currency: o.currency || p.currency }));
  const updateSalary = (o: SelectOption) => setDraft(p => ({ ...p, currency: o.currency || p.currency, salaryMin: o.salaryMin || p.salaryMin, salaryMax: o.salaryMax || p.salaryMax }));

  const JOB_STATUSES: JobStatus[] = ['Draft', 'Open', 'Screening', 'Interviewing', 'Closed'];
  const statusTone: Record<JobStatus, string> = { Draft: '#6B7280', Open: '#10B981', Screening: '#3B82F6', Interviewing: '#F59E0B', Closed: '#EF4444' };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* ── Status flow bar for existing jobs ── */}
      <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
        <PanelHeader title="Job Status Control" meta={`${jobs.length} requisitions · role: ${ROLE_PERMISSIONS[activeRole].label}`} accent />
        {jobs.map(job => (
          <View key={job.id} style={[styles.jobStatusRow, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>{job.designation}</Text>
              <Text style={[styles.rowMeta, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{job.id} · {job.publishedAt ? `Published ${job.publishedAt}` : 'Not published'}</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.jobStatusChips}>
              {JOB_STATUSES.map(s => {
                const active = job.status === s;
                const tone = statusTone[s];
                const canChange = perms.canPublishJob || (s !== 'Open' && s !== 'Draft');
                return (
                  <TouchableOpacity key={s} activeOpacity={0.8}
                    onPress={() => canChange ? onStatusChange(job.id, s) : null}
                    style={[styles.jobStatusChip, {
                      borderColor: active ? tone : `${tone}35`,
                      backgroundColor: active ? `${tone}18` : 'transparent',
                      opacity: canChange ? 1 : 0.4,
                    }]}>
                    <View style={[styles.jobStatusDot, { backgroundColor: active ? tone : `${tone}60` }]} />
                    <Text style={[styles.jobStatusText, { color: active ? tone : colors.textMuted }]}>{s}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ))}
      </View>

      <View style={[styles.grid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
        <View style={[styles.panel, styles.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="Create Job Requisition" meta={`Draft → Publish as Open`} accent />
          {/* Draft status badge */}
          <View style={[styles.draftBanner, { backgroundColor: `${colors.gold}10`, borderBottomColor: `${colors.gold}25` }]}>
            <View style={[styles.draftBadge, { backgroundColor: `${colors.gold}20`, borderColor: `${colors.gold}45` }]}>
              <Text style={[styles.draftBadgeText, { color: colors.gold, fontFamily: typography.fontMono }]}>STATUS: DRAFT</Text>
            </View>
            <Text style={[styles.draftHint, { color: colors.textMuted }]}>
              {perms.canPublishJob ? 'Fill the form and click Publish to set status → Open' : 'You need HR / Director role to publish jobs'}
            </Text>
          </View>
          <SectionDivider label="Role Identity" />
          <View style={[styles.formGrid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
            <View style={styles.formColumn}>
              <PremiumDropdown label="Designation" options={DESIGNATION_OPTIONS} selectedText={draft.designation} onSelect={o => setDraft(p => ({ ...p, designation: o.text }))} />
              <PremiumDropdown label="Department" options={DEPARTMENT_OPTIONS} selectedText={draft.department} onSelect={o => setDraft(p => ({ ...p, department: o.text }))} />
              <Field label="SL No" value={draft.serialNo} onChangeText={v => setDraft(p => ({ ...p, serialNo: v }))} />
            </View>
            <View style={styles.formColumn}>
              <PremiumDropdown label="Type of Job" options={JOB_TYPE_OPTIONS} selectedText={draft.jobType} onSelect={o => setDraft(p => ({ ...p, jobType: o.text }))} />
              <PremiumDropdown label="Country" options={COUNTRY_OPTIONS} selectedText={draft.country} onSelect={updateCountry} />
              <PremiumDropdown label="Currency" options={CURRENCY_OPTIONS} selectedValue={draft.currency} onSelect={o => setDraft(p => ({ ...p, currency: o.value }))} />
            </View>
          </View>
          <SectionDivider label="Compensation" />
          <View style={[styles.formGrid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
            <View style={styles.formColumn}>
              <PremiumDropdown label="Working Experience" options={EXPERIENCE_OPTIONS} selectedText={draft.experience} onSelect={o => setDraft(p => ({ ...p, experience: o.text }))} />
              <PremiumDropdown label="Salary Range" options={SALARY_RANGE_OPTIONS} selectedValue={salaryOptionFor(draft).value} onSelect={updateSalary} />
            </View>
            <View style={styles.formColumn}>
              <View style={styles.inlineFields}>
                <Field label="Salary Min" value={String(draft.salaryMin)} keyboardType="numeric" onChangeText={v => setDraft(p => ({ ...p, salaryMin: Number(v.replace(/[^0-9]/g, '')) || 0 }))} />
                <Field label="Salary Max" value={String(draft.salaryMax)} keyboardType="numeric" onChangeText={v => setDraft(p => ({ ...p, salaryMax: Number(v.replace(/[^0-9]/g, '')) || 0 }))} />
              </View>
            </View>
          </View>
          <SectionDivider label="Organisation" />
          <View style={[styles.formGrid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
            <View style={styles.formColumn}>
              <PremiumDropdown label="Company" options={COMPANY_OPTIONS} selectedText={draft.company} onSelect={o => setDraft(p => ({ ...p, company: o.text }))} />
              <PremiumDropdown label="Sister Company" options={SISTER_COMPANY_OPTIONS} selectedText={draft.sisterCompany} onSelect={o => setDraft(p => ({ ...p, sisterCompany: o.text }))} />
              <PremiumDropdown label="Branch" options={BRANCH_OPTIONS} selectedText={draft.branch} onSelect={o => setDraft(p => ({ ...p, branch: o.text }))} />
            </View>
            <View style={styles.formColumn}>
              <PremiumDropdown label="Project" options={PROJECT_OPTIONS} selectedText={draft.project} onSelect={o => setDraft(p => ({ ...p, project: o.text }))} />
              <PremiumDropdown label="Project Location" options={PROJECT_LOCATION_OPTIONS} selectedText={draft.projectLocation} onSelect={o => setDraft(p => ({ ...p, projectLocation: o.text }))} />
            </View>
          </View>
          <SectionDivider label="Job Description" />
          <View style={styles.descPad}>
            <Field label="Job Description" value={draft.description} multiline onChangeText={v => setDraft(p => ({ ...p, description: v }))} />
          </View>
          <View style={styles.footerActions}>
            <TouchableOpacity activeOpacity={0.86}
              onPress={() => perms.canPublishJob ? onSubmit({ ...draft, serialNo: String(jobs.length + 1).padStart(3, '0') }) : null}
              style={[styles.primaryBtn, { backgroundColor: perms.canPublishJob ? colors.emerald : colors.border }]}>
              <Text style={styles.primaryBtnText}>{perms.canPublishJob ? 'PUBLISH → STATUS: OPEN' : `PUBLISH (${ROLE_PERMISSIONS[activeRole].label} cannot publish)`}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={[styles.panel, { width: isNarrow ? '100%' : 360, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="Live Preview" meta={draft.currency} />
          <View style={styles.previewBody}>
            <Text style={[styles.jobTitle, { color: colors.textPrimary }]}>{draft.designation}</Text>
            <Text style={[styles.jobSub, { color: colors.textSecondary, marginBottom: 10 }]}>{draft.department}</Text>
            <Text style={[styles.bodyText, { color: colors.textSecondary, paddingHorizontal: 0, paddingBottom: 10 }]}>{draft.description}</Text>
            <InfoTile label="Salary Range" value={`${formatMoney(draft.currency, draft.salaryMin)} – ${formatMoney(draft.currency, draft.salaryMax)}`} />
            <InfoTile label="Org Unit" value={`${draft.company} / ${draft.branch}`} />
            <InfoTile label="Project" value={draft.project} />
            <InfoTile label="Project Location" value={draft.projectLocation} />
            <InfoTile label="Compliance" value={optionByText(COUNTRY_OPTIONS, draft.country).meta || 'Local rules'} />
            <SelectedOptionAudit options={auditOptions} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// ─── Applicant Workspace ──────────────────────────────────────────────────────
function ApplicantWorkspace({ candidates, targetJob, onAddCandidate, onMoveStage, onScheduleInterview, activeRole, isNarrow }: {
  candidates: Candidate[]; targetJob: JobRequisition;
  onAddCandidate: (p: { name: string; email: string; cvText: string; salary: string }) => void;
  onMoveStage: (id: string, stage: ApplicantStage, note?: string) => void;
  onScheduleInterview: (c: Candidate) => void;
  activeRole: UserRole; isNarrow: boolean;
}) {
  const { colors, shadows, radiusSm } = usePortalTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [salary, setSalary] = useState('SGD 5,500');
  const [cvText, setCvText] = useState('Site Engineer with 4 years construction experience. Coordinated subcontractors, daily progress reports, BCA inspection preparation, client meetings, safety protocols, and project delivery tracking.');
  const [filterStage, setFilterStage] = useState<ApplicantStage | 'All'>('All');
  const preview = useMemo(() => scoreCv(cvText, targetJob), [cvText, targetJob]);
  const stages: ApplicantStage[] = ['Applied', 'AI Screen', 'Shortlisted', 'Interview', 'Offer', 'Rejected'];
  const filtered = filterStage === 'All' ? candidates : candidates.filter(c => c.stage === filterStage);
  const stageCounts = stages.reduce((acc, s) => ({ ...acc, [s]: candidates.filter(c => c.stage === s).length }), {} as Record<string, number>);
  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={[styles.grid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
        <View style={[styles.panel, styles.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="AI CV Screener" meta={`Target: ${targetJob.designation}`} accent />
          <SectionDivider label="Candidate Details" />
          <View style={[styles.formGrid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
            <View style={styles.formColumn}>
              <Field label="Candidate Name" value={name} placeholder="e.g. Tan Kai Lin" onChangeText={setName} />
              <Field label="Email Address" value={email} placeholder="candidate@email.com" onChangeText={setEmail} />
              <Field label="Salary Expectation" value={salary} onChangeText={setSalary} />
            </View>
            <View style={styles.formColumn}>
              <Field label="Paste CV Text" value={cvText} multiline onChangeText={setCvText} />
            </View>
          </View>
          <View style={[styles.aiResultBox, { backgroundColor: `${colors.sapphire}08`, borderColor: `${colors.sapphire}28` }]}>
            <ScoreRing score={preview.score} />
            <View style={styles.aiResultBody}>
              <View style={styles.aiResultHeader}>
                <Text style={[styles.aiResultStage, { color: colors.textPrimary }]}>
                  Auto-stage: <Text style={{ color: STAGE_CONFIG[preview.stage as ApplicantStage]?.tone || colors.gold }}>{preview.stage}</Text>
                </Text>
                <Text style={[styles.aiResultExp, { color: colors.textMuted }]}>{preview.years || '?'} yrs · Score {preview.score}</Text>
              </View>
              <View style={styles.aiTagRow}>
                {preview.strengths.slice(0, 3).map(s => (
                  <View key={s} style={[styles.aiTag, { backgroundColor: `${colors.emerald}14`, borderColor: `${colors.emerald}30` }]}>
                    <Text style={[styles.aiTagText, { color: colors.emerald }]}>{s}</Text>
                  </View>
                ))}
              </View>
              {preview.concerns.length > 0 && (
                <View style={styles.aiTagRow}>
                  {preview.concerns.slice(0, 2).map(c => (
                    <View key={c} style={[styles.aiTag, { backgroundColor: `${colors.ruby}12`, borderColor: `${colors.ruby}28` }]}>
                      <Text style={[styles.aiTagText, { color: colors.ruby }]}>{c}</Text>
                    </View>
                  ))}
                </View>
              )}
              <Text style={[styles.aiFlowNote, { color: colors.textMuted }]}>≥82 → Shortlisted · 65–81 → AI Screen · &lt;65 → Applied</Text>
            </View>
          </View>
          <View style={styles.footerActions}>
            <TouchableOpacity activeOpacity={0.86} onPress={() => { onAddCandidate({ name, email, cvText, salary }); setName(''); setEmail(''); }} style={[styles.primaryBtn, { backgroundColor: colors.sapphire }]}>
              <Text style={styles.primaryBtnText}>ADD & AUTO-SCREEN CANDIDATE</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={[styles.panel, { width: isNarrow ? '100%' : 320, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="AI Criteria" meta="Weighted scoring" />
          {[
            { label: 'Experience fit', desc: '3-5 years preferred', pts: '30 pts', tone: colors.emerald },
            { label: 'Role keywords', desc: 'Site, construction, subcontractor, client', pts: '45 pts', tone: colors.sapphire },
            { label: 'Compliance', desc: 'BCA and safety protocol signals', pts: '13 pts', tone: colors.violet },
            { label: 'Salary fit', desc: 'SGD 4,500 – 6,500', pts: '12 pts', tone: colors.gold },
          ].map(item => (
            <View key={item.label} style={[styles.criteriaRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.criteriaBar, { backgroundColor: item.tone }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{item.label}</Text>
                <Text style={[styles.rowMeta, { color: colors.textMuted }]}>{item.desc}</Text>
              </View>
              <View style={[styles.ptsBadge, { backgroundColor: `${item.tone}18`, borderColor: `${item.tone}35` }]}>
                <Text style={[styles.ptsText, { color: item.tone }]}>{item.pts}</Text>
              </View>
            </View>
          ))}
          <View style={[styles.pipelineSummary, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted, marginBottom: 10 }]}>PIPELINE SUMMARY</Text>
            {stages.map(s => (
              <View key={s} style={styles.pipelineRow}>
                <View style={[styles.pipelineDot, { backgroundColor: STAGE_CONFIG[s].tone }]} />
                <Text style={[styles.pipelineLabel, { color: colors.textSecondary }]}>{s}</Text>
                <Text style={[styles.pipelineCount, { color: STAGE_CONFIG[s].tone }]}>{stageCounts[s] || 0}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
        <PanelHeader title="Applicant Tracking" meta={`${candidates.length} candidates · ${ROLE_PERMISSIONS[activeRole].label}`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.stageFilterBar, { borderBottomColor: colors.border }]} contentContainerStyle={styles.stageFilterContent}>
          {(['All', ...stages] as (ApplicantStage | 'All')[]).map(s => {
            const active = filterStage === s;
            const tone = s === 'All' ? colors.gold : STAGE_CONFIG[s].tone;
            return (
              <TouchableOpacity key={s} activeOpacity={0.8} onPress={() => setFilterStage(s)}
                style={[styles.stageFilterTab, { borderBottomColor: active ? tone : 'transparent', borderBottomWidth: 2 }]}>
                <Text style={[styles.stageFilterText, { color: active ? tone : colors.textMuted }]}>{s}</Text>
                {s !== 'All' && <View style={[styles.stageFilterBadge, { backgroundColor: `${tone}20` }]}>
                  <Text style={[styles.stageFilterBadgeText, { color: tone }]}>{stageCounts[s] || 0}</Text>
                </View>}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={styles.candidateCardGrid}>
          {filtered.map(c => <CandidateCard key={c.id} candidate={c} onMoveStage={onMoveStage} onScheduleInterview={onScheduleInterview} activeRole={activeRole} />)}
        </View>
      </View>
    </ScrollView>
  );
}// ─── Candidate Card ───────────────────────────────────────────────────────────
function CandidateCard({ candidate, onMoveStage, onScheduleInterview, activeRole }: {
  candidate: Candidate;
  onMoveStage: (id: string, stage: ApplicantStage, note?: string) => void;
  onScheduleInterview: (c: Candidate) => void;
  activeRole: UserRole;
}) {
  const { colors, shadows, radiusSm, typography } = usePortalTheme();
  const [expanded, setExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const stages: ApplicantStage[] = ['Applied', 'AI Screen', 'Shortlisted', 'Interview', 'Offer', 'Rejected'];
  const stageTone = STAGE_CONFIG[candidate.stage]?.tone || colors.gold;
  const perms = ROLE_PERMISSIONS[activeRole];
  const canMove = (s: ApplicantStage) => {
    if (s === 'Shortlisted') return perms.canShortlist;
    if (s === 'Interview') return perms.canScheduleInterview;
    if (s === 'Offer') return perms.canMakeOffer;
    if (s === 'Rejected') return perms.canReject;
    return true;
  };
  return (
    <View style={[styles.candidateCard, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
      <View style={[styles.candidateCardHeader, { borderBottomColor: colors.border }]}>
        <ScoreRing score={candidate.score} small />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.candidateName, { color: colors.textPrimary }]} numberOfLines={1}>{candidate.name}</Text>
          <Text style={[styles.candidateEmail, { color: colors.textMuted, fontFamily: typography.fontMono }]} numberOfLines={1}>{candidate.email}</Text>
          <View style={styles.candidateMeta}>
            <Text style={[styles.candidateMetaText, { color: colors.textSecondary }]}>{candidate.targetRole}</Text>
            <Text style={[styles.candidateMetaDot, { color: colors.textMuted }]}>·</Text>
            <Text style={[styles.candidateMetaText, { color: colors.textSecondary }]}>{candidate.experienceYears} yrs</Text>
            <Text style={[styles.candidateMetaDot, { color: colors.textMuted }]}>·</Text>
            <Text style={[styles.candidateMetaText, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{candidate.appliedAt}</Text>
          </View>
        </View>
        <View style={styles.candidateCardActions}>
          <StatusPill label={candidate.stage} tone={stageTone} />
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <TouchableOpacity activeOpacity={0.8} onPress={() => setShowHistory(h => !h)} style={[styles.expandBtn, { borderColor: showHistory ? colors.gold : colors.border }]}>
              <Text style={[styles.expandBtnText, { color: showHistory ? colors.gold : colors.textMuted }]}>⏱</Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.8} onPress={() => setExpanded(e => !e)} style={[styles.expandBtn, { borderColor: colors.border }]}>
              <Text style={[styles.expandBtnText, { color: colors.textMuted }]}>{expanded ? '▲' : '▼'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={[styles.candidateInfoRow, { borderBottomColor: colors.border }]}>
        <View style={styles.candidateInfoItem}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>SALARY EXP.</Text>
          <Text style={[styles.infoValue, { color: colors.gold }]}>{candidate.salaryExpectation}</Text>
        </View>
        <View style={styles.candidateInfoItem}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>COUNTRY</Text>
          <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{candidate.country}</Text>
        </View>
        <View style={styles.candidateInfoItem}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>COMPANY</Text>
          <Text style={[styles.infoValue, { color: colors.textPrimary }]} numberOfLines={1}>{candidate.currentCompany}</Text>
        </View>
      </View>
      {/* Visual pipeline flow */}
      <View style={[styles.stagePipelineRow, { borderBottomColor: colors.border }]}>
        {stages.map((s, idx) => {
          const isCurrent = candidate.stage === s;
          const isPast = stages.indexOf(candidate.stage) > idx && s !== 'Rejected';
          const tone = STAGE_CONFIG[s].tone;
          const allowed = canMove(s);
          return (
            <React.Fragment key={s}>
              <TouchableOpacity activeOpacity={allowed ? 0.8 : 1} onPress={() => allowed ? onMoveStage(candidate.id, s, noteInput) : null}
                style={[styles.stagePipelineStep, { backgroundColor: isCurrent ? `${tone}20` : isPast ? `${tone}08` : 'transparent', borderColor: isCurrent ? tone : isPast ? `${tone}40` : colors.border, opacity: allowed ? 1 : 0.4 }]}>
                <Text style={[styles.stagePipelineIcon, { color: isCurrent ? tone : isPast ? `${tone}90` : colors.textMuted }]}>{STAGE_CONFIG[s].icon}</Text>
                <Text style={[styles.stagePipelineLabel, { color: isCurrent ? tone : colors.textMuted }]} numberOfLines={1}>{s}</Text>
              </TouchableOpacity>
              {idx < stages.length - 1 && <View style={[styles.stagePipelineArrow, { backgroundColor: isPast ? `${tone}40` : colors.border }]} />}
            </React.Fragment>
          );
        })}
      </View>
      {/* Note input */}
      <View style={[styles.noteRow, { borderBottomColor: colors.border }]}>
        <TextInput value={noteInput} onChangeText={setNoteInput} placeholder="Add note for stage move (optional)..."
          placeholderTextColor={colors.textMuted}
          style={[styles.noteInput, { color: colors.textPrimary, backgroundColor: colors.bg2, borderColor: colors.border },
          Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null]} />
      </View>
      {/* Stage history */}
      {showHistory && candidate.stageHistory.length > 0 && (
        <View style={[styles.historyPanel, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
          <Text style={[styles.historyTitle, { color: colors.textMuted, fontFamily: typography.fontMono }]}>STAGE HISTORY</Text>
          {candidate.stageHistory.map((h, i) => {
            const tone = STAGE_CONFIG[h.stage]?.tone || colors.gold;
            const rp = ROLE_PERMISSIONS[h.by];
            return (
              <View key={i} style={styles.historyItem}>
                <View style={[styles.historyDot, { backgroundColor: tone }]} />
                <View style={{ flex: 1 }}>
                  <View style={styles.historyItemTop}>
                    <Text style={[styles.historyStage, { color: tone }]}>{h.stage}</Text>
                    <View style={[styles.historyRoleBadge, { backgroundColor: `${rp.color}18`, borderColor: `${rp.color}35` }]}>
                      <Text style={[styles.historyRoleText, { color: rp.color }]}>{rp.label}</Text>
                    </View>
                    <Text style={[styles.historyTs, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{h.timestamp}</Text>
                  </View>
                  <Text style={[styles.historyNote, { color: colors.textSecondary }]}>{h.note}</Text>
                </View>
              </View>
            );
          })}
          {candidate.approvals.length > 0 && (
            <>
              <Text style={[styles.historyTitle, { color: colors.textMuted, fontFamily: typography.fontMono, marginTop: 8 }]}>APPROVALS</Text>
              {candidate.approvals.map((a, i) => {
                const rp = ROLE_PERMISSIONS[a.role];
                const tone = a.status === 'Approved' ? colors.emerald : colors.ruby;
                return (
                  <View key={i} style={styles.historyItem}>
                    <View style={[styles.historyDot, { backgroundColor: tone }]} />
                    <View style={{ flex: 1 }}>
                      <View style={styles.historyItemTop}>
                        <Text style={[styles.historyStage, { color: tone }]}>{a.status}</Text>
                        <View style={[styles.historyRoleBadge, { backgroundColor: `${rp.color}18`, borderColor: `${rp.color}35` }]}>
                          <Text style={[styles.historyRoleText, { color: rp.color }]}>{rp.label}</Text>
                        </View>
                        <Text style={[styles.historyTs, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{a.timestamp}</Text>
                      </View>
                      <Text style={[styles.historyNote, { color: colors.textSecondary }]}>{a.note}</Text>
                    </View>
                  </View>
                );
              })}
            </>
          )}
        </View>
      )}
      {/* Expanded CV details */}
      {expanded && (
        <View style={[styles.candidateExpanded, { borderBottomColor: colors.border }]}>
          <View style={styles.expandedCols}>
            <View style={styles.expandedCol}>
              <Text style={[styles.expandedColTitle, { color: colors.emerald }]}>STRENGTHS</Text>
              {candidate.strengths.map(s => (
                <View key={s} style={styles.expandedItem}>
                  <Text style={[styles.expandedDot, { color: colors.emerald }]}>✓</Text>
                  <Text style={[styles.expandedText, { color: colors.textSecondary }]}>{s}</Text>
                </View>
              ))}
            </View>
            <View style={styles.expandedCol}>
              <Text style={[styles.expandedColTitle, { color: colors.ruby }]}>CONCERNS</Text>
              {candidate.concerns.map(c => (
                <View key={c} style={styles.expandedItem}>
                  <Text style={[styles.expandedDot, { color: colors.ruby }]}>!</Text>
                  <Text style={[styles.expandedText, { color: colors.textSecondary }]}>{c}</Text>
                </View>
              ))}
            </View>
          </View>
          <Text style={[styles.cvSummaryText, { color: colors.textMuted, borderTopColor: colors.border }]}>{candidate.cvSummary}</Text>
          {candidate.rejectionReason && (
            <View style={[styles.rejectionBox, { backgroundColor: `${colors.ruby}10`, borderColor: `${colors.ruby}30` }]}>
              <Text style={[styles.rejectionLabel, { color: colors.ruby }]}>REJECTION REASON</Text>
              <Text style={[styles.rejectionText, { color: colors.textSecondary }]}>{candidate.rejectionReason}</Text>
            </View>
          )}
          {candidate.offerDetails && (
            <View style={[styles.offerBox, { backgroundColor: `${colors.emerald}10`, borderColor: `${colors.emerald}30` }]}>
              <Text style={[styles.offerLabel, { color: colors.emerald }]}>OFFER DETAILS</Text>
              <Text style={[styles.offerText, { color: colors.textSecondary }]}>{candidate.offerDetails}</Text>
            </View>
          )}
        </View>
      )}
      {/* Footer actions */}
      <View style={styles.candidateCardFooter}>
        <Text style={[styles.candidateId, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{candidate.id}</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {perms.canMakeOffer && candidate.stage === 'Interview' && (
            <TouchableOpacity activeOpacity={0.86} onPress={() => onMoveStage(candidate.id, 'Offer', noteInput)}
              style={[styles.scheduleBtn, { borderColor: `${colors.emerald}45`, backgroundColor: `${colors.emerald}12` }]}>
              <Text style={[styles.scheduleBtnText, { color: colors.emerald }]}>MAKE OFFER</Text>
            </TouchableOpacity>
          )}
          {perms.canReject && !['Rejected', 'Offer'].includes(candidate.stage) && (
            <TouchableOpacity activeOpacity={0.86} onPress={() => onMoveStage(candidate.id, 'Rejected', noteInput)}
              style={[styles.scheduleBtn, { borderColor: `${colors.ruby}45`, backgroundColor: `${colors.ruby}10` }]}>
              <Text style={[styles.scheduleBtnText, { color: colors.ruby }]}>REJECT</Text>
            </TouchableOpacity>
          )}
          {perms.canScheduleInterview && !['Rejected', 'Offer'].includes(candidate.stage) && (
            <TouchableOpacity activeOpacity={0.86} onPress={() => onScheduleInterview(candidate)}
              style={[styles.scheduleBtn, { borderColor: `${colors.sapphire}45`, backgroundColor: `${colors.sapphire}12` }]}>
              <Text style={[styles.scheduleBtnText, { color: colors.sapphire }]}>SCHEDULE</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

// ─── Interview Workspace ──────────────────────────────────────────────────────
function InterviewWorkspace({ interviews, candidates, onScheduleInterview, onUpdateInterview, onMoveStage, activeRole, isNarrow }: {
  interviews: InterviewSlot[]; candidates: Candidate[];
  onScheduleInterview: (c: Candidate, mode?: InterviewMode, date?: string, time?: string, panel?: string) => void;
  onUpdateInterview: (id: string, patch: Partial<InterviewSlot>) => void;
  onMoveStage: (id: string, stage: ApplicantStage, note?: string) => void;
  activeRole: UserRole; isNarrow: boolean;
}) {
  const { colors, shadows, radiusSm, typography } = usePortalTheme();
  const perms = ROLE_PERMISSIONS[activeRole];
  const ready = candidates.filter(c => ['Shortlisted', 'AI Screen'].includes(c.stage) && c.score >= 70);
  const scheduled = interviews.filter(i => i.status === 'Scheduled').length;
  const pending = interviews.filter(i => i.status === 'Pending').length;
  const completed = interviews.filter(i => i.status === 'Completed').length;
  const [schedMode, setSchedMode] = useState<InterviewMode>('Video');
  const [schedDate, setSchedDate] = useState('2026-06-01');
  const [schedTime, setSchedTime] = useState('10:00 AM');
  const [schedPanel, setSchedPanel] = useState('Construction Manager + HR');
  const MODES: InterviewMode[] = ['Video', 'On-site', 'Phone'];
  const STATUSES: InterviewStatus[] = ['Pending', 'Scheduled', 'Completed', 'Cancelled'];
  const statusTone: Record<InterviewStatus, string> = { Scheduled: colors.emerald, Pending: colors.gold, Completed: colors.sapphire, Cancelled: colors.ruby };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Stats */}
      <View style={styles.interviewStats}>
        {[
          { label: 'Scheduled', value: scheduled, tone: colors.emerald },
          { label: 'Pending', value: pending, tone: colors.gold },
          { label: 'Completed', value: completed, tone: colors.sapphire },
          { label: 'Ready to Schedule', value: ready.length, tone: colors.violet },
        ].map(s => (
          <View key={s.label} style={[styles.interviewStatCard, { backgroundColor: colors.bgCard, borderColor: `${s.tone}35`, borderRadius: radiusSm, ...shadows.sm }]}>
            <Text style={[styles.interviewStatValue, { color: s.tone }]}>{s.value}</Text>
            <Text style={[styles.interviewStatLabel, { color: colors.textMuted }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.grid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
        {/* Schedule panel */}
        <View style={[styles.panel, styles.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="Interview Schedule" meta={`${interviews.length} slots · ${ROLE_PERMISSIONS[activeRole].label}`} accent />
          {interviews.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>No interviews scheduled yet</Text>
            </View>
          )}
          {interviews.map((slot, idx) => {
            const tone = statusTone[slot.status] || colors.gold;
            const candidate = candidates.find(c => c.id === slot.candidateId);
            return (
              <View key={slot.id} style={[styles.interviewSlotCard, { borderColor: colors.border, backgroundColor: idx % 2 === 0 ? colors.bg2 : 'transparent' }]}>
                <View style={[styles.interviewSlotAccent, { backgroundColor: tone }]} />
                <View style={styles.interviewSlotMain}>
                  <View style={styles.interviewSlotTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.interviewCandidateName, { color: colors.textPrimary }]}>{slot.candidateName}</Text>
                      <Text style={[styles.interviewSlotId, { color: colors.textMuted, fontFamily: typography.fontMono }]}>
                        {slot.id} · by {ROLE_PERMISSIONS[slot.scheduledBy]?.label || slot.scheduledBy}
                      </Text>
                    </View>
                    <StatusPill label={slot.status} tone={tone} />
                  </View>
                  <View style={styles.interviewSlotDetails}>
                    <View style={styles.interviewDetailItem}>
                      <Text style={[styles.interviewDetailLabel, { color: colors.textMuted }]}>PANEL</Text>
                      <Text style={[styles.interviewDetailValue, { color: colors.textPrimary }]}>{slot.panel}</Text>
                    </View>
                    <View style={styles.interviewDetailItem}>
                      <Text style={[styles.interviewDetailLabel, { color: colors.textMuted }]}>MODE</Text>
                      <View style={[styles.modeBadge, { backgroundColor: `${colors.sapphire}14`, borderColor: `${colors.sapphire}30` }]}>
                        <Text style={[styles.modeBadgeText, { color: colors.sapphire }]}>{slot.mode}</Text>
                      </View>
                    </View>
                    <View style={styles.interviewDetailItem}>
                      <Text style={[styles.interviewDetailLabel, { color: colors.textMuted }]}>DATE & TIME</Text>
                      <Text style={[styles.interviewDetailValue, { color: colors.textPrimary, fontFamily: typography.fontMono }]}>{slot.date} · {slot.time}</Text>
                    </View>
                  </View>
                  {/* Dynamic status controls */}
                  {perms.canScheduleInterview && (
                    <View style={styles.interviewStatusRow}>
                      <Text style={[styles.interviewDetailLabel, { color: colors.textMuted }]}>UPDATE STATUS:</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, flexDirection: 'row' }}>
                        {STATUSES.map(s => {
                          const active = slot.status === s;
                          const st = statusTone[s];
                          return (
                            <TouchableOpacity key={s} activeOpacity={0.8} onPress={() => onUpdateInterview(slot.id, { status: s })}
                              style={[styles.interviewStatusChip, { borderColor: active ? st : `${st}35`, backgroundColor: active ? `${st}18` : 'transparent' }]}>
                              <Text style={[styles.interviewStatusChipText, { color: active ? st : colors.textMuted }]}>{s}</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>
                  )}
                  {/* Post-interview actions */}
                  {slot.status === 'Completed' && candidate && perms.canMakeOffer && (
                    <View style={styles.interviewPostActions}>
                      <TouchableOpacity activeOpacity={0.86} onPress={() => onMoveStage(candidate.id, 'Offer', `Offer after interview ${slot.id}`)}
                        style={[styles.scheduleBtn, { borderColor: `${colors.emerald}45`, backgroundColor: `${colors.emerald}12` }]}>
                        <Text style={[styles.scheduleBtnText, { color: colors.emerald }]}>MAKE OFFER</Text>
                      </TouchableOpacity>
                      {perms.canReject && (
                        <TouchableOpacity activeOpacity={0.86} onPress={() => onMoveStage(candidate.id, 'Rejected', `Rejected after interview ${slot.id}`)}
                          style={[styles.scheduleBtn, { borderColor: `${colors.ruby}45`, backgroundColor: `${colors.ruby}10` }]}>
                          <Text style={[styles.scheduleBtnText, { color: colors.ruby }]}>REJECT</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Ready to schedule + quick schedule form */}
        <View style={[styles.sideStack, { width: isNarrow ? '100%' : 340 }]}>
          {perms.canScheduleInterview && (
            <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
              <PanelHeader title="Quick Schedule" meta="Set defaults" />
              <View style={{ padding: 14, gap: 10 }}>
                <View>
                  <Text style={[styles.label, { color: colors.textPrimary, marginBottom: 6 }]}>MODE</Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {MODES.map(m => (
                      <TouchableOpacity key={m} activeOpacity={0.8} onPress={() => setSchedMode(m)}
                        style={[styles.interviewStatusChip, { borderColor: schedMode === m ? colors.sapphire : colors.border, backgroundColor: schedMode === m ? `${colors.sapphire}18` : 'transparent' }]}>
                        <Text style={[styles.interviewStatusChipText, { color: schedMode === m ? colors.sapphire : colors.textMuted }]}>{m}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <Field label="Date" value={schedDate} onChangeText={setSchedDate} />
                <Field label="Time" value={schedTime} onChangeText={setSchedTime} />
                <Field label="Panel" value={schedPanel} onChangeText={setSchedPanel} />
              </View>
            </View>
          )}
          <View style={[styles.panel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
            <PanelHeader title="Ready to Schedule" meta={`${ready.length} candidates`} />
            {ready.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>No candidates ready yet</Text>
                <Text style={[styles.emptyStateSub, { color: colors.textMuted }]}>Shortlist candidates with score ≥ 70</Text>
              </View>
            )}
            {ready.map(c => (
              <View key={c.id} style={[styles.readySlotCard, { borderBottomColor: colors.border }]}>
                <View style={styles.readySlotTop}>
                  <ScoreRing score={c.score} small />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>{c.name}</Text>
                    <Text style={[styles.rowMeta, { color: colors.textMuted }]}>{c.targetRole} · {c.experienceYears} yrs</Text>
                    <Text style={[styles.rowMeta, { color: colors.gold }]}>{c.salaryExpectation}</Text>
                  </View>
                </View>
                {perms.canScheduleInterview && (
                  <TouchableOpacity activeOpacity={0.86} onPress={() => onScheduleInterview(c, schedMode, schedDate, schedTime, schedPanel)}
                    style={[styles.scheduleBtn, { borderColor: `${colors.sapphire}45`, backgroundColor: `${colors.sapphire}12`, marginTop: 8 }]}>
                    <Text style={[styles.scheduleBtnText, { color: colors.sapphire }]}>SCHEDULE · {schedMode}</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// ─── Onboarding Workspace ─────────────────────────────────────────────────────
function OnboardingWorkspace({ candidates, tasks, onToggleTask, onMoveStage, activeRole, isNarrow }: {
  candidates: Candidate[]; tasks: OnboardingTask[];
  onToggleTask: (id: string) => void;
  onMoveStage: (id: string, stage: ApplicantStage, note?: string) => void;
  activeRole: UserRole; isNarrow: boolean;
}) {
  const { colors, shadows, radiusSm, typography } = usePortalTheme();
  const perms = ROLE_PERMISSIONS[activeRole];
  const offerCandidates = candidates.filter(c => ['Offer', 'Interview', 'Shortlisted'].includes(c.stage));
  const done = tasks.filter(t => t.status === 'Done').length;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const ownerColors: Record<string, string> = { HR: colors.sapphire, Admin: colors.violet, HSE: colors.emerald, Project: colors.gold };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Progress banner */}
      <View style={[styles.onboardingBanner, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
        <View style={styles.onboardingBannerLeft}>
          <Text style={[styles.onboardingBannerTitle, { color: colors.textPrimary }]}>Onboarding Progress</Text>
          <Text style={[styles.onboardingBannerSub, { color: colors.textSecondary }]}>
            {done} of {tasks.length} tasks · {ROLE_PERMISSIONS[activeRole].label}
            {!perms.canOnboard ? ' · View only' : ''}
          </Text>
        </View>
        <View style={styles.onboardingProgressWrap}>
          <View style={[styles.onboardingProgressTrack, { backgroundColor: `${colors.emerald}20` }]}>
            <View style={[styles.onboardingProgressFill, { backgroundColor: colors.emerald, width: `${progress}%` as any }]} />
          </View>
          <Text style={[styles.onboardingProgressPct, { color: colors.emerald, fontFamily: typography.fontMono }]}>{progress}%</Text>
        </View>
      </View>

      <View style={[styles.grid, { flexDirection: isNarrow ? 'column' : 'row' }]}>
        {/* Task list */}
        <View style={[styles.panel, styles.mainPanel, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="Onboarding Flow" meta="Offer → Day 1" accent />
          {tasks.map((task, idx) => {
            const isDone = task.status === 'Done';
            const isReady = task.status === 'Ready';
            const ownerTone = ownerColors[task.owner] || colors.gold;
            const canAct = perms.canOnboard;
            return (
              <TouchableOpacity key={task.id} activeOpacity={canAct ? 0.86 : 1} onPress={() => canAct ? onToggleTask(task.id) : null}
                style={[styles.onboardingTaskRow, { borderBottomColor: colors.border, backgroundColor: isDone ? `${colors.emerald}06` : 'transparent', opacity: canAct ? 1 : 0.7 }]}>
                <View style={[styles.onboardingStep, { borderColor: isDone ? colors.emerald : colors.border, backgroundColor: isDone ? colors.emerald : 'transparent' }]}>
                  <Text style={[styles.onboardingStepText, { color: isDone ? '#fff' : colors.textMuted }]}>{isDone ? '✓' : String(idx + 1)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.onboardingTaskTitle, { color: isDone ? colors.textMuted : colors.textPrimary, textDecorationLine: isDone ? 'line-through' : 'none' }]}>{task.task}</Text>
                  <View style={styles.onboardingTaskMeta}>
                    <View style={[styles.ownerBadge, { backgroundColor: `${ownerTone}14`, borderColor: `${ownerTone}30` }]}>
                      <Text style={[styles.ownerBadgeText, { color: ownerTone }]}>{task.owner}</Text>
                    </View>
                    <Text style={[styles.onboardingDue, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{task.due}</Text>
                    {isDone && task.completedAt && (
                      <Text style={[styles.onboardingDue, { color: colors.emerald, fontFamily: typography.fontMono }]}>✓ {task.completedAt} · {task.completedBy}</Text>
                    )}
                  </View>
                </View>
                <StatusPill label={task.status} tone={isDone ? colors.emerald : isReady ? colors.sapphire : colors.gold} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Offer candidates + owner summary */}
        <View style={[styles.panel, { width: isNarrow ? '100%' : 340, backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.sm }]}>
          <PanelHeader title="Offer Candidates" meta={`${offerCandidates.length} profiles`} />
          {offerCandidates.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>No offer-stage candidates</Text>
              <Text style={[styles.emptyStateSub, { color: colors.textMuted }]}>Move candidates to Offer stage to see them here</Text>
            </View>
          )}
          {offerCandidates.map(c => {
            const tone = STAGE_CONFIG[c.stage]?.tone || colors.gold;
            return (
              <View key={c.id} style={[styles.offerCandidateCard, { borderBottomColor: colors.border }]}>
                <ScoreRing score={c.score} small />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>{c.name}</Text>
                  <Text style={[styles.rowMeta, { color: colors.textMuted }]}>{c.targetRole} · {c.experienceYears} yrs</Text>
                  <View style={styles.offerCandidateMeta}>
                    <Text style={[styles.offerSalary, { color: colors.gold }]}>{c.salaryExpectation}</Text>
                    <StatusPill label={c.stage} tone={tone} />
                  </View>
                  {c.offerDetails && <Text style={[styles.rowMeta, { color: colors.emerald, marginTop: 4 }]}>{c.offerDetails}</Text>}
                  {/* Onboard action */}
                  {c.stage === 'Offer' && perms.canOnboard && (
                    <TouchableOpacity activeOpacity={0.86} onPress={() => onMoveStage(c.id, 'Offer', 'Onboarding initiated')}
                      style={[styles.scheduleBtn, { borderColor: `${colors.emerald}45`, backgroundColor: `${colors.emerald}12`, marginTop: 8 }]}>
                      <Text style={[styles.scheduleBtnText, { color: colors.emerald }]}>START ONBOARDING</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
          <View style={[styles.onboardingCheckSummary, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted, marginBottom: 10 }]}>TASK OWNERS</Text>
            {Object.entries(ownerColors).map(([owner, tone]) => {
              const ownerTasks = tasks.filter(t => t.owner === owner);
              const ownerDone = ownerTasks.filter(t => t.status === 'Done').length;
              return (
                <View key={owner} style={styles.ownerRow}>
                  <View style={[styles.ownerDot, { backgroundColor: tone }]} />
                  <Text style={[styles.ownerName, { color: colors.textSecondary }]}>{owner}</Text>
                  <View style={[styles.ownerProgressBar, { backgroundColor: `${tone}20` }]}>
                    <View style={[styles.ownerProgressFill, { backgroundColor: tone, width: ownerTasks.length ? `${(ownerDone / ownerTasks.length) * 100}%` as any : '0%' }]} />
                  </View>
                  <Text style={[styles.ownerProgress, { color: tone, fontFamily: typography.fontMono }]}>{ownerDone}/{ownerTasks.length}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// ─── Job Table ────────────────────────────────────────────────────────────────
function JobTable({ jobs }: { jobs: JobRequisition[] }) {
  const { colors, typography } = usePortalTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator>
      <View style={styles.tableWide}>
        <View style={[styles.tableHeader, { backgroundColor: colors.bg2, borderBottomColor: colors.border }]}>
          {['SL', 'Designation', 'Department', 'Country', 'Salary', 'Company / Project', 'Project Location', 'Status'].map((h, i) => (
            <Text key={h} style={[styles.th, { color: colors.textMuted, flex: i === 5 || i === 6 ? 2 : 1, fontFamily: typography.fontMono }]}>{h}</Text>
          ))}
        </View>
        {jobs.map(job => (
          <View key={job.id} style={[styles.tableRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.td, { color: colors.textMuted, flex: 1, fontFamily: typography.fontMono }]}>{job.serialNo}</Text>
            <Text style={[styles.tdStrong, { color: colors.textPrimary, flex: 1 }]}>{job.designation}</Text>
            <Text style={[styles.td, { color: colors.textSecondary, flex: 1 }]}>{job.department}</Text>
            <Text style={[styles.td, { color: colors.textSecondary, flex: 1 }]}>{job.country}</Text>
            <Text style={[styles.td, { color: colors.textSecondary, flex: 1 }]}>{formatMoney(job.currency, job.salaryMin)} – {formatMoney(job.currency, job.salaryMax)}</Text>
            <Text style={[styles.td, { color: colors.textSecondary, flex: 2 }]}>{job.company} / {job.project}</Text>
            <Text style={[styles.td, { color: colors.textSecondary, flex: 2 }]}>{job.projectLocation}</Text>
            <View style={{ flex: 1 }}>
              <StatusPill label={job.status} tone={job.status === 'Draft' ? colors.gold : colors.emerald} />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────
function Field({ label, value, onChangeText, placeholder, multiline, keyboardType }: {
  label: string; value: string; onChangeText: (v: string) => void;
  placeholder?: string; multiline?: boolean; keyboardType?: 'default' | 'numeric';
}) {
  const { colors } = usePortalTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
      <TextInput
        value={value} onChangeText={onChangeText} placeholder={placeholder}
        placeholderTextColor={colors.textMuted} multiline={multiline}
        keyboardType={keyboardType} textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.input, multiline && styles.textArea, { color: colors.textPrimary, backgroundColor: colors.bg2, borderColor: colors.border },
        Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null]}
      />
    </View>
  );
}

// ─── Select2-style Dropdown (Modal-based — no z-index clipping) ──────────────
function PremiumDropdown({ label, options, selectedValue, selectedText, onSelect }: {
  label: string; options: SelectOption[];
  selectedValue?: string; selectedText?: string;
  onSelect: (o: SelectOption) => void;
}) {
  const { colors, typography, shadows } = usePortalTheme();
  const { width: winW, height: winH } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [panelLayout, setPanelLayout] = useState<{ x: number; y: number; w: number; below: boolean } | null>(null);
  const controlRef = useRef<View>(null);
  const searchRef = useRef<TextInput>(null);

  const selected = options.find(o => o.value === selectedValue || o.text === selectedText)
    || options[0]
    || { value: selectedValue || selectedText || '', text: selectedText || selectedValue || '' };

  const filtered = search.trim()
    ? options.filter(o =>
      o.text.toLowerCase().includes(search.toLowerCase()) ||
      o.value.toLowerCase().includes(search.toLowerCase()) ||
      (o.meta || '').toLowerCase().includes(search.toLowerCase())
    )
    : options;

  // Measure the control's position on screen so the Modal panel can anchor to it
  const handleOpen = () => {
    if (open) { setOpen(false); return; }
    controlRef.current?.measureInWindow((x, y, w, h) => {
      const PANEL_H = 340;
      const spaceBelow = winH - (y + h);
      const below = spaceBelow >= PANEL_H || spaceBelow >= winH / 2;
      setPanelLayout({ x, y: y + h + 4, w, below });
      setSearch('');
      setOpen(true);
      setTimeout(() => searchRef.current?.focus(), 60);
    });
  };

  const handleClose = () => { setOpen(false); setSearch(''); };

  const handleSelect = (opt: SelectOption) => {
    onSelect(opt);
    handleClose();
  };

  // Panel top position: below control, or above if not enough space
  const panelTop = panelLayout
    ? panelLayout.below
      ? panelLayout.y
      : panelLayout.y - 344 - 8   // flip upward
    : 0;

  return (
    <View style={styles.s2Wrap}>
      {/* ── Label ── */}
      <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>

      {/* ── Control (trigger) ── */}
      <TouchableOpacity
        ref={controlRef as any}
        activeOpacity={0.88}
        onPress={handleOpen}
        style={[
          styles.s2Control,
          {
            backgroundColor: colors.bg2,
            borderColor: open ? colors.gold : colors.border,
          },
        ]}
      >
        {/* Selected tag chip */}
        <View style={styles.s2TagRow}>
          <View style={[styles.s2Tag, { backgroundColor: `${colors.gold}16`, borderColor: `${colors.gold}40` }]}>
            <View style={[styles.s2TagCode, { backgroundColor: `${colors.gold}28` }]}>
              <Text style={[styles.s2TagCodeText, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>
                {selected.value}
              </Text>
            </View>
            <Text style={[styles.s2TagLabel, { color: colors.textPrimary }]} numberOfLines={1}>
              {selected.text}
            </Text>
            {!!selected.meta && (
              <Text style={[styles.s2TagMeta, { color: colors.textMuted }]} numberOfLines={1}>
                — {selected.meta}
              </Text>
            )}
          </View>
        </View>
        {/* Arrow divider */}
        <View style={[styles.s2Arrow, { borderLeftColor: colors.border }]}>
          <Text style={[styles.s2ArrowIcon, { color: open ? colors.gold : colors.textMuted }]}>
            {open ? '▲' : '▼'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* ── Modal overlay — renders above EVERYTHING, no z-index fights ── */}
      <Modal
        visible={open}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={handleClose}
      >
        {/* Backdrop — tap outside to close */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.s2Backdrop} />
        </TouchableWithoutFeedback>

        {/* Panel — absolutely positioned at measured anchor */}
        {panelLayout && (
          <View
            style={[
              styles.s2Panel,
              {
                position: 'absolute',
                top: panelTop,
                left: panelLayout.x,
                width: Math.max(panelLayout.w, 280),
                backgroundColor: colors.bgCard,
                borderColor: colors.gold,
                // hard shadow so it floats clearly above everything
                shadowColor: '#000',
                shadowOpacity: 0.28,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 6 },
                elevation: 32,
              },
            ]}
          >
            {/* ── Search box ── */}
            <View style={[styles.s2SearchBox, { borderBottomColor: colors.border, backgroundColor: colors.bg2 }]}>
              <Text style={[styles.s2SearchIcon, { color: colors.textMuted }]}>⌕</Text>
              <TextInput
                ref={searchRef}
                value={search}
                onChangeText={setSearch}
                placeholder="Search..."
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.s2SearchInput,
                  { color: colors.textPrimary, borderColor: `${colors.gold}50`, backgroundColor: colors.bg2 },
                  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null,
                ]}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Text style={[styles.s2SearchClear, { color: colors.textMuted }]}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* ── Results count bar ── */}
            <View style={[styles.s2ResultsBar, { borderBottomColor: colors.border, backgroundColor: `${colors.gold}07` }]}>
              <Text style={[styles.s2ResultsText, { color: colors.textMuted, fontFamily: typography.fontMono }]}>
                {filtered.length} / {options.length} options
                {search.trim() ? `  ·  "${search}"` : ''}
              </Text>
            </View>

            {/* ── Options list ── */}
            <ScrollView
              style={styles.s2List}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {filtered.length === 0 && (
                <View style={styles.s2Empty}>
                  <Text style={[styles.s2EmptyText, { color: colors.textMuted }]}>No results for "{search}"</Text>
                </View>
              )}
              {filtered.map((opt, idx) => {
                const isSel = opt.value === selected.value;
                const isLast = idx === filtered.length - 1;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    activeOpacity={0.78}
                    onPress={() => handleSelect(opt)}
                    style={[
                      styles.s2Option,
                      {
                        backgroundColor: isSel ? `${colors.gold}14` : 'transparent',
                        borderBottomColor: isLast ? 'transparent' : colors.border,
                      },
                    ]}
                  >
                    {/* Left accent stripe */}
                    <View style={[styles.s2OptionStripe, { backgroundColor: isSel ? colors.gold : 'transparent' }]} />

                    {/* Content */}
                    <View style={styles.s2OptionBody}>
                      <View style={styles.s2OptionTop}>
                        <Text
                          style={[styles.s2OptionText, { color: isSel ? colors.gold : colors.textPrimary }]}
                          numberOfLines={1}
                        >
                          {opt.text}
                        </Text>
                        <View style={[
                          styles.s2OptionCode,
                          {
                            backgroundColor: isSel ? `${colors.gold}22` : `${colors.gold}0C`,
                            borderColor: isSel ? `${colors.gold}55` : `${colors.gold}22`,
                          },
                        ]}>
                          <Text style={[styles.s2OptionCodeText, { color: isSel ? colors.gold : colors.textMuted, fontFamily: typography.fontMono }]} numberOfLines={1}>
                            {opt.value}
                          </Text>
                        </View>
                      </View>
                      {!!opt.meta && (
                        <Text style={[styles.s2OptionMeta, { color: isSel ? `${colors.gold}AA` : colors.textMuted }]} numberOfLines={1}>
                          {opt.meta}
                        </Text>
                      )}
                    </View>

                    {/* Checkmark circle */}
                    {isSel && (
                      <View style={[styles.s2Check, { backgroundColor: colors.gold }]}>
                        <Text style={styles.s2CheckText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

// ─── Selected Option Audit ────────────────────────────────────────────────────
function SelectedOptionAudit({ options }: { options: { field: string; option: SelectOption }[] }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[styles.auditBox, { borderColor: colors.border, backgroundColor: colors.bg2 }]}>
      <Text style={[styles.auditTitle, { color: colors.textPrimary }]}>Selected Dropdown Values</Text>
      <View style={[styles.auditColHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.auditColLabel, { color: colors.gold, fontFamily: typography.fontMono, flex: 1 }]}>FIELD</Text>
        <Text style={[styles.auditColLabel, { color: colors.gold, fontFamily: typography.fontMono, flex: 1 }]}>VALUE</Text>
        <Text style={[styles.auditColLabel, { color: colors.gold, fontFamily: typography.fontMono, flex: 1.5 }]}>TEXT</Text>
      </View>
      {options.map(item => (
        <View key={item.field} style={[styles.auditRow, { borderBottomColor: colors.border }]}>
          <Text style={[styles.auditCellField, { color: colors.textSecondary }]} numberOfLines={1}>{item.field}</Text>
          <View style={[styles.auditValuePill, { backgroundColor: `${colors.gold}12`, borderColor: `${colors.gold}28` }]}>
            <Text style={[styles.auditValueText, { color: colors.gold, fontFamily: typography.fontMono }]} numberOfLines={1}>{item.option.value}</Text>
          </View>
          <Text style={[styles.auditCellText, { color: colors.textPrimary }]} numberOfLines={1}>{item.option.text}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Section Divider ──────────────────────────────────────────────────────────
function SectionDivider({ label }: { label: string }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[styles.sectionDivider, { borderTopColor: colors.border }]}>
      <Text style={[styles.sectionLabel, { color: colors.textMuted, fontFamily: typography.fontMono, backgroundColor: colors.bgCard }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

// ─── Metric ───────────────────────────────────────────────────────────────────
function Metric({ label, value, tone }: { label: string; value: string | number; tone: string }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[styles.metric, { borderColor: `${tone}35`, backgroundColor: `${tone}10` }]}>
      <Text style={[styles.metricLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
      <Text style={[styles.metricValue, { color: tone, fontFamily: typography.fontMono }]}>{value}</Text>
    </View>
  );
}

// ─── Panel Header ─────────────────────────────────────────────────────────────
function PanelHeader({ title, meta, accent }: { title: string; meta: string; accent?: boolean }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[styles.panelHeader, { borderBottomColor: colors.border, backgroundColor: accent ? `${colors.gold}07` : 'transparent' }]}>
      <View style={styles.panelHeaderLeft}>
        {accent && <View style={[styles.panelAccentBar, { backgroundColor: colors.gold }]} />}
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>{title}</Text>
      </View>
      <Text style={[styles.panelMeta, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{meta}</Text>
    </View>
  );
}

// ─── Info Tile ────────────────────────────────────────────────────────────────
function InfoTile({ label, value }: { label: string; value: string }) {
  const { colors, typography } = usePortalTheme();
  return (
    <View style={[styles.infoTile, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.textMuted, fontFamily: typography.fontMono }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.textPrimary }]} numberOfLines={2}>{value}</Text>
    </View>
  );
}

// ─── Status Pill ──────────────────────────────────────────────────────────────
function StatusPill({ label, tone }: { label: string; tone: string }) {
  return (
    <View style={[styles.statusPill, { backgroundColor: `${tone}14`, borderColor: `${tone}38` }]}>
      <View style={[styles.statusDot, { backgroundColor: tone }]} />
      <Text style={[styles.statusLabel, { color: tone }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

// ─── Score Ring ───────────────────────────────────────────────────────────────
function ScoreRing({ score, small }: { score: number; small?: boolean }) {
  const { colors, typography } = usePortalTheme();
  const tone = score >= 82 ? colors.emerald : score >= 65 ? colors.gold : colors.ruby;
  return (
    <View style={[small ? styles.scoreSmall : styles.scoreRing, { borderColor: tone, backgroundColor: `${tone}12` }]}>
      <Text style={[small ? styles.scoreSmallText : styles.scoreRingText, { color: tone, fontFamily: typography.fontMono }]}>{score}</Text>
      {!small && <Text style={[styles.scoreUnit, { color: colors.textMuted }]}>AI SCORE</Text>}
    </View>
  );
}

// ─── Candidate Mini ───────────────────────────────────────────────────────────
function CandidateMini({ candidate }: { candidate: Candidate }) {
  const { colors } = usePortalTheme();
  return (
    <View style={[styles.candidateMini, { borderBottomColor: colors.border }]}>
      <ScoreRing score={candidate.score} small />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>{candidate.name}</Text>
        <Text style={[styles.rowMeta, { color: colors.textMuted }]} numberOfLines={1}>{candidate.targetRole} · {candidate.experienceYears} yrs · {candidate.stage}</Text>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, padding: 12 },
  scrollContent: { gap: 12, paddingBottom: 24 },

  // Header
  header: { borderWidth: 1, padding: 18, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  headerLeft: { flex: 1, minWidth: 280, gap: 6 },
  headerBadge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  headerBadgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  title: { fontSize: 24, fontWeight: '900' },
  subtitle: { fontSize: 12, lineHeight: 18 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: { flexGrow: 1, minWidth: 96, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 9 },
  metricLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  metricValue: { marginTop: 4, fontSize: 18, fontWeight: '900' },

  // Layout
  grid: { gap: 12, alignItems: 'stretch' },
  mainPanel: { flex: 1 },
  sideStack: { gap: 12 },
  panel: { borderWidth: 1, overflow: 'hidden' },

  // Panel Header
  panelHeader: { minHeight: 50, borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  panelHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  panelAccentBar: { width: 3, height: 18, borderRadius: 2 },
  panelTitle: { fontSize: 13, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  panelMeta: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },

  // Section Divider
  sectionDivider: { marginHorizontal: 16, marginTop: 14, marginBottom: 2, borderTopWidth: 1, alignItems: 'flex-start' },
  sectionLabel: { marginTop: -9, paddingHorizontal: 8, fontSize: 9, fontWeight: '900', letterSpacing: 1 },

  // Job Hero
  jobHero: { padding: 16, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  jobTitleBlock: { flex: 1, minWidth: 0 },
  jobTitle: { fontSize: 20, fontWeight: '900' },
  jobSub: { marginTop: 4, fontSize: 12, fontWeight: '700' },
  bodyText: { paddingHorizontal: 16, paddingBottom: 12, fontSize: 12, lineHeight: 19 },
  detailGrid: { paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  infoTile: { flexGrow: 1, flexBasis: 170, borderWidth: 1, borderRadius: 8, padding: 10, minHeight: 62 },
  infoLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  infoValue: { marginTop: 5, fontSize: 12, fontWeight: '800', lineHeight: 16 },
  requirements: { paddingHorizontal: 16, paddingBottom: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reqChip: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 },
  reqText: { fontSize: 11, fontWeight: '800' },

  // Form
  formGrid: { gap: 18, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 },
  formColumn: { flex: 1, gap: 12 },
  inlineFields: { flexDirection: 'row', gap: 10 },
  descPad: { paddingHorizontal: 16, paddingBottom: 4 },
  previewBody: { padding: 16, gap: 10 },
  field: { flex: 1, gap: 6 },
  label: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.4 },
  input: { minHeight: 42, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  textArea: { minHeight: 138, lineHeight: 19 },

  // ── Select2-style Dropdown ──────────────────────────────────────────────────
  s2Wrap: { flex: 1, gap: 6 },

  // Control (closed trigger box)
  s2Control: {
    minHeight: 52, borderWidth: 1.5, borderRadius: 8,
    flexDirection: 'row', alignItems: 'center',
    paddingLeft: 10, paddingRight: 0, paddingVertical: 6,
    overflow: 'hidden',
  },
  s2TagRow: { flex: 1, minWidth: 0 },
  s2Tag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 5,
    alignSelf: 'flex-start', maxWidth: '100%',
  },
  s2TagCode: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  s2TagCodeText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  s2TagLabel: { fontSize: 13, fontWeight: '800', flexShrink: 1 },
  s2TagMeta: { fontSize: 10, fontWeight: '600', flexShrink: 1 },
  s2Arrow: {
    width: 36, alignSelf: 'stretch',
    alignItems: 'center', justifyContent: 'center', borderLeftWidth: 1,
  },
  s2ArrowIcon: { fontSize: 10, fontWeight: '900' },

  // Modal backdrop — full screen transparent tap-to-close layer
  s2Backdrop: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
  },

  // Floating panel — positioned absolutely inside Modal
  s2Panel: {
    borderWidth: 1.5, borderRadius: 10, overflow: 'hidden',
  },

  // Search box
  s2SearchBox: {
    flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, paddingHorizontal: 10, paddingVertical: 8, gap: 8,
  },
  s2SearchIcon: { fontSize: 16, width: 22, textAlign: 'center' },
  s2SearchInput: {
    flex: 1, fontSize: 13, height: 36,
    borderWidth: 1, borderRadius: 6, paddingHorizontal: 10,
  },
  s2SearchClear: { fontSize: 13, fontWeight: '900', paddingHorizontal: 4 },

  // Results count bar
  s2ResultsBar: { borderBottomWidth: 1, paddingHorizontal: 12, paddingVertical: 5 },
  s2ResultsText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.3 },

  // Options list
  s2List: { maxHeight: 260 },
  s2Empty: { padding: 20, alignItems: 'center' },
  s2EmptyText: { fontSize: 12, fontWeight: '700' },

  // Single option row
  s2Option: {
    flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, minHeight: 52,
  },
  s2OptionStripe: { width: 3, alignSelf: 'stretch' },
  s2OptionBody: { flex: 1, paddingHorizontal: 12, paddingVertical: 9, gap: 3 },
  s2OptionTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  s2OptionText: { flex: 1, fontSize: 13, fontWeight: '800' },
  s2OptionCode: {
    borderWidth: 1, borderRadius: 5,
    paddingHorizontal: 7, paddingVertical: 2, flexShrink: 0,
  },
  s2OptionCodeText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.4 },
  s2OptionMeta: { fontSize: 10, fontWeight: '600', lineHeight: 14 },
  s2Check: {
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', marginRight: 12, flexShrink: 0,
  },
  s2CheckText: { color: '#fff', fontSize: 11, fontWeight: '900' },

  // Audit
  auditBox: { marginTop: 12, borderWidth: 1, borderRadius: 10, overflow: 'hidden' },
  auditTitle: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 8, fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.4 },
  auditColHeader: { borderBottomWidth: 1, flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 7, gap: 8, alignItems: 'center' },
  auditColLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  auditRow: { borderBottomWidth: 1, flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 8, gap: 8, alignItems: 'center' },
  auditCellField: { flex: 1, fontSize: 10, fontWeight: '800' },
  auditValuePill: { flex: 1, borderWidth: 1, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 3 },
  auditValueText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.3 },
  auditCellText: { flex: 1.5, fontSize: 10, fontWeight: '800' },

  // Footer
  footerActions: { padding: 16, borderTopWidth: 1, borderTopColor: 'rgba(128,128,128,0.16)', alignItems: 'flex-end' },
  primaryBtn: { minHeight: 44, borderRadius: 8, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900', letterSpacing: 0.6 },
  scheduleBtn: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9, alignItems: 'center' },
  scheduleBtnText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },

  // Schedule row (dashboard)
  scheduleRow: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },

  // Candidate Mini
  candidateMini: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },

  // Tables
  tableWide: { minWidth: 1180 },
  tableHeader: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  tableRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  th: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  td: { fontSize: 12, fontWeight: '600', lineHeight: 17 },
  tdStrong: { fontSize: 12, fontWeight: '900', lineHeight: 17 },
  rowTitle: { fontSize: 12, fontWeight: '900' },
  rowMeta: { marginTop: 3, fontSize: 10, fontWeight: '700' },

  // Status Pill
  statusPill: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },

  // Score Ring
  scoreRing: { width: 78, height: 78, borderWidth: 2, borderRadius: 39, alignItems: 'center', justifyContent: 'center' },
  scoreRingText: { fontSize: 22, fontWeight: '900' },
  scoreUnit: { marginTop: 1, fontSize: 8, fontWeight: '900' },
  scoreSmall: { width: 42, height: 42, borderWidth: 2, borderRadius: 21, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  scoreSmallText: { fontSize: 13, fontWeight: '900' },

  // AI Result
  aiResultBox: { marginHorizontal: 16, marginBottom: 14, borderWidth: 1, borderRadius: 12, padding: 16, flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  aiResultBody: { flex: 1, minWidth: 0, gap: 8 },
  aiResultHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  aiResultStage: { fontSize: 13, fontWeight: '900' },
  aiResultExp: { fontSize: 11, fontWeight: '700' },
  aiTagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  aiTag: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  aiTagText: { fontSize: 10, fontWeight: '800' },

  // Criteria
  criteriaRow: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  criteriaBar: { width: 3, height: 32, borderRadius: 2 },
  ptsBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  ptsText: { fontSize: 11, fontWeight: '900' },

  // Pipeline summary
  pipelineSummary: { padding: 14, borderTopWidth: 1, gap: 8 },
  pipelineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pipelineDot: { width: 8, height: 8, borderRadius: 4 },
  pipelineLabel: { flex: 1, fontSize: 11, fontWeight: '700' },
  pipelineCount: { fontSize: 13, fontWeight: '900' },

  // Stage filter bar
  stageFilterBar: { borderBottomWidth: 1 },
  stageFilterContent: { paddingHorizontal: 14, gap: 4, flexDirection: 'row', alignItems: 'center' },
  stageFilterTab: { paddingHorizontal: 10, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 5 },
  stageFilterText: { fontSize: 11, fontWeight: '800' },
  stageFilterBadge: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  stageFilterBadgeText: { fontSize: 9, fontWeight: '900' },

  // Candidate card grid
  candidateCardGrid: { padding: 12, gap: 10 },
  candidateCard: { borderWidth: 1, overflow: 'hidden' },
  candidateCardHeader: { padding: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderBottomWidth: 1 },
  candidateName: { fontSize: 14, fontWeight: '900' },
  candidateEmail: { fontSize: 10, marginTop: 2 },
  candidateMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4, flexWrap: 'wrap' },
  candidateMetaText: { fontSize: 11, fontWeight: '700' },
  candidateMetaDot: { fontSize: 11 },
  candidateCardActions: { gap: 6, alignItems: 'flex-end' },
  expandBtn: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  expandBtnText: { fontSize: 10, fontWeight: '900' },

  // Candidate info row
  candidateInfoRow: { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  candidateInfoItem: { flex: 1 },

  // Stage selector
  stageSelectorRow: { borderBottomWidth: 1, paddingVertical: 10 },
  stageSelectorLabel: { paddingHorizontal: 14, marginBottom: 6, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  stageSelectorChips: { paddingHorizontal: 14, gap: 6, flexDirection: 'row' },
  stageChip: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  stageChipIcon: { fontSize: 11, fontWeight: '900' },
  stageChipText: { fontSize: 10, fontWeight: '800' },

  // Candidate expanded
  candidateExpanded: { borderBottomWidth: 1, padding: 14, gap: 10 },
  expandedCols: { flexDirection: 'row', gap: 14 },
  expandedCol: { flex: 1, gap: 6 },
  expandedColTitle: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginBottom: 2 },
  expandedItem: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  expandedDot: { fontSize: 11, fontWeight: '900', width: 14 },
  expandedText: { flex: 1, fontSize: 11, fontWeight: '700', lineHeight: 16 },
  cvSummaryText: { fontSize: 11, lineHeight: 17, borderTopWidth: 1, paddingTop: 10, fontStyle: 'italic' },

  // Card footer
  candidateCardFooter: { paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  candidateId: { fontSize: 10, fontWeight: '700' },

  // Interview stats
  interviewStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  interviewStatCard: { flex: 1, minWidth: 120, borderWidth: 1, borderRadius: 10, padding: 14, alignItems: 'center' },
  interviewStatValue: { fontSize: 28, fontWeight: '900' },
  interviewStatLabel: { fontSize: 10, fontWeight: '700', marginTop: 4, textAlign: 'center' },

  // Interview slot card
  interviewSlotCard: { flexDirection: 'row', borderBottomWidth: 1 },
  interviewSlotAccent: { width: 4 },
  interviewSlotMain: { flex: 1, padding: 14, gap: 10 },
  interviewSlotTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  interviewCandidateName: { fontSize: 14, fontWeight: '900' },
  interviewSlotId: { fontSize: 10, marginTop: 2 },
  interviewSlotDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  interviewDetailItem: { gap: 3 },
  interviewDetailLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  interviewDetailValue: { fontSize: 12, fontWeight: '800' },
  modeBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  modeBadgeText: { fontSize: 10, fontWeight: '900' },

  // Ready slot card
  readySlotCard: { padding: 14, borderBottomWidth: 1 },
  readySlotTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },

  // Empty state
  emptyState: { padding: 24, alignItems: 'center', gap: 6 },
  emptyStateText: { fontSize: 13, fontWeight: '800' },
  emptyStateSub: { fontSize: 11, fontWeight: '600', textAlign: 'center', lineHeight: 16 },

  // Onboarding
  onboardingBanner: { borderWidth: 1, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' },
  onboardingBannerLeft: { gap: 4 },
  onboardingBannerTitle: { fontSize: 16, fontWeight: '900' },
  onboardingBannerSub: { fontSize: 12, fontWeight: '700' },
  onboardingProgressWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 200 },
  onboardingProgressTrack: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  onboardingProgressFill: { height: 8, borderRadius: 4 },
  onboardingProgressPct: { fontSize: 16, fontWeight: '900', minWidth: 44, textAlign: 'right' },
  onboardingTaskRow: { paddingHorizontal: 14, paddingVertical: 14, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  onboardingStep: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  onboardingStepText: { fontSize: 12, fontWeight: '900' },
  onboardingTaskTitle: { fontSize: 13, fontWeight: '800', lineHeight: 18 },
  onboardingTaskMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
  ownerBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  ownerBadgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  onboardingDue: { fontSize: 10, fontWeight: '700' },
  offerCandidateCard: { padding: 14, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  offerCandidateMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  offerSalary: { fontSize: 11, fontWeight: '900' },
  onboardingCheckSummary: { padding: 14, borderTopWidth: 1, gap: 8 },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ownerDot: { width: 8, height: 8, borderRadius: 4 },
  ownerName: { flex: 1, fontSize: 12, fontWeight: '700' },
  ownerProgress: { fontSize: 13, fontWeight: '900' },

  // ── Toast notification ──────────────────────────────────────────────────────
  toast: {
    position: 'absolute', top: 12, right: 12, left: 12, zIndex: 9999,
    borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center',
    shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 20,
  },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '800', flex: 1 },

  // ── Role switcher ───────────────────────────────────────────────────────────
  roleSwitcher: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 },
  roleSwitcherLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  roleChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  roleDot: { width: 7, height: 7, borderRadius: 4 },
  roleChipText: { fontSize: 11, fontWeight: '800' },

  // ── Job status control ──────────────────────────────────────────────────────
  jobStatusRow: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  jobStatusChips: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  jobStatusChip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5 },
  jobStatusDot: { width: 6, height: 6, borderRadius: 3 },
  jobStatusText: { fontSize: 10, fontWeight: '800' },

  // ── Draft banner ────────────────────────────────────────────────────────────
  draftBanner: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  draftBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  draftBadgeText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  draftHint: { fontSize: 11, fontWeight: '600', flex: 1 },

  // ── AI flow note ────────────────────────────────────────────────────────────
  aiFlowNote: { fontSize: 10, fontWeight: '700', marginTop: 4, fontStyle: 'italic' },

  // ── Stage pipeline (visual flow bar on candidate card) ──────────────────────
  stagePipelineRow: { paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 2 },
  stagePipelineStep: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, alignItems: 'center', minWidth: 60 },
  stagePipelineIcon: { fontSize: 13, fontWeight: '900' },
  stagePipelineLabel: { fontSize: 8, fontWeight: '800', marginTop: 2, letterSpacing: 0.3 },
  stagePipelineArrow: { width: 12, height: 2, borderRadius: 1 },

  // ── Note input on candidate card ────────────────────────────────────────────
  noteRow: { paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 1 },
  noteInput: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 7, fontSize: 11, minHeight: 34 },

  // ── Stage history timeline ──────────────────────────────────────────────────
  historyPanel: { padding: 14, borderBottomWidth: 1, gap: 10 },
  historyTitle: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginBottom: 4 },
  historyItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  historyDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4, flexShrink: 0 },
  historyItemTop: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  historyStage: { fontSize: 11, fontWeight: '900' },
  historyRoleBadge: { borderWidth: 1, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  historyRoleText: { fontSize: 9, fontWeight: '900' },
  historyTs: { fontSize: 9, fontWeight: '700' },
  historyNote: { fontSize: 11, fontWeight: '600', marginTop: 2, lineHeight: 16 },

  // ── Rejection / Offer boxes ─────────────────────────────────────────────────
  rejectionBox: { borderWidth: 1, borderRadius: 8, padding: 10, marginTop: 8 },
  rejectionLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginBottom: 4 },
  rejectionText: { fontSize: 11, fontWeight: '700', lineHeight: 16 },
  offerBox: { borderWidth: 1, borderRadius: 8, padding: 10, marginTop: 8 },
  offerLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginBottom: 4 },
  offerText: { fontSize: 11, fontWeight: '700', lineHeight: 16 },

  // ── Interview status chips & post-actions ───────────────────────────────────
  interviewStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  interviewStatusChip: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 5 },
  interviewStatusChipText: { fontSize: 10, fontWeight: '800' },
  interviewPostActions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 4 },

  // ── Owner progress bar ──────────────────────────────────────────────────────
  ownerProgressBar: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  ownerProgressFill: { height: 6, borderRadius: 3 },
});
