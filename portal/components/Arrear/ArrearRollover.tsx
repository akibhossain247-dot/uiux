import { useState, useMemo, useCallback } from "react";

// ─── TYPES ──────────────────────────────────────────────────────────────────────
interface Employee {
  id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  department: string;
  designation: string;
  company: string;
  normalRate: number;
  otRate: number;
  phSundayRate: number;
  monthlyAllowance: number;
  housingDeduction: number;
  otherDeduction: number;
  bankAccount: string;
  status: "active" | "inactive";
}

type ArrearType = "allowance" | "deduction";
type ArrearHead =
  | "generalAllowance"
  | "transportAllowance"
  | "performanceAllowance"
  | "travelAllowance"
  | "backPay"
  | "housingDeduction"
  | "otherDeduction"
  | "transportDeduction"
  | "courseDeduction"
  | "loanDeduction"
  | "foodDeduction"
  | "cpfDeduction"
  | "advanceRecovery";

type ArrearStatus = "pending" | "processing" | "rolled" | "settled";
type RolloverReason = "insufficient_net" | "employee_request" | "dispute" | "admin_hold" | "partial";

interface ArrearEntry {
  id: string;
  employeeId: string;
  head: ArrearHead;
  type: ArrearType;
  originalAmount: number;
  remainingAmount: number;
  settledAmount: number;
  referenceMonth: number;
  referenceYear: number;
  createdMonth: number;
  createdYear: number;
  status: ArrearStatus;
  reason: string;
  remarks: string;
  rolloverHistory: RolloverRecord[];
}

interface RolloverRecord {
  id: string;
  fromMonth: number;
  fromYear: number;
  toMonth: number;
  toYear: number;
  amountRolled: number;
  amountSettled: number;
  reason: RolloverReason;
  netAtTime: number;
  processedBy: string;
  timestamp: string;
}

interface Toast { msg: string; type: "success" | "danger" | "warn"; }
type ModalType = "addArrear" | "rollover" | "settle" | "history" | null;
type FilterTab = "all" | "pending" | "rolled" | "settled";

// ─── CONSTANTS ──────────────────────────────────────────────────────────────────
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const HEAD_META: Record<ArrearHead, { label: string; type: ArrearType; icon: string; color: string }> = {
  generalAllowance: { label: "General Allowance", type: "allowance", icon: "💹", color: "#22A05A" },
  transportAllowance: { label: "Transport Allowance", type: "allowance", icon: "🚌", color: "#2B72C8" },
  performanceAllowance: { label: "Performance Allowance", type: "allowance", icon: "🏆", color: "#B8860B" },
  travelAllowance: { label: "Travel Allowance", type: "allowance", icon: "✈️", color: "#0B7DA0" },
  backPay: { label: "Back Pay", type: "allowance", icon: "↩️", color: "#6B3FA0" },
  housingDeduction: { label: "Housing Deduction", type: "deduction", icon: "🏠", color: "#C0392B" },
  otherDeduction: { label: "Other Deduction", type: "deduction", icon: "📦", color: "#C0392B" },
  transportDeduction: { label: "Transport Deduction", type: "deduction", icon: "🚍", color: "#C0392B" },
  courseDeduction: { label: "Course Deduction", type: "deduction", icon: "📚", color: "#C0392B" },
  loanDeduction: { label: "Loan Deduction", type: "deduction", icon: "📋", color: "#C0392B" },
  foodDeduction: { label: "Food Deduction", type: "deduction", icon: "🍽", color: "#C0392B" },
  cpfDeduction: { label: "CPF Deduction", type: "deduction", icon: "🔒", color: "#C0392B" },
  advanceRecovery: { label: "Advance Recovery", type: "deduction", icon: "↩", color: "#B7691A" },
};

const ROLLOVER_REASONS: { value: RolloverReason; label: string }[] = [
  { value: "insufficient_net", label: "Insufficient Net Pay" },
  { value: "employee_request", label: "Employee Request" },
  { value: "dispute", label: "Under Dispute" },
  { value: "admin_hold", label: "Admin Hold" },
  { value: "partial", label: "Partial Settlement" },
];

// ─── SAMPLE DATA ────────────────────────────────────────────────────────────────
const SAMPLE_EMPLOYEES: Employee[] = [
  { id: "SPW-123", firstName: "Mia MD", middleName: "", lastName: "Sujon", department: "Construction", designation: "Foreman", company: "SP Construction Pte Ltd", normalRate: 19, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 0, housingDeduction: 0, otherDeduction: 0, bankAccount: "DBS 448-07055-7", status: "active" },
  { id: "SPW-175", firstName: "Chowdhury Mohammad", middleName: "", lastName: "Ahiduzzaman", department: "Construction", designation: "Senior Technician", company: "SP Construction Pte Ltd", normalRate: 24, otRate: 4.91, phSundayRate: 6.0, monthlyAllowance: 0, housingDeduction: 0, otherDeduction: 0, bankAccount: "OCBC 002-22345-6", status: "active" },
  { id: "TXXCONS-012", firstName: "Than", middleName: "", lastName: "Soe", department: "Construction", designation: "Technician", company: "TXX Construction Sdn Bhd", normalRate: 22, otRate: 4.13, phSundayRate: 5.5, monthlyAllowance: 1160, housingDeduction: 400, otherDeduction: 400, bankAccount: "DBS 003-33345-6", status: "active" },
  { id: "TXXCONS-028", firstName: "Roy Susmoy", middleName: "", lastName: "Kumar", department: "Construction", designation: "Technician", company: "TXX Construction Sdn Bhd", normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1200, housingDeduction: 400, otherDeduction: 400, bankAccount: "UOB 004-44345-6", status: "active" },
  { id: "SPW-227", firstName: "Ahmed MD", middleName: "", lastName: "Lalon", department: "Construction", designation: "Foreman", company: "SP Construction Pte Ltd", normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1106, housingDeduction: 400, otherDeduction: 400, bankAccount: "DBS 005-55345-6", status: "active" },
  { id: "SPW-198", firstName: "Islam", middleName: "", lastName: "Jahedul", department: "Construction", designation: "Technician", company: "SP Construction Pte Ltd", normalRate: 22, otRate: 4.125, phSundayRate: 5.5, monthlyAllowance: 1200, housingDeduction: 400, otherDeduction: 400, bankAccount: "OCBC 006-66345-6", status: "inactive" },
];

const now = new Date();
const genId = () => `ARR-${Math.floor(10000 + Math.random() * 90000)}`;
const genRollId = () => `ROL-${Math.floor(10000 + Math.random() * 90000)}`;

const SAMPLE_ARREARS: ArrearEntry[] = [
  {
    id: "ARR-10001", employeeId: "TXXCONS-012", head: "generalAllowance", type: "allowance",
    originalAmount: 580, remainingAmount: 580, settledAmount: 0,
    referenceMonth: 1, referenceYear: 2025, createdMonth: 1, createdYear: 2025,
    status: "rolled", reason: "Allowance missed in Feb payroll", remarks: "To be recovered in next cycle",
    rolloverHistory: [
      { id: "ROL-10001", fromMonth: 1, fromYear: 2025, toMonth: 2, toYear: 2025, amountRolled: 580, amountSettled: 0, reason: "insufficient_net", netAtTime: 320.50, processedBy: "Sarah Lee", timestamp: "2025-02-07 09:12" },
      { id: "ROL-10002", fromMonth: 2, fromYear: 2025, toMonth: 3, toYear: 2025, amountRolled: 580, amountSettled: 0, reason: "admin_hold", netAtTime: 290.00, processedBy: "Sarah Lee", timestamp: "2025-03-07 10:45" },
    ],
  },
  {
    id: "ARR-10002", employeeId: "TXXCONS-028", head: "transportAllowance", type: "allowance",
    originalAmount: 200, remainingAmount: 100, settledAmount: 100,
    referenceMonth: 2, referenceYear: 2025, createdMonth: 2, createdYear: 2025,
    status: "rolled", reason: "Partial transport claim", remarks: "SGD 100 settled in Mar",
    rolloverHistory: [
      { id: "ROL-10003", fromMonth: 2, fromYear: 2025, toMonth: 3, toYear: 2025, amountRolled: 200, amountSettled: 100, reason: "partial", netAtTime: 1240.00, processedBy: "Ahmed Khan", timestamp: "2025-03-07 11:00" },
    ],
  },
  {
    id: "ARR-10003", employeeId: "SPW-227", head: "loanDeduction", type: "deduction",
    originalAmount: 450, remainingAmount: 450, settledAmount: 0,
    referenceMonth: 3, referenceYear: 2025, createdMonth: 3, createdYear: 2025,
    status: "pending", reason: "Loan recovery missed in Mar due to low net", remarks: "",
    rolloverHistory: [],
  },
  {
    id: "ARR-10004", employeeId: "SPW-123", head: "performanceAllowance", type: "allowance",
    originalAmount: 300, remainingAmount: 0, settledAmount: 300,
    referenceMonth: 0, referenceYear: 2025, createdMonth: 0, createdYear: 2025,
    status: "settled", reason: "Bonus for Q4 2024 KPI", remarks: "Settled in Feb 2025",
    rolloverHistory: [
      { id: "ROL-10004", fromMonth: 0, fromYear: 2025, toMonth: 1, toYear: 2025, amountRolled: 300, amountSettled: 300, reason: "employee_request", netAtTime: 1850.00, processedBy: "John Tan", timestamp: "2025-02-07 08:30" },
    ],
  },
  {
    id: "ARR-10005", employeeId: "SPW-175", head: "advanceRecovery", type: "deduction",
    originalAmount: 800, remainingAmount: 600, settledAmount: 200,
    referenceMonth: 11, referenceYear: 2024, createdMonth: 11, createdYear: 2024,
    status: "rolled", reason: "Salary advance issued Dec 2024", remarks: "Recover SGD 200/month",
    rolloverHistory: [
      { id: "ROL-10005", fromMonth: 11, fromYear: 2024, toMonth: 0, toYear: 2025, amountRolled: 800, amountSettled: 200, reason: "partial", netAtTime: 1620.00, processedBy: "Sarah Lee", timestamp: "2025-01-07 09:00" },
      { id: "ROL-10006", fromMonth: 0, fromYear: 2025, toMonth: 1, toYear: 2025, amountRolled: 600, amountSettled: 200, reason: "partial", netAtTime: 1580.00, processedBy: "Sarah Lee", timestamp: "2025-02-07 09:00" },
    ],
  },
];

// ─── HELPERS ────────────────────────────────────────────────────────────────────
const fullName = (e: Employee) => [e.firstName, e.middleName, e.lastName].filter(Boolean).join(" ");
const initials = (e: Employee) => `${e.firstName?.[0] || ""}${e.lastName?.[0] || ""}`.toUpperCase();
const monthLabel = (m: number, y: number) => `${MONTHS[m]} ${y}`;
const SGD = (n: number) => `SGD ${n.toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (settled: number, original: number) => original > 0 ? Math.round((settled / original) * 100) : 0;

const AVATAR_COLORS = [
  { bg: "#FEF3C7", color: "#92400E" },
  { bg: "#DBEAFE", color: "#1E40AF" },
  { bg: "#D1FAE5", color: "#065F46" },
  { bg: "#EDE9FE", color: "#5B21B6" },
  { bg: "#FCE7F3", color: "#9D174D" },
  { bg: "#FEF9C3", color: "#713F12" },
];
const getAvatar = (id: string) => AVATAR_COLORS[(id?.charCodeAt(4) || 0) % AVATAR_COLORS.length];

// ─── ICONS ──────────────────────────────────────────────────────────────────────
const Icon = {
  plus: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>,
  close: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  roll: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.51" /></svg>,
  settle: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>,
  history: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
  warn: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  check: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>,
  filter: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>,
  arrow: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
};

// ─── CSS ────────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Libre+Baskerville:wght@400;700&family=Fira+Code:wght@400;500;600;700&display=swap');

  .ad-root {
    --bg:        #FAF8F5;
    --bg2:       #F3F0EB;
    --bg3:       #EAE6DF;
    --border:    rgba(180,165,145,0.55);
    --border2:   rgba(180,165,145,0.30);
    --text:      #1C1A17;
    --text2:     #4A4540;
    --text3:     #8B8178;
    --gold:      #B8860B;
    --gold-l:    #D4A017;
    --gold-bg:   #FFF8E6;
    --green:     #1A7A4A;
    --green-l:   #22A05A;
    --green-bg:  #ECFAF2;
    --blue:      #1A5FA8;
    --blue-bg:   #EBF3FF;
    --red:       #C0392B;
    --red-bg:    #FEF2F2;
    --amber:     #B7691A;
    --amber-bg:  #FFF4E0;
    --purple:    #6B3FA0;
    --purple-bg: #F5EFFF;
    --cyan:      #0B7DA0;
    --cyan-bg:   #E8F7FD;
    --font:      'Nunito', sans-serif;
    --mono:      'Fira Code', monospace;
    --display:   'Libre Baskerville', serif;

    font-family: var(--font);
    background:  var(--bg);
    color:       var(--text);
    display:     flex;
    flex-direction: column;
    height:      calc(100vh - 100px);
    overflow:    hidden;
    border:      1px solid var(--border);
    border-radius: 10px;
    font-size:   13px;
    box-shadow:  0 2px 20px rgba(180,165,145,0.18);
    position:    relative;
  }

  /* TOPBAR */
  .ad-top {
    display: flex; align-items: center; justify-content: space-between;
    padding: 11px 20px;
    background: linear-gradient(135deg,#FFF8EE 0%,#FFF3E0 100%);
    border-bottom: 1px solid var(--border);
    gap: 12px; flex-shrink: 0;
  }
  .ad-brand { display: flex; align-items: center; gap: 8px; }
  .ad-pill {
    background: linear-gradient(135deg,#B8860B,#D4A017);
    color: #FFF8E6; font-weight: 900; font-size: 10px;
    padding: 3px 10px; border-radius: 5px; letter-spacing: 0.8px;
    text-transform: uppercase; box-shadow: 0 2px 6px rgba(184,134,11,0.3);
  }
  .ad-title { font-family: var(--display); font-size: 14px; font-weight: 700; color: var(--text); }
  .ad-stats { display: flex; gap: 0; }
  .ad-stat { display: flex; flex-direction: column; align-items: center; padding: 0 14px; border-right: 1px solid var(--border2); }
  .ad-stat:last-child { border-right: none; padding-right: 0; }
  .ad-stat-n { font-family: var(--mono); font-size: 16px; font-weight: 700; line-height: 1.1; }
  .ad-stat-l { font-size: 8px; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }

  /* BODY */
  .ad-body { display: flex; flex: 1; min-height: 0; overflow: hidden; }

  /* LEFT PANEL — employee list */
  .ad-left {
    width: 270px; border-right: 1px solid var(--border);
    display: flex; flex-direction: column; background: var(--bg2); flex-shrink: 0;
  }
  .ad-left-tools { padding: 10px 12px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }
  .ad-search {
    display: flex; align-items: center; gap: 7px;
    background: #fff; padding: 7px 11px; border-radius: 8px;
    border: 1px solid var(--border); box-shadow: 0 1px 4px rgba(180,165,145,0.12);
  }
  .ad-search:focus-within { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(212,160,23,0.1); }
  .ad-search input { background: none; border: none; color: var(--text); font-size: 12px; width: 100%; outline: none; font-family: var(--font); }
  .ad-left-bar { padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); background: #fff; }
  .ad-left-bar-label { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: var(--text3); }
  .ad-scroll { flex: 1; overflow-y: auto; }

  /* EMP ROW */
  .ad-emp-row {
    display: flex; align-items: center; gap: 9px;
    padding: 10px 12px; cursor: pointer; transition: 0.12s;
    border-bottom: 1px solid var(--border2); position: relative;
  }
  .ad-emp-row:hover { background: #fff; }
  .ad-emp-row.sel { background: var(--gold-bg); }
  .ad-emp-row.sel::before {
    content: ""; position: absolute; left: 0; top: 0; bottom: 0;
    width: 3px; background: var(--gold); border-radius: 0 3px 3px 0;
  }
  .ad-av {
    width: 33px; height: 33px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-weight: 800; font-size: 11px; flex-shrink: 0;
    font-family: var(--display); box-shadow: 0 1px 4px rgba(0,0,0,0.08);
  }
  .ad-rname { font-weight: 700; font-size: 12px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ad-rsub { font-size: 10px; color: var(--text3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; font-family: var(--mono); }
  .ad-badge-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; background: var(--amber); box-shadow: 0 0 5px rgba(183,105,26,0.5); }

  /* RIGHT PANEL */
  .ad-right { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: var(--bg); }
  .ad-right-top {
    padding: 14px 20px; border-bottom: 1px solid var(--border);
    background: linear-gradient(135deg,#FFFDF8 0%,#FFF8EE 100%);
    flex-shrink: 0;
  }
  .ad-emp-hd { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
  .ad-d-av {
    width: 52px; height: 52px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 19px; font-weight: 900; flex-shrink: 0;
    font-family: var(--display); box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  .ad-dname { font-family: var(--display); font-size: 17px; font-weight: 700; color: var(--text); line-height: 1.2; }
  .ad-dsub { font-size: 11px; color: var(--text3); margin-top: 3px; }
  .ad-dbadges { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 6px; }

  /* FILTER TABS */
  .ad-filter-tabs { display: flex; gap: 0; }
  .ad-ftab {
    background: none; border: none; padding: 8px 14px;
    font-size: 11px; font-weight: 700; color: var(--text3);
    cursor: pointer; position: relative; transition: 0.15s;
    font-family: var(--font); letter-spacing: 0.2px;
  }
  .ad-ftab:hover { color: var(--text2); }
  .ad-ftab.on { color: var(--gold); }
  .ad-ftab.on::after {
    content: ""; position: absolute; bottom: -1px; left: 0; right: 0;
    height: 2.5px; background: var(--gold); border-radius: 2px 2px 0 0;
  }
  .ad-ftab-count {
    display: inline-flex; align-items: center; justify-content: center;
    background: var(--bg3); color: var(--text3);
    width: 17px; height: 17px; border-radius: 50%; font-size: 9px; font-weight: 800;
    margin-left: 5px; font-family: var(--mono);
  }
  .ad-ftab.on .ad-ftab-count { background: var(--gold-bg); color: var(--gold); }

  /* CONTENT */
  .ad-content { flex: 1; overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }

  /* ARREAR CARD */
  .arr-card {
    background: #fff; border: 1px solid var(--border);
    border-radius: 12px; overflow: hidden;
    box-shadow: 0 1px 6px rgba(180,165,145,0.1);
    transition: 0.15s;
  }
  .arr-card:hover { box-shadow: 0 4px 16px rgba(180,165,145,0.18); }
  .arr-card-top {
    padding: 13px 16px; display: flex; align-items: flex-start; gap: 12px;
  }
  .arr-icon-box {
    width: 38px; height: 38px; border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; flex-shrink: 0;
  }
  .arr-head { flex: 1; min-width: 0; }
  .arr-head-label { font-weight: 800; font-size: 13px; color: var(--text); }
  .arr-head-meta { font-size: 10px; color: var(--text3); margin-top: 2px; font-family: var(--mono); }
  .arr-amounts { text-align: right; flex-shrink: 0; }
  .arr-original { font-size: 10px; color: var(--text3); }
  .arr-remaining { font-family: var(--mono); font-size: 16px; font-weight: 800; }
  .arr-remaining.allowance { color: var(--green); }
  .arr-remaining.deduction { color: var(--red); }

  /* PROGRESS BAR */
  .arr-progress { padding: 0 16px 12px; }
  .arr-prog-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
  .arr-prog-label { font-size: 10px; color: var(--text3); }
  .arr-prog-pct { font-family: var(--mono); font-size: 10px; font-weight: 700; }
  .arr-prog-bar { height: 5px; background: var(--bg3); border-radius: 99px; overflow: hidden; }
  .arr-prog-fill { height: 100%; border-radius: 99px; transition: width 0.4s; }

  /* ROLLOVER TRAIL */
  .arr-trail { padding: 0 16px 12px; }
  .arr-trail-label { font-size: 9px; font-weight: 800; color: var(--text3); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 7px; }
  .arr-trail-list { display: flex; flex-direction: column; gap: 4px; }
  .arr-trail-item {
    display: flex; align-items: center; gap: 7px;
    background: var(--bg2); border-radius: 7px;
    padding: 6px 10px; font-size: 11px;
  }
  .arr-trail-arrow { color: var(--text3); display: flex; align-items: center; }
  .arr-trail-months { font-family: var(--mono); font-weight: 700; color: var(--text); }
  .arr-trail-reason { color: var(--text3); flex: 1; }
  .arr-trail-amt { font-family: var(--mono); font-size: 10px; }

  /* ACTIONS */
  .arr-actions {
    padding: 10px 16px; border-top: 1px solid var(--border2);
    display: flex; gap: 6px; background: var(--bg2); flex-wrap: wrap;
  }

  /* EMPTY */
  .ad-empty {
    flex: 1; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 40px; color: var(--text3);
  }
  .ad-empty-icon {
    width: 80px; height: 80px; border-radius: 50%;
    background: var(--bg3); display: flex; align-items: center; justify-content: center;
    margin-bottom: 14px; border: 2px dashed var(--border); font-size: 30px;
  }
  .ad-empty-h { font-family: var(--display); font-size: 14px; font-weight: 700; color: var(--text2); margin-bottom: 6px; }
  .ad-empty-s { font-size: 12px; color: var(--text3); text-align: center; max-width: 250px; line-height: 1.7; }

  /* ADD ARREAR MODAL - NEW SECTION */
  .rules-box {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: 10px; padding: 12px 14px; margin-bottom: 14px;
  }
  .rules-title { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: var(--amber); margin-bottom: 8px; display: flex; align-items: center; gap: 5px; }
  .rule-item { display: flex; gap: 7px; font-size: 11px; color: var(--text3); margin-bottom: 5px; line-height: 1.5; }
  .rule-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--amber); flex-shrink: 0; margin-top: 6px; }

  /* ROLLOVER DETAIL */
  .roll-detail {
    background: var(--purple-bg); border: 1px solid rgba(107,63,160,0.2);
    border-radius: 10px; padding: 14px; margin-bottom: 14px;
  }
  .roll-summary { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
  .roll-kv { background: #fff; border-radius: 7px; padding: 8px 10px; }
  .roll-k { font-size: 9px; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 0.6px; }
  .roll-v { font-family: var(--mono); font-size: 13px; font-weight: 700; color: var(--text); margin-top: 2px; }

  /* HISTORY TIMELINE */
  .timeline { display: flex; flex-direction: column; gap: 0; }
  .tl-item { display: flex; gap: 12px; padding-bottom: 16px; position: relative; }
  .tl-item:last-child { padding-bottom: 0; }
  .tl-dot-col { display: flex; flex-direction: column; align-items: center; }
  .tl-dot {
    width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 800; border: 2px solid var(--border);
    background: #fff; z-index: 1;
  }
  .tl-line { width: 2px; background: var(--border2); flex: 1; margin-top: 4px; }
  .tl-item:last-child .tl-line { display: none; }
  .tl-body { flex: 1; padding-top: 4px; }
  .tl-title { font-weight: 700; font-size: 12px; color: var(--text); margin-bottom: 3px; }
  .tl-sub { font-size: 10px; color: var(--text3); margin-bottom: 6px; }
  .tl-detail { background: var(--bg2); border-radius: 8px; padding: 8px 10px; }
  .tl-row { display: flex; justify-content: space-between; font-size: 11px; padding: 3px 0; }
  .tl-row-k { color: var(--text3); }
  .tl-row-v { font-family: var(--mono); font-weight: 700; }

  /* SETTLE PREVIEW */
  .settle-preview {
    background: var(--green-bg); border: 1px solid rgba(34,160,90,0.2);
    border-radius: 10px; padding: 14px; margin-top: 14px;
  }
  .settle-row { display: flex; justify-content: space-between; font-size: 12px; padding: 5px 0; border-bottom: 1px solid rgba(34,160,90,0.15); }
  .settle-row:last-child { border-bottom: none; font-weight: 800; font-size: 13px; }

  /* BADGES */
  .bx { padding: 2px 8px; border-radius: 4px; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
  .bx-active     { background: var(--green-bg); color: var(--green);  border: 1px solid rgba(34,160,90,0.3); }
  .bx-inactive   { background: var(--bg3);      color: var(--text3);  border: 1px solid var(--border); }
  .bx-pending    { background: var(--amber-bg);  color: var(--amber);  border: 1px solid rgba(183,105,26,0.3); }
  .bx-rolled     { background: var(--purple-bg); color: var(--purple); border: 1px solid rgba(107,63,160,0.3); }
  .bx-settled    { background: var(--green-bg);  color: var(--green);  border: 1px solid rgba(34,160,90,0.3); }
  .bx-processing { background: var(--blue-bg);   color: var(--blue);   border: 1px solid rgba(43,114,200,0.25); }
  .bx-allow      { background: var(--green-bg);  color: var(--green);  border: 1px solid rgba(34,160,90,0.2); }
  .bx-ded        { background: var(--red-bg);    color: var(--red);    border: 1px solid rgba(192,57,43,0.2); }
  .bx-mono       { padding: 2px 7px; border-radius: 4px; background: var(--bg3); border: 1px solid var(--border); font-size: 10px; font-family: var(--mono); color: var(--text3); }

  /* FORM */
  .fw { display: flex; flex-direction: column; gap: 16px; }
  .fs { display: flex; flex-direction: column; gap: 10px; }
  .fs-lbl { font-size: 10px; font-weight: 900; color: var(--gold); text-transform: uppercase; letter-spacing: 1px; border-bottom: 1.5px solid var(--border); padding-bottom: 7px; }
  .fg2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .fg3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
  .fgrp { display: flex; flex-direction: column; gap: 4px; }
  .fgrp label { font-size: 10px; font-weight: 700; color: var(--text3); }
  .fgrp input, .fgrp select, .fgrp textarea {
    padding: 8px 10px; border-radius: 8px; border: 1px solid var(--border);
    background: #fff; color: var(--text); font-size: 12.5px; font-family: var(--font); transition: 0.15s;
  }
  .fgrp input:focus, .fgrp select:focus { border-color: var(--gold); outline: none; box-shadow: 0 0 0 3px rgba(212,160,23,0.12); }

  /* BUTTONS */
  .btn {
    padding: 7px 13px; border-radius: 7px; font-size: 11px; font-weight: 700;
    cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
    transition: 0.15s; border: 1px solid var(--border);
    background: #fff; color: var(--text); font-family: var(--font); white-space: nowrap;
  }
  .btn:hover { background: var(--bg3); }
  .btn.p { background: linear-gradient(135deg,#B8860B,#D4A017); color: #FFF8E6; border-color: var(--gold); box-shadow: 0 2px 8px rgba(184,134,11,0.3); }
  .btn.p:hover { filter: brightness(1.07); }
  .btn.d { color: var(--red); border-color: rgba(192,57,43,0.25); background: var(--red-bg); }
  .btn.g { color: var(--green); border-color: rgba(34,160,90,0.25); background: var(--green-bg); }
  .btn.v { color: var(--purple); border-color: rgba(107,63,160,0.25); background: var(--purple-bg); }
  .btn.c { color: var(--cyan); border-color: rgba(11,125,160,0.25); background: var(--cyan-bg); }
  .btn.sm { padding: 5px 10px; font-size: 10px; border-radius: 6px; }
  .ibtn { background: none; border: none; cursor: pointer; color: var(--text3); display: inline-flex; align-items: center; padding: 5px; border-radius: 5px; transition: 0.12s; }
  .ibtn:hover { background: var(--bg3); color: var(--text); }

  /* MODAL */
  .mbg { position: absolute; inset: 0; background: rgba(28,26,23,0.45); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 20px; }
  .modal { background: #fff; border-radius: 14px; width: 100%; max-width: 600px; max-height: 88vh; display: flex; flex-direction: column; box-shadow: 0 24px 64px rgba(28,26,23,0.2); border: 1px solid var(--border); animation: mIn 0.25s cubic-bezier(0.34,1.1,0.64,1); }
  .modal.sm { max-width: 460px; }
  .modal.lg { max-width: 700px; }
  @keyframes mIn { from { transform: translateY(14px) scale(0.97); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
  .mhd { padding: 14px 18px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; background: linear-gradient(135deg,#FFFDF8 0%,#FFF8EE 100%); }
  .mt { font-family: var(--display); font-size: 15px; font-weight: 700; color: var(--text); }
  .ms { font-size: 11px; color: var(--text3); margin-top: 2px; }
  .mb { padding: 16px 18px; overflow-y: auto; flex: 1; }
  .mf { padding: 11px 18px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 7px; flex-shrink: 0; }

  /* TOAST */
  .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: #1C1A17; color: #FAF8F5; padding: 10px 16px; border-radius: 10px; display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 12px; z-index: 1000; box-shadow: 0 12px 32px rgba(28,26,23,0.3); animation: tIn 0.3s; border: 1px solid rgba(255,255,255,0.08); }
  @keyframes tIn { from { transform: translate(-50%,14px); opacity: 0; } to { transform: translate(-50%,0); opacity: 1; } }
  .toast.success { border-left: 3px solid var(--green); }
  .toast.danger  { border-left: 3px solid var(--red); }
  .toast.warn    { border-left: 3px solid var(--amber); }

  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--text3); }
`;

// ─── COMPONENT ──────────────────────────────────────────────────────────────────
export default function ArrearRollover() {
  const [arrears, setArrears] = useState<ArrearEntry[]>(SAMPLE_ARREARS);
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedArrearId, setSelectedArrearId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  // Add Arrear form
  const [addForm, setAddForm] = useState({
    head: "" as ArrearHead | "",
    amount: 0,
    referenceMonth: now.getMonth(),
    referenceYear: now.getFullYear(),
    reason: "",
    remarks: "",
  });

  // Rollover form
  const [rollForm, setRollForm] = useState({
    reason: "insufficient_net" as RolloverReason,
    toMonth: now.getMonth(),
    toYear: now.getFullYear(),
    settlePartial: 0,
    netAtTime: 0,
    processedBy: "Sarah Lee",
  });

  // Settle form
  const [settleForm, setSettleForm] = useState({ amount: 0, remarks: "" });

  const notify = useCallback((msg: string, type: Toast["type"] = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const selectedEmp = SAMPLE_EMPLOYEES.find(e => e.id === selectedEmpId);
  const selectedArrear = arrears.find(a => a.id === selectedArrearId);

  const filteredEmps = useMemo(() => SAMPLE_EMPLOYEES.filter(e => {
    const q = search.toLowerCase();
    return !q || fullName(e).toLowerCase().includes(q) || e.id.toLowerCase().includes(q);
  }), [search]);

  // Arrears for selected employee, filtered by tab
  const empArrears = useMemo(() => {
    if (!selectedEmpId) return [];
    return arrears
      .filter(a => a.employeeId === selectedEmpId && (filterTab === "all" || a.status === filterTab))
      .sort((a, b) => b.referenceYear - a.referenceYear || b.referenceMonth - a.referenceMonth);
  }, [arrears, selectedEmpId, filterTab]);

  // Count by status for selected emp
  const counts = useMemo(() => {
    const all = arrears.filter(a => a.employeeId === selectedEmpId);
    return {
      all: all.length,
      pending: all.filter(a => a.status === "pending").length,
      rolled: all.filter(a => a.status === "rolled").length,
      settled: all.filter(a => a.status === "settled").length,
    };
  }, [arrears, selectedEmpId]);

  // Global stats
  const globalStats = useMemo(() => ({
    totalPending: arrears.filter(a => a.status === "pending").length,
    totalRolled: arrears.filter(a => a.status === "rolled").length,
    totalSettled: arrears.filter(a => a.status === "settled").length,
    totalAmount: arrears.filter(a => a.status !== "settled").reduce((s, a) => s + a.remainingAmount, 0),
  }), [arrears]);

  // ── ARREAR RULES ENGINE ──────────────────────────────────────────────────────
  // Rule 1: Create new arrear
  const doCreateArrear = () => {
    if (!selectedEmpId || !addForm.head || addForm.amount <= 0) return;
    const meta = HEAD_META[addForm.head];
    const entry: ArrearEntry = {
      id: genId(),
      employeeId: selectedEmpId,
      head: addForm.head,
      type: meta.type,
      originalAmount: addForm.amount,
      remainingAmount: addForm.amount,
      settledAmount: 0,
      referenceMonth: addForm.referenceMonth,
      referenceYear: addForm.referenceYear,
      createdMonth: now.getMonth(),
      createdYear: now.getFullYear(),
      status: "pending",
      reason: addForm.reason,
      remarks: addForm.remarks,
      rolloverHistory: [],
    };
    setArrears(p => [...p, entry]);
    setModal(null);
    setAddForm({ head: "", amount: 0, referenceMonth: now.getMonth(), referenceYear: now.getFullYear(), reason: "", remarks: "" });
    notify(`Arrear created — ${meta.label} ${SGD(addForm.amount)}`);
  };

  // Rule 2: Roll arrear to next month (with optional partial settlement)
  const doRollover = () => {
    if (!selectedArrear) return;

    // Validate: partial settle cannot exceed remaining
    if (rollForm.settlePartial > selectedArrear.remainingAmount) {
      notify("Partial settlement cannot exceed remaining amount", "danger");
      return;
    }

    // Validate: cannot roll into a month earlier than reference
    const refDate = new Date(selectedArrear.referenceYear, selectedArrear.referenceMonth, 1);
    const toDate = new Date(rollForm.toYear, rollForm.toMonth, 1);
    if (toDate <= refDate) {
      notify("Rollover target month must be after the reference month", "warn");
      return;
    }

    const newRemaining = selectedArrear.remainingAmount - rollForm.settlePartial;
    const newSettled = selectedArrear.settledAmount + rollForm.settlePartial;

    const rollRecord: RolloverRecord = {
      id: genRollId(),
      fromMonth: selectedArrear.referenceMonth,
      fromYear: selectedArrear.referenceYear,
      toMonth: rollForm.toMonth,
      toYear: rollForm.toYear,
      amountRolled: newRemaining,
      amountSettled: rollForm.settlePartial,
      reason: rollForm.reason,
      netAtTime: rollForm.netAtTime,
      processedBy: rollForm.processedBy,
      timestamp: new Date().toLocaleString("en-SG"),
    };

    setArrears(p => p.map(a => a.id === selectedArrear.id ? {
      ...a,
      remainingAmount: newRemaining,
      settledAmount: newSettled,
      referenceMonth: rollForm.toMonth,
      referenceYear: rollForm.toYear,
      status: newRemaining <= 0 ? "settled" : "rolled",
      rolloverHistory: [...a.rolloverHistory, rollRecord],
    } : a));

    setModal(null);
    notify(newRemaining <= 0
      ? `Arrear fully settled after rollover`
      : `Rolled to ${monthLabel(rollForm.toMonth, rollForm.toYear)} · ${SGD(newRemaining)} remaining`
    );
  };

  // Rule 3: Settle arrear (full or partial)
  const doSettle = () => {
    if (!selectedArrear) return;
    if (settleForm.amount <= 0 || settleForm.amount > selectedArrear.remainingAmount) {
      notify("Settlement amount must be between 0 and remaining amount", "danger");
      return;
    }
    const newRemaining = +(selectedArrear.remainingAmount - settleForm.amount).toFixed(2);
    const isFullySettled = newRemaining <= 0;

    setArrears(p => p.map(a => a.id === selectedArrear.id ? {
      ...a,
      remainingAmount: newRemaining,
      settledAmount: +(a.settledAmount + settleForm.amount).toFixed(2),
      status: isFullySettled ? "settled" : "rolled",
      remarks: settleForm.remarks || a.remarks,
    } : a));

    setModal(null);
    notify(isFullySettled ? `Arrear fully settled — ${SGD(settleForm.amount)}` : `Partial settlement — ${SGD(settleForm.amount)} · ${SGD(newRemaining)} remaining`);
  };

  // ── RENDER ARREAR CARD ───────────────────────────────────────────────────────
  const renderArrearCard = (a: ArrearEntry) => {
    const meta = HEAD_META[a.head];
    const progress = pct(a.settledAmount, a.originalAmount);
    const rollCount = a.rolloverHistory.length;

    return (
      <div className="arr-card" key={a.id}>
        <div className="arr-card-top">
          <div className="arr-icon-box" style={{
            background: a.type === "allowance" ? "#ECFAF2" : "#FEF2F2",
          }}>
            {meta.icon}
          </div>
          <div className="arr-head">
            <div className="arr-head-label">{meta.label}</div>
            <div className="arr-head-meta">
              Ref: {monthLabel(a.referenceMonth, a.referenceYear)} · {a.id}
              {rollCount > 0 && <span style={{ marginLeft: 6, color: "var(--purple)", fontWeight: 700 }}>↻ {rollCount}× rolled</span>}
            </div>
            <div style={{ display: "flex", gap: 5, marginTop: 5, flexWrap: "wrap" }}>
              <span className={`bx bx-${a.status}`}>{a.status}</span>
              <span className={`bx ${a.type === "allowance" ? "bx-allow" : "bx-ded"}`}>{a.type}</span>
              {a.reason && <span className="bx-mono" style={{ fontSize: 9 }}>{a.reason.slice(0, 30)}{a.reason.length > 30 ? "…" : ""}</span>}
            </div>
          </div>
          <div className="arr-amounts">
            <div className="arr-original" style={{ textAlign: "right" }}>Original: {SGD(a.originalAmount)}</div>
            <div className={`arr-remaining ${a.type}`}>
              {a.type === "allowance" ? "+" : "−"}{SGD(a.remainingAmount)}
            </div>
            {a.settledAmount > 0 && (
              <div style={{ fontSize: 10, color: "var(--green)", textAlign: "right", marginTop: 2, fontFamily: "var(--mono)" }}>
                ✓ {SGD(a.settledAmount)} settled
              </div>
            )}
          </div>
        </div>

        {/* Progress */}
        {a.originalAmount > 0 && (
          <div className="arr-progress">
            <div className="arr-prog-row">
              <div className="arr-prog-label">Settlement progress</div>
              <div className="arr-prog-pct" style={{ color: progress === 100 ? "var(--green)" : "var(--amber)" }}>{progress}%</div>
            </div>
            <div className="arr-prog-bar">
              <div className="arr-prog-fill" style={{
                width: `${progress}%`,
                background: progress === 100
                  ? "linear-gradient(90deg,#22A05A,#1A7A4A)"
                  : "linear-gradient(90deg,#D4A017,#B8860B)"
              }} />
            </div>
          </div>
        )}

        {/* Rollover Trail (compact) */}
        {a.rolloverHistory.length > 0 && (
          <div className="arr-trail">
            <div className="arr-trail-label">Rollover Trail ({a.rolloverHistory.length})</div>
            <div className="arr-trail-list">
              {a.rolloverHistory.slice(-2).map((r, i) => (
                <div className="arr-trail-item" key={r.id}>
                  <span className="arr-trail-months" style={{ color: "var(--text3)", fontSize: 10 }}>
                    {monthLabel(r.fromMonth, r.fromYear)}
                  </span>
                  <span className="arr-trail-arrow">{Icon.arrow}</span>
                  <span className="arr-trail-months">{monthLabel(r.toMonth, r.toYear)}</span>
                  <span className="arr-trail-reason">{ROLLOVER_REASONS.find(x => x.value === r.reason)?.label || r.reason}</span>
                  {r.amountSettled > 0 && (
                    <span className="arr-trail-amt" style={{ color: "var(--green)" }}>+{SGD(r.amountSettled)}</span>
                  )}
                </div>
              ))}
              {a.rolloverHistory.length > 2 && (
                <div style={{ fontSize: 10, color: "var(--text3)", paddingLeft: 4 }}>
                  + {a.rolloverHistory.length - 2} more — view full history
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        {a.status !== "settled" && (
          <div className="arr-actions">
            <button className="btn v sm" onClick={() => { setSelectedArrearId(a.id); setRollForm(p => ({ ...p, toMonth: (a.referenceMonth + 1) % 12, toYear: a.referenceMonth === 11 ? a.referenceYear + 1 : a.referenceYear, settlePartial: 0, netAtTime: 0 })); setModal("rollover"); }}>
              {Icon.roll} Rollover
            </button>
            <button className="btn g sm" onClick={() => { setSelectedArrearId(a.id); setSettleForm({ amount: a.remainingAmount, remarks: "" }); setModal("settle"); }}>
              {Icon.settle} Settle
            </button>
            <button className="btn c sm" onClick={() => { setSelectedArrearId(a.id); setModal("history"); }}>
              {Icon.history} History
            </button>
          </div>
        )}
        {a.status === "settled" && (
          <div className="arr-actions">
            <button className="btn sm" style={{ opacity: 0.6, cursor: "default" }}>{Icon.check} Fully Settled</button>
            <button className="btn c sm" onClick={() => { setSelectedArrearId(a.id); setModal("history"); }}>
              {Icon.history} History
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{CSS}</style>
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" ? Icon.check : Icon.warn}
          {toast.msg}
        </div>
      )}

      <div className="ad-root">
        {/* TOPBAR */}
        <div className="ad-top">
          <div className="ad-brand">
            <div className="ad-pill">ARREARS</div>
            <div className="ad-title">Arrear & Rollover Management</div>
          </div>
          <div className="ad-stats">
            <div className="ad-stat">
              <div className="ad-stat-n" style={{ color: "var(--amber)" }}>{globalStats.totalPending}</div>
              <div className="ad-stat-l">Pending</div>
            </div>
            <div className="ad-stat">
              <div className="ad-stat-n" style={{ color: "var(--purple)" }}>{globalStats.totalRolled}</div>
              <div className="ad-stat-l">Rolled</div>
            </div>
            <div className="ad-stat">
              <div className="ad-stat-n" style={{ color: "var(--green)" }}>{globalStats.totalSettled}</div>
              <div className="ad-stat-l">Settled</div>
            </div>
            <div className="ad-stat">
              <div className="ad-stat-n" style={{ color: "var(--red)", fontSize: 13 }}>
                {globalStats.totalAmount.toLocaleString("en-SG", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </div>
              <div className="ad-stat-l">SGD Outstanding</div>
            </div>
          </div>
        </div>

        <div className="ad-body">
          {/* LEFT — Employee List */}
          <div className="ad-left">
            <div className="ad-left-tools">
              <div className="ad-search">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                <input placeholder="Search employee…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="ad-left-bar">
              <div className="ad-left-bar-label">Employees</div>
              <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--text3)" }}>{filteredEmps.length} records</span>
            </div>
            <div className="ad-scroll">
              {filteredEmps.map(emp => {
                const av = getAvatar(emp.id);
                const empArrCount = arrears.filter(a => a.employeeId === emp.id && a.status !== "settled").length;
                return (
                  <div
                    key={emp.id}
                    className={`ad-emp-row${selectedEmpId === emp.id ? " sel" : ""}`}
                    onClick={() => { setSelectedEmpId(emp.id); setFilterTab("all"); }}
                  >
                    <div className="ad-av" style={{ background: av.bg, color: av.color }}>{initials(emp)}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="ad-rname">{fullName(emp)}</div>
                      <div className="ad-rsub">{emp.id} · {emp.designation}</div>
                    </div>
                    {empArrCount > 0 && (
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <span style={{ fontFamily: "var(--mono)", fontSize: 10, fontWeight: 800, color: "var(--amber)" }}>{empArrCount}</span>
                        <div className="ad-badge-dot" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT — Arrear Detail */}
          <div className="ad-right">
            {!selectedEmp ? (
              <div className="ad-empty">
                <div className="ad-empty-icon">↻</div>
                <div className="ad-empty-h">Select an Employee</div>
                <div className="ad-empty-s">View, create, roll, and settle arrear entries for allowances and deductions.</div>
              </div>
            ) : (
              <>
                {/* Employee Header */}
                <div className="ad-right-top">
                  <div className="ad-emp-hd">
                    <div className="ad-d-av" style={{ background: getAvatar(selectedEmp.id).bg, color: getAvatar(selectedEmp.id).color }}>
                      {initials(selectedEmp)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="ad-dname">{fullName(selectedEmp)}</div>
                      <div className="ad-dsub">{selectedEmp.designation} · {selectedEmp.department} · {selectedEmp.company}</div>
                      <div className="ad-dbadges">
                        <span className={`bx bx-${selectedEmp.status}`}>{selectedEmp.status}</span>
                        <span className="bx-mono">{selectedEmp.id}</span>
                        <span className="bx-mono">{selectedEmp.bankAccount}</span>
                        {counts.pending > 0 && <span className="bx bx-pending">{counts.pending} pending</span>}
                        {counts.rolled > 0 && <span className="bx bx-rolled">{counts.rolled} rolled</span>}
                      </div>
                    </div>
                    <button className="btn p sm" onClick={() => {
                      setAddForm({ head: "", amount: 0, referenceMonth: now.getMonth(), referenceYear: now.getFullYear(), reason: "", remarks: "" });
                      setModal("addArrear");
                    }}>
                      {Icon.plus} New Arrear
                    </button>
                  </div>

                  {/* Filter Tabs */}
                  <div className="ad-filter-tabs">
                    {(["all", "pending", "rolled", "settled"] as FilterTab[]).map(t => (
                      <button key={t} className={`ad-ftab${filterTab === t ? " on" : ""}`} onClick={() => setFilterTab(t)}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                        <span className="ad-ftab-count">{counts[t]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Arrear List */}
                <div className="ad-content">
                  {empArrears.length === 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 20px", color: "var(--text3)" }}>
                      <div style={{ fontSize: 28, marginBottom: 10 }}>📭</div>
                      <div style={{ fontWeight: 700, color: "var(--text2)", marginBottom: 4 }}>No arrear records</div>
                      <div style={{ fontSize: 12, textAlign: "center" }}>
                        {filterTab !== "all" ? `No ${filterTab} entries. Try "All" tab.` : "Create a new arrear entry for this employee."}
                      </div>
                    </div>
                  ) : (
                    empArrears.map(renderArrearCard)
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── ADD ARREAR MODAL ── */}
      {modal === "addArrear" && selectedEmp && (
        <div className="mbg" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="mhd">
              <div>
                <div className="mt">New Arrear Entry</div>
                <div className="ms">{fullName(selectedEmp)} · {selectedEmp.id}</div>
              </div>
              <button className="ibtn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="mb">
              <div className="rules-box">
                <div className="rules-title">{Icon.warn} Arrear Rules (Singapore MOM)</div>
                <div className="rule-item"><div className="rule-dot" /><span>Allowance arrears must be paid in the next payroll cycle to comply with MOM salary payment timelines.</span></div>
                <div className="rule-item"><div className="rule-dot" /><span>Deduction arrears may be rolled forward but cannot exceed employee's net pay in a single month.</span></div>
                <div className="rule-item"><div className="rule-dot" /><span>Loan / advance recovery: maximum 25% of gross salary per MOM guidelines.</span></div>
                <div className="rule-item"><div className="rule-dot" /><span>All arrears must reference the original payroll month for audit traceability.</span></div>
              </div>
              <div className="fw">
                <div className="fs">
                  <div className="fs-lbl">Arrear Details</div>
                  <div className="fg2">
                    <div className="fgrp">
                      <label>Allowance / Deduction Head *</label>
                      <select value={addForm.head} onChange={e => setAddForm(p => ({ ...p, head: e.target.value as ArrearHead }))}>
                        <option value="">— select —</option>
                        <optgroup label="Allowances">
                          {(Object.entries(HEAD_META) as [ArrearHead, typeof HEAD_META[ArrearHead]][])
                            .filter(([, m]) => m.type === "allowance")
                            .map(([k, m]) => <option key={k} value={k}>{m.icon} {m.label}</option>)}
                        </optgroup>
                        <optgroup label="Deductions">
                          {(Object.entries(HEAD_META) as [ArrearHead, typeof HEAD_META[ArrearHead]][])
                            .filter(([, m]) => m.type === "deduction")
                            .map(([k, m]) => <option key={k} value={k}>{m.icon} {m.label}</option>)}
                        </optgroup>
                      </select>
                    </div>
                    <div className="fgrp">
                      <label>Amount (SGD) *</label>
                      <input type="number" value={addForm.amount} min={0} onChange={e => setAddForm(p => ({ ...p, amount: +e.target.value }))} placeholder="0.00" />
                    </div>
                  </div>
                  <div className="fg2">
                    <div className="fgrp">
                      <label>Reference Month *</label>
                      <select value={addForm.referenceMonth} onChange={e => setAddForm(p => ({ ...p, referenceMonth: +e.target.value }))}>
                        {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                      </select>
                    </div>
                    <div className="fgrp">
                      <label>Reference Year *</label>
                      <input type="number" value={addForm.referenceYear} onChange={e => setAddForm(p => ({ ...p, referenceYear: +e.target.value }))} />
                    </div>
                  </div>
                  <div className="fgrp">
                    <label>Reason</label>
                    <input type="text" value={addForm.reason} onChange={e => setAddForm(p => ({ ...p, reason: e.target.value }))} placeholder="e.g. Missed in payroll, disputed, advance" />
                  </div>
                  <div className="fgrp">
                    <label>Remarks</label>
                    <input type="text" value={addForm.remarks} onChange={e => setAddForm(p => ({ ...p, remarks: e.target.value }))} placeholder="Internal notes" />
                  </div>
                </div>
              </div>
            </div>
            <div className="mf">
              <button className="btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn p" onClick={doCreateArrear} disabled={!addForm.head || addForm.amount <= 0}>
                {Icon.plus} Create Arrear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ROLLOVER MODAL ── */}
      {modal === "rollover" && selectedArrear && (
        <div className="mbg" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="mhd">
              <div>
                <div className="mt">Roll Arrear to Next Month</div>
                <div className="ms">{HEAD_META[selectedArrear.head].label} · {selectedArrear.id}</div>
              </div>
              <button className="ibtn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="mb">
              {/* Summary */}
              <div className="roll-detail">
                <div style={{ fontWeight: 800, fontSize: 12, color: "var(--purple)", marginBottom: 2 }}>Arrear Summary</div>
                <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 8 }}>
                  Currently due: {monthLabel(selectedArrear.referenceMonth, selectedArrear.referenceYear)} · {selectedArrear.rolloverHistory.length} prior rolls
                </div>
                <div className="roll-summary">
                  <div className="roll-kv"><div className="roll-k">Original Amount</div><div className="roll-v">{SGD(selectedArrear.originalAmount)}</div></div>
                  <div className="roll-kv"><div className="roll-k">Remaining</div><div className="roll-v" style={{ color: "var(--amber)" }}>{SGD(selectedArrear.remainingAmount)}</div></div>
                  <div className="roll-kv"><div className="roll-k">Already Settled</div><div className="roll-v" style={{ color: "var(--green)" }}>{SGD(selectedArrear.settledAmount)}</div></div>
                  <div className="roll-kv"><div className="roll-k">Head Type</div><div className="roll-v" style={{ color: selectedArrear.type === "allowance" ? "var(--green)" : "var(--red)" }}>{selectedArrear.type}</div></div>
                </div>
              </div>

              <div className="fw">
                <div className="fs">
                  <div className="fs-lbl">Rollover Configuration</div>
                  <div className="fg2">
                    <div className="fgrp">
                      <label>Roll to Month *</label>
                      <select value={rollForm.toMonth} onChange={e => setRollForm(p => ({ ...p, toMonth: +e.target.value }))}>
                        {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                      </select>
                    </div>
                    <div className="fgrp">
                      <label>Roll to Year *</label>
                      <input type="number" value={rollForm.toYear} onChange={e => setRollForm(p => ({ ...p, toYear: +e.target.value }))} />
                    </div>
                  </div>
                  <div className="fg2">
                    <div className="fgrp">
                      <label>Rollover Reason *</label>
                      <select value={rollForm.reason} onChange={e => setRollForm(p => ({ ...p, reason: e.target.value as RolloverReason }))}>
                        {ROLLOVER_REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    </div>
                    <div className="fgrp">
                      <label>Employee Net at Time of Roll (SGD)</label>
                      <input type="number" value={rollForm.netAtTime} min={0} onChange={e => setRollForm(p => ({ ...p, netAtTime: +e.target.value }))} placeholder="0.00" />
                    </div>
                  </div>
                  <div className="fgrp">
                    <label>Partial Settle Now (SGD) — 0 = no partial settlement</label>
                    <input
                      type="number" value={rollForm.settlePartial} min={0} max={selectedArrear.remainingAmount}
                      onChange={e => setRollForm(p => ({ ...p, settlePartial: Math.min(+e.target.value, selectedArrear.remainingAmount) }))}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="fgrp">
                    <label>Processed By</label>
                    <input type="text" value={rollForm.processedBy} onChange={e => setRollForm(p => ({ ...p, processedBy: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Rollover Preview */}
              <div className="settle-preview" style={{ background: "var(--purple-bg)", border: "1px solid rgba(107,63,160,0.2)" }}>
                <div style={{ fontWeight: 800, fontSize: 11, color: "var(--purple)", marginBottom: 8 }}>Rollover Preview</div>
                <div className="settle-row">
                  <span style={{ color: "var(--text2)" }}>Current Remaining</span>
                  <span style={{ fontFamily: "var(--mono)", fontWeight: 700 }}>{SGD(selectedArrear.remainingAmount)}</span>
                </div>
                <div className="settle-row">
                  <span style={{ color: "var(--text2)" }}>Settling Now (partial)</span>
                  <span style={{ fontFamily: "var(--mono)", fontWeight: 700, color: "var(--green)" }}>−{SGD(rollForm.settlePartial)}</span>
                </div>
                <div className="settle-row">
                  <span style={{ color: "var(--text2)" }}>Rolled to {monthLabel(rollForm.toMonth, rollForm.toYear)}</span>
                  <span style={{ fontFamily: "var(--mono)", fontWeight: 800, color: "var(--purple)" }}>{SGD(selectedArrear.remainingAmount - rollForm.settlePartial)}</span>
                </div>
              </div>
            </div>
            <div className="mf">
              <button className="btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn v" onClick={doRollover}>{Icon.roll} Confirm Rollover</button>
            </div>
          </div>
        </div>
      )}

      {/* ── SETTLE MODAL ── */}
      {modal === "settle" && selectedArrear && (
        <div className="mbg" onClick={() => setModal(null)}>
          <div className="modal sm" onClick={e => e.stopPropagation()}>
            <div className="mhd">
              <div>
                <div className="mt">Settle Arrear</div>
                <div className="ms">{HEAD_META[selectedArrear.head].label} · {SGD(selectedArrear.remainingAmount)} remaining</div>
              </div>
              <button className="ibtn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="mb">
              <div className="rules-box">
                <div className="rules-title">{Icon.warn} Settlement Rules</div>
                <div className="rule-item"><div className="rule-dot" /><span>Full settlement marks the arrear as <strong>settled</strong> permanently.</span></div>
                <div className="rule-item"><div className="rule-dot" /><span>Partial settlement keeps status as <strong>rolled</strong> with reduced remaining.</span></div>
                <div className="rule-item"><div className="rule-dot" /><span>Settlement amount cannot exceed remaining balance.</span></div>
              </div>
              <div className="fw">
                <div className="fs">
                  <div className="fs-lbl">Settlement Amount</div>
                  <div className="fgrp">
                    <label>Amount to Settle (SGD) *</label>
                    <input
                      type="number" value={settleForm.amount} min={0} max={selectedArrear.remainingAmount}
                      onChange={e => setSettleForm(p => ({ ...p, amount: Math.min(+e.target.value, selectedArrear.remainingAmount) }))}
                      placeholder="0.00"
                    />
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn sm" onClick={() => setSettleForm(p => ({ ...p, amount: selectedArrear.remainingAmount }))}>
                      Set Full ({SGD(selectedArrear.remainingAmount)})
                    </button>
                    <button className="btn sm" onClick={() => setSettleForm(p => ({ ...p, amount: +(selectedArrear.remainingAmount / 2).toFixed(2) }))}>
                      Set Half
                    </button>
                  </div>
                  <div className="fgrp">
                    <label>Remarks</label>
                    <input type="text" value={settleForm.remarks} onChange={e => setSettleForm(p => ({ ...p, remarks: e.target.value }))} placeholder="e.g. Settled via May 2025 payroll" />
                  </div>
                </div>
              </div>

              <div className="settle-preview">
                <div style={{ fontWeight: 800, fontSize: 11, color: "var(--green)", marginBottom: 8 }}>Settlement Preview</div>
                <div className="settle-row">
                  <span style={{ color: "var(--text2)" }}>Remaining before</span>
                  <span style={{ fontFamily: "var(--mono)", fontWeight: 700 }}>{SGD(selectedArrear.remainingAmount)}</span>
                </div>
                <div className="settle-row">
                  <span style={{ color: "var(--text2)" }}>Settling now</span>
                  <span style={{ fontFamily: "var(--mono)", fontWeight: 700, color: "var(--green)" }}>{SGD(settleForm.amount)}</span>
                </div>
                <div className="settle-row">
                  <span>Remaining after</span>
                  <span style={{ fontFamily: "var(--mono)", color: +(selectedArrear.remainingAmount - settleForm.amount).toFixed(2) <= 0 ? "var(--green)" : "var(--amber)" }}>
                    {SGD(Math.max(0, +(selectedArrear.remainingAmount - settleForm.amount).toFixed(2)))}
                    {+(selectedArrear.remainingAmount - settleForm.amount).toFixed(2) <= 0 && " ✓ Fully Settled"}
                  </span>
                </div>
              </div>
            </div>
            <div className="mf">
              <button className="btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn g" onClick={doSettle} disabled={settleForm.amount <= 0}>
                {Icon.settle} Confirm Settlement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── HISTORY MODAL ── */}
      {modal === "history" && selectedArrear && (
        <div className="mbg" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="mhd">
              <div>
                <div className="mt">Rollover History</div>
                <div className="ms">{HEAD_META[selectedArrear.head].label} · {selectedArrear.id}</div>
              </div>
              <button className="ibtn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="mb">
              {/* Arrear summary strip */}
              <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
                {[
                  ["Original", SGD(selectedArrear.originalAmount), "var(--text)"],
                  ["Settled", SGD(selectedArrear.settledAmount), "var(--green)"],
                  ["Remaining", SGD(selectedArrear.remainingAmount), "var(--amber)"],
                  ["Status", selectedArrear.status, selectedArrear.status === "settled" ? "var(--green)" : "var(--purple)"],
                ].map(([k, v, c]) => (
                  <div key={k as string} style={{ background: "var(--bg2)", borderRadius: 8, padding: "8px 12px", border: "1px solid var(--border)", flex: 1, minWidth: 100 }}>
                    <div style={{ fontSize: 9, fontWeight: 700, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 3 }}>{k}</div>
                    <div style={{ fontFamily: "var(--mono)", fontWeight: 800, fontSize: 13, color: c as string }}>{v}</div>
                  </div>
                ))}
              </div>

              {selectedArrear.rolloverHistory.length === 0 ? (
                <div style={{ textAlign: "center", padding: "24px", color: "var(--text3)", fontSize: 12 }}>
                  No rollover history — arrear is still in original period.
                </div>
              ) : (
                <div className="timeline">
                  {/* Creation event */}
                  <div className="tl-item">
                    <div className="tl-dot-col">
                      <div className="tl-dot" style={{ background: "var(--gold-bg)", color: "var(--gold)", borderColor: "var(--gold)" }}>✦</div>
                      <div className="tl-line" />
                    </div>
                    <div className="tl-body">
                      <div className="tl-title">Arrear Created — {monthLabel(selectedArrear.createdMonth, selectedArrear.createdYear)}</div>
                      <div className="tl-sub">{selectedArrear.reason || "No reason provided"}</div>
                      <div className="tl-detail">
                        <div className="tl-row">
                          <span className="tl-row-k">Original Amount</span>
                          <span className="tl-row-v">{SGD(selectedArrear.originalAmount)}</span>
                        </div>
                        <div className="tl-row">
                          <span className="tl-row-k">Reference Month</span>
                          <span className="tl-row-v">{monthLabel(selectedArrear.referenceMonth, selectedArrear.referenceYear)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rollover events */}
                  {selectedArrear.rolloverHistory.map((r, i) => {
                    const isLast = i === selectedArrear.rolloverHistory.length - 1;
                    const isSettled = r.amountRolled <= 0;
                    return (
                      <div className="tl-item" key={r.id}>
                        <div className="tl-dot-col">
                          <div className="tl-dot" style={{
                            background: isSettled ? "var(--green-bg)" : "var(--purple-bg)",
                            color: isSettled ? "var(--green)" : "var(--purple)",
                            borderColor: isSettled ? "var(--green)" : "var(--purple)",
                          }}>
                            {isSettled ? "✓" : `${i + 1}`}
                          </div>
                          {!isLast && <div className="tl-line" />}
                        </div>
                        <div className="tl-body">
                          <div className="tl-title">
                            Rolled: {monthLabel(r.fromMonth, r.fromYear)} → {monthLabel(r.toMonth, r.toYear)}
                          </div>
                          <div className="tl-sub">{r.timestamp} · by {r.processedBy}</div>
                          <div className="tl-detail">
                            <div className="tl-row">
                              <span className="tl-row-k">Reason</span>
                              <span className="tl-row-v">{ROLLOVER_REASONS.find(x => x.value === r.reason)?.label}</span>
                            </div>
                            <div className="tl-row">
                              <span className="tl-row-k">Amount Rolled</span>
                              <span className="tl-row-v" style={{ color: "var(--purple)" }}>{SGD(r.amountRolled)}</span>
                            </div>
                            {r.amountSettled > 0 && (
                              <div className="tl-row">
                                <span className="tl-row-k">Partial Settled</span>
                                <span className="tl-row-v" style={{ color: "var(--green)" }}>+{SGD(r.amountSettled)}</span>
                              </div>
                            )}
                            {r.netAtTime > 0 && (
                              <div className="tl-row">
                                <span className="tl-row-k">Net at Time</span>
                                <span className="tl-row-v">{SGD(r.netAtTime)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="mf">
              <button className="btn" onClick={() => setModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}