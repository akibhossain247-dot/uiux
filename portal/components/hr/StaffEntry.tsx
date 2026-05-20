import { useState, useCallback, useMemo, ChangeEvent, CSSProperties } from "react";
import { usePortalTheme } from "../../context/theme";
import { COUNTRIES, COUNTRY_OPTIONS, getCountryIdConfig, fmtCurrency } from "./countryData";

// ─── TYPES ───────────────────────────────────────────────────────────────────
interface AllowanceDeduction {
  generalAllowance: number; transportAllowance: number; backPayPlus: number;
  performanceAllowance: number; travelAllowance: number; proratedMonthlyAllowance: number;
  transportDeduction: number; courseDeduction: number; dormSiteDeduction: number;
  backPayMinus: number; foodDeduction: number; loanDeduction: number;
}
interface BonusIncentive {
  incentiveAllowance: number; performanceBonus: number; excessOTPay: number; excessSundayPhPay: number;
}
interface SalaryHeads {
  basicPay: number; otNormalPay: number; otSaturdayPay: number; otIncentiveAllowance: number;
  sundayPhPay: number; excessOTPay: number; mcPay: number; sdl: number; proratedAllowance: number;
  allowances: AllowanceDeduction; bonusIncentive: BonusIncentive;
}
interface DeductionHeads {
  generalDeductions: number; proratedHousingDeduction: number; proratedOtherDeduction: number;
  cpfEmployee: number; cpfEmployer: number; advanceRecovery: number; loanDeduction: number;
}
interface SalaryRecord {
  month: number; year: number; workingDays: number; totalWorkdaysOfMonth: number; totalSaturdays: number;
  normalWorkingHours: number; otNormalHours: number; otSaturdayHours: number; totalOtHours: number;
  otForPayslip: number; seventyTwoHourOT: number; seventyTwoHourOTPay: number; excessOTHours: number;
  sundayPhHours: number; sundaysOfMonth: number; sundayNormalHours: number;
  normalRate: number; otRate: number; phSundayRate: number;
  earningHeads: SalaryHeads; deductionHeads: DeductionHeads;
  gross: number; totalAllowances: number; totalDeductions: number; net: number;
  firstHalf: number; secondHalf: number;
  status: "paid" | "pending" | "processing"; paymentDate: string; bankAccount: string; remarks: string;
}
interface Employee {
  id: string; firstName: string; middleName: string; lastName: string;
  email: string; phone: string; alternativePhone: string;
  gender: string; religion: string; nationality: string; bloodGroup: string;
  maritalStatus: string; dateOfBirth: string; passportNumber: string;
  finNumber: string; workPermitExpiry: string; nidNumber: string; aadharNumber: string;
  panNumber: string; sssNumber: string; philhealthNo: string; pagibigNo: string;
  company: string; branch: string; department: string; designation: string;
  employmentType: string; reportingManager: string; sisterCompany: string; project: string;
  joiningDate: string; confirmationDate: string; status: "active" | "inactive";
  workingHours: number; normalRate: number; otRate: number; phSundayRate: number;
  monthlyAllowance: number; generalAllowance: number; transportAllowance: number;
  backPayPlus: number; performanceAllowance: number; travelAllowance: number;
  housingDeduction: number; otherDeduction: number; dormSiteDeduction: number;
  transportDeduction: number; courseDeduction: number; foodDeduction: number; loanDeduction: number;
  dormType: "D" | "N" | ""; nightShift: "N" | "Y" | "";
  emergencyContactName: string; emergencyContactPhone: string; emergencyContactRelation: string;
  presentAddress: string; permanentAddress: string;
  bankName: string; bankAccount: string; bankBranch: string; country: string;
  photo?: string; emergencyContactPhoto?: string; salaryHistory: SalaryRecord[];
}
interface Toast { msg: string; type: "success" | "danger" | "warn"; }
type ModalType = "create" | "edit" | "delete" | "salary" | "allowance" | null;
type FilterType = "all" | "active" | "inactive";
type TabType = "overview" | "personal" | "employment" | "salary";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const DEPARTMENTS = ["Construction", "Engineering", "Finance & Accounts", "Human Resources", "Information Technology", "Operations", "Procurement", "Legal & Compliance", "Project Management", "Safety & Quality", "Sales & Business Development"];
const DESIGNATIONS = ["Director", "Senior Manager", "Manager", "Assistant Manager", "Senior Engineer", "Engineer", "Project Manager", "Site Supervisor", "Foreman", "Senior Technician", "Technician", "Executive", "Junior Executive", "Administrator", "Support Staff"];
const EMP_TYPES = ["Full Time", "Part Time", "Contract", "Intern", "Trainee", "Probation"];
const COMPANIES = ["SP Group Holdings Pte Ltd", "SP Construction Pte Ltd", "TXX Construction Sdn Bhd", "TXX Singapore Pte Ltd", "SP Energy Solutions", "SP Logistics International", "SP Digital Technologies"];
const BRANCHES = ["HQ - Singapore", "Site Office - Tuas", "Site Office - Changi", "Regional Office - KL", "North Branch - Woodlands"];
const GENDERS = ["Male", "Female", "Other", "Prefer not to say"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"];
const RELIGIONS = ["Islam", "Hinduism", "Christianity", "Buddhism", "Sikhism", "Other"];
const NATIONALITIES = ["Singapore", "Malaysia", "India", "Bangladesh", "Indonesia", "Myanmar", "Sri Lanka", "Philippines", "China", "Other"];
const MARITAL = ["Single", "Married", "Divorced", "Widowed", "Separated"];
const MANAGERS = ["John Tan - Director", "Sarah Lee - HR Manager", "Ahmed Khan - Operations Head", "Wei Lin - Finance Head"];
const SISTER_COMPANIES = ["SP Group Holdings Pte Ltd", "SP Construction Pte Ltd", "TXX Construction Sdn Bhd", "TXX Singapore Pte Ltd", "SP Energy Solutions", "SP Logistics International", "SP Digital Technologies", "None / Not Applicable"];
const PROJECTS = ["Tuas Mega Port – Phase 1", "Tuas Mega Port – Phase 2", "Changi Airport T5", "Woodlands Checkpoint Expansion", "Jurong Island Petrochemical", "Tengah Eco Town", "Cross Island Line (CRL)", "North-South Corridor", "Punggol Digital District", "General / Admin", "Other"];
const RELATIONS = ["Father", "Mother", "Spouse", "Sibling", "Child", "Friend", "Other"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BANKS = ["DBS Bank", "OCBC Bank", "UOB", "POSB", "Standard Chartered", "CIMB Bank", "Maybank", "Hong Leong Finance"];
const SG_OT_CAP = 72;

// ─── WIZARD STEP META ─────────────────────────────────────────────────────────
const WIZARD_STEPS = [
  { id: 1, label: "Personal Info", desc: "Name, contact & demographics", icon: "👤", accent: "#B8860B", accentBg: "#FFF8DC", accentRgb: "184,134,11" },
  { id: 2, label: "Identity Docs", desc: "Passport, FIN & permits", icon: "🪪", accent: "#1A5FA8", accentBg: "#EBF3FF", accentRgb: "26,95,168" },
  { id: 3, label: "Organisation", desc: "Company, dept & role", icon: "🏢", accent: "#6B3FA0", accentBg: "#F3EEFF", accentRgb: "107,63,160" },
  { id: 4, label: "Pay Rate", desc: "Rates, hours & allowances", icon: "💰", accent: "#1A7A4A", accentBg: "#EDFAF3", accentRgb: "26,122,74" },
  { id: 5, label: "Banking", desc: "Bank & account details", icon: "🏦", accent: "#0B7DA0", accentBg: "#E8F7FD", accentRgb: "11,125,160" },
  { id: 6, label: "Emergency", desc: "Next-of-kin contact", icon: "🆘", accent: "#C0392B", accentBg: "#FEF2F2", accentRgb: "192,57,43" },
  { id: 7, label: "Address", desc: "Present & permanent address", icon: "📍", accent: "#B7691A", accentBg: "#FFF7ED", accentRgb: "183,105,26" },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
function calcAge(dob: string): number {
  if (!dob) return 30;
  const b = new Date(dob), t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) a--;
  return a;
}

// ─── PAYROLL ENGINE ───────────────────────────────────────────────────────────
function calcSalary(
  emp: Employee, workingDays: number, totalWorkdaysOfMonth: number, totalSaturdays: number,
  otNormalHours: number, otSaturdayHours: number, sundayPhHours: number, mcDays: number,
  generalAllowance: number, transportAllowance: number, backPayPlus: number,
  performanceAllowance: number, travelAllowance: number,
  transportDeduction: number, courseDeduction: number, dormSiteDeduction: number,
  backPayMinus: number, foodDeduction: number, loanDeduction: number,
  cpfEmployeeInput: number, cpfEmployerInput: number, advanceRecovery: number
): SalaryRecord {
  const now = new Date();
  const config = COUNTRIES[emp.country || "SG"] || COUNTRIES.SG;
  const age = calcAge(emp.dateOfBirth);

  const normalWorkingHours = workingDays * emp.workingHours;
  const totalOtHours = otNormalHours + otSaturdayHours;
  const seventyTwoHourOT = Math.min(totalOtHours, SG_OT_CAP);
  const excessOTHours = Math.max(0, totalOtHours - SG_OT_CAP);

  const basicPay = +(normalWorkingHours * emp.normalRate).toFixed(2);
  const otNormalPay = +(otNormalHours * emp.otRate).toFixed(2);
  const otSaturdayPay = +(otSaturdayHours * emp.otRate).toFixed(2);
  const incentiveAllowance = +(seventyTwoHourOT * emp.otRate * 0.5).toFixed(4);
  const excessOTPay = +(excessOTHours * emp.otRate).toFixed(2);
  const sundayPhPay = +(sundayPhHours * emp.phSundayRate).toFixed(2);
  const mcDailyRate = +(emp.normalRate * emp.workingHours).toFixed(2);
  const mcPay = +(mcDays * mcDailyRate).toFixed(2);

  const proratedAllowance = totalWorkdaysOfMonth > 0 ? +((workingDays / totalWorkdaysOfMonth) * emp.monthlyAllowance).toFixed(2) : 0;
  const proratedHousingDeduction = totalWorkdaysOfMonth > 0 ? +((workingDays / totalWorkdaysOfMonth) * emp.housingDeduction).toFixed(2) : 0;
  const proratedOtherDeduction = totalWorkdaysOfMonth > 0 ? +((workingDays / totalWorkdaysOfMonth) * emp.otherDeduction).toFixed(2) : 0;

  const baseForStat = basicPay + otNormalPay + otSaturdayPay + sundayPhPay;
  const wageToCalc = Math.min(baseForStat, config.wageCeiling);
  const rateConfig = config.rates.find((r: any) => age >= r.ageRange[0] && age < r.ageRange[1]) || config.rates[0];

  const cpfEmployee = cpfEmployeeInput > 0 ? cpfEmployeeInput : +(wageToCalc * rateConfig.employee).toFixed(2);
  const cpfEmployer = cpfEmployerInput > 0 ? cpfEmployerInput : +(wageToCalc * rateConfig.employer).toFixed(2);

  let sdl = 0;
  if (config.code === "SG") {
    sdl = +(baseForStat * (config.sdlRate || 0)).toFixed(4);
    if (sdl > (config.sdlCap || 2.15)) sdl = config.sdlCap || 2.15;
  }

  const totalAllowances = proratedAllowance + generalAllowance + transportAllowance + backPayPlus + performanceAllowance + travelAllowance;
  const gross = +(basicPay + otNormalPay + otSaturdayPay + sundayPhPay + mcPay + totalAllowances).toFixed(2);
  const totalDeductionsCalc = proratedHousingDeduction + proratedOtherDeduction + transportDeduction
    + courseDeduction + dormSiteDeduction + backPayMinus + foodDeduction + loanDeduction + cpfEmployee + advanceRecovery;
  const net = +(gross - totalDeductionsCalc).toFixed(2);
  const firstHalf = +(net / 2).toFixed(2);
  const secondHalf = +(net - firstHalf).toFixed(2);

  return {
    month: now.getMonth(), year: now.getFullYear(),
    workingDays, totalWorkdaysOfMonth, totalSaturdays,
    normalWorkingHours, otNormalHours, otSaturdayHours, totalOtHours,
    otForPayslip: totalOtHours / 2, seventyTwoHourOT,
    seventyTwoHourOTPay: +(seventyTwoHourOT * emp.otRate).toFixed(2),
    excessOTHours, sundayPhHours, sundaysOfMonth: 4, sundayNormalHours: 32,
    normalRate: emp.normalRate, otRate: emp.otRate, phSundayRate: emp.phSundayRate,
    earningHeads: {
      basicPay, otNormalPay, otSaturdayPay, otIncentiveAllowance: incentiveAllowance,
      sundayPhPay, excessOTPay, mcPay, sdl, proratedAllowance,
      allowances: { generalAllowance, transportAllowance, backPayPlus, performanceAllowance, travelAllowance, proratedMonthlyAllowance: proratedAllowance, transportDeduction, courseDeduction, dormSiteDeduction, backPayMinus, foodDeduction, loanDeduction },
      bonusIncentive: { incentiveAllowance, performanceBonus: performanceAllowance, excessOTPay, excessSundayPhPay: 0 },
    },
    deductionHeads: { generalDeductions: transportDeduction + courseDeduction + dormSiteDeduction, proratedHousingDeduction, proratedOtherDeduction, cpfEmployee, cpfEmployer, advanceRecovery, loanDeduction },
    gross: +gross, totalAllowances: +totalAllowances.toFixed(2),
    totalDeductions: +totalDeductionsCalc.toFixed(2), net, firstHalf, secondHalf,
    status: "pending", paymentDate: "", bankAccount: emp.bankAccount, remarks: "BANK",
  };
}

const genHistory = (emp: Employee): SalaryRecord[] => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const wd = 20 + Math.floor(Math.random() * 5);
    const sat = 2 + Math.floor(Math.random() * 2);
    const otN = Math.floor(Math.random() * 50) + 20;
    const otS = sat * (emp.workingHours / 2);
    const sun = Math.random() > 0.6 ? Math.floor(Math.random() * 24) + 8 : 0;
    const rec = calcSalary(emp, wd, 26, sat, otN, otS, sun, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    rec.month = d.getMonth(); rec.year = d.getFullYear();
    rec.status = i < 5 ? "paid" : "pending";
    rec.paymentDate = i < 5 ? `${7 + i}-${MONTHS[d.getMonth()]}-${d.getFullYear()}` : "";
    return rec;
  });
};

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────
const SAMPLE_EMPS: Employee[] = ([
  { id: "SPW-123", firstName: "Mia MD", middleName: "", lastName: "Sujon", email: "mia.sujon@spgroup.com", phone: "+65 9123 0001", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "O+", maritalStatus: "Married", dateOfBirth: "1985-03-15", passportNumber: "BN1234567", finNumber: "G1234567P", workPermitExpiry: "31/12/2026", company: "SP Construction Pte Ltd", branch: "Site Office - Tuas", department: "Construction", designation: "Foreman", employmentType: "Contract", reportingManager: "John Tan - Director", joiningDate: "01/01/2024", confirmationDate: "", status: "active", workingHours: 8, normalRate: 19, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 0, generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0, housingDeduction: 0, otherDeduction: 0, dormSiteDeduction: 0, transportDeduction: 0, courseDeduction: 0, foodDeduction: 0, loanDeduction: 0, dormType: "D", nightShift: "N", emergencyContactName: "Sujon Family", emergencyContactPhone: "+880 1700 0001", emergencyContactRelation: "Spouse", presentAddress: "Workers Dormitory, Tuas Crescent, Singapore", permanentAddress: "Dhaka, Bangladesh", bankName: "DBS Bank", bankAccount: "DBS 448-07055-7", bankBranch: "Tuas Branch", country: "SG", salaryHistory: [] },
  { id: "SPW-175", firstName: "Chowdhury Mohammad", middleName: "", lastName: "Ahiduzzaman", email: "cm.ahiduzzaman@spgroup.com", phone: "+65 9175 0002", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "A+", maritalStatus: "Single", dateOfBirth: "1992-07-22", passportNumber: "BN7654321", finNumber: "G7654321P", workPermitExpiry: "30/06/2025", company: "SP Construction Pte Ltd", branch: "Site Office - Tuas", department: "Construction", designation: "Senior Technician", employmentType: "Contract", reportingManager: "Ahmed Khan - Operations Head", joiningDate: "01/03/2023", confirmationDate: "01/09/2023", status: "active", workingHours: 8, normalRate: 24, otRate: 4.91, phSundayRate: 6.0, monthlyAllowance: 0, generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0, housingDeduction: 0, otherDeduction: 0, dormSiteDeduction: 0, transportDeduction: 0, courseDeduction: 0, foodDeduction: 0, loanDeduction: 0, dormType: "D", nightShift: "N", emergencyContactName: "Ahiduzzaman Family", emergencyContactPhone: "+880 1700 0002", emergencyContactRelation: "Father", presentAddress: "Workers Dormitory, Changi, Singapore", permanentAddress: "Chittagong, Bangladesh", bankName: "OCBC Bank", bankAccount: "OCBC 002-22345-6", bankBranch: "Changi Branch", country: "SG", salaryHistory: [] },
  { id: "TXXCONS-012", firstName: "Than", middleName: "", lastName: "Soe", email: "than.soe@txxcons.com", phone: "+65 9012 0012", alternativePhone: "", gender: "Male", religion: "Buddhism", nationality: "Myanmar", bloodGroup: "B+", maritalStatus: "Married", dateOfBirth: "1988-11-10", passportNumber: "MY5555555", finNumber: "G5555555P", workPermitExpiry: "31/12/2025", company: "TXX Construction Sdn Bhd", branch: "Site Office - Changi", department: "Construction", designation: "Technician", employmentType: "Contract", reportingManager: "Ahmed Khan - Operations Head", joiningDate: "01/01/2024", confirmationDate: "", status: "active", workingHours: 8, normalRate: 22, otRate: 4.13, phSundayRate: 5.5, monthlyAllowance: 1160, generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0, housingDeduction: 400, otherDeduction: 400, dormSiteDeduction: 0, transportDeduction: 0, courseDeduction: 0, foodDeduction: 0, loanDeduction: 0, dormType: "D", nightShift: "N", emergencyContactName: "Than Family", emergencyContactPhone: "+95 9 7776666", emergencyContactRelation: "Spouse", presentAddress: "Workers Dorm, Changi South, Singapore", permanentAddress: "Yangon, Myanmar", bankName: "DBS Bank", bankAccount: "DBS 003-33345-6", bankBranch: "Changi Branch", country: "SG", salaryHistory: [] },
  { id: "TXXCONS-028", firstName: "Roy Susmoy", middleName: "", lastName: "Kumar", email: "roy.kumar@txxcons.com", phone: "+65 9028 0028", alternativePhone: "", gender: "Male", religion: "Hinduism", nationality: "Bangladesh", bloodGroup: "AB+", maritalStatus: "Single", dateOfBirth: "1995-09-05", passportNumber: "BN3333333", finNumber: "G3333333P", workPermitExpiry: "31/03/2026", company: "TXX Construction Sdn Bhd", branch: "Site Office - Tuas", department: "Construction", designation: "Technician", employmentType: "Contract", reportingManager: "John Tan - Director", joiningDate: "10/08/2023", confirmationDate: "", status: "active", workingHours: 8, normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1200, generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0, housingDeduction: 400, otherDeduction: 400, dormSiteDeduction: 0, transportDeduction: 0, courseDeduction: 0, foodDeduction: 0, loanDeduction: 0, dormType: "D", nightShift: "N", emergencyContactName: "Kumar Family", emergencyContactPhone: "+880 1700 0028", emergencyContactRelation: "Father", presentAddress: "Workers Dorm, Tuas, Singapore", permanentAddress: "Sylhet, Bangladesh", bankName: "UOB", bankAccount: "UOB 004-44345-6", bankBranch: "Tuas Branch", country: "SG", salaryHistory: [] },
  { id: "SPW-227", firstName: "Ahmed MD", middleName: "", lastName: "Lalon", email: "ahmed.lalon@spgroup.com", phone: "+65 9227 0227", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "O-", maritalStatus: "Married", dateOfBirth: "1980-02-28", passportNumber: "BN9999999", finNumber: "G9999999P", workPermitExpiry: "01/01/2027", company: "SP Construction Pte Ltd", branch: "Site Office - Tuas", department: "Construction", designation: "Foreman", employmentType: "Full Time", reportingManager: "John Tan - Director", joiningDate: "05/03/2020", confirmationDate: "05/09/2020", status: "active", workingHours: 8, normalRate: 19.01, otRate: 3.56, phSundayRate: 4.75, monthlyAllowance: 1106, generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0, housingDeduction: 400, otherDeduction: 400, dormSiteDeduction: 0, transportDeduction: 0, courseDeduction: 0, foodDeduction: 0, loanDeduction: 0, dormType: "D", nightShift: "N", emergencyContactName: "Lalon Family", emergencyContactPhone: "+880 1700 0227", emergencyContactRelation: "Spouse", presentAddress: "Workers Dorm, Tuas, Singapore", permanentAddress: "Rajshahi, Bangladesh", bankName: "DBS Bank", bankAccount: "DBS 005-55345-6", bankBranch: "Tuas Branch", country: "SG", salaryHistory: [] },
  { id: "SPW-198", firstName: "Islam", middleName: "", lastName: "Jahedul", email: "islam.jahedul@spgroup.com", phone: "+65 9198 0198", alternativePhone: "", gender: "Male", religion: "Islam", nationality: "Bangladesh", bloodGroup: "B-", maritalStatus: "Single", dateOfBirth: "1993-06-12", passportNumber: "BN2222222", finNumber: "G2222222P", workPermitExpiry: "30/09/2025", company: "SP Construction Pte Ltd", branch: "Site Office - Changi", department: "Construction", designation: "Technician", employmentType: "Contract", reportingManager: "Ahmed Khan - Operations Head", joiningDate: "03/02/2024", confirmationDate: "", status: "inactive", workingHours: 8, normalRate: 22, otRate: 4.125, phSundayRate: 5.5, monthlyAllowance: 1200, generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0, housingDeduction: 400, otherDeduction: 400, dormSiteDeduction: 0, transportDeduction: 0, courseDeduction: 0, foodDeduction: 0, loanDeduction: 0, dormType: "D", nightShift: "N", emergencyContactName: "Jahedul Family", emergencyContactPhone: "+880 1700 0198", emergencyContactRelation: "Father", presentAddress: "Workers Dorm, Changi, Singapore", permanentAddress: "Comilla, Bangladesh", bankName: "OCBC Bank", bankAccount: "OCBC 006-66345-6", bankBranch: "Changi Branch", country: "SG", salaryHistory: [] },
] as Employee[]).map(e => ({
  ...e,
  nidNumber: e.nidNumber || "", aadharNumber: e.aadharNumber || "", panNumber: e.panNumber || "",
  sssNumber: e.sssNumber || "", philhealthNo: e.philhealthNo || "", pagibigNo: e.pagibigNo || "",
  sisterCompany: e.sisterCompany || "", project: e.project || "",
  salaryHistory: genHistory(e),
}));

const EMPTY_FORM: Employee = {
  id: "", firstName: "", middleName: "", lastName: "", email: "", phone: "", alternativePhone: "",
  gender: "", religion: "", nationality: "", bloodGroup: "", maritalStatus: "", dateOfBirth: "",
  passportNumber: "", finNumber: "", workPermitExpiry: "", nidNumber: "", aadharNumber: "",
  panNumber: "", sssNumber: "", philhealthNo: "", pagibigNo: "",
  company: "", branch: "", department: "", designation: "", employmentType: "",
  reportingManager: "", sisterCompany: "", project: "", joiningDate: "", confirmationDate: "", status: "active",
  workingHours: 8, normalRate: 0, otRate: 0, phSundayRate: 0,
  monthlyAllowance: 0, generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0,
  housingDeduction: 0, otherDeduction: 0, dormSiteDeduction: 0, transportDeduction: 0, courseDeduction: 0, foodDeduction: 0, loanDeduction: 0,
  dormType: "D", nightShift: "N",
  emergencyContactName: "", emergencyContactPhone: "", emergencyContactRelation: "",
  presentAddress: "", permanentAddress: "",
  bankName: "", bankAccount: "", bankBranch: "", country: "SG",
  photo: "", emergencyContactPhoto: "", salaryHistory: [],
};

const genId = () => `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
const initials = (e: Partial<Employee>) => `${e.firstName?.[0] || ""}${e.lastName?.[0] || ""}`.toUpperCase();
const fullName = (e: Partial<Employee>) => [e.firstName, e.middleName, e.lastName].filter(Boolean).join(" ");
const fmtNum = (n: number) => (n || 0).toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const SGD = (n: number) => `SGD ${fmtNum(n)}`;
const monthLabel = (m: number, y: number) => `${MONTHS[m]} ${y}`;

const AVATAR_COLORS = [
  { bg: "#FEF3C7", color: "#92400E" }, { bg: "#DBEAFE", color: "#1E40AF" },
  { bg: "#D1FAE5", color: "#065F46" }, { bg: "#EDE9FE", color: "#5B21B6" },
  { bg: "#FCE7F3", color: "#9D174D" }, { bg: "#FEF9C3", color: "#713F12" },
];
const getAvatar = (id: string | null) => AVATAR_COLORS[(id?.charCodeAt(4) || 0) % AVATAR_COLORS.length];

const Icon = {
  plus: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>,
  edit: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z" /></svg>,
  trash: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3,6 5,6 21,6" /><path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2" /></svg>,
  search: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>,
  chevD: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6,9 12,15 18,9" /></svg>,
  chevU: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18,15 12,9 6,15" /></svg>,
  user: <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.8"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>,
  money: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>,
  check: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20,6 9,17 4,12" /></svg>,
  close: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  warn: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  gift: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></svg>,
  arrowL: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15,18 9,12 15,6" /></svg>,
  arrowR: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9,18 15,12 9,6" /></svg>,
};

// ─── FIELD SUB-COMPONENTS ─────────────────────────────────────────────────────
interface FProps { label: string; req?: boolean; name: string; value: string | number; type?: string; placeholder?: string; readOnly?: boolean; onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void; }
const F = ({ label, req, name, value, type = "text", placeholder, readOnly, onChange }: FProps) => (
  <div className={`fgrp${req ? " req" : ""}`}>
    <label>{label}</label>
    <input type={type} name={name} value={value} placeholder={placeholder} readOnly={readOnly} onChange={onChange}
      style={readOnly ? { background: "var(--c-bg2)", color: "var(--c-text3)", cursor: "default" } : undefined} />
  </div>
);

interface SProps { label: string; req?: boolean; name: string; value: string | number; options: (string | { value: string; label: string })[]; onChange: (e: ChangeEvent<HTMLSelectElement>) => void; }
const S = ({ label, req, name, value, options, onChange }: SProps) => (
  <div className={`fgrp${req ? " req" : ""}`}>
    <label>{label}</label>
    <select name={name} value={value} onChange={onChange}>
      <option value="">— select —</option>
      {options.map(o => typeof o === "string"
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>
      )}
    </select>
  </div>
);

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function StaffEntry() {
  const [emps, setEmps] = useState<Employee[]>(SAMPLE_EMPS);
  const [selId, setSelId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<TabType>("overview");
  const [modal, setModal] = useState<ModalType>(null);
  const [form, setForm] = useState<Employee>(EMPTY_FORM);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [wizardStep, setWizardStep] = useState(1);
  const [salaryForm, setSalaryForm] = useState({
    workingDays: 20, totalWorkdays: 26, saturdays: 2,
    otNormal: 0, otSaturday: 0, sundayPh: 0, mcDays: 0,
    generalAllowance: 0, transportAllowance: 0, backPayPlus: 0, performanceAllowance: 0, travelAllowance: 0,
    transportDeduction: 0, courseDeduction: 0, dormSiteDeduction: 0, backPayMinus: 0,
    foodDeduction: 0, loanDeduction: 0, cpfEmployee: 0, cpfEmployer: 0, advanceRecovery: 0,
  });
  const [salaryTab, setSalaryTab] = useState<"input" | "preview">("input");

  const { radiusSm } = usePortalTheme();

  // ── LIVE PAY PROJECTION ──
  const payProj = useMemo(() => {
    const basicPay = +(form.workingHours * 26 * form.normalRate).toFixed(2);
    const totalAllow = (form.monthlyAllowance || 0) + (form.generalAllowance || 0) + (form.transportAllowance || 0)
      + (form.backPayPlus || 0) + (form.performanceAllowance || 0) + (form.travelAllowance || 0);
    const totalDed = (form.housingDeduction || 0) + (form.otherDeduction || 0) + (form.dormSiteDeduction || 0)
      + (form.transportDeduction || 0) + (form.courseDeduction || 0) + (form.foodDeduction || 0) + (form.loanDeduction || 0);
    const net = +(basicPay + totalAllow - totalDed).toFixed(2);
    const maxEarn = Math.max(basicPay, form.monthlyAllowance || 0, form.generalAllowance || 0, form.transportAllowance || 0, form.performanceAllowance || 0, 1);
    const maxDed = Math.max(form.housingDeduction || 0, form.dormSiteDeduction || 0, form.transportDeduction || 0, form.otherDeduction || 0, 1);
    return { basicPay, totalAllow, totalDed, net, maxEarn, maxDed };
  }, [form.workingHours, form.normalRate, form.monthlyAllowance, form.generalAllowance, form.transportAllowance, form.backPayPlus, form.performanceAllowance, form.travelAllowance, form.housingDeduction, form.otherDeduction, form.dormSiteDeduction, form.transportDeduction, form.courseDeduction, form.foodDeduction, form.loanDeduction]);

  // ─── CSS ──────────────────────────────────────────────────────────────────
  const css = useMemo(() => `
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Libre+Baskerville:wght@400;700&family=Fira+Code:wght@400;500;600;700&display=swap');

    .se {
      --c-bg:        #FAF8F5; --c-bg2: #F3F0EB; --c-bg3: #EAE6DF; --c-bg4: #E0DBD3;
      --c-border:    rgba(180,165,145,0.55); --c-border2: rgba(180,165,145,0.30);
      --c-text:      #1C1A17; --c-text2: #4A4540; --c-text3: #8B8178;
      --c-gold:      #B8860B; --c-gold-l: #D4A017; --c-gold-bg: #FFF8E6;
      --c-green:     #1A7A4A; --c-green-l: #22A05A; --c-green-bg: #ECFAF2;
      --c-blue:      #1A5FA8; --c-blue-l: #2B72C8;  --c-blue-bg: #EBF3FF;
      --c-red:       #C0392B; --c-red-bg: #FEF2F2;
      --c-amber:     #B7691A; --c-amber-bg: #FFF4E0;
      --c-purple:    #6B3FA0; --c-purple-bg: #F5EFFF;
      --c-cyan:      #0B7DA0; --c-cyan-bg: #E8F7FD;
      --c-teal:      #0F7060;
      --font:        'Nunito', sans-serif;
      --mono:        'Fira Code', monospace;
      --display:     'Libre Baskerville', serif;
      --r:           ${radiusSm}px;
      font-family:   var(--font); background: var(--c-bg); color: var(--c-text);
      display: flex; flex-direction: column; height: calc(100vh - 100px);
      overflow: hidden; border: 1px solid var(--c-border); border-radius: var(--r);
      font-size: 13px; box-shadow: 0 2px 20px rgba(180,165,145,0.18);
    }

    /* ── TOPBAR ── */
    .se-top { display:flex; align-items:center; justify-content:space-between; padding:11px 20px; background:linear-gradient(135deg,#FFF8EE 0%,#FFF3E0 100%); border-bottom:1px solid var(--c-border); gap:12px; flex-shrink:0; }
    .se-brand { display:flex; align-items:center; gap:8px; }
    .se-brand-pill { background:linear-gradient(135deg,#B8860B,#D4A017); color:#FFF8E6; font-family:var(--font); font-weight:900; font-size:10px; padding:3px 10px; border-radius:5px; letter-spacing:0.8px; text-transform:uppercase; box-shadow:0 2px 6px rgba(184,134,11,0.3); }
    .se-brand-name { font-family:var(--display); font-weight:700; font-size:14px; color:var(--c-text); letter-spacing:-0.2px; }
    .se-stats { display:flex; gap:0; }
    .se-stat { display:flex; flex-direction:column; align-items:center; padding:0 16px; border-right:1px solid var(--c-border2); }
    .se-stat:last-child { border-right:none; padding-right:0; }
    .se-stat-n { font-family:var(--mono); font-size:18px; font-weight:700; line-height:1.1; }
    .se-stat-l { font-size:8px; font-weight:700; color:var(--c-text3); text-transform:uppercase; letter-spacing:1px; margin-top:2px; }

    /* ── LAYOUT ── */
    .se-body { display:flex; flex:1; min-height:0; overflow:hidden; }

    /* ── LIST PANEL ── */
    .se-list { width:285px; border-right:1px solid var(--c-border); display:flex; flex-direction:column; background:var(--c-bg2); flex-shrink:0; }
    .se-list-tools { padding:12px; display:flex; flex-direction:column; gap:8px; border-bottom:1px solid var(--c-border); }
    .se-search { display:flex; align-items:center; gap:7px; background:#FFFFFF; padding:7px 11px; border-radius:8px; border:1px solid var(--c-border); box-shadow:0 1px 4px rgba(180,165,145,0.12); }
    .se-search:focus-within { border-color:var(--c-gold); box-shadow:0 0 0 3px rgba(212,160,23,0.1); }
    .se-search input { background:none; border:none; color:var(--c-text); font-size:12px; width:100%; outline:none; font-family:var(--font); }
    .se-filters { display:flex; gap:5px; }
    .se-chip { padding:4px 11px; border-radius:20px; font-size:10px; font-weight:700; border:1px solid var(--c-border); background:#FFFFFF; color:var(--c-text3); cursor:pointer; transition:0.15s; font-family:var(--font); }
    .se-chip:hover { border-color:var(--c-gold); color:var(--c-gold); background:var(--c-gold-bg); }
    .se-chip.on { background:var(--c-gold); color:#FFF8E6; border-color:var(--c-gold); box-shadow:0 2px 6px rgba(184,134,11,0.25); }
    .se-list-bar { padding:8px 12px; display:flex; align-items:center; gap:6px; border-bottom:1px solid var(--c-border); background:#FFFFFF; }
    .se-cnt { margin-left:auto; font-size:10px; font-weight:700; color:var(--c-text3); font-family:var(--mono); }
    .se-scroll { flex:1; overflow-y:auto; background:var(--c-bg2); }

    /* ── EMP ROW ── */
    .se-row { display:flex; align-items:center; gap:9px; padding:10px 12px; cursor:pointer; transition:0.12s; border-bottom:1px solid var(--c-border2); position:relative; }
    .se-row:hover { background:#FFFFFF; }
    .se-row.sel { background:var(--c-gold-bg); }
    .se-row.sel::before { content:""; position:absolute; left:0; top:0; bottom:0; width:3px; background:var(--c-gold); border-radius:0 3px 3px 0; }
    .se-av { width:33px; height:33px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:11px; flex-shrink:0; font-family:var(--display); box-shadow:0 1px 4px rgba(0,0,0,0.08); }
    .se-rname { font-weight:700; font-size:12px; color:var(--c-text); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .se-rsub { font-size:10px; color:var(--c-text3); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:1px; font-family:var(--mono); }
    .se-dot { width:6px; height:6px; border-radius:50%; flex-shrink:0; }
    .se-dot.active   { background:var(--c-green); box-shadow:0 0 5px rgba(34,160,90,0.45); }
    .se-dot.inactive { background:var(--c-text3); }

    /* ── DETAIL PANEL ── */
    .se-detail { flex:1; display:flex; flex-direction:column; overflow-y:auto; background:var(--c-bg); }
    .se-empty { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:40px; color:var(--c-text3); }
    .se-empty-icon { width:100px; height:100px; border-radius:50%; background:var(--c-bg3); display:flex; align-items:center; justify-content:center; margin-bottom:18px; border:2px dashed var(--c-border); }
    .se-empty-h { font-family:var(--display); font-size:16px; font-weight:700; color:var(--c-text2); margin-bottom:6px; }
    .se-empty-s { font-size:12px; color:var(--c-text3); text-align:center; max-width:260px; line-height:1.7; }

    /* ── DETAIL HEADER ── */
    .se-dh { padding:18px 22px 0; border-bottom:1px solid var(--c-border); background:linear-gradient(135deg,#FFFDF8 0%,#FFF8EE 100%); flex-shrink:0; }
    .se-dt { display:flex; gap:14px; align-items:flex-start; margin-bottom:14px; }
    .se-d-av { width:60px; height:60px; border-radius:14px; display:flex; align-items:center; justify-content:center; font-size:22px; font-weight:900; flex-shrink:0; font-family:var(--display); box-shadow:0 4px 12px rgba(0,0,0,0.1); }
    .se-dname { font-family:var(--display); font-size:20px; font-weight:700; color:var(--c-text); letter-spacing:-0.3px; line-height:1.15; margin-bottom:4px; }
    .se-dsub { font-size:11px; color:var(--c-text3); margin-bottom:8px; }
    .se-dbadges { display:flex; gap:5px; flex-wrap:wrap; }
    .bx { padding:2px 9px; border-radius:4px; font-size:9px; font-weight:800; text-transform:uppercase; letter-spacing:0.5px; }
    .bx-active    { background:var(--c-green-bg); color:var(--c-green);  border:1px solid rgba(34,160,90,0.3); }
    .bx-inactive  { background:var(--c-bg3);      color:var(--c-text3);  border:1px solid var(--c-border); }
    .bx-info      { background:var(--c-blue-bg);  color:var(--c-blue);   border:1px solid rgba(43,114,200,0.25); }
    .bx-paid      { background:var(--c-green-bg); color:var(--c-green);  border:1px solid rgba(34,160,90,0.25); }
    .bx-pending   { background:var(--c-amber-bg); color:var(--c-amber);  border:1px solid rgba(183,105,26,0.3); }
    .bx-processing{ background:var(--c-blue-bg);  color:var(--c-blue);   border:1px solid rgba(43,114,200,0.25); }
    .bx-gold      { background:var(--c-gold-bg);  color:var(--c-gold);   border:1px solid rgba(212,160,23,0.3); }
    .bx-mono      { padding:2px 8px; border-radius:4px; background:var(--c-bg3); border:1px solid var(--c-border); font-size:10px; font-family:var(--mono); color:var(--c-text3); }
    .se-dact { display:flex; gap:5px; margin-left:auto; flex-shrink:0; }

    /* ── TABS ── */
    .se-tabs { display:flex; margin-top:2px; }
    .se-tab { background:none; border:none; padding:10px 16px; font-size:12px; font-weight:700; color:var(--c-text3); cursor:pointer; position:relative; transition:0.15s; font-family:var(--font); letter-spacing:0.2px; }
    .se-tab:hover { color:var(--c-text2); }
    .se-tab.on { color:var(--c-gold); background:linear-gradient(180deg,transparent 0%,rgba(184,134,11,0.06) 100%); }
    .se-tab.on::after { content:""; position:absolute; bottom:-1px; left:0; right:0; height:2.5px; background:var(--c-gold); border-radius:2px 2px 0 0; }

    /* ── DETAIL BODY ── */
    .se-db { padding:18px; display:flex; flex-direction:column; gap:14px; }
    .card { background:#FFFFFF; border:1px solid var(--c-border); border-radius:12px; padding:16px; box-shadow:0 1px 6px rgba(180,165,145,0.1); }
    .card-hd { display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; }
    .card-t { font-family:var(--font); font-size:10px; font-weight:800; color:var(--c-text2); text-transform:uppercase; letter-spacing:1.2px; }
    .ig { display:grid; grid-template-columns:repeat(auto-fill, minmax(180px, 1fr)); gap:12px; }
    .ii label { font-size:9px; font-weight:700; color:var(--c-text3); text-transform:uppercase; letter-spacing:0.7px; display:block; margin-bottom:3px; }
    .ii .v { font-size:13px; font-weight:500; color:var(--c-text); }
    .ii .v.e { color:var(--c-text3); font-style:italic; font-weight:400; }
    .ii .v.m { font-family:var(--mono); font-size:11.5px; }
    .s2 { grid-column:span 2; }

    /* ── RATE STRIP ── */
    .rs { display:flex; gap:7px; flex-wrap:wrap; margin-top:10px; }
    .rb { display:flex; flex-direction:column; align-items:center; padding:7px 13px; border-radius:9px; border:1px solid var(--c-border); background:linear-gradient(135deg,#FFFDF8,#FFF8EE); gap:2px; }
    .rb-l { font-size:8px; font-weight:700; color:var(--c-text3); text-transform:uppercase; letter-spacing:0.5px; }
    .rb-v { font-family:var(--mono); font-size:13px; font-weight:700; color:var(--c-gold); }

    /* ── NET BANNER ── */
    .net-ban { background:linear-gradient(135deg,#0A4D2A 0%,#0F6B3A 60%,#0A4D2A 100%); border-radius:10px; padding:16px 20px; display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; box-shadow:0 4px 14px rgba(15,107,58,0.25); }
    .nb-label { font-size:10px; font-weight:700; opacity:0.85; text-transform:uppercase; letter-spacing:1px; color:#A7F3D0; }
    .nb-sub   { font-size:10px; opacity:0.65; margin-top:4px; color:#A7F3D0; }
    .nb-amt   { font-family:var(--mono); font-size:24px; font-weight:700; color:#6EE7B7; }
    .nb-split { font-family:var(--mono); font-size:11px; color:rgba(110,231,183,0.75); margin-top:4px; }

    /* ── HOURS ── */
    .hg { display:grid; grid-template-columns:repeat(auto-fill, minmax(120px, 1fr)); gap:8px; margin-bottom:12px; }
    .hb { border:1px solid var(--c-border); border-radius:9px; padding:9px 11px; background:var(--c-bg2); }
    .hb-l { font-size:8px; font-weight:700; color:var(--c-text3); text-transform:uppercase; letter-spacing:0.6px; }
    .hb-v { font-family:var(--mono); font-size:16px; font-weight:700; color:var(--c-text); margin-top:2px; }
    .hb-s { font-size:9px; color:var(--c-text3); margin-top:1px; }

    /* ── HEAD GRID ── */
    .hwg { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px; }
    .hbox { border:1px solid var(--c-border); border-radius:10px; padding:12px; background:var(--c-bg2); }
    .hbt { font-size:9px; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; margin-bottom:10px; display:flex; align-items:center; gap:5px; }
    .hr { display:flex; align-items:center; justify-content:space-between; padding:5px 0; border-bottom:1px solid var(--c-border2); }
    .hr:last-child { border-bottom:none; }
    .hl { display:flex; align-items:center; gap:5px; font-size:11px; color:var(--c-text2); }
    .hv { font-family:var(--mono); font-size:11px; font-weight:700; }
    .hst { display:flex; justify-content:space-between; margin-top:8px; padding-top:8px; border-top:1.5px solid var(--c-border); font-weight:800; font-size:11px; }
    .t-g { color:var(--c-green); } .t-r { color:var(--c-red); } .t-a { color:var(--c-amber); }
    .t-b { color:var(--c-blue); } .t-p { color:var(--c-purple); } .t-m { color:var(--c-text3); } .t-c { color:var(--c-cyan); }

    /* ── OT CAP BOX ── */
    .ot-cap-box { background:var(--c-purple-bg); border:1px solid rgba(107,63,160,0.2); border-radius:8px; padding:10px 12px; margin-bottom:10px; }
    .ot-cap-title { font-size:9px; font-weight:800; color:var(--c-purple); text-transform:uppercase; letter-spacing:0.8px; margin-bottom:6px; }
    .ot-cap-row { display:flex; justify-content:space-between; font-size:11px; padding:3px 0; }
    .ot-cap-key { color:var(--c-text3); }
    .ot-cap-val { font-family:var(--mono); font-weight:700; }

    /* ── ALLOWANCE ── */
    .allow-section { margin-top:10px; }
    .allow-title { font-size:9px; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; color:var(--c-cyan); margin-bottom:8px; padding-bottom:6px; border-bottom:1px dashed rgba(11,125,160,0.3); display:flex; align-items:center; gap:5px; }
    .allow-row { display:flex; justify-content:space-between; padding:5px 8px; border-radius:6px; background:var(--c-cyan-bg); border:1px solid rgba(11,125,160,0.15); margin-bottom:4px; font-size:11px; }

    /* ── LEDGER TABLE ── */
    .ltable { width:100%; border-collapse:collapse; font-size:11px; }
    .ltable th { text-align:left; padding:8px 7px; border-bottom:1px solid var(--c-border); color:var(--c-text3); text-transform:uppercase; font-size:8px; letter-spacing:0.7px; font-weight:700; white-space:nowrap; background:var(--c-bg2); }
    .ltable td { padding:9px 7px; border-bottom:1px solid var(--c-border2); }
    .ltable tr:hover td { background:var(--c-bg2); }
    .ltable tr.cur td { background:var(--c-gold-bg); }
    .num { font-family:var(--mono); text-align:right; }
    .cur-tag { display:inline-flex; align-items:center; padding:1px 6px; border-radius:3px; font-size:8px; font-weight:800; background:var(--c-gold-bg); color:var(--c-gold); border:1px solid rgba(212,160,23,0.3); margin-left:5px; }

    /* ── ERP ACCORDION ── */
    .erp-list { display:flex; flex-direction:column; gap:5px; }
    .erp-item { border:1px solid var(--c-border); border-radius:10px; overflow:hidden; }
    .erp-hdr { display:flex; align-items:center; gap:8px; padding:10px 14px; cursor:pointer; transition:0.12s; background:var(--c-bg2); flex-wrap:wrap; }
    .erp-hdr:hover { background:var(--c-bg3); }
    .erp-mon { font-family:var(--mono); font-size:11px; font-weight:700; color:var(--c-text); }
    .erp-net { margin-left:auto; font-family:var(--mono); font-size:12px; font-weight:800; color:var(--c-green); }
    .erp-body { padding:12px 14px; border-top:1px solid var(--c-border); background:#FFFFFF; }
    .esec { margin-bottom:12px; }
    .esec-t { font-size:8px; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; color:var(--c-text3); margin-bottom:7px; padding-bottom:5px; border-bottom:1px solid var(--c-border); }
    .ekvg { display:grid; grid-template-columns:1fr 1fr; gap:4px; }
    .ekv { display:flex; justify-content:space-between; padding:4px 7px; border-radius:5px; background:var(--c-bg2); }
    .ekv .k { font-size:10px; color:var(--c-text3); }
    .ekv .v { font-family:var(--mono); font-size:10px; font-weight:700; }
    .etr { display:flex; justify-content:space-between; align-items:center; padding:8px 7px; border-top:1.5px solid var(--c-border); margin-top:6px; font-weight:800; }
    .enet { background:var(--c-green-bg); border-radius:8px; padding:10px 12px; border:1px solid rgba(34,160,90,0.2); }
    .enet-label   { font-size:9px; font-weight:800; color:var(--c-text3); text-transform:uppercase; }
    .enet-formula { font-size:10px; color:var(--c-text3); margin-top:2px; }
    .enet-amt     { font-family:var(--mono); font-size:18px; font-weight:800; color:var(--c-green); }

    /* ── FORM FIELDS (shared) ── */
    .fgrp { display:flex; flex-direction:column; gap:5px; }
    .fgrp label { font-size:10px; font-weight:800; color:var(--c-text3); text-transform:uppercase; letter-spacing:0.6px; }
    .fgrp input, .fgrp select, .fgrp textarea {
      padding:9px 11px; border-radius:9px; border:1.5px solid var(--c-border);
      background:#FFFFFF; color:var(--c-text); font-size:12.5px; font-family:var(--font);
      transition:all 0.18s; outline:none;
    }
    .fgrp textarea { resize:vertical; min-height:72px; }
    .fgrp input:hover, .fgrp select:hover, .fgrp textarea:hover { border-color:rgba(180,165,145,0.8); }
    .fgrp input:focus, .fgrp select:focus, .fgrp textarea:focus {
      border-color:var(--wiz-accent, var(--c-gold));
      box-shadow:0 0 0 3px rgba(var(--wiz-accent-rgb, 184,134,11), 0.1);
    }
    .fgrp.req label::after { content:" *"; color:var(--c-red); font-size:9px; }
    .fg2 { display:grid; grid-template-columns:1fr 1fr;         gap:12px; }
    .fg3 { display:grid; grid-template-columns:1fr 1fr 1fr;     gap:12px; }
    .fg4 { display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:12px; }
    .fg5 { display:grid; grid-template-columns:1fr 1fr 1fr 1fr 1fr; gap:12px; }
    .hr-rate-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
    }
    .rate-day-input {
      padding: 9px 11px !important;
      border: 1.5px dashed var(--c-border) !important;
      border-radius: 9px !important;
      background: var(--c-bg2) !important;
      color: var(--c-text2) !important;
      font-size: 12.5px !important;
      font-family: var(--font) !important;
      cursor: default !important;
      width: 100% !important;
      box-sizing: border-box !important;
      outline: none !important;
    }
    .rate-readonly-badge {
      display: inline-block;
      font-size: 8px;
      font-weight: 800;
      color: var(--c-green);
      background: var(--c-green-bg);
      border: 1px solid rgba(26,122,74,0.2);
      border-radius: 4px;
      padding: 1px 5px;
      margin-left: 5px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      vertical-align: middle;
    }

    /* ── COUNTRY ID SECTION ── */
    .country-id-section { border:2px solid var(--id-color, var(--c-border)); border-radius:12px; overflow:hidden; margin-bottom:14px; }
    .country-id-header { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:linear-gradient(135deg,rgba(var(--id-color-rgb,107,114,128),0.10),rgba(var(--id-color-rgb,107,114,128),0.04)); border-bottom:1px solid rgba(var(--id-color-rgb,107,114,128),0.2); }
    .country-id-badge { font-size:12px; font-weight:800; color:var(--id-color, var(--c-text2)); display:flex; align-items:center; gap:7px; }
    .country-id-body { padding:14px; display:grid; grid-template-columns:repeat(auto-fill, minmax(200px,1fr)); gap:12px; border-left:4px solid var(--id-color, var(--c-border)); background:#FAFAF8; }
    .field-hint { font-size:10px; color:var(--c-text3); margin-top:4px; display:flex; align-items:center; gap:4px; font-style:italic; }

    /* ── BUTTONS ── */
    .btn { padding:9px 16px; border-radius:10px; font-size:12px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px; transition:all 0.15s; border:1.5px solid var(--c-border); background:#FFFFFF; color:var(--c-text); font-family:var(--font); white-space:nowrap; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
    .btn:hover { background:var(--c-bg3); transform:translateY(-1px); box-shadow:0 3px 8px rgba(0,0,0,0.1); }
    .btn.p  { background:linear-gradient(135deg,#B8860B,#D4A017); color:#FFF8E6; border-color:var(--c-gold); box-shadow:0 3px 10px rgba(184,134,11,0.35); }
    .btn.p:hover { filter:brightness(1.08); box-shadow:0 5px 16px rgba(184,134,11,0.45); }
    .btn.d  { color:var(--c-red);   border-color:rgba(192,57,43,0.3); background:var(--c-red-bg); }
    .btn.d:hover { background:#FECACA; }
    .btn.g  { color:var(--c-green); border-color:rgba(34,160,90,0.3); background:var(--c-green-bg); }
    .btn.c  { color:var(--c-cyan);  border-color:rgba(11,125,160,0.3); background:var(--c-cyan-bg); }
    .btn.sm { padding:5px 12px; font-size:11px; border-radius:7px; }
    .ibtn { background:none; border:none; cursor:pointer; color:var(--c-text3); display:inline-flex; align-items:center; padding:6px; border-radius:7px; transition:0.12s; }
    .ibtn:hover { background:var(--c-bg3); color:var(--c-text); }

    /* ── MODALS (overlay) ── */
    .mbg { position:absolute; inset:0; background:rgba(10,8,5,0.65); backdrop-filter:blur(16px) saturate(1.4); display:flex; align-items:center; justify-content:center; z-index:100; padding:16px; animation:bgIn 0.22s ease; }
    @keyframes bgIn { from { opacity:0; } to { opacity:1; } }
    .modal { background:#FAFAF8; border-radius:20px; width:100%; max-width:800px; max-height:92vh; display:flex; flex-direction:column; box-shadow:0 40px 100px rgba(10,8,5,0.4),0 0 0 1px rgba(255,255,255,0.6) inset; border:1px solid rgba(180,165,145,0.4); animation:mIn 0.3s cubic-bezier(0.34,1.15,0.64,1); overflow:hidden; }
    .modal.sm { max-width:460px; } .modal.md { max-width:620px; } .modal.lg { max-width:960px; } .modal.xl { max-width:1080px; }
    @keyframes mIn { from { transform:translateY(24px) scale(0.95); opacity:0; } to { transform:translateY(0) scale(1); opacity:1; } }

    /* ── GENERIC MODAL HEADER (delete/salary/allowance) ── */
    .mhd { padding:18px 22px 16px; border-bottom:1px solid rgba(180,165,145,0.3); display:flex; justify-content:space-between; align-items:center; flex-shrink:0; background:linear-gradient(135deg,#FFFDF8 0%,#FFF8EE 50%,#FFF3E0 100%); position:relative; overflow:hidden; }
    .mhd::before { content:''; position:absolute; left:0; top:0; bottom:0; width:5px; background:linear-gradient(180deg,#B8860B 0%,#E6BE44 50%,#B8860B 100%); }
    .mhd-icon { width:44px; height:44px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:22px; flex-shrink:0; background:linear-gradient(135deg,#FFF8E6,#FFF0C0); border:1.5px solid rgba(184,134,11,0.25); box-shadow:0 3px 10px rgba(184,134,11,0.2); }
    .mt { font-family:var(--display); font-size:18px; font-weight:700; color:var(--c-text); letter-spacing:-0.3px; }
    .ms { font-size:11px; color:var(--c-text3); margin-top:3px; }
    .mb { padding:20px; overflow-y:auto; flex:1; background:#F5F2ED; }
    .mf { padding:14px 24px; border-top:1px solid rgba(180,165,145,0.3); display:flex; justify-content:flex-end; gap:10px; flex-shrink:0; background:linear-gradient(135deg,#FAFAF8,#F5F2ED); }

    /* ══════════════════════════════════════════════════════════
       WIZARD MODAL  (Create / Edit)
    ══════════════════════════════════════════════════════════ */
    .wiz-modal { max-width:1060px !important; }

    /* Wizard header */
    .wiz-head { display:flex; align-items:stretch; justify-content:space-between; border-bottom:2px solid var(--wiz-accent,var(--c-gold)); flex-shrink:0; background:linear-gradient(135deg,#FFFDF8,#FFF8EE); position:relative; }
    .wiz-head::before { content:''; position:absolute; left:0; top:0; bottom:0; width:4px; background:var(--wiz-accent,var(--c-gold)); }
    .wiz-head-left { display:flex; align-items:center; border-right:1px solid var(--c-border2); }
    .wiz-head-icon { width:58px; height:58px; display:flex; align-items:center; justify-content:center; font-size:26px; background:var(--wiz-accent-bg,var(--c-gold-bg)); border-right:1px solid var(--c-border2); flex-shrink:0; }
    .wiz-head-info { padding:0 16px; }
    .wiz-head-title { font-family:var(--display); font-size:15px; font-weight:700; color:var(--c-text); }
    .wiz-head-sub { font-size:10px; color:var(--c-text3); margin-top:3px; text-transform:uppercase; letter-spacing:0.5px; }
    .wiz-head-right { display:flex; align-items:center; padding:0 20px; gap:14px; }
    .wiz-close-btn { background:none; border:none; cursor:pointer; color:var(--c-text3); display:flex; align-items:center; padding:6px; border-radius:6px; transition:0.12s; }
    .wiz-close-btn:hover { background:var(--c-bg3); color:var(--c-text); }
    .wiz-prog-wrap { display:flex; flex-direction:column; align-items:flex-end; }
    .wiz-prog-label { font-size:9px; font-weight:800; color:var(--c-text3); text-transform:uppercase; letter-spacing:1px; margin-bottom:5px; }
    .wiz-prog-bar { width:180px; height:3px; background:var(--c-border); position:relative; }
    .wiz-prog-fill { position:absolute; left:0; top:0; height:100%; background:var(--wiz-accent,var(--c-gold)); transition:width 0.3s ease; }
    .wiz-prog-pct { font-size:10px; font-weight:800; color:var(--wiz-accent,var(--c-gold)); margin-top:5px; font-family:var(--mono); }

    /* Wizard body (sidebar + content) */
    .wiz-body { display:flex; flex:1; min-height:0; overflow:hidden; }

    /* Sidebar */
    .wiz-sidebar { width:206px; background:linear-gradient(180deg,#FFFDF8,#FFF8EE); border-right:1px solid var(--c-border); display:flex; flex-direction:column; flex-shrink:0; overflow-y:auto; }
    .wiz-sidebar-hd { height:34px; display:flex; align-items:center; padding:0 14px; border-bottom:1px solid var(--c-border); }
    .wiz-sidebar-hd-txt { font-size:8.5px; font-weight:900; color:var(--c-text3); text-transform:uppercase; letter-spacing:1.4px; }
    .wiz-step { display:flex; align-items:stretch; cursor:pointer; border-bottom:1px solid var(--c-border2); transition:background 0.12s; position:relative; }
    .wiz-step:hover { background:#FFF3E0; }
    .wiz-step.active { background:var(--wiz-accent-bg,var(--c-gold-bg)); }
    .wiz-step.active::after { content:''; position:absolute; left:0; top:0; bottom:0; width:3px; background:var(--wiz-accent,var(--c-gold)); }
    .wiz-step.done { background:#FFFFF8; }
    .wiz-step-num { width:42px; display:flex; align-items:center; justify-content:center; flex-shrink:0; border-right:1px solid var(--c-border2); }
    .wiz-step-badge { width:24px; height:24px; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:900; font-family:var(--mono); background:var(--c-border); color:var(--c-text3); transition:0.15s; }
    .wiz-step.active .wiz-step-badge { background:var(--wiz-accent,var(--c-gold)); color:#FFF8E6; }
    .wiz-step.done   .wiz-step-badge { background:var(--c-green); color:#fff; font-size:12px; }
    .wiz-step-info { flex:1; padding:9px 11px; }
    .wiz-step-name { font-size:11.5px; font-weight:700; color:var(--c-text2); line-height:1.2; transition:0.12s; }
    .wiz-step.active .wiz-step-name { color:var(--wiz-accent,var(--c-gold)); }
    .wiz-step.done   .wiz-step-name { color:var(--c-green); }
    .wiz-step-desc { font-size:9.5px; color:var(--c-text3); margin-top:2px; line-height:1.3; }

    /* Content area */
    .wiz-content { flex:1; overflow-y:auto; background:#FAFAF7; }
    .wiz-panel { display:none; flex-direction:column; }
    .wiz-panel.active { display:flex; }
    .wiz-panel-head { height:50px; display:flex; align-items:center; border-bottom:1px solid var(--c-border); background:var(--wiz-accent-bg,var(--c-gold-bg)); flex-shrink:0; }
    .wiz-panel-icon { width:50px; height:50px; display:flex; align-items:center; justify-content:center; font-size:20px; border-right:1px solid var(--c-border); flex-shrink:0; }
    .wiz-panel-info { padding:0 16px; }
    .wiz-panel-name { font-size:12.5px; font-weight:800; color:var(--c-text); }
    .wiz-panel-step { font-size:9.5px; color:var(--c-text3); margin-top:2px; text-transform:uppercase; letter-spacing:0.7px; }
    .wiz-fields { padding:16px; }

    /* Photo strip */
    .wiz-photo-strip { display:flex; align-items:center; background:var(--c-bg2); border-bottom:1px solid var(--c-border); padding:12px 16px; gap:14px; flex-shrink:0; }
    .wiz-photo-ring { width:52px; height:52px; border:2.5px solid var(--wiz-accent,var(--c-gold)); display:flex; align-items:center; justify-content:center; flex-shrink:0; background:var(--wiz-accent-bg,var(--c-gold-bg)); cursor:pointer; overflow:hidden; position:relative; }
    .wiz-photo-ring img { width:100%; height:100%; object-fit:cover; }
    .wiz-photo-ring-cam { font-size:20px; }
    .wiz-photo-meta { flex:1; }
    .wiz-photo-name { font-size:13px; font-weight:700; color:var(--c-text); font-family:var(--display); }
    .wiz-photo-sub  { font-size:10px; color:var(--c-text3); margin-top:3px; }
    .wiz-photo-btn  { font-size:10px; font-weight:700; color:var(--wiz-accent,var(--c-gold)); background:var(--wiz-accent-bg,var(--c-gold-bg)); border:1px solid rgba(var(--wiz-accent-rgb,184,134,11),0.3); padding:5px 12px; cursor:pointer; font-family:var(--font); text-transform:uppercase; letter-spacing:0.5px; transition:0.15s; }
    .wiz-photo-btn:hover { filter:brightness(0.95); }

    /* Section divider inside form */
    .wiz-sec { display:flex; align-items:center; margin:14px 0 10px; }
    .wiz-sec-label { font-size:8.5px; font-weight:900; color:var(--wiz-accent,var(--c-gold)); text-transform:uppercase; letter-spacing:1.5px; white-space:nowrap; margin-right:10px; }
    .wiz-sec-line  { flex:1; height:1px; background:var(--c-border); }

    /* Inline info box */
    .wiz-info-box { display:flex; align-items:flex-start; gap:9px; padding:10px 13px; background:var(--wiz-accent-bg,var(--c-gold-bg)); border:1px solid rgba(var(--wiz-accent-rgb,184,134,11),0.2); margin-bottom:12px; }
    .wiz-info-icon { font-size:14px; flex-shrink:0; margin-top:1px; }
    .wiz-info-text { font-size:11px; color:var(--c-text2); line-height:1.6; }

    /* Pay calculator strip */
    .pay-calc-strip { display:flex; align-items:stretch; background:var(--c-green-bg); border:1px solid rgba(26,122,74,0.2); margin-bottom:12px; }
    .pay-calc-item { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:10px 16px; flex:1; }
    .pay-calc-divider { width:1px; background:rgba(26,122,74,0.2); flex-shrink:0; }
    .pay-calc-label { font-size:8.5px; font-weight:700; color:var(--c-text3); text-transform:uppercase; letter-spacing:0.6px; }
    .pay-calc-val   { font-family:var(--mono); font-size:14px; font-weight:800; color:var(--c-green); margin-top:3px; }

    /* Wizard footer / navigation */
    .wiz-foot { display:flex; align-items:center; justify-content:space-between; height:54px; padding:0 20px; border-top:1px solid var(--c-border); background:linear-gradient(135deg,#FFFDF8,#FFF8EE); flex-shrink:0; }
    .wiz-dots { display:flex; align-items:center; gap:5px; }
    .wiz-dot { width:7px; height:7px; cursor:pointer; background:var(--c-border); transition:0.15s; }
    .wiz-dot.active { background:var(--wiz-accent,var(--c-gold)); }
    .wiz-dot.done   { background:var(--c-green); }
    .wiz-counter { font-size:10px; font-weight:800; color:var(--c-text3); font-family:var(--mono); margin-left:10px; letter-spacing:0.5px; }
    .wiz-nav-btns { display:flex; align-items:center; gap:8px; }
    .wiz-btn-back { display:flex; align-items:center; gap:5px; height:34px; padding:0 16px; background:#FFFFFF; border:1.5px solid var(--c-border); color:var(--c-text2); font-size:11px; font-weight:700; cursor:pointer; font-family:var(--font); text-transform:uppercase; letter-spacing:0.5px; transition:background 0.15s; }
    .wiz-btn-back:hover { background:var(--c-bg3); }
    .wiz-btn-next { display:flex; align-items:center; gap:5px; height:34px; padding:0 20px; background:var(--wiz-accent,var(--c-gold)); border:1.5px solid var(--wiz-accent,var(--c-gold)); color:#FFF8E6; font-size:11px; font-weight:700; cursor:pointer; font-family:var(--font); text-transform:uppercase; letter-spacing:0.5px; transition:filter 0.15s; }
    .wiz-btn-next:hover { filter:brightness(1.08); }
    .wiz-btn-finish { display:flex; align-items:center; gap:6px; height:38px; padding:0 24px; background:linear-gradient(135deg,#1A7A4A,#22A05A); border:none; color:#fff; font-size:12px; font-weight:800; cursor:pointer; font-family:var(--font); text-transform:uppercase; letter-spacing:0.7px; border-radius:9px; box-shadow:0 4px 14px rgba(26,122,74,0.4); transition:all 0.18s; }
    .wiz-btn-finish:hover { filter:brightness(1.1); box-shadow:0 6px 20px rgba(26,122,74,0.5); transform:translateY(-1px); }

    /* ── SALARY MODAL STYLES ── */
    .sal-tabs { display:flex; gap:0; border-bottom:2px solid var(--c-border); margin-bottom:18px; background:var(--c-bg2); border-radius:10px 10px 0 0; overflow:hidden; }
    .sal-tab  { flex:1; padding:11px 8px; border:none; background:none; font-size:11px; font-weight:700; color:var(--c-text3); cursor:pointer; transition:0.15s; font-family:var(--font); display:flex; align-items:center; justify-content:center; gap:5px; border-bottom:2px solid transparent; margin-bottom:-2px; }
    .sal-tab:hover { color:var(--c-text2); background:rgba(0,0,0,0.03); }
    .sal-tab.on { color:var(--c-gold); border-bottom-color:var(--c-gold); background:var(--c-gold-bg); }
    .fs { display:flex; flex-direction:column; gap:14px; background:#FFFFFF; border-radius:14px; border:1px solid var(--c-border); padding:18px 20px; margin-bottom:14px; box-shadow:0 1px 8px rgba(180,165,145,0.1); position:relative; overflow:hidden; }
    .fs::before { content:''; position:absolute; left:0; top:0; bottom:0; width:3px; background:var(--c-gold); }
    .fs-lbl { font-size:11px; font-weight:900; color:var(--c-gold); text-transform:uppercase; letter-spacing:1.2px; padding-bottom:10px; border-bottom:1px solid rgba(180,165,145,0.2); margin-bottom:2px; }
    .live-banner { background:linear-gradient(135deg,#0A3D1F 0%,#0F5C2E 50%,#0A3D1F 100%); border-radius:14px; padding:18px 22px; margin-bottom:18px; box-shadow:0 6px 24px rgba(10,61,31,0.3); position:relative; overflow:hidden; }
    .lb-title { font-size:9px; font-weight:900; color:rgba(167,243,208,0.8); text-transform:uppercase; letter-spacing:1.5px; margin-bottom:14px; display:flex; align-items:center; gap:6px; }
    .lb-grid  { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
    .lb-item  { background:rgba(255,255,255,0.07); border-radius:10px; padding:12px 14px; border:1px solid rgba(255,255,255,0.1); }
    .lb-val   { font-family:var(--mono); font-size:17px; font-weight:800; color:#6EE7B7; line-height:1; }
    .lb-val.red  { color:#FCA5A5; } .lb-val.gold { color:#FCD34D; font-size:20px; }
    .lb-val.blue { color:#93C5FD; font-size:14px; } .lb-val.purple { color:#C4B5FD; font-size:14px; }
    .lb-val.gray { color:rgba(167,243,208,0.7); font-size:13px; }
    .lb-lbl { font-size:9px; font-weight:700; color:rgba(167,243,208,0.6); text-transform:uppercase; letter-spacing:0.8px; margin-top:5px; }
    .hw-panel  { border-radius:12px; overflow:hidden; border:1px solid var(--c-border); box-shadow:0 2px 12px rgba(0,0,0,0.06); margin-bottom:16px; }
    .hw-header { display:flex; align-items:center; gap:8px; padding:10px 16px; font-size:9px; font-weight:900; text-transform:uppercase; letter-spacing:1.2px; }
    .hw-header.earn { background:linear-gradient(135deg,#ECFAF2,#D1FAE5); color:#065F46; border-bottom:1px solid rgba(34,160,90,0.2); }
    .hw-header.ded  { background:linear-gradient(135deg,#FEF2F2,#FEE2E2); color:#991B1B; border-bottom:1px solid rgba(220,38,38,0.2); }
    .hw-row { display:flex; align-items:center; justify-content:space-between; padding:8px 16px; border-bottom:1px solid var(--c-border2); transition:background 0.1s; }
    .hw-row:last-child { border-bottom:none; }
    .hw-row:hover { background:var(--c-bg2); }
    .hw-row-label { display:flex; align-items:center; gap:8px; font-size:12px; color:var(--c-text2); }
    .hw-row-icon { width:26px; height:26px; border-radius:7px; display:flex; align-items:center; justify-content:center; font-size:13px; flex-shrink:0; }
    .hw-row-icon.g { background:rgba(34,160,90,0.1); } .hw-row-icon.r { background:rgba(192,57,43,0.1); }
    .hw-row-icon.b { background:rgba(26,95,168,0.1); } .hw-row-icon.p { background:rgba(107,63,160,0.1); }
    .hw-row-icon.a { background:rgba(183,105,26,0.1); } .hw-row-icon.c { background:rgba(11,125,160,0.1); }
    .hw-bar-wrap { flex:1; margin:0 12px; height:4px; background:var(--c-bg3); border-radius:4px; overflow:hidden; }
    .hw-bar { height:100%; border-radius:4px; transition:width 0.4s ease; }
    .hw-bar.g { background:linear-gradient(90deg,#22A05A,#10B981); } .hw-bar.r { background:linear-gradient(90deg,#EF4444,#DC2626); }
    .hw-bar.b { background:linear-gradient(90deg,#3B82F6,#1D4ED8); } .hw-bar.p { background:linear-gradient(90deg,#8B5CF6,#6D28D9); }
    .hw-bar.a { background:linear-gradient(90deg,#F59E0B,#D97706); } .hw-bar.c { background:linear-gradient(90deg,#06B6D4,#0891B2); }
    .hw-val { font-family:var(--mono); font-size:12px; font-weight:700; min-width:90px; text-align:right; }
    .hw-val.g { color:var(--c-green); } .hw-val.r { color:var(--c-red); } .hw-val.b { color:var(--c-blue); }
    .hw-val.p { color:var(--c-purple); } .hw-val.a { color:var(--c-amber); } .hw-val.c { color:var(--c-cyan); }
    .hw-total { display:flex; justify-content:space-between; align-items:center; padding:10px 16px; font-weight:800; font-size:12px; }
    .hw-total.earn { background:rgba(34,160,90,0.06); color:var(--c-green); border-top:1.5px solid rgba(34,160,90,0.2); }
    .hw-total.ded  { background:rgba(192,57,43,0.06); color:var(--c-red);   border-top:1.5px solid rgba(192,57,43,0.2); }
    .net-strip { display:flex; align-items:center; justify-content:space-between; padding:14px 18px; border-radius:12px; margin-top:14px; background:linear-gradient(135deg,#ECFAF2,#D1FAE5); border:1.5px solid rgba(34,160,90,0.25); }
    .net-strip-left   { display:flex; flex-direction:column; gap:3px; }
    .net-strip-label  { font-size:9px; font-weight:900; color:var(--c-green); text-transform:uppercase; letter-spacing:1px; }
    .net-strip-formula{ font-size:10px; color:var(--c-text3); }
    .net-strip-halves { font-size:10px; color:var(--c-text3); }
    .net-strip-amount { font-family:var(--mono); font-size:26px; font-weight:900; color:var(--c-green); }
    .ot-alert { display:flex; align-items:center; gap:10px; padding:10px 14px; border-radius:9px; margin-bottom:14px; background:var(--c-amber-bg); border:1px solid rgba(183,105,26,0.3); }
    .ot-alert-icon { font-size:18px; flex-shrink:0; }
    .ot-alert-text { font-size:11px; color:var(--c-amber); font-weight:700; }
    .ot-alert-sub  { font-size:10px; color:var(--c-text3); margin-top:2px; }

    /* ── TOAST ── */
    .toast { position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:#1C1A17; color:#FAF8F5; padding:10px 18px; border-radius:10px; display:flex; align-items:center; gap:8px; font-weight:700; font-size:12px; z-index:1000; box-shadow:0 12px 32px rgba(28,26,23,0.3); animation:tIn 0.3s; border:1px solid rgba(255,255,255,0.08); }
    @keyframes tIn { from { transform:translate(-50%,14px); opacity:0; } to { transform:translate(-50%,0); opacity:1; } }
    .toast.success { border-left:3px solid var(--c-green); } .toast.danger { border-left:3px solid var(--c-red); } .toast.warn { border-left:3px solid var(--c-amber); }

    /* ── MISC ── */
    ::-webkit-scrollbar { width:4px; height:4px; }
    ::-webkit-scrollbar-track { background:transparent; }
    ::-webkit-scrollbar-thumb { background:var(--c-border); border-radius:10px; }
    ::-webkit-scrollbar-thumb:hover { background:var(--c-text3); }
    .info-chip { display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:6px; border:1px solid var(--c-border); font-size:10px; }

    @media (max-width:900px) {
      .wiz-sidebar { width:48px; }
      .wiz-step-info { display:none; }
      .wiz-step-num { width:48px; }
      .fg3 { grid-template-columns:1fr 1fr; }
      .fg4 { grid-template-columns:1fr 1fr; }
      .fg5 { grid-template-columns:1fr 1fr 1fr; }
      .hwg { grid-template-columns:1fr; }
      .hr-rate-grid { grid-template-columns: 1fr 1fr 1fr; }
    }
    @media (max-width:640px) {
      .se-list { width:200px; }
      .wiz-sidebar { display:none; }
      .fg3, .fg4, .fg5 { grid-template-columns:1fr; }
      .wiz-prog-wrap { display:none; }
      .hr-rate-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width:420px) {
      .hr-rate-grid { grid-template-columns: 1fr; }
    }
  `, [radiusSm]);

  // ─── CALLBACKS ────────────────────────────────────────────────────────────
  const notify = useCallback((msg: string, type: Toast["type"] = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const selEmp = emps.find(e => e.id === selId);
  const filtered = useMemo(() => emps.filter(e => {
    const ok = filter === "all" || e.status === filter;
    const q = search.toLowerCase();
    return ok && (!q || fullName(e).toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.department.toLowerCase().includes(q));
  }), [emps, filter, search]);

  const stats = useMemo(() => ({
    total: emps.length,
    active: emps.filter(e => e.status === "active").length,
    inactive: emps.filter(e => e.status === "inactive").length,
    pending: emps.filter(e => e.salaryHistory?.at(-1)?.status === "pending").length,
  }), [emps]);

  const fChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const numFields = ["normalRate", "otRate", "phSundayRate", "workingHours", "monthlyAllowance", "generalAllowance", "transportAllowance", "backPayPlus", "performanceAllowance", "travelAllowance", "housingDeduction", "otherDeduction", "dormSiteDeduction", "transportDeduction", "courseDeduction", "foodDeduction", "loanDeduction"];
    setForm(p => ({ ...p, [name]: numFields.includes(name) ? +value : value }));
  };

  const doCreate = () => {
    const ne: Employee = { ...form, id: genId(), salaryHistory: genHistory(form) };
    setEmps(p => [...p, ne]); setSelId(ne.id); setTab("overview"); setModal(null); setWizardStep(1);
    notify(`${fullName(ne)} registered successfully`);
  };
  const doUpdate = () => {
    setEmps(p => p.map(e => (e.id === form.id ? { ...e, ...form } : e) as Employee));
    setModal(null); setWizardStep(1); notify("Employee record updated");
  };
  const doDelete = () => {
    const name = selEmp ? fullName(selEmp) : "Employee";
    setEmps(p => p.filter(e => e.id !== selId));
    setSelId(null); setModal(null); notify(`${name} removed`, "danger");
  };
  const processSalary = () => {
    if (!selEmp) return;
    const rec = calcSalary(selEmp,
      salaryForm.workingDays, salaryForm.totalWorkdays, salaryForm.saturdays,
      salaryForm.otNormal, salaryForm.otSaturday, salaryForm.sundayPh, salaryForm.mcDays,
      salaryForm.generalAllowance, salaryForm.transportAllowance, salaryForm.backPayPlus,
      salaryForm.performanceAllowance, salaryForm.travelAllowance,
      salaryForm.transportDeduction, salaryForm.courseDeduction, salaryForm.dormSiteDeduction,
      salaryForm.backPayMinus, salaryForm.foodDeduction, salaryForm.loanDeduction,
      salaryForm.cpfEmployee, salaryForm.cpfEmployer, salaryForm.advanceRecovery
    );
    rec.status = "paid";
    rec.paymentDate = new Date().toLocaleDateString("en-SG");
    setEmps(p => p.map(e => e.id === selId ? { ...e, salaryHistory: [...e.salaryHistory, rec] } : e));
    setModal(null); notify(`Salary processed — Net ${SGD(rec.net)}`);
  };
  const toggleStatus = (id: string) => {
    setEmps(p => p.map(e => e.id === id ? { ...e, status: e.status === "active" ? "inactive" : "active" } : e));
    notify("Status updated");
  };

  // Photo upload
  const handlePhotoUpload = (field: "photo" | "emergencyContactPhoto") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = ev => setForm(p => ({ ...p, [field]: ev.target?.result as string }));
    r.readAsDataURL(file);
  };

  // ─── WIZARD: open helper ──────────────────────────────────────────────────
  const openCreate = () => { setForm(EMPTY_FORM); setWizardStep(1); setModal("create"); };
  const openEdit = () => { setForm({ ...selEmp! }); setWizardStep(1); setModal("edit"); };

  const wizStep = WIZARD_STEPS[wizardStep - 1];

  // ─── WIZARD FORM RENDERER ────────────────────────────────────────────────
  const renderWizardForm = () => {
    const idConfig = getCountryIdConfig(form.country);
    const rgb = hexToRgb(idConfig.color);

    return (
      <div className="wiz-body">
        {/* ── LEFT SIDEBAR ── */}
        <nav className="wiz-sidebar">
          <div className="wiz-sidebar-hd"><span className="wiz-sidebar-hd-txt">Steps</span></div>
          {WIZARD_STEPS.map(s => (
            <div
              key={s.id}
              className={`wiz-step${wizardStep === s.id ? " active" : ""}${wizardStep > s.id ? " done" : ""}`}
              style={{ "--wiz-accent": s.accent, "--wiz-accent-bg": s.accentBg, "--wiz-accent-rgb": s.accentRgb } as CSSProperties}
              onClick={() => setWizardStep(s.id)}
            >
              <div className="wiz-step-num">
                <div className="wiz-step-badge">
                  {wizardStep > s.id ? "✓" : s.id}
                </div>
              </div>
              <div className="wiz-step-info">
                <div className="wiz-step-name">{s.label}</div>
                <div className="wiz-step-desc">{s.desc}</div>
              </div>
            </div>
          ))}
        </nav>

        {/* ── RIGHT CONTENT ── */}
        <div className="wiz-content">

          {/* STEP 1: PERSONAL INFO */}
          <div className={`wiz-panel${wizardStep === 1 ? " active" : ""}`}
            style={{ "--wiz-accent": "#B8860B", "--wiz-accent-bg": "#FFF8DC", "--wiz-accent-rgb": "184,134,11" } as CSSProperties}>
            <div className="wiz-panel-head">
              <div className="wiz-panel-icon">👤</div>
              <div className="wiz-panel-info">
                <div className="wiz-panel-name">Personal Information</div>
                <div className="wiz-panel-step">Step 1 of 7 — Name, contact & demographics</div>
              </div>
            </div>
            {/* Photo strip */}
            <div className="wiz-photo-strip">
              <label style={{ cursor: "pointer" }}>
                <div className="wiz-photo-ring">
                  {form.photo
                    ? <img src={form.photo} alt="Employee" />
                    : <span className="wiz-photo-ring-cam">📷</span>}
                </div>
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoUpload("photo")} />
              </label>
              <div className="wiz-photo-meta">
                <div className="wiz-photo-name">
                  {[form.firstName, form.lastName].filter(Boolean).join(" ") || "New Employee"}
                </div>
                <div className="wiz-photo-sub">
                  {form.designation || "Designation"} · {form.department || "Department"}
                </div>
              </div>
              <label className="wiz-photo-btn">
                📤 Upload Photo
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoUpload("photo")} />
              </label>
            </div>
            <div className="wiz-fields">
              <div className="wiz-sec"><span className="wiz-sec-label">Full Name</span><div className="wiz-sec-line" /></div>
              <div className="fg3" style={{ marginBottom: 12 }}>
                <F label="First Name" req name="firstName" value={form.firstName} onChange={fChange} />
                <F label="Middle Name" name="middleName" value={form.middleName} onChange={fChange} />
                <F label="Last Name" req name="lastName" value={form.lastName} onChange={fChange} />
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label">Contact</span><div className="wiz-sec-line" /></div>
              <div className="fg3" style={{ marginBottom: 12 }}>
                <F label="Email Address" req name="email" type="email" value={form.email} onChange={fChange} />
                <F label="Phone Number" req name="phone" value={form.phone} placeholder="+65 9000 0000" onChange={fChange} />
                <F label="Alt. Phone" name="alternativePhone" value={form.alternativePhone} placeholder="+65 9000 0001" onChange={fChange} />
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label">Demographics</span><div className="wiz-sec-line" /></div>
              <div className="fg3" style={{ marginBottom: 12 }}>
                <S label="Country" req name="country" value={form.country} options={COUNTRY_OPTIONS} onChange={fChange} />
                <S label="Gender" req name="gender" value={form.gender} options={GENDERS} onChange={fChange} />
                <S label="Nationality" req name="nationality" value={form.nationality} options={NATIONALITIES} onChange={fChange} />
                <S label="Religion" name="religion" value={form.religion} options={RELIGIONS} onChange={fChange} />
                <S label="Blood Group" name="bloodGroup" value={form.bloodGroup} options={BLOOD_GROUPS} onChange={fChange} />
                <S label="Marital Status" name="maritalStatus" value={form.maritalStatus} options={MARITAL} onChange={fChange} />
              </div>
              <div className="fg2">
                <F label="Date of Birth" name="dateOfBirth" value={form.dateOfBirth} type="date" onChange={fChange} />
              </div>
            </div>
          </div>

          {/* STEP 2: IDENTITY DOCUMENTS */}
          <div className={`wiz-panel${wizardStep === 2 ? " active" : ""}`}
            style={{ "--wiz-accent": "#1A5FA8", "--wiz-accent-bg": "#EBF3FF", "--wiz-accent-rgb": "26,95,168" } as CSSProperties}>
            <div className="wiz-panel-head">
              <div className="wiz-panel-icon">🪪</div>
              <div className="wiz-panel-info">
                <div className="wiz-panel-name">Identity Documents</div>
                <div className="wiz-panel-step">Step 2 of 7 — Regulatory & Compliance Fields</div>
              </div>
            </div>
            <div className="wiz-fields">
              {(() => {
                return (
                  <div className="country-id-section"
                    style={{ "--id-color": idConfig.color, "--id-color-rgb": rgb } as CSSProperties}>
                    <div className="country-id-header">
                      <div className="country-id-badge">{idConfig.badge}</div>
                      <span style={{ fontSize: 9, color: "var(--c-text3)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>Regulatory ID Fields</span>
                    </div>
                    <div className="country-id-body">
                      {idConfig.fields.map((field: any) => (
                        <div key={field.key} className="fgrp">
                          <label style={{ color: "var(--c-text3)", fontSize: 10, fontWeight: 700 }}>
                            {field.label}{field.required && <span style={{ color: "var(--c-red)" }}> *</span>}
                          </label>
                          <input
                            type="text" name={field.key}
                            value={(form as any)[field.key] || ""} placeholder={field.placeholder}
                            onChange={fChange}
                            style={{ padding: "8px 10px", border: "1.5px solid var(--c-border)", background: "#FFFFFF", color: "var(--c-text)", fontSize: "12.5px", fontFamily: "var(--font)", outline: "none", borderRadius: "8px", transition: "0.15s" }}
                            onFocus={e => { e.target.style.borderColor = idConfig.color; e.target.style.boxShadow = `0 0 0 3px ${idConfig.color}20`; }}
                            onBlur={e => { e.target.style.borderColor = ""; e.target.style.boxShadow = ""; }}
                          />
                          {field.hint && <div className="field-hint"><span>ℹ</span>{field.hint}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* STEP 3: ORGANISATION */}
          <div className={`wiz-panel${wizardStep === 3 ? " active" : ""}`}
            style={{ "--wiz-accent": "#6B3FA0", "--wiz-accent-bg": "#F3EEFF", "--wiz-accent-rgb": "107,63,160" } as CSSProperties}>
            <div className="wiz-panel-head">
              <div className="wiz-panel-icon">🏢</div>
              <div className="wiz-panel-info">
                <div className="wiz-panel-name">Organisational Placement</div>
                <div className="wiz-panel-step">Step 3 of 7 — Company, Department & Role</div>
              </div>
            </div>
            <div className="wiz-fields">
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#6B3FA0" }}>Company Structure</span><div className="wiz-sec-line" /></div>
              <div className="fg3" style={{ marginBottom: 12 }}>
                <S label="Company" req name="company" value={form.company} options={COMPANIES} onChange={fChange} />
                <S label="Sister Company" name="sisterCompany" value={form.sisterCompany} options={SISTER_COMPANIES} onChange={fChange} />
                <S label="Branch" req name="branch" value={form.branch} options={BRANCHES} onChange={fChange} />
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#6B3FA0" }}>Role & Employment</span><div className="wiz-sec-line" /></div>
              <div className="fg3" style={{ marginBottom: 12 }}>
                <S label="Department" req name="department" value={form.department} options={DEPARTMENTS} onChange={fChange} />
                <S label="Designation" req name="designation" value={form.designation} options={DESIGNATIONS} onChange={fChange} />
                <S label="Employment Type" req name="employmentType" value={form.employmentType} options={EMP_TYPES} onChange={fChange} />
                <S label="Reporting Manager" name="reportingManager" value={form.reportingManager} options={MANAGERS} onChange={fChange} />
                <S label="Project" name="project" value={form.project} options={PROJECTS} onChange={fChange} />
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#6B3FA0" }}>Dates & Shift</span><div className="wiz-sec-line" /></div>
              <div className="fg4">
                <F label="Joining Date" name="joiningDate" value={form.joiningDate} type="date" onChange={fChange} />
                <F label="Confirmation Date" name="confirmationDate" value={form.confirmationDate} type="date" onChange={fChange} />
                <S label="Dorm / Meal Type" name="dormType" value={form.dormType} options={[{ value: "D", label: "D — Dormitory" }, { value: "N", label: "N — No Dorm" }]} onChange={fChange} />
                <S label="Night Shift" name="nightShift" value={form.nightShift} options={[{ value: "N", label: "N — No" }, { value: "Y", label: "Y — Yes" }]} onChange={fChange} />
              </div>
            </div>
          </div>

          {/* STEP 4: PAY RATE */}
          <div className={`wiz-panel${wizardStep === 4 ? " active" : ""}`}
            style={{ "--wiz-accent": "#1A7A4A", "--wiz-accent-bg": "#EDFAF3", "--wiz-accent-rgb": "26,122,74" } as CSSProperties}>
            <div className="wiz-panel-head">
              <div className="wiz-panel-icon">💰</div>
              <div className="wiz-panel-info">
                <div className="wiz-panel-name">Pay Rate Configuration</div>
                <div className="wiz-panel-step">Step 4 of 7 — Hourly Rates, Allowances & Deductions</div>
              </div>
            </div>
            <div className="wiz-fields">
              {/* Live pay preview */}
              <div className="pay-calc-strip">
                <div className="pay-calc-item">
                  <div className="pay-calc-label">Daily Pay</div>
                  <div className="pay-calc-val">${(form.workingHours * form.normalRate).toFixed(2)}</div>
                </div>
                <div className="pay-calc-divider" />
                <div className="pay-calc-item">
                  <div className="pay-calc-label">OT Rate</div>
                  <div className="pay-calc-val">${(form.otRate || 0).toFixed(3)}/hr</div>
                </div>
                <div className="pay-calc-divider" />
                <div className="pay-calc-item">
                  <div className="pay-calc-label">PH/Sun Rate</div>
                  <div className="pay-calc-val">${(form.phSundayRate || 0).toFixed(2)}/hr</div>
                </div>
                <div className="pay-calc-divider" />
                <div className="pay-calc-item">
                  <div className="pay-calc-label">Est. Monthly Base</div>
                  <div className="pay-calc-val">SGD {fmtNum(payProj.basicPay)}</div>
                </div>
                <div className="pay-calc-divider" />
                <div className="pay-calc-item">
                  <div className="pay-calc-label">Est. Net</div>
                  <div className="pay-calc-val" style={{ color: payProj.net < 0 ? "var(--c-red)" : "var(--c-green)" }}>
                    SGD {fmtNum(payProj.net)}
                  </div>
                </div>
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#1A7A4A" }}>Hourly Rates & Shift</span><div className="wiz-sec-line" /></div>
              <div className="hr-rate-grid" style={{ marginBottom: 12 }}>
                <F label="Working Hrs/Day" req name="workingHours" type="number" value={form.workingHours} placeholder="8" onChange={fChange} />
                <F label="Normal Rate ($/hr)" req name="normalRate" type="number" value={form.normalRate} placeholder="19.00" onChange={fChange} />
                <div className="fgrp">
                  <label>Rate($/day)</label>
                  <input
                    type="number"
                    value={form.workingHours && form.normalRate ? +((form.workingHours * form.normalRate).toFixed(2)) : ""}
                    placeholder="0.00"
                    readOnly
                    className="rate-day-input"
                  />
                </div>
                <F label="OT Rate ($/hr)" req name="otRate" type="number" value={form.otRate} placeholder="3.56" onChange={fChange} />
                <F label="PH/Sun Rate ($/hr)" req name="phSundayRate" type="number" value={form.phSundayRate} placeholder="4.75" onChange={fChange} />
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#1A7A4A" }}>Monthly Fixed Allowances</span><div className="wiz-sec-line" /></div>
              <div className="fg3" style={{ marginBottom: 12 }}>
                <F label="Monthly Allowance" name="monthlyAllowance" type="number" value={form.monthlyAllowance} placeholder="0.00" onChange={fChange} />
                <F label="General Allowance" name="generalAllowance" type="number" value={form.generalAllowance} placeholder="0.00" onChange={fChange} />
                <F label="Transport Allowance" name="transportAllowance" type="number" value={form.transportAllowance} placeholder="0.00" onChange={fChange} />
                <F label="Performance Allowance" name="performanceAllowance" type="number" value={form.performanceAllowance} placeholder="0.00" onChange={fChange} />
                <F label="Travel Allowance" name="travelAllowance" type="number" value={form.travelAllowance} placeholder="0.00" onChange={fChange} />
                <F label="Back Pay (+)" name="backPayPlus" type="number" value={form.backPayPlus} placeholder="0.00" onChange={fChange} />
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#C0392B" }}>Monthly Fixed Deductions</span><div className="wiz-sec-line" /></div>
              <div className="fg3">
                <F label="Housing Deduction" name="housingDeduction" type="number" value={form.housingDeduction} placeholder="0.00" onChange={fChange} />
                <F label="Other Deduction" name="otherDeduction" type="number" value={form.otherDeduction} placeholder="0.00" onChange={fChange} />
                <F label="Dorm/Site Deduction" name="dormSiteDeduction" type="number" value={form.dormSiteDeduction} placeholder="0.00" onChange={fChange} />
                <F label="Transport Deduction" name="transportDeduction" type="number" value={form.transportDeduction} placeholder="0.00" onChange={fChange} />
                <F label="Course Deduction" name="courseDeduction" type="number" value={form.courseDeduction} placeholder="0.00" onChange={fChange} />
                <F label="Food Deduction" name="foodDeduction" type="number" value={form.foodDeduction} placeholder="0.00" onChange={fChange} />
              </div>
            </div>
          </div>

          {/* STEP 5: BANKING */}
          <div className={`wiz-panel${wizardStep === 5 ? " active" : ""}`}
            style={{ "--wiz-accent": "#0B7DA0", "--wiz-accent-bg": "#E8F7FD", "--wiz-accent-rgb": "11,125,160" } as CSSProperties}>
            <div className="wiz-panel-head">
              <div className="wiz-panel-icon">🏦</div>
              <div className="wiz-panel-info">
                <div className="wiz-panel-name">Banking Details</div>
                <div className="wiz-panel-step">Step 5 of 7 — Salary Disbursement Account</div>
              </div>
            </div>
            <div className="wiz-fields">
              <div className="wiz-info-box" style={{ "--wiz-accent-bg": "var(--c-cyan-bg)", "--wiz-accent-rgb": "11,125,160" } as CSSProperties}>
                <span className="wiz-info-icon">🔒</span>
                <span className="wiz-info-text" style={{ color: "var(--c-cyan)" }}>
                  Banking details are stored securely. Account must be in the employee's name. Salary disbursed on the 7th of each month.
                </span>
              </div>
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#0B7DA0" }}>Bank Account</span><div className="wiz-sec-line" /></div>
              <div className="fg3">
                <S label="Bank Name" name="bankName" value={form.bankName} options={BANKS} onChange={fChange} />
                <F label="Account Number" name="bankAccount" value={form.bankAccount} placeholder="DBS 448-07055-7" onChange={fChange} />
                <F label="Bank Branch" name="bankBranch" value={form.bankBranch} placeholder="Branch name" onChange={fChange} />
              </div>
            </div>
          </div>

          {/* STEP 6: EMERGENCY */}
          <div className={`wiz-panel${wizardStep === 6 ? " active" : ""}`}
            style={{ "--wiz-accent": "#C0392B", "--wiz-accent-bg": "#FEF2F2", "--wiz-accent-rgb": "192,57,43" } as CSSProperties}>
            <div className="wiz-panel-head">
              <div className="wiz-panel-icon">🆘</div>
              <div className="wiz-panel-info">
                <div className="wiz-panel-name">Emergency Contact</div>
                <div className="wiz-panel-step">Step 6 of 7 — Next-of-Kin & Emergency Details</div>
              </div>
            </div>
            <div className="wiz-fields">
              <div className="wiz-info-box" style={{ "--wiz-accent-bg": "#FEF2F2", "--wiz-accent-rgb": "192,57,43" } as CSSProperties}>
                <span className="wiz-info-icon">🆘</span>
                <span className="wiz-info-text" style={{ color: "var(--c-red)" }}>
                  This information is used only in emergencies and is kept strictly confidential.
                </span>
              </div>
              {/* Contact photo + fields */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 14 }}>
                <div>
                  <label style={{ cursor: "pointer" }}>
                    <div style={{ width: 60, height: 60, border: "2px solid rgba(192,57,43,0.4)", background: "var(--c-red-bg)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", cursor: "pointer" }}>
                      {form.emergencyContactPhoto
                        ? <img src={form.emergencyContactPhoto} alt="Contact" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : <span style={{ fontSize: 22 }}>📷</span>}
                    </div>
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoUpload("emergencyContactPhoto")} />
                  </label>
                  <div style={{ fontSize: 9, fontWeight: 700, color: "var(--c-text3)", textAlign: "center", marginTop: 5, textTransform: "uppercase", letterSpacing: "0.5px" }}>Contact Photo</div>
                </div>
                <div className="fg3" style={{ flex: 1 }}>
                  <F label="Contact Name" name="emergencyContactName" value={form.emergencyContactName} onChange={fChange} />
                  <F label="Contact Phone" name="emergencyContactPhone" value={form.emergencyContactPhone} placeholder="+880 1700 000000" onChange={fChange} />
                  <S label="Relationship" name="emergencyContactRelation" value={form.emergencyContactRelation} options={RELATIONS} onChange={fChange} />
                </div>
              </div>
            </div>
          </div>

          {/* STEP 7: ADDRESS */}
          <div className={`wiz-panel${wizardStep === 7 ? " active" : ""}`}
            style={{ "--wiz-accent": "#B7691A", "--wiz-accent-bg": "#FFF7ED", "--wiz-accent-rgb": "183,105,26" } as CSSProperties}>
            <div className="wiz-panel-head">
              <div className="wiz-panel-icon">📍</div>
              <div className="wiz-panel-info">
                <div className="wiz-panel-name">Address Information</div>
                <div className="wiz-panel-step">Step 7 of 7 — Present & Permanent Addresses</div>
              </div>
            </div>
            <div className="wiz-fields">
              <div className="wiz-sec"><span className="wiz-sec-label" style={{ color: "#B7691A" }}>Addresses</span><div className="wiz-sec-line" /></div>
              <div className="fg2" style={{ marginBottom: 14 }}>
                <div className="fgrp">
                  <label>Present Address</label>
                  <textarea name="presentAddress" value={form.presentAddress} rows={3} onChange={fChange} placeholder={"Block / Unit, Street,\nCity, Postal Code, Country"} />
                </div>
                <div className="fgrp">
                  <label>Permanent Address</label>
                  <textarea name="permanentAddress" value={form.permanentAddress} rows={3} onChange={fChange} placeholder={"Block / Unit, Street,\nCity, Postal Code, Country"} />
                </div>
              </div>
              {/* Registration summary */}
              <div style={{ background: "var(--c-amber-bg)", border: "1px solid rgba(183,105,26,0.22)", padding: "14px 16px" }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: "#B7691A", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10 }}>
                  Registration Summary
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  {[
                    ["👤 Personal", [form.firstName, form.lastName].filter(Boolean).join(" ") || "—"],
                    ["🪪 Identity", form.finNumber || "FIN not entered"],
                    ["🏢 Organisation", form.company ? `${form.designation} · ${form.department}` : "—"],
                    ["💰 Pay Rate", form.normalRate ? `$${form.normalRate}/hr · $${form.otRate}/hr OT` : "—"],
                    ["🏦 Banking", form.bankName || "—"],
                    ["🆘 Emergency", form.emergencyContactName || "—"],
                  ].map(([k, v]) => (
                    <div key={k as string} style={{ fontSize: 11, color: "var(--c-text2)" }}>
                      <span style={{ fontWeight: 700 }}>{k}</span>
                      <span style={{ color: "var(--c-text3)", marginLeft: 5 }}>— {v}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid rgba(183,105,26,0.2)", fontSize: 11, color: "var(--c-text3)" }}>
                  ✅ Review all steps, then click <strong style={{ color: "#B7691A" }}>
                    {modal === "create" ? "Register Employee" : "Save Changes"}
                  </strong> to confirm.
                </div>
              </div>
            </div>
          </div>

        </div>{/* /wiz-content */}
      </div>
    );
  };

  // ─── SALARY FORM ─────────────────────────────────────────────────────────
  const renderSalaryForm = () => {
    if (!selEmp) return null;
    const config = COUNTRIES[selEmp.country || "SG"] || COUNTRIES["SG"];
    const statLabel = config.statLabel || "Stat.";
    const fmt = (n: number) => fmtCurrency(n, selEmp.country || "SG");
    const totalOT = salaryForm.otNormal + salaryForm.otSaturday;
    const otCapped = Math.min(totalOT, SG_OT_CAP);
    const excessOT = Math.max(0, totalOT - SG_OT_CAP);
    const calc = calcSalary(selEmp,
      salaryForm.workingDays, salaryForm.totalWorkdays, salaryForm.saturdays,
      salaryForm.otNormal, salaryForm.otSaturday, salaryForm.sundayPh, salaryForm.mcDays,
      salaryForm.generalAllowance, salaryForm.transportAllowance, salaryForm.backPayPlus,
      salaryForm.performanceAllowance, salaryForm.travelAllowance,
      salaryForm.transportDeduction, salaryForm.courseDeduction, salaryForm.dormSiteDeduction,
      salaryForm.backPayMinus, salaryForm.foodDeduction, salaryForm.loanDeduction,
      salaryForm.cpfEmployee, salaryForm.cpfEmployer, salaryForm.advanceRecovery
    );
    const maxEarn = Math.max(calc.earningHeads.basicPay, calc.earningHeads.otNormalPay, calc.earningHeads.otSaturdayPay, calc.earningHeads.sundayPhPay, calc.earningHeads.otIncentiveAllowance, calc.earningHeads.excessOTPay, calc.earningHeads.mcPay, calc.earningHeads.proratedAllowance, calc.earningHeads.allowances.generalAllowance, calc.earningHeads.allowances.transportAllowance, calc.earningHeads.allowances.backPayPlus, calc.earningHeads.allowances.performanceAllowance, calc.earningHeads.allowances.travelAllowance, 1);
    const maxDed = Math.max(calc.deductionHeads.proratedHousingDeduction, calc.deductionHeads.proratedOtherDeduction, calc.deductionHeads.generalDeductions, calc.deductionHeads.loanDeduction, calc.deductionHeads.cpfEmployee, calc.deductionHeads.cpfEmployer, calc.deductionHeads.advanceRecovery, 1);

    const EarnRow = ({ icon, cls, label, val }: { icon: string; cls: string; label: string; val: number }) => val <= 0 ? null : (
      <div className="hw-row">
        <div className="hw-row-label"><div className={`hw-row-icon ${cls}`}>{icon}</div><span>{label}</span></div>
        <div className="hw-bar-wrap"><div className={`hw-bar ${cls}`} style={{ width: `${Math.min(100, (val / maxEarn) * 100)}%` }} /></div>
        <div className={`hw-val ${cls}`}>+{fmt(val)}</div>
      </div>
    );
    const DedRow = ({ icon, cls, label, val }: { icon: string; cls: string; label: string; val: number }) => val <= 0 ? null : (
      <div className="hw-row">
        <div className="hw-row-label"><div className={`hw-row-icon ${cls}`}>{icon}</div><span>{label}</span></div>
        <div className="hw-bar-wrap"><div className={`hw-bar ${cls}`} style={{ width: `${Math.min(100, (val / maxDed) * 100)}%` }} /></div>
        <div className={`hw-val ${cls}`}>−{fmt(val)}</div>
      </div>
    );

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        <div className="live-banner">
          <div className="lb-title"><span>⚡</span> Live Payroll Preview — {config.flag} {config.currency} <span style={{ marginLeft: "auto", fontSize: 9, opacity: 0.7 }}>Updates instantly as you type</span></div>
          <div className="lb-grid">
            <div className="lb-item"><div className="lb-val">{fmt(calc.gross)}</div><div className="lb-lbl">Gross Pay</div></div>
            <div className="lb-item"><div className="lb-val red">−{fmt(calc.totalDeductions)}</div><div className="lb-lbl">Total Deductions</div></div>
            <div className="lb-item"><div className="lb-val gold">{fmt(calc.net)}</div><div className="lb-lbl">Net Payable</div></div>
            <div className="lb-item"><div className="lb-val blue">{fmt(calc.deductionHeads.cpfEmployee)}</div><div className="lb-lbl">{statLabel} Employee</div></div>
            <div className="lb-item"><div className="lb-val purple">{fmt(calc.deductionHeads.cpfEmployer)}</div><div className="lb-lbl">{statLabel} Employer</div></div>
            <div className="lb-item"><div className="lb-val gray">{fmt(calc.firstHalf)} / {fmt(calc.secondHalf)}</div><div className="lb-lbl">1st / 2nd Half</div></div>
          </div>
        </div>
        {excessOT > 0 && (
          <div className="ot-alert">
            <div className="ot-alert-icon">⚠️</div>
            <div>
              <div className="ot-alert-text">OT Cap Exceeded — MOM Employment Act S.38 (72h/month)</div>
              <div className="ot-alert-sub">Capped: {otCapped}h paid · Excess: {excessOT}h · Excess Pay: {fmt(calc.earningHeads.excessOTPay)}</div>
            </div>
          </div>
        )}
        <div className="sal-tabs">
          {[["input", "📝 Input Data"], ["preview", "📊 Head-wise Breakdown"]].map(([id, lbl]) => (
            <button key={id} className={`sal-tab${salaryTab === id ? " on" : ""}`} onClick={() => setSalaryTab(id as "input" | "preview")}>{lbl}</button>
          ))}
        </div>
        {salaryTab === "input" && (
          <>
            <div className="fs">
              <div className="fs-lbl">📅 Attendance & Work Hours</div>
              <div className="fg3">
                <F label="Working days" req name="wd" type="number" value={salaryForm.workingDays} onChange={e => setSalaryForm(p => ({ ...p, workingDays: +e.target.value }))} />
                <F label="Total workdays of month" req name="tw" type="number" value={salaryForm.totalWorkdays} onChange={e => setSalaryForm(p => ({ ...p, totalWorkdays: +e.target.value }))} />
                <F label="Total Saturdays" name="sat" type="number" value={salaryForm.saturdays} onChange={e => setSalaryForm(p => ({ ...p, saturdays: +e.target.value }))} />
                <F label="OT Normal hours" name="otn" type="number" value={salaryForm.otNormal} onChange={e => setSalaryForm(p => ({ ...p, otNormal: +e.target.value }))} />
                <F label="OT Saturday hours" name="ots" type="number" value={salaryForm.otSaturday} onChange={e => setSalaryForm(p => ({ ...p, otSaturday: +e.target.value }))} />
                <F label="Sunday/PH hours" name="sph" type="number" value={salaryForm.sundayPh} onChange={e => setSalaryForm(p => ({ ...p, sundayPh: +e.target.value }))} />
                <F label="MC days" name="mc" type="number" value={salaryForm.mcDays} onChange={e => setSalaryForm(p => ({ ...p, mcDays: +e.target.value }))} />
              </div>
            </div>
            <div className="fs">
              <div className="fs-lbl">➕ Allowances & Bonuses</div>
              <div className="fg3">
                <F label="General allowance" name="ga" type="number" value={salaryForm.generalAllowance} onChange={e => setSalaryForm(p => ({ ...p, generalAllowance: +e.target.value }))} />
                <F label="Transport allowance (+)" name="ta" type="number" value={salaryForm.transportAllowance} onChange={e => setSalaryForm(p => ({ ...p, transportAllowance: +e.target.value }))} />
                <F label="Back pay (+)" name="bp" type="number" value={salaryForm.backPayPlus} onChange={e => setSalaryForm(p => ({ ...p, backPayPlus: +e.target.value }))} />
                <F label="Performance allowance" name="pa" type="number" value={salaryForm.performanceAllowance} onChange={e => setSalaryForm(p => ({ ...p, performanceAllowance: +e.target.value }))} />
                <F label="Travel allowance" name="tr" type="number" value={salaryForm.travelAllowance} onChange={e => setSalaryForm(p => ({ ...p, travelAllowance: +e.target.value }))} />
              </div>
            </div>
            <div className="fs">
              <div className="fs-lbl">✂️ Deductions</div>
              <div className="fg3">
                <F label="Transport deduction (−)" name="td" type="number" value={salaryForm.transportDeduction} onChange={e => setSalaryForm(p => ({ ...p, transportDeduction: +e.target.value }))} />
                <F label="Course deduction" name="cd" type="number" value={salaryForm.courseDeduction} onChange={e => setSalaryForm(p => ({ ...p, courseDeduction: +e.target.value }))} />
                <F label="Dorm/Site deduction" name="dd" type="number" value={salaryForm.dormSiteDeduction} onChange={e => setSalaryForm(p => ({ ...p, dormSiteDeduction: +e.target.value }))} />
                <F label="Back pay (−)" name="bm" type="number" value={salaryForm.backPayMinus} onChange={e => setSalaryForm(p => ({ ...p, backPayMinus: +e.target.value }))} />
                <F label="Food deduction" name="fd" type="number" value={salaryForm.foodDeduction} onChange={e => setSalaryForm(p => ({ ...p, foodDeduction: +e.target.value }))} />
                <F label="Loan deduction" name="ld" type="number" value={salaryForm.loanDeduction} onChange={e => setSalaryForm(p => ({ ...p, loanDeduction: +e.target.value }))} />
                <F label={`${statLabel} Employee`} name="ce" type="number" value={salaryForm.cpfEmployee} onChange={e => setSalaryForm(p => ({ ...p, cpfEmployee: +e.target.value }))} />
                <F label={`${statLabel} Employer`} name="cep" type="number" value={salaryForm.cpfEmployer} onChange={e => setSalaryForm(p => ({ ...p, cpfEmployer: +e.target.value }))} />
                <F label="Advance recovery" name="ar" type="number" value={salaryForm.advanceRecovery} onChange={e => setSalaryForm(p => ({ ...p, advanceRecovery: +e.target.value }))} />
              </div>
            </div>
          </>
        )}
        {salaryTab === "preview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="hw-panel">
              <div className="hw-header earn"><span>💹</span> Earnings — Head-wise<span style={{ marginLeft: "auto", fontFamily: "var(--mono)", fontSize: 11 }}>{fmt(calc.gross)}</span></div>
              <EarnRow icon="💼" cls="g" label="Basic Pay" val={calc.earningHeads.basicPay} />
              <EarnRow icon="⏱" cls="g" label="OT Normal Pay" val={calc.earningHeads.otNormalPay} />
              <EarnRow icon="📅" cls="g" label="OT Saturday Pay" val={calc.earningHeads.otSaturdayPay} />
              <EarnRow icon="💡" cls="p" label={`OT Incentive (0.5× × ${otCapped}h)`} val={calc.earningHeads.otIncentiveAllowance} />
              <EarnRow icon="🌟" cls="g" label="Sunday / PH Pay" val={calc.earningHeads.sundayPhPay} />
              <EarnRow icon="📈" cls="a" label={`Excess OT Pay (${excessOT}h > 72h cap)`} val={calc.earningHeads.excessOTPay} />
              <EarnRow icon="🏥" cls="c" label="MC Pay" val={calc.earningHeads.mcPay} />
              <EarnRow icon="➕" cls="c" label="Prorated Monthly Allowance" val={calc.earningHeads.proratedAllowance} />
              <EarnRow icon="🎁" cls="b" label="General Allowance" val={calc.earningHeads.allowances.generalAllowance} />
              <EarnRow icon="🚌" cls="b" label="Transport Allowance (+)" val={calc.earningHeads.allowances.transportAllowance} />
              <EarnRow icon="↩️" cls="b" label="Back Pay (+)" val={calc.earningHeads.allowances.backPayPlus} />
              <EarnRow icon="🏆" cls="b" label="Performance Allowance" val={calc.earningHeads.allowances.performanceAllowance} />
              <EarnRow icon="✈️" cls="b" label="Travel Allowance" val={calc.earningHeads.allowances.travelAllowance} />
              <div className="hw-total earn"><span>Gross Total</span><span style={{ fontFamily: "var(--mono)" }}>{fmt(calc.gross)}</span></div>
            </div>
            <div className="hw-panel">
              <div className="hw-header ded"><span>📉</span> Deductions — Head-wise<span style={{ marginLeft: "auto", fontFamily: "var(--mono)", fontSize: 11 }}>−{fmt(calc.totalDeductions)}</span></div>
              <DedRow icon="🏠" cls="r" label="Prorated Housing Deduction" val={calc.deductionHeads.proratedHousingDeduction} />
              <DedRow icon="📦" cls="r" label="Prorated Other Deduction" val={calc.deductionHeads.proratedOtherDeduction} />
              <DedRow icon="🚌" cls="r" label="Transport Deduction (−)" val={calc.earningHeads.allowances.transportDeduction} />
              <DedRow icon="📚" cls="r" label="Course Deduction" val={calc.earningHeads.allowances.courseDeduction} />
              <DedRow icon="🏗" cls="r" label="Dorm / Site Deduction" val={calc.earningHeads.allowances.dormSiteDeduction} />
              <DedRow icon="↩️" cls="r" label="Back Pay (−)" val={calc.earningHeads.allowances.backPayMinus} />
              <DedRow icon="🍽" cls="r" label="Food Deduction" val={calc.earningHeads.allowances.foodDeduction} />
              <DedRow icon="📋" cls="r" label="Loan Deduction" val={calc.deductionHeads.loanDeduction} />
              <DedRow icon="🔒" cls="b" label={`${statLabel} Employee Contribution`} val={calc.deductionHeads.cpfEmployee} />
              <DedRow icon="↩" cls="a" label="Advance Recovery" val={calc.deductionHeads.advanceRecovery} />
              {calc.earningHeads.sdl > 0 && (
                <div className="hw-row">
                  <div className="hw-row-label"><div className="hw-row-icon c">🏛</div><span>SDL (Skills Development Levy)</span></div>
                  <div className="hw-bar-wrap"><div className="hw-bar c" style={{ width: "15%" }} /></div>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 700, minWidth: 90, textAlign: "right", color: "var(--c-text3)" }}>{fmt(calc.earningHeads.sdl)}</div>
                </div>
              )}
              <div className="hw-total ded"><span>Total Deducted</span><span style={{ fontFamily: "var(--mono)" }}>−{fmt(calc.totalDeductions)}</span></div>
            </div>
            {calc.deductionHeads.cpfEmployer > 0 && (
              <div style={{ padding: "10px 14px", borderRadius: 9, background: "var(--c-purple-bg)", border: "1px solid rgba(107,63,160,0.2)", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span>🏦</span>
                  <div>
                    <div style={{ fontWeight: 700, color: "var(--c-purple)" }}>{statLabel} Employer Contribution</div>
                    <div style={{ fontSize: 10, color: "var(--c-text3)" }}>Employer cost — not deducted from employee salary</div>
                  </div>
                </div>
                <div style={{ fontFamily: "var(--mono)", fontWeight: 800, color: "var(--c-purple)" }}>{fmt(calc.deductionHeads.cpfEmployer)}</div>
              </div>
            )}
            <div className="net-strip">
              <div className="net-strip-left">
                <div className="net-strip-label">✅ Net Payable This Month</div>
                <div className="net-strip-formula">Gross {fmt(calc.gross)} − Deductions {fmt(calc.totalDeductions)}</div>
                <div className="net-strip-halves">1st Half: {fmt(calc.firstHalf)} · 2nd Half: {fmt(calc.secondHalf)}</div>
              </div>
              <div className="net-strip-amount">{fmt(calc.net)}</div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ─── DETAIL RENDERS ───────────────────────────────────────────────────────
  const renderOverview = (emp: Employee) => {
    const latest = emp.salaryHistory?.at(-1);
    if (!latest) return null;
    const totalOT = latest.otNormalHours + latest.otSaturdayHours;
    const otCapped = Math.min(totalOT, SG_OT_CAP);
    const excessOT = Math.max(0, totalOT - SG_OT_CAP);
    return (
      <>
        <div className="card">
          <div className="card-hd"><div className="card-t">Employee Summary</div><span className="bx-mono">{emp.id}</span></div>
          <div className="ig">
            {[["Full name", fullName(emp)], ["Department", emp.department], ["Designation", emp.designation], ["Employment type", emp.employmentType], ["Company", emp.company], ["Branch", emp.branch], ["Reporting manager", emp.reportingManager || "—"], ["Joining date", emp.joiningDate || "—"], ["Confirmation date", emp.confirmationDate || "Pending"], ["FIN / NRIC", emp.finNumber || "—"], ["Work permit expiry", emp.workPermitExpiry || "—"], ["Dorm type", emp.dormType || "—"]]
              .map(([k, v]) => <div className="ii" key={k}><label>{k}</label><div className={`v ${!v || v === "—" || v === "Pending" ? "e" : ""}`}>{v}</div></div>)}
          </div>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 8, fontWeight: 800, color: "var(--c-text3)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 7 }}>Pay Rate Configuration</div>
            <div className="rs">
              <div className="rb"><div className="rb-l">Working Hrs/Day</div><div className="rb-v">{emp.workingHours}h</div></div>
              <div className="rb"><div className="rb-l">Normal Rate</div><div className="rb-v">${emp.normalRate.toFixed(2)}/hr</div></div>
              <div className="rb"><div className="rb-l">OT Rate</div><div className="rb-v">${emp.otRate.toFixed(3)}/hr</div></div>
              <div className="rb"><div className="rb-l">PH/Sunday Rate</div><div className="rb-v">${emp.phSundayRate.toFixed(2)}/hr</div></div>
              {emp.monthlyAllowance > 0 && <div className="rb"><div className="rb-l">Monthly Allowance</div><div className="rb-v">{SGD(emp.monthlyAllowance)}</div></div>}
              {emp.housingDeduction > 0 && <div className="rb"><div className="rb-l">Housing Deduction</div><div className="rb-v" style={{ color: "var(--c-red)" }}>−{SGD(emp.housingDeduction)}</div></div>}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-hd">
            <div className="card-t">Current Month — {monthLabel(latest.month, latest.year)}</div>
            <span className={`bx bx-${latest.status}`}>{latest.status}</span>
          </div>
          <div className="net-ban">
            <div>
              <div className="nb-label">Net Payable This Month</div>
              <div className="nb-sub">Bank: {emp.bankAccount || "—"}</div>
              <div className="nb-split">1st Half: {SGD(latest.firstHalf)} · 2nd Half: {SGD(latest.secondHalf)}</div>
            </div>
            <div>
              <div className="nb-amt">{SGD(latest.net)}</div>
              {latest.paymentDate && <div className="nb-split" style={{ textAlign: "right" }}>Paid: {latest.paymentDate}</div>}
            </div>
          </div>
          <div style={{ fontSize: 9, fontWeight: 800, color: "var(--c-text3)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 7 }}>Work Hours Summary</div>
          <div className="hg">
            <div className="hb"><div className="hb-l">Working Days</div><div className="hb-v">{latest.workingDays}</div><div className="hb-s">Saturdays: {latest.totalSaturdays}</div></div>
            <div className="hb"><div className="hb-l">Normal Hrs</div><div className="hb-v">{latest.normalWorkingHours}</div><div className="hb-s">{latest.workingDays}d × {emp.workingHours}h</div></div>
            <div className="hb"><div className="hb-l">OT Normal</div><div className="hb-v">{latest.otNormalHours}</div><div className="hb-s">@ ${emp.otRate.toFixed(3)}/hr</div></div>
            <div className="hb"><div className="hb-l">OT Saturday</div><div className="hb-v">{latest.otSaturdayHours}</div><div className="hb-s">@ ${emp.otRate.toFixed(3)}/hr</div></div>
            <div className="hb"><div className="hb-l">Total OT Hrs</div><div className="hb-v" style={{ color: excessOT > 0 ? "var(--c-amber)" : undefined }}>{totalOT}</div><div className="hb-s">Cap: {SG_OT_CAP}h (MOM)</div></div>
            <div className="hb"><div className="hb-l">Sun/PH Hrs</div><div className="hb-v">{latest.sundayPhHours}</div><div className="hb-s">@ ${emp.phSundayRate.toFixed(2)}/hr</div></div>
          </div>
          {excessOT > 0 && (
            <div className="ot-cap-box">
              <div className="ot-cap-title">⚠️ OT Cap Exceeded (MOM S.38 — 72hr/month limit)</div>
              <div className="ot-cap-row"><span className="ot-cap-key">Capped OT Hours (paid)</span><span className="ot-cap-val t-p">{otCapped}h</span></div>
              <div className="ot-cap-row"><span className="ot-cap-key">Excess OT Hours</span><span className="ot-cap-val t-a">{excessOT}h</span></div>
              <div className="ot-cap-row"><span className="ot-cap-key">Excess OT Pay</span><span className="ot-cap-val t-a">{SGD(latest.earningHeads.excessOTPay)}</span></div>
            </div>
          )}
          <div style={{ fontSize: 9, fontWeight: 800, color: "var(--c-text3)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 9, marginTop: 4 }}>Head-wise Breakdown</div>
          <div className="hwg">
            <div className="hbox">
              <div className="hbt t-g">💹 Earnings</div>
              {[["💼", "Basic Pay", latest.earningHeads.basicPay], ["⏱", "OT Normal Pay", latest.earningHeads.otNormalPay], ["📅", "OT Saturday Pay", latest.earningHeads.otSaturdayPay], ["💡", "OT Incentive (0.5x)", latest.earningHeads.otIncentiveAllowance], ["🌟", "Sunday/PH Pay", latest.earningHeads.sundayPhPay], ["📈", "Excess OT Pay", latest.earningHeads.excessOTPay], ["🏥", "MC Pay", latest.earningHeads.mcPay], ["➕", "Prorated Allowance", latest.earningHeads.proratedAllowance]]
                .map(([icon, label, val]) => (val as number) > 0 ? <div className="hr" key={label as string}><div className="hl"><span>{icon}</span>{label}</div><div className="hv t-g">+{SGD(val as number)}</div></div> : null)}
              {(latest.earningHeads.allowances.generalAllowance > 0 || latest.earningHeads.allowances.transportAllowance > 0 || latest.earningHeads.allowances.backPayPlus > 0) && (
                <div className="hr"><div className="hl"><span>🎁</span>Extra Allowances</div><div className="hv t-c">+{SGD(latest.earningHeads.allowances.generalAllowance + latest.earningHeads.allowances.transportAllowance + latest.earningHeads.allowances.backPayPlus)}</div></div>
              )}
              <div className="hst t-g"><span>Gross Total</span><span>{SGD(latest.gross)}</span></div>
            </div>
            <div className="hbox">
              <div className="hbt t-r">📉 Deductions</div>
              {[["🏠", "Prorated Housing", latest.deductionHeads.proratedHousingDeduction], ["📦", "Prorated Others", latest.deductionHeads.proratedOtherDeduction], ["🚌", "Transport Deduction", latest.earningHeads.allowances.transportDeduction], ["📚", "Course Deduction", latest.earningHeads.allowances.courseDeduction], ["🏗", "Dorm/Site Deduction", latest.earningHeads.allowances.dormSiteDeduction], ["↩️", "Back Pay (−)", latest.earningHeads.allowances.backPayMinus], ["🍽", "Food Deduction", latest.earningHeads.allowances.foodDeduction], ["📋", "Loan Deduction", latest.deductionHeads.loanDeduction], ["🔒", "CPF Employee", latest.deductionHeads.cpfEmployee], ["🏦", "CPF Employer", latest.deductionHeads.cpfEmployer], ["↩", "Advance Recovery", latest.deductionHeads.advanceRecovery]]
                .map(([icon, label, val]) => (val as number) > 0 ? <div className="hr" key={label as string}><div className="hl"><span>{icon}</span>{label}</div><div className="hv t-r">−{SGD(val as number)}</div></div> : null)}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--c-border)", fontSize: 9, color: "var(--c-text3)" }}>
                <span>SDL (levy)</span><span style={{ fontFamily: "var(--mono)", color: "var(--c-text3)" }}>{SGD(latest.earningHeads.sdl)}</span>
              </div>
              <div className="hst t-r"><span>Total Deducted</span><span>−{SGD(latest.totalDeductions)}</span></div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--c-border)" }}>
            <button className="btn p sm" onClick={() => setModal("salary")}>{Icon.money} <span>Process New Salary</span></button>
            <button className="btn c sm" onClick={() => setModal("allowance")}>{Icon.gift} <span>Allowance / Deduction</span></button>
          </div>
        </div>
      </>
    );
  };

  const renderPersonal = (emp: Employee) => (
    <div className="card">
      <div className="card-hd"><div className="card-t">Personal & Contact</div></div>
      <div className="ig">
        {[["Email", emp.email], ["Phone", emp.phone], ["Alt. Phone", emp.alternativePhone || "—"], ["Gender", emp.gender || "—"], ["Religion", emp.religion || "—"], ["Nationality", emp.nationality || "—"], ["Blood group", emp.bloodGroup || "—"], ["Marital status", emp.maritalStatus || "—"], ["Date of birth", emp.dateOfBirth || "—"], ["FIN / NRIC", emp.finNumber || "—"], ["Passport", emp.passportNumber || "—"], ["WP Expiry", emp.workPermitExpiry || "—"], ["Emergency contact", emp.emergencyContactName || "—"], ["Emergency phone", emp.emergencyContactPhone || "—"], ["Relation", emp.emergencyContactRelation || "—"], ["Bank", emp.bankName || "—"], ["Account", emp.bankAccount || "—"], ["Bank branch", emp.bankBranch || "—"]]
          .map(([k, v]) => <div className="ii" key={k}><label>{k}</label><div className={`v ${v === "—" ? "e" : ""}`}>{v}</div></div>)}
        <div className="ii s2"><label>Present address</label><div className={`v ${!emp.presentAddress ? "e" : ""}`}>{emp.presentAddress || "—"}</div></div>
        <div className="ii s2"><label>Permanent address</label><div className={`v ${!emp.permanentAddress ? "e" : ""}`}>{emp.permanentAddress || "—"}</div></div>
      </div>
    </div>
  );

  const renderEmployment = (emp: Employee) => (
    <div className="card">
      <div className="card-hd"><div className="card-t">Employment & Rates</div></div>
      <div className="ig">
        {[["Company", emp.company], ["Branch", emp.branch], ["Department", emp.department], ["Designation", emp.designation], ["Employment type", emp.employmentType], ["Reporting manager", emp.reportingManager || "—"], ["Joining date", emp.joiningDate || "—"], ["Confirmation date", emp.confirmationDate || "Pending"], ["Dorm type (M/D)", emp.dormType || "—"], ["Night shift (N/S)", emp.nightShift || "—"]]
          .map(([k, v]) => <div className="ii" key={k}><label>{k}</label><div className="v">{v}</div></div>)}
      </div>
      <div style={{ marginTop: 14, borderTop: "1px solid var(--c-border)", paddingTop: 12 }}>
        <div style={{ fontSize: 8, fontWeight: 800, color: "var(--c-text3)", textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 8 }}>Pay Rate & Allowance Configuration</div>
        <div className="rs">
          <div className="rb"><div className="rb-l">Working Hrs/Day</div><div className="rb-v">{emp.workingHours}h</div></div>
          <div className="rb"><div className="rb-l">Normal Rate</div><div className="rb-v">${emp.normalRate.toFixed(2)}/hr</div></div>
          <div className="rb"><div className="rb-l">OT Rate</div><div className="rb-v">${emp.otRate.toFixed(3)}/hr</div></div>
          <div className="rb"><div className="rb-l">PH/Sunday Rate</div><div className="rb-v">${emp.phSundayRate.toFixed(2)}/hr</div></div>
          <div className="rb"><div className="rb-l">Monthly Allowance</div><div className="rb-v t-c">{SGD(emp.monthlyAllowance)}</div></div>
          <div className="rb"><div className="rb-l">Housing Deduction</div><div className="rb-v t-r">−{SGD(emp.housingDeduction)}</div></div>
          <div className="rb"><div className="rb-l">Other Deduction</div><div className="rb-v t-r">−{SGD(emp.otherDeduction)}</div></div>
        </div>
        <div style={{ marginTop: 10, padding: "9px 12px", borderRadius: 8, background: "var(--c-cyan-bg)", border: "1px solid rgba(11,125,160,0.15)", fontSize: 11, color: "var(--c-text3)" }}>
          📌 Singapore MOM: OT cap 72h/month (Employment Act S.38) · SDL = (Basic+OT+Sun/PH) × 0.25% · CPF for SPRs/Citizens only
        </div>
      </div>
    </div>
  );

  const renderSalary = (emp: Employee) => (
    <>
      <div className="card">
        <div className="card-hd">
          <div className="card-t">Salary Ledger — All Months</div>
          <span style={{ fontSize: 10, color: "var(--c-text3)" }}>{emp.salaryHistory.length} records</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="ltable">
            <thead>
              <tr>
                <th>Month</th><th className="num">WD</th><th className="num">Normal Hrs</th>
                <th className="num">OT Hrs</th><th className="num">72h OT</th>
                <th className="num">Basic Pay</th><th className="num">OT Pay</th>
                <th className="num">Sun/PH</th><th className="num">Incentive</th>
                <th className="num">Allowances</th><th className="num">SDL</th>
                <th className="num">Gross</th><th className="num">Deductions</th>
                <th className="num">Net</th><th className="num">1st Half</th>
                <th className="num">2nd Half</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {emp.salaryHistory.map((s, i) => {
                const isLast = i === emp.salaryHistory.length - 1;
                const exOT = Math.max(0, s.totalOtHours - SG_OT_CAP);
                return (
                  <tr key={i} className={isLast ? "cur" : ""}>
                    <td style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                      {monthLabel(s.month, s.year)}
                      {isLast && <span className="cur-tag">Latest</span>}
                    </td>
                    <td className="num">{s.workingDays}</td>
                    <td className="num">{s.normalWorkingHours}</td>
                    <td className="num" style={{ color: exOT > 0 ? "var(--c-amber)" : undefined }}>{s.totalOtHours}</td>
                    <td className="num t-p">{s.seventyTwoHourOT}</td>
                    <td className="num">{fmtNum(s.earningHeads.basicPay)}</td>
                    <td className="num t-g">{fmtNum(s.earningHeads.otNormalPay + s.earningHeads.otSaturdayPay)}</td>
                    <td className="num t-g">{s.earningHeads.sundayPhPay > 0 ? fmtNum(s.earningHeads.sundayPhPay) : <span className="t-m">—</span>}</td>
                    <td className="num t-p">{s.earningHeads.otIncentiveAllowance > 0 ? fmtNum(s.earningHeads.otIncentiveAllowance) : <span className="t-m">—</span>}</td>
                    <td className="num t-c">{s.totalAllowances > 0 ? fmtNum(s.totalAllowances) : <span className="t-m">—</span>}</td>
                    <td className="num t-m" style={{ fontSize: 10 }}>{fmtNum(s.earningHeads.sdl)}</td>
                    <td className="num t-g" style={{ fontWeight: 700 }}>{fmtNum(s.gross)}</td>
                    <td className="num t-r">−{fmtNum(s.totalDeductions)}</td>
                    <td className="num" style={{ fontWeight: 800, color: "var(--c-green)" }}>{fmtNum(s.net)}</td>
                    <td className="num t-m">{fmtNum(s.firstHalf)}</td>
                    <td className="num t-m">{fmtNum(s.secondHalf)}</td>
                    <td><span className={`bx bx-${s.status}`}>{s.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card">
        <div className="card-hd">
          <div className="card-t">ERP Monthly Breakdown — Head-wise</div>
          <span style={{ fontSize: 10, color: "var(--c-text3)" }}>Click to expand</span>
        </div>
        <div className="erp-list">
          {emp.salaryHistory.slice().reverse().map((s, i) => {
            const exOT = Math.max(0, s.totalOtHours - SG_OT_CAP);
            return (
              <div className="erp-item" key={i}>
                <div className="erp-hdr" onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}>
                  <span className="erp-mon">{monthLabel(s.month, s.year)}</span>
                  {exOT > 0 && <span className="bx bx-pending">OT excess</span>}
                  {s.totalAllowances > 0 && <span className="bx bx-info">allowance</span>}
                  <span className={`bx bx-${s.status}`}>{s.status}</span>
                  <span className="erp-net">{SGD(s.net)}</span>
                  <span style={{ color: "var(--c-text3)", marginLeft: 4 }}>{expandedIdx === i ? Icon.chevU : Icon.chevD}</span>
                </div>
                {expandedIdx === i && (
                  <div className="erp-body">
                    <div className="esec">
                      <div className="esec-t">Work Hours</div>
                      <div className="ekvg">
                        {[["Working Days", s.workingDays], ["Saturdays", s.totalSaturdays], ["Normal Hrs", s.normalWorkingHours], ["OT Normal", s.otNormalHours], ["OT Saturday", s.otSaturdayHours], ["Total OT", s.totalOtHours], ["72h Cap", s.seventyTwoHourOT], ["Excess OT", exOT], ["Sun/PH Hrs", s.sundayPhHours]]
                          .map(([k, v]) => <div className="ekv" key={k as string}><div className="k">{k}</div><div className={`v ${k === "Excess OT" && (v as number) > 0 ? "t-a" : k === "72h Cap" ? "t-p" : ""}`}>{v}</div></div>)}
                      </div>
                    </div>
                    <div className="esec">
                      <div className="esec-t">Earnings — Head-wise</div>
                      <div className="ekvg">
                        {[["💼 Basic Pay", s.earningHeads.basicPay, "t-g"], ["⏱ OT Normal", s.earningHeads.otNormalPay, "t-g"], ["📅 OT Saturday", s.earningHeads.otSaturdayPay, "t-g"], ["💡 OT Incentive", s.earningHeads.otIncentiveAllowance, "t-p"], ["🌟 Sun/PH Pay", s.earningHeads.sundayPhPay, "t-g"], ["📈 Excess OT", s.earningHeads.excessOTPay, "t-a"], ["🏥 MC Pay", s.earningHeads.mcPay, "t-g"], ["➕ Prorated Allow.", s.earningHeads.proratedAllowance, "t-c"]]
                          .map(([k, v, cls]) => <div className="ekv" key={k as string}><div className="k">{k}</div><div className={`v ${cls}`}>{(v as number) > 0 ? `+${SGD(v as number)}` : "—"}</div></div>)}
                      </div>
                      <div className="etr"><span style={{ color: "var(--c-text3)" }}>Gross</span><span className="t-g" style={{ fontFamily: "var(--mono)" }}>{SGD(s.gross)}</span></div>
                    </div>
                    <div className="esec">
                      <div className="esec-t">Deductions — Head-wise</div>
                      <div className="ekvg">
                        {[["🏠 Prorated Housing", s.deductionHeads.proratedHousingDeduction, "t-r"], ["📦 Prorated Other", s.deductionHeads.proratedOtherDeduction, "t-r"], ["✂️ General Ded.", s.deductionHeads.generalDeductions, "t-r"], ["📋 Loan Ded.", s.deductionHeads.loanDeduction, "t-r"], ["🔒 CPF Employee", s.deductionHeads.cpfEmployee, "t-r"], ["🏦 CPF Employer", s.deductionHeads.cpfEmployer, "t-r"], ["↩ Advance Rec.", s.deductionHeads.advanceRecovery, "t-r"], ["🏛 SDL", s.earningHeads.sdl, "t-m"]]
                          .map(([k, v, cls]) => <div className="ekv" key={k as string}><div className="k">{k}</div><div className={`v ${cls}`}>{(v as number) > 0 ? `−${SGD(v as number)}` : "—"}</div></div>)}
                      </div>
                      <div className="etr"><span style={{ color: "var(--c-text3)" }}>Total Deducted</span><span className="t-r" style={{ fontFamily: "var(--mono)" }}>−{SGD(s.totalDeductions)}</span></div>
                    </div>
                    <div className="enet">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div className="enet-label">Net Payable</div>
                          <div className="enet-formula">Gross {SGD(s.gross)} − Deductions {SGD(s.totalDeductions)}</div>
                          <div className="enet-formula" style={{ marginTop: 2 }}>1st Half: {SGD(s.firstHalf)} · 2nd Half: {SGD(s.secondHalf)}</div>
                        </div>
                        <div className="enet-amt">{SGD(s.net)}</div>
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

  // ─── MAIN JSX ────────────────────────────────────────────────────────────
  return (
    <>
      <style>{css}</style>
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" ? Icon.check : Icon.warn}
          {toast.msg}
        </div>
      )}

      <div className="se">
        {/* ── TOPBAR ── */}
        <div className="se-top">
          <div className="se-brand">
            <div className="se-brand-pill">PAYROLL</div>
            <div className="se-brand-name">Staff ERP · Singapore</div>
          </div>
          <div className="se-stats">
            <div className="se-stat"><div className="se-stat-n" style={{ color: "var(--c-gold)" }}>{stats.total}</div><div className="se-stat-l">Total</div></div>
            <div className="se-stat"><div className="se-stat-n" style={{ color: "var(--c-green)" }}>{stats.active}</div><div className="se-stat-l">Active</div></div>
            <div className="se-stat"><div className="se-stat-n" style={{ color: "var(--c-text3)" }}>{stats.inactive}</div><div className="se-stat-l">Inactive</div></div>
            <div className="se-stat"><div className="se-stat-n" style={{ color: "var(--c-amber)" }}>{stats.pending}</div><div className="se-stat-l">Pending</div></div>
          </div>
        </div>

        {/* ── BODY ── */}
        <div className="se-body">
          {/* Employee list */}
          <div className="se-list">
            <div className="se-list-tools">
              <div className="se-search">
                {Icon.search}
                <input placeholder="Search name, ID, dept…" value={search} onChange={e => setSearch(e.target.value)} />
                {search && <button className="ibtn" onClick={() => setSearch("")} style={{ padding: 2 }}>{Icon.close}</button>}
              </div>
              <div className="se-filters">
                {[["all", "All"], ["active", "Active"], ["inactive", "Inactive"]].map(([f, l]) => (
                  <button key={f} className={`se-chip${filter === f ? " on" : ""}`} onClick={() => setFilter(f as FilterType)}>{l}</button>
                ))}
              </div>
            </div>
            <div className="se-list-bar">
              <button className="btn p sm" onClick={openCreate}>{Icon.plus} <span>Add</span></button>
              <span className="se-cnt">{filtered.length} records</span>
            </div>
            <div className="se-scroll">
              {filtered.length === 0 && (
                <div style={{ padding: "24px 12px", textAlign: "center", fontSize: 11, color: "var(--c-text3)" }}>No employees found</div>
              )}
              {filtered.map(emp => {
                const av = getAvatar(emp.id);
                const latest = emp.salaryHistory?.at(-1);
                return (
                  <div key={emp.id} className={`se-row${selId === emp.id ? " sel" : ""}`}
                    onClick={() => { setSelId(emp.id); setTab("overview"); setExpandedIdx(null); }}>
                    <div className="se-av" style={{ background: av.bg, color: av.color }}>{initials(emp)}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="se-rname">{fullName(emp)}</div>
                      <div className="se-rsub">{emp.id} · {emp.designation}</div>
                    </div>
                    {latest?.status === "pending" && <div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--c-amber)", flexShrink: 0 }} />}
                    <div className={`se-dot ${emp.status}`} />
                    {emp.country && COUNTRIES[emp.country] && (
                      <span style={{ fontSize: 13, flexShrink: 0, lineHeight: 1 }} title={COUNTRIES[emp.country].name}>{COUNTRIES[emp.country].flag}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detail panel */}
          <div className="se-detail">
            {!selEmp ? (
              <div className="se-empty">
                <div className="se-empty-icon">{Icon.user}</div>
                <div className="se-empty-h">Select a Team Member</div>
                <div className="se-empty-s">View full salary breakdown with Singapore MOM logic — OT cap, SDL, CPF, prorated allowances and all head-wise deductions.</div>
                <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                  {[["💹", "Head-wise Earnings", "var(--c-green)"], ["📉", "Head-wise Deductions", "var(--c-red)"], ["⏱", "72h OT Cap (MOM)", "var(--c-purple)"], ["➕", "Prorated Allowances", "var(--c-cyan)"]]
                    .map(([i, l, c]) => <div key={l as string} className="info-chip" style={{ color: c as string }}><span>{i}</span>{l}</div>)}
                </div>
              </div>
            ) : (() => {
              const av = getAvatar(selEmp.id);
              const latest = selEmp.salaryHistory?.at(-1);
              return (
                <>
                  <div className="se-dh">
                    <div className="se-dt">
                      <div className="se-d-av" style={{ background: av.bg, color: av.color }}>{initials(selEmp)}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="se-dname">{fullName(selEmp)}</div>
                        <div className="se-dsub">{selEmp.designation} · {selEmp.department} · {selEmp.company}</div>
                        <div className="se-dbadges">
                          <span className={`bx bx-${selEmp.status}`}>{selEmp.status}</span>
                          <span className="bx bx-info">{selEmp.employmentType}</span>
                          {latest && <span className={`bx bx-${latest.status}`}>Salary: {latest.status}</span>}
                          {selEmp.monthlyAllowance > 0 && <span className="bx bx-gold">Allowance: {SGD(selEmp.monthlyAllowance)}</span>}
                          <span className="bx-mono">{selEmp.id}</span>
                        </div>
                      </div>
                      <div className="se-dact">
                        <button className="btn sm" onClick={openEdit}>{Icon.edit} Edit</button>
                        <button className={`btn sm ${selEmp.status === "active" ? "" : "g"}`} onClick={() => toggleStatus(selEmp.id)}>
                          {selEmp.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button className="btn d sm" onClick={() => setModal("delete")}>{Icon.trash}</button>
                      </div>
                    </div>
                    <div className="se-tabs">
                      {[["overview", "Overview"], ["personal", "Personal"], ["employment", "Employment"], ["salary", "Salary & ERP"]].map(([id, l]) => (
                        <button key={id} className={`se-tab${tab === id ? " on" : ""}`} onClick={() => setTab(id as TabType)}>{l}</button>
                      ))}
                    </div>
                  </div>
                  <div className="se-db">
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

      {/* ══════════════════════════════════════════════════════════
          CREATE / EDIT  —  WIZARD MODAL
      ══════════════════════════════════════════════════════════ */}
      {(modal === "create" || modal === "edit") && (() => {
        const step = WIZARD_STEPS[wizardStep - 1];
        return (
          <div className="mbg" onClick={() => { setModal(null); setWizardStep(1); }}>
            <div
              className="modal wiz-modal"
              style={{ "--wiz-accent": step.accent, "--wiz-accent-bg": step.accentBg, "--wiz-accent-rgb": step.accentRgb } as CSSProperties}
              onClick={e => e.stopPropagation()}
            >
              {/* Wizard header */}
              <div className="wiz-head">
                <div className="wiz-head-left">
                  <div className="wiz-head-icon">{modal === "create" ? "👤" : "✏️"}</div>
                  <div className="wiz-head-info">
                    <div className="wiz-head-title">
                      {modal === "create" ? "Register New Employee" : `Edit — ${fullName(form)}`}
                    </div>
                    <div className="wiz-head-sub">
                      {modal === "create" ? "Complete all 7 steps to register" : "Update employee information"}
                    </div>
                  </div>
                </div>
                <div className="wiz-head-right">
                  <div className="wiz-prog-wrap">
                    <div className="wiz-prog-label">Progress</div>
                    <div className="wiz-prog-bar">
                      <div className="wiz-prog-fill" style={{ width: `${Math.round((wizardStep / 7) * 100)}%` }} />
                    </div>
                    <div className="wiz-prog-pct">{wizardStep} / 7 Steps</div>
                  </div>
                  <button className="wiz-close-btn" onClick={() => { setModal(null); setWizardStep(1); }}>{Icon.close}</button>
                </div>
              </div>

              {/* Wizard sidebar + step content */}
              {renderWizardForm()}

              {/* Wizard footer / navigation */}
              <div className="wiz-foot">
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div className="wiz-dots">
                    {WIZARD_STEPS.map(s => (
                      <div
                        key={s.id}
                        className={`wiz-dot${wizardStep === s.id ? " active" : ""}${wizardStep > s.id ? " done" : ""}`}
                        onClick={() => setWizardStep(s.id)}
                        title={s.label}
                      />
                    ))}
                  </div>
                  <div className="wiz-counter">
                    {String(wizardStep).padStart(2, "0")} / 07
                  </div>
                </div>
                <div className="wiz-nav-btns">
                  {wizardStep > 1 && (
                    <button className="wiz-btn-back" onClick={() => setWizardStep(p => p - 1)}>
                      {Icon.arrowL} Back
                    </button>
                  )}
                  {wizardStep < 7 ? (
                    <button className="wiz-btn-next" onClick={() => setWizardStep(p => p + 1)}>
                      Next {Icon.arrowR}
                    </button>
                  ) : (
                    <button className="wiz-btn-finish" onClick={modal === "create" ? doCreate : doUpdate}>
                      {Icon.check} {modal === "create" ? "Register Employee" : "Save Changes"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══════════════════════════════════════════════════════════
          DELETE MODAL
      ══════════════════════════════════════════════════════════ */}
      {modal === "delete" && selEmp && (
        <div className="mbg" onClick={() => setModal(null)}>
          <div className="modal sm" onClick={e => e.stopPropagation()}>
            <div className="mhd">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="mhd-icon" style={{ background: "var(--c-red-bg)", border: "1px solid rgba(192,57,43,0.2)" }}>🗑️</div>
                <div>
                  <div className="mt">Confirm Deletion</div>
                  <div className="ms">This action cannot be undone</div>
                </div>
              </div>
              <button className="ibtn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="mb">
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ color: "var(--c-red)" }}>{Icon.warn}</div>
                <p style={{ fontSize: 13, lineHeight: 1.7, color: "var(--c-text2)", margin: 0 }}>
                  Permanently delete <strong style={{ color: "var(--c-text)" }}>{fullName(selEmp)}</strong> ({selEmp.id}) and all salary records? This cannot be undone.
                </p>
              </div>
            </div>
            <div className="mf">
              <button className="btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn d" onClick={doDelete}>{Icon.trash} Delete permanently</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          PROCESS SALARY MODAL
      ══════════════════════════════════════════════════════════ */}
      {modal === "salary" && selEmp && (
        <div className="mbg" onClick={() => setModal(null)}>
          <div className="modal xl" onClick={e => e.stopPropagation()}>
            <div className="mhd">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="mhd-icon">💰</div>
                <div>
                  <div className="mt">Process Salary</div>
                  <div className="ms">
                    {fullName(selEmp)} · {(COUNTRIES[selEmp.country || "SG"] || COUNTRIES["SG"]).flag} {(COUNTRIES[selEmp.country || "SG"] || COUNTRIES["SG"]).currency} · {(COUNTRIES[selEmp.country || "SG"] || COUNTRIES["SG"]).statLabel} Compliant
                  </div>
                </div>
              </div>
              <button className="ibtn" onClick={() => setModal(null)}>{Icon.close}</button>
            </div>
            <div className="mb">{renderSalaryForm()}</div>
            <div className="mf">
              <button className="btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn p" onClick={processSalary}>{Icon.check} Confirm & Process</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          ALLOWANCE / DEDUCTION INFO MODAL
      ══════════════════════════════════════════════════════════ */}
      {modal === "allowance" && selEmp && (() => {
        const latest = selEmp.salaryHistory?.at(-1);
        if (!latest) return null;
        return (
          <div className="mbg" onClick={() => setModal(null)}>
            <div className="modal md" onClick={e => e.stopPropagation()}>
              <div className="mhd">
                <div>
                  <div className="mt">Allowance & Deduction Summary</div>
                  <div className="ms">{fullName(selEmp)} · {monthLabel(latest.month, latest.year)}</div>
                </div>
                <button className="ibtn" onClick={() => setModal(null)}>{Icon.close}</button>
              </div>
              <div className="mb">
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: "var(--c-text3)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 8 }}>Allowances (Pro-rated)</div>
                  {[["Monthly Allowance (base)", SGD(selEmp.monthlyAllowance)], ["Total Workdays of Month", `${latest.totalWorkdaysOfMonth} days`], ["Days Worked", `${latest.workingDays} days`], ["Prorated Factor", `${latest.workingDays}/${latest.totalWorkdaysOfMonth} = ${(latest.workingDays / latest.totalWorkdaysOfMonth * 100).toFixed(1)}%`], ["Prorated Allowance (paid)", SGD(latest.earningHeads.proratedAllowance)]]
                    .map(([k, v]) => (
                      <div key={k as string} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderBottom: "1px solid var(--c-border)", fontSize: 12 }}>
                        <span style={{ color: "var(--c-text2)" }}>{k}</span>
                        <span style={{ fontFamily: "var(--mono)", fontWeight: 700, color: "var(--c-cyan)" }}>{v}</span>
                      </div>
                    ))}
                </div>
                <div>
                  <div style={{ fontSize: 9, fontWeight: 800, color: "var(--c-text3)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 8 }}>Deductions (Pro-rated)</div>
                  {[["Housing Deduction (base)", SGD(selEmp.housingDeduction)], ["Other Deduction (base)", SGD(selEmp.otherDeduction)], ["Prorated Housing (deducted)", SGD(latest.deductionHeads.proratedHousingDeduction)], ["Prorated Other (deducted)", SGD(latest.deductionHeads.proratedOtherDeduction)]]
                    .map(([k, v]) => (
                      <div key={k as string} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderBottom: "1px solid var(--c-border)", fontSize: 12 }}>
                        <span style={{ color: "var(--c-text2)" }}>{k}</span>
                        <span style={{ fontFamily: "var(--mono)", fontWeight: 700, color: "var(--c-red)" }}>{v}</span>
                      </div>
                    ))}
                </div>
                <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 8, background: "var(--c-cyan-bg)", border: "1px solid rgba(11,125,160,0.15)", fontSize: 11, color: "var(--c-text3)" }}>
                  📌 Formula: Prorated = (WorkingDays ÷ TotalWorkdaysOfMonth) × MonthlyAmount<br />
                  e.g. {latest.workingDays} / {latest.totalWorkdaysOfMonth} × {SGD(selEmp.monthlyAllowance)} = {SGD(latest.earningHeads.proratedAllowance)}
                </div>
              </div>
              <div className="mf">
                <button className="btn" onClick={() => setModal(null)}>Close</button>
                <button className="btn p" onClick={() => setModal("salary")}>Process New Salary</button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}