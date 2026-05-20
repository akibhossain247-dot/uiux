import { useState, useCallback, useMemo } from "react";
import { usePortalTheme } from "../../context/theme";

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface Country {
  flag: string;
  name: string;
  region: string;
  currency: string;
  locale: string;
  advCap: number;
  loanCapMo: number;
  maxDedPct: number;
  minTen: number;
  maxTen: number;
  interestFree: boolean;
  cpfNote: string;
  govRef: string;
  tags: string[];
}

interface LoanType {
  code: string;
  label: string;
  maxMonths: number;
  icon: string;
  desc: string;
}

interface RepaymentHistory {
  month: string;
  amount: number;
  status: string;
  ref: string;
}

interface Loan {
  id: string;
  empId: string;
  empName: string;
  dept: string;
  role: string;
  basicSalary: number;
  grossSalary: number;
  type: string;
  amount: number;
  disbursedDate: string;
  tenure: number;
  monthlyDeduction: number;
  totalRepaid: number;
  outstanding: number;
  status: string;
  approver: string;
  purpose: string;
  nextDeductionDate: string | null;
  repaymentHistory: RepaymentHistory[];
}

interface PendingApp {
  id: string;
  empId: string;
  empName: string;
  dept: string;
  basicSalary: number;
  grossSalary: number;
  type: string;
  requestedAmount: number;
  requestedTenure: number;
  monthlyDeduction: number;
  appliedDate: string;
  status: string;
  purpose: string;
  currentApprovalStep: number;
  rejectionNote: string;
}

interface Staff {
  id: string;
  name: string;
  dept: string;
  role: string;
  basicSalary: number;
  grossSalary: number;
}

interface FormState {
  step: number;
  empId: string;
  loanType: string;
  amount: string;
  tenure: string;
  purpose: string;
  supportingDoc: boolean;
}

interface ScheduleRow {
  n: number;
  due: string;
  principal: number;
  monthly: number;
  balance: number;
}

// ─── DATA ────────────────────────────────────────────────────────────────────

const COUNTRIES: Record<string, Country> = {
  US: { flag: "🇺🇸", name: "United States", region: "AM", currency: "USD", locale: "en-US", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 60, interestFree: true, cpfNote: "Not subject to FICA if properly structured loan", govRef: "Fair Labor Standards Act · IRS Publication 15 · State Labor Laws", tags: ["FICA Exempt", "W-2 Compliant", "EEO Compliant"] },
  CA: { flag: "🇨🇦", name: "Canada", region: "AM", currency: "CAD", locale: "en-CA", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 48, interestFree: true, cpfNote: "CPP/EI not affected by authorized deductions", govRef: "Canada Labour Code · Provincial ESA", tags: ["CPP Exempt", "EI Exempt", "CRA Compliant"] },
  BR: { flag: "🇧🇷", name: "Brazil", region: "AM", currency: "BRL", locale: "pt-BR", advCap: 0.4, loanCapMo: 3, maxDedPct: 0.35, minTen: 1, maxTen: 36, interestFree: false, cpfNote: "FGTS/INSS not computed on loan repayments", govRef: "CLT – Consolidação das Leis do Trabalho (Art.462)", tags: ["FGTS Compliant", "CLT Art.462"] },
  MX: { flag: "🇲🇽", name: "Mexico", region: "AM", currency: "MXN", locale: "es-MX", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.3, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "IMSS/INFONAVIT not affected by deductions", govRef: "Ley Federal del Trabajo (Art.110)", tags: ["LFT Compliant", "IMSS Exempt"] },
  GB: { flag: "🇬🇧", name: "United Kingdom", region: "EU", currency: "GBP", locale: "en-GB", advCap: 0.5, loanCapMo: 2, maxDedPct: 0.25, minTen: 1, maxTen: 36, interestFree: false, cpfNote: "PAYE/NIC applies if interest-free benefit >£10,000 (BIK)", govRef: "Employment Rights Act 1996 · HMRC EIM01025", tags: ["HMRC Compliant", "NIC BIK"] },
  DE: { flag: "🇩🇪", name: "Germany", region: "EU", currency: "EUR", locale: "de-DE", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.3, minTen: 1, maxTen: 60, interestFree: false, cpfNote: "Interest-free loans >€2,600 are taxable fringe benefits", govRef: "BGB §488 · Lohnsteuer-Richtlinien R19.6", tags: ["BGB Compliant", "SozVers Exempt"] },
  FR: { flag: "🇫🇷", name: "France", region: "EU", currency: "EUR", locale: "fr-FR", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.2, minTen: 1, maxTen: 48, interestFree: true, cpfNote: "URSSAF/Prévoyance not affected by salary deductions", govRef: "Code du Travail L.3251-1 à L.3251-4", tags: ["Code du Travail", "URSSAF Exempt"] },
  SG: { flag: "🇸🇬", name: "Singapore", region: "SEA", currency: "SGD", locale: "en-SG", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 3, maxTen: 60, interestFree: true, cpfNote: "CPF & SDL exempt on loan repayment deductions", govRef: "Employment Act Cap.91A S.27 · MOM Advisory", tags: ["CPF Exempt", "SDL Exempt", "MOM Compliant"] },
  MY: { flag: "🇲🇾", name: "Malaysia", region: "SEA", currency: "MYR", locale: "ms-MY", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 36, interestFree: true, cpfNote: "EPF/SOCSO contributions not affected by deductions", govRef: "Employment Act 1955 (EA) S.24", tags: ["EPF Exempt", "SOCSO Exempt"] },
  PH: { flag: "🇵🇭", name: "Philippines", region: "SEA", currency: "PHP", locale: "fil-PH", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.2, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "SSS/PhilHealth/Pag-IBIG not computed on deductions", govRef: "Labor Code PD.442 Art.116 · DOLE DO", tags: ["SSS Exempt", "Pag-IBIG Exempt"] },
  ID: { flag: "🇮🇩", name: "Indonesia", region: "SEA", currency: "IDR", locale: "id-ID", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "BPJS Ketenagakerjaan/Kesehatan tidak terpengaruh", govRef: "Undang-Undang Ketenagakerjaan No.13/2003 Ps.93", tags: ["UUK Compliant", "BPJS Exempt"] },
  TH: { flag: "🇹🇭", name: "Thailand", region: "SEA", currency: "THB", locale: "th-TH", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "ประกันสังคม ไม่กระทบโดยการหักเงินกู้", govRef: "พระราชบัญญัติคุ้มครองแรงงาน พ.ศ.2541 ม.76", tags: ["Labor Act Compliant"] },
  VN: { flag: "🇻🇳", name: "Vietnam", region: "SEA", currency: "VND", locale: "vi-VN", advCap: 0.5, loanCapMo: 2, maxDedPct: 0.3, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "BHXH/BHYT/BHTN không bị ảnh hưởng bởi khấu trừ", govRef: "Bộ luật Lao động 2019 Điều 102", tags: ["BLLĐ Compliant"] },
  IN: { flag: "🇮🇳", name: "India", region: "SA", currency: "INR", locale: "en-IN", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.5, minTen: 1, maxTen: 60, interestFree: true, cpfNote: "PF & ESI not computed on loan recovery deductions", govRef: "Payment of Wages Act 1936 S.7 · Factories Act", tags: ["PF Exempt", "ESI Exempt", "POW Compliant"] },
  BD: { flag: "🇧🇩", name: "Bangladesh", region: "SA", currency: "BDT", locale: "bn-BD", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "Provident Fund contributions not affected by salary deductions", govRef: "Bangladesh Labour Act 2006 (BLA) S.125", tags: ["BLA Compliant", "PF Exempt"] },
  PK: { flag: "🇵🇰", name: "Pakistan", region: "SA", currency: "PKR", locale: "ur-PK", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "EOBI/SESSI not computed on loan repayment deductions", govRef: "Payment of Wages Act 1936 (Pak) S.9 · IRO", tags: ["PWA Compliant", "EOBI Exempt"] },
  AE: { flag: "🇦🇪", name: "UAE", region: "ME", currency: "AED", locale: "ar-AE", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 36, interestFree: true, cpfNote: "GRATUITY not affected by salary deductions", govRef: "UAE Labour Law (Federal Law No.33/2021) Art.60", tags: ["MOHRE Compliant", "Gratuity Protected"] },
  SA: { flag: "🇸🇦", name: "Saudi Arabia", region: "ME", currency: "SAR", locale: "ar-SA", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 36, interestFree: true, cpfNote: "GOSI contributions not affected by salary deductions", govRef: "Saudi Labor Law (Royal Decree M/51) Art.62", tags: ["GOSI Exempt", "Shari'a Compliant"] },
  AU: { flag: "🇦🇺", name: "Australia", region: "OC", currency: "AUD", locale: "en-AU", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.2, minTen: 1, maxTen: 48, interestFree: true, cpfNote: "Superannuation not payable on loan repayment deductions", govRef: "Fair Work Act 2009 (Cth) S.324 · NES", tags: ["FWA Compliant", "Super Exempt", "NES Compliant"] },
  NZ: { flag: "🇳🇿", name: "New Zealand", region: "OC", currency: "NZD", locale: "en-NZ", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 48, interestFree: true, cpfNote: "KiwiSaver contributions not affected by deductions", govRef: "Employment Relations Act 2000 S.134", tags: ["ERA Compliant", "KiwiSaver Exempt"] },
  ZA: { flag: "🇿🇦", name: "South Africa", region: "AF", currency: "ZAR", locale: "en-ZA", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 36, interestFree: false, cpfNote: "UIF contributions computed on gross salary unaffected", govRef: "Basic Conditions of Employment Act 1997 S.34 · NCA", tags: ["BCEA Compliant", "UIF Exempt"] },
  NG: { flag: "🇳🇬", name: "Nigeria", region: "AF", currency: "NGN", locale: "en-NG", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.33, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "Pension/NHIS not affected by authorized deductions", govRef: "Labour Act Cap.L1 LFN 2004 S.17", tags: ["LA Compliant"] },
  KE: { flag: "🇰🇪", name: "Kenya", region: "AF", currency: "KES", locale: "en-KE", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "NSSF/NHIF not affected by authorized salary deductions", govRef: "Employment Act 2007 S.19", tags: ["EA 2007 Compliant"] },
  CN: { flag: "🇨🇳", name: "China", region: "EA", currency: "CNY", locale: "zh-CN", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 36, interestFree: false, cpfNote: "五险一金 (社保/公积金) 按全额工资缴纳", govRef: "劳动法 第50条 · 工资支付暂行规定 第15条", tags: ["劳动法 Compliant", "社保 Exempt"] },
  JP: { flag: "🇯🇵", name: "Japan", region: "EA", currency: "JPY", locale: "ja-JP", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.2, minTen: 1, maxTen: 36, interestFree: true, cpfNote: "社会保険 (健保/厚年) はローン返済額を除外", govRef: "労働基準法 第24条 · 所得税法", tags: ["労基法 Compliant"] },
  KR: { flag: "🇰🇷", name: "South Korea", region: "EA", currency: "KRW", locale: "ko-KR", advCap: 0.5, loanCapMo: 3, maxDedPct: 0.25, minTen: 1, maxTen: 36, interestFree: true, cpfNote: "국민연금/건강보험 공제 기준 총급여에서 계산", govRef: "근로기준법 제43조 · 소득세법", tags: ["근로기준법 Compliant"] },
  HK: { flag: "🇭🇰", name: "Hong Kong", region: "EA", currency: "HKD", locale: "zh-HK", advCap: 0.5, loanCapMo: 2, maxDedPct: 0.25, minTen: 1, maxTen: 24, interestFree: true, cpfNote: "MPF contributions not affected by salary deductions", govRef: "Employment Ordinance Cap.57 §32", tags: ["MPF Exempt", "EO Compliant"] },
};

const LOAN_TYPES: LoanType[] = [
  { code: "SALARY_ADV", label: "Salary Advance", maxMonths: 1, icon: "💰", desc: "Up to 50% of monthly basic salary. Deducted in next payroll cycle." },
  { code: "STAFF_LOAN", label: "Staff Loan", maxMonths: 24, icon: "🏦", desc: "Interest-free loan up to 3× gross salary. Up to 24 months repayment." },
  { code: "EDUCATION", label: "Education Loan", maxMonths: 36, icon: "🎓", desc: "For approved training, certifications, or academic courses." },
  { code: "EMERGENCY", label: "Emergency Advance", maxMonths: 6, icon: "🆘", desc: "Compassionate advance – medical or family emergency. GM approval required." },
  { code: "EQUIPMENT", label: "Equipment Loan", maxMonths: 12, icon: "🔧", desc: "For tools, PPE, or work equipment. Quotation/invoice required." },
  { code: "HOUSING", label: "Housing Loan", maxMonths: 60, icon: "🏠", desc: "Long-term staff housing assistance. Subject to board approval." },
  { code: "RELOCATION", label: "Relocation Advance", maxMonths: 6, icon: "🚚", desc: "Advance for relocation costs when transferring roles/locations." },
];

// ── UPDATED: Vibrant, high-contrast department palette ──
const DEPT_COLORS: Record<string, string> = {
  Construction: "#f59e0b",
  Finance: "#10d97e",
  "HR & Admin": "#c084fc",
  Operations: "#60a5fa",
  IT: "#2dd4bf",
  Sales: "#fb7185",
  Engineering: "#fb923c",
};

const APPROVAL_STEPS = ["HR Review", "Manager", "Finance", "Disbursement"];

const INITIAL_LOANS: Loan[] = [
  { id: "LA-2024-001", empId: "ST001", empName: "Lim Wei Ming", dept: "Construction", role: "Senior PM", basicSalary: 6800, grossSalary: 8200, type: "STAFF_LOAN", amount: 15000, disbursedDate: "2024-01-15", tenure: 18, monthlyDeduction: 833.33, totalRepaid: 7499.97, outstanding: 7500.03, status: "Disbursed", approver: "Sarah Tan", purpose: "Home renovation deposit", nextDeductionDate: "2025-07-01", repaymentHistory: [{ month: "Jan 2024", amount: 833.33, status: "Paid", ref: "PS-2024-01" }, { month: "Feb 2024", amount: 833.33, status: "Paid", ref: "PS-2024-02" }, { month: "Mar 2024", amount: 833.33, status: "Paid", ref: "PS-2024-03" }] },
  { id: "LA-2024-002", empId: "ST002", empName: "Raj Kumar", dept: "Construction", role: "Site Engineer", basicSalary: 4500, grossSalary: 5800, type: "SALARY_ADV", amount: 2000, disbursedDate: "2024-03-01", tenure: 2, monthlyDeduction: 1000, totalRepaid: 2000, outstanding: 0, status: "Completed", approver: "Lim Wei Ming", purpose: "Medical emergency – family", nextDeductionDate: null, repaymentHistory: [] },
  { id: "LA-2024-003", empId: "ST003", empName: "Sarah Tan", dept: "Finance", role: "Finance Manager", basicSalary: 7200, grossSalary: 9100, type: "EDUCATION", amount: 5000, disbursedDate: "2024-02-10", tenure: 12, monthlyDeduction: 416.67, totalRepaid: 2500.02, outstanding: 2499.98, status: "Disbursed", approver: "GM Office", purpose: "Professional certification modules", nextDeductionDate: "2025-07-01", repaymentHistory: [] },
  { id: "LA-2024-004", empId: "ST004", empName: "Ahmad Fadzil", dept: "HR & Admin", role: "HR Executive", basicSalary: 3800, grossSalary: 4600, type: "EMERGENCY", amount: 1500, disbursedDate: "2024-05-20", tenure: 6, monthlyDeduction: 250, totalRepaid: 0, outstanding: 1500, status: "Overdue", approver: "Sarah Tan", purpose: "Hospital admission – parent", nextDeductionDate: "2025-07-01", repaymentHistory: [] },
  { id: "LA-2025-001", empId: "ST005", empName: "Chen Mei Ling", dept: "IT", role: "Systems Analyst", basicSalary: 5500, grossSalary: 6800, type: "EQUIPMENT", amount: 3200, disbursedDate: "2025-01-10", tenure: 12, monthlyDeduction: 266.67, totalRepaid: 1066.68, outstanding: 2133.32, status: "Disbursed", approver: "Sarah Tan", purpose: "Laptop & peripherals for WFH setup", nextDeductionDate: "2025-07-01", repaymentHistory: [] },
];

const INITIAL_PENDING: PendingApp[] = [
  { id: "APP-2025-001", empId: "ST002", empName: "Raj Kumar", dept: "Construction", basicSalary: 4500, grossSalary: 5800, type: "STAFF_LOAN", requestedAmount: 8000, requestedTenure: 12, monthlyDeduction: 666.67, appliedDate: "2025-05-01", status: "HR Approved", purpose: "Vehicle purchase downpayment", currentApprovalStep: 1, rejectionNote: "" },
];

const MOCK_STAFF: Staff[] = [
  { id: "ST001", name: "Lim Wei Ming", dept: "Construction", role: "Senior PM", basicSalary: 6800, grossSalary: 8200 },
  { id: "ST002", name: "Raj Kumar", dept: "Construction", role: "Site Engineer", basicSalary: 4500, grossSalary: 5800 },
  { id: "ST003", name: "Sarah Tan", dept: "Finance", role: "Finance Manager", basicSalary: 7200, grossSalary: 9100 },
  { id: "ST004", name: "Ahmad Fadzil", dept: "HR & Admin", role: "HR Executive", basicSalary: 3800, grossSalary: 4600 },
  { id: "ST005", name: "Chen Mei Ling", dept: "IT", role: "Systems Analyst", basicSalary: 5500, grossSalary: 6800 },
  { id: "ST006", name: "David Osei", dept: "Operations", role: "Ops Lead", basicSalary: 4800, grossSalary: 5900 },
  { id: "ST007", name: "Maria Santos", dept: "Sales", role: "Sales Manager", basicSalary: 5200, grossSalary: 7100 },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function getCountry(code: string): Country {
  return COUNTRIES[code] || COUNTRIES["US"];
}

function fmt(amt: number, countryCode: string = "US"): string {
  const c = getCountry(countryCode);
  try {
    return new Intl.NumberFormat(c.locale, { style: "currency", currency: c.currency, minimumFractionDigits: 2 }).format(Math.abs(amt || 0));
  } catch {
    return `${c.currency} ${Math.abs(amt || 0).toFixed(2)}`;
  }
}

function validateLoan(type: string, amount: number, tenure: number, basicSalary: number, grossSalary: number, countryCode: string): string[] {
  const c = getCountry(countryCode);
  const lt = LOAN_TYPES.find((l) => l.code === type);
  const errors: string[] = [];
  if (!lt) { errors.push("Invalid loan type."); return errors; }
  if (type === "SALARY_ADV") {
    const max = basicSalary * c.advCap;
    if (amount > max) errors.push(`Advance cannot exceed ${Math.round(c.advCap * 100)}% of basic salary (${fmt(max, countryCode)}).`);
  } else {
    const max = grossSalary * c.loanCapMo;
    if (amount > max) errors.push(`Loan cannot exceed ${c.loanCapMo} months gross salary (${fmt(max, countryCode)}).`);
  }
  if (tenure < c.minTen) errors.push(`Minimum repayment tenure is ${c.minTen} month(s).`);
  if (lt.maxMonths > 1 && tenure > lt.maxMonths) errors.push(`Max tenure for ${lt.label} is ${lt.maxMonths} months.`);
  if (tenure > c.maxTen) errors.push(`Jurisdiction max tenure is ${c.maxTen} months.`);
  if (tenure > 0) {
    const monthly = amount / tenure;
    const maxDed = basicSalary * c.maxDedPct;
    if (monthly > maxDed) errors.push(`Monthly deduction (${fmt(monthly, countryCode)}) exceeds ${Math.round(c.maxDedPct * 100)}% wage cap (${fmt(maxDed, countryCode)}).`);
  }
  return errors;
}

function calcSchedule(amount: number, tenure: number, startDateStr: string | null): ScheduleRow[] {
  const monthly = amount / tenure;
  const sd = startDateStr ? new Date(startDateStr) : new Date();
  return Array.from({ length: tenure }, (_, i) => {
    const d = new Date(sd);
    d.setMonth(d.getMonth() + i + 1);
    return {
      n: i + 1,
      due: d.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      principal: +(amount / tenure).toFixed(2),
      monthly: +monthly.toFixed(2),
      balance: +Math.max(0, amount - monthly * (i + 1)).toFixed(2),
    };
  });
}

// ─── THEME PALETTE ────────────────────────────────────────────────────────────
// Centralised colour tokens — change here to retheme the entire module.
const DARK = {
  // ── Backgrounds (layered depth) ──
  bg: "#07090f",   // deepest canvas
  bgCard: "#0d1220",   // card surface
  bgHover: "#131929",   // hover / section fill
  bgActive: "#192236",   // selected / active fill
  bgInput: "#0a0e1a",   // input fields

  // ── Borders ──
  border: "#1a2540",   // subtle divider
  borderMd: "#22304f",   // mid-weight border
  borderHi: "#2e4270",   // highlighted / focused border

  // ── Text ──
  textPrimary: "#ddeeff", // main readable text  – cool white
  textSecondary: "#7fa0c4", // secondary labels
  textMuted: "#3d5a7a", // placeholders, captions

  // ── Accent colours (vivid) ──
  blue: "#4f8fff",  // electric cobalt
  green: "#1fd97a",  // vivid emerald
  amber: "#ffb84d",  // warm gold
  red: "#ff5c72",  // coral crimson
  purple: "#a78bfa",  // soft violet (unchanged – StatusChip)

  // ── Selected-state tints (bg behind an accent) ──
  blueTint: "rgba(79,143,255,0.14)",
  greenTint: "rgba(31,217,122,0.12)",
  amberTint: "rgba(255,184,77,0.12)",
  redTint: "rgba(255,92,114,0.12)",

  // ── Accent border alphas ──
  blueBorder: "rgba(79,143,255,0.30)",
  greenBorder: "rgba(31,217,122,0.28)",
  amberBorder: "rgba(255,184,77,0.28)",
  redBorder: "rgba(255,92,114,0.28)",
};

const LIGHT = {
  bg: "#eef2fc",
  bgCard: "#ffffff",
  bgHover: "#e4ecfa",
  bgActive: "#d4e2f8",
  bgInput: "#f4f7ff",

  border: "#ccd8f0",
  borderMd: "#b3c5e8",
  borderHi: "#7fa0d8",

  textPrimary: "#0d1b3e",
  textSecondary: "#2d4070",
  textMuted: "#6270a0",

  blue: "#2563eb",
  green: "#0ea55a",
  amber: "#c07a0a",
  red: "#d42839",
  purple: "#7c3aed",

  blueTint: "rgba(37,99,235,0.10)",
  greenTint: "rgba(14,165,90,0.10)",
  amberTint: "rgba(192,122,10,0.10)",
  redTint: "rgba(212,40,57,0.10)",

  blueBorder: "rgba(37,99,235,0.28)",
  greenBorder: "rgba(14,165,90,0.25)",
  amberBorder: "rgba(192,122,10,0.25)",
  redBorder: "rgba(212,40,57,0.25)",
};

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

interface MetricCardProps { label: string; value: string; sub: string; color: "blue" | "red" | "amber" | "green" | "purple" | "teal"; }

function MetricCard({ label, value, sub, color }: MetricCardProps) {
  const { colors, typography, radiusSm, shadows } = usePortalTheme();
  const colorMap = { blue: colors.sapphire, red: colors.ruby, amber: colors.gold, green: colors.emerald, purple: colors.violet, teal: colors.sapphire };
  const borderMap = { blue: `${colors.sapphire}40`, red: `${colors.ruby}40`, amber: `${colors.gold}40`, green: `${colors.emerald}40`, purple: `${colors.violet}40`, teal: `${colors.sapphire}40` };
  return (
    <div style={{ background: colors.bgCard, border: `1px solid ${borderMap[color]}`, borderRadius: radiusSm, padding: "12px 14px", ...shadows.sm }}>
      <div style={{ fontSize: 10, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6, fontFamily: typography.fontMain }}>{label}</div>
      <div style={{ fontSize: value.length > 8 ? 15 : 20, fontWeight: 700, fontFamily: typography.fontMono, marginBottom: 2, color: colorMap[color] }}>{value}</div>
      <div style={{ fontSize: 10, color: colors.textMuted, fontFamily: typography.fontMain }}>{sub}</div>
    </div>
  );
}

interface StatusChipProps { status: string; }

function StatusChip({ status }: StatusChipProps) {
  const { colors, radiusSm, typography } = usePortalTheme();
  const map: Record<string, { bg: string; color: string }> = {
    Disbursed: { bg: `${colors.sapphire}15`, color: colors.sapphire },
    Completed: { bg: `${colors.emerald}15`, color: colors.emerald },
    Overdue: { bg: `${colors.ruby}15`, color: colors.ruby },
    Rejected: { bg: `${colors.textMuted}15`, color: colors.textSecondary },
    Pending: { bg: `${colors.gold}15`, color: colors.gold },
    "HR Approved": { bg: `${colors.sapphire}15`, color: colors.sapphire },
    Manager: { bg: `${colors.violet}15`, color: colors.violet },
    "Finance Approved": { bg: `${colors.emerald}15`, color: colors.emerald },
  };
  const style = map[status] || { bg: colors.bgHover, color: colors.textSecondary };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: radiusSm, background: style.bg, color: style.color, fontFamily: typography.fontMain }}>
      {status}
    </span>
  );
}

interface ProgressBarProps { pct: number; color?: string; height?: number; }

function ProgressBar({ pct, color, height = 4 }: ProgressBarProps) {
  const { colors } = usePortalTheme();
  return (
    <div style={{ height, background: colors.border, borderRadius: height / 2, width: 64, marginTop: 3, overflow: "hidden" }}>
      <div style={{ height, borderRadius: height / 2, background: color || colors.sapphire, width: `${pct}%`, transition: "width 0.4s cubic-bezier(0.4, 0, 0.2, 1)" }} />
    </div>
  );
}

// ─── DETAIL MODAL ─────────────────────────────────────────────────────────────

interface DetailModalProps {
  loan: Loan;
  countryCode: string;
  onClose: () => void;
  onPayment: (loanId: string, amount: number) => void;
}

function DetailModal({ loan, countryCode, onClose, onPayment }: DetailModalProps) {
  const [payAmt, setPayAmt] = useState(loan.monthlyDeduction.toFixed(2));
  const { colors, typography, radius, radiusSm, shadows } = usePortalTheme();
  const c = getCountry(countryCode);
  const lt = LOAN_TYPES.find((l) => l.code === loan.type);
  const pct = loan.amount > 0 ? Math.min(100, (loan.totalRepaid / loan.amount) * 100) : 100;
  const sched = calcSchedule(loan.amount, loan.tenure, loan.disbursedDate);
  const remaining = loan.tenure - Math.floor(loan.totalRepaid / loan.monthlyDeduction);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: colors.bgCard, border: `1px solid ${colors.borderActive}`, borderRadius: radius, width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto", ...shadows.lg }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${colors.border}`, position: "sticky", top: 0, background: colors.bgCard, zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 26 }}>{lt?.icon || "📄"}</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, fontFamily: typography.fontMain }}>{loan.empName}</div>
              <div style={{ fontSize: 10, color: colors.textMuted, fontFamily: typography.fontMono }}>{loan.id} · {lt?.label} · {loan.dept}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <StatusChip status={loan.status} />
            <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: radiusSm, border: `1px solid ${colors.borderActive}`, background: "transparent", color: colors.textSecondary, cursor: "pointer", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>✕</button>
          </div>
        </div>

        <div style={{ padding: "18px 20px" }}>
          {/* Progress Block */}
          <div style={{ background: colors.bgHover, border: `1px solid ${colors.border}`, borderRadius: radius, padding: 14, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <div><div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 3, fontFamily: typography.fontMain }}>Total Loan</div><div style={{ fontSize: 20, fontWeight: 700, fontFamily: typography.fontMono, color: colors.textPrimary }}>{fmt(loan.amount, countryCode)}</div></div>
              <div style={{ textAlign: "center" }}><div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 3, fontFamily: typography.fontMain }}>Repaid</div><div style={{ fontSize: 20, fontWeight: 700, fontFamily: typography.fontMono, color: colors.emerald }}>{fmt(loan.totalRepaid, countryCode)}</div></div>
              <div style={{ textAlign: "right" }}><div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 3, fontFamily: typography.fontMain }}>Outstanding</div><div style={{ fontSize: 20, fontWeight: 700, fontFamily: typography.fontMono, color: loan.outstanding === 0 ? colors.emerald : colors.gold }}>{fmt(loan.outstanding, countryCode)}</div></div>
            </div>
            <div style={{ height: 8, background: colors.border, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: 8, borderRadius: 4, background: loan.outstanding === 0 ? colors.emerald : colors.sapphire, width: `${pct}%`, transition: "width 0.5s ease" }} />
            </div>
            <div style={{ fontSize: 11, color: colors.textMuted, marginTop: 6, fontFamily: typography.fontMain }}>{pct.toFixed(1)}% recovered · {loan.tenure}-month tenure · {fmt(loan.monthlyDeduction, countryCode)}/month · {remaining} months remaining</div>
          </div>

          {/* Info + Payment Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div style={{ background: colors.bgHover, border: `1px solid ${colors.border}`, borderRadius: radius, padding: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10, fontFamily: typography.fontMain }}>Loan Details</div>
              {[["Department", loan.dept], ["Purpose", loan.purpose], ["Disbursed Date", loan.disbursedDate], ["Approved By", loan.approver], ["Next Deduction", loan.nextDeductionDate || "N/A"], ["Interest Rate", c.interestFree ? "0.00% p.a." : "Per local rules"], ["Governing Law", c.govRef.split("·")[0].trim()]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${colors.border}`, fontSize: 12 }}>
                  <span style={{ color: colors.textSecondary, fontFamily: typography.fontMain }}>{k}</span>
                  <span style={{ fontWeight: 600, color: colors.textPrimary, maxWidth: "55%", textAlign: "right", fontFamily: typography.fontMain }}>{v}</span>
                </div>
              ))}
            </div>
            {loan.outstanding > 0 ? (
              <div style={{ background: colors.bgHover, border: `1px solid ${colors.border}`, borderRadius: radius, padding: 12 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10, fontFamily: typography.fontMain }}>Record Manual Payment</div>
                <input type="number" value={payAmt} onChange={(e) => setPayAmt(e.target.value)} step="0.01" style={{ width: "100%", padding: "10px 12px", background: colors.bg, border: `1px solid ${colors.borderActive}`, borderRadius: radiusSm, color: colors.textPrimary, fontSize: 16, fontFamily: typography.fontMono, fontWeight: 700, marginBottom: 10, boxSizing: "border-box" }} />
                <div style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 12, lineHeight: 1.6, padding: "8px 10px", background: colors.bg, borderRadius: radiusSm, borderLeft: `3px solid ${colors.borderActive}`, fontFamily: typography.fontMain }}>{c.cpfNote}. This deduction will appear on the employee payslip as "Loan Repayment".</div>
                <button onClick={() => onPayment(loan.id, parseFloat(payAmt))} style={{ width: "100%", padding: 10, fontSize: 13, background: colors.emerald, border: `1px solid ${colors.emerald}`, borderRadius: radiusSm, color: "#000", fontWeight: 700, cursor: "pointer", fontFamily: typography.fontMain, transition: "all 0.2s" }}>✓ Confirm Payment</button>
                <button onClick={onClose} style={{ width: "100%", marginTop: 8, fontSize: 11, background: "transparent", border: `1px solid ${colors.gold}`, borderRadius: radiusSm, color: colors.gold, fontWeight: 700, cursor: "pointer", padding: "6px 0", fontFamily: typography.fontMain, transition: "all 0.2s" }}>⚠ Defer to Next Month</button>
              </div>
            ) : (
              <div style={{ background: `${colors.emerald}15`, border: `1px solid ${colors.border}`, borderRadius: radius, padding: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>🎉</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: colors.emerald, fontFamily: typography.fontMain }}>Fully Repaid</div>
                <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4, textAlign: "center", fontFamily: typography.fontMain }}>Loan completed successfully.<br />All obligations settled.</div>
              </div>
            )}
          </div>

          {/* Payment History */}
          {loan.repaymentHistory.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10, fontFamily: typography.fontMain }}>Payment History</div>
              {loan.repaymentHistory.map((h, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", borderRadius: radiusSm, background: colors.bgHover, marginBottom: 5, fontSize: 12, borderLeft: `3px solid ${h.status === "Paid" ? colors.emerald : colors.borderActive}` }}>
                  <span style={{ color: h.status === "Paid" ? colors.emerald : colors.textSecondary, fontFamily: typography.fontMain }}>{h.status === "Paid" ? "✓" : "-"} {h.month}</span>
                  <span style={{ fontFamily: typography.fontMono, color: h.status === "Paid" ? colors.emerald : colors.textSecondary }}>{fmt(h.amount, countryCode)}</span>
                  <span style={{ fontSize: 10, color: colors.textMuted, fontFamily: typography.fontMono }}>{h.ref || "—"}</span>
                  <StatusChip status={h.status === "Paid" ? "Completed" : "Pending"} />
                </div>
              ))}
            </div>
          )}

          {/* Repayment Schedule */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10, fontFamily: typography.fontMain }}>Repayment Schedule</div>
            <div style={{ border: `1px solid ${colors.border}`, borderRadius: radius, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: typography.fontMain }}>
                <thead>
                  <tr>
                    {["#", "Due Date", "Principal", "Balance", "Status"].map((h) => (
                      <th key={h} style={{ fontSize: 10, color: colors.textMuted, padding: "6px 8px", background: colors.bgHover, borderBottom: `1px solid ${colors.border}`, textAlign: h === "#" || h === "Due Date" ? "left" : "right" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sched.slice(0, 10).map((row) => {
                    const paid = loan.totalRepaid >= row.monthly * row.n;
                    return (
                      <tr key={row.n} style={{ color: paid ? colors.emerald : colors.textPrimary }}>
                        <td style={{ padding: "6px 8px", borderBottom: `1px solid ${colors.border}` }}>{row.n}</td>
                        <td style={{ padding: "6px 8px", borderBottom: `1px solid ${colors.border}` }}>{row.due}</td>
                        <td style={{ padding: "6px 8px", borderBottom: `1px solid ${colors.border}`, textAlign: "right", fontFamily: typography.fontMono }}>{fmt(row.principal, countryCode)}</td>
                        <td style={{ padding: "6px 8px", borderBottom: `1px solid ${colors.border}`, textAlign: "right", fontFamily: typography.fontMono }}>{fmt(row.balance, countryCode)}</td>
                        <td style={{ padding: "6px 8px", borderBottom: `1px solid ${colors.border}`, textAlign: "right" }}><StatusChip status={paid ? "Completed" : "Pending"} /></td>
                      </tr>
                    );
                  })}
                  {sched.length > 10 && (
                    <tr><td colSpan={5} style={{ textAlign: "center", color: colors.textMuted, fontSize: 10, padding: 8 }}>+{sched.length - 10} more installments</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── REJECT MODAL ─────────────────────────────────────────────────────────────

interface RejectModalProps { onConfirm: (reason: string) => void; onClose: () => void; }

function RejectModal({ onConfirm, onClose }: RejectModalProps) {
  const [reason, setReason] = useState("");
  const { colors, typography, radius, radiusSm, shadows } = usePortalTheme();
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}>
      <div style={{ background: colors.bgCard, border: `1px solid ${colors.ruby}`, borderRadius: radius, padding: 20, width: "100%", maxWidth: 420, ...shadows.lg }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: colors.ruby, marginBottom: 12, fontFamily: typography.fontMain }}>⛔ Reject Application</h3>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 10, fontWeight: 700, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6, fontFamily: typography.fontMain }}>Rejection Reason (Required)</label>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} placeholder="Enter detailed reason for rejection..." style={{ width: "100%", padding: "8px 10px", background: colors.bgHover, border: `1px solid ${colors.borderActive}`, borderRadius: radiusSm, color: colors.textPrimary, fontSize: 12, resize: "vertical", minHeight: 72, boxSizing: "border-box", fontFamily: typography.fontMain }} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "8px 0", background: "transparent", border: `1px solid ${colors.borderActive}`, borderRadius: radiusSm, color: colors.textSecondary, cursor: "pointer", fontWeight: 700, fontFamily: typography.fontMain, transition: "all 0.2s" }}>Cancel</button>
          <button onClick={() => { if (reason.trim()) onConfirm(reason.trim()); }} style={{ flex: 1, padding: "8px 0", background: "transparent", border: `1px solid ${colors.ruby}`, borderRadius: radiusSm, color: colors.ruby, cursor: "pointer", fontWeight: 700, fontFamily: typography.fontMain, transition: "all 0.2s" }}>Confirm Rejection</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function LoanAdvance() {
  const [currentCountry, setCurrentCountry] = useState("US");
  const [activeTab, setActiveTab] = useState("overview");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQ, setSearchQ] = useState("");
  const [loans, setLoans] = useState<Loan[]>(INITIAL_LOANS);
  const [pendingApps, setPendingApps] = useState<PendingApp[]>(INITIAL_PENDING);
  const [detailLoanId, setDetailLoanId] = useState<string | null>(null);
  const [rejectAppId, setRejectAppId] = useState<string | null>(null);
  const [countrySearch, setCountrySearch] = useState("");
  const [formState, setFormState] = useState<FormState>({ step: 1, empId: "", loanType: "", amount: "", tenure: "", purpose: "", supportingDoc: false });
  const [staffSearch, setStaffSearch] = useState("");
  const [empDropdownOpen, setEmpDropdownOpen] = useState(false);
  const [loanDropdownOpen, setLoanDropdownOpen] = useState(false);

  const c = getCountry(currentCountry);
  const { typography, radius, radiusSm, shadows, isDark } = usePortalTheme();

  // ── Resolved palette: use our curated tokens, not the context colours ──
  const P = isDark ? DARK : LIGHT;

  const dynamicCSS = useMemo(() => `
    .loan-app {
      font-family: 'DM Sans', 'Segoe UI', system-ui, sans-serif;
      background: ${P.bg};
      color: ${P.textPrimary};
      font-size: 13px;
      line-height: 1.5;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }
    .loan-topbar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 16px;
      background: ${P.bgCard};
      border-bottom: 1px solid ${P.border};
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .loan-compliance {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 7px 14px;
      background: ${isDark
      ? "linear-gradient(90deg, #0f1a10, #0d1220)"
      : "linear-gradient(90deg, #f0f9f4, #eef2fc)"};
      border-bottom: 1px solid ${P.border};
      flex-wrap: wrap;
    }
    .loan-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }
    .loan-sidebar {
      width: 220px;
      background: ${P.bgCard};
      border-right: 1px solid ${P.border};
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      overflow-y: auto;
    }
    .loan-content {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .loan-metrics {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 10px;
      padding: 14px;
      border-bottom: 1px solid ${P.border};
      background: ${P.bgCard};
    }
    .loan-tab-content {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    @media (max-width: 768px) {
      .loan-body { flex-direction: column; }
      .loan-sidebar { width: 100%; border-right: none; border-bottom: 1px solid ${P.border}; max-height: 200px; }
      .loan-metrics { grid-template-columns: 1fr 1fr; }
      .loan-topbar { flex-direction: column; align-items: stretch; }
      .loan-topbar > div, .loan-topbar > input { width: 100%; justify-content: center; margin-bottom: 4px; }
      .loan-topbar > .spacer { display: none; }
      .loan-compliance { justify-content: center; text-align: center; }
      .loan-compliance > div { align-items: center; justify-content: center; }
    }
  `, [P, isDark]);

  // ── Shorthand style tokens used throughout JSX ──
  const s = {
    bg: P.bg,
    bg2: P.bgCard,
    bg3: P.bgHover,
    bg4: P.bgActive,
    bgIn: P.bgInput,
    border: P.border,
    border2: P.borderMd,
    text: P.textPrimary,
    text2: P.textSecondary,
    text3: P.textMuted,
    blue: P.blue,
    green: P.green,
    amber: P.amber,
    red: P.red,
    // tinted backgrounds
    blueTint: P.blueTint,
    greenTint: P.greenTint,
    amberTint: P.amberTint,
    redTint: P.redTint,
    // borders with alpha
    blueBorder: P.blueBorder,
    greenBorder: P.greenBorder,
    amberBorder: P.amberBorder,
    redBorder: P.redBorder,
  };

  const metrics = {
    active: loans.filter((l) => l.status === "Disbursed" || l.status === "Overdue").length,
    overdue: loans.filter((l) => l.status === "Overdue").length,
    totalOutstanding: loans.filter((l) => l.status === "Disbursed" || l.status === "Overdue").reduce((sum, l) => sum + l.outstanding, 0),
    monthlyRecovery: loans.filter((l) => l.status === "Disbursed" || l.status === "Overdue").reduce((sum, l) => sum + l.monthlyDeduction, 0),
    totalDisbursed: loans.reduce((sum, l) => sum + l.amount, 0),
    totalRepaid: loans.reduce((sum, l) => sum + l.totalRepaid, 0),
  };

  const recoveryRate = metrics.totalDisbursed > 0 ? ((metrics.totalRepaid / metrics.totalDisbursed) * 100).toFixed(1) : "0.0";

  const filteredCountries = Object.entries(COUNTRIES).filter(([code, co]) => {
    if (!countrySearch) return true;
    const q = countrySearch.toLowerCase();
    return co.name.toLowerCase().includes(q) || code.toLowerCase().includes(q);
  });

  const handlePayment = useCallback((loanId: string, amount: number) => {
    if (!amount || amount <= 0) return;
    setLoans((prev) => prev.map((l) => {
      if (l.id !== loanId) return l;
      const newOutstanding = Math.max(0, l.outstanding - amount);
      const newRepaid = l.totalRepaid + amount;
      const newStatus = newOutstanding <= 0 ? "Completed" : l.status;
      return { ...l, totalRepaid: +newRepaid.toFixed(2), outstanding: +newOutstanding.toFixed(2), status: newStatus, repaymentHistory: [...(l.repaymentHistory || []), { month: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }), amount, status: "Paid", ref: `PS-${Date.now()}`.slice(-10) }] };
    }));
    setDetailLoanId(null);
  }, []);

  const handleApprove = (appId: string) => {
    setPendingApps((prev) => prev.map((a) => {
      if (a.id !== appId) return a;
      const nextStep = a.currentApprovalStep + 1;
      return { ...a, currentApprovalStep: nextStep, status: APPROVAL_STEPS[nextStep] || "Finance Approved" };
    }));
  };

  const handleDisburse = (appId: string) => {
    const app = pendingApps.find((a) => a.id === appId);
    if (!app) return;
    const newLoan: Loan = {
      id: `LA-${new Date().getFullYear()}-${String(loans.length + 1).padStart(3, "0")}`,
      empId: app.empId, empName: app.empName, dept: app.dept, role: "",
      basicSalary: app.basicSalary, grossSalary: app.grossSalary,
      type: app.type, amount: app.requestedAmount,
      disbursedDate: new Date().toISOString().split("T")[0],
      tenure: app.requestedTenure, monthlyDeduction: +app.monthlyDeduction.toFixed(2),
      totalRepaid: 0, outstanding: app.requestedAmount,
      status: "Disbursed", approver: "Finance Dept",
      purpose: app.purpose, nextDeductionDate: "2025-08-01", repaymentHistory: [],
    };
    setLoans((prev) => [newLoan, ...prev]);
    setPendingApps((prev) => prev.filter((a) => a.id !== appId));
    setActiveTab("overview");
  };

  const handleReject = (reason: string) => {
    if (!rejectAppId) return;
    setPendingApps((prev) => prev.map((a) => a.id === rejectAppId ? { ...a, status: "Rejected", rejectionNote: reason } : a));
    setRejectAppId(null);
    setTimeout(() => {
      setPendingApps((prev) => prev.filter((a) => a.status !== "Rejected"));
    }, 1800);
  };

  const submitNewApp = () => {
    const selEmp = MOCK_STAFF.find((st) => st.id === formState.empId);
    const amount = parseFloat(formState.amount);
    const tenure = parseInt(formState.tenure);
    const newApp: PendingApp = {
      id: `APP-${Date.now()}`, empId: formState.empId, empName: selEmp?.name || "",
      dept: selEmp?.dept || "", basicSalary: selEmp?.basicSalary || 4500, grossSalary: selEmp?.grossSalary || 5800,
      type: formState.loanType, requestedAmount: amount, requestedTenure: tenure,
      monthlyDeduction: +(amount / tenure).toFixed(2),
      appliedDate: new Date().toISOString().split("T")[0],
      status: "Pending", purpose: formState.purpose, currentApprovalStep: 0, rejectionNote: "",
    };
    setPendingApps((prev) => [newApp, ...prev]);
    setFormState({ step: 1, empId: "", loanType: "", amount: "", tenure: "", purpose: "", supportingDoc: false });
    setActiveTab("applications");
  };

  const detailLoan = loans.find((l) => l.id === detailLoanId);

  const navItems = [
    { id: "overview", icon: "📊", label: "Loan Register" },
    { id: "applications", icon: "📝", label: "Applications" },
    { id: "schedule", icon: "📅", label: "Recovery Schedule" },
    { id: "new", icon: "➕", label: "New Application" },
  ];

  // ── OVERVIEW TAB ──────────────────────────────────────────────────────────
  const renderOverview = () => {
    const filtered = loans.filter((l) => {
      const q = searchQ.toLowerCase();
      return (l.empName + l.id + l.empId + l.dept).toLowerCase().includes(q) &&
        (filterStatus === "All" || l.status === filterStatus);
    });
    const statuses = ["All", "Disbursed", "Overdue", "Completed", "Rejected"];

    return (
      <>
        {/* Filter Bar */}
        <div style={{ display: "flex", gap: 8, padding: "10px 14px", background: s.bg2, borderBottom: `1px solid ${s.border}`, alignItems: "center", flexWrap: "wrap" }}>
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="🔍  Search employee, loan ID, department..."
            style={{ flex: 1, minWidth: 180, padding: "7px 10px", background: s.bg3, border: `1px solid ${s.border2}`, borderRadius: 8, color: s.text, fontSize: 12 }}
          />
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {statuses.map((st) => {
              const active = filterStatus === st;
              const ac = st === "Overdue" ? s.red : st === "Completed" ? s.green : s.blue;
              return (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  style={{
                    padding: "4px 11px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                    border: `1px solid ${active ? ac : s.border2}`,
                    background: active ? (st === "Overdue" ? s.redTint : st === "Completed" ? s.greenTint : s.blueTint) : "transparent",
                    color: active ? ac : s.text3,
                    cursor: "pointer",
                  }}
                >{st}</button>
              );
            })}
          </div>
          <button
            onClick={() => setActiveTab("new")}
            style={{ padding: "6px 13px", background: s.blue, border: `1px solid ${s.blue}`, borderRadius: 8, color: isDark ? "#000" : "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
          >+ New</button>
        </div>

        {/* Table */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Employee / Loan ID", "Type", "Loan Amount", "Outstanding", "Monthly", "Status", "Action"].map((h, i) => (
                  <th key={h} style={{ position: "sticky", top: 0, background: s.bg2, fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", letterSpacing: "0.7px", padding: "9px 12px", textAlign: i >= 2 && i <= 4 ? "right" : i === 6 ? "center" : "left", borderBottom: `1px solid ${s.border}`, zIndex: 2 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", color: s.text3 }}>
                    <div style={{ fontSize: 40, marginBottom: 14 }}>📭</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: s.text2, marginBottom: 4 }}>No loan records found</div>
                    <div>Try adjusting search or filters</div>
                  </div>
                </td></tr>
              )}
              {filtered.map((loan) => {
                const lt = LOAN_TYPES.find((l) => l.code === loan.type);
                const pct = loan.amount > 0 ? Math.min(100, (loan.totalRepaid / loan.amount) * 100) : 100;
                const dc = DEPT_COLORS[loan.dept] || "#7fa0c4";
                return (
                  <tr
                    key={loan.id}
                    style={{ borderBottom: `1px solid ${s.border}` }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = s.bg3; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ""; }}
                  >
                    <td style={{ padding: "10px 12px", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, background: `${dc}22`, color: dc }}>{loan.empName.charAt(0)}</div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: s.text }}>{loan.empName}</div>
                          <div style={{ fontSize: 10, color: s.text3, fontFamily: "monospace" }}>{loan.id} · {loan.empId} · {loan.dept}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span style={{ fontSize: 14 }}>{lt?.icon || "📄"}</span>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: s.text2 }}>{lt?.label || loan.type}</div>
                          <div style={{ fontSize: 10, color: s.text3 }}>{loan.tenure}M tenure</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle", textAlign: "right", fontFamily: "monospace", fontSize: 12 }}>{fmt(loan.amount, currentCountry)}</td>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle", textAlign: "right" }}>
                      <div style={{ fontFamily: "monospace", fontSize: 12, color: loan.outstanding === 0 ? s.green : s.amber, fontWeight: 700 }}>{fmt(loan.outstanding, currentCountry)}</div>
                      <ProgressBar pct={pct} color={loan.outstanding === 0 ? s.green : s.blue} />
                      <div style={{ fontSize: 10, color: s.text3, marginTop: 2 }}>{pct.toFixed(0)}% repaid</div>
                    </td>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle", textAlign: "right", fontFamily: "monospace", fontSize: 12 }}>-{fmt(loan.monthlyDeduction, currentCountry)}/mo</td>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle" }}><StatusChip status={loan.status} /></td>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle", textAlign: "center" }}>
                      <button
                        onClick={() => setDetailLoanId(loan.id)}
                        style={{ padding: "5px 11px", background: "transparent", border: `1px solid ${s.border2}`, borderRadius: 8, color: s.text3, fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                      >Details ↗</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </>
    );
  };

  // ── APPLICATIONS TAB ──────────────────────────────────────────────────────
  const renderApplications = () => {
    if (pendingApps.length === 0) {
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, color: s.text3 }}>
          <div style={{ fontSize: 40, marginBottom: 14 }}>🎉</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: s.text2, marginBottom: 4 }}>No Pending Applications</div>
          <div>All loan applications have been processed.</div>
        </div>
      );
    }
    return (
      <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto", flex: 1 }}>
        {pendingApps.map((app) => {
          const lt = LOAN_TYPES.find((l) => l.code === app.type);
          const errors = validateLoan(app.type, app.requestedAmount, app.requestedTenure, app.basicSalary, app.grossSalary, currentCountry);
          const maxDed = app.basicSalary * c.maxDedPct;
          const dedPct = ((app.monthlyDeduction / app.basicSalary) * 100).toFixed(1);
          const canApprove = app.currentApprovalStep < 3 && errors.length === 0 && app.status !== "Rejected";
          const canDisburse = app.currentApprovalStep === 3 && errors.length === 0;

          return (
            <div key={app.id} style={{ background: s.bg2, border: `1px solid ${s.border}`, borderRadius: 12, overflow: "hidden" }}>
              {/* Card Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: `1px solid ${s.border}`, background: s.bg3 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 22 }}>{lt?.icon || "📄"}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: s.text }}>{app.empName}</div>
                    <div style={{ fontSize: 10, color: s.text3, fontFamily: "monospace" }}>{app.id} · {app.empId} · {app.dept}</div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: s.blue, fontFamily: "monospace" }}>{fmt(app.requestedAmount, currentCountry)}</div>
                  <div style={{ fontSize: 11, color: s.text3 }}>{lt?.label} · {app.requestedTenure}M repayment</div>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: "14px 16px" }}>
                {/* Pipeline */}
                <div style={{ display: "flex", alignItems: "center", margin: "12px 0" }}>
                  {APPROVAL_STEPS.map((step, i) => (
                    <div key={i} style={{ display: "contents" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 11, fontWeight: 700,
                          background: i < app.currentApprovalStep ? s.green : i === app.currentApprovalStep ? s.blue : s.bg4,
                          color: i < app.currentApprovalStep ? "#000" : i === app.currentApprovalStep ? (isDark ? "#000" : "#fff") : s.text3,
                          border: `2px solid ${i < app.currentApprovalStep ? s.green : i === app.currentApprovalStep ? s.blue : s.border2}`,
                          boxShadow: i === app.currentApprovalStep ? `0 0 12px ${s.blue}60` : "none",
                        }}>{i < app.currentApprovalStep ? "✓" : i + 1}</div>
                        <div style={{ fontSize: 9, color: i < app.currentApprovalStep ? s.green : i === app.currentApprovalStep ? s.blue : s.text3, marginTop: 4, textAlign: "center", fontWeight: 600 }}>{step}</div>
                      </div>
                      {i < APPROVAL_STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: i < app.currentApprovalStep ? s.green : s.border, marginBottom: 18 }} />}
                    </div>
                  ))}
                </div>

                {/* Compliance Box */}
                <div style={{
                  borderRadius: 8, padding: "10px 12px", marginBottom: 12,
                  border: `1px solid ${errors.length > 0 ? s.redBorder : s.greenBorder}`,
                  background: errors.length > 0 ? s.redTint : s.greenTint,
                  color: errors.length > 0 ? s.red : s.green,
                  fontSize: 11,
                }}>
                  <div style={{ fontWeight: 700, marginBottom: 5 }}>{errors.length > 0 ? "⚠ Compliance Issues" : `✓ Policy Compliant – ${c.name}`}</div>
                  {errors.length > 0 ? errors.map((e, i) => <div key={i}>• {e}</div>) : (
                    <div style={{ marginTop: 4, display: "flex", flexWrap: "wrap", gap: 12 }}>
                      <span>✓ Amount within {app.type === "SALARY_ADV" ? "50% basic salary cap" : `${c.loanCapMo}-month gross salary cap (${fmt(app.grossSalary * c.loanCapMo, currentCountry)})`}</span>
                      <span>✓ Monthly deduction {dedPct}% of basic salary (≤{Math.round(c.maxDedPct * 100)}%)</span>
                      <span>✓ {c.cpfNote}</span>
                    </div>
                  )}
                </div>

                {/* Detail Pills */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 8, marginBottom: 12 }}>
                  {[["Monthly Repayment", fmt(app.monthlyDeduction, currentCountry)], [`Max Deductible (${Math.round(c.maxDedPct * 100)}%)`, fmt(maxDed, currentCountry)], ["Basic Salary", fmt(app.basicSalary, currentCountry)], ["Gross Salary", fmt(app.grossSalary, currentCountry)], ["Applied Date", app.appliedDate]].map(([k, v]) => (
                    <div key={k} style={{ background: s.bg3, border: `1px solid ${s.border}`, borderRadius: 8, padding: "8px 10px" }}>
                      <div style={{ fontSize: 9, color: s.text3, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 3 }}>{k}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: s.text, fontFamily: "monospace" }}>{v}</div>
                    </div>
                  ))}
                  <div style={{ background: s.bg3, border: `1px solid ${s.border}`, borderRadius: 8, padding: "8px 10px", gridColumn: "1 / -1" }}>
                    <div style={{ fontSize: 9, color: s.text3, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 3 }}>Purpose</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: s.text }}>{app.purpose}</div>
                  </div>
                </div>

                {app.rejectionNote && (
                  <div style={{ borderRadius: 8, padding: "10px 12px", border: `1px solid ${s.redBorder}`, background: s.redTint, color: s.red, fontSize: 11 }}>
                    <div style={{ fontWeight: 700, marginBottom: 5 }}>⛔ Rejection Reason</div>
                    <div>{app.rejectionNote}</div>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderTop: `1px solid ${s.border}`, background: s.bg3 }}>
                {canApprove && <button onClick={() => handleApprove(app.id)} style={{ flex: 1, padding: "7px 0", background: s.green, border: `1px solid ${s.green}`, borderRadius: 8, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>✓ Approve — {APPROVAL_STEPS[app.currentApprovalStep]}</button>}
                {canDisburse && <button onClick={() => handleDisburse(app.id)} style={{ flex: 1, padding: "7px 0", background: s.amber, border: `1px solid ${s.amber}`, borderRadius: 8, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>💰 Disburse Loan</button>}
                {!canApprove && !canDisburse && errors.length === 0 && app.status !== "Rejected" && <div style={{ flex: 1, fontSize: 12, color: s.text3, padding: 6 }}>All stages complete</div>}
                <button onClick={() => setRejectAppId(app.id)} style={{ padding: "7px 13px", background: "transparent", border: `1px solid ${s.red}`, borderRadius: 8, color: s.red, fontWeight: 700, cursor: "pointer", fontSize: 12 }}>✗ Reject</button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // ── SCHEDULE TAB ──────────────────────────────────────────────────────────
  const renderSchedule = () => {
    const active = loans.filter((l) => l.status === "Disbursed" || l.status === "Overdue");
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now);
      d.setMonth(d.getMonth() + i);
      return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    });
    const totalMonthly = active.reduce((sum, l) => sum + l.monthlyDeduction, 0);

    return (
      <div style={{ padding: 14, overflowY: "auto", flex: 1 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10, marginBottom: 14 }}>
          <MetricCard label="Monthly Recovery" value={fmt(totalMonthly, currentCountry)} sub="Payroll deductions" color="green" />
          <MetricCard label="6-Month Forecast" value={fmt(totalMonthly * 6, currentCountry)} sub="Projected" color="blue" />
          <MetricCard label="Active Accounts" value={String(active.length)} sub="Currently repaying" color="amber" />
          <MetricCard label="Max Single Deduction" value={active.length > 0 ? fmt(Math.max(...active.map((l) => l.monthlyDeduction)), currentCountry) : fmt(0, currentCountry)} sub="Largest deduction" color="purple" />
        </div>
        <div style={{ border: `1px solid ${s.border}`, borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", padding: "9px 12px", background: s.bg2, borderBottom: `1px solid ${s.border}`, textAlign: "left" }}>Employee</th>
                <th style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", padding: "9px 12px", background: s.bg2, borderBottom: `1px solid ${s.border}`, textAlign: "left" }}>Type</th>
                {months.map((m) => <th key={m} style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", padding: "9px 12px", background: s.bg2, borderBottom: `1px solid ${s.border}`, textAlign: "right" }}>{m}</th>)}
                <th style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", padding: "9px 12px", background: s.bg2, borderBottom: `1px solid ${s.border}`, textAlign: "right" }}>Outstanding</th>
              </tr>
            </thead>
            <tbody>
              {active.length === 0 && <tr><td colSpan={9} style={{ textAlign: "center", padding: 30, color: s.text3 }}>No active loans</td></tr>}
              {active.map((loan, i) => {
                const lt = LOAN_TYPES.find((l) => l.code === loan.type);
                const isOD = loan.status === "Overdue";
                return (
                  <tr key={loan.id} style={{ background: i % 2 === 1 ? s.bg3 : undefined, borderBottom: `1px solid ${s.border}` }}>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle" }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: s.text }}>{loan.empName}</div>
                      <div style={{ fontSize: 10, color: s.text3 }}>{loan.dept}</div>
                    </td>
                    <td style={{ padding: "10px 12px", verticalAlign: "middle", color: s.text2 }}><span style={{ fontSize: 14 }}>{lt?.icon}</span> {lt?.label}</td>
                    {months.map((m) => (
                      <td key={m} style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", color: isOD ? s.red : s.green, fontWeight: 600 }}>
                        {loan.outstanding > 0 ? fmt(loan.monthlyDeduction, currentCountry) : "—"}
                        {isOD && <div style={{ fontSize: 9, color: s.red }}>OVERDUE</div>}
                      </td>
                    ))}
                    <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace", color: s.amber, fontWeight: 700 }}>{fmt(loan.outstanding, currentCountry)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ fontWeight: 700, background: s.bg3, color: s.green }}>
                <td colSpan={2} style={{ padding: "10px 12px" }}>TOTAL DEDUCTIONS</td>
                {months.map((m) => <td key={m} style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmt(totalMonthly, currentCountry)}</td>)}
                <td style={{ padding: "10px 12px", textAlign: "right", fontFamily: "monospace" }}>{fmt(active.reduce((sum, l) => sum + l.outstanding, 0), currentCountry)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div style={{ marginTop: 12, padding: 12, background: s.bg3, borderRadius: 8, borderLeft: `3px solid ${s.amber}`, fontSize: 11, color: s.text3, lineHeight: 1.7 }}>
          <strong style={{ color: s.amber }}>{c.flag} {c.name} – {c.govRef}</strong><br />
          All monthly salary deductions capped at <strong style={{ color: s.text }}>{Math.round(c.maxDedPct * 100)}%</strong> of wages. {c.cpfNote}. {c.interestFree ? "Loans are interest-free per company policy." : "Applicable interest rates must be declared per local tax law."}
        </div>
      </div>
    );
  };

  // ── NEW APPLICATION TAB ───────────────────────────────────────────────────
  const renderNew = () => {
    const selEmp = MOCK_STAFF.find((st) => st.id === formState.empId);
    const selType = LOAN_TYPES.find((l) => l.code === formState.loanType);
    const amount = parseFloat(formState.amount) || 0;
    const tenure = parseInt(formState.tenure) || 0;
    const monthly = tenure > 0 ? amount / tenure : 0;
    const errors = formState.loanType && amount && tenure && selEmp
      ? validateLoan(formState.loanType, amount, tenure, selEmp.basicSalary, selEmp.grossSalary, currentCountry)
      : [];
    const sched = amount && tenure ? calcSchedule(amount, tenure, null) : [];

    const steps = ["Application Details", "Review & Submit"];
    const filteredStaff = MOCK_STAFF.filter((st) => (st.name + st.id + st.dept + st.role).toLowerCase().includes(staffSearch.toLowerCase()));

    return (
      <div style={{ flex: 1, overflowY: "auto", padding: 16 }} onClick={() => { setEmpDropdownOpen(false); setLoanDropdownOpen(false); }}>
        {/* Step Bar */}
        <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {steps.map((step, i) => (
            <div key={i} style={{ flex: 1, cursor: formState.step > i + 1 ? "pointer" : "default" }}
              onClick={(e) => { e.stopPropagation(); formState.step > i + 1 && setFormState((f) => ({ ...f, step: i + 1 })); }}
            >
              <div style={{ height: 3, borderRadius: 2, background: formState.step === i + 1 ? s.blue : formState.step > i + 1 ? s.green : s.border, marginBottom: 5 }} />
              <div style={{ fontSize: 10, color: formState.step === i + 1 ? s.blue : s.text3, fontWeight: formState.step === i + 1 ? 700 : 400 }}>Step {i + 1}: {step}</div>
            </div>
          ))}
        </div>

        {/* ── Step 1: Application Details ── */}
        {formState.step === 1 && (
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 320 }}>
              <div style={{ background: s.bg2, border: `1px solid ${s.border}`, borderRadius: 12, padding: 16, marginBottom: 12 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, color: s.text }}>Application Details</h3>

                {/* 2-Column Grid for Dropdowns */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>

                  {/* Employee Dropdown */}
                  <div style={{ position: "relative" }}>
                    <label style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>Select Employee</label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setEmpDropdownOpen(!empDropdownOpen); setLoanDropdownOpen(false); }}
                      style={{ padding: "10px 12px", background: s.bg3, border: `1px solid ${empDropdownOpen ? s.blue : s.border2}`, borderRadius: 8, color: s.text, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                    >
                      {selEmp ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 24, height: 24, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, background: `${DEPT_COLORS[selEmp.dept] || "#7fa0c4"}22`, color: DEPT_COLORS[selEmp.dept] || "#7fa0c4" }}>{selEmp.name.charAt(0)}</div>
                          <span style={{ fontWeight: 600 }}>{selEmp.name}</span>
                        </div>
                      ) : <span style={{ color: s.text3 }}>Choose staff member...</span>}
                      <span style={{ fontSize: 10, color: s.text3 }}>{empDropdownOpen ? "▲" : "▼"}</span>
                    </div>
                    {empDropdownOpen && (
                      <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, background: s.bg2, border: `1px solid ${s.border2}`, borderRadius: 8, zIndex: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.3)", maxHeight: 220, overflowY: "auto" }}>
                        <div style={{ padding: "8px" }}>
                          <input value={staffSearch} onChange={(e) => setStaffSearch(e.target.value)} placeholder="Search..." style={{ width: "100%", padding: "6px 10px", background: s.bg3, border: `1px solid ${s.border2}`, borderRadius: 6, color: s.text, fontSize: 12, marginBottom: 8, boxSizing: "border-box", outline: "none" }} />
                          {filteredStaff.map((st) => (
                            <div
                              key={st.id}
                              onClick={() => { setFormState((f) => ({ ...f, empId: st.id })); setEmpDropdownOpen(false); setStaffSearch(""); }}
                              style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px", borderRadius: 6, cursor: "pointer", background: formState.empId === st.id ? s.blueTint : "transparent", transition: "background 0.2s" }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = formState.empId === st.id ? s.blueTint : s.bg3)}
                              onMouseLeave={(e) => (e.currentTarget.style.background = formState.empId === st.id ? s.blueTint : "transparent")}
                            >
                              <div style={{ width: 28, height: 28, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, background: `${DEPT_COLORS[st.dept] || "#7fa0c4"}22`, color: DEPT_COLORS[st.dept] || "#7fa0c4" }}>{st.name.charAt(0)}</div>
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 600, color: s.text }}>{st.name}</div>
                                <div style={{ fontSize: 9, color: s.text3 }}>{st.dept} · {st.role}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Loan Type Dropdown */}
                  <div style={{ position: "relative" }}>
                    <label style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>Loan Type</label>
                    <div
                      onClick={(e) => { e.stopPropagation(); setLoanDropdownOpen(!loanDropdownOpen); setEmpDropdownOpen(false); }}
                      style={{ padding: "10px 12px", background: s.bg3, border: `1px solid ${loanDropdownOpen ? s.blue : s.border2}`, borderRadius: 8, color: s.text, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                    >
                      {selType ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 16 }}>{selType.icon}</span>
                          <span style={{ fontWeight: 600 }}>{selType.label}</span>
                        </div>
                      ) : <span style={{ color: s.text3 }}>Choose loan type...</span>}
                      <span style={{ fontSize: 10, color: s.text3 }}>{loanDropdownOpen ? "▲" : "▼"}</span>
                    </div>
                    {loanDropdownOpen && (
                      <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, background: s.bg2, border: `1px solid ${s.border2}`, borderRadius: 8, zIndex: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.3)", maxHeight: 220, overflowY: "auto" }}>
                        <div style={{ padding: "8px" }}>
                          {LOAN_TYPES.map((t) => (
                            <div
                              key={t.code}
                              onClick={() => { setFormState((f) => ({ ...f, loanType: t.code, tenure: "" })); setLoanDropdownOpen(false); }}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px", borderRadius: 6, cursor: "pointer", background: formState.loanType === t.code ? s.blueTint : "transparent", transition: "background 0.2s" }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = formState.loanType === t.code ? s.blueTint : s.bg3)}
                              onMouseLeave={(e) => (e.currentTarget.style.background = formState.loanType === t.code ? s.blueTint : "transparent")}
                            >
                              <span style={{ fontSize: 18 }}>{t.icon}</span>
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 600, color: s.text }}>{t.label}</div>
                                <div style={{ fontSize: 9, color: s.text3 }}>Max {t.maxMonths}M tenure</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
                    Amount ({c.currency}) {selType ? `· Max: ${fmt(formState.loanType === "SALARY_ADV" ? (selEmp?.basicSalary || 4500) * c.advCap : (selEmp?.grossSalary || 5800) * c.loanCapMo, currentCountry)}` : ""}
                  </label>
                  <input
                    type="number" step="0.01" placeholder="0.00" value={formState.amount}
                    onChange={(e) => setFormState((f) => ({ ...f, amount: e.target.value }))}
                    style={{ width: "100%", padding: "8px 10px", background: s.bg3, border: `1px solid ${errors.length > 0 && amount > 0 ? s.red : s.border2}`, borderRadius: 8, color: s.text, fontSize: 15, fontFamily: "monospace", boxSizing: "border-box" }}
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
                    Repayment Tenure {selType ? `· ${c.minTen}–${selType.maxMonths}M` : ""}
                  </label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {[1, 2, 3, 6, 9, 12, 18, 24, 36, 48, 60].filter((m) => {
                      const maxM = selType ? Math.min(selType.maxMonths, c.maxTen) : c.maxTen;
                      return m >= c.minTen && m <= maxM;
                    }).map((m) => (
                      <button
                        key={m}
                        onClick={() => setFormState((f) => ({ ...f, tenure: String(m) }))}
                        style={{
                          padding: "5px 13px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                          border: `1px solid ${formState.tenure === String(m) ? s.blue : s.border2}`,
                          background: formState.tenure === String(m) ? s.blueTint : "transparent",
                          color: formState.tenure === String(m) ? s.blue : s.text3,
                          cursor: "pointer",
                        }}
                      >{m}M</button>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>Purpose / Justification</label>
                  <textarea
                    value={formState.purpose}
                    onChange={(e) => setFormState((f) => ({ ...f, purpose: e.target.value }))}
                    placeholder="Describe the purpose of this loan request in detail..."
                    rows={3}
                    style={{ width: "100%", padding: "8px 10px", background: s.bg3, border: `1px solid ${s.border2}`, borderRadius: 8, color: s.text, fontSize: 12, resize: "vertical", minHeight: 72, boxSizing: "border-box" }}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <input type="checkbox" id="suppDoc" checked={formState.supportingDoc} onChange={(e) => setFormState((f) => ({ ...f, supportingDoc: e.target.checked }))} style={{ width: 16, height: 16, cursor: "pointer" }} />
                  <label htmlFor="suppDoc" style={{ fontSize: 12, color: s.text2, cursor: "pointer" }}>Supporting documents attached (medical cert, invoice, quotation, etc.)</label>
                </div>
                {errors.length > 0 && (
                  <div style={{ borderRadius: 8, padding: "10px 12px", marginBottom: 12, border: `1px solid ${s.redBorder}`, background: s.redTint, color: s.red, fontSize: 11 }}>
                    <div style={{ fontWeight: 700, marginBottom: 5 }}>⚠ Policy Violations</div>
                    {errors.map((e, i) => <div key={i}>• {e}</div>)}
                  </div>
                )}
                {errors.length === 0 && amount > 0 && tenure > 0 && (
                  <div style={{ borderRadius: 8, padding: "10px 12px", marginBottom: 12, border: `1px solid ${s.greenBorder}`, background: s.greenTint, color: s.green, fontSize: 11 }}>
                    <div style={{ fontWeight: 700, marginBottom: 5 }}>✓ Policy Compliant – {c.name}</div>
                    <div>Monthly deduction: {fmt(monthly, currentCountry)} ({((monthly / (selEmp?.basicSalary || 4500)) * 100).toFixed(1)}% of basic, max {Math.round(c.maxDedPct * 100)}%)</div>
                  </div>
                )}
                <button
                  onClick={() => setFormState((f) => ({ ...f, step: 2 }))}
                  disabled={!formState.empId || !formState.loanType || !amount || !tenure}
                  style={{ width: "100%", padding: 10, background: s.blue, border: `1px solid ${s.blue}`, borderRadius: 8, color: isDark ? "#000" : "#fff", fontWeight: 700, cursor: "pointer", fontSize: 13, opacity: (!formState.empId || !formState.loanType || !amount || !tenure) ? 0.35 : 1 }}
                >Proceed to Review →</button>
              </div>
            </div>

            {/* Repayment Preview */}
            {amount > 0 && tenure > 0 && (
              <div style={{ background: s.bg3, border: `1px solid ${s.border}`, borderRadius: 12, padding: 14, minWidth: 220, maxWidth: 240 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: s.text3, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10 }}>Repayment Preview</div>
                {[["Loan amount", fmt(amount, currentCountry)], ["Monthly", fmt(monthly, currentCountry)], ["Tenure", `${tenure} months`], ["Interest", c.interestFree ? "0% – Free" : "Per local rules"], ["Total repay", fmt(monthly * tenure, currentCountry)]].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${s.border}`, fontSize: 12 }}>
                    <span style={{ color: s.text3 }}>{k}</span>
                    <span style={{ fontWeight: 600, color: k === "Monthly" ? s.green : k === "Interest" ? (c.interestFree ? s.green : s.amber) : s.text, fontFamily: "monospace" }}>{v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 12, maxHeight: 240, overflowY: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                    <thead>
                      <tr>{["#", "Due", "Balance"].map((h) => <th key={h} style={{ fontSize: 10, color: s.text3, padding: "6px 8px", background: s.bg2, borderBottom: `1px solid ${s.border}`, textAlign: h === "#" || h === "Due" ? "left" : "right" }}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {sched.slice(0, 12).map((r) => (
                        <tr key={r.n}>
                          <td style={{ padding: "6px 8px", borderBottom: `1px solid ${s.border}`, color: s.text2 }}>{r.n}</td>
                          <td style={{ padding: "6px 8px", borderBottom: `1px solid ${s.border}`, color: s.text2 }}>{r.due}</td>
                          <td style={{ padding: "6px 8px", borderBottom: `1px solid ${s.border}`, textAlign: "right", fontFamily: "monospace", color: s.text }}>{fmt(r.balance, currentCountry)}</td>
                        </tr>
                      ))}
                      {sched.length > 12 && <tr><td colSpan={3} style={{ textAlign: "center", color: s.text3, fontSize: 10, padding: 6 }}>+{sched.length - 12} more installments</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Step 2: Review & Submit ── */}
        {formState.step === 2 && (
          <div style={{ background: s.bg2, border: `1px solid ${s.border}`, borderRadius: 12, padding: 16, marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, color: s.text }}>Review & Submit Application</h3>
            <div style={{ background: s.bg3, border: `1px solid ${s.border}`, borderRadius: 8, padding: 14, marginBottom: 14 }}>
              {[
                ["Employee", selEmp?.name || "—"],
                ["Employee ID", selEmp?.id || "—"],
                ["Department", selEmp?.dept || "—"],
                ["Loan Type", selType?.label || "—"],
                ["Amount", amount ? fmt(amount, currentCountry) : "—"],
                ["Tenure", formState.tenure ? `${formState.tenure} months` : "—"],
                ["Monthly Deduction", monthly ? fmt(monthly, currentCountry) : "—"],
                ["Interest Rate", c.interestFree ? "0% p.a. (Interest-free)" : "Per local tax regulations"],
                ["Purpose", formState.purpose || "—"],
                ["Supporting Docs", formState.supportingDoc ? "Yes, attached" : "No"],
                ["Governing Law", c.govRef.split("·")[0].trim()],
                ["Jurisdiction", `${c.flag} ${c.name}`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${s.border}`, fontSize: 12 }}>
                  <span style={{ color: s.text3 }}>{k}</span>
                  <span style={{ fontWeight: 700, color: s.text, textAlign: "right", maxWidth: "55%", fontFamily: (k.includes("Amount") || k.includes("Deduct")) ? "monospace" : "inherit" }}>{v}</span>
                </div>
              ))}
            </div>
            {errors.length === 0 && amount > 0 && tenure > 0 ? (
              <div style={{ borderRadius: 8, padding: "10px 12px", border: `1px solid ${s.greenBorder}`, background: s.greenTint, color: s.green, fontSize: 11, marginBottom: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>✓ All Policy Checks Passed – {c.flag} {c.name}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <span>✓ Amount within {formState.loanType === "SALARY_ADV" ? "advance cap" : "loan cap"}</span>
                  <span>✓ Monthly deduction within {Math.round(c.maxDedPct * 100)}% limit</span>
                  <span>✓ {c.cpfNote}</span>
                  <span>✓ Tenure within policy ({selType?.maxMonths || c.maxTen}M max)</span>
                </div>
              </div>
            ) : errors.length > 0 ? (
              <div style={{ borderRadius: 8, padding: "10px 12px", border: `1px solid ${s.redBorder}`, background: s.redTint, color: s.red, fontSize: 11, marginBottom: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 5 }}>⚠ Cannot Submit – Policy Violations</div>
                {errors.map((e, i) => <div key={i}>• {e}</div>)}
              </div>
            ) : null}
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setFormState((f) => ({ ...f, step: 1 }))} style={{ flex: 0.3, padding: 10, background: "transparent", border: `1px solid ${s.border2}`, borderRadius: 8, color: s.text3, cursor: "pointer", fontWeight: 700 }}>← Back</button>
              <button
                onClick={submitNewApp}
                disabled={errors.length > 0 || !formState.purpose || !amount || !tenure}
                style={{ flex: 1, padding: 11, fontSize: 13, background: s.green, border: `1px solid ${s.green}`, borderRadius: 8, color: "#000", fontWeight: 700, cursor: "pointer", opacity: (errors.length > 0 || !formState.purpose || !amount || !tenure) ? 0.35 : 1 }}
              >📤 Submit for Approval</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ─── RENDER ───────────────────────────────────────────────────────────────

  return (
    <div className="loan-app"><style>{dynamicCSS}</style>

      {/* TOP BAR */}
      <div className="loan-topbar">
        <div style={{ fontSize: 15, fontWeight: 700, color: s.text, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, background: s.blue, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>💼</div>
          Staff Loan & Advance Recovery
        </div>
        <div className="spacer" style={{ flex: 1 }} />
        <input
          value={countrySearch}
          onChange={(e) => setCountrySearch(e.target.value)}
          placeholder="🔍 Search country..."
          style={{ padding: "5px 10px", background: s.bg3, border: `1px solid ${s.border2}`, borderRadius: 8, color: s.text, fontSize: 12, width: 160 }}
        />
        <div style={{ position: "relative" }}>
          <select
            value={currentCountry}
            onChange={(e) => setCurrentCountry(e.target.value)}
            style={{ appearance: "none", padding: "6px 28px 6px 10px", background: s.bg3, border: `1px solid ${s.border2}`, borderRadius: 8, color: s.text, fontSize: 12, cursor: "pointer", minWidth: 220 }}
          >
            {filteredCountries.map(([code, co]) => (
              <option key={code} value={code}>{co.flag} {co.name}</option>
            ))}
          </select>
          <span style={{ position: "absolute", right: 9, top: "50%", transform: "translateY(-50%)", color: s.text3, fontSize: 10, pointerEvents: "none" }}>▾</span>
        </div>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 6, background: s.blueTint, color: s.blue, border: `1px solid ${s.blueBorder}` }}>● System Active</span>
      </div>

      {/* COMPLIANCE STRIP */}
      <div className="loan-compliance">
        <span style={{ fontSize: 18 }}>{c.flag}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: s.amber }}>{c.name} – {c.govRef.split("·")[0].trim()}</div>
          <div style={{ fontSize: 10, color: s.text3 }}>{c.govRef}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {c.tags.map((t) => (
            <span key={t} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, border: `1px solid ${s.greenBorder}`, background: s.greenTint, color: s.green, fontWeight: 600 }}>{t}</span>
          ))}
          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, border: `1px solid ${s.blueBorder}`, background: s.blueTint, color: s.blue, fontWeight: 600 }}>Max deduction: {Math.round(c.maxDedPct * 100)}%</span>
          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, border: `1px solid ${s.amberBorder}`, background: s.amberTint, color: s.amber, fontWeight: 600 }}>{c.currency}</span>
          {!c.interestFree && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, border: `1px solid ${s.redBorder}`, background: s.redTint, color: s.red, fontWeight: 600 }}>Interest applies</span>}
        </div>
      </div>

      {/* MAIN */}
      <div className="loan-body">
        {/* SIDEBAR */}
        <div className="loan-sidebar">
          <div style={{ padding: "12px 10px 6px", fontSize: 10, fontWeight: 700, color: s.text3, letterSpacing: 1, textTransform: "uppercase" }}>Navigation</div>
          {navItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: "flex", alignItems: "center", gap: 9, padding: "9px 14px", cursor: "pointer",
                borderRadius: 8, margin: "2px 6px",
                color: activeTab === item.id ? s.blue : s.text2,
                fontSize: 12.5,
                background: activeTab === item.id ? s.blueTint : "transparent",
                fontWeight: activeTab === item.id ? 600 : 400,
                position: "relative",
                borderLeft: activeTab === item.id ? `2px solid ${s.blue}` : "2px solid transparent",
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 15, width: 18, textAlign: "center" }}>{item.icon}</span>
              {item.label}
              {item.id === "applications" && pendingApps.length > 0 && (
                <span style={{ position: "absolute", right: 10, background: activeTab === "applications" ? s.blue : s.red, color: "#fff", fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 10, minWidth: 16, textAlign: "center" }}>{pendingApps.length}</span>
              )}
            </div>
          ))}

          <div style={{ padding: "12px 10px 6px", marginTop: 16, fontSize: 10, fontWeight: 700, color: s.text3, letterSpacing: 1, textTransform: "uppercase" }}>Metrics</div>
          <div style={{ padding: "0 10px 10px" }}>
            <div style={{ fontSize: 11, color: s.text3, marginBottom: 4 }}>Recovery Rate</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: s.green, fontFamily: "monospace" }}>{recoveryRate}%</div>
            <div style={{ height: 5, background: s.bg4, borderRadius: 3, margin: "6px 0", overflow: "hidden" }}>
              <div style={{ height: 5, background: `linear-gradient(90deg, ${s.green}, ${s.blue})`, borderRadius: 3, width: `${Math.min(100, parseFloat(recoveryRate))}%`, transition: "width 0.6s ease" }} />
            </div>
            <div style={{ fontSize: 10, color: s.text3, marginTop: 8 }}>Pending Apps</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: s.amber, fontFamily: "monospace" }}>{pendingApps.length}</div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="loan-content">
          {/* METRICS */}
          <div className="loan-metrics">
            <MetricCard label="Active Loans" value={String(metrics.active)} sub="Currently repaying" color="blue" />
            <MetricCard label="Overdue" value={String(metrics.overdue)} sub="Requires action" color="red" />
            <MetricCard label="Total Outstanding" value={fmt(metrics.totalOutstanding, currentCountry)} sub="Loan book balance" color="amber" />
            <MetricCard label="Monthly Recovery" value={fmt(metrics.monthlyRecovery, currentCountry)} sub="Payroll deductions" color="green" />
            <MetricCard label="Total Disbursed" value={fmt(metrics.totalDisbursed, currentCountry)} sub="All time" color="purple" />
            <MetricCard label="Total Recovered" value={fmt(metrics.totalRepaid, currentCountry)} sub="Collected to date" color="teal" />
          </div>

          {/* TAB CONTENT */}
          <div className="loan-tab-content">
            {activeTab === "overview" && renderOverview()}
            {activeTab === "applications" && renderApplications()}
            {activeTab === "schedule" && renderSchedule()}
            {activeTab === "new" && renderNew()}
          </div>
        </div>
      </div>

      {/* DETAIL MODAL */}
      {detailLoan && <DetailModal loan={detailLoan} countryCode={currentCountry} onClose={() => setDetailLoanId(null)} onPayment={handlePayment} />}

      {/* REJECT MODAL */}
      {rejectAppId && <RejectModal onConfirm={handleReject} onClose={() => setRejectAppId(null)} />}
    </div>
  );
}