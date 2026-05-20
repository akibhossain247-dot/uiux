import { useState, useCallback, useMemo, ChangeEvent } from "react";
import { usePortalTheme } from "../../context/theme";

// ─── TYPES ──────────────────────────────────────────────────────────────────────
interface SalaryHeads {
  basicPay: number;
  otNormalPay: number;
  otSaturdayPay: number;
  sundayPhPay: number;
  allowances: number;
  mcPay: number;
  sdl: number;
}

interface DeductionHeads {
  deductions: number;
  cpfEmployee: number;
  cpfEmployer: number;
  advanceRecovery: number;
  loanDeduction: number;
}

interface ArrearHead {
  head: string;
  amount: number;
  reason: string;
  month: string;
}

interface RolloverHead {
  head: string;
  amount: number;
  fromMonth: string;
  toMonth: string;
  reason: string;
}

interface SalaryRecord {
  month: number;
  year: number;
  workingDays: number;
  totalSaturdays: number;
  normalWorkingHours: number;
  otNormalHours: number;
  otSaturdayHours: number;
  totalOtHours: number;
  sundayPhHours: number;
  normalRate: number;
  otRate: number;
  phSundayRate: number;
  earningHeads: SalaryHeads;
  deductionHeads: DeductionHeads;
  arrears: ArrearHead[];
  rollovers: RolloverHead[];
  gross: number;
  totalDeductions: number;
  net: number;
  status: "paid" | "pending" | "processing";
}

interface Employee {
  id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phone: string;
  alternativePhone: string;
  gender: string;
  religion: string;
  nationality: string;
  bloodGroup: string;
  maritalStatus: string;
  dateOfBirth: string;
  aadharNumber: string;
  panNumber: string;
  passportNumber: string;
  company: string;
  branch: string;
  department: string;
  designation: string;
  employmentType: string;
  reportingManager: string;
  joiningDate: string;
  confirmationDate: string;
  status: "active" | "inactive";
  workingHours: number;
  normalRate: number;
  otRate: number;
  phSundayRate: number;
  monthlyAllowance: number;
  housingDeduction: number;
  otherDeduction: number;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  presentAddress: string;
  permanentAddress: string;
  bankName: string;
  bankAccount: string;
  bankBranch: string;
  country: string;
  salaryHistory: SalaryRecord[];
}

interface Toast {
  msg: string;
  type: "success" | "danger" | "warn";
}

type ModalType = "create" | "edit" | "delete" | "salary" | "arrears" | "rollover" | null;
type FilterType = "all" | "active" | "inactive";
type TabType = "overview" | "personal" | "employment" | "salary";

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────
const DEPARTMENTS = ["Construction", "Engineering", "Finance & Accounts", "Human Resources", "Information Technology", "Operations", "Procurement", "Legal & Compliance", "Project Management", "Safety & Quality", "Sales & Business Development"];
const DESIGNATIONS = ["Director", "Senior Manager", "Manager", "Assistant Manager", "Senior Engineer", "Engineer", "Project Manager", "Site Supervisor", "Foreman", "Technician", "Executive", "Junior Executive", "Administrator", "Support Staff"];
const EMP_TYPES = ["Full Time", "Part Time", "Contract", "Intern", "Trainee", "Probation"];
const COMPANIES = ["SP Group Holdings Pte Ltd", "SP Construction Pte Ltd", "TXX Construction Sdn Bhd", "SP Energy Solutions", "SP Logistics International", "SP Digital Technologies"];
const BRANCHES = ["HQ - Singapore", "Site Office - Tuas", "Site Office - Changi", "Regional Office - KL", "North Branch - Woodlands"];
const GENDERS = ["Male", "Female", "Other", "Prefer not to say"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"];
const RELIGIONS = ["Islam", "Hinduism", "Christianity", "Buddhism", "Sikhism", "Other"];
const NATIONALITIES = ["Singapore", "Malaysia", "India", "Bangladesh", "Indonesia", "Myanmar", "Sri Lanka", "Philippines", "China", "Other"];
const MARITAL = ["Single", "Married", "Divorced", "Widowed", "Separated"];
const MANAGERS = ["John Tan - Director", "Sarah Lee - HR Manager", "Ahmed Khan - Operations Head", "Wei Lin - Finance Head"];
const RELATIONS = ["Father", "Mother", "Spouse", "Sibling", "Child", "Friend", "Other"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BANKS = ["DBS Bank", "OCBC Bank", "UOB", "Standard Chartered", "CIMB Bank", "Maybank", "Hong Leong Finance"];

const EARNING_HEADS = [
  { key: "basicPay", label: "Basic Pay", icon: "💼" },
  { key: "otNormalPay", label: "OT Normal Pay", icon: "⏱" },
  { key: "otSaturdayPay", label: "OT Saturday Pay", icon: "📅" },
  { key: "sundayPhPay", label: "Sunday / PH Pay", icon: "🌟" },
  { key: "allowances", label: "Allowances", icon: "➕" },
  { key: "mcPay", label: "MC Pay", icon: "🏥" },
  { key: "sdl", label: "SDL (Levy)", icon: "🏛" },
];

const DEDUCTION_HEADS = [
  { key: "deductions", label: "General Deductions", icon: "✂️" },
  { key: "cpfEmployee", label: "CPF (Employee)", icon: "🔒" },
  { key: "cpfEmployer", label: "CPF (Employer)", icon: "🏦" },
  { key: "advanceRecovery", label: "Advance Recovery", icon: "↩️" },
  { key: "loanDeduction", label: "Loan Deduction", icon: "📋" },
];

// ─── MOCK DATA ──────────────────────────────────────────────────────────────────
const genId = () => `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
const initials = (e: Partial<Employee>) => `${e.firstName?.[0] || ""}${e.lastName?.[0] || ""}`.toUpperCase();
const fullName = (e: Partial<Employee>) => [e.firstName, e.middleName, e.lastName].filter(Boolean).join(" ");
const fmtNum = (n: number) => (n || 0).toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const SGD = (n: number) => `SGD ${fmtNum(n)}`;
const monthLabel = (m: number, y: number) => `${MONTHS[m]} ${y}`;

const generateHistory = (normalRate: number, otRate: number, phRate: number): SalaryRecord[] => {
  const now = new Date();
  const hist: SalaryRecord[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const workingDays = 20 + Math.floor(Math.random() * 4);
    const totalSaturdays = 2 + Math.floor(Math.random() * 2);
    const normalWorkingHours = workingDays * 8;
    const otNormalHours = Math.floor(Math.random() * 60) + 20;
    const otSaturdayHours = totalSaturdays * 8;
    const totalOtHours = otNormalHours + otSaturdayHours;
    const sundayPhHours = Math.random() > 0.6 ? Math.floor(Math.random() * 24) + 8 : 0;

    const basicPay = +(normalWorkingHours * normalRate).toFixed(2);
    const otNormalPay = +(otNormalHours * otRate).toFixed(2);
    const otSaturdayPay = +(otSaturdayHours * otRate).toFixed(2);
    const sundayPhPay = +(sundayPhHours * phRate).toFixed(2);
    const allowances = +(Math.random() * 150).toFixed(2);
    const mcPay = 0;
    const sdl = +((basicPay + otNormalPay) * 0.0025 + 2).toFixed(4);
    const deductions = +(Math.random() * 20).toFixed(2);
    const cpfEmployee = 0;
    const cpfEmployer = 0;
    const advanceRecovery = 0;
    const loanDeduction = 0;

    const gross = basicPay + otNormalPay + otSaturdayPay + sundayPhPay + allowances + mcPay;
    const totalDeductions = deductions;

    const arrears: ArrearHead[] = i === 2 ? [
      { head: "Basic Pay", amount: +(normalRate * 16 * 0.05).toFixed(2), reason: "Rate revision Jan–Feb", month: "Feb" }
    ] : [];
    const rollovers: RolloverHead[] = i === 4 ? [
      { head: "OT Normal Pay", amount: +(otNormalPay * 0.1).toFixed(2), fromMonth: "Nov", toMonth: "Dec", reason: "Payment held pending verification" }
    ] : [];

    const arrearsTotal = arrears.reduce((s, a) => s + a.amount, 0);
    const rolloverTotal = rollovers.reduce((s, r) => s + r.amount, 0);
    const net = gross - totalDeductions + arrearsTotal + rolloverTotal;

    hist.push({
      month: d.getMonth(), year: d.getFullYear(),
      workingDays, totalSaturdays, normalWorkingHours, otNormalHours, otSaturdayHours, totalOtHours, sundayPhHours,
      normalRate, otRate, phSundayRate: phRate,
      earningHeads: { basicPay, otNormalPay, otSaturdayPay, sundayPhPay, allowances, mcPay, sdl },
      deductionHeads: { deductions, cpfEmployee, cpfEmployer, advanceRecovery, loanDeduction },
      arrears, rollovers, gross, totalDeductions, net,
      status: i > 0 ? "paid" : "pending",
    });
  }
  return hist;
};

const SAMPLE_EMPS: Employee[] = [
  { id: "SPW-123", firstName: "Mia MD", middleName: "", lastName: "Sujon", email: "mia.sujon@spgroup.com", phone: "+65 9123 0001", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "O+", maritalStatus: "Married", dateOfBirth: "15/03/1985", aadharNumber: "", panNumber: "", passportNumber: "BN1234567", company: "SP Construction Pte Ltd", branch: "Site Office - Tuas", department: "Construction", designation: "Foreman", employmentType: "Contract", reportingManager: "John Tan - Director", joiningDate: "01/01/2024", confirmationDate: "", status: "active", workingHours: 8, normalRate: 19, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 0, housingDeduction: 0, otherDeduction: 0, emergencyContactName: "Sujon Family", emergencyContactPhone: "+880 1700 0001", emergencyContactRelation: "Spouse", presentAddress: "Workers Dormitory, Tuas Crescent, Singapore", permanentAddress: "Dhaka, Bangladesh", bankName: "DBS Bank", bankAccount: "001-12345-6", bankBranch: "Tuas Branch", country: "SG", salaryHistory: generateHistory(19, 3.56, 4.75) },
  { id: "SPW-175", firstName: "Chowdhury Mohammad", middleName: "", lastName: "Ahiduzzaman", email: "cm.ahiduzzaman@spgroup.com", phone: "+65 9175 0002", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "A+", maritalStatus: "Single", dateOfBirth: "22/07/1992", aadharNumber: "", panNumber: "", passportNumber: "BN7654321", company: "SP Construction Pte Ltd", branch: "Site Office - Tuas", department: "Construction", designation: "Senior Technician", employmentType: "Contract", reportingManager: "Ahmed Khan - Operations Head", joiningDate: "01/03/2023", confirmationDate: "01/09/2023", status: "active", workingHours: 8, normalRate: 24, otRate: 4.91, phSundayRate: 6.0, monthlyAllowance: 0, housingDeduction: 0, otherDeduction: 0, emergencyContactName: "Ahiduzzaman Family", emergencyContactPhone: "+880 1700 0002", emergencyContactRelation: "Father", presentAddress: "Workers Dormitory, Changi, Singapore", permanentAddress: "Chittagong, Bangladesh", bankName: "OCBC Bank", bankAccount: "002-22345-6", bankBranch: "Changi Branch", country: "SG", salaryHistory: generateHistory(24, 4.91, 6.0) },
  { id: "TXXCONS-012", firstName: "Than", middleName: "", lastName: "Soe", email: "than.soe@txxcons.com", phone: "+65 9012 0012", alternativePhone: "", gender: "Male", religion: "Buddhism", nationality: "Myanmar", bloodGroup: "B+", maritalStatus: "Married", dateOfBirth: "10/11/1988", aadharNumber: "", panNumber: "", passportNumber: "MY5555555", company: "TXX Construction Sdn Bhd", branch: "Site Office - Changi", department: "Construction", designation: "Technician", employmentType: "Contract", reportingManager: "Ahmed Khan - Operations Head", joiningDate: "01/01/2024", confirmationDate: "", status: "active", workingHours: 8, normalRate: 22, otRate: 4.13, phSundayRate: 5.5, monthlyAllowance: 1160, housingDeduction: 400, otherDeduction: 400, emergencyContactName: "Than Family", emergencyContactPhone: "+95 9 7776666", emergencyContactRelation: "Spouse", presentAddress: "Workers Dorm, Changi South, Singapore", permanentAddress: "Yangon, Myanmar", bankName: "DBS Bank", bankAccount: "003-33345-6", bankBranch: "Changi Branch", country: "SG", salaryHistory: generateHistory(22, 4.13, 5.5) },
  { id: "TXXCONS-028", firstName: "Roy Susmoy", middleName: "", lastName: "Kumar", email: "roy.kumar@txxcons.com", phone: "+65 9028 0028", alternativePhone: "", gender: "Male", religion: "Hinduism", nationality: "Bangladesh", bloodGroup: "AB+", maritalStatus: "Single", dateOfBirth: "05/09/1995", aadharNumber: "", panNumber: "", passportNumber: "BN3333333", company: "TXX Construction Sdn Bhd", branch: "Site Office - Tuas", department: "Construction", designation: "Technician", employmentType: "Contract", reportingManager: "John Tan - Director", joiningDate: "10/08/2023", confirmationDate: "", status: "active", workingHours: 8, normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1200, housingDeduction: 400, otherDeduction: 400, emergencyContactName: "Kumar Family", emergencyContactPhone: "+880 1700 0028", emergencyContactRelation: "Father", presentAddress: "Workers Dorm, Tuas, Singapore", permanentAddress: "Sylhet, Bangladesh", bankName: "UOB", bankAccount: "004-44345-6", bankBranch: "Tuas Branch", country: "SG", salaryHistory: generateHistory(19.01, 3.56, 4.75) },
  { id: "SPW-227", firstName: "Ahmed MD", middleName: "", lastName: "Lalon", email: "ahmed.lalon@spgroup.com", phone: "+65 9227 0227", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "O-", maritalStatus: "Married", dateOfBirth: "28/02/1980", aadharNumber: "", panNumber: "", passportNumber: "BN9999999", company: "SP Construction Pte Ltd", branch: "Site Office - Tuas", department: "Construction", designation: "Foreman", employmentType: "Full Time", reportingManager: "John Tan - Director", joiningDate: "05/03/2020", confirmationDate: "05/09/2020", status: "active", workingHours: 8, normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1106, housingDeduction: 400, otherDeduction: 400, emergencyContactName: "Lalon Family", emergencyContactPhone: "+880 1700 0227", emergencyContactRelation: "Spouse", presentAddress: "Workers Dorm, Tuas, Singapore", permanentAddress: "Rajshahi, Bangladesh", bankName: "DBS Bank", bankAccount: "005-55345-6", bankBranch: "Tuas Branch", country: "SG", salaryHistory: generateHistory(19.01, 3.56, 4.75) },
  { id: "SPW-198", firstName: "Islam", middleName: "", lastName: "Jahedul", email: "islam.jahedul@spgroup.com", phone: "+65 9198 0198", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "B-", maritalStatus: "Single", dateOfBirth: "12/06/1993", aadharNumber: "", panNumber: "", passportNumber: "BN2222222", company: "SP Construction Pte Ltd", branch: "Site Office - Changi", department: "Construction", designation: "Technician", employmentType: "Contract", reportingManager: "Ahmed Khan - Operations Head", joiningDate: "03/02/2024", confirmationDate: "", status: "inactive", workingHours: 8, normalRate: 22, otRate: 4.125, phSundayRate: 5.5, monthlyAllowance: 1200, housingDeduction: 400, otherDeduction: 400, emergencyContactName: "Jahedul Family", emergencyContactPhone: "+880 1700 0198", emergencyContactRelation: "Father", presentAddress: "Workers Dorm, Changi, Singapore", permanentAddress: "Comilla, Bangladesh", bankName: "OCBC Bank", bankAccount: "006-66345-6", bankBranch: "Changi Branch", country: "SG", salaryHistory: generateHistory(22, 4.125, 5.5) },
];

const EMPTY_FORM: Employee = { id: "", firstName: "", middleName: "", lastName: "", email: "", phone: "", alternativePhone: "", gender: "", religion: "", nationality: "", bloodGroup: "", maritalStatus: "", dateOfBirth: "", aadharNumber: "", panNumber: "", passportNumber: "", company: "", branch: "", department: "", designation: "", employmentType: "", reportingManager: "", joiningDate: "", confirmationDate: "", status: "active", workingHours: 8, normalRate: 0, otRate: 0, phSundayRate: 0, monthlyAllowance: 0, housingDeduction: 0, otherDeduction: 0, emergencyContactName: "", emergencyContactPhone: "", emergencyContactRelation: "", presentAddress: "", permanentAddress: "", bankName: "", bankAccount: "", bankBranch: "", country: "SG", salaryHistory: [] };

const EMPTY_ARREAR: ArrearHead = { head: "Basic Pay", amount: 0, reason: "", month: "" };
const EMPTY_ROLLOVER: RolloverHead = { head: "Basic Pay", amount: 0, fromMonth: "", toMonth: "", reason: "" };

const AVATAR_COLORS = [
  { bg: "#FEF3C7", color: "#92400E" }, { bg: "#DCFCE7", color: "#14532D" },
  { bg: "#DBEAFE", color: "#1E3A8A" }, { bg: "#EDE9FE", color: "#3B0764" },
  { bg: "#FCE7F3", color: "#831843" }, { bg: "#ECFDF5", color: "#065F46" },
];
const getAvatarStyle = (id: string | null) => AVATAR_COLORS[(id?.charCodeAt(4) || 0) % AVATAR_COLORS.length];

// ─── ICONS ──────────────────────────────────────────────────────────────────────
const Icon = {
  plus: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>,
  edit: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z" /></svg>,
  trash: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3,6 5,6 21,6" /><path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2" /></svg>,
  search: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>,
  chevronDown: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6,9 12,15 18,9" /></svg>,
  chevronUp: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18,15 12,9 6,15" /></svg>,
  user: <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>,
  money: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
  check: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20,6 9,17 4,12" /></svg>,
  close: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  warning: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  clock: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
  rollover: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>,
};

// ─── FORM FIELD COMPONENTS ──────────────────────────────────────────────────────
interface FProps { label: string; req?: boolean; name: string; value: string | number; type?: string; placeholder?: string; onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void; }
const F = ({ label, req, name, value, type = "text", placeholder, onChange }: FProps) => (
  <div className={`fgrp${req ? " req" : ""}`}>
    <label>{label}</label>
    <input type={type} name={name} value={value} placeholder={placeholder} onChange={onChange} />
  </div>
);

interface SProps { label: string; req?: boolean; name: string; value: string | number; options: string[]; onChange: (e: ChangeEvent<HTMLSelectElement>) => void; }
const S = ({ label, req, name, value, options, onChange }: SProps) => (
  <div className={`fgrp${req ? " req" : ""}`}>
    <label>{label}</label>
    <select name={name} value={value} onChange={onChange}>
      <option value="">— select —</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────────
export default function EmployeeManagement() {
  const [emps, setEmps] = useState<Employee[]>(SAMPLE_EMPS);
  const [selId, setSelId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<TabType>("overview");
  const [modal, setModal] = useState<ModalType>(null);
  const [form, setForm] = useState<Employee>(EMPTY_FORM);
  const [arrForm, setArrForm] = useState<ArrearHead>({ ...EMPTY_ARREAR });
  const [rollForm, setRollForm] = useState<RolloverHead>({ ...EMPTY_ROLLOVER });
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const { colors, typography, radiusSm, isDark } = usePortalTheme();

  const dynamicCSS = useMemo(() => `
    @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap');

    .emp-app {
      --gold: ${colors.gold};
      --emerald: ${colors.emerald};
      --blue: ${colors.sapphire};
      --red: ${colors.ruby};
      --amber: #F59E0B;
      --bg: ${colors.bgCard};
      --bg-alt: ${colors.bg2};
      --bg-hover: ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.025)"};
      --border: ${colors.border};
      --text: ${colors.textPrimary};
      --text-s: ${colors.textSecondary};
      --text-m: ${colors.textMuted};
      --font: 'DM Sans', sans-serif;
      --font-mono: 'IBM Plex Mono', monospace;
      --font-display: 'Syne', sans-serif;
      --radius: ${radiusSm}px;
      --shadow: ${isDark ? "0 4px 20px rgba(0,0,0,0.4)" : "0 4px 20px rgba(0,0,0,0.08)"};
      --gradient-gold: linear-gradient(135deg, #C9A227, #E6BE44, #B8911F);

      font-family: var(--font);
      background: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      height: calc(100vh - 120px);
      overflow: hidden;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      font-size: 13px;
    }

    /* ── Top bar ── */
    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 22px;
      background: ${isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.015)"};
      border-bottom: 1px solid var(--border);
      gap: 16px;
      flex-shrink: 0;
    }
    .top-brand { font-family: var(--font-display); font-size: 16px; font-weight: 800; color: var(--text); display: flex; align-items: center; gap: 6px; }
    .top-brand .accent { color: var(--gold); }
    .top-brand .divider { width: 1px; height: 16px; background: var(--border); }

    .stat-strip { display: flex; gap: 0; }
    .stat-item { display: flex; flex-direction: column; align-items: center; padding: 0 20px; border-right: 1px solid var(--border); }
    .stat-item:first-child { padding-left: 0; }
    .stat-item:last-child { border-right: none; }
    .stat-n { font-family: var(--font-mono); font-size: 20px; font-weight: 700; line-height: 1; }
    .stat-l { font-size: 9px; font-weight: 600; color: var(--text-m); text-transform: uppercase; letter-spacing: 0.8px; margin-top: 4px; }

    /* ── Layout ── */
    .main-layout { display: flex; flex: 1; min-height: 0; overflow: hidden; }

    /* ── List panel ── */
    .list-panel {
      width: 300px;
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      background: ${isDark ? "rgba(0,0,0,0.12)" : "rgba(0,0,0,0.008)"};
      flex-shrink: 0;
    }
    .list-toolbar { padding: 14px; display: flex; flex-direction: column; gap: 10px; border-bottom: 1px solid var(--border); }
    .search-wrap { display: flex; align-items: center; gap: 8px; background: var(--bg-alt); padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); transition: 0.2s; }
    .search-wrap:focus-within { border-color: var(--gold); }
    .search-wrap input { background: none; border: none; color: var(--text); font-size: 12.5px; width: 100%; outline: none; font-family: var(--font); }
    .filter-row { display: flex; gap: 5px; }
    .chip { padding: 4px 10px; border-radius: 20px; font-size: 10px; font-weight: 700; border: 1px solid var(--border); background: transparent; color: var(--text-m); cursor: pointer; transition: 0.15s; font-family: var(--font); }
    .chip:hover { border-color: var(--gold); color: var(--gold); }
    .chip.on { background: var(--gold); color: white; border-color: var(--gold); }
    .list-actions { padding: 9px 14px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid var(--border); background: ${isDark ? "rgba(255,255,255,0.01)" : "transparent"}; }
    .list-count { margin-left: auto; font-size: 10px; font-weight: 600; color: var(--text-m); font-family: var(--font-mono); }
    .emp-scroll { flex: 1; overflow-y: auto; }

    /* ── Empty state ── */
    .empty-detail {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0;
      padding: 40px;
      color: var(--text-m);
    }
    .empty-visual {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"};
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
      border: 2px dashed var(--border);
    }
    .empty-headline {
      font-family: var(--font-display);
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 8px;
      text-align: center;
    }
    .empty-sub {
      font-size: 12px;
      color: var(--text-m);
      text-align: center;
      max-width: 280px;
      line-height: 1.7;
    }
    .emp-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
      padding: 16px;
    }
    .emp-grid-card {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      cursor: pointer;
      transition: all 0.2s;
      background: var(--bg);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 8px;
    }
    .emp-grid-card:hover { border-color: var(--gold); background: ${isDark ? "rgba(201,162,39,0.06)" : "rgba(201,162,39,0.04)"}; transform: translateY(-1px); box-shadow: var(--shadow); }
    .emp-grid-card.sel { border-color: var(--gold); border-left-width: 3px; background: ${isDark ? "rgba(201,162,39,0.08)" : "rgba(201,162,39,0.05)"}; }

    /* ── Emp row ── */
    .emp-row { display: flex; align-items: center; gap: 10px; padding: 11px 14px; cursor: pointer; transition: 0.15s; border-bottom: 1px solid ${isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"}; position: relative; }
    .emp-row:hover { background: var(--bg-hover); }
    .emp-row.sel { background: ${isDark ? "rgba(201,162,39,0.07)" : "rgba(201,162,39,0.045)"}; }
    .emp-row.sel::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--gold); border-radius: 0 2px 2px 0; }
    .avatar { width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 12px; flex-shrink: 0; font-family: var(--font-display); }
    .emp-info { flex: 1; min-width: 0; }
    .emp-name { font-weight: 600; font-size: 12.5px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .emp-sub { font-size: 10px; color: var(--text-m); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; font-family: var(--font-mono); }
    .status-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
    .status-dot.active { background: var(--emerald); box-shadow: 0 0 6px rgba(16,185,129,0.5); }
    .status-dot.inactive { background: var(--text-m); }

    /* ── Detail panel ── */
    .detail-panel { flex: 1; display: flex; flex-direction: column; overflow-y: auto; position: relative; background: var(--bg); }

    /* ── Det header ── */
    .det-header { padding: 22px 24px 0; border-bottom: 1px solid var(--border); background: ${isDark ? "linear-gradient(to bottom, rgba(255,255,255,0.02), transparent)" : "linear-gradient(to bottom, rgba(201,162,39,0.03), transparent)"}; flex-shrink: 0; }
    .det-top { display: flex; gap: 18px; align-items: flex-start; margin-bottom: 18px; }
    .det-avatar { width: 68px; height: 68px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 26px; font-weight: 800; flex-shrink: 0; font-family: var(--font-display); box-shadow: var(--shadow); }
    .det-name { font-family: var(--font-display); font-size: 22px; font-weight: 800; color: var(--text); letter-spacing: -0.5px; line-height: 1.1; margin-bottom: 5px; }
    .det-sub { font-size: 12px; color: var(--text-m); margin-bottom: 10px; }
    .det-badges { display: flex; gap: 6px; flex-wrap: wrap; }
    .badge { padding: 3px 10px; border-radius: 20px; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; display: inline-flex; align-items: center; gap: 5px; }
    .badge.active { background: rgba(16,185,129,0.1); color: var(--emerald); border: 1px solid rgba(16,185,129,0.25); }
    .badge.inactive { background: var(--bg-alt); color: var(--text-m); border: 1px solid var(--border); }
    .badge.info { background: rgba(59,130,246,0.1); color: var(--blue); border: 1px solid rgba(59,130,246,0.25); }
    .badge.paid { background: rgba(16,185,129,0.1); color: var(--emerald); border: 1px solid rgba(16,185,129,0.2); }
    .badge.pending { background: rgba(245,158,11,0.1); color: var(--amber); border: 1px solid rgba(245,158,11,0.2); }
    .badge.processing { background: rgba(59,130,246,0.1); color: var(--blue); border: 1px solid rgba(59,130,246,0.2); }
    .det-actions { display: flex; gap: 6px; margin-left: auto; flex-shrink: 0; flex-wrap: wrap; }

    /* ── Tabs ── */
    .tabs { display: flex; gap: 0; border-top: 1px solid var(--border); margin-top: 2px; }
    .tab-btn { background: none; border: none; padding: 12px 18px; font-size: 12px; font-weight: 700; color: var(--text-m); cursor: pointer; position: relative; transition: 0.2s; font-family: var(--font); letter-spacing: 0.2px; }
    .tab-btn:hover { color: var(--text); }
    .tab-btn.on { color: var(--gold); }
    .tab-btn.on::after { content: ""; position: absolute; bottom: -1px; left: 0; right: 0; height: 2px; background: var(--gold); }

    /* ── Content body ── */
    .det-body { padding: 22px; display: flex; flex-direction: column; gap: 18px; }
    .card { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 18px; }
    .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 10px; }
    .card-title { font-family: var(--font-display); font-size: 11px; font-weight: 800; color: var(--text); text-transform: uppercase; letter-spacing: 1px; }
    .info-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 14px; }
    .info-item label { font-size: 9px; font-weight: 700; color: var(--text-m); text-transform: uppercase; letter-spacing: 0.7px; display: block; margin-bottom: 4px; }
    .info-item .val { font-size: 13px; font-weight: 500; color: var(--text); }
    .info-item .val.empty { color: var(--text-m); font-style: italic; font-weight: 400; }
    .info-item .val.mono { font-family: var(--font-mono); font-size: 12px; }
    .span2 { grid-column: span 2; }

    /* ── Rate badges ── */
    .rate-strip { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px; }
    .rate-badge { display: flex; flex-direction: column; align-items: center; padding: 8px 14px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg-alt); gap: 3px; }
    .rate-label { font-size: 9px; font-weight: 700; color: var(--text-m); text-transform: uppercase; letter-spacing: 0.5px; }
    .rate-val { font-family: var(--font-mono); font-size: 14px; font-weight: 700; color: var(--gold); }

    /* ── Current month overview ── */
    .net-banner { background: ${isDark ? "linear-gradient(135deg, #064E3B, #065F46)" : "linear-gradient(135deg, #059669, #047857)"}; border-radius: 12px; padding: 20px 24px; color: white; display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .net-label { font-size: 11px; font-weight: 600; opacity: 0.8; text-transform: uppercase; letter-spacing: 1px; }
    .net-amt { font-family: var(--font-mono); font-size: 26px; font-weight: 700; }
    .net-notes { font-size: 10px; opacity: 0.75; margin-top: 5px; }

    /* ── Earnings/Deductions Split ── */
    .headwise-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
    .head-box { border: 1px solid var(--border); border-radius: 10px; padding: 14px; background: var(--bg-alt); }
    .head-box-title { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 12px; display: flex; align-items: center; gap: 6px; }
    .head-row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}; }
    .head-row:last-child { border-bottom: none; padding-bottom: 0; }
    .head-row:last-of-type { border-bottom: none; }
    .head-label { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-s); }
    .head-icon { font-size: 11px; }
    .head-val { font-family: var(--font-mono); font-size: 12px; font-weight: 600; }
    .head-subtotal { display: flex; justify-content: space-between; margin-top: 10px; padding-top: 10px; border-top: 2px solid var(--border); font-weight: 700; font-size: 12px; }
    .t-earn { color: var(--emerald); }
    .t-deduct { color: var(--red); }
    .t-amber { color: var(--amber); }
    .t-muted { color: var(--text-m); }

    /* ── Arrears/Rollover head-wise blocks ── */
    .special-section { margin-top: 14px; }
    .special-title { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: var(--amber); margin-bottom: 10px; display: flex; align-items: center; gap: 6px; padding-bottom: 8px; border-bottom: 1px dashed ${isDark ? "rgba(245,158,11,0.3)" : "rgba(245,158,11,0.4)"}; }
    .arrear-card { border: 1px solid rgba(245,158,11,0.25); border-radius: 8px; padding: 12px; background: rgba(245,158,11,0.05); margin-bottom: 8px; }
    .arrear-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .arrear-head-badge { padding: 2px 8px; border-radius: 4px; background: rgba(245,158,11,0.15); color: var(--amber); font-size: 10px; font-weight: 700; border: 1px solid rgba(245,158,11,0.3); }
    .arrear-meta { font-size: 10px; color: var(--text-m); margin-top: 5px; }

    .rollover-card { border: 1px solid rgba(59,130,246,0.25); border-radius: 8px; padding: 12px; background: rgba(59,130,246,0.05); margin-bottom: 8px; }
    .rollover-arrow { display: flex; align-items: center; gap: 6px; font-size: 10px; color: var(--text-m); margin-top: 5px; }
    .rollover-arrow span { color: var(--blue); font-weight: 700; }

    /* ── Work Hours Summary ── */
    .hours-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 10px; margin-bottom: 14px; }
    .hours-box { border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; background: var(--bg-alt); }
    .hours-label { font-size: 9px; font-weight: 700; color: var(--text-m); text-transform: uppercase; letter-spacing: 0.6px; }
    .hours-val { font-family: var(--font-mono); font-size: 16px; font-weight: 700; color: var(--text); margin-top: 3px; }
    .hours-sub { font-size: 9px; color: var(--text-m); margin-top: 2px; }

    /* ── Ledger table ── */
    .sal-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .sal-table th { text-align: left; padding: 10px 8px; border-bottom: 2px solid var(--border); color: var(--text-m); text-transform: uppercase; font-size: 9px; letter-spacing: 0.7px; font-weight: 700; white-space: nowrap; }
    .sal-table td { padding: 11px 8px; border-bottom: 1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}; }
    .sal-table tr:hover td { background: var(--bg-hover); }
    .sal-table tr.cur td { font-weight: 600; }
    .num { font-family: var(--font-mono); text-align: right; }
    .cur-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 4px; font-size: 9px; font-weight: 700; background: rgba(201,162,39,0.12); color: var(--gold); border: 1px solid rgba(201,162,39,0.25); margin-left: 6px; }

    /* ── ERP Accordion ── */
    .erp-list { display: flex; flex-direction: column; gap: 6px; }
    .erp-item { border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .erp-hdr { display: flex; align-items: center; gap: 10px; padding: 12px 16px; cursor: pointer; transition: 0.15s; background: ${isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)"}; flex-wrap: wrap; }
    .erp-hdr:hover { background: var(--bg-hover); }
    .erp-month-tag { font-family: var(--font-mono); font-size: 12px; font-weight: 700; color: var(--text); }
    .erp-net { margin-left: auto; font-family: var(--font-mono); font-size: 13px; font-weight: 700; color: var(--emerald); }
    .erp-body { padding: 14px 16px; border-top: 1px solid var(--border); background: ${isDark ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.012)"}; }

    /* Head-wise breakdown in ERP */
    .erp-section { margin-bottom: 14px; }
    .erp-section-title { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: var(--text-m); margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid var(--border); }
    .erp-kv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .erp-kv { display: flex; justify-content: space-between; align-items: center; padding: 5px 8px; border-radius: 6px; background: ${isDark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.02)"}; }
    .erp-kv .k { font-size: 11px; color: var(--text-m); }
    .erp-kv .v { font-family: var(--font-mono); font-size: 11px; font-weight: 600; }

    /* Special heads in ERP */
    .erp-special { margin-top: 12px; }
    .erp-arrear-item { display: flex; justify-content: space-between; align-items: center; padding: 7px 10px; border-radius: 6px; background: rgba(245,158,11,0.07); border: 1px solid rgba(245,158,11,0.2); margin-bottom: 5px; font-size: 11px; }
    .erp-rollover-item { display: flex; justify-content: space-between; align-items: center; padding: 7px 10px; border-radius: 6px; background: rgba(59,130,246,0.07); border: 1px solid rgba(59,130,246,0.2); margin-bottom: 5px; font-size: 11px; }
    .erp-total-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 8px; border-top: 2px solid var(--border); margin-top: 8px; font-weight: 700; }

    /* ── Forms ── */
    .form-wrap { display: flex; flex-direction: column; gap: 22px; }
    .form-section { display: flex; flex-direction: column; gap: 14px; }
    .form-section-label { font-family: var(--font-display); font-size: 11px; font-weight: 800; color: var(--gold); text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid var(--border); padding-bottom: 8px; display: flex; align-items: center; gap: 8px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
    .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .fgrp { display: flex; flex-direction: column; gap: 5px; }
    .fgrp label { font-size: 10px; font-weight: 700; color: var(--text-m); letter-spacing: 0.3px; }
    .fgrp input, .fgrp select, .fgrp textarea { padding: 9px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg-alt); color: var(--text); font-size: 13px; font-family: var(--font); transition: 0.2s; }
    .fgrp input:focus, .fgrp select:focus, .fgrp textarea:focus { border-color: var(--gold); outline: none; background: var(--bg); box-shadow: 0 0 0 3px rgba(201,162,39,0.1); }
    .fgrp.req label::after { content: " *"; color: var(--red); }

    /* Arrears form special */
    .head-select-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; margin-bottom: 14px; }
    .head-select-btn { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); background: transparent; color: var(--text-s); cursor: pointer; font-size: 11px; font-weight: 700; transition: 0.15s; font-family: var(--font); display: flex; align-items: center; gap: 6px; }
    .head-select-btn:hover { border-color: var(--amber); color: var(--amber); }
    .head-select-btn.selected { background: rgba(245,158,11,0.1); border-color: var(--amber); color: var(--amber); }
    .rollover-head-btn.selected { background: rgba(59,130,246,0.1); border-color: var(--blue); color: var(--blue); }
    .rollover-head-btn:hover { border-color: var(--blue); color: var(--blue); }

    /* ── Buttons ── */
    .btn { padding: 9px 16px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; transition: 0.2s; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-family: var(--font); white-space: nowrap; }
    .btn:hover { background: var(--bg-alt); }
    .btn.primary { background: var(--gradient-gold); color: white; border-color: var(--gold); box-shadow: 0 2px 8px rgba(201,162,39,0.3); }
    .btn.primary:hover { opacity: 0.92; box-shadow: 0 4px 12px rgba(201,162,39,0.4); }
    .btn.danger { color: var(--red); border-color: rgba(220,38,38,0.25); background: rgba(220,38,38,0.05); }
    .btn.danger:hover { background: rgba(220,38,38,0.1); }
    .btn.amber { color: var(--amber); border-color: rgba(245,158,11,0.25); background: rgba(245,158,11,0.05); }
    .btn.amber:hover { background: rgba(245,158,11,0.1); }
    .btn.blue { color: var(--blue); border-color: rgba(59,130,246,0.25); background: rgba(59,130,246,0.05); }
    .btn.blue:hover { background: rgba(59,130,246,0.1); }
    .btn.sm { padding: 6px 12px; font-size: 11px; border-radius: 6px; }
    .icon-btn { background: none; border: none; cursor: pointer; color: var(--text-m); display: inline-flex; align-items: center; padding: 6px; border-radius: 6px; transition: 0.15s; }
    .icon-btn:hover { background: var(--bg-alt); color: var(--text); }

    /* ── Modals ── */
    .modal-bg { position: absolute; inset: 0; background: rgba(0,0,0,0.55); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 20px; }
    .modal { background: var(--bg); border-radius: 16px; width: 100%; max-width: 820px; max-height: 88vh; display: flex; flex-direction: column; box-shadow: 0 24px 60px rgba(0,0,0,0.35); border: 1px solid var(--border); animation: modalIn 0.28s cubic-bezier(0.34, 1.12, 0.64, 1); }
    .modal.sm { max-width: 480px; }
    .modal.md { max-width: 600px; }
    @keyframes modalIn { from { transform: translateY(16px) scale(0.97); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
    .modal-hdr { padding: 18px 22px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }
    .modal-title { font-family: var(--font-display); font-size: 17px; font-weight: 800; color: var(--text); }
    .modal-sub { font-size: 11px; color: var(--text-m); margin-top: 3px; }
    .modal-body { padding: 22px; overflow-y: auto; flex: 1; }
    .modal-foot { padding: 14px 22px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 10px; flex-shrink: 0; }

    /* ── Toast ── */
    .toast { position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%); background: ${isDark ? "#1f2937" : "#111827"}; color: white; padding: 12px 22px; border-radius: 12px; display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 13px; z-index: 1000; box-shadow: 0 12px 32px rgba(0,0,0,0.35); animation: toastIn 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28); border: 1px solid rgba(255,255,255,0.08); }
    @keyframes toastIn { from { transform: translate(-50%, 16px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
    .toast.success { border-left: 3px solid var(--emerald); }
    .toast.danger { border-left: 3px solid var(--red); }
    .toast.warn { border-left: 3px solid var(--amber); }

    /* ── Misc ── */
    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 10px; }
    ::-webkit-scrollbar-thumb:hover { background: var(--text-m); }

    @media (max-width: 900px) {
      .list-panel { width: 260px; }
      .form-grid { grid-template-columns: 1fr 1fr; }
      .headwise-grid { grid-template-columns: 1fr; }
      .hours-grid { grid-template-columns: repeat(3, 1fr); }
      .erp-kv-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .list-panel { width: 220px; }
      .form-grid { grid-template-columns: 1fr; }
      .top-bar { flex-wrap: wrap; }
      .stat-strip { gap: 8px; }
    }
  `, [colors, typography, radiusSm, isDark]);

  const notify = useCallback((msg: string, type: Toast["type"] = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const selEmp = emps.find(e => e.id === selId);

  const filtered = useMemo(() => emps.filter(e => {
    const ok = filter === "all" || e.status === filter;
    const q = search.toLowerCase();
    const match = !q || fullName(e).toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.department.toLowerCase().includes(q);
    return ok && match;
  }), [emps, filter, search]);

  const stats = useMemo(() => ({
    total: emps.length,
    active: emps.filter(e => e.status === "active").length,
    inactive: emps.filter(e => e.status === "inactive").length,
    pending: emps.filter(e => e.salaryHistory?.at(-1)?.status === "pending").length,
  }), [emps]);

  const fChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: ["normalRate", "otRate", "phSundayRate", "workingHours"].includes(name) ? +value : value }));
  };

  const doCreate = () => {
    const ne = { ...form, id: genId(), salaryHistory: generateHistory(+form.normalRate || 19, +form.otRate || 3.56, +form.phSundayRate || 4.75) };
    setEmps(p => [...p, ne]);
    setSelId(ne.id); setTab("overview");
    setModal(null); notify(`${fullName(ne)} registered successfully`);
  };

  const doUpdate = () => {
    setEmps(p => p.map(e => e.id === form.id ? { ...e, ...form } : e));
    setModal(null); notify("Employee record updated");
  };

  const doDelete = () => {
    const name = selEmp ? fullName(selEmp) : "Employee";
    setEmps(p => p.filter(e => e.id !== selId));
    setSelId(null); setModal(null); notify(`${name} removed`, "danger");
  };

  const processSalary = () => {
    setEmps(p => p.map(e => e.id === selId ? {
      ...e, salaryHistory: e.salaryHistory.map((s, i) =>
        i === e.salaryHistory.length - 1 ? { ...s, status: "paid" as const } : s)
    } : e));
    setModal(null); notify("Salary processed and marked as paid");
  };

  const doAddArrears = () => {
    if (!arrForm.amount) return;
    setEmps(p => p.map(e => e.id === selId ? {
      ...e, salaryHistory: e.salaryHistory.map((s, i) =>
        i === e.salaryHistory.length - 1
          ? { ...s, arrears: [...s.arrears, { ...arrForm }], net: s.net + arrForm.amount }
          : s)
    } : e));
    setArrForm({ ...EMPTY_ARREAR }); setModal(null);
    notify(`Arrears of SGD ${fmtNum(arrForm.amount)} (${arrForm.head}) added`);
  };

  const doAddRollover = () => {
    if (!rollForm.amount) return;
    setEmps(p => p.map(e => e.id === selId ? {
      ...e, salaryHistory: e.salaryHistory.map((s, i) =>
        i === e.salaryHistory.length - 1
          ? { ...s, rollovers: [...s.rollovers, { ...rollForm }], net: s.net + rollForm.amount }
          : s)
    } : e));
    setRollForm({ ...EMPTY_ROLLOVER }); setModal(null);
    notify(`Rollover of SGD ${fmtNum(rollForm.amount)} (${rollForm.head}) applied`);
  };

  const toggleStatus = (id: string) => {
    setEmps(p => p.map(e => e.id === id ? { ...e, status: e.status === "active" ? "inactive" : "active" } : e));
    notify("Status updated");
  };

  // ─── RENDER FORM ──────────────────────────────────────────────────────────────
  const renderForm = () => (
    <div className="form-wrap">
      <div className="form-section">
        <div className="form-section-label">👤 Personal information</div>
        <div className="form-grid">
          <F label="First name" req name="firstName" value={form.firstName} onChange={fChange} />
          <F label="Middle name" name="middleName" value={form.middleName} onChange={fChange} />
          <F label="Last name" req name="lastName" value={form.lastName} onChange={fChange} />
          <F label="Email address" req name="email" type="email" value={form.email} onChange={fChange} />
          <F label="Phone number" req name="phone" value={form.phone} placeholder="+65 9000 0000" onChange={fChange} />
          <S label="Country" req name="country" value={form.country} options={["SG", "MY", "PH", "ID", "TH", "VN", "IN"]} onChange={fChange} />
          <S label="Gender" req name="gender" value={form.gender} options={GENDERS} onChange={fChange} />
          <S label="Religion" name="religion" value={form.religion} options={RELIGIONS} onChange={fChange} />
          <S label="Nationality" req name="nationality" value={form.nationality} options={NATIONALITIES} onChange={fChange} />
          <S label="Blood group" name="bloodGroup" value={form.bloodGroup} options={BLOOD_GROUPS} onChange={fChange} />
          <S label="Marital status" name="maritalStatus" value={form.maritalStatus} options={MARITAL} onChange={fChange} />
          <F label="Date of birth" name="dateOfBirth" value={form.dateOfBirth} placeholder="YYYY-MM-DD" onChange={fChange} />
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-label">📋 Identity documents</div>
        <div className="form-grid">
          <F label="Passport number" req name="passportNumber" value={form.passportNumber} placeholder="AB1234567" onChange={fChange} />
          <F label="Aadhar number" name="aadharNumber" value={form.aadharNumber} placeholder="XXXX XXXX XXXX" onChange={fChange} />
          <F label="PAN number" name="panNumber" value={form.panNumber} placeholder="ABCDE1234F" onChange={fChange} />
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-label">🏢 Organizational placement</div>
        <div className="form-grid">
          <S label="Company" req name="company" value={form.company} options={COMPANIES} onChange={fChange} />
          <S label="Branch / Office" req name="branch" value={form.branch} options={BRANCHES} onChange={fChange} />
          <S label="Department" req name="department" value={form.department} options={DEPARTMENTS} onChange={fChange} />
          <S label="Designation" req name="designation" value={form.designation} options={DESIGNATIONS} onChange={fChange} />
          <S label="Employment type" req name="employmentType" value={form.employmentType} options={EMP_TYPES} onChange={fChange} />
          <S label="Reporting manager" name="reportingManager" value={form.reportingManager} options={MANAGERS} onChange={fChange} />
          <F label="Joining date" name="joiningDate" value={form.joiningDate} placeholder="DD/MM/YYYY" onChange={fChange} />
          <F label="Confirmation date" name="confirmationDate" value={form.confirmationDate} placeholder="DD/MM/YYYY" onChange={fChange} />
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-label">💰 Pay rate configuration</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
          <div className="form-grid" style={{ flex: 1 }}>
            <F label="Working hours / day" req name="workingHours" type="number" value={form.workingHours} placeholder="8" onChange={fChange} />
            <F label="Normal rate ($/hr)" req name="normalRate" type="number" value={form.normalRate} placeholder="19.00" onChange={fChange} />
            <F label="OT rate ($/hr)" req name="otRate" type="number" value={form.otRate} placeholder="3.56" onChange={fChange} />
            <F label="PH/Sunday rate ($/hr)" req name="phSundayRate" type="number" value={form.phSundayRate} placeholder="4.75" onChange={fChange} />
            <F label="Monthly allowance ($)" name="monthlyAllowance" type="number" value={form.monthlyAllowance} placeholder="1200" onChange={fChange} />
            <F label="Housing deduction ($/mo)" name="housingDeduction" type="number" value={form.housingDeduction} placeholder="400" onChange={fChange} />
            <F label="Other deduction ($/mo)" name="otherDeduction" type="number" value={form.otherDeduction} placeholder="400" onChange={fChange} />
          </div>

          <div style={{ padding: 18, borderRadius: 12, background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 900, color: "var(--gold)", textTransform: "uppercase", letterSpacing: "1px" }}>Monthly Pay Projection (Est.)</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                ["Estimated Basic (22 days)", form.workingHours * 22 * form.normalRate, "var(--text)"],
                ["Monthly Allowance", form.monthlyAllowance, "var(--blue)"],
                ["Housing Deduction", -form.housingDeduction, "var(--red)"],
                ["Other Deduction", -form.otherDeduction, "var(--red)"],
              ].map(([k, v, c]) => (
                <div key={k as string} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: "var(--text-m)" }}>{k}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: c as string }}>{(v as number) >= 0 ? "+" : ""}{SGD(v as number)}</span>
                </div>
              ))}
              <div style={{ height: 1, background: "var(--border)", margin: "6px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 800 }}>
                <span style={{ color: "var(--text)" }}>Projected Net (Fixed)</span>
                <span style={{ fontFamily: "var(--font-mono)", color: "var(--emerald)" }}>{SGD(form.workingHours * 22 * form.normalRate + form.monthlyAllowance - form.housingDeduction - form.otherDeduction)}</span>
              </div>
              <div style={{ fontSize: 10, color: "var(--text-m)", fontStyle: "italic", marginTop: 6, lineHeight: 1.5 }}>
                * Preliminary estimate based on 22 working days. Excludes variable OT, Sunday/PH pay, and statutory contributions (CPF/SDL).
              </div>
            </div>
          </div>
        </div>
        <div style={{ padding: "10px 12px", borderRadius: 8, background: isDark ? "rgba(201,162,39,0.06)" : "rgba(201,162,39,0.04)", border: "1px solid rgba(201,162,39,0.2)", fontSize: 11, color: colors.textMuted, marginTop: 16 }}>
          💡 Rates are used to auto-calculate Basic Pay, OT Pay, and Sunday/PH Pay from timesheet hours. Salary heads breakdown will be auto-generated during monthly processing.
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-label">🏦 Banking details</div>
        <div className="form-grid">
          <S label="Bank name" name="bankName" value={form.bankName} options={BANKS} onChange={fChange} />
          <F label="Account number" name="bankAccount" value={form.bankAccount} placeholder="001-12345-6" onChange={fChange} />
          <F label="Bank branch" name="bankBranch" value={form.bankBranch} placeholder="Branch name" onChange={fChange} />
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-label">🆘 Emergency contact</div>
        <div className="form-grid">
          <F label="Contact name" name="emergencyContactName" value={form.emergencyContactName} onChange={fChange} />
          <F label="Contact phone" name="emergencyContactPhone" value={form.emergencyContactPhone} onChange={fChange} />
          <S label="Relationship" name="emergencyContactRelation" value={form.emergencyContactRelation} options={RELATIONS} onChange={fChange} />
        </div>
      </div>

      <div className="form-section">
        <div className="form-section-label">📍 Address information</div>
        <div className="form-grid">
          <div className="fgrp span2">
            <label>Present address</label>
            <textarea name="presentAddress" value={form.presentAddress} onChange={fChange} rows={2} style={{ resize: "vertical" }} />
          </div>
          <div className="fgrp span2">
            <label>Permanent address</label>
            <textarea name="permanentAddress" value={form.permanentAddress} onChange={fChange} rows={2} style={{ resize: "vertical" }} />
          </div>
        </div>
      </div>
    </div>
  );

  // ─── RENDER OVERVIEW ────────────────────────────────────────────────────────
  const renderOverview = (emp: Employee) => {
    const latest = emp.salaryHistory?.at(-1);
    if (!latest) return null;
    const arrearsTotal = latest.arrears.reduce((s, a) => s + a.amount, 0);
    const rolloverTotal = latest.rollovers.reduce((s, r) => s + r.amount, 0);

    return (
      <>
        {/* Employee Summary */}
        <div className="card">
          <div className="card-head">
            <div className="card-title">Employee summary</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-m)", background: "var(--bg-alt)", padding: "3px 10px", borderRadius: 5, border: "1px solid var(--border)" }}>{emp.id}</div>
          </div>
          <div className="info-grid">
            {[
              ["Full name", fullName(emp)], ["Department", emp.department], ["Designation", emp.designation],
              ["Employment type", emp.employmentType], ["Company", emp.company], ["Branch", emp.branch],
              ["Reporting manager", emp.reportingManager || "—"], ["Joining date", emp.joiningDate || "—"],
              ["Confirmation date", emp.confirmationDate || "Pending"],
            ].map(([k, v]) => (
              <div className="info-item" key={k}>
                <label>{k}</label>
                <div className={`val ${!v || v === "—" || v === "Pending" ? "empty" : ""}`}>{v}</div>
              </div>
            ))}
          </div>
          {/* Rate strip */}
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "var(--text-m)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 8 }}>Pay Rate Configuration</div>
            <div className="rate-strip">
              <div className="rate-badge">
                <div className="rate-label">Working Hrs/Day</div>
                <div className="rate-val">{emp.workingHours}h</div>
              </div>
              <div className="rate-badge">
                <div className="rate-label">Normal Rate</div>
                <div className="rate-val">${emp.normalRate.toFixed(2)}/hr</div>
              </div>
              <div className="rate-badge">
                <div className="rate-label">OT Rate</div>
                <div className="rate-val">${emp.otRate.toFixed(3)}/hr</div>
              </div>
              <div className="rate-badge">
                <div className="rate-label">PH/Sunday Rate</div>
                <div className="rate-val">${emp.phSundayRate.toFixed(2)}/hr</div>
              </div>
            </div>
          </div>
        </div>

        {/* Current Month Salary */}
        <div className="card">
          <div className="card-head">
            <div className="card-title">Current month — {monthLabel(latest.month, latest.year)}</div>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span className={`badge ${latest.status}`}>{latest.status}</span>
            </div>
          </div>

          {/* Net Banner */}
          <div className="net-banner">
            <div>
              <div className="net-label">Net Payable This Month</div>
              <div className="net-notes">
                {arrearsTotal > 0 && `+SGD ${fmtNum(arrearsTotal)} arrears · `}
                {rolloverTotal > 0 && `+SGD ${fmtNum(rolloverTotal)} rollover`}
                {arrearsTotal === 0 && rolloverTotal === 0 && "No special additions this month"}
              </div>
            </div>
            <div className="net-amt">{SGD(latest.net)}</div>
          </div>

          {/* Work Hours Summary */}
          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-m)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 8 }}>Work Hours Summary</div>
          <div className="hours-grid">
            <div className="hours-box"><div className="hours-label">Working Days</div><div className="hours-val">{latest.workingDays}</div><div className="hours-sub">Saturdays: {latest.totalSaturdays}</div></div>
            <div className="hours-box"><div className="hours-label">Normal Hrs</div><div className="hours-val">{latest.normalWorkingHours}</div><div className="hours-sub">{latest.workingDays} days × {emp.workingHours}h</div></div>
            <div className="hours-box"><div className="hours-label">OT Normal</div><div className="hours-val">{latest.otNormalHours}</div><div className="hours-sub">@ ${emp.otRate.toFixed(3)}/hr</div></div>
            <div className="hours-box"><div className="hours-label">OT Saturday</div><div className="hours-val">{latest.otSaturdayHours}</div><div className="hours-sub">@ ${emp.otRate.toFixed(3)}/hr</div></div>
            <div className="hours-box"><div className="hours-label">Total OT Hrs</div><div className="hours-val">{latest.totalOtHours}</div><div className="hours-sub">Normal + Saturday</div></div>
            <div className="hours-box"><div className="hours-label">Sun/PH Hrs</div><div className="hours-val">{latest.sundayPhHours}</div><div className="hours-sub">@ ${emp.phSundayRate.toFixed(2)}/hr</div></div>
          </div>

          {/* Head-wise Earnings & Deductions */}
          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-m)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 10, marginTop: 4 }}>Head-wise Breakdown</div>
          <div className="headwise-grid">
            {/* Earnings */}
            <div className="head-box">
              <div className="head-box-title t-earn">💹 Earnings</div>
              {EARNING_HEADS.map(h => {
                const val = latest.earningHeads[h.key as keyof SalaryHeads];
                if (!val && h.key !== "basicPay") return null;
                return (
                  <div className="head-row" key={h.key}>
                    <div className="head-label"><span className="head-icon">{h.icon}</span>{h.label}</div>
                    <div className={`head-val ${val > 0 ? "t-earn" : "t-muted"}`}>{val > 0 ? `+${SGD(val)}` : "—"}</div>
                  </div>
                );
              })}
              <div className="head-subtotal t-earn">
                <span>Gross Total</span>
                <span>{SGD(latest.gross)}</span>
              </div>
            </div>

            {/* Deductions */}
            <div className="head-box">
              <div className="head-box-title t-deduct">📉 Deductions</div>
              {DEDUCTION_HEADS.map(h => {
                const val = latest.deductionHeads[h.key as keyof DeductionHeads];
                return (
                  <div className="head-row" key={h.key}>
                    <div className="head-label"><span className="head-icon">{h.icon}</span>{h.label}</div>
                    <div className={`head-val ${val > 0 ? "t-deduct" : "t-muted"}`}>{val > 0 ? `−${SGD(val)}` : "—"}</div>
                  </div>
                );
              })}
              <div className="head-subtotal t-deduct">
                <span>Total Deducted</span>
                <span>−{SGD(latest.totalDeductions)}</span>
              </div>
            </div>
          </div>

          {/* Arrears Section */}
          {latest.arrears.length > 0 && (
            <div className="special-section">
              <div className="special-title">⬆️ Arrears — Head-wise</div>
              {latest.arrears.map((a, i) => (
                <div className="arrear-card" key={i}>
                  <div className="arrear-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="arrear-head-badge">{a.head}</span>
                      {a.month && <span style={{ fontSize: 10, color: "var(--text-m)" }}>{a.month}</span>}
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--amber)" }}>+{SGD(a.amount)}</div>
                  </div>
                  {a.reason && <div className="arrear-meta">📝 {a.reason}</div>}
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontWeight: 700, fontSize: 12, borderTop: "1px solid rgba(245,158,11,0.25)", marginTop: 4 }}>
                <span style={{ color: "var(--text-m)" }}>Total Arrears</span>
                <span style={{ color: "var(--amber)", fontFamily: "var(--font-mono)" }}>+{SGD(arrearsTotal)}</span>
              </div>
            </div>
          )}

          {/* Rollover Section */}
          {latest.rollovers.length > 0 && (
            <div className="special-section">
              <div className="special-title" style={{ color: "var(--blue)" }}>🔄 Rollover — Head-wise</div>
              {latest.rollovers.map((r, i) => (
                <div className="rollover-card" key={i}>
                  <div className="arrear-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ padding: "2px 8px", borderRadius: 4, background: "rgba(59,130,246,0.15)", color: "var(--blue)", fontSize: 10, fontWeight: 700, border: "1px solid rgba(59,130,246,0.3)" }}>{r.head}</span>
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--blue)" }}>+{SGD(r.amount)}</div>
                  </div>
                  <div className="rollover-arrow">
                    🗓 Carried from <span>{r.fromMonth}</span> → <span>{r.toMonth}</span>
                    {r.reason && <span style={{ color: "var(--text-m)" }}>· {r.reason}</span>}
                  </div>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontWeight: 700, fontSize: 12, borderTop: "1px solid rgba(59,130,246,0.25)", marginTop: 4 }}>
                <span style={{ color: "var(--text-m)" }}>Total Rollover</span>
                <span style={{ color: "var(--blue)", fontFamily: "var(--font-mono)" }}>+{SGD(rolloverTotal)}</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
            <button className="btn primary sm" onClick={() => setModal("salary")}>{Icon.money} <span>Process Salary</span></button>
            <button className="btn amber sm" onClick={() => setModal("arrears")}>⬆️ <span>Add Arrears</span></button>
            <button className="btn blue sm" onClick={() => setModal("rollover")}>{Icon.rollover} <span>Add Rollover</span></button>
          </div>
        </div>
      </>
    );
  };

  // ─── RENDER PERSONAL ─────────────────────────────────────────────────────────
  const renderPersonal = (emp: Employee) => (
    <div className="card">
      <div className="card-head"><div className="card-title">Personal & contact details</div></div>
      <div className="info-grid">
        {[
          ["Email", emp.email], ["Phone", emp.phone], ["Alternative phone", emp.alternativePhone || "—"],
          ["Gender", emp.gender || "—"], ["Religion", emp.religion || "—"], ["Nationality", emp.nationality || "—"],
          ["Blood group", emp.bloodGroup || "—"], ["Marital status", emp.maritalStatus || "—"], ["Date of birth", emp.dateOfBirth || "—"],
          ["Aadhar", emp.aadharNumber || "—"], ["PAN number", emp.panNumber || "—"], ["Passport", emp.passportNumber || "—"],
          ["Emergency contact", emp.emergencyContactName || "—"], ["Emergency phone", emp.emergencyContactPhone || "—"], ["Relation", emp.emergencyContactRelation || "—"],
          ["Bank", emp.bankName || "—"], ["Account", emp.bankAccount || "—"], ["Bank branch", emp.bankBranch || "—"],
        ].map(([k, v]) => (
          <div className="info-item" key={k}>
            <label>{k}</label>
            <div className={`val ${v === "—" ? "empty" : ""}`}>{v}</div>
          </div>
        ))}
        <div className="info-item span2"><label>Present address</label><div className={`val ${!emp.presentAddress ? "empty" : ""}`}>{emp.presentAddress || "—"}</div></div>
        <div className="info-item span2"><label>Permanent address</label><div className={`val ${!emp.permanentAddress ? "empty" : ""}`}>{emp.permanentAddress || "—"}</div></div>
      </div>
    </div>
  );

  // ─── RENDER EMPLOYMENT ───────────────────────────────────────────────────────
  const renderEmployment = (emp: Employee) => (
    <div className="card">
      <div className="card-head"><div className="card-title">Employment & rate configuration</div></div>
      <div className="info-grid">
        {[
          ["Company", emp.company], ["Branch / Office", emp.branch], ["Department", emp.department],
          ["Designation", emp.designation], ["Employment type", emp.employmentType], ["Reporting manager", emp.reportingManager || "—"],
          ["Joining date", emp.joiningDate || "—"], ["Confirmation date", emp.confirmationDate || "Pending"],
        ].map(([k, v]) => (
          <div className="info-item" key={k}><label>{k}</label><div className="val">{v}</div></div>
        ))}
      </div>
      <div style={{ marginTop: 18, borderTop: "1px solid var(--border)", paddingTop: 16 }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-m)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 12 }}>Pay Rate Configuration</div>
        <div className="rate-strip">
          <div className="rate-badge"><div className="rate-label">Working Hrs/Day</div><div className="rate-val">{emp.workingHours}h</div></div>
          <div className="rate-badge"><div className="rate-label">Normal Rate</div><div className="rate-val">${emp.normalRate.toFixed(2)}/hr</div></div>
          <div className="rate-badge"><div className="rate-label">OT Rate</div><div className="rate-val">${emp.otRate.toFixed(3)}/hr</div></div>
          <div className="rate-badge"><div className="rate-label">PH/Sunday Rate</div><div className="rate-val">${emp.phSundayRate.toFixed(2)}/hr</div></div>
        </div>
      </div>
    </div>
  );

  // ─── RENDER SALARY ERP ───────────────────────────────────────────────────────
  const renderSalary = (emp: Employee) => (
    <>
      {/* Ledger Table */}
      <div className="card">
        <div className="card-head">
          <div className="card-title">Salary ledger — all months</div>
          <span style={{ fontSize: 10, color: "var(--text-m)" }}>{emp.salaryHistory.length} records</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="sal-table">
            <thead>
              <tr>
                <th>Month</th>
                <th className="num">Working Days</th>
                <th className="num">Normal Hrs</th>
                <th className="num">OT Hrs</th>
                <th className="num">Basic Pay</th>
                <th className="num">OT Pay</th>
                <th className="num">Sun/PH</th>
                <th className="num">Allowances</th>
                <th className="num">SDL</th>
                <th className="num">Gross</th>
                <th className="num">Arrears</th>
                <th className="num">Rollover</th>
                <th className="num">Deductions</th>
                <th className="num">Net Payable</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {emp.salaryHistory.map((s, i) => {
                const isLast = i === emp.salaryHistory.length - 1;
                const arrs = s.arrears.reduce((sum, a) => sum + a.amount, 0);
                const rolls = s.rollovers.reduce((sum, r) => sum + r.amount, 0);
                return (
                  <tr key={i} className={isLast ? "cur" : ""}>
                    <td style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                      {monthLabel(s.month, s.year)}
                      {isLast && <span className="cur-badge">Latest</span>}
                    </td>
                    <td className="num">{s.workingDays}</td>
                    <td className="num">{s.normalWorkingHours}</td>
                    <td className="num">{s.totalOtHours}</td>
                    <td className="num">{fmtNum(s.earningHeads.basicPay)}</td>
                    <td className="num t-earn">{fmtNum(s.earningHeads.otNormalPay + s.earningHeads.otSaturdayPay)}</td>
                    <td className="num t-earn">{s.earningHeads.sundayPhPay > 0 ? fmtNum(s.earningHeads.sundayPhPay) : <span className="t-muted">—</span>}</td>
                    <td className="num">{s.earningHeads.allowances > 0 ? fmtNum(s.earningHeads.allowances) : <span className="t-muted">—</span>}</td>
                    <td className="num" style={{ fontSize: 11, color: "var(--text-m)" }}>{fmtNum(s.earningHeads.sdl)}</td>
                    <td className="num t-earn" style={{ fontWeight: 600 }}>{fmtNum(s.gross)}</td>
                    <td className="num">{arrs > 0 ? <span className="t-amber">+{fmtNum(arrs)}</span> : <span className="t-muted">—</span>}</td>
                    <td className="num">{rolls > 0 ? <span style={{ color: "var(--blue)", fontWeight: 600 }}>+{fmtNum(rolls)}</span> : <span className="t-muted">—</span>}</td>
                    <td className="num t-deduct">−{fmtNum(s.totalDeductions)}</td>
                    <td className="num" style={{ fontWeight: 700, color: "var(--emerald)" }}>{fmtNum(s.net)}</td>
                    <td><span className={`badge ${s.status}`}>{s.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ERP Accordion - Head-wise detail */}
      <div className="card">
        <div className="card-head">
          <div className="card-title">ERP monthly breakdown — head-wise</div>
          <span style={{ fontSize: 11, color: "var(--text-m)" }}>Click to expand</span>
        </div>
        <div className="erp-list">
          {emp.salaryHistory.slice().reverse().map((s, i) => {
            const arrs = s.arrears.reduce((sum, a) => sum + a.amount, 0);
            const rolls = s.rollovers.reduce((sum, r) => sum + r.amount, 0);
            return (
              <div className="erp-item" key={i}>
                <div className="erp-hdr" onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}>
                  <span className="erp-month-tag">{monthLabel(s.month, s.year)}</span>
                  {arrs > 0 && <span className="badge pending">arrears</span>}
                  {rolls > 0 && <span className="badge info">rollover</span>}
                  <span className={`badge ${s.status}`}>{s.status}</span>
                  <span className="erp-net">{SGD(s.net)}</span>
                  <span style={{ color: "var(--text-m)", marginLeft: 4 }}>{expandedIdx === i ? Icon.chevronUp : Icon.chevronDown}</span>
                </div>
                {expandedIdx === i && (
                  <div className="erp-body">
                    {/* Hours */}
                    <div className="erp-section">
                      <div className="erp-section-title">Work Hours</div>
                      <div className="erp-kv-grid">
                        {[
                          ["Working Days", s.workingDays], ["Total Saturdays", s.totalSaturdays],
                          ["Normal Hrs", s.normalWorkingHours], ["OT Normal Hrs", s.otNormalHours],
                          ["OT Saturday Hrs", s.otSaturdayHours], ["Total OT Hrs", s.totalOtHours],
                          ["Sunday/PH Hrs", s.sundayPhHours],
                        ].map(([k, v]) => (
                          <div className="erp-kv" key={k as string}><div className="k">{k}</div><div className="v">{v}</div></div>
                        ))}
                      </div>
                    </div>

                    {/* Earnings head-wise */}
                    <div className="erp-section">
                      <div className="erp-section-title">Earnings — Head-wise</div>
                      <div className="erp-kv-grid">
                        {EARNING_HEADS.map(h => {
                          const val = s.earningHeads[h.key as keyof SalaryHeads];
                          return (
                            <div className="erp-kv" key={h.key}>
                              <div className="k">{h.icon} {h.label}</div>
                              <div className={`v ${val > 0 ? "t-earn" : "t-muted"}`}>{val > 0 ? `+${SGD(val)}` : "—"}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="erp-total-row">
                        <span style={{ color: "var(--text-m)" }}>Gross Total</span>
                        <span className="t-earn" style={{ fontFamily: "var(--font-mono)" }}>{SGD(s.gross)}</span>
                      </div>
                    </div>

                    {/* Deductions head-wise */}
                    <div className="erp-section">
                      <div className="erp-section-title">Deductions — Head-wise</div>
                      <div className="erp-kv-grid">
                        {DEDUCTION_HEADS.map(h => {
                          const val = s.deductionHeads[h.key as keyof DeductionHeads];
                          return (
                            <div className="erp-kv" key={h.key}>
                              <div className="k">{h.icon} {h.label}</div>
                              <div className={`v ${val > 0 ? "t-deduct" : "t-muted"}`}>{val > 0 ? `−${SGD(val)}` : "—"}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="erp-total-row">
                        <span style={{ color: "var(--text-m)" }}>Total Deducted</span>
                        <span className="t-deduct" style={{ fontFamily: "var(--font-mono)" }}>−{SGD(s.totalDeductions)}</span>
                      </div>
                    </div>

                    {/* Arrears head-wise */}
                    {s.arrears.length > 0 && (
                      <div className="erp-section">
                        <div className="erp-section-title" style={{ color: "var(--amber)" }}>⬆️ Arrears — Head-wise</div>
                        <div className="erp-special">
                          {s.arrears.map((a, ai) => (
                            <div className="erp-arrear-item" key={ai}>
                              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                <span style={{ fontWeight: 700, color: "var(--text)" }}>{a.head}</span>
                                {a.month && <span style={{ fontSize: 10, color: "var(--text-m)" }}>Period: {a.month}</span>}
                                {a.reason && <span style={{ fontSize: 10, color: "var(--text-m)" }}>{a.reason}</span>}
                              </div>
                              <span style={{ color: "var(--amber)", fontFamily: "var(--font-mono)", fontWeight: 700 }}>+{SGD(a.amount)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="erp-total-row" style={{ borderTopColor: "rgba(245,158,11,0.3)" }}>
                          <span style={{ color: "var(--text-m)" }}>Total Arrears</span>
                          <span style={{ color: "var(--amber)", fontFamily: "var(--font-mono)" }}>+{SGD(arrs)}</span>
                        </div>
                      </div>
                    )}

                    {/* Rollover head-wise */}
                    {s.rollovers.length > 0 && (
                      <div className="erp-section">
                        <div className="erp-section-title" style={{ color: "var(--blue)" }}>🔄 Rollover — Head-wise</div>
                        <div className="erp-special">
                          {s.rollovers.map((r, ri) => (
                            <div className="erp-rollover-item" key={ri}>
                              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                <span style={{ fontWeight: 700, color: "var(--text)" }}>{r.head}</span>
                                <span style={{ fontSize: 10, color: "var(--text-m)" }}>From: {r.fromMonth} → To: {r.toMonth}</span>
                                {r.reason && <span style={{ fontSize: 10, color: "var(--text-m)" }}>{r.reason}</span>}
                              </div>
                              <span style={{ color: "var(--blue)", fontFamily: "var(--font-mono)", fontWeight: 700 }}>+{SGD(r.amount)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="erp-total-row" style={{ borderTopColor: "rgba(59,130,246,0.3)" }}>
                          <span style={{ color: "var(--text-m)" }}>Total Rollover</span>
                          <span style={{ color: "var(--blue)", fontFamily: "var(--font-mono)" }}>+{SGD(rolls)}</span>
                        </div>
                      </div>
                    )}

                    {/* Net summary */}
                    <div style={{ background: isDark ? "rgba(16,185,129,0.07)" : "rgba(16,185,129,0.05)", borderRadius: 8, padding: 12, border: "1px solid rgba(16,185,129,0.2)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-m)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Net Payable</div>
                          <div style={{ fontSize: 10, color: "var(--text-m)", marginTop: 3 }}>
                            Gross {SGD(s.gross)} − Deductions {SGD(s.totalDeductions)}
                            {arrs > 0 ? ` + Arrears ${SGD(arrs)}` : ""}
                            {rolls > 0 ? ` + Rollover ${SGD(rolls)}` : ""}
                          </div>
                        </div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: "var(--emerald)" }}>{SGD(s.net)}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );

  // ─── MAIN RENDER ─────────────────────────────────────────────────────────────
  return (
    <>
      <style>{dynamicCSS}</style>
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" ? Icon.check : Icon.warning}
          {toast.msg}
        </div>
      )}

      <div className="emp-app">
        {/* ── Top Bar ── */}
        <div className="top-bar">
          <div className="top-brand">
            <span className="accent">HR</span>
            <span className="divider" />
            <span>Payroll ERP</span>
          </div>
          <div className="stat-strip">
            <div className="stat-item"><div className="stat-n" style={{ color: "var(--gold)" }}>{stats.total}</div><div className="stat-l">Total Staff</div></div>
            <div className="stat-item"><div className="stat-n" style={{ color: "var(--emerald)" }}>{stats.active}</div><div className="stat-l">Active</div></div>
            <div className="stat-item"><div className="stat-n" style={{ color: "var(--text-m)" }}>{stats.inactive}</div><div className="stat-l">Inactive</div></div>
            <div className="stat-item"><div className="stat-n" style={{ color: "var(--amber)" }}>{stats.pending}</div><div className="stat-l">Salary Pending</div></div>
          </div>
        </div>

        <div className="main-layout">
          {/* ── List Panel ── */}
          <div className="list-panel">
            <div className="list-toolbar">
              <div className="search-wrap">
                {Icon.search}
                <input placeholder="Search name, ID, dept…" value={search} onChange={e => setSearch(e.target.value)} />
                {search && (
                  <button className="icon-btn" onClick={() => setSearch("")} style={{ padding: 2 }}>{Icon.close}</button>
                )}
              </div>
              <div className="filter-row">
                {[["all", "All"], ["active", "Active"], ["inactive", "Inactive"]].map(([f, l]) => (
                  <button key={f} className={`chip${filter === f ? " on" : ""}`} onClick={() => setFilter(f as FilterType)}>{l}</button>
                ))}
              </div>
            </div>
            <div className="list-actions">
              <button className="btn primary sm" onClick={() => { setForm(EMPTY_FORM); setModal("create"); }}>
                {Icon.plus} <span>Add</span>
              </button>
              <span className="list-count">{filtered.length} records</span>
            </div>

            <div className="emp-scroll">
              {filtered.length === 0 && (
                <div style={{ padding: "28px 16px", textAlign: "center", fontSize: 12, color: "var(--text-m)" }}>
                  No employees found
                </div>
              )}
              {filtered.map(emp => {
                const av = getAvatarStyle(emp.id);
                const latest = emp.salaryHistory?.at(-1);
                return (
                  <div
                    key={emp.id}
                    className={`emp-row${selId === emp.id ? " sel" : ""}`}
                    onClick={() => { setSelId(emp.id); setTab("overview"); setExpandedIdx(null); }}
                  >
                    <div className="avatar" style={{ background: av.bg, color: av.color }}>{initials(emp)}</div>
                    <div className="emp-info">
                      <div className="emp-name">{fullName(emp)}</div>
                      <div className="emp-sub">{emp.id} · {emp.designation}</div>
                    </div>
                    {latest?.status === "pending" && (
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--amber)", flexShrink: 0 }} title="Salary pending" />
                    )}
                    <div className={`status-dot ${emp.status}`}></div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Detail Panel ── */}
          <div className="detail-panel">
            {!selEmp ? (
              <div className="empty-detail">
                <div className="empty-visual">{Icon.user}</div>
                <div className="empty-headline">Select a Team Member</div>
                <div className="empty-sub">
                  Choose an employee from the list to view their full profile, salary breakdown, arrears, and ERP history.
                </div>
                <div style={{ marginTop: 20, display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                  {[
                    { label: "Head-wise Earnings", icon: "💹", color: "var(--emerald)" },
                    { label: "Head-wise Deductions", icon: "📉", color: "var(--red)" },
                    { label: "Arrears Tracking", icon: "⬆️", color: "var(--amber)" },
                    { label: "Rollover History", icon: "🔄", color: "var(--blue)" },
                  ].map(f => (
                    <div key={f.label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 11, color: f.color, background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)" }}>
                      <span>{f.icon}</span> {f.label}
                    </div>
                  ))}
                </div>
              </div>
            ) : (() => {
              const av = getAvatarStyle(selEmp.id);
              const latest = selEmp.salaryHistory?.at(-1);
              return (
                <>
                  <div className="det-header">
                    <div className="det-top">
                      <div className="det-avatar" style={{ background: av.bg, color: av.color }}>{initials(selEmp)}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="det-name">{fullName(selEmp)}</div>
                        <div className="det-sub">{selEmp.designation} · {selEmp.department} · {selEmp.company}</div>
                        <div className="det-badges">
                          <span className={`badge ${selEmp.status}`}>
                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: selEmp.status === "active" ? "var(--emerald)" : "var(--text-m)" }} />
                            {selEmp.status}
                          </span>
                          <span className="badge info">{selEmp.employmentType}</span>
                          {latest && <span className={`badge ${latest.status}`}>Salary: {latest.status}</span>}
                          <span style={{ padding: "3px 10px", borderRadius: 5, background: "var(--bg-alt)", border: "1px solid var(--border)", fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-m)" }}>{selEmp.id}</span>
                        </div>
                      </div>
                      <div className="det-actions">
                        <button className="btn sm" onClick={() => { setForm({ ...selEmp }); setModal("edit"); }}>{Icon.edit} Edit</button>
                        <button className={`btn sm ${selEmp.status === "active" ? "" : "primary"}`} onClick={() => toggleStatus(selEmp.id)}>
                          {selEmp.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button className="btn danger sm" onClick={() => setModal("delete")}>{Icon.trash}</button>
                      </div>
                    </div>
                    <div className="tabs">
                      {[["overview", "Overview"], ["personal", "Personal"], ["employment", "Employment"], ["salary", "Salary & ERP"]].map(([id, l]) => (
                        <button key={id} className={`tab-btn${tab === id ? " on" : ""}`} onClick={() => setTab(id as TabType)}>{l}</button>
                      ))}
                    </div>
                  </div>
                  <div className="det-body">
                    {tab === "overview" && renderOverview(selEmp)}
                    {tab === "personal" && renderPersonal(selEmp)}
                    {tab === "employment" && renderEmployment(selEmp)}
                    {tab === "salary" && renderSalary(selEmp)}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* ── Create/Edit Modal ── */}
      {(modal === "create" || modal === "edit") && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-hdr">
              <div>
                <div className="modal-title">{modal === "create" ? "Register New Employee" : `Edit — ${fullName(form)}`}</div>
                <div className="modal-sub">{modal === "create" ? "Fill in employee details and pay rate configuration" : "Update employee information"}</div>
              </div>
              <button className="icon-btn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="modal-body">{renderForm()}</div>
            <div className="modal-foot">
              <button className="btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn primary" onClick={modal === "create" ? doCreate : doUpdate}>
                {modal === "create" ? "Create Employee" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      {modal === "delete" && selEmp && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal sm" onClick={e => e.stopPropagation()}>
            <div className="modal-hdr">
              <div className="modal-title">Confirm deletion</div>
              <button className="icon-btn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="modal-body">
              <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                <div style={{ color: "var(--red)", flexShrink: 0 }}>{Icon.warning}</div>
                <p style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text-s)", margin: 0 }}>
                  Permanently delete <strong style={{ color: "var(--text)" }}>{fullName(selEmp)}</strong> ({selEmp.id})? All salary records and history will be removed. This cannot be undone.
                </p>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn danger" onClick={doDelete}>{Icon.trash} Delete permanently</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Process Salary Modal ── */}
      {modal === "salary" && selEmp && (() => {
        const latest = selEmp.salaryHistory?.at(-1);
        if (!latest) return null;
        const arrs = latest.arrears.reduce((s, a) => s + a.amount, 0);
        const rolls = latest.rollovers.reduce((s, r) => s + r.amount, 0);
        return (
          <div className="modal-bg" onClick={() => setModal(null)}>
            <div className="modal sm" onClick={e => e.stopPropagation()}>
              <div className="modal-hdr">
                <div>
                  <div className="modal-title">Process Salary Payment</div>
                  <div className="modal-sub">{monthLabel(latest.month, latest.year)} · {fullName(selEmp)}</div>
                </div>
                <button className="icon-btn" onClick={() => setModal(null)}>{Icon.close}</button>
              </div>
              <div className="modal-body">
                <div style={{ borderRadius: 10, border: "1px solid var(--border)", overflow: "hidden", marginBottom: 14 }}>
                  {/* Earnings summary */}
                  {EARNING_HEADS.map(h => {
                    const val = latest.earningHeads[h.key as keyof SalaryHeads];
                    if (!val) return null;
                    return (
                      <div key={h.key} style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", borderBottom: "1px solid var(--border)", fontSize: 12 }}>
                        <span style={{ color: "var(--text-s)" }}>{h.icon} {h.label}</span>
                        <span style={{ fontFamily: "var(--font-mono)", color: "var(--emerald)" }}>+{SGD(val)}</span>
                      </div>
                    );
                  })}
                  {arrs > 0 && <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", borderBottom: "1px solid var(--border)", fontSize: 12 }}><span style={{ color: "var(--text-s)" }}>⬆️ Arrears ({latest.arrears.length} item{latest.arrears.length > 1 ? "s" : ""})</span><span style={{ fontFamily: "var(--font-mono)", color: "var(--amber)" }}>+{SGD(arrs)}</span></div>}
                  {rolls > 0 && <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", borderBottom: "1px solid var(--border)", fontSize: 12 }}><span style={{ color: "var(--text-s)" }}>🔄 Rollover ({latest.rollovers.length} item{latest.rollovers.length > 1 ? "s" : ""})</span><span style={{ fontFamily: "var(--font-mono)", color: "var(--blue)" }}>+{SGD(rolls)}</span></div>}
                  {latest.totalDeductions > 0 && <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", borderBottom: "1px solid var(--border)", fontSize: 12 }}><span style={{ color: "var(--text-s)" }}>✂️ Total Deductions</span><span style={{ fontFamily: "var(--font-mono)", color: "var(--red)" }}>−{SGD(latest.totalDeductions)}</span></div>}
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", background: isDark ? "rgba(16,185,129,0.07)" : "rgba(16,185,129,0.05)" }}>
                    <span style={{ fontWeight: 700 }}>Net Payable</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 700, color: "var(--emerald)" }}>{SGD(latest.net)}</span>
                  </div>
                </div>
                {latest.status === "paid" && (
                  <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "var(--emerald)", background: "rgba(16,185,129,0.08)", padding: "8px 12px", borderRadius: 8, border: "1px solid rgba(16,185,129,0.2)" }}>
                    {Icon.check} Already marked as paid this month
                  </div>
                )}
              </div>
              <div className="modal-foot">
                <button className="btn" onClick={() => setModal(null)}>Cancel</button>
                <button className="btn primary" onClick={processSalary}>{Icon.check} Confirm & Process</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Arrears Modal — Head-wise ── */}
      {modal === "arrears" && selEmp && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal md" onClick={e => e.stopPropagation()}>
            <div className="modal-hdr">
              <div>
                <div className="modal-title">Add Salary Arrears</div>
                <div className="modal-sub">Select the salary head and specify the arrear amount — {fullName(selEmp)}</div>
              </div>
              <button className="icon-btn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 12, color: "var(--text-m)", marginBottom: 16, lineHeight: 1.7, padding: "8px 12px", background: isDark ? "rgba(245,158,11,0.06)" : "rgba(245,158,11,0.04)", borderRadius: 8, border: "1px solid rgba(245,158,11,0.2)" }}>
                💡 Arrears are payments owed from previous months. Select the salary head the arrear belongs to, then enter the amount and reason.
              </p>

              {/* Head selector */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-m)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 10 }}>Select Salary Head</div>
                <div className="head-select-grid">
                  {[...EARNING_HEADS, ...DEDUCTION_HEADS].map(h => (
                    <button
                      key={h.key}
                      className={`head-select-btn${arrForm.head === h.label ? " selected" : ""}`}
                      onClick={() => setArrForm(p => ({ ...p, head: h.label }))}
                    >
                      {h.icon} {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid-2" style={{ gap: 14 }}>
                <div className="fgrp">
                  <label>Arrears amount (SGD)</label>
                  <input type="number" value={arrForm.amount || ""} onChange={e => setArrForm(p => ({ ...p, amount: +e.target.value }))} placeholder="0.00" />
                </div>
                <div className="fgrp">
                  <label>Reference month</label>
                  <input type="text" value={arrForm.month} onChange={e => setArrForm(p => ({ ...p, month: e.target.value }))} placeholder="e.g. Jan 2025" />
                </div>
                <div className="fgrp" style={{ gridColumn: "span 2" }}>
                  <label>Reason / note</label>
                  <input type="text" value={arrForm.reason} onChange={e => setArrForm(p => ({ ...p, reason: e.target.value }))} placeholder="e.g. Revised basic rate for Jan–Feb 2025" />
                </div>
              </div>

              {arrForm.head && arrForm.amount > 0 && (
                <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.25)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text-m)" }}>Preview</div>
                    <div style={{ fontWeight: 700, fontSize: 12 }}>{arrForm.head} · {arrForm.month || "—"}</div>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--amber)", fontSize: 16 }}>+{SGD(arrForm.amount)}</div>
                </div>
              )}
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => { setModal(null); setArrForm({ ...EMPTY_ARREAR }); }}>Cancel</button>
              <button className="btn amber" onClick={doAddArrears} style={{ background: "var(--amber)", color: "white", borderColor: "var(--amber)" }}>⬆️ Add Arrears</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Rollover Modal — Head-wise ── */}
      {modal === "rollover" && selEmp && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal md" onClick={e => e.stopPropagation()}>
            <div className="modal-hdr">
              <div>
                <div className="modal-title">Add Salary Rollover</div>
                <div className="modal-sub">Select the head carried forward — {fullName(selEmp)}</div>
              </div>
              <button className="icon-btn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 12, color: "var(--text-m)", marginBottom: 16, lineHeight: 1.7, padding: "8px 12px", background: isDark ? "rgba(59,130,246,0.06)" : "rgba(59,130,246,0.04)", borderRadius: 8, border: "1px solid rgba(59,130,246,0.2)" }}>
                💡 A rollover carries an unpaid salary head from a previous month into the current month's payable amount. Specify the head, amount, and the months involved.
              </p>

              {/* Head selector */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-m)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 10 }}>Select Salary Head to Roll Over</div>
                <div className="head-select-grid">
                  {EARNING_HEADS.map(h => (
                    <button
                      key={h.key}
                      className={`head-select-btn rollover-head-btn${rollForm.head === h.label ? " selected" : ""}`}
                      onClick={() => setRollForm(p => ({ ...p, head: h.label }))}
                    >
                      {h.icon} {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid-2" style={{ gap: 14 }}>
                <div className="fgrp">
                  <label>Rollover amount (SGD)</label>
                  <input type="number" value={rollForm.amount || ""} onChange={e => setRollForm(p => ({ ...p, amount: +e.target.value }))} placeholder="0.00" />
                </div>
                <div className="fgrp">
                  <label>From month</label>
                  <input type="text" value={rollForm.fromMonth} onChange={e => setRollForm(p => ({ ...p, fromMonth: e.target.value }))} placeholder="e.g. Nov 2024" />
                </div>
                <div className="fgrp">
                  <label>To month (current)</label>
                  <input type="text" value={rollForm.toMonth} onChange={e => setRollForm(p => ({ ...p, toMonth: e.target.value }))} placeholder="e.g. Dec 2024" />
                </div>
                <div className="fgrp">
                  <label>Reason</label>
                  <input type="text" value={rollForm.reason} onChange={e => setRollForm(p => ({ ...p, reason: e.target.value }))} placeholder="e.g. Payment held for verification" />
                </div>
              </div>

              {rollForm.head && rollForm.amount > 0 && (
                <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(59,130,246,0.07)", border: "1px solid rgba(59,130,246,0.25)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text-m)" }}>Preview — rollover entry</div>
                    <div style={{ fontWeight: 700, fontSize: 12 }}>{rollForm.head}</div>
                    <div style={{ fontSize: 11, color: "var(--text-m)", marginTop: 3 }}>
                      {rollForm.fromMonth || "—"} → {rollForm.toMonth || "—"}
                    </div>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--blue)", fontSize: 16 }}>+{SGD(rollForm.amount)}</div>
                </div>
              )}
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => { setModal(null); setRollForm({ ...EMPTY_ROLLOVER }); }}>Cancel</button>
              <button className="btn blue" onClick={doAddRollover} style={{ background: "var(--blue)", color: "white", borderColor: "var(--blue)" }}>🔄 Add Rollover</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
