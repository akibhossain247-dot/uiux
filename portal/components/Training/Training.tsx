/**
 * TRAINING MODULE v18.0 — Light Theme · Sub-Menu Routing · Responsive Table
 * ─────────────────────────────────────────────────────────────────────────────
 * Sub-menu routing via forcedTab prop:
 *   training / training_flow → Training Full Flow (all 4 tabs)
 *   course_mgmt              → Course Management  (table + CRUD)
 *   training_calendar        → Training Calendar  (schedule grid)
 *   skill_matrix             → Skill Matrix       (employee × skill grid)
 *
 * Responsive breakpoints:
 *   Phone  (<480 px)  → Card-only view
 *   Tablet (480–1099) → Horizontal-scrollable table
 *   Desktop (≥1100)   → Full-width adaptive table
 */
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform, Animated, Easing, useWindowDimensions,
} from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

// ── BREAKPOINTS ────────────────────────────────────────────────────
const BP = { sm: 480, md: 768, lg: 1100, xl: 1400 };
const PAGE_SIZES = [10, 25, 50, 100];
// Minimum rendered table width when horizontal-scrolling on tablet
const TABLE_MIN_W = 680;

// ── FORCED LIGHT THEME OVERLAY ─────────────────────────────────────
const LIGHT = {
  bg: '#F8FAFC',
  bg2: '#EDF2F7',
  bgCard: '#FFFFFF',
  bgCard2: '#F7FAFC',
  bgCard3: '#EBF4FF',
  border: '#E2E8F0',
  borderActive: '#CBD5E0',
  textPrimary: '#1A202C',
  textSecondary: '#4A5568',
  textMuted: '#718096',
  gold: '#B7791F',
  goldUltra: '#FFFBEB',
  emerald: '#276749',
  ruby: '#C53030',
  sapphire: '#2B6CB0',
  amber: '#C05621',
  violet: '#6B46C1',
  teal: '#2C7A7B',
  tableHead: '#F0F4F8',
  tableAlt: '#FAFBFC',
  shadow: 'rgba(0,0,0,0.06)',
};

// ── TYPES ──────────────────────────────────────────────────────────
type CourseCategory = 'Certification' | 'Professional' | 'Compliance' | 'Executive' | 'Digital' | 'Leadership' | 'Technical' | 'Soft Skills' | 'Health & Safety' | 'Finance';
type DeliveryMode = 'Online' | 'On-Site' | 'Classroom' | 'Hybrid' | 'Self-Paced' | 'Workshop' | 'Webinar';
type CourseStatus = 'Active' | 'Draft' | 'Archived';
type EnrollStatus = 'not_started' | 'in_progress' | 'completed' | 'expired';
type NavTab = 'catalog' | 'my_training' | 'certs' | 'publish';
type SortDir = 'asc' | 'desc';
type ViewMode = 'table' | 'card';

interface Mentor { id: string; name: string; role: string; avatar: string; rating: number; }
interface Course {
  id: string; title: string; category: CourseCategory; description: string;
  tags: string[]; deliveryMode: DeliveryMode; hours: number; certBody: string;
  isMandatory: boolean; fundingScheme?: string; mentors: Mentor[];
  schedule?: { startDate: string; endDate: string; venue: string; seats: number };
  status: CourseStatus; enrolled: number; maxEnroll: number;
}
interface EnrollmentRecord {
  courseId: string; employeeId: string; employeeName: string; dept: string;
  enrollStatus: EnrollStatus; startDate: string | null; completedDate: string | null;
  expiryDate: string | null; progressPct: number; certNo: string | null;
}

// ── STATIC DATA ────────────────────────────────────────────────────
const MENTORS: Mentor[] = [
  { id: 'M1', name: 'Rajesh Kumar', role: 'WSH Specialist', avatar: 'RK', rating: 4.9 },
  { id: 'M2', name: 'Sarah Tan', role: 'PMP Certified Coach', avatar: 'ST', rating: 4.8 },
  { id: 'M3', name: 'David Lim', role: 'BCA Accredited Trainer', avatar: 'DL', rating: 4.7 },
  { id: 'M4', name: 'Priya Nair', role: 'Strategy Consultant', avatar: 'PN', rating: 4.9 },
  { id: 'M5', name: 'James Wong', role: 'Digital Lead', avatar: 'JW', rating: 4.6 },
  { id: 'M6', name: 'Linda Chen', role: 'Leadership Coach', avatar: 'LC', rating: 4.8 },
  { id: 'M7', name: 'Ahmad Razif', role: 'Technical Trainer', avatar: 'AR', rating: 4.7 },
  { id: 'M8', name: 'Mei Ling Goh', role: 'Finance Educator', avatar: 'MG', rating: 4.5 },
  { id: 'M9', name: 'Kevin Ooi', role: 'Health & Safety Expert', avatar: 'KO', rating: 4.8 },
  { id: 'M10', name: 'Fatimah Yusof', role: 'Soft Skills Facilitator', avatar: 'FY', rating: 4.6 },
];

const RAW: Omit<Course, 'id'>[] = [
  { title: 'WSH Safety Management', category: 'Certification', description: 'Comprehensive workplace safety training aligned with MOM WSH Act. Risk assessment, incident investigation, safety culture.', tags: ['MOM Certified', 'WSH Act', 'On-Site'], deliveryMode: 'On-Site', hours: 40, certBody: 'MOM', isMandatory: true, mentors: [MENTORS[0]], status: 'Active', enrolled: 128, maxEnroll: 150, schedule: { startDate: '2026-06-02', endDate: '2026-06-06', venue: 'Training Centre A, L3', seats: 30 } },
  { title: 'Project Management Professional', category: 'Professional', description: 'End-to-end project lifecycle mastery — scope, scheduling, risk, stakeholder communication, quality assurance.', tags: ['PMI Aligned', 'Hybrid', 'SkillsFuture'], deliveryMode: 'Hybrid', hours: 80, certBody: 'PMI', isMandatory: false, fundingScheme: 'SkillsFuture', mentors: [MENTORS[1]], status: 'Active', enrolled: 64, maxEnroll: 80, schedule: { startDate: '2026-07-07', endDate: '2026-07-18', venue: 'Virtual + HQ Boardroom', seats: 20 } },
  { title: 'BCA Site Supervisor Certification', category: 'Compliance', description: 'BCA site supervision requirements. Structural safety, materials testing, documentation standards, regulatory compliance.', tags: ['BCA Approved', 'Classroom', 'Exam Prep'], deliveryMode: 'Classroom', hours: 60, certBody: 'BCA', isMandatory: true, mentors: [MENTORS[2]], status: 'Active', enrolled: 92, maxEnroll: 100, schedule: { startDate: '2026-06-16', endDate: '2026-06-23', venue: 'BCA Academy, Braddell', seats: 25 } },
  { title: 'Strategic Business Consultancy', category: 'Executive', description: 'Executive programme: organizational strategy, management frameworks, digital transformation, client engagement.', tags: ['Executive', 'Self-Paced', 'SkillsFuture'], deliveryMode: 'Self-Paced', hours: 48, certBody: 'Executive', isMandatory: false, fundingScheme: 'SkillsFuture', mentors: [MENTORS[3]], status: 'Active', enrolled: 31, maxEnroll: 50, schedule: { startDate: '2026-08-01', endDate: '2026-08-31', venue: 'Online (Self-Paced)', seats: 50 } },
  { title: 'Digital Transformation Essentials', category: 'Digital', description: 'BIM, data analytics, project management software, AI-assisted decision making transforming construction.', tags: ['Technology', 'BIM', 'Online'], deliveryMode: 'Online', hours: 32, certBody: 'Technology', isMandatory: false, mentors: [MENTORS[4]], status: 'Active', enrolled: 156, maxEnroll: 200, schedule: { startDate: '2026-06-09', endDate: '2026-06-12', venue: 'Online (Zoom)', seats: 100 } },
  { title: 'Construction Leadership', category: 'Leadership', description: 'Build high-performing teams. Leadership styles, conflict resolution, performance management, inclusive culture.', tags: ['Leadership', 'HR Skills', 'Hybrid'], deliveryMode: 'Hybrid', hours: 24, certBody: 'Leadership', isMandatory: false, mentors: [MENTORS[5]], status: 'Active', enrolled: 77, maxEnroll: 90, schedule: { startDate: '2026-07-21', endDate: '2026-07-23', venue: 'HQ Conference Room B', seats: 18 } },
  { title: 'AutoCAD & BIM Fundamentals', category: 'Technical', description: 'Hands-on AutoCAD drafting and BIM modelling for construction professionals. 2D/3D workflows, clash detection.', tags: ['AutoCAD', 'BIM', 'Technical'], deliveryMode: 'Classroom', hours: 36, certBody: 'Autodesk', isMandatory: false, mentors: [MENTORS[6]], status: 'Active', enrolled: 45, maxEnroll: 60, schedule: { startDate: '2026-06-23', endDate: '2026-06-26', venue: 'IT Lab, Level 2', seats: 20 } },
  { title: 'Financial Reporting & Analysis', category: 'Finance', description: 'IFRS-aligned financial reporting, ratio analysis, cash flow management, and budgeting for project managers.', tags: ['IFRS', 'Finance', 'Online'], deliveryMode: 'Online', hours: 28, certBody: 'ACCA', isMandatory: false, fundingScheme: 'SkillsFuture', mentors: [MENTORS[7]], status: 'Active', enrolled: 38, maxEnroll: 60, schedule: { startDate: '2026-07-14', endDate: '2026-07-16', venue: 'Online (Teams)', seats: 60 } },
  { title: 'First Aid & Emergency Response', category: 'Health & Safety', description: 'Certified first aid, CPR, AED operation, emergency evacuation procedures for construction site personnel.', tags: ['First Aid', 'CPR', 'Mandatory'], deliveryMode: 'On-Site', hours: 16, certBody: 'St John', isMandatory: true, mentors: [MENTORS[8]], status: 'Active', enrolled: 210, maxEnroll: 250, schedule: { startDate: '2026-06-05', endDate: '2026-06-06', venue: 'Site Office, Tuas', seats: 30 } },
  { title: 'Effective Communication Skills', category: 'Soft Skills', description: 'Professional communication, presentation skills, active listening, and cross-cultural communication for diverse teams.', tags: ['Communication', 'Presentation', 'Soft'], deliveryMode: 'Workshop', hours: 12, certBody: 'Internal', isMandatory: false, mentors: [MENTORS[9]], status: 'Active', enrolled: 89, maxEnroll: 120, schedule: { startDate: '2026-06-30', endDate: '2026-06-30', venue: 'HQ Training Room', seats: 30 } },
  { title: 'Crane & Lifting Operations', category: 'Certification', description: 'MOM-approved crane operator certification. Rigging, load calculation, safety signals, pre-lift checks.', tags: ['MOM', 'Crane', 'Lifting'], deliveryMode: 'On-Site', hours: 56, certBody: 'MOM', isMandatory: true, mentors: [MENTORS[0]], status: 'Active', enrolled: 34, maxEnroll: 40, schedule: { startDate: '2026-07-28', endDate: '2026-08-01', venue: 'Yard Training Area', seats: 10 } },
  { title: 'Lean Construction Principles', category: 'Professional', description: 'Waste elimination, value stream mapping, last planner system, pull planning for construction project delivery.', tags: ['Lean', 'Agile', 'Professional'], deliveryMode: 'Hybrid', hours: 20, certBody: 'LCI', isMandatory: false, mentors: [MENTORS[1]], status: 'Active', enrolled: 52, maxEnroll: 70, schedule: { startDate: '2026-08-11', endDate: '2026-08-12', venue: 'HQ Boardroom', seats: 25 } },
  { title: 'Environmental Compliance', category: 'Compliance', description: 'NEA regulations, environmental impact assessment, waste management, noise and dust control on construction sites.', tags: ['NEA', 'Environment', 'Compliance'], deliveryMode: 'Classroom', hours: 16, certBody: 'NEA', isMandatory: true, mentors: [MENTORS[2]], status: 'Active', enrolled: 67, maxEnroll: 80, schedule: { startDate: '2026-06-19', endDate: '2026-06-19', venue: 'NEA Training Centre', seats: 30 } },
  { title: 'Data Analytics for Managers', category: 'Digital', description: 'Excel advanced, Power BI dashboards, data storytelling, KPI tracking for construction project managers.', tags: ['Power BI', 'Excel', 'Analytics'], deliveryMode: 'Online', hours: 24, certBody: 'Microsoft', isMandatory: false, fundingScheme: 'SkillsFuture', mentors: [MENTORS[4]], status: 'Active', enrolled: 103, maxEnroll: 150, schedule: { startDate: '2026-07-01', endDate: '2026-07-03', venue: 'Online (Zoom)', seats: 100 } },
  { title: 'Negotiation & Conflict Resolution', category: 'Soft Skills', description: 'Interest-based negotiation, mediation techniques, difficult conversations, and win-win outcomes for project teams.', tags: ['Negotiation', 'Conflict', 'Leadership'], deliveryMode: 'Workshop', hours: 8, certBody: 'Internal', isMandatory: false, mentors: [MENTORS[9]], status: 'Active', enrolled: 41, maxEnroll: 50, schedule: { startDate: '2026-08-18', endDate: '2026-08-18', venue: 'HQ Training Room', seats: 25 } },
  { title: 'Structural Engineering Basics', category: 'Technical', description: 'Fundamentals of structural analysis, load paths, foundation types, and reading structural drawings for site supervisors.', tags: ['Structural', 'Engineering', 'Technical'], deliveryMode: 'Classroom', hours: 32, certBody: 'IES', isMandatory: false, mentors: [MENTORS[6]], status: 'Active', enrolled: 28, maxEnroll: 40, schedule: { startDate: '2026-09-01', endDate: '2026-09-04', venue: 'IES Training Centre', seats: 20 } },
  { title: 'Payroll & HR Compliance', category: 'Finance', description: 'MOM Employment Act, CPF contributions, payroll processing, leave entitlements, and IR8A filing for HR professionals.', tags: ['MOM', 'CPF', 'HR', 'Payroll'], deliveryMode: 'Online', hours: 20, certBody: 'MOM', isMandatory: false, mentors: [MENTORS[7]], status: 'Active', enrolled: 55, maxEnroll: 80, schedule: { startDate: '2026-07-08', endDate: '2026-07-09', venue: 'Online (Teams)', seats: 60 } },
  { title: 'Mental Health First Aid', category: 'Health & Safety', description: 'Recognising mental health issues, supporting colleagues, crisis intervention, and building a psychologically safe workplace.', tags: ['Mental Health', 'Wellbeing', 'Mandatory'], deliveryMode: 'Workshop', hours: 14, certBody: 'MHFA', isMandatory: false, mentors: [MENTORS[8]], status: 'Active', enrolled: 76, maxEnroll: 100, schedule: { startDate: '2026-06-26', endDate: '2026-06-26', venue: 'HQ Training Room', seats: 30 } },
  { title: 'Advanced Excel & Macros', category: 'Technical', description: 'VBA macros, pivot tables, advanced formulas, data validation, and automation for construction quantity surveyors.', tags: ['Excel', 'VBA', 'Technical'], deliveryMode: 'Online', hours: 16, certBody: 'Microsoft', isMandatory: false, fundingScheme: 'SkillsFuture', mentors: [MENTORS[4]], status: 'Active', enrolled: 88, maxEnroll: 120, schedule: { startDate: '2026-07-22', endDate: '2026-07-23', venue: 'Online (Zoom)', seats: 80 } },
  { title: 'Contract Law for Engineers', category: 'Compliance', description: 'FIDIC contracts, SIA conditions, variation orders, claims management, and dispute resolution for construction professionals.', tags: ['FIDIC', 'Contract', 'Legal'], deliveryMode: 'Classroom', hours: 24, certBody: 'SIA', isMandatory: false, mentors: [MENTORS[2]], status: 'Active', enrolled: 33, maxEnroll: 50, schedule: { startDate: '2026-08-25', endDate: '2026-08-26', venue: 'SIA Building', seats: 25 } },
  { title: 'Scaffolding Safety Certification', category: 'Certification', description: 'Erection, dismantling, and inspection of scaffolding systems. MOM-approved scaffolder certification programme.', tags: ['MOM', 'Scaffolding', 'Safety'], deliveryMode: 'On-Site', hours: 48, certBody: 'MOM', isMandatory: true, mentors: [MENTORS[0]], status: 'Active', enrolled: 61, maxEnroll: 70, schedule: { startDate: '2026-09-07', endDate: '2026-09-11', venue: 'Yard Training Area', seats: 15 } },
  { title: 'Stakeholder Management', category: 'Professional', description: 'Identifying, mapping, and engaging stakeholders. Communication plans, expectation management, and reporting for complex projects.', tags: ['Stakeholder', 'Communication', 'PM'], deliveryMode: 'Webinar', hours: 8, certBody: 'PMI', isMandatory: false, mentors: [MENTORS[1]], status: 'Active', enrolled: 47, maxEnroll: 80, schedule: { startDate: '2026-07-10', endDate: '2026-07-10', venue: 'Online (Webinar)', seats: 100 } },
  { title: 'Diversity & Inclusion at Work', category: 'Soft Skills', description: 'Building inclusive teams, unconscious bias awareness, cross-cultural sensitivity, and equitable workplace practices.', tags: ['D&I', 'Culture', 'Soft Skills'], deliveryMode: 'Online', hours: 6, certBody: 'Internal', isMandatory: false, mentors: [MENTORS[9]], status: 'Active', enrolled: 134, maxEnroll: 200, schedule: { startDate: '2026-06-15', endDate: '2026-06-15', venue: 'Online (Self-Paced)', seats: 200 } },
  { title: 'Cost Estimation & QS Fundamentals', category: 'Finance', description: 'Bill of quantities, cost planning, tender pricing, and value engineering for quantity surveyors and project managers.', tags: ['QS', 'Cost', 'Finance'], deliveryMode: 'Classroom', hours: 40, certBody: 'SISV', isMandatory: false, mentors: [MENTORS[7]], status: 'Active', enrolled: 29, maxEnroll: 40, schedule: { startDate: '2026-09-14', endDate: '2026-09-17', venue: 'SISV Training Centre', seats: 20 } },
  { title: 'Electrical Safety for Supervisors', category: 'Health & Safety', description: 'Electrical hazard identification, lockout/tagout procedures, permit-to-work systems, and electrical incident investigation.', tags: ['Electrical', 'Safety', 'Permit'], deliveryMode: 'On-Site', hours: 20, certBody: 'EMA', isMandatory: true, mentors: [MENTORS[8]], status: 'Active', enrolled: 58, maxEnroll: 70, schedule: { startDate: '2026-08-04', endDate: '2026-08-05', venue: 'Training Centre B', seats: 20 } },
  { title: 'Agile Project Delivery', category: 'Professional', description: 'Scrum, Kanban, sprint planning, retrospectives, and agile metrics adapted for construction and engineering projects.', tags: ['Agile', 'Scrum', 'PM'], deliveryMode: 'Hybrid', hours: 16, certBody: 'Scrum.org', isMandatory: false, fundingScheme: 'SkillsFuture', mentors: [MENTORS[1]], status: 'Active', enrolled: 72, maxEnroll: 90, schedule: { startDate: '2026-07-29', endDate: '2026-07-30', venue: 'HQ Boardroom + Online', seats: 30 } },
  { title: 'Confined Space Entry', category: 'Certification', description: 'Confined space hazard assessment, atmospheric testing, rescue procedures, and permit-to-work for construction workers.', tags: ['Confined Space', 'MOM', 'Safety'], deliveryMode: 'On-Site', hours: 24, certBody: 'MOM', isMandatory: true, mentors: [MENTORS[0]], status: 'Active', enrolled: 43, maxEnroll: 50, schedule: { startDate: '2026-08-18', endDate: '2026-08-19', venue: 'Yard Training Area', seats: 12 } },
  { title: 'Leadership for New Managers', category: 'Leadership', description: 'Transitioning from individual contributor to manager. Delegation, feedback, performance reviews, and team motivation.', tags: ['Leadership', 'Management', 'New Managers'], deliveryMode: 'Workshop', hours: 16, certBody: 'Internal', isMandatory: false, mentors: [MENTORS[5]], status: 'Active', enrolled: 39, maxEnroll: 50, schedule: { startDate: '2026-09-22', endDate: '2026-09-23', venue: 'HQ Training Room', seats: 20 } },
  { title: 'ISO 9001 Quality Management', category: 'Compliance', description: 'Quality management system implementation, internal auditing, non-conformance management, and ISO 9001 certification preparation.', tags: ['ISO 9001', 'Quality', 'Audit'], deliveryMode: 'Classroom', hours: 32, certBody: 'BSI', isMandatory: false, mentors: [MENTORS[2]], status: 'Active', enrolled: 24, maxEnroll: 40, schedule: { startDate: '2026-10-05', endDate: '2026-10-08', venue: 'BSI Training Centre', seats: 20 } },
  { title: 'Cloud & Cybersecurity Basics', category: 'Digital', description: 'Cloud computing fundamentals, cybersecurity hygiene, phishing awareness, data protection, and PDPA compliance for all staff.', tags: ['Cloud', 'Cybersecurity', 'PDPA'], deliveryMode: 'Online', hours: 10, certBody: 'IMDA', isMandatory: false, mentors: [MENTORS[4]], status: 'Active', enrolled: 187, maxEnroll: 300, schedule: { startDate: '2026-06-01', endDate: '2026-06-30', venue: 'Online (Self-Paced)', seats: 300 } },
  { title: 'Workplace Ergonomics', category: 'Health & Safety', description: 'Ergonomic risk assessment, manual handling techniques, workstation setup, and musculoskeletal disorder prevention.', tags: ['Ergonomics', 'Health', 'Safety'], deliveryMode: 'Workshop', hours: 8, certBody: 'WSH Council', isMandatory: false, mentors: [MENTORS[8]], status: 'Active', enrolled: 95, maxEnroll: 120, schedule: { startDate: '2026-07-17', endDate: '2026-07-17', venue: 'HQ Training Room', seats: 30 } },
];
const COURSES: Course[] = RAW.map((c, i) => ({ ...c, id: `TRN-${String(i + 1).padStart(3, '0')}` }));

const EMPLOYEES = [
  { id: 'EMP-001', name: 'Ahmad Razif', dept: 'Site Ops' },
  { id: 'EMP-002', name: 'Tan Wei Ling', dept: 'Engineering' },
  { id: 'EMP-003', name: 'Priya Devi', dept: 'HR' },
  { id: 'EMP-004', name: 'John Lim', dept: 'Finance' },
  { id: 'EMP-005', name: 'Siti Rahimah', dept: 'Site Ops' },
  { id: 'EMP-006', name: 'Kevin Ooi', dept: 'Safety' },
  { id: 'EMP-007', name: 'Mei Ling Goh', dept: 'Finance' },
  { id: 'EMP-008', name: 'Ravi Shankar', dept: 'Engineering' },
  { id: 'EMP-009', name: 'Nurul Ain', dept: 'HR' },
  { id: 'EMP-010', name: 'Chris Tan', dept: 'Management' },
];

const SEEDS: Array<{ cIdx: number; eIdx: number; status: EnrollStatus; pct: number; daysAgo: number }> = [
  { cIdx: 0, eIdx: 0, status: 'completed', pct: 100, daysAgo: 400 }, { cIdx: 1, eIdx: 0, status: 'in_progress', pct: 62, daysAgo: 60 },
  { cIdx: 2, eIdx: 0, status: 'completed', pct: 100, daysAgo: 700 }, { cIdx: 3, eIdx: 1, status: 'not_started', pct: 0, daysAgo: 0 },
  { cIdx: 4, eIdx: 1, status: 'in_progress', pct: 45, daysAgo: 20 }, { cIdx: 5, eIdx: 1, status: 'completed', pct: 100, daysAgo: 300 },
  { cIdx: 6, eIdx: 2, status: 'not_started', pct: 0, daysAgo: 0 }, { cIdx: 7, eIdx: 2, status: 'in_progress', pct: 80, daysAgo: 10 },
  { cIdx: 8, eIdx: 2, status: 'completed', pct: 100, daysAgo: 200 }, { cIdx: 9, eIdx: 3, status: 'completed', pct: 100, daysAgo: 500 },
  { cIdx: 10, eIdx: 3, status: 'in_progress', pct: 30, daysAgo: 15 }, { cIdx: 11, eIdx: 3, status: 'not_started', pct: 0, daysAgo: 0 },
  { cIdx: 12, eIdx: 4, status: 'completed', pct: 100, daysAgo: 100 }, { cIdx: 13, eIdx: 4, status: 'in_progress', pct: 55, daysAgo: 25 },
  { cIdx: 14, eIdx: 4, status: 'expired', pct: 100, daysAgo: 800 }, { cIdx: 15, eIdx: 5, status: 'completed', pct: 100, daysAgo: 350 },
  { cIdx: 16, eIdx: 5, status: 'in_progress', pct: 70, daysAgo: 30 }, { cIdx: 17, eIdx: 5, status: 'not_started', pct: 0, daysAgo: 0 },
  { cIdx: 18, eIdx: 6, status: 'completed', pct: 100, daysAgo: 250 }, { cIdx: 19, eIdx: 6, status: 'in_progress', pct: 20, daysAgo: 5 },
  { cIdx: 20, eIdx: 6, status: 'not_started', pct: 0, daysAgo: 0 }, { cIdx: 21, eIdx: 7, status: 'completed', pct: 100, daysAgo: 600 },
  { cIdx: 22, eIdx: 7, status: 'in_progress', pct: 90, daysAgo: 40 }, { cIdx: 23, eIdx: 7, status: 'expired', pct: 100, daysAgo: 900 },
  { cIdx: 24, eIdx: 8, status: 'completed', pct: 100, daysAgo: 150 }, { cIdx: 25, eIdx: 8, status: 'in_progress', pct: 35, daysAgo: 12 },
  { cIdx: 26, eIdx: 8, status: 'not_started', pct: 0, daysAgo: 0 }, { cIdx: 27, eIdx: 9, status: 'completed', pct: 100, daysAgo: 450 },
  { cIdx: 28, eIdx: 9, status: 'in_progress', pct: 60, daysAgo: 22 }, { cIdx: 29, eIdx: 9, status: 'not_started', pct: 0, daysAgo: 0 },
  { cIdx: 0, eIdx: 1, status: 'completed', pct: 100, daysAgo: 380 }, { cIdx: 1, eIdx: 2, status: 'in_progress', pct: 50, daysAgo: 18 },
  { cIdx: 2, eIdx: 3, status: 'completed', pct: 100, daysAgo: 650 }, { cIdx: 3, eIdx: 4, status: 'in_progress', pct: 25, daysAgo: 8 },
  { cIdx: 4, eIdx: 5, status: 'completed', pct: 100, daysAgo: 120 }, { cIdx: 5, eIdx: 6, status: 'not_started', pct: 0, daysAgo: 0 },
  { cIdx: 6, eIdx: 7, status: 'in_progress', pct: 75, daysAgo: 35 }, { cIdx: 7, eIdx: 8, status: 'completed', pct: 100, daysAgo: 280 },
  { cIdx: 8, eIdx: 9, status: 'expired', pct: 100, daysAgo: 850 }, { cIdx: 9, eIdx: 0, status: 'in_progress', pct: 40, daysAgo: 14 },
  { cIdx: 10, eIdx: 1, status: 'completed', pct: 100, daysAgo: 320 }, { cIdx: 11, eIdx: 2, status: 'in_progress', pct: 65, daysAgo: 28 },
  { cIdx: 12, eIdx: 3, status: 'not_started', pct: 0, daysAgo: 0 }, { cIdx: 13, eIdx: 4, status: 'completed', pct: 100, daysAgo: 180 },
  { cIdx: 14, eIdx: 5, status: 'in_progress', pct: 85, daysAgo: 45 }, { cIdx: 15, eIdx: 6, status: 'completed', pct: 100, daysAgo: 420 },
  { cIdx: 16, eIdx: 7, status: 'not_started', pct: 0, daysAgo: 0 }, { cIdx: 17, eIdx: 8, status: 'in_progress', pct: 15, daysAgo: 3 },
  { cIdx: 18, eIdx: 9, status: 'completed', pct: 100, daysAgo: 230 }, { cIdx: 19, eIdx: 0, status: 'in_progress', pct: 50, daysAgo: 20 },
  { cIdx: 20, eIdx: 1, status: 'completed', pct: 100, daysAgo: 560 }, { cIdx: 21, eIdx: 2, status: 'expired', pct: 100, daysAgo: 780 },
  { cIdx: 22, eIdx: 3, status: 'in_progress', pct: 30, daysAgo: 9 }, { cIdx: 23, eIdx: 4, status: 'completed', pct: 100, daysAgo: 190 },
  { cIdx: 24, eIdx: 5, status: 'not_started', pct: 0, daysAgo: 0 }, { cIdx: 25, eIdx: 6, status: 'in_progress', pct: 55, daysAgo: 17 },
  { cIdx: 26, eIdx: 7, status: 'completed', pct: 100, daysAgo: 340 }, { cIdx: 27, eIdx: 8, status: 'in_progress', pct: 70, daysAgo: 32 },
  { cIdx: 28, eIdx: 9, status: 'expired', pct: 100, daysAgo: 820 }, { cIdx: 29, eIdx: 0, status: 'in_progress', pct: 45, daysAgo: 11 },
];

function mkDate(d: number) { const x = new Date(); x.setDate(x.getDate() - d); return x.toISOString().split('T')[0]; }
function addYrs(iso: string, y: number) { const d = new Date(iso); d.setFullYear(d.getFullYear() + y); return d.toISOString().split('T')[0]; }

const INIT_ENROLLMENTS: EnrollmentRecord[] = SEEDS.map((s, i) => {
  const co = COURSES[s.cIdx], emp = EMPLOYEES[s.eIdx];
  const start = s.daysAgo > 0 ? mkDate(s.daysAgo) : null;
  const done = (s.status === 'completed' || s.status === 'expired') ? mkDate(Math.max(1, s.daysAgo - 5)) : null;
  const exp = done ? addYrs(done, 2) : null;
  const cert = done ? `${co.certBody.substring(0, 3).toUpperCase()}-${new Date(done).getFullYear()}-${String(1000 + i).padStart(4, '0')}` : null;
  return {
    courseId: co.id, employeeId: emp.id, employeeName: emp.name, dept: emp.dept,
    enrollStatus: s.status, startDate: start, completedDate: done, expiryDate: exp, progressPct: s.pct, certNo: cert
  };
});

// ── META ──────────────────────────────────────────────────────────
const CAT: Record<CourseCategory, { icon: string; color: string; bg: string }> = {
  'Certification': { icon: '🛡️', color: '#DC2626', bg: 'rgba(220,38,38,0.08)' },
  'Professional': { icon: '📐', color: '#2563EB', bg: 'rgba(37,99,235,0.08)' },
  'Compliance': { icon: '⚖️', color: '#D97706', bg: 'rgba(217,119,6,0.08)' },
  'Executive': { icon: '🏛️', color: '#7C3AED', bg: 'rgba(124,58,237,0.08)' },
  'Digital': { icon: '💡', color: '#0891B2', bg: 'rgba(8,145,178,0.08)' },
  'Leadership': { icon: '🎯', color: '#059669', bg: 'rgba(5,150,105,0.08)' },
  'Technical': { icon: '🔧', color: '#EA580C', bg: 'rgba(234,88,12,0.08)' },
  'Soft Skills': { icon: '🤝', color: '#DB2777', bg: 'rgba(219,39,119,0.08)' },
  'Health & Safety': { icon: '🩺', color: '#16A34A', bg: 'rgba(22,163,74,0.08)' },
  'Finance': { icon: '💰', color: '#CA8A04', bg: 'rgba(202,138,4,0.08)' },
};
const ENROLL_META: Record<EnrollStatus, { label: string; color: string }> = {
  not_started: { label: 'Not Started', color: '#64748B' },
  in_progress: { label: 'In Progress', color: '#2563EB' },
  completed: { label: 'Completed', color: '#059669' },
  expired: { label: 'Expired', color: '#DC2626' },
};
const COURSE_STATUS_META: Record<CourseStatus, { label: string; color: string }> = {
  Active: { label: 'Active', color: '#059669' },
  Draft: { label: 'Draft', color: '#D97706' },
  Archived: { label: 'Archived', color: '#64748B' },
};
const STAGES = [
  { key: 'enrolled', label: 'Enrolled', icon: '✍️', pct: 0 },
  { key: 'orientation', label: 'Orientation', icon: '🧭', pct: 20 },
  { key: 'learning', label: 'Learning', icon: '📖', pct: 50 },
  { key: 'assessment', label: 'Assessment', icon: '📝', pct: 80 },
  { key: 'certified', label: 'Certified', icon: '🏅', pct: 100 },
];
const NAV: { id: NavTab; label: string; icon: string }[] = [
  { id: 'catalog', label: 'Courses', icon: '📚' },
  { id: 'my_training', label: 'My Training', icon: '🎓' },
  { id: 'certs', label: 'Certifications', icon: '🏅' },
  { id: 'publish', label: 'Publish', icon: '➕' },
];
const COURSE_TABS = [
  { id: 'overview', label: 'Overview', icon: '📋' },
  { id: 'mentor', label: 'Mentor', icon: '👤' },
  { id: 'schedule', label: 'Schedule', icon: '📅' },
  { id: 'journey', label: 'Journey', icon: '🗺️' },
  { id: 'actions', label: 'Actions', icon: '⚡' },
];
const TRAIN_TABS = [
  { id: 'progress', label: 'Progress', icon: '📊' },
  { id: 'mentor', label: 'Mentor', icon: '👤' },
  { id: 'dates', label: 'Dates', icon: '📅' },
  { id: 'cert', label: 'Cert', icon: '🏅' },
  { id: 'update', label: 'Update', icon: '⚡' },
];

// ── HELPERS ──────────────────────────────────────────────────────────
const todayISO = () => new Date().toISOString().split('T')[0];
const daysLeft = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-SG', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtShort = (iso: string) => new Date(iso).toLocaleDateString('en-SG', { day: '2-digit', month: 'short' });
const clamp = (v: number, mn: number, mx: number) => Math.min(mx, Math.max(mn, v));
const curStage = (pct: number) => STAGES.reduce((a, s) => pct >= s.pct ? s : a, STAGES[0]);
const genCert = (pfx: string, idx: number) => `${pfx.substring(0, 3).toUpperCase()}-${new Date().getFullYear()}-${String(1000 + idx).padStart(4, '0')}`;

// ── STYLES ────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  f1: { flex: 1 }, row: { flexDirection: 'row' }, col: { flexDirection: 'column' },
  wrap: { flexWrap: 'wrap' }, oh: { overflow: 'hidden' }, abs: { position: 'absolute' },
  ac: { alignItems: 'center' }, ae: { alignItems: 'flex-end' }, jc: { justifyContent: 'center' },
  jb: { justifyContent: 'space-between' }, je: { justifyContent: 'flex-end' },
  ctr: { alignItems: 'center', justifyContent: 'center' },
  b1: { borderWidth: 1 }, b2: { borderWidth: 2 },
  bt: { borderTopWidth: 1 }, bb: { borderBottomWidth: 1 }, bl: { borderLeftWidth: 1 },
  br: { borderRightWidth: 1 }, bl3: { borderLeftWidth: 3 }, bl4: { borderLeftWidth: 4 },
  t7: { fontSize: 7 }, t8: { fontSize: 8 }, t9: { fontSize: 9 }, t10: { fontSize: 10 },
  t11: { fontSize: 11 }, t12: { fontSize: 12 }, t13: { fontSize: 13 }, t14: { fontSize: 14 },
  t15: { fontSize: 15 }, t16: { fontSize: 16 }, t18: { fontSize: 18 }, t20: { fontSize: 20 },
  t22: { fontSize: 22 }, t24: { fontSize: 24 },
  w6: { fontWeight: '600' }, w7: { fontWeight: '700' }, w8: { fontWeight: '800' }, w9: { fontWeight: '900' },
  ls05: { letterSpacing: 0.5 }, ls1: { letterSpacing: 1 }, ls12: { letterSpacing: 1.2 },
  lh18: { lineHeight: 18 }, lh20: { lineHeight: 20 },
  tc: { textAlign: 'center' }, tr: { textAlign: 'right' },
  w100: { width: '100%' as any }, h100: { height: '100%' as any },
  noOut: Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {},
  tav: { textAlignVertical: 'top' as any },
});

// ══════════════════════════════════════════════════════════════════
// SHARED ATOMS
// ══════════════════════════════════════════════════════════════════

function MiniBar({ pct, color, h = 6 }: { pct: number; color: string; h?: number }) {
  return (
    <View style={[S.b1, S.oh, S.w100, { height: h, backgroundColor: 'rgba(0,0,0,0.05)', borderColor: 'rgba(0,0,0,0.07)' }]}>
      <View style={[S.h100, { width: `${clamp(pct, 0, 100)}%` as any, backgroundColor: color }]} />
    </View>
  );
}

// Enhanced progress bar with percentage label
function ProgressBar({ pct, color, label }: { pct: number; color: string; label?: string }) {
  return (
    <View>
      <View style={[S.row, S.ac, S.jb, { marginBottom: 4 }]}>
        <Text style={[S.t10, S.w8, { color, fontFamily: 'System' }]}>{pct}%</Text>
        {label && <Text style={[S.t9, S.w6, { color: '#718096', fontFamily: 'System' }]}>{label}</Text>}
      </View>
      <View style={[S.oh, S.w100, { height: 8, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: 4 }]}>
        <View style={[S.h100, { width: `${clamp(pct, 0, 100)}%` as any, backgroundColor: color, borderRadius: 4 }]} />
      </View>
    </View>
  );
}

// Improved status badge — pill style
function Pill({ label, color, f }: { label: string; color: string; f: any }) {
  return (
    <View style={[S.row, S.ac, { borderRadius: 20, backgroundColor: `${color}15`, paddingHorizontal: 9, paddingVertical: 4, alignSelf: 'flex-start' }]}>
      <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color, marginRight: 5 }} />
      <Text style={[S.t9, S.w8, { color, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.3 }]}>{label}</Text>
    </View>
  );
}

function Chip({ label, active, color, onPress, f }: { label: string; active: boolean; color: string; onPress: () => void; f: any }) {
  return (
    <TouchableOpacity
      style={[S.b1, { borderRadius: 6, borderColor: active ? color : 'rgba(0,0,0,0.12)', backgroundColor: active ? `${color}12` : 'transparent', paddingHorizontal: 11, paddingVertical: 5, marginRight: 6, marginBottom: 4 }]}
      onPress={onPress}>
      <Text style={[S.t10, S.w7, { color: active ? color : '#718096', fontFamily: f?.fontMain ?? 'System' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function CB({ checked, onPress, color }: { checked: boolean; onPress: () => void; color: string }) {
  return (
    <TouchableOpacity
      style={[S.b2, S.ctr, { width: 17, height: 17, borderRadius: 4, borderColor: checked ? color : 'rgba(0,0,0,0.18)', backgroundColor: checked ? color : '#fff' }]}
      onPress={onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
      {checked && <Text style={[S.t9, S.w9, { color: '#FFF', lineHeight: 14 }]}>✓</Text>}
    </TouchableOpacity>
  );
}

// ── Animated expand panel ─────────────────────────────────────────
function Expand({ visible, children, accent }: { visible: boolean; children: React.ReactNode; accent: string }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: visible ? 1 : 0, duration: 200, useNativeDriver: false, easing: Easing.out(Easing.cubic) }).start();
  }, [visible]);
  if (!visible) return null;
  return (
    <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }] }}>
      <View style={[S.bl4, { borderLeftColor: accent }]}>{children}</View>
    </Animated.View>
  );
}

// ── Sub-tab bar ───────────────────────────────────────────────────
function SubTabs({ tabs, active, onSelect, accent, f }: { tabs: { id: string; label: string; icon: string }[]; active: string; onSelect: (id: string) => void; accent: string; f: any }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      style={[S.bb, { borderBottomColor: 'rgba(0,0,0,0.08)', flexGrow: 0, backgroundColor: '#FAFBFC' }]}>
      {tabs.map(t => {
        const on = active === t.id;
        return (
          <TouchableOpacity key={t.id}
            style={[S.row, S.ac, { paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: on ? accent : 'transparent' }]}
            onPress={() => onSelect(t.id)}>
            <Text style={{ fontSize: 12, marginRight: 5 }}>{t.icon}</Text>
            <Text style={[S.t10, S.w8, { color: on ? accent : '#718096', fontFamily: f?.fontMain ?? 'System', letterSpacing: 0.3 }]}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

// ── Toolbar ───────────────────────────────────────────────────────
interface ToolbarProps {
  search: string; onSearch: (v: string) => void;
  total: number; filtered: number; selected: number;
  viewMode: ViewMode; onViewMode: () => void;
  showViewToggle?: boolean;
  actions?: { label: string; icon: string; color: string; onPress: () => void }[];
  filters?: React.ReactNode;
  c: any; f: any; isPhone: boolean;
}
function Toolbar({ search, onSearch, total, filtered, selected, viewMode, onViewMode, showViewToggle = true, actions, filters, c, f, isPhone }: ToolbarProps) {
  return (
    <View style={[S.bb, { borderBottomColor: c.border, backgroundColor: c.bgCard }]}>
      <View style={[S.row, S.ac, { paddingHorizontal: isPhone ? 12 : 16, paddingVertical: 10 }]}>
        <View style={[S.row, S.ac, S.f1, S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bg2, marginRight: 8 }]}>
          <Text style={{ fontSize: 13, marginLeft: 11 }}>🔍</Text>
          <TextInput
            style={[S.f1, S.t12, S.noOut, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System', paddingHorizontal: 10, paddingVertical: 9 }]}
            placeholder="Search courses, IDs, tags…" placeholderTextColor={c.textMuted}
            value={search} onChangeText={onSearch} />
          {search.length > 0 && <TouchableOpacity onPress={() => onSearch('')} style={{ paddingHorizontal: 11 }} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}>
            <Text style={[S.t12, { color: c.textMuted }]}>✕</Text>
          </TouchableOpacity>}
        </View>
        {showViewToggle && (
          <TouchableOpacity
            style={[S.b1, S.ctr, { borderRadius: 6, borderColor: viewMode === 'card' ? c.gold : c.border, backgroundColor: viewMode === 'card' ? c.goldUltra : c.bgCard2, width: 36, height: 36, marginRight: 6 }]}
            onPress={onViewMode}>
            <Text style={{ fontSize: 14 }}>{viewMode === 'card' ? '▤' : '⊞'}</Text>
          </TouchableOpacity>
        )}
        {selected > 0 && actions?.map((a, i) => (
          <TouchableOpacity key={i}
            style={[S.row, S.ac, S.b1, { borderRadius: 6, borderColor: `${a.color}40`, backgroundColor: `${a.color}12`, paddingHorizontal: 11, paddingVertical: 7, marginLeft: 4 }]}
            onPress={a.onPress}>
            <Text style={{ fontSize: 11, marginRight: 4 }}>{a.icon}</Text>
            <Text style={[S.t9, S.w8, { color: a.color, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.3 }]}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {filters && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: isPhone ? 12 : 16, paddingBottom: 8 }}>
          <View style={[S.row, S.ac, S.wrap]}>{filters}</View>
        </ScrollView>
      )}
      <View style={[S.row, S.ac, S.jb, S.bt, { borderTopColor: c.border, paddingHorizontal: isPhone ? 12 : 16, paddingVertical: 5, backgroundColor: c.tableHead }]}>
        <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.8 }]}>
          {filtered < total ? `${filtered} of ${total}` : total} RECORDS{selected > 0 ? ` · ${selected} SELECTED` : ''}
        </Text>
        <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.5 }]}>{viewMode === 'card' ? 'CARD VIEW' : 'TABLE VIEW'}</Text>
      </View>
    </View>
  );
}

// ── Pagination ────────────────────────────────────────────────────
function Pager({ page, pageSize, total, onPage, onPageSize, c, f, isPhone }: { page: number; pageSize: number; total: number; onPage: (p: number) => void; onPageSize: (s: number) => void; c: any; f: any; isPhone: boolean }) {
  const tp = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : page * pageSize + 1, end = Math.min(total, (page + 1) * pageSize);
  const pages: number[] = [];
  let lo = Math.max(0, page - 2), hi = Math.min(tp - 1, page + 2);
  if (hi - lo < 4) { lo = Math.max(0, hi - 4); hi = Math.min(tp - 1, lo + 4); }
  for (let i = lo; i <= hi; i++) pages.push(i);
  const btn = (label: string, onP: () => void, dis: boolean) => (
    <TouchableOpacity style={[S.b1, S.ctr, { borderRadius: 5, borderColor: c.border, width: 30, height: 30, marginRight: 3, opacity: dis ? 0.3 : 1 }]} onPress={onP} disabled={dis}>
      <Text style={[S.t11, { color: c.textSecondary }]}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={[S.row, S.ac, S.jb, S.bt, { borderTopColor: c.border, backgroundColor: c.bgCard, paddingHorizontal: isPhone ? 12 : 16, paddingVertical: 10 }]}>
      {!isPhone && (
        <View style={[S.row, S.ac]}>
          <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginRight: 8, letterSpacing: 0.8 }]}>ROWS</Text>
          {PAGE_SIZES.map(ps => (
            <TouchableOpacity key={ps}
              style={[S.b1, S.ctr, { borderRadius: 5, borderColor: ps === pageSize ? c.gold : c.border, backgroundColor: ps === pageSize ? c.goldUltra : 'transparent', width: 36, height: 30, marginRight: 3 }]}
              onPress={() => { onPageSize(ps); onPage(0); }}>
              <Text style={[S.t9, S.w8, { color: ps === pageSize ? c.gold : c.textSecondary, fontFamily: f?.fontMono ?? 'System' }]}>{ps}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>{start}–{end} of {total}</Text>
      <View style={[S.row, S.ac]}>
        {btn('«', () => onPage(0), page === 0)}
        {btn('‹', () => onPage(page - 1), page === 0)}
        {pages.map(p => (
          <TouchableOpacity key={p}
            style={[S.b1, S.ctr, { borderRadius: 5, borderColor: p === page ? c.gold : c.border, backgroundColor: p === page ? c.gold : 'transparent', width: 30, height: 30, marginRight: 3 }]}
            onPress={() => onPage(p)}>
            <Text style={[S.t9, S.w8, { color: p === page ? '#FFF' : c.textSecondary, fontFamily: f?.fontMono ?? 'System' }]}>{p + 1}</Text>
          </TouchableOpacity>
        ))}
        {btn('›', () => onPage(page + 1), page >= tp - 1)}
        {btn('»', () => onPage(tp - 1), page >= tp - 1)}
      </View>
    </View>
  );
}

// ── TABLE HEADER CELL ─────────────────────────────────────────────
function TH({ label, sortKey, cur, dir, onSort, flex = 1, w, minW, align = 'left', c, f }: {
  label: string; sortKey?: string; cur?: string; dir?: SortDir; onSort?: (k: string) => void;
  flex?: number; w?: number; minW?: number; align?: 'left' | 'right' | 'center'; c: any; f: any
}) {
  const active = sortKey && cur === sortKey;
  return (
    <TouchableOpacity
      style={[S.row, S.ac, S.bb, S.br, {
        flex: w ? 0 : flex, width: w, minWidth: minW,
        borderBottomColor: c.border, borderRightColor: c.border,
        backgroundColor: active ? `${c.gold}08` : c.tableHead,
        paddingHorizontal: 12, paddingVertical: 11,
        justifyContent: align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start',
      }]}
      onPress={() => sortKey && onSort?.(sortKey)} disabled={!sortKey}>
      <Text style={[S.t9, S.w9, { color: active ? c.gold : c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>{label}</Text>
      {sortKey && (
        <View style={[S.ctr, { width: 14, height: 14, marginLeft: 4, backgroundColor: active ? `${c.gold}20` : 'transparent', borderRadius: 3 }]}>
          <Text style={[S.t8, { color: active ? c.gold : c.textMuted }]}>{active ? (dir === 'asc' ? '↑' : '↓') : '↕'}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ── TABLE DATA CELL ───────────────────────────────────────────────
function TD({ children, flex = 1, w, minW, align = 'left', c, noBorder }: {
  children: React.ReactNode; flex?: number; w?: number; minW?: number;
  align?: 'left' | 'right' | 'center'; c: any; noBorder?: boolean
}) {
  return (
    <View style={[!noBorder && S.br, {
      flex: w ? 0 : flex, width: w, minWidth: minW,
      borderRightColor: c.border, paddingHorizontal: 12, paddingVertical: 10,
      alignItems: align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start',
      justifyContent: 'center',
    }]}>
      {children}
    </View>
  );
}

// ── SUB-MODULE TYPE ────────────────────────────────────────────────
type SubModule = 'training_flow' | 'course_mgmt' | 'training_calendar' | 'skill_matrix';

const SUB_MODULES: { id: SubModule; label: string; icon: string }[] = [
  { id: 'training_flow',     label: 'Training Full Flow', icon: '🎓' },
  { id: 'course_mgmt',       label: 'Course Management',  icon: '📚' },
  { id: 'training_calendar', label: 'Training Calendar',  icon: '📅' },
  { id: 'skill_matrix',      label: 'Skill Matrix',       icon: '🧩' },
];

function resolveSubModule(forcedTab?: string): SubModule {
  if (!forcedTab) return 'training_flow';
  if (forcedTab === 'course_mgmt')       return 'course_mgmt';
  if (forcedTab === 'training_calendar') return 'training_calendar';
  if (forcedTab === 'skill_matrix')      return 'skill_matrix';
  return 'training_flow';
}

// ══════════════════════════════════════════════════════════════════
// ROOT COMPONENT
// ══════════════════════════════════════════════════════════════════
export default function Training({ forcedTab }: { forcedTab?: string }) {
  const { colors: themeC, typography: f, animationsEnabled } = usePortalTheme();
  // Force light theme overlay on top of portal theme
  const c = useMemo(() => ({ ...themeC, ...LIGHT }), [themeC]);
  const { width } = useWindowDimensions();
  const isPhone = width < BP.sm;
  const isTablet = width >= BP.sm && width < BP.lg;

  // Sub-module routing
  const [subModule, setSubModule] = useState<SubModule>(resolveSubModule(forcedTab));
  useEffect(() => { setSubModule(resolveSubModule(forcedTab)); }, [forcedTab]);

  const [nav, setNav] = useState<NavTab>('catalog');
  const [enrs, setEnrs] = useState<EnrollmentRecord[]>(INIT_ENROLLMENTS);
  const [crs, setCrs] = useState<Course[]>(COURSES);

  const fa = useRef(new Animated.Value(1)).current;
  const sa = useRef(new Animated.Value(0)).current;

  const switchTab = useCallback((tab: NavTab) => {
    if (!animationsEnabled) { setNav(tab); return; }
    Animated.parallel([
      Animated.timing(fa, { toValue: 0, duration: 80, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
      Animated.timing(sa, { toValue: 6, duration: 80, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
    ]).start(() => {
      setNav(tab); sa.setValue(-6);
      Animated.parallel([
        Animated.timing(fa, { toValue: 1, duration: 130, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
        Animated.timing(sa, { toValue: 0, duration: 130, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
      ]).start();
    });
  }, [animationsEnabled, fa, sa]);

  const enroll = useCallback((courseId: string) => {
    const emp = EMPLOYEES[0];
    setEnrs(prev => {
      const ex = prev.find(e => e.courseId === courseId && e.employeeId === emp.id);
      if (ex && (ex.enrollStatus === 'in_progress' || ex.enrollStatus === 'completed')) return prev;
      const rec: EnrollmentRecord = {
        courseId, employeeId: emp.id, employeeName: emp.name, dept: emp.dept,
        enrollStatus: 'in_progress', startDate: todayISO(), completedDate: null, expiryDate: null, progressPct: 5, certNo: null
      };
      return ex ? prev.map(e => e.courseId === courseId && e.employeeId === emp.id ? rec : e) : [...prev, rec];
    });
    setCrs(prev => prev.map(co => co.id === courseId ? { ...co, enrolled: co.enrolled + 1 } : co));
  }, []);

  const progress = useCallback((courseId: string, employeeId: string, pct: number) => {
    setEnrs(prev => prev.map(e => {
      if (e.courseId !== courseId || e.employeeId !== employeeId) return e;
      if (pct >= 100) {
        const co = crs.find(x => x.id === courseId);
        const today = todayISO();
        return { ...e, enrollStatus: 'completed', progressPct: 100, completedDate: today, expiryDate: addYrs(today, 2), certNo: genCert(co?.certBody ?? 'CRT', Date.now() % 9000) };
      }
      return { ...e, progressPct: pct, enrollStatus: 'in_progress' };
    }));
  }, [crs]);

  const publish = useCallback((co: Course) => { setCrs(prev => [...prev, co]); }, []);
  const bulkEnroll = useCallback((ids: string[]) => { ids.forEach(id => enroll(id)); }, [enroll]);

  const stats = useMemo(() => ({
    inProgress: enrs.filter(e => e.enrollStatus === 'in_progress').length,
    completed: enrs.filter(e => e.enrollStatus === 'completed').length,
    expiring: enrs.filter(e => e.expiryDate && daysLeft(e.expiryDate) > 0 && daysLeft(e.expiryDate) <= 90).length,
    expired: enrs.filter(e => e.enrollStatus === 'expired' || (e.expiryDate && daysLeft(e.expiryDate) <= 0)).length,
  }), [enrs]);

  return (
    <View style={[S.f1, { backgroundColor: c.bg }]}>
      {/* ── HEADER ── */}
      <View style={[S.row, S.ac, S.jb, S.bb, {
        backgroundColor: c.bgCard, borderBottomColor: c.border,
        minHeight: 62, paddingHorizontal: isPhone ? 12 : 24, paddingVertical: 10,
        ...(Platform.OS === 'web' ? { boxShadow: '0 1px 3px rgba(0,0,0,0.07)' } : {}),
      }]}>
        <View style={[S.row, S.ac]}>
          <View style={[S.ctr, { width: 42, height: 42, borderRadius: 10, backgroundColor: LIGHT.goldUltra, borderWidth: 1, borderColor: `${LIGHT.gold}30`, marginRight: 12 }]}>
            <Text style={{ fontSize: 20 }}>🎓</Text>
          </View>
          <View>
            <Text style={[S.t16, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System', letterSpacing: -0.4 }]}>Corporate Academy</Text>
            <Text style={[S.t8, S.w9, { color: c.gold, fontFamily: f?.fontMono ?? 'System', marginTop: 1, letterSpacing: 1.2 }]}>TRAINING & CERTIFICATION PORTAL</Text>
          </View>
        </View>
        {!isPhone && (
          <View style={[S.row, S.ac]}>
            {[
              { label: 'COURSES', val: crs.filter(co => co.status === 'Active').length, color: c.textPrimary },
              { label: 'IN PROGRESS', val: stats.inProgress, color: c.sapphire },
              { label: 'COMPLETED', val: stats.completed, color: c.emerald },
              { label: 'EXPIRING', val: stats.expiring, color: stats.expiring > 0 ? c.amber : c.textMuted },
              { label: 'EXPIRED', val: stats.expired, color: stats.expired > 0 ? c.ruby : c.textMuted },
            ].map((s, i) => (
              <View key={i} style={[S.ctr, S.bl, { borderLeftColor: c.border, paddingHorizontal: isTablet ? 12 : 18 }]}>
                <Text style={[S.t8, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.8 }]}>{s.label}</Text>
                <Text style={[S.t18, S.w9, { color: s.color, fontFamily: f?.fontMono ?? 'System', marginTop: 1 }]}>{s.val}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ── SUB-MODULE BAR ── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={[S.bb, { backgroundColor: '#F0F4F8', borderBottomColor: c.border, flexGrow: 0 }]}>
        {SUB_MODULES.map(sm => {
          const on = subModule === sm.id;
          return (
            <TouchableOpacity key={sm.id}
              style={[S.row, S.ac, {
                paddingHorizontal: isPhone ? 14 : 20, paddingVertical: 10,
                borderBottomWidth: 2.5, borderBottomColor: on ? c.sapphire : 'transparent',
                backgroundColor: on ? `${c.sapphire}08` : 'transparent',
              }]}
              onPress={() => setSubModule(sm.id)}>
              <Text style={{ fontSize: 13 }}>{sm.icon}</Text>
              <Text style={[S.t10, S.w7, {
                color: on ? c.sapphire : c.textSecondary,
                fontFamily: f?.fontMain ?? 'System', marginLeft: 6, letterSpacing: 0.3,
              }]}>{sm.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── CONTENT ROUTED BY SUB-MODULE ── */}
      {subModule === 'training_flow' && (
        <>
          {/* ── NAV TABS ── */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={[S.bb, { backgroundColor: c.bgCard, borderBottomColor: c.border, flexGrow: 0 }]}>
            {NAV.map(tab => {
              const on = nav === tab.id;
              return (
                <TouchableOpacity key={tab.id}
                  style={[S.row, S.ac, { paddingHorizontal: isPhone ? 14 : 20, paddingVertical: 13, borderBottomWidth: 2.5, borderBottomColor: on ? c.gold : 'transparent' }]}
                  onPress={() => switchTab(tab.id)}>
                  <Text style={{ fontSize: 14 }}>{tab.icon}</Text>
                  <Text style={[S.t11, S.w7, { color: on ? c.gold : c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginLeft: 7, letterSpacing: 0.3 }]}>{tab.label}</Text>
                  {tab.id === 'my_training' && stats.inProgress > 0 && (
                    <View style={[S.ctr, { width: 18, height: 18, borderRadius: 9, backgroundColor: c.sapphire, marginLeft: 5 }]}>
                      <Text style={[S.t8, S.w9, { color: '#FFF', fontFamily: f?.fontMono ?? 'System' }]}>{stats.inProgress}</Text>
                    </View>
                  )}
                  {tab.id === 'certs' && stats.expiring > 0 && (
                    <View style={[S.ctr, { width: 18, height: 18, borderRadius: 9, backgroundColor: c.amber, marginLeft: 5 }]}>
                      <Text style={[S.t8, S.w9, { color: '#FFF', fontFamily: f?.fontMono ?? 'System' }]}>{stats.expiring}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <Animated.View style={[S.f1, { opacity: fa, transform: [{ translateY: sa }] }]}>
            {nav === 'catalog' && <CatalogView crs={crs} enrs={enrs} c={c} f={f} width={width} isPhone={isPhone} onEnroll={enroll} onBulkEnroll={bulkEnroll} />}
            {nav === 'my_training' && <MyTrainingView crs={crs} enrs={enrs} c={c} f={f} width={width} isPhone={isPhone} onProgress={progress} />}
            {nav === 'certs' && <CertsView crs={crs} enrs={enrs} c={c} f={f} width={width} isPhone={isPhone} />}
            {nav === 'publish' && <PublishView crs={crs} c={c} f={f} isPhone={isPhone} onPublish={publish} />}
          </Animated.View>
        </>
      )}
      {subModule === 'course_mgmt' && (
        <CourseManagementView crs={crs} enrs={enrs} c={c} f={f} width={width} isPhone={isPhone} onEnroll={enroll} onPublish={publish} setCrs={setCrs} />
      )}
      {subModule === 'training_calendar' && (
        <TrainingCalendarView crs={crs} c={c} f={f} width={width} isPhone={isPhone} />
      )}
      {subModule === 'skill_matrix' && (
        <SkillMatrixView crs={crs} enrs={enrs} c={c} f={f} width={width} isPhone={isPhone} />
      )}
    </View>
  );
}

// ══════════════════════════════════════════════════════════════════
// CATALOG VIEW
// ══════════════════════════════════════════════════════════════════
function CatalogView({ crs, enrs, c, f, width, isPhone, onEnroll, onBulkEnroll }: {
  crs: Course[]; enrs: EnrollmentRecord[]; c: any; f: any; width: number;
  isPhone: boolean; onEnroll: (id: string) => void; onBulkEnroll: (ids: string[]) => void
}) {

  const [search, setSearch] = useState('');
  const [catF, setCatF] = useState('All');
  const [statF, setStatF] = useState('Active');
  const [sortK, setSortK] = useState('title');
  const [sortD, setSortD] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);
  const [pgSz, setPgSz] = useState(isPhone ? 10 : 25);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [exp, setExp] = useState<string | null>(null);
  const [expTab, setExpTab] = useState<Record<string, string>>({});
  // Phone always card; tablet/desktop can switch
  const [vm, setVm] = useState<ViewMode>(isPhone ? 'card' : 'table');

  // Force card on phone
  useEffect(() => { if (isPhone) setVm('card'); }, [isPhone]);

  const cats = useMemo(() => ['All', ...Array.from(new Set(crs.map(x => x.category)))], [crs]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return crs.filter(co => {
      const mQ = !q || co.title.toLowerCase().includes(q) || co.id.toLowerCase().includes(q) || co.tags.some(t => t.toLowerCase().includes(q));
      const mC = catF === 'All' || co.category === catF;
      const mS = statF === 'All' || co.status === statF;
      return mQ && mC && mS;
    }).sort((a, b) => {
      let av = (a as any)[sortK] ?? '', bv = (b as any)[sortK] ?? '';
      if (typeof av === 'string') { av = av.toLowerCase(); bv = (bv as string).toLowerCase(); }
      return sortD === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }, [crs, search, catF, statF, sortK, sortD]);

  const paged = useMemo(() => filtered.slice(page * pgSz, (page + 1) * pgSz), [filtered, page, pgSz]);

  const sort = (k: string) => { if (sortK === k) setSortD(d => d === 'asc' ? 'desc' : 'asc'); else { setSortK(k); setSortD('asc'); } setPage(0); };
  const togSel = (id: string) => setSel(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const togAll = () => setSel(prev => prev.size === paged.length ? new Set() : new Set(paged.map(x => x.id)));
  const allSel = paged.length > 0 && paged.every(x => sel.has(x.id));
  const togExp = (id: string) => { setExp(prev => prev === id ? null : id); setExpTab(prev => ({ ...prev, [id]: prev[id] ?? 'overview' })); };

  // Desktop responsive column visibility
  const isDesktop = width >= BP.lg;
  const showCat = width >= BP.sm;
  const showMode = width >= BP.md;
  const showHours = width >= BP.md;
  const showEnrolled = width >= BP.lg;

  const filters = (
    <>
      {['All', 'Active', 'Draft', 'Archived'].map(s => (
        <Chip key={s} label={s} active={statF === s}
          color={s === 'Active' ? c.emerald : s === 'Draft' ? c.amber : s === 'Archived' ? c.textMuted : c.gold}
          onPress={() => { setStatF(s); setPage(0); }} f={f} />
      ))}
      <View style={{ width: 1, height: 18, backgroundColor: c.border, marginHorizontal: 6 }} />
      {cats.map(cat => {
        const m = cat !== 'All' ? CAT[cat as CourseCategory] : null;
        return <Chip key={cat} label={`${m?.icon ?? ''}${cat}`} active={catF === cat} color={m?.color ?? c.gold} onPress={() => { setCatF(cat); setPage(0); }} f={f} />;
      })}
    </>
  );

  return (
    <View style={[S.f1, { backgroundColor: c.bg }]}>
      <Toolbar
        search={search} onSearch={v => { setSearch(v); setPage(0); }} total={crs.length} filtered={filtered.length}
        selected={sel.size} viewMode={vm} onViewMode={() => setVm(v => v === 'card' ? 'table' : 'card')}
        showViewToggle={!isPhone}
        actions={[
          { label: `ENROLL (${sel.size})`, icon: '✍️', color: c.gold, onPress: () => { onBulkEnroll(Array.from(sel)); setSel(new Set()); } },
          { label: 'CLEAR', icon: '✕', color: c.ruby, onPress: () => setSel(new Set()) },
        ]}
        filters={filters} c={c} f={f} isPhone={isPhone} />

      {vm === 'card' ? (
        /* ─── CARD VIEW ─── */
        <ScrollView style={S.f1} showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: isPhone ? 10 : 16, paddingVertical: 12 }}>
          {paged.length === 0
            ? <View style={[S.ctr, { paddingVertical: 60 }]}>
              <Text style={{ fontSize: 36 }}>📭</Text>
              <Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No courses match your filters.</Text>
            </View>
            : paged.map(co => {
              const m = CAT[co.category], sm = COURSE_STATUS_META[co.status];
              const isE = exp === co.id, isS = sel.has(co.id);
              const myE = enrs.find(e => e.courseId === co.id);
              const fill = Math.round((co.enrolled / co.maxEnroll) * 100);
              const ct = expTab[co.id] ?? 'overview';
              return (
                <View key={co.id} style={[S.b1, S.oh, {
                  borderRadius: 10, borderColor: isE ? m.color : c.border,
                  backgroundColor: isS ? `${c.gold}05` : c.bgCard, marginBottom: 10,
                  ...(Platform.OS === 'web' ? { boxShadow: `0 1px 4px ${LIGHT.shadow}` } : {}),
                }]}>
                  <View style={{ height: 3, backgroundColor: m.color, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
                  <TouchableOpacity style={[S.row, S.ac, { paddingHorizontal: 14, paddingVertical: 13 }]} onPress={() => togExp(co.id)} activeOpacity={0.8}>
                    <CB checked={isS} onPress={() => togSel(co.id)} color={c.gold} />
                    <View style={[S.ctr, { width: 38, height: 38, borderRadius: 8, backgroundColor: m.bg, marginLeft: 11, marginRight: 13 }]}>
                      <Text style={{ fontSize: 17 }}>{m.icon}</Text>
                    </View>
                    <View style={S.f1}>
                      <View style={[S.row, S.ac, S.wrap]}>
                        <Text style={[S.t13, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System', marginRight: 8, flexShrink: 1 }]} numberOfLines={1}>{co.title}</Text>
                        {co.isMandatory && <View style={{ borderRadius: 4, borderWidth: 1, borderColor: `${c.ruby}30`, backgroundColor: `${c.ruby}08`, paddingHorizontal: 5, paddingVertical: 1 }}>
                          <Text style={[S.t7, S.w9, { color: c.ruby, fontFamily: f?.fontMono ?? 'System' }]}>MANDATORY</Text>
                        </View>}
                      </View>
                      <View style={[S.row, S.ac, S.wrap, { marginTop: 4 }]}>
                        <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginRight: 8 }]}>{co.id}</Text>
                        <Text style={[S.t9, S.w7, { color: m.color, fontFamily: f?.fontMain ?? 'System', marginRight: 8 }]}>{m.icon} {co.category}</Text>
                        <Text style={[S.t9, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginRight: 8 }]}>{co.deliveryMode}</Text>
                        <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>{co.hours}h</Text>
                      </View>
                    </View>
                    <View style={[S.col, S.ae, { marginLeft: 10 }]}>
                      <Pill label={sm.label.toUpperCase()} color={sm.color} f={f} />
                      <Text style={[S.t10, S.w7, { color: isE ? m.color : c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 7 }]}>{isE ? '▲ LESS' : '▼ MORE'}</Text>
                    </View>
                  </TouchableOpacity>
                  <View style={[S.row, S.ac, S.bt, { borderTopColor: c.border, paddingHorizontal: 14, paddingVertical: 9 }]}>
                    <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginRight: 10 }]}>{co.enrolled}/{co.maxEnroll}</Text>
                    <View style={S.f1}><MiniBar pct={fill} color={fill >= 90 ? c.ruby : fill >= 70 ? c.amber : c.emerald} h={6} /></View>
                    <View style={{ marginLeft: 14 }}>
                      {myE?.enrollStatus === 'completed'
                        ? <Text style={[S.t9, S.w9, { color: c.emerald, fontFamily: f?.fontMono ?? 'System' }]}>✓ DONE</Text>
                        : myE?.enrollStatus === 'in_progress'
                          ? <Text style={[S.t9, S.w9, { color: c.sapphire, fontFamily: f?.fontMono ?? 'System' }]}>{myE.progressPct}%</Text>
                          : <TouchableOpacity
                            style={[S.ctr, { borderRadius: 6, borderWidth: 1, borderColor: `${c.gold}50`, backgroundColor: c.goldUltra, paddingHorizontal: 14, paddingVertical: 6 }]}
                            onPress={() => onEnroll(co.id)}>
                            <Text style={[S.t9, S.w9, { color: c.gold, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.5 }]}>ENROLL</Text>
                          </TouchableOpacity>
                      }
                    </View>
                  </View>
                  <Expand visible={isE} accent={m.color}>
                    <SubTabs tabs={COURSE_TABS} active={ct} onSelect={id => setExpTab(prev => ({ ...prev, [co.id]: id }))} accent={m.color} f={f} />
                    <CoursePanel co={co} tab={ct} c={c} f={f} />
                  </Expand>
                </View>
              );
            })
          }
        </ScrollView>
      ) : (
        /* ─── TABLE VIEW — single unified horizontal scroll ─── */
        <View style={S.f1}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            style={S.f1}
            contentContainerStyle={{ flexDirection: 'column', minWidth: TABLE_MIN_W }}
            bounces={false}
          >
            {/* Inner vertical scroll for rows only */}
            <View style={{ flex: 1 }}>
              {/* ── Sticky-style header (always rendered at top) ── */}
              <View style={[S.row, S.bb, {
                borderBottomColor: c.border, backgroundColor: c.tableHead,
                minWidth: TABLE_MIN_W,
                ...(Platform.OS === 'web' ? { position: 'sticky' as any, top: 0, zIndex: 10 } : {}),
              }]}>
                <View style={[S.ctr, S.br, { width: 44, borderRightColor: c.border, backgroundColor: c.tableHead, paddingVertical: 11 }]}>
                  <CB checked={allSel} onPress={togAll} color={c.gold} />
                </View>
                <TH label="COURSE"    sortKey="title"        cur={sortK} dir={sortD} onSort={sort} flex={3} minW={200} c={c} f={f} />
                <TH label="CATEGORY"  sortKey="category"     cur={sortK} dir={sortD} onSort={sort} flex={2} minW={120} c={c} f={f} />
                <TH label="MODE"      sortKey="deliveryMode" cur={sortK} dir={sortD} onSort={sort} flex={1} minW={100} c={c} f={f} />
                <TH label="HRS"       sortKey="hours"        cur={sortK} dir={sortD} onSort={sort} w={70}  c={c} f={f} align="right" />
                <TH label="ENROLLED"  sortKey="enrolled"     cur={sortK} dir={sortD} onSort={sort} flex={2} minW={150} c={c} f={f} />
                <TH label="STATUS"    sortKey="status"       cur={sortK} dir={sortD} onSort={sort} w={110} c={c} f={f} align="center" />
                <TH label="ACTION"    w={110} c={c} f={f} align="center" />
              </View>

              {/* ── Rows ── */}
              <ScrollView style={S.f1} showsVerticalScrollIndicator={true} nestedScrollEnabled>
                <View style={{ minWidth: TABLE_MIN_W }}>
                  {paged.length === 0
                    ? <View style={[S.ctr, { paddingVertical: 60 }]}>
                        <Text style={{ fontSize: 36 }}>📭</Text>
                        <Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No courses match.</Text>
                      </View>
                    : paged.map((co, ri) => {
                        const m = CAT[co.category], sm = COURSE_STATUS_META[co.status];
                        const isE = exp === co.id, isS = sel.has(co.id);
                        const myE = enrs.find(e => e.courseId === co.id);
                        const fill = Math.round((co.enrolled / co.maxEnroll) * 100);
                        const ct = expTab[co.id] ?? 'overview';
                        const rowBg = isS ? `${c.gold}07` : isE ? `${m.color}04` : ri % 2 === 0 ? c.bgCard : c.tableAlt;
                        return (
                          <React.Fragment key={co.id}>
                            <TouchableOpacity
                              style={[S.row, S.ac, S.bb, { borderBottomColor: c.border, backgroundColor: rowBg, minHeight: 58, minWidth: TABLE_MIN_W }]}
                              onPress={() => togExp(co.id)} activeOpacity={0.88}>
                              <View style={{ width: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: c.border }}>
                                <CB checked={isS} onPress={() => togSel(co.id)} color={c.gold} />
                              </View>
                              <View style={[S.abs, { left: 44, top: 0, bottom: 0, width: 3, backgroundColor: isE ? m.color : 'transparent' }]} />
                              <TD flex={3} minW={200} c={c}>
                                <View style={[S.row, S.ac]}>
                                  <View style={[S.ctr, { width: 28, height: 28, borderRadius: 6, backgroundColor: m.bg, marginRight: 9 }]}>
                                    <Text style={{ fontSize: 12 }}>{m.icon}</Text>
                                  </View>
                                  <View style={S.f1}>
                                    <Text style={[S.t12, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
                                    <View style={[S.row, S.ac, { marginTop: 2 }]}>
                                      <Text style={[S.t9, S.w6, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginRight: 6 }]}>{co.id}</Text>
                                      {co.isMandatory && <Text style={[S.t7, S.w9, { color: c.ruby, fontFamily: f?.fontMono ?? 'System' }]}>MANDATORY</Text>}
                                    </View>
                                  </View>
                                  <Text style={[S.t10, { color: isE ? m.color : c.textMuted, marginLeft: 6 }]}>{isE ? '▲' : '▼'}</Text>
                                </View>
                              </TD>
                              <TD flex={2} minW={120} c={c}>
                                <Text style={[S.t10, S.w7, { color: m.color, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.category}</Text>
                              </TD>
                              <TD flex={1} minW={100} c={c}>
                                <Text style={[S.t10, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.deliveryMode}</Text>
                              </TD>
                              <TD w={70} align="right" c={c}>
                                <Text style={[S.t12, S.w8, { color: c.textPrimary, fontFamily: f?.fontMono ?? 'System' }]}>{co.hours}<Text style={[S.t9, { color: c.textMuted }]}>h</Text></Text>
                              </TD>
                              <TD flex={2} minW={150} c={c}>
                                <View style={[S.row, S.ac, S.jb, { marginBottom: 5 }]}>
                                  <Text style={[S.t10, S.w8, { color: c.textPrimary, fontFamily: f?.fontMono ?? 'System' }]}>{co.enrolled}<Text style={[S.t8, { color: c.textMuted }]}>/{co.maxEnroll}</Text></Text>
                                  <Text style={[S.t9, S.w7, { color: fill >= 90 ? c.ruby : fill >= 70 ? c.amber : c.emerald, fontFamily: f?.fontMono ?? 'System' }]}>{fill}%</Text>
                                </View>
                                <MiniBar pct={fill} color={fill >= 90 ? c.ruby : fill >= 70 ? c.amber : c.emerald} h={6} />
                              </TD>
                              <TD w={110} align="center" c={c}><Pill label={sm.label.toUpperCase()} color={sm.color} f={f} /></TD>
                              <TD w={110} align="center" c={c} noBorder>
                                {myE?.enrollStatus === 'completed'
                                  ? <Text style={[S.t10, S.w9, { color: c.emerald, fontFamily: f?.fontMono ?? 'System' }]}>✓ Done</Text>
                                  : myE?.enrollStatus === 'in_progress'
                                    ? <View style={S.ac}>
                                        <Text style={[S.t11, S.w9, { color: c.sapphire, fontFamily: f?.fontMono ?? 'System' }]}>{myE.progressPct}%</Text>
                                        <View style={[S.oh, { height: 4, width: 60, backgroundColor: c.bg2, borderRadius: 2, marginTop: 3 }]}>
                                          <View style={[S.h100, { width: `${myE.progressPct}%` as any, backgroundColor: c.sapphire, borderRadius: 2 }]} />
                                        </View>
                                      </View>
                                    : <TouchableOpacity
                                        style={[S.ctr, { borderRadius: 6, borderWidth: 1, borderColor: `${c.gold}50`, backgroundColor: c.goldUltra, paddingHorizontal: 10, paddingVertical: 6 }]}
                                        onPress={() => onEnroll(co.id)}>
                                        <Text style={[S.t9, S.w9, { color: c.gold, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.3 }]}>ENROLL</Text>
                                      </TouchableOpacity>
                                }
                              </TD>
                            </TouchableOpacity>
                            {isE && (
                              <Expand visible={true} accent={m.color}>
                                <View style={{ backgroundColor: `${m.color}04` }}>
                                  <SubTabs tabs={COURSE_TABS} active={ct} onSelect={id => setExpTab(prev => ({ ...prev, [co.id]: id }))} accent={m.color} f={f} />
                                  <CoursePanel co={co} tab={ct} c={c} f={f} />
                                </View>
                              </Expand>
                            )}
                          </React.Fragment>
                        );
                      })
                  }
                </View>
              </ScrollView>
            </View>
          </ScrollView>
        </View>
      )}
      <Pager page={page} pageSize={pgSz} total={filtered.length} onPage={setPage} onPageSize={setPgSz} c={c} f={f} isPhone={isPhone} />
    </View>
  );
}

// ── Course expand panel ────────────────────────────────────────────
function CoursePanel({ co, tab, c, f }: { co: Course; tab: string; c: any; f: any }) {
  const m = CAT[co.category], ph = 16;
  if (tab === 'overview') return (
    <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
      <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginBottom: 8, letterSpacing: 0.9 }]}>DESCRIPTION</Text>
      <Text style={[S.t12, S.lh18, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginBottom: 12 }]}>{co.description}</Text>
      <View style={[S.row, S.wrap, { marginBottom: 12 }]}>
        {co.tags.map(t => <View key={t} style={{ borderRadius: 6, borderWidth: 1, borderColor: `${m.color}25`, backgroundColor: m.bg, paddingHorizontal: 9, paddingVertical: 3, marginRight: 6, marginBottom: 4 }}>
          <Text style={[S.t9, S.w7, { color: m.color, fontFamily: f?.fontMono ?? 'System' }]}>{t}</Text>
        </View>)}
      </View>
      <View style={[S.row, S.wrap, S.bt, { borderTopColor: c.border, paddingTop: 12 }]}>
        {[{ icon: '⏱', label: 'DURATION', val: `${co.hours}h` }, { icon: '🚀', label: 'MODE', val: co.deliveryMode }, { icon: '🏛', label: 'CERT BODY', val: co.certBody }, { icon: '🔄', label: 'VALIDITY', val: '2 Years' }, ...(co.fundingScheme ? [{ icon: '💰', label: 'FUNDING', val: co.fundingScheme }] : []), ...(co.isMandatory ? [{ icon: '⚠️', label: 'TYPE', val: 'MANDATORY' }] : [])].map((x, i) => (
          <View key={i} style={{ marginRight: 24, marginBottom: 8 }}>
            <Text style={[S.t8, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>{x.label}</Text>
            <Text style={[S.t11, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System', marginTop: 2 }]}>{x.icon} {x.val}</Text>
          </View>
        ))}
      </View>
    </View>
  );
  if (tab === 'mentor') return (
    <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
      {co.mentors.map(m2 => (
        <View key={m2.id} style={[S.row, S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard, marginBottom: 8, overflow: 'hidden' }]}>
          <View style={{ width: 4, backgroundColor: m.color }} />
          <View style={[S.row, S.ac, { flex: 1, paddingHorizontal: 14, paddingVertical: 14 }]}>
            <View style={[S.ctr, { width: 46, height: 46, borderRadius: 23, backgroundColor: c.goldUltra, borderWidth: 2, borderColor: `${c.gold}30`, marginRight: 14 }]}>
              <Text style={[S.t14, S.w9, { color: c.gold, fontFamily: f?.fontMono ?? 'System' }]}>{m2.avatar}</Text>
            </View>
            <View style={S.f1}>
              <Text style={[S.t14, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>{m2.name}</Text>
              <Text style={[S.t11, S.w6, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginTop: 2 }]}>{m2.role}</Text>
              <Text style={[S.t11, S.w9, { color: c.gold, fontFamily: f?.fontMono ?? 'System', marginTop: 4 }]}>⭐ {m2.rating}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
  if (tab === 'schedule') return (
    <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
      {co.schedule ? (
        <View style={[S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard, overflow: 'hidden' }]}>
          <View style={{ height: 3, backgroundColor: m.color }} />
          <View style={[S.row, S.wrap, { paddingHorizontal: 16, paddingVertical: 14 }]}>
            {[{ label: 'START DATE', val: fmtDate(co.schedule.startDate), color: c.emerald }, { label: 'END DATE', val: fmtDate(co.schedule.endDate), color: c.sapphire }, { label: 'VENUE', val: co.schedule.venue, color: c.textPrimary }, { label: 'SEATS', val: `${co.schedule.seats} available`, color: c.gold }].map((d, i) => (
              <View key={i} style={{ marginRight: 28, marginBottom: 10 }}>
                <Text style={[S.t8, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>{d.label}</Text>
                <Text style={[S.t12, S.w8, { color: d.color, fontFamily: f?.fontMain ?? 'System', marginTop: 3 }]}>{d.val}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : <View style={[S.ctr, { paddingVertical: 24 }]}><Text style={[S.t12, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System' }]}>No schedule set.</Text></View>}
    </View>
  );
  if (tab === 'journey') return (
    <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
      <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginBottom: 14, letterSpacing: 0.9 }]}>5-STAGE LEARNING JOURNEY</Text>
      {STAGES.map((st, i) => (
        <View key={st.key} style={[S.row, { marginBottom: 0 }]}>
          <View style={[S.ac, { width: 40 }]}>
            <View style={[S.ctr, { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: m.color, backgroundColor: `${m.color}12` }]}><Text style={{ fontSize: 14 }}>{st.icon}</Text></View>
            {i < STAGES.length - 1 && <View style={{ width: 2, height: 24, backgroundColor: `${m.color}25` }} />}
          </View>
          <View style={{ flex: 1, paddingLeft: 12, paddingBottom: i < STAGES.length - 1 ? 8 : 0, paddingTop: 4 }}>
            <Text style={[S.t12, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>{st.label}</Text>
            <Text style={[S.t10, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 2 }]}>
              {st.key === 'enrolled' && 'Employee or HR enrolls. Seat is reserved.'}
              {st.key === 'orientation' && 'Introduction to objectives, materials, and mentor.'}
              {st.key === 'learning' && 'Core modules delivered via the selected delivery mode.'}
              {st.key === 'assessment' && 'Trainer submits assessment. Failed candidates flagged for re-attempt.'}
              {st.key === 'certified' && 'Digital certificate issued with cert number and 2-year expiry.'}
            </Text>
          </View>
          <View style={[S.ctr, { width: 44 }]}><Text style={[S.t9, S.w9, { color: m.color, fontFamily: f?.fontMono ?? 'System' }]}>{st.pct}%</Text></View>
        </View>
      ))}
    </View>
  );
  if (tab === 'actions') return (
    <View style={[S.row, S.wrap, { paddingHorizontal: ph, paddingVertical: 14 }]}>
      {[{ label: 'View Details', icon: '👁', color: c.sapphire }, { label: 'Edit Course', icon: '✏️', color: c.gold }, { label: 'Archive', icon: '📦', color: c.textMuted }, { label: 'Duplicate', icon: '📋', color: c.violet }, { label: 'Export CSV', icon: '📤', color: c.teal }, { label: 'View Enrollees', icon: '👥', color: c.emerald }].map((a, i) => (
        <TouchableOpacity key={i} style={[S.row, S.ac, { borderRadius: 8, borderWidth: 1, borderColor: `${a.color}35`, backgroundColor: `${a.color}09`, paddingHorizontal: 14, paddingVertical: 10, marginRight: 8, marginBottom: 8 }]}>
          <Text style={{ fontSize: 14, marginRight: 6 }}>{a.icon}</Text>
          <Text style={[S.t10, S.w8, { color: a.color, fontFamily: f?.fontMain ?? 'System' }]}>{a.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
  return null;
}

// ══════════════════════════════════════════════════════════════════
// MY TRAINING VIEW
// ══════════════════════════════════════════════════════════════════
function MyTrainingView({ crs, enrs, c, f, width, isPhone, onProgress }: {
  crs: Course[]; enrs: EnrollmentRecord[]; c: any; f: any; width: number;
  isPhone: boolean; onProgress: (cId: string, eId: string, pct: number) => void
}) {

  const [search, setSearch] = useState('');
  const [statF, setStatF] = useState('All');
  const [deptF, setDeptF] = useState('All');
  const [sortK, setSortK] = useState('employeeName');
  const [sortD, setSortD] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);
  const [pgSz, setPgSz] = useState(isPhone ? 10 : 25);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [exp, setExp] = useState<string | null>(null);
  const [expTab, setExpTab] = useState<Record<string, string>>({});
  const [vm, setVm] = useState<ViewMode>(isPhone ? 'card' : 'table');

  useEffect(() => { if (isPhone) setVm('card'); }, [isPhone]);

  const depts = useMemo(() => ['All', ...Array.from(new Set(enrs.map(e => e.dept)))], [enrs]);
  const statuses = ['All', 'in_progress', 'completed', 'expired', 'not_started'];

  const enriched = useMemo(() => enrs.map(e => ({ ...e, course: crs.find(co => co.id === e.courseId), key: `${e.courseId}-${e.employeeId}` })).filter(e => e.course), [enrs, crs]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return enriched.filter(e => {
      const mQ = !q || e.employeeName.toLowerCase().includes(q) || e.course!.title.toLowerCase().includes(q) || e.dept.toLowerCase().includes(q);
      const mS = statF === 'All' || e.enrollStatus === statF;
      const mD = deptF === 'All' || e.dept === deptF;
      return mQ && mS && mD;
    }).sort((a, b) => {
      let av = (a as any)[sortK] ?? (a.course as any)?.[sortK] ?? '';
      let bv = (b as any)[sortK] ?? (b.course as any)?.[sortK] ?? '';
      if (typeof av === 'string') { av = av.toLowerCase(); bv = (bv as string).toLowerCase(); }
      return sortD === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }, [enriched, search, statF, deptF, sortK, sortD]);

  const paged = useMemo(() => filtered.slice(page * pgSz, (page + 1) * pgSz), [filtered, page, pgSz]);
  const sort = (k: string) => { if (sortK === k) setSortD(d => d === 'asc' ? 'desc' : 'asc'); else { setSortK(k); setSortD('asc'); } setPage(0); };
  const togSel = (k: string) => setSel(prev => { const s = new Set(prev); s.has(k) ? s.delete(k) : s.add(k); return s; });
  const togAll = () => setSel(prev => prev.size === paged.length ? new Set() : new Set(paged.map(e => e.key)));
  const allSel = paged.length > 0 && paged.every(e => sel.has(e.key));
  const togExp = (k: string) => { setExp(prev => prev === k ? null : k); setExpTab(prev => ({ ...prev, [k]: prev[k] ?? 'progress' })); };

  const isDesktop = width >= BP.lg;
  const showDept = width >= BP.sm;
  const showDates = width >= BP.md;
  const showExpiry = width >= BP.md;
  const showCertNo = width >= BP.lg;

  const filters = (
    <>
      {statuses.map(s => { const m = s !== 'All' ? ENROLL_META[s as EnrollStatus] : null; return <Chip key={s} label={s === 'All' ? 'All' : m!.label} active={statF === s} color={m?.color ?? c.gold} onPress={() => { setStatF(s); setPage(0); }} f={f} />; })}
      <View style={{ width: 1, height: 18, backgroundColor: c.border, marginHorizontal: 6 }} />
      {depts.map(d => <Chip key={d} label={d} active={deptF === d} color={c.sapphire} onPress={() => { setDeptF(d); setPage(0); }} f={f} />)}
    </>
  );

  return (
    <View style={[S.f1, { backgroundColor: c.bg }]}>
      <Toolbar search={search} onSearch={v => { setSearch(v); setPage(0); }} total={enriched.length} filtered={filtered.length}
        selected={sel.size} viewMode={vm} onViewMode={() => setVm(v => v === 'card' ? 'table' : 'card')}
        showViewToggle={!isPhone}
        filters={filters} c={c} f={f} isPhone={isPhone} />

      {vm === 'card' ? (
        /* ─── CARD VIEW ─── */
        <ScrollView style={S.f1} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: isPhone ? 10 : 16, paddingVertical: 12 }}>
          {paged.length === 0
            ? <View style={[S.ctr, { paddingVertical: 60 }]}><Text style={{ fontSize: 36 }}>🎓</Text><Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No records match.</Text></View>
            : paged.map(enr => {
              const co = enr.course!, m = CAT[co.category], sm = ENROLL_META[enr.enrollStatus];
              const isE = exp === enr.key, isS = sel.has(enr.key);
              const stage = curStage(enr.progressPct);
              const expD = enr.expiryDate ? daysLeft(enr.expiryDate) : null;
              const expC = expD === null ? c.textMuted : expD <= 0 ? c.ruby : expD <= 90 ? c.amber : c.emerald;
              const ct = expTab[enr.key] ?? 'progress';
              return (
                <View key={enr.key} style={[S.b1, S.oh, {
                  borderRadius: 10, borderColor: isE ? m.color : c.border,
                  backgroundColor: isS ? `${c.gold}05` : c.bgCard, marginBottom: 10,
                  ...(Platform.OS === 'web' ? { boxShadow: `0 1px 4px ${LIGHT.shadow}` } : {}),
                }]}>
                  <View style={{ height: 3, backgroundColor: m.color, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
                  <TouchableOpacity style={[S.row, S.ac, { paddingHorizontal: 14, paddingVertical: 13 }]} onPress={() => togExp(enr.key)} activeOpacity={0.8}>
                    <CB checked={isS} onPress={() => togSel(enr.key)} color={c.gold} />
                    <View style={[S.ctr, { width: 38, height: 38, borderRadius: 8, backgroundColor: m.bg, marginLeft: 11, marginRight: 13 }]}><Text style={{ fontSize: 17 }}>{m.icon}</Text></View>
                    <View style={S.f1}>
                      <Text style={[S.t13, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
                      <View style={[S.row, S.ac, S.wrap, { marginTop: 3 }]}>
                        <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginRight: 8 }]}>{enr.employeeName}</Text>
                        <Text style={[S.t9, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System' }]}>{enr.dept}</Text>
                      </View>
                    </View>
                    <View style={[S.col, S.ae, { marginLeft: 10 }]}>
                      <Pill label={sm.label.toUpperCase()} color={sm.color} f={f} />
                      <Text style={[S.t10, S.w7, { color: isE ? m.color : c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 7 }]}>{isE ? '▲ LESS' : '▼ MORE'}</Text>
                    </View>
                  </TouchableOpacity>
                  <View style={[S.row, S.ac, S.bt, { borderTopColor: c.border, paddingHorizontal: 14, paddingVertical: 9 }]}>
                    <Text style={[S.t10, S.w9, { color: m.color, fontFamily: f?.fontMono ?? 'System', marginRight: 10 }]}>{enr.progressPct}%</Text>
                    <View style={S.f1}><MiniBar pct={enr.progressPct} color={m.color} h={6} /></View>
                    <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginLeft: 10 }]}>{stage.label}</Text>
                    {expD !== null && <Text style={[S.t9, S.w8, { color: expC, fontFamily: f?.fontMono ?? 'System', marginLeft: 12 }]}>{expD > 0 ? `${expD}d left` : `${Math.abs(expD)}d ago`}</Text>}
                  </View>
                  <Expand visible={isE} accent={m.color}>
                    <SubTabs tabs={TRAIN_TABS} active={ct} onSelect={id => setExpTab(prev => ({ ...prev, [enr.key]: id }))} accent={m.color} f={f} />
                    <TrainPanel enr={enr} co={co} tab={ct} c={c} f={f} onProgress={onProgress} />
                  </Expand>
                </View>
              );
            })
          }
        </ScrollView>
      ) : (
        /* ─── TABLE VIEW — single unified horizontal scroll ─── */
        <View style={S.f1}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            style={S.f1}
            contentContainerStyle={{ flexDirection: 'column', minWidth: 860 }}
            bounces={false}
          >
            <View style={{ flex: 1 }}>
              {/* ── Header ── */}
              <View style={[S.row, S.bb, {
                borderBottomColor: c.border, backgroundColor: c.tableHead, minWidth: 860,
                ...(Platform.OS === 'web' ? { position: 'sticky' as any, top: 0, zIndex: 10 } : {}),
              }]}>
                <View style={[S.ctr, S.br, { width: 44, borderRightColor: c.border, backgroundColor: c.tableHead, paddingVertical: 11 }]}>
                  <CB checked={allSel} onPress={togAll} color={c.gold} />
                </View>
                <TH label="EMPLOYEE" sortKey="employeeName" cur={sortK} dir={sortD} onSort={sort} flex={2} minW={140} c={c} f={f} />
                <TH label="DEPT"     sortKey="dept"         cur={sortK} dir={sortD} onSort={sort} flex={1} minW={90}  c={c} f={f} />
                <TH label="COURSE"   sortKey="courseId"     cur={sortK} dir={sortD} onSort={sort} flex={3} minW={200} c={c} f={f} />
                <TH label="PROGRESS" sortKey="progressPct"  cur={sortK} dir={sortD} onSort={sort} flex={2} minW={140} c={c} f={f} />
                <TH label="STATUS"   sortKey="enrollStatus" cur={sortK} dir={sortD} onSort={sort} w={110} c={c} f={f} align="center" />
                <TH label="STARTED"  sortKey="startDate"    cur={sortK} dir={sortD} onSort={sort} w={95}  c={c} f={f} />
                <TH label="EXPIRES"  sortKey="expiryDate"   cur={sortK} dir={sortD} onSort={sort} w={115} c={c} f={f} />
                <TH label="CERT NO"  sortKey="certNo"       cur={sortK} dir={sortD} onSort={sort} flex={2} minW={130} c={c} f={f} />
                <TH label="UPDATE"   w={110} c={c} f={f} align="center" />
              </View>

              {/* ── Rows ── */}
              <ScrollView style={S.f1} showsVerticalScrollIndicator={true} nestedScrollEnabled>
                <View style={{ minWidth: 860 }}>
                  {paged.length === 0
                    ? <View style={[S.ctr, { paddingVertical: 60 }]}><Text style={{ fontSize: 36 }}>🎓</Text><Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No records match.</Text></View>
                    : paged.map((enr, ri) => {
                        const co = enr.course!, m = CAT[co.category], sm = ENROLL_META[enr.enrollStatus];
                        const isE = exp === enr.key, isS = sel.has(enr.key);
                        const rowBg = isS ? `${c.gold}07` : isE ? `${m.color}04` : ri % 2 === 0 ? c.bgCard : c.tableAlt;
                        const stage = curStage(enr.progressPct);
                        const expD = enr.expiryDate ? daysLeft(enr.expiryDate) : null;
                        const expC = expD === null ? c.textMuted : expD <= 0 ? c.ruby : expD <= 90 ? c.amber : c.emerald;
                        const ct = expTab[enr.key] ?? 'progress';
                        return (
                          <React.Fragment key={enr.key}>
                            <TouchableOpacity style={[S.row, S.ac, S.bb, { borderBottomColor: c.border, backgroundColor: rowBg, minHeight: 58, minWidth: 860 }]} onPress={() => togExp(enr.key)} activeOpacity={0.88}>
                              <View style={{ width: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: c.border }}>
                                <CB checked={isS} onPress={() => togSel(enr.key)} color={c.gold} />
                              </View>
                              <View style={[S.abs, { left: 44, top: 0, bottom: 0, width: 3, backgroundColor: isE ? m.color : 'transparent' }]} />
                              <TD flex={2} minW={140} c={c}>
                                <Text style={[S.t12, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{enr.employeeName}</Text>
                                <Text style={[S.t9, S.w6, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 1 }]}>{enr.employeeId}</Text>
                              </TD>
                              <TD flex={1} minW={90} c={c}>
                                <View style={{ borderRadius: 4, backgroundColor: `${c.sapphire}10`, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' }}>
                                  <Text style={[S.t9, S.w7, { color: c.sapphire, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{enr.dept}</Text>
                                </View>
                              </TD>
                              <TD flex={3} minW={200} c={c}>
                                <View style={[S.row, S.ac]}>
                                  <View style={[S.ctr, { width: 24, height: 24, borderRadius: 5, backgroundColor: m.bg, marginRight: 8 }]}><Text style={{ fontSize: 11 }}>{m.icon}</Text></View>
                                  <View style={S.f1}>
                                    <Text style={[S.t11, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
                                    <Text style={[S.t9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 1 }]}>{co.id}</Text>
                                  </View>
                                  <Text style={[S.t10, { color: isE ? m.color : c.textMuted, marginLeft: 4 }]}>{isE ? '▲' : '▼'}</Text>
                                </View>
                              </TD>
                              <TD flex={2} minW={140} c={c}>
                                <ProgressBar pct={enr.progressPct} color={m.color} label={stage.label} />
                              </TD>
                              <TD w={110} align="center" c={c}><Pill label={sm.label.toUpperCase()} color={sm.color} f={f} /></TD>
                              <TD w={95} c={c}>
                                <Text style={[S.t10, S.w7, { color: c.textSecondary, fontFamily: f?.fontMono ?? 'System' }]}>{enr.startDate ? fmtShort(enr.startDate) : '—'}</Text>
                              </TD>
                              <TD w={115} c={c}>
                                {enr.expiryDate
                                  ? <View>
                                      <Text style={[S.t10, S.w7, { color: expC, fontFamily: f?.fontMono ?? 'System' }]}>{fmtShort(enr.expiryDate)}</Text>
                                      <Text style={[S.t8, S.w7, { color: expC, fontFamily: f?.fontMono ?? 'System', marginTop: 1 }]}>{expD! > 0 ? `${expD}d left` : `${Math.abs(expD!)}d ago`}</Text>
                                    </View>
                                  : <Text style={[S.t10, { color: c.textMuted }]}>—</Text>
                                }
                              </TD>
                              <TD flex={2} minW={130} c={c}>
                                {enr.certNo
                                  ? <View style={[S.row, S.ac]}>
                                      <Text style={{ fontSize: 12, marginRight: 5 }}>🏅</Text>
                                      <Text style={[S.t9, S.w7, { color: c.emerald, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.3 }]}>{enr.certNo}</Text>
                                    </View>
                                  : <Text style={[S.t9, { color: c.textMuted }]}>—</Text>
                                }
                              </TD>
                              <TD w={110} align="center" c={c} noBorder>
                                {enr.enrollStatus === 'in_progress'
                                  ? <View style={[S.row, S.ac]}>
                                      {[50, 80, 100].map(p => (
                                        <TouchableOpacity key={p}
                                          style={[{ borderRadius: 5, borderWidth: 1, borderColor: enr.progressPct >= p ? m.color : c.border, backgroundColor: enr.progressPct >= p ? `${m.color}12` : 'transparent', width: 30, height: 26, alignItems: 'center', justifyContent: 'center', marginRight: 3 }]}
                                          onPress={() => onProgress(co.id, enr.employeeId, p)}>
                                          <Text style={[S.t8, S.w9, { color: enr.progressPct >= p ? m.color : c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>{p === 100 ? '✓' : `${p}`}</Text>
                                        </TouchableOpacity>
                                      ))}
                                    </View>
                                  : <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>{enr.enrollStatus === 'completed' ? '✓ Done' : '—'}</Text>
                                }
                              </TD>
                            </TouchableOpacity>
                            {isE && (
                              <Expand visible={true} accent={m.color}>
                                <View style={{ backgroundColor: `${m.color}04` }}>
                                  <SubTabs tabs={TRAIN_TABS} active={ct} onSelect={id => setExpTab(prev => ({ ...prev, [enr.key]: id }))} accent={m.color} f={f} />
                                  <TrainPanel enr={enr} co={co} tab={ct} c={c} f={f} onProgress={onProgress} />
                                </View>
                              </Expand>
                            )}
                          </React.Fragment>
                        );
                      })
                  }
                </View>
              </ScrollView>
            </View>
            {/* Refreshed ScrollView */}
          </ScrollView>
        </View>
      )}
      <Pager page={page} pageSize={pgSz} total={filtered.length} onPage={setPage} onPageSize={setPgSz} c={c} f={f} isPhone={isPhone} />
    </View>
  );
}

// ── Training expand panel ─────────────────────────────────────────
function TrainPanel({ enr, co, tab, c, f, onProgress }: { enr: EnrollmentRecord & { key: string }; co: Course; tab: string; c: any; f: any; onProgress: (cId: string, eId: string, pct: number) => void }) {
  const m = CAT[co.category];
  const expD = enr.expiryDate ? daysLeft(enr.expiryDate) : null;
  const expC = expD === null ? c.textMuted : expD <= 0 ? c.ruby : expD <= 90 ? c.amber : c.emerald;
  const ph = 16;

  if (tab === 'progress') {
    const stage = curStage(enr.progressPct);
    return (
      <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
        <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginBottom: 12, letterSpacing: 0.9 }]}>5-STAGE LEARNING JOURNEY</Text>
        <View style={[S.row, S.ac, { marginBottom: 14 }]}>
          {STAGES.map((st, i) => {
            const done = enr.progressPct >= st.pct, active = stage.key === st.key;
            return (
              <React.Fragment key={st.key}>
                <View style={[S.ac, { alignItems: 'center' }]}>
                  <View style={[S.ctr, { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: done ? m.color : c.border, backgroundColor: done ? m.color : c.bgCard2 }]}>
                    {done ? <Text style={[S.t11, S.w9, { color: '#FFF' }]}>✓</Text> : <Text style={{ fontSize: 14 }}>{st.icon}</Text>}
                  </View>
                  <Text style={[S.t8, S.w7, { color: active ? m.color : c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 4, textAlign: 'center', maxWidth: 60, fontWeight: active ? '900' : '600' }]}>{st.label}</Text>
                </View>
                {i < STAGES.length - 1 && <View style={[S.f1, { height: 2, backgroundColor: enr.progressPct > st.pct ? m.color : c.border, marginBottom: 18 }]} />}
              </React.Fragment>
            );
          })}
        </View>
        <View style={[S.row, S.ac, S.jb, { marginBottom: 6 }]}>
          <Text style={[S.t10, S.w9, { color: m.color, fontFamily: f?.fontMono ?? 'System' }]}>{enr.progressPct}% Complete</Text>
          <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System' }]}>Stage: {stage.label}</Text>
        </View>
        <View style={[S.oh, { height: 10, backgroundColor: c.bg2, borderRadius: 5 }]}>
          <View style={[S.h100, { width: `${enr.progressPct}%` as any, backgroundColor: m.color, borderRadius: 5 }]} />
        </View>
      </View>
    );
  }
  if (tab === 'mentor') return (
    <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
      {co.mentors.map(mt => (
        <View key={mt.id} style={[S.row, S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard, overflow: 'hidden' }]}>
          <View style={{ width: 4, backgroundColor: m.color }} />
          <View style={[S.row, S.ac, { flex: 1, paddingHorizontal: 14, paddingVertical: 14 }]}>
            <View style={[S.ctr, { width: 44, height: 44, borderRadius: 22, backgroundColor: c.goldUltra, borderWidth: 2, borderColor: `${c.gold}25`, marginRight: 14 }]}>
              <Text style={[S.t13, S.w9, { color: c.gold, fontFamily: f?.fontMono ?? 'System' }]}>{mt.avatar}</Text>
            </View>
            <View style={S.f1}>
              <Text style={[S.t13, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>{mt.name}</Text>
              <Text style={[S.t10, S.w6, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginTop: 2 }]}>{mt.role}</Text>
              <Text style={[S.t11, S.w9, { color: c.gold, fontFamily: f?.fontMono ?? 'System', marginTop: 4 }]}>⭐ {mt.rating}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
  if (tab === 'dates') return (
    <View style={[S.row, S.wrap, { paddingHorizontal: ph, paddingVertical: 14 }]}>
      {[
        { label: 'ENROLLED', val: enr.startDate ? fmtDate(enr.startDate) : '—', color: c.textPrimary },
        { label: 'COMPLETED', val: enr.completedDate ? fmtDate(enr.completedDate) : '—', color: c.emerald },
        { label: 'EXPIRES', val: enr.expiryDate ? fmtDate(enr.expiryDate) : '—', color: expC },
        { label: 'DAYS LEFT', val: expD !== null ? (expD > 0 ? `${expD} days` : `${Math.abs(expD)} days ago`) : '—', color: expC },
      ].map((d, i) => (
        <View key={i} style={[S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard, paddingHorizontal: 16, paddingVertical: 12, marginRight: 10, marginBottom: 10, minWidth: 130 }]}>
          <Text style={[S.t8, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>{d.label}</Text>
          <Text style={[S.t13, S.w8, { color: d.color, fontFamily: f?.fontMono ?? 'System', marginTop: 4 }]}>{d.val}</Text>
        </View>
      ))}
    </View>
  );
  if (tab === 'cert') return (
    <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
      {enr.certNo ? (
        <View style={[S.b1, { borderRadius: 8, borderColor: `${c.emerald}30`, backgroundColor: `${c.emerald}06`, overflow: 'hidden' }]}>
          <View style={{ height: 3, backgroundColor: c.emerald }} />
          <View style={[S.row, S.ac, { paddingHorizontal: 16, paddingVertical: 14 }]}>
            <Text style={{ fontSize: 28, marginRight: 14 }}>🏅</Text>
            <View style={S.f1}>
              <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>CERTIFICATE NUMBER</Text>
              <Text style={[S.t14, S.w9, { color: c.emerald, fontFamily: f?.fontMono ?? 'System', marginTop: 4, letterSpacing: 0.5 }]}>{enr.certNo}</Text>
              <Text style={[S.t10, S.w7, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginTop: 4 }]}>{co.certBody} · Valid 2 Years · Expires {enr.expiryDate ? fmtDate(enr.expiryDate) : '—'}</Text>
            </View>
          </View>
        </View>
      ) : <View style={[S.ctr, { paddingVertical: 24 }]}><Text style={{ fontSize: 28 }}>⏳</Text><Text style={[S.t12, S.w7, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 8 }]}>Certificate issued upon completion.</Text></View>}
    </View>
  );
  if (tab === 'update') return (
    <View style={{ paddingHorizontal: ph, paddingVertical: 14 }}>
      {enr.enrollStatus === 'in_progress' ? (
        <>
          <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginBottom: 12, letterSpacing: 0.9 }]}>UPDATE PROGRESS</Text>
          <View style={[S.row, S.wrap]}>
            {[20, 50, 80, 100].map(p => (
              <TouchableOpacity key={p}
                style={[{ borderRadius: 8, borderWidth: 1, borderColor: enr.progressPct >= p ? m.color : c.border, backgroundColor: enr.progressPct >= p ? `${m.color}12` : 'transparent', paddingHorizontal: 20, paddingVertical: 12, marginRight: 8, marginBottom: 8 }]}
                onPress={() => onProgress(co.id, enr.employeeId, p)}>
                <Text style={[S.t12, S.w9, { color: enr.progressPct >= p ? m.color : c.textSecondary, fontFamily: f?.fontMono ?? 'System' }]}>{p === 100 ? '🏅 Complete' : `${p}%`}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      ) : <View style={[S.ctr, { paddingVertical: 20 }]}>
        <Text style={[S.t12, S.w7, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System' }]}>{enr.enrollStatus === 'completed' ? '✓ Course completed.' : 'Enroll first to update progress.'}</Text>
      </View>}
    </View>
  );
  return null;
}

// ══════════════════════════════════════════════════════════════════
// CERTIFICATIONS VIEW
// ══════════════════════════════════════════════════════════════════
function CertsView({ crs, enrs, c, f, width, isPhone }: {
  crs: Course[]; enrs: EnrollmentRecord[]; c: any; f: any; width: number; isPhone: boolean
}) {

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'valid' | 'expiring' | 'expired'>('all');

  const certs = useMemo(() =>
    enrs.filter(e => e.certNo).map(e => ({
      ...e,
      course: crs.find(co => co.id === e.courseId),
      expD: e.expiryDate ? daysLeft(e.expiryDate) : null,
    })).filter(e => e.course)
    , [enrs, crs]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return certs.filter(e => {
      const mQ = !q || e.employeeName.toLowerCase().includes(q) || (e.certNo ?? '').toLowerCase().includes(q) || e.course!.title.toLowerCase().includes(q);
      if (filter === 'valid') return mQ && e.expD !== null && e.expD > 90;
      if (filter === 'expiring') return mQ && e.expD !== null && e.expD > 0 && e.expD <= 90;
      if (filter === 'expired') return mQ && (e.enrollStatus === 'expired' || (e.expD !== null && e.expD <= 0));
      return mQ;
    });
  }, [certs, search, filter]);

  const summary = useMemo(() => ({
    total: certs.length,
    valid: certs.filter(e => e.expD !== null && e.expD > 90).length,
    expiring: certs.filter(e => e.expD !== null && e.expD > 0 && e.expD <= 90).length,
    expired: certs.filter(e => e.enrollStatus === 'expired' || (e.expD !== null && e.expD <= 0)).length,
  }), [certs]);

  const ph = isPhone ? 12 : 20;

  return (
    <ScrollView style={[S.f1, { backgroundColor: c.bg }]} showsVerticalScrollIndicator={false}>
      <View style={{ paddingHorizontal: ph, paddingVertical: 16 }}>

        {/* Summary Cards */}
        <View style={[S.row, S.wrap, { marginBottom: 16 }]}>
          {[
            { label: 'Total Certificates', val: summary.total, color: c.sapphire, bg: `${c.sapphire}09`, icon: '🏅' },
            { label: 'Valid', val: summary.valid, color: c.emerald, bg: `${c.emerald}09`, icon: '✅' },
            { label: 'Expiring Soon', val: summary.expiring, color: c.amber, bg: `${c.amber}09`, icon: '⚠️' },
            { label: 'Expired', val: summary.expired, color: c.ruby, bg: `${c.ruby}09`, icon: '❌' },
          ].map((s, i) => (
            <TouchableOpacity key={i}
              style={[S.b1, {
                borderRadius: 10, borderColor: s.color + '30', backgroundColor: filter === (['all', 'valid', 'expiring', 'expired'][i]) ? s.bg : c.bgCard, paddingHorizontal: 16, paddingVertical: 14, marginRight: 10, marginBottom: 10, minWidth: isPhone ? 140 : 160,
                ...(Platform.OS === 'web' ? { boxShadow: `0 1px 4px ${LIGHT.shadow}` } : {}),
              }]}
              onPress={() => setFilter(['all', 'valid', 'expiring', 'expired'][i] as any)}>
              <Text style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</Text>
              <Text style={[S.t22, S.w9, { color: s.color, fontFamily: f?.fontMono ?? 'System' }]}>{s.val}</Text>
              <Text style={[S.t9, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 3 }]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Search */}
        <View style={[S.row, S.ac, S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard, marginBottom: 14 }]}>
          <Text style={{ fontSize: 13, marginLeft: 12 }}>🔍</Text>
          <TextInput
            style={[S.f1, S.t12, S.noOut, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System', paddingHorizontal: 10, paddingVertical: 10 }]}
            placeholder="Search by employee, cert number, course…"
            placeholderTextColor={c.textMuted}
            value={search} onChangeText={setSearch} />
          {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')} style={{ paddingHorizontal: 12 }}>
            <Text style={[S.t12, { color: c.textMuted }]}>✕</Text>
          </TouchableOpacity>}
        </View>

        {/* Certificate Cards */}
        {filtered.length === 0
          ? <View style={[S.ctr, { paddingVertical: 60 }]}>
            <Text style={{ fontSize: 36 }}>🏅</Text>
            <Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No certificates match.</Text>
          </View>
          : filtered.map((e, i) => {
            const co = e.course!, m = CAT[co.category];
            const expC = e.expD === null ? c.textMuted : e.expD <= 0 ? c.ruby : e.expD <= 90 ? c.amber : c.emerald;
            const expLabel = e.expD === null ? 'No expiry' : e.expD <= 0 ? `Expired ${Math.abs(e.expD)}d ago` : e.expD <= 90 ? `Expiring in ${e.expD}d` : `${e.expD}d remaining`;
            const isExpired = e.enrollStatus === 'expired' || (e.expD !== null && e.expD <= 0);
            return (
              <View key={`${e.courseId}-${e.employeeId}-${i}`} style={[S.b1, S.oh, {
                borderRadius: 10, borderColor: isExpired ? `${c.ruby}30` : `${c.emerald}30`,
                backgroundColor: c.bgCard, marginBottom: 12,
                ...(Platform.OS === 'web' ? { boxShadow: `0 1px 4px ${LIGHT.shadow}` } : {}),
              }]}>
                {/* Top accent + status stripe */}
                <View style={{ height: 4, backgroundColor: isExpired ? c.ruby : e.expD! <= 90 ? c.amber : c.emerald }} />
                <View style={[S.row, { paddingHorizontal: 16, paddingVertical: 14 }]}>
                  {/* Left: cert icon + category */}
                  <View style={[S.ctr, { width: 52, height: 52, borderRadius: 26, backgroundColor: m.bg, marginRight: 14 }]}>
                    <Text style={{ fontSize: 22 }}>{m.icon}</Text>
                  </View>
                  {/* Middle: info */}
                  <View style={S.f1}>
                    <Text style={[S.t13, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
                    <Text style={[S.t10, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 2 }]}>{e.employeeName} · {e.dept}</Text>
                    <View style={[S.row, S.ac, { marginTop: 8 }]}>
                      <Text style={{ fontSize: 14, marginRight: 6 }}>🏅</Text>
                      <Text style={[S.t12, S.w9, { color: c.emerald, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.5 }]}>{e.certNo}</Text>
                    </View>
                    <View style={[S.row, S.ac, S.wrap, { marginTop: 6 }]}>
                      <View style={{ borderRadius: 4, backgroundColor: `${m.color}10`, paddingHorizontal: 6, paddingVertical: 2, marginRight: 8 }}>
                        <Text style={[S.t9, S.w7, { color: m.color, fontFamily: f?.fontMono ?? 'System' }]}>{co.certBody}</Text>
                      </View>
                      {e.completedDate && <Text style={[S.t9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>Issued {fmtDate(e.completedDate)}</Text>}
                    </View>
                  </View>
                  {/* Right: expiry */}
                  <View style={[S.col, S.ae, { minWidth: 90 }]}>
                    <Pill label={isExpired ? 'EXPIRED' : e.expD! <= 90 ? 'EXPIRING' : 'VALID'} color={expC} f={f} />
                    <Text style={[S.t9, S.w7, { color: expC, fontFamily: f?.fontMono ?? 'System', marginTop: 6, textAlign: 'right' }]}>{expLabel}</Text>
                    {e.expiryDate && <Text style={[S.t9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 3, textAlign: 'right' }]}>{fmtDate(e.expiryDate)}</Text>}
                  </View>
                </View>
              </View>
            );
          })
        }
      </View>
    </ScrollView>
  );
}

// ══════════════════════════════════════════════════════════════════
// PUBLISH VIEW
// ══════════════════════════════════════════════════════════════════
function PublishView({ crs, c, f, isPhone, onPublish }: { crs: Course[]; c: any; f: any; isPhone: boolean; onPublish: (co: Course) => void }) {
  const [form, setForm] = useState({
    title: '', category: 'Professional' as CourseCategory, description: '',
    deliveryMode: 'Online' as DeliveryMode, hours: '', certBody: '',
    isMandatory: false, fundingScheme: '', maxEnroll: '30',
    startDate: '', endDate: '', venue: '', seats: '',
  });
  const [published, setPublished] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const up = (k: keyof typeof form, v: any) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: '' })); };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Course title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.certBody.trim()) e.certBody = 'Certifying body is required';
    if (!form.hours || isNaN(+form.hours) || +form.hours <= 0) e.hours = 'Valid duration required';
    return e;
  };

  const submit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const newCourse: Course = {
      id: `TRN-${String(crs.length + 1).padStart(3, '0')}`,
      title: form.title.trim(), category: form.category, description: form.description.trim(),
      tags: [form.category, form.deliveryMode], deliveryMode: form.deliveryMode,
      hours: +form.hours, certBody: form.certBody.trim(), isMandatory: form.isMandatory,
      fundingScheme: form.fundingScheme.trim() || undefined,
      mentors: [MENTORS[0]], status: 'Active', enrolled: 0, maxEnroll: +form.maxEnroll || 30,
      ...(form.startDate && form.endDate && form.venue ? { schedule: { startDate: form.startDate, endDate: form.endDate, venue: form.venue.trim(), seats: +form.seats || 20 } } : {}),
    };
    onPublish(newCourse);
    setPublished(true);
    setForm({ title: '', category: 'Professional', description: '', deliveryMode: 'Online', hours: '', certBody: '', isMandatory: false, fundingScheme: '', maxEnroll: '30', startDate: '', endDate: '', venue: '', seats: '' });
    setTimeout(() => setPublished(false), 3500);
  };

  const ph = isPhone ? 12 : 20;
  const SectionLabel = ({ t }: { t: string }) => (
    <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 1, marginBottom: 10, marginTop: 20 }]}>{t}</Text>
  );
  const FieldLabel = ({ t, err }: { t: string; err?: string }) => (
    <View style={[S.row, S.ac, S.jb, { marginBottom: 5 }]}>
      <Text style={[S.t10, S.w7, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System' }]}>{t}</Text>
      {err && <Text style={[S.t9, S.w7, { color: c.ruby, fontFamily: f?.fontMono ?? 'System' }]}>{err}</Text>}
    </View>
  );
  const Input = ({ value, onChange, placeholder, multi, err }: { value: string; onChange: (v: string) => void; placeholder?: string; multi?: boolean; err?: string }) => (
    <TextInput
      style={[S.b1, S.noOut, multi && S.tav, {
        borderRadius: 7, borderColor: err ? c.ruby : c.border,
        backgroundColor: c.bgCard, color: c.textPrimary,
        fontFamily: f?.fontMain ?? 'System', fontSize: 13,
        paddingHorizontal: 12, paddingVertical: 10,
        minHeight: multi ? 90 : undefined,
      }]}
      value={value} onChangeText={onChange} placeholder={placeholder}
      placeholderTextColor={c.textMuted} multiline={multi} />
  );

  const CATEGORIES: CourseCategory[] = ['Certification', 'Professional', 'Compliance', 'Executive', 'Digital', 'Leadership', 'Technical', 'Soft Skills', 'Health & Safety', 'Finance'];
  const MODES: DeliveryMode[] = ['Online', 'On-Site', 'Classroom', 'Hybrid', 'Self-Paced', 'Workshop', 'Webinar'];

  return (
    <ScrollView style={[S.f1, { backgroundColor: c.bg }]} showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: ph, paddingVertical: 16, paddingBottom: 40 }}>

      {/* Header */}
      <View style={[S.row, S.ac, S.jb, { marginBottom: 4 }]}>
        <View>
          <Text style={[S.t18, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>Publish New Course</Text>
          <Text style={[S.t11, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 3 }]}>Complete the form to add a course to the catalogue.</Text>
        </View>
        <Text style={{ fontSize: 28 }}>➕</Text>
      </View>

      {published && (
        <View style={[S.row, S.ac, S.b1, { borderRadius: 8, borderColor: `${c.emerald}30`, backgroundColor: `${c.emerald}08`, paddingHorizontal: 14, paddingVertical: 12, marginTop: 14 }]}>
          <Text style={{ fontSize: 18, marginRight: 10 }}>🎉</Text>
          <Text style={[S.t12, S.w8, { color: c.emerald, fontFamily: f?.fontMain ?? 'System' }]}>Course published successfully!</Text>
        </View>
      )}

      {/* Basic Info */}
      <SectionLabel t="COURSE INFORMATION" />
      <FieldLabel t="Course Title *" err={errors.title} />
      <Input value={form.title} onChange={v => up('title', v)} placeholder="e.g. Advanced Safety Management" err={errors.title} />

      <View style={{ height: 12 }} />
      <FieldLabel t="Description *" err={errors.description} />
      <Input value={form.description} onChange={v => up('description', v)} placeholder="Describe the course objectives and content…" multi err={errors.description} />

      {/* Category & Mode */}
      <SectionLabel t="CLASSIFICATION" />
      <View style={[S.row, S.wrap]}>
        <View style={{ flex: 1, marginRight: 8, minWidth: 160 }}>
          <FieldLabel t="Category" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
            <View style={[S.row, S.wrap]}>
              {CATEGORIES.map(cat => {
                const m = CAT[cat];
                return (
                  <TouchableOpacity key={cat}
                    style={[{ borderRadius: 6, borderWidth: 1, borderColor: form.category === cat ? m.color : c.border, backgroundColor: form.category === cat ? m.bg : 'transparent', paddingHorizontal: 10, paddingVertical: 6, marginRight: 6, marginBottom: 6 }]}
                    onPress={() => up('category', cat)}>
                    <Text style={[S.t10, { color: form.category === cat ? m.color : c.textSecondary, fontFamily: f?.fontMain ?? 'System' }]}>{m.icon} {cat}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>

      <View style={{ height: 8 }} />
      <FieldLabel t="Delivery Mode" />
      <View style={[S.row, S.wrap]}>
        {MODES.map(mode => (
          <TouchableOpacity key={mode}
            style={[{ borderRadius: 6, borderWidth: 1, borderColor: form.deliveryMode === mode ? c.sapphire : c.border, backgroundColor: form.deliveryMode === mode ? `${c.sapphire}10` : 'transparent', paddingHorizontal: 10, paddingVertical: 6, marginRight: 6, marginBottom: 6 }]}
            onPress={() => up('deliveryMode', mode)}>
            <Text style={[S.t10, { color: form.deliveryMode === mode ? c.sapphire : c.textSecondary, fontFamily: f?.fontMain ?? 'System' }]}>{mode}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Numeric Fields */}
      <SectionLabel t="DETAILS" />
      <View style={[S.row]}>
        <View style={[S.f1, { marginRight: 10 }]}>
          <FieldLabel t="Duration (hours) *" err={errors.hours} />
          <Input value={form.hours} onChange={v => up('hours', v)} placeholder="e.g. 16" err={errors.hours} />
        </View>
        <View style={S.f1}>
          <FieldLabel t="Max Enrolment" />
          <Input value={form.maxEnroll} onChange={v => up('maxEnroll', v)} placeholder="e.g. 30" />
        </View>
      </View>

      <View style={{ height: 10 }} />
      <View style={[S.row]}>
        <View style={[S.f1, { marginRight: 10 }]}>
          <FieldLabel t="Certifying Body *" err={errors.certBody} />
          <Input value={form.certBody} onChange={v => up('certBody', v)} placeholder="e.g. MOM, PMI, BSI" err={errors.certBody} />
        </View>
        <View style={S.f1}>
          <FieldLabel t="Funding Scheme" />
          <Input value={form.fundingScheme} onChange={v => up('fundingScheme', v)} placeholder="e.g. SkillsFuture" />
        </View>
      </View>

      {/* Mandatory toggle */}
      <View style={{ height: 10 }} />
      <TouchableOpacity style={[S.row, S.ac, S.b1, { borderRadius: 8, borderColor: form.isMandatory ? `${c.ruby}40` : c.border, backgroundColor: form.isMandatory ? `${c.ruby}06` : c.bgCard, paddingHorizontal: 14, paddingVertical: 12 }]}
        onPress={() => up('isMandatory', !form.isMandatory)}>
        <View style={[S.ctr, { width: 22, height: 22, borderRadius: 5, borderWidth: 2, borderColor: form.isMandatory ? c.ruby : c.border, backgroundColor: form.isMandatory ? c.ruby : 'transparent', marginRight: 12 }]}>
          {form.isMandatory && <Text style={[S.t10, S.w9, { color: '#FFF' }]}>✓</Text>}
        </View>
        <View>
          <Text style={[S.t12, S.w8, { color: form.isMandatory ? c.ruby : c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>Mark as Mandatory</Text>
          <Text style={[S.t9, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 2 }]}>Employees will be required to complete this course.</Text>
        </View>
      </TouchableOpacity>

      {/* Schedule (optional) */}
      <SectionLabel t="SCHEDULE (OPTIONAL)" />
      <View style={[S.row]}>
        <View style={[S.f1, { marginRight: 10 }]}>
          <FieldLabel t="Start Date" />
          <Input value={form.startDate} onChange={v => up('startDate', v)} placeholder="YYYY-MM-DD" />
        </View>
        <View style={S.f1}>
          <FieldLabel t="End Date" />
          <Input value={form.endDate} onChange={v => up('endDate', v)} placeholder="YYYY-MM-DD" />
        </View>
      </View>
      <View style={{ height: 10 }} />
      <View style={[S.row]}>
        <View style={[S.f1, { marginRight: 10 }]}>
          <FieldLabel t="Venue" />
          <Input value={form.venue} onChange={v => up('venue', v)} placeholder="e.g. HQ Training Room" />
        </View>
        <View style={{ width: 90 }}>
          <FieldLabel t="Seats" />
          <Input value={form.seats} onChange={v => up('seats', v)} placeholder="20" />
        </View>
      </View>

      {/* Submit */}
      <View style={{ height: 24 }} />
      <TouchableOpacity
        style={[S.ctr, { borderRadius: 10, backgroundColor: c.gold, paddingVertical: 14, paddingHorizontal: 24 }]}
        onPress={submit} activeOpacity={0.85}>
        <Text style={[S.t14, S.w9, { color: '#FFF', fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.5 }]}>➕ PUBLISH COURSE</Text>
      </TouchableOpacity>

      {/* Recent courses */}
      <SectionLabel t={`ALL COURSES (${crs.length})`} />
      {crs.slice(-6).reverse().map(co => {
        const m = CAT[co.category];
        return (
          <View key={co.id} style={[S.row, S.ac, S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 8, overflow: 'hidden' }]}>
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: m.color }} />
            <View style={[S.ctr, { width: 34, height: 34, borderRadius: 7, backgroundColor: m.bg, marginRight: 12, marginLeft: 4 }]}><Text style={{ fontSize: 16 }}>{m.icon}</Text></View>
            <View style={S.f1}>
              <Text style={[S.t12, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
              <Text style={[S.t9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 2 }]}>{co.id} · {co.certBody} · {co.hours}h</Text>
            </View>
            <Pill label={COURSE_STATUS_META[co.status].label.toUpperCase()} color={COURSE_STATUS_META[co.status].color} f={f} />
          </View>
        );
      })}
    </ScrollView>
  );
}


// ══════════════════════════════════════════════════════════════════
// COURSE MANAGEMENT VIEW
// Full CRUD table: edit status, view enrollees, archive, duplicate
// ══════════════════════════════════════════════════════════════════
function CourseManagementView({ crs, enrs, c, f, width, isPhone, onEnroll, onPublish, setCrs }: {
  crs: Course[]; enrs: EnrollmentRecord[]; c: any; f: any; width: number;
  isPhone: boolean; onEnroll: (id: string) => void;
  onPublish: (co: Course) => void; setCrs: React.Dispatch<React.SetStateAction<Course[]>>;
}) {
  const [search, setSearch] = useState('');
  const [catF, setCatF] = useState('All');
  const [statF, setStatF] = useState('All');
  const [sortK, setSortK] = useState('title');
  const [sortD, setSortD] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);
  const [pgSz, setPgSz] = useState(isPhone ? 10 : 25);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [exp, setExp] = useState<string | null>(null);
  const [vm, setVm] = useState<ViewMode>(isPhone ? 'card' : 'table');
  useEffect(() => { if (isPhone) setVm('card'); }, [isPhone]);

  const isDesktop = width >= BP.lg;
  const showCat = width >= BP.sm;
  const showMode = width >= BP.md;
  const showHours = width >= BP.md;
  const showEnrolled = width >= BP.lg;
  const showMandatory = width >= BP.lg;

  const cats = useMemo(() => ['All', ...Array.from(new Set(crs.map(x => x.category)))], [crs]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return crs.filter(co => {
      const mQ = !q || co.title.toLowerCase().includes(q) || co.id.toLowerCase().includes(q) || co.certBody.toLowerCase().includes(q);
      const mC = catF === 'All' || co.category === catF;
      const mS = statF === 'All' || co.status === statF;
      return mQ && mC && mS;
    }).sort((a, b) => {
      let av = (a as any)[sortK] ?? '', bv = (b as any)[sortK] ?? '';
      if (typeof av === 'string') { av = av.toLowerCase(); bv = (bv as string).toLowerCase(); }
      return sortD === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }, [crs, search, catF, statF, sortK, sortD]);

  const paged = useMemo(() => filtered.slice(page * pgSz, (page + 1) * pgSz), [filtered, page, pgSz]);
  const sort = (k: string) => { if (sortK === k) setSortD(d => d === 'asc' ? 'desc' : 'asc'); else { setSortK(k); setSortD('asc'); } setPage(0); };
  const togSel = (id: string) => setSel(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const togAll = () => setSel(prev => prev.size === paged.length ? new Set() : new Set(paged.map(x => x.id)));
  const allSel = paged.length > 0 && paged.every(x => sel.has(x.id));
  const togExp = (id: string) => setExp(prev => prev === id ? null : id);

  const archiveSelected = () => {
    setCrs(prev => prev.map(co => sel.has(co.id) ? { ...co, status: 'Archived' as CourseStatus } : co));
    setSel(new Set());
  };

  const filters = (
    <>
      {['All', 'Active', 'Draft', 'Archived'].map(s => (
        <Chip key={s} label={s} active={statF === s}
          color={s === 'Active' ? c.emerald : s === 'Draft' ? c.amber : s === 'Archived' ? c.textMuted : c.gold}
          onPress={() => { setStatF(s); setPage(0); }} f={f} />
      ))}
      <View style={{ width: 1, height: 18, backgroundColor: c.border, marginHorizontal: 6 }} />
      {cats.map(cat => {
        const m = cat !== 'All' ? CAT[cat as CourseCategory] : null;
        return <Chip key={cat} label={`${m?.icon ?? ''}${cat}`} active={catF === cat} color={m?.color ?? c.gold} onPress={() => { setCatF(cat); setPage(0); }} f={f} />;
      })}
    </>
  );

  return (
    <View style={[S.f1, { backgroundColor: c.bg }]}>
      {/* Section header */}
      <View style={[S.row, S.ac, S.jb, { paddingHorizontal: isPhone ? 12 : 20, paddingVertical: 12, backgroundColor: c.bgCard, borderBottomWidth: 1, borderBottomColor: c.border }]}>
        <View>
          <Text style={[S.t15, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>Course Management</Text>
          <Text style={[S.t9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 2, letterSpacing: 0.5 }]}>
            {crs.length} TOTAL · {crs.filter(x => x.status === 'Active').length} ACTIVE · {crs.filter(x => x.status === 'Draft').length} DRAFT
          </Text>
        </View>
        <View style={[S.row, S.ac]}>
          {sel.size > 0 && (
            <TouchableOpacity
              style={[S.row, S.ac, S.b1, { borderRadius: 6, borderColor: `${c.ruby}40`, backgroundColor: `${c.ruby}10`, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8 }]}
              onPress={archiveSelected}>
              <Text style={[S.t9, S.w8, { color: c.ruby, fontFamily: f?.fontMono ?? 'System' }]}>📦 ARCHIVE ({sel.size})</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Toolbar
        search={search} onSearch={v => { setSearch(v); setPage(0); }} total={crs.length} filtered={filtered.length}
        selected={sel.size} viewMode={vm} onViewMode={() => setVm(v => v === 'card' ? 'table' : 'card')}
        showViewToggle={!isPhone}
        actions={[
          { label: `ARCHIVE (${sel.size})`, icon: '📦', color: c.ruby, onPress: archiveSelected },
          { label: 'CLEAR', icon: '✕', color: c.textMuted, onPress: () => setSel(new Set()) },
        ]}
        filters={filters} c={c} f={f} isPhone={isPhone} />

      {vm === 'card' ? (
        <ScrollView style={S.f1} showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: isPhone ? 10 : 16, paddingVertical: 12 }}>
          {paged.length === 0
            ? <View style={[S.ctr, { paddingVertical: 60 }]}><Text style={{ fontSize: 36 }}>📭</Text><Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No courses match.</Text></View>
            : paged.map(co => {
              const m = CAT[co.category], sm = COURSE_STATUS_META[co.status];
              const isE = exp === co.id, isS = sel.has(co.id);
              const enrollCount = enrs.filter(e => e.courseId === co.id).length;
              return (
                <View key={co.id} style={[S.b1, S.oh, { borderRadius: 10, borderColor: isE ? m.color : c.border, backgroundColor: isS ? `${c.gold}05` : c.bgCard, marginBottom: 10 }]}>
                  <View style={{ height: 3, backgroundColor: m.color, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
                  <TouchableOpacity style={[S.row, S.ac, { paddingHorizontal: 14, paddingVertical: 13 }]} onPress={() => togExp(co.id)} activeOpacity={0.8}>
                    <CB checked={isS} onPress={() => togSel(co.id)} color={c.gold} />
                    <View style={[S.ctr, { width: 36, height: 36, borderRadius: 8, backgroundColor: m.bg, marginLeft: 10, marginRight: 12 }]}><Text style={{ fontSize: 16 }}>{m.icon}</Text></View>
                    <View style={S.f1}>
                      <Text style={[S.t13, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
                      <View style={[S.row, S.ac, S.wrap, { marginTop: 3 }]}>
                        <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginRight: 8 }]}>{co.id}</Text>
                        <Text style={[S.t9, S.w7, { color: m.color, fontFamily: f?.fontMain ?? 'System', marginRight: 8 }]}>{co.category}</Text>
                        <Text style={[S.t9, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System' }]}>{co.deliveryMode} · {co.hours}h</Text>
                      </View>
                    </View>
                    <View style={[S.col, S.ae, { marginLeft: 8 }]}>
                      <Pill label={sm.label.toUpperCase()} color={sm.color} f={f} />
                      <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 5 }]}>{enrollCount} enrolled</Text>
                    </View>
                  </TouchableOpacity>
                  {isE && (
                    <Expand visible={true} accent={m.color}>
                      <View style={[S.row, S.wrap, { paddingHorizontal: 14, paddingVertical: 12, backgroundColor: `${m.color}04` }]}>
                        <Text style={[S.t10, S.lh18, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginBottom: 10, width: '100%' }]}>{co.description}</Text>
                        {[
                          { label: 'CERT BODY', val: co.certBody, color: c.textPrimary },
                          { label: 'DURATION', val: `${co.hours}h`, color: c.textPrimary },
                          { label: 'MAX ENROL', val: String(co.maxEnroll), color: c.textPrimary },
                          { label: 'ENROLLED', val: String(co.enrolled), color: co.enrolled >= co.maxEnroll * 0.9 ? c.ruby : c.emerald },
                          { label: 'MANDATORY', val: co.isMandatory ? 'YES' : 'NO', color: co.isMandatory ? c.ruby : c.textMuted },
                          ...(co.fundingScheme ? [{ label: 'FUNDING', val: co.fundingScheme, color: c.sapphire }] : []),
                        ].map((d, i) => (
                          <View key={i} style={{ marginRight: 20, marginBottom: 8 }}>
                            <Text style={[S.t8, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>{d.label}</Text>
                            <Text style={[S.t11, S.w8, { color: d.color, fontFamily: f?.fontMono ?? 'System', marginTop: 2 }]}>{d.val}</Text>
                          </View>
                        ))}
                        <View style={[S.row, S.wrap, { width: '100%', marginTop: 4 }]}>
                          {(['Active', 'Draft', 'Archived'] as CourseStatus[]).map(st => (
                            <TouchableOpacity key={st}
                              style={[{ borderRadius: 6, borderWidth: 1, borderColor: co.status === st ? COURSE_STATUS_META[st].color : c.border, backgroundColor: co.status === st ? `${COURSE_STATUS_META[st].color}12` : 'transparent', paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 }]}
                              onPress={() => setCrs(prev => prev.map(x => x.id === co.id ? { ...x, status: st } : x))}>
                              <Text style={[S.t9, S.w8, { color: co.status === st ? COURSE_STATUS_META[st].color : c.textSecondary, fontFamily: f?.fontMono ?? 'System' }]}>{st}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    </Expand>
                  )}
                </View>
              );
            })
          }
        </ScrollView>
      ) : (
        /* TABLE VIEW — single unified horizontal scroll */
        <View style={S.f1}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            style={S.f1}
            contentContainerStyle={{ flexDirection: 'column', minWidth: 860 }}
            bounces={false}
          >
            <View style={{ flex: 1 }}>
              {/* ── Header ── */}
              <View style={[S.row, S.bb, {
                borderBottomColor: c.border, backgroundColor: c.tableHead, minWidth: 860,
                ...(Platform.OS === 'web' ? { position: 'sticky' as any, top: 0, zIndex: 10 } : {}),
              }]}>
                <View style={[S.ctr, S.br, { width: 44, borderRightColor: c.border, backgroundColor: c.tableHead, paddingVertical: 11 }]}>
                  <CB checked={allSel} onPress={togAll} color={c.gold} />
                </View>
                <TH label="COURSE"    sortKey="title"        cur={sortK} dir={sortD} onSort={sort} flex={3} minW={200} c={c} f={f} />
                <TH label="CATEGORY"  sortKey="category"     cur={sortK} dir={sortD} onSort={sort} flex={2} minW={120} c={c} f={f} />
                <TH label="MODE"      sortKey="deliveryMode" cur={sortK} dir={sortD} onSort={sort} flex={1} minW={100} c={c} f={f} />
                <TH label="HRS"       sortKey="hours"        cur={sortK} dir={sortD} onSort={sort} w={70}  c={c} f={f} align="right" />
                <TH label="ENROLLED"  sortKey="enrolled"     cur={sortK} dir={sortD} onSort={sort} flex={2} minW={140} c={c} f={f} />
                <TH label="MANDATORY" sortKey="isMandatory"  cur={sortK} dir={sortD} onSort={sort} w={110} c={c} f={f} align="center" />
                <TH label="STATUS"    sortKey="status"       cur={sortK} dir={sortD} onSort={sort} w={110} c={c} f={f} align="center" />
                <TH label="ACTIONS"   w={120} c={c} f={f} align="center" />
              </View>

              {/* ── Rows ── */}
              <ScrollView style={S.f1} showsVerticalScrollIndicator={true} nestedScrollEnabled>
                <View style={{ minWidth: 860 }}>
                  {paged.length === 0
                    ? <View style={[S.ctr, { paddingVertical: 60 }]}><Text style={{ fontSize: 36 }}>📭</Text><Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No courses match.</Text></View>
                    : paged.map((co, ri) => {
                        const m = CAT[co.category], sm = COURSE_STATUS_META[co.status];
                        const isE = exp === co.id, isS = sel.has(co.id);
                        const fill = Math.round((co.enrolled / co.maxEnroll) * 100);
                        const rowBg = isS ? `${c.gold}07` : isE ? `${m.color}04` : ri % 2 === 0 ? c.bgCard : c.tableAlt;
                        return (
                          <React.Fragment key={co.id}>
                            <TouchableOpacity
                              style={[S.row, S.ac, S.bb, { borderBottomColor: c.border, backgroundColor: rowBg, minHeight: 56, minWidth: 860 }]}
                              onPress={() => togExp(co.id)} activeOpacity={0.88}>
                              <View style={{ width: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: c.border }}>
                                <CB checked={isS} onPress={() => togSel(co.id)} color={c.gold} />
                              </View>
                              <View style={[S.abs, { left: 44, top: 0, bottom: 0, width: 3, backgroundColor: isE ? m.color : 'transparent' }]} />
                              <TD flex={3} minW={200} c={c}>
                                <View style={[S.row, S.ac]}>
                                  <View style={[S.ctr, { width: 26, height: 26, borderRadius: 6, backgroundColor: m.bg, marginRight: 8 }]}><Text style={{ fontSize: 11 }}>{m.icon}</Text></View>
                                  <View style={S.f1}>
                                    <Text style={[S.t12, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
                                    <Text style={[S.t9, S.w6, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 1 }]}>{co.id} · {co.certBody}</Text>
                                  </View>
                                  <Text style={[S.t10, { color: isE ? m.color : c.textMuted, marginLeft: 4 }]}>{isE ? '▲' : '▼'}</Text>
                                </View>
                              </TD>
                              <TD flex={2} minW={120} c={c}><Text style={[S.t10, S.w7, { color: m.color, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.category}</Text></TD>
                              <TD flex={1} minW={100} c={c}><Text style={[S.t10, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.deliveryMode}</Text></TD>
                              <TD w={70} align="right" c={c}><Text style={[S.t12, S.w8, { color: c.textPrimary, fontFamily: f?.fontMono ?? 'System' }]}>{co.hours}<Text style={[S.t9, { color: c.textMuted }]}>h</Text></Text></TD>
                              <TD flex={2} minW={140} c={c}>
                                <View style={[S.row, S.ac, S.jb, { marginBottom: 4 }]}>
                                  <Text style={[S.t10, S.w8, { color: c.textPrimary, fontFamily: f?.fontMono ?? 'System' }]}>{co.enrolled}<Text style={[S.t8, { color: c.textMuted }]}>/{co.maxEnroll}</Text></Text>
                                  <Text style={[S.t9, S.w7, { color: fill >= 90 ? c.ruby : fill >= 70 ? c.amber : c.emerald, fontFamily: f?.fontMono ?? 'System' }]}>{fill}%</Text>
                                </View>
                                <MiniBar pct={fill} color={fill >= 90 ? c.ruby : fill >= 70 ? c.amber : c.emerald} h={5} />
                              </TD>
                              <TD w={110} align="center" c={c}>
                                {co.isMandatory
                                  ? <View style={{ borderRadius: 4, borderWidth: 1, borderColor: `${c.ruby}30`, backgroundColor: `${c.ruby}08`, paddingHorizontal: 6, paddingVertical: 2 }}>
                                      <Text style={[S.t8, S.w9, { color: c.ruby, fontFamily: f?.fontMono ?? 'System' }]}>YES</Text>
                                    </View>
                                  : <Text style={[S.t9, { color: c.textMuted }]}>—</Text>
                                }
                              </TD>
                              <TD w={110} align="center" c={c}><Pill label={sm.label.toUpperCase()} color={sm.color} f={f} /></TD>
                              <TD w={120} align="center" c={c} noBorder>
                                <View style={[S.row, S.ac]}>
                                  {(['Active', 'Draft', 'Archived'] as CourseStatus[]).map(st => (
                                    <TouchableOpacity key={st}
                                      style={[S.ctr, { width: 28, height: 26, borderRadius: 4, borderWidth: 1, borderColor: co.status === st ? COURSE_STATUS_META[st].color : c.border, backgroundColor: co.status === st ? `${COURSE_STATUS_META[st].color}12` : 'transparent', marginRight: 3 }]}
                                      onPress={() => setCrs(prev => prev.map(x => x.id === co.id ? { ...x, status: st } : x))}>
                                      <Text style={[S.t8, S.w9, { color: co.status === st ? COURSE_STATUS_META[st].color : c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>{st[0]}</Text>
                                    </TouchableOpacity>
                                  ))}
                                </View>
                              </TD>
                            </TouchableOpacity>
                            {isE && (
                              <Expand visible={true} accent={m.color}>
                                <View style={[S.row, S.wrap, { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: `${m.color}04` }]}>
                                  <Text style={[S.t10, S.lh18, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginBottom: 10, width: '100%' }]}>{co.description}</Text>
                                  {co.tags.map(t => (
                                    <View key={t} style={{ borderRadius: 5, borderWidth: 1, borderColor: `${m.color}25`, backgroundColor: m.bg, paddingHorizontal: 8, paddingVertical: 2, marginRight: 5, marginBottom: 4 }}>
                                      <Text style={[S.t9, S.w7, { color: m.color, fontFamily: f?.fontMono ?? 'System' }]}>{t}</Text>
                                    </View>
                                  ))}
                                  {co.schedule && (
                                    <View style={[S.row, S.wrap, S.bt, { borderTopColor: c.border, paddingTop: 10, marginTop: 8, width: '100%' }]}>
                                      {[
                                        { label: 'START', val: fmtDate(co.schedule.startDate) },
                                        { label: 'END', val: fmtDate(co.schedule.endDate) },
                                        { label: 'VENUE', val: co.schedule.venue },
                                        { label: 'SEATS', val: String(co.schedule.seats) },
                                      ].map((d, i) => (
                                        <View key={i} style={{ marginRight: 20, marginBottom: 6 }}>
                                          <Text style={[S.t8, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>{d.label}</Text>
                                          <Text style={[S.t11, S.w7, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System', marginTop: 2 }]}>{d.val}</Text>
                                        </View>
                                      ))}
                                    </View>
                                  )}
                                </View>
                              </Expand>
                            )}
                          </React.Fragment>
                        );
                      })
                  }
                </View>
              </ScrollView>
            </View>
          </ScrollView>
        </View>
      )}
      <Pager page={page} pageSize={pgSz} total={filtered.length} onPage={setPage} onPageSize={setPgSz} c={c} f={f} isPhone={isPhone} />
    </View>
  );
}

// ══════════════════════════════════════════════════════════════════
// TRAINING CALENDAR VIEW
// Monthly grid showing scheduled courses with colour-coded categories
// ══════════════════════════════════════════════════════════════════
function TrainingCalendarView({ crs, c, f, width, isPhone }: {
  crs: Course[]; c: any; f: any; width: number; isPhone: boolean;
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed
  const [selCat, setSelCat] = useState('All');

  const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DAY_NAMES = isPhone ? ['S','M','T','W','T','F','S'] : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  // Courses with schedules in this month
  const scheduled = useMemo(() => crs.filter(co => {
    if (!co.schedule) return false;
    const d = new Date(co.schedule.startDate);
    const mC = selCat === 'All' || co.category === selCat;
    return d.getFullYear() === year && d.getMonth() === month && mC;
  }), [crs, year, month, selCat]);

  // Build calendar grid
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const coursesByDay = useMemo(() => {
    const map: Record<number, Course[]> = {};
    scheduled.forEach(co => {
      const d = new Date(co.schedule!.startDate).getDate();
      if (!map[d]) map[d] = [];
      map[d].push(co);
    });
    return map;
  }, [scheduled]);

  const cats = useMemo(() => ['All', ...Array.from(new Set(crs.filter(x => x.schedule).map(x => x.category)))], [crs]);
  const isDesktop = width >= BP.lg;
  const cellSize = isPhone ? Math.floor((width - 24) / 7) : isDesktop ? 130 : Math.floor((width - 32) / 7);

  // Upcoming list for sidebar / below on phone
  const upcoming = useMemo(() => crs.filter(co => {
    if (!co.schedule) return false;
    const d = new Date(co.schedule.startDate);
    const mC = selCat === 'All' || co.category === selCat;
    return d >= new Date(year, month, 1) && d <= new Date(year, month + 1, 0) && mC;
  }).sort((a, b) => new Date(a.schedule!.startDate).getTime() - new Date(b.schedule!.startDate).getTime()), [crs, year, month, selCat]);

  return (
    <ScrollView style={[S.f1, { backgroundColor: c.bg }]} showsVerticalScrollIndicator={false}>
      <View style={{ paddingHorizontal: isPhone ? 10 : 16, paddingVertical: 14 }}>

        {/* Month nav */}
        <View style={[S.row, S.ac, S.jb, { marginBottom: 14 }]}>
          <TouchableOpacity
            style={[S.ctr, S.b1, { width: 36, height: 36, borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard }]}
            onPress={() => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); }}>
            <Text style={[S.t14, { color: c.textSecondary }]}>‹</Text>
          </TouchableOpacity>
          <View style={S.ac}>
            <Text style={[S.t16, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>{MONTH_NAMES[month]} {year}</Text>
            <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 2 }]}>{scheduled.length} COURSES SCHEDULED</Text>
          </View>
          <TouchableOpacity
            style={[S.ctr, S.b1, { width: 36, height: 36, borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard }]}
            onPress={() => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); }}>
            <Text style={[S.t14, { color: c.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Category filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 12 }}>
          <View style={[S.row, S.ac]}>
            {cats.map(cat => {
              const m = cat !== 'All' ? CAT[cat as CourseCategory] : null;
              return <Chip key={cat} label={`${m?.icon ?? '📅'} ${cat}`} active={selCat === cat} color={m?.color ?? c.gold} onPress={() => setSelCat(cat)} f={f} />;
            })}
          </View>
        </ScrollView>

        {/* Calendar grid */}
        <View style={[S.b1, S.oh, { borderRadius: 10, borderColor: c.border, backgroundColor: c.bgCard, marginBottom: 16 }]}>
          {/* Day headers */}
          <View style={[S.row, S.bb, { borderBottomColor: c.border, backgroundColor: c.tableHead }]}>
            {DAY_NAMES.map((d, i) => (
              <View key={i} style={[S.ctr, { flex: 1, paddingVertical: 8 }]}>
                <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.5 }]}>{d}</Text>
              </View>
            ))}
          </View>
          {/* Weeks */}
          {Array.from({ length: cells.length / 7 }, (_, wi) => (
            <View key={wi} style={[S.row, S.bb, { borderBottomColor: wi < cells.length / 7 - 1 ? c.border : 'transparent' }]}>
              {cells.slice(wi * 7, wi * 7 + 7).map((day, di) => {
                const isToday = day !== null && year === now.getFullYear() && month === now.getMonth() && day === now.getDate();
                const dayCourses = day ? (coursesByDay[day] ?? []) : [];
                return (
                  <View key={di} style={[S.br, {
                    flex: 1, minHeight: isPhone ? 52 : 80,
                    borderRightColor: di < 6 ? c.border : 'transparent',
                    backgroundColor: isToday ? `${c.sapphire}06` : day ? c.bgCard : c.bg2,
                    padding: isPhone ? 3 : 5,
                  }]}>
                    {day !== null && (
                      <>
                        <View style={[S.ctr, {
                          width: 22, height: 22, borderRadius: 11,
                          backgroundColor: isToday ? c.sapphire : 'transparent',
                          marginBottom: 3,
                        }]}>
                          <Text style={[S.t10, S.w8, { color: isToday ? '#FFF' : c.textSecondary, fontFamily: f?.fontMono ?? 'System' }]}>{day}</Text>
                        </View>
                        {dayCourses.slice(0, isPhone ? 1 : 2).map(co => {
                          const m = CAT[co.category];
                          return (
                            <View key={co.id} style={{ borderRadius: 3, backgroundColor: m.bg, borderLeftWidth: 2, borderLeftColor: m.color, paddingHorizontal: 4, paddingVertical: 2, marginBottom: 2 }}>
                              <Text style={[S.t8, S.w7, { color: m.color, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{isPhone ? m.icon : `${m.icon} ${co.title}`}</Text>
                            </View>
                          );
                        })}
                        {dayCourses.length > (isPhone ? 1 : 2) && (
                          <Text style={[S.t8, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>+{dayCourses.length - (isPhone ? 1 : 2)}</Text>
                        )}
                      </>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>

        {/* Upcoming list */}
        <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9, marginBottom: 10 }]}>
          SCHEDULED THIS MONTH ({upcoming.length})
        </Text>
        {upcoming.length === 0
          ? <View style={[S.ctr, { paddingVertical: 32 }]}><Text style={{ fontSize: 28 }}>📅</Text><Text style={[S.t12, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 8 }]}>No courses scheduled this month.</Text></View>
          : upcoming.map(co => {
            const m = CAT[co.category];
            const fill = Math.round((co.enrolled / co.maxEnroll) * 100);
            const dStart = daysLeft(co.schedule!.startDate);
            return (
              <View key={co.id} style={[S.row, S.ac, S.b1, S.oh, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bgCard, marginBottom: 8 }]}>
                <View style={{ width: 4, alignSelf: 'stretch', backgroundColor: m.color }} />
                <View style={[S.ctr, { width: 44, height: 44, backgroundColor: m.bg, marginHorizontal: 12 }]}><Text style={{ fontSize: 18 }}>{m.icon}</Text></View>
                <View style={S.f1}>
                  <Text style={[S.t12, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{co.title}</Text>
                  <View style={[S.row, S.ac, S.wrap, { marginTop: 3 }]}>
                    <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginRight: 8 }]}>{fmtDate(co.schedule!.startDate)}</Text>
                    <Text style={[S.t9, { color: c.textSecondary, fontFamily: f?.fontMain ?? 'System', marginRight: 8 }]}>{co.schedule!.venue}</Text>
                    <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System' }]}>{co.hours}h</Text>
                  </View>
                  <View style={{ marginTop: 5 }}><MiniBar pct={fill} color={fill >= 90 ? c.ruby : fill >= 70 ? c.amber : c.emerald} h={4} /></View>
                </View>
                <View style={[S.col, S.ae, { paddingHorizontal: 12 }]}>
                  <Text style={[S.t11, S.w9, { color: dStart > 0 ? c.sapphire : c.ruby, fontFamily: f?.fontMono ?? 'System' }]}>
                    {dStart > 0 ? `${dStart}d` : 'Today'}
                  </Text>
                  <Text style={[S.t8, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 2 }]}>{co.enrolled}/{co.maxEnroll}</Text>
                </View>
              </View>
            );
          })
        }
      </View>
    </ScrollView>
  );
}

// ══════════════════════════════════════════════════════════════════
// SKILL MATRIX VIEW
// Employee × Skill/Category grid showing completion status
// ══════════════════════════════════════════════════════════════════
function SkillMatrixView({ crs, enrs, c, f, width, isPhone }: {
  crs: Course[]; enrs: EnrollmentRecord[]; c: any; f: any; width: number; isPhone: boolean;
}) {
  const [search, setSearch] = useState('');
  const [deptF, setDeptF] = useState('All');
  const [catF, setCatF] = useState('All');
  const [page, setPage] = useState(0);
  const [pgSz, setPgSz] = useState(isPhone ? 10 : 25);

  const depts = useMemo(() => ['All', ...Array.from(new Set(EMPLOYEES.map(e => e.dept)))], []);
  const cats = useMemo(() => Array.from(new Set(crs.map(x => x.category))) as CourseCategory[], [crs]);
  const filteredCats = catF === 'All' ? cats : cats.filter(x => x === catF);

  const filteredEmps = useMemo(() => {
    const q = search.toLowerCase();
    return EMPLOYEES.filter(e => {
      const mQ = !q || e.name.toLowerCase().includes(q) || e.dept.toLowerCase().includes(q);
      const mD = deptF === 'All' || e.dept === deptF;
      return mQ && mD;
    });
  }, [search, deptF]);

  const pagedEmps = useMemo(() => filteredEmps.slice(page * pgSz, (page + 1) * pgSz), [filteredEmps, page, pgSz]);

  // For each employee × category: best status
  const getStatus = (empId: string, cat: CourseCategory): EnrollStatus | null => {
    const catCourses = crs.filter(co => co.category === cat).map(co => co.id);
    const empEnrs = enrs.filter(e => e.employeeId === empId && catCourses.includes(e.courseId));
    if (empEnrs.some(e => e.enrollStatus === 'completed')) return 'completed';
    if (empEnrs.some(e => e.enrollStatus === 'in_progress')) return 'in_progress';
    if (empEnrs.some(e => e.enrollStatus === 'expired')) return 'expired';
    if (empEnrs.some(e => e.enrollStatus === 'not_started')) return 'not_started';
    return null;
  };

  const statusIcon: Record<EnrollStatus, string> = {
    completed: '✓', in_progress: '◑', expired: '✕', not_started: '○',
  };
  const statusBg: Record<EnrollStatus, string> = {
    completed: '#059669', in_progress: '#2563EB', expired: '#DC2626', not_started: '#94A3B8',
  };

  // Summary stats per employee
  const empStats = (empId: string) => {
    const empEnrs = enrs.filter(e => e.employeeId === empId);
    return {
      completed: empEnrs.filter(e => e.enrollStatus === 'completed').length,
      inProgress: empEnrs.filter(e => e.enrollStatus === 'in_progress').length,
      total: empEnrs.length,
    };
  };

  const isDesktop = width >= BP.lg;
  const colW = isPhone ? 36 : 52;

  return (
    <View style={[S.f1, { backgroundColor: c.bg }]}>
      {/* Header */}
      <View style={[S.row, S.ac, S.jb, { paddingHorizontal: isPhone ? 12 : 20, paddingVertical: 12, backgroundColor: c.bgCard, borderBottomWidth: 1, borderBottomColor: c.border }]}>
        <View>
          <Text style={[S.t15, S.w9, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]}>Skill Matrix</Text>
          <Text style={[S.t9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', marginTop: 2, letterSpacing: 0.5 }]}>
            {EMPLOYEES.length} EMPLOYEES · {cats.length} SKILL CATEGORIES
          </Text>
        </View>
        {/* Legend */}
        <View style={[S.row, S.ac, S.wrap]}>
          {(['completed','in_progress','expired','not_started'] as EnrollStatus[]).map(st => (
            <View key={st} style={[S.row, S.ac, { marginLeft: 10, marginBottom: 2 }]}>
              <View style={[S.ctr, { width: 16, height: 16, borderRadius: 4, backgroundColor: statusBg[st], marginRight: 4 }]}>
                <Text style={[S.t8, S.w9, { color: '#FFF' }]}>{statusIcon[st]}</Text>
              </View>
              {!isPhone && <Text style={[S.t8, S.w7, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System' }]}>{ENROLL_META[st].label}</Text>}
            </View>
          ))}
        </View>
      </View>

      {/* Filters */}
      <View style={[S.bb, { borderBottomColor: c.border, backgroundColor: c.bgCard }]}>
        <View style={[S.row, S.ac, { paddingHorizontal: isPhone ? 12 : 16, paddingVertical: 8 }]}>
          <View style={[S.row, S.ac, S.f1, S.b1, { borderRadius: 8, borderColor: c.border, backgroundColor: c.bg2, marginRight: 8 }]}>
            <Text style={{ fontSize: 13, marginLeft: 10 }}>🔍</Text>
            <TextInput
              style={[S.f1, S.t12, S.noOut, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System', paddingHorizontal: 8, paddingVertical: 8 }]}
              placeholder="Search employees…" placeholderTextColor={c.textMuted}
              value={search} onChangeText={v => { setSearch(v); setPage(0); }} />
            {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')} style={{ paddingHorizontal: 10 }}><Text style={[S.t12, { color: c.textMuted }]}>✕</Text></TouchableOpacity>}
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: isPhone ? 12 : 16, paddingBottom: 8 }}>
          <View style={[S.row, S.ac]}>
            {depts.map(d => <Chip key={d} label={d} active={deptF === d} color={c.sapphire} onPress={() => { setDeptF(d); setPage(0); }} f={f} />)}
            <View style={{ width: 1, height: 18, backgroundColor: c.border, marginHorizontal: 6 }} />
            {['All', ...cats].map(cat => {
              const m = cat !== 'All' ? CAT[cat as CourseCategory] : null;
              return <Chip key={cat} label={`${m?.icon ?? ''}${cat}`} active={catF === cat} color={m?.color ?? c.gold} onPress={() => setCatF(cat)} f={f} />;
            })}
          </View>
        </ScrollView>
        <View style={[S.row, S.ac, S.jb, S.bt, { borderTopColor: c.border, paddingHorizontal: isPhone ? 12 : 16, paddingVertical: 5, backgroundColor: c.tableHead }]}>
          <Text style={[S.t9, S.w7, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.8 }]}>
            {filteredEmps.length} EMPLOYEES · {filteredCats.length} CATEGORIES
          </Text>
        </View>
      </View>

      {/* Matrix table — single unified horizontal scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        style={S.f1}
        contentContainerStyle={{ flexDirection: 'column', minWidth: 200 + filteredCats.length * colW }}
        bounces={false}
      >
        <View style={{ flex: 1 }}>
          {/* ── Header row ── */}
          <View style={[S.row, S.bb, {
            borderBottomColor: c.border, backgroundColor: c.tableHead,
            minWidth: 200 + filteredCats.length * colW,
            ...(Platform.OS === 'web' ? { position: 'sticky' as any, top: 0, zIndex: 10 } : {}),
          }]}>
            <View style={[S.br, { width: isPhone ? 120 : 180, borderRightColor: c.border, paddingHorizontal: 12, paddingVertical: 10 }]}>
              <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>EMPLOYEE</Text>
            </View>
            <View style={[S.br, { width: isPhone ? 60 : 80, borderRightColor: c.border, paddingHorizontal: 8, paddingVertical: 10 }]}>
              <Text style={[S.t9, S.w9, { color: c.textMuted, fontFamily: f?.fontMono ?? 'System', letterSpacing: 0.9 }]}>SCORE</Text>
            </View>
            {filteredCats.map(cat => {
              const m = CAT[cat];
              return (
                <View key={cat} style={[S.ctr, S.br, { width: colW, borderRightColor: c.border, paddingVertical: 8, backgroundColor: `${m.color}06` }]}>
                  <Text style={{ fontSize: isPhone ? 12 : 14 }}>{m.icon}</Text>
                  {!isPhone && <Text style={[S.t7, S.w9, { color: m.color, fontFamily: f?.fontMono ?? 'System', marginTop: 2, textAlign: 'center', letterSpacing: 0.3 }]} numberOfLines={2}>{cat.split(' ')[0]}</Text>}
                </View>
              );
            })}
          </View>

          {/* ── Employee rows ── */}
          <ScrollView style={S.f1} showsVerticalScrollIndicator={true} nestedScrollEnabled>
            <View style={{ minWidth: 200 + filteredCats.length * colW }}>
              {pagedEmps.length === 0
                ? <View style={[S.ctr, { paddingVertical: 60 }]}><Text style={{ fontSize: 36 }}>🧩</Text><Text style={[S.t13, S.w6, { color: c.textMuted, fontFamily: f?.fontMain ?? 'System', marginTop: 12 }]}>No employees match.</Text></View>
                : pagedEmps.map((emp, ri) => {
                    const st = empStats(emp.id);
                    const score = st.total > 0 ? Math.round((st.completed / st.total) * 100) : 0;
                    const rowBg = ri % 2 === 0 ? c.bgCard : c.tableAlt;
                    return (
                      <View key={emp.id} style={[S.row, S.ac, S.bb, { borderBottomColor: c.border, backgroundColor: rowBg, minHeight: 48, minWidth: 200 + filteredCats.length * colW }]}>
                        <View style={[S.br, { width: isPhone ? 120 : 180, borderRightColor: c.border, paddingHorizontal: 12, paddingVertical: 10 }]}>
                          <Text style={[S.t11, S.w8, { color: c.textPrimary, fontFamily: f?.fontMain ?? 'System' }]} numberOfLines={1}>{emp.name}</Text>
                          <View style={{ borderRadius: 3, backgroundColor: `${c.sapphire}10`, paddingHorizontal: 5, paddingVertical: 1, alignSelf: 'flex-start', marginTop: 2 }}>
                            <Text style={[S.t8, S.w7, { color: c.sapphire, fontFamily: f?.fontMain ?? 'System' }]}>{emp.dept}</Text>
                          </View>
                        </View>
                        <View style={[S.br, { width: isPhone ? 60 : 80, borderRightColor: c.border, paddingHorizontal: 8, paddingVertical: 8 }]}>
                          <Text style={[S.t11, S.w9, { color: score >= 70 ? c.emerald : score >= 40 ? c.amber : c.ruby, fontFamily: f?.fontMono ?? 'System' }]}>{score}%</Text>
                          <View style={[S.oh, { height: 4, backgroundColor: c.bg2, borderRadius: 2, marginTop: 3 }]}>
                            <View style={[S.h100, { width: `${score}%` as any, backgroundColor: score >= 70 ? c.emerald : score >= 40 ? c.amber : c.ruby, borderRadius: 2 }]} />
                          </View>
                        </View>
                        {filteredCats.map(cat => {
                          const status = getStatus(emp.id, cat);
                          const bg = status ? statusBg[status] : 'transparent';
                          const icon = status ? statusIcon[status] : '·';
                          return (
                            <View key={cat} style={[S.ctr, S.br, { width: colW, height: 48, borderRightColor: c.border }]}>
                              <View style={[S.ctr, { width: isPhone ? 22 : 28, height: isPhone ? 22 : 28, borderRadius: 6, backgroundColor: status ? `${bg}18` : 'transparent', borderWidth: status ? 1 : 0, borderColor: status ? `${bg}40` : 'transparent' }]}>
                                <Text style={[S.t10, S.w9, { color: status ? bg : c.border, fontFamily: f?.fontMono ?? 'System' }]}>{icon}</Text>
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    );
                  })
              }
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      <Pager page={page} pageSize={pgSz} total={filteredEmps.length} onPage={setPage} onPageSize={setPgSz} c={c} f={f} isPhone={isPhone} />
    </View>
  );
}
