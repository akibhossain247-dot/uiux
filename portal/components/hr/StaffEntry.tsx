import React, { useState, useCallback, useMemo } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Modal, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator
} from "react-native";
import { usePortalTheme } from "../../context/theme";
import { usePortalResponsive } from "../../hooks/usePortalResponsive";
import { useCursorPagination } from "../../hooks/useCursorPagination";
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
  { id: 1, label: "Personal Info", desc: "Name & contact details", icon: "👤", accent: "#C9A227", accentBg: "rgba(201,162,39,0.15)" },
  { id: 2, label: "Identity Docs", desc: "Passport, FIN & permits", icon: "🪪", accent: "#2563EB", accentBg: "rgba(37,99,235,0.15)" },
  { id: 3, label: "Organisation", desc: "Company & role profile", icon: "🏢", accent: "#7C3AED", accentBg: "rgba(124,58,237,0.15)" },
  { id: 4, label: "Pay Rate", desc: "Rates & fixed allowances", icon: "💰", accent: "#059669", accentBg: "rgba(5,150,105,0.15)" },
  { id: 5, label: "Banking", desc: "Disbursement details", icon: "🏦", accent: "#0891B2", accentBg: "rgba(8,145,178,0.15)" },
  { id: 6, label: "Emergency", desc: "Next-of-kin contacts", icon: "🆘", accent: "#DC2626", accentBg: "rgba(220,38,38,0.15)" },
  { id: 7, label: "Address", desc: "Location information", icon: "📍", accent: "#D97706", accentBg: "rgba(217,119,6,0.15)" },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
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
const initialsColor = (id: string | null) => {
  const AVATAR_COLORS = [
    { bg: "#FEF3C7", color: "#92400E" }, { bg: "#DBEAFE", color: "#1E40AF" },
    { bg: "#D1FAE5", color: "#065F46" }, { bg: "#EDE9FE", color: "#5B21B6" },
    { bg: "#FCE7F3", color: "#9D174D" }, { bg: "#FEF9C3", color: "#713F12" },
  ];
  return AVATAR_COLORS[(id?.charCodeAt(4) || 0) % AVATAR_COLORS.length];
};

// ─── SEARCHABLE SELECT MODAL FIELD ──────────────────────────────────────────
interface SelectFieldProps {
  label: string;
  required?: boolean;
  value: string;
  options: { value: string; label: string }[] | string[];
  onChange: (val: string) => void;
  placeholder?: string;
}

function SearchableSelectField({ label, required, value, options, onChange, placeholder }: SelectFieldProps) {
  const { colors, spacing, radius, radiusSm } = usePortalTheme();
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const formattedOptions = useMemo(() => {
    return options.map(o => typeof o === "string" ? { value: o, label: o } : o);
  }, [options]);

  const filteredOptions = useMemo(() => {
    return formattedOptions.filter(o => 
      o.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.value.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [formattedOptions, searchQuery]);

  // Cursor Pagination inside Select Dropdown for low-end devices memory efficiency (O(n) bounds)
  const { visibleItems, handleScroll } = useCursorPagination(filteredOptions, 20, (item) => item.value);

  const displayLabel = useMemo(() => {
    const found = formattedOptions.find(o => o.value === value);
    return found ? found.label : value || placeholder || "— select —";
  }, [formattedOptions, value, placeholder]);

  return (
    <View style={{ flex: 1, minWidth: 140, marginBottom: spacing.base }}>
      <Text style={{ fontSize: 11, fontWeight: "700", color: colors.textSecondary, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>
        {label}{required && <Text style={{ color: colors.ruby }}> *</Text>}
      </Text>
      <TouchableOpacity 
        activeOpacity={0.7}
        onPress={() => { setModalOpen(true); setSearchQuery(""); }}
        style={{
          padding: spacing.base,
          borderWidth: 1.5,
          borderColor: colors.border,
          borderRadius: radiusSm,
          backgroundColor: colors.bgCard,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <Text style={{ fontSize: 13, color: value ? colors.textPrimary : colors.textMuted, fontWeight: "500" }} numberOfLines={1}>
          {displayLabel}
        </Text>
        <Text style={{ fontSize: 10, color: colors.textSecondary }}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <TouchableOpacity 
          activeOpacity={1}
          onPress={() => setModalOpen(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
            padding: spacing.loose
          }}
        >
          <TouchableOpacity 
            activeOpacity={1}
            style={{
              width: "100%",
              maxWidth: 420,
              height: 480,
              backgroundColor: colors.bgCard,
              borderRadius: radius,
              overflow: "hidden",
              borderWidth: 1.5,
              borderColor: colors.borderBright,
              ...Platform.select({
                ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.4, shadowRadius: 20 },
                android: { elevation: 12 },
                web: { boxShadow: `0 12px 48px rgba(0,0,0,0.4)` } as any
              })
            }}
          >
            {/* Modal Header */}
            <View style={{ padding: spacing.loose, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.bg2 }}>
              <Text style={{ fontSize: 15, fontWeight: "800", color: colors.textPrimary }}>Select {label}</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} style={{ padding: 4 }}>
                <Text style={{ fontSize: 16, color: colors.textSecondary, fontWeight: "700" }}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={{ padding: spacing.base, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <TextInput
                placeholder="Search options..."
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={{
                  padding: spacing.base,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: radiusSm,
                  backgroundColor: colors.bg2,
                  color: colors.textPrimary,
                  fontSize: 13
                }}
              />
            </View>

            {/* Options List */}
            <ScrollView 
              scrollEventThrottle={16}
              onScroll={handleScroll}
              style={{ flex: 1, padding: spacing.tight }}
            >
              {visibleItems.length === 0 ? (
                <View style={{ padding: spacing.xl, alignItems: "center" }}>
                  <Text style={{ fontSize: 13, color: colors.textMuted }}>No matching options</Text>
                </View>
              ) : (
                visibleItems.map((item) => {
                  const isSelected = item.value === value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      activeOpacity={0.7}
                      onPress={() => {
                        onChange(item.value);
                        setModalOpen(false);
                      }}
                      style={{
                        padding: spacing.base,
                        borderRadius: radiusSm,
                        backgroundColor: isSelected ? colors.goldUltra : "transparent",
                        marginBottom: 2,
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <Text style={{ fontSize: 13, color: isSelected ? colors.gold : colors.textPrimary, fontWeight: isSelected ? "700" : "500" }}>
                        {item.label}
                      </Text>
                      {isSelected && (
                        <Text style={{ color: colors.gold, fontWeight: "bold", fontSize: 12 }}>✓</Text>
                      )}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// ─── DYNAMIC DATA COLOR ENGINE ────────────────────────────────────────────────
// O(1) pure functions — no loops, no allocations, register-friendly
function netPayColor(net: number, colors: any): string {
  if (net >= 3000) return colors.emerald;
  if (net >= 1500) return colors.gold;
  if (net >= 800) return colors.amber;
  return colors.ruby;
}
function otHoursColor(totalOT: number, colors: any): string {
  if (totalOT > SG_OT_CAP) return colors.ruby;
  if (totalOT > 60) return colors.amber;
  if (totalOT > 30) return colors.gold;
  return colors.emerald;
}
function salaryStatusAccent(status: string, colors: any) {
  switch (status) {
    case "paid": return { fg: colors.emerald, bg: colors.emeraldGlow, border: "rgba(5,150,105,0.25)" };
    case "pending": return { fg: colors.amber, bg: colors.goldGlow, border: colors.borderActive };
    case "processing": return { fg: colors.sapphire, bg: colors.sapphireGlow, border: "rgba(37,99,235,0.25)" };
    default: return { fg: colors.textMuted, bg: colors.textXMuted, border: colors.border };
  }
}
function empStatusAccent(status: string, colors: any) {
  return status === "active"
    ? { fg: colors.emerald, bg: colors.emeraldGlow, border: "rgba(5,150,105,0.25)" }
    : { fg: colors.textMuted, bg: colors.textXMuted, border: colors.border };
}

// ─── SALARY TAB COMPONENT ─────────────────────────────────────────────────────
// Extracted from renderSalary (was a plain function calling hooks — violates Rules of Hooks).
// As a proper React component, useCursorPagination is always called unconditionally.
interface SalaryTabProps {
  emp: Employee;
  styles: any;
  colors: any;
  spacing: any;
  isMobile: boolean;
  badgeStyle: (status: string) => any;
  expandedIdx: number | null;
  setExpandedIdx: (idx: number | null) => void;
  radiusSm: number;
  radiusXs: number;
}

function SalaryTab({ emp, styles, colors, spacing, isMobile, badgeStyle, expandedIdx, setExpandedIdx, radiusSm, radiusXs }: SalaryTabProps) {
  // Cursor Pagination on history logs — always called (no conditional hook violation)
  const { visibleItems: visibleHistory, handleScroll: handleHistoryScroll, hasMore, isLoadingMore } = useCursorPagination(
    emp.salaryHistory || [], 6, (item) => `${item.month}-${item.year}`
  );

  return (
    <View style={{ gap: spacing.base }}>
      {/* ── SALARY LEDGER TABLE ── */}
      <View style={[styles.card, { overflow: "hidden" }]}>
        <View style={styles.cardTitleRow}>
          <Text style={styles.cardTitle}>Salary Ledger — All Months</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.emerald }} />
            <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: "700" }}>{emp.salaryHistory.length} RECORDS</Text>
          </View>
        </View>

        {isMobile ? (
          <ScrollView scrollEventThrottle={16} onScroll={handleHistoryScroll} style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
            {visibleHistory.map((s, idx) => {
              const totalOT = s.otNormalHours + s.otSaturdayHours;
              const exOT = Math.max(0, totalOT - SG_OT_CAP);
              const accent = salaryStatusAccent(s.status, colors);
              const netColor = netPayColor(s.net, colors);
              const otColor = otHoursColor(totalOT, colors);
              const isLatest = idx === 0;
              return (
                <View key={idx} style={{ borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: isLatest ? `${colors.gold}06` : "transparent", borderLeftWidth: isLatest ? 3 : 0, borderLeftColor: colors.gold }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.base, paddingTop: spacing.base }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Text style={{ fontSize: 13, fontWeight: "800", color: colors.textPrimary }}>{MONTHS[s.month]} {s.year}</Text>
                      {isLatest && <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: `${colors.gold}20`, borderWidth: 1, borderColor: `${colors.gold}40` }}><Text style={{ fontSize: 8, fontWeight: "900", color: colors.gold }}>LATEST</Text></View>}
                      {exOT > 0 && <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: colors.rubyGlow, borderWidth: 1, borderColor: `${colors.ruby}40` }}><Text style={{ fontSize: 8, fontWeight: "900", color: colors.ruby }}>OT EXCEEDED</Text></View>}
                    </View>
                    <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: accent.bg, borderWidth: 1, borderColor: accent.border }}>
                      <Text style={{ fontSize: 8, fontWeight: "900", color: accent.fg, textTransform: "uppercase" }}>{s.status}</Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: spacing.base, paddingBottom: spacing.base, paddingTop: 6 }}>
                    <View style={{ gap: 3 }}>
                      <Text style={{ fontSize: 10, color: colors.textMuted }}>Work: <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>{s.workingDays}d / {s.normalWorkingHours}h</Text></Text>
                      <Text style={{ fontSize: 10, color: colors.textMuted }}>OT: <Text style={{ color: otColor, fontWeight: "700" }}>{totalOT}h</Text>{exOT > 0 ? <Text style={{ color: colors.ruby }}> (+{exOT}h excess)</Text> : null}</Text>
                      <Text style={{ fontSize: 10, color: colors.textMuted }}>Gross: <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>{fmtCurrency(s.gross, emp.country)}</Text></Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={{ fontSize: 9, color: colors.textMuted, marginBottom: 2 }}>NET PAY</Text>
                      <Text style={{ fontSize: 18, fontWeight: "900", color: netColor }}>{fmtCurrency(s.net, emp.country)}</Text>
                      {s.paymentDate ? <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 2 }}>Paid {s.paymentDate}</Text> : null}
                    </View>
                  </View>
                </View>
              );
            })}
            {isLoadingMore && <View style={{ paddingVertical: spacing.base, alignItems: "center" }}><ActivityIndicator size="small" color={colors.gold} /></View>}
          </ScrollView>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator style={{ width: "100%" }}>
            <View style={{ minWidth: 1240 }}>
              <View style={[styles.ledgerTableHead, { paddingHorizontal: 4 }]}>
                {[["Month",1.1],["WD",0.5],["Norm.Hrs",0.7],["OT Norm",0.7],["OT Sat",0.7],["Basic",1],["OT Pay",1],["Sun/PH",0.9],["Allow.",0.9],["SDL",0.7],["Gross",1],["Deduct.",1],["Net Pay",1.1],["Status",0.9]].map(([h,f]) => (
                  <Text key={h as string} style={[styles.ledgerTableCol, { flex: f as number, fontWeight: "900", fontSize: 8, letterSpacing: 0.5, color: colors.textMuted, textTransform: "uppercase" }]}>{h}</Text>
                ))}
              </View>
              {visibleHistory.map((s, i) => {
                const totalOT = s.otNormalHours + s.otSaturdayHours;
                const exOT = Math.max(0, totalOT - SG_OT_CAP);
                const isLatest = i === 0;
                const accent = salaryStatusAccent(s.status, colors);
                const netColor = netPayColor(s.net, colors);
                const otColor = otHoursColor(totalOT, colors);
                return (
                  <View key={i} style={[styles.ledgerTableRow, { backgroundColor: isLatest ? `${colors.gold}06` : i % 2 === 0 ? colors.bgStripe : "transparent", borderLeftWidth: isLatest ? 3 : 0, borderLeftColor: colors.gold }]}>
                    <View style={[styles.ledgerTableCol, { flex: 1.1, flexDirection: "row", alignItems: "center", gap: 4 }]}>
                      <Text style={{ fontSize: 12, fontWeight: "800", color: colors.textPrimary }}>{MONTHS[s.month]} {s.year}</Text>
                      {isLatest && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold }} />}
                    </View>
                    <Text style={[styles.ledgerTableCol, { flex: 0.5, fontWeight: "700", color: colors.textSecondary }]}>{s.workingDays}</Text>
                    <Text style={[styles.ledgerTableCol, { flex: 0.7, color: colors.textSecondary }]}>{s.normalWorkingHours}</Text>
                    <Text style={[styles.ledgerTableCol, { flex: 0.7, color: otColor, fontWeight: "700" }]}>{s.otNormalHours}</Text>
                    <Text style={[styles.ledgerTableCol, { flex: 0.7, color: otColor, fontWeight: "700" }]}>{s.otSaturdayHours}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 1, color: colors.textPrimary }]}>{fmtCurrency(s.earningHeads.basicPay, emp.country)}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 1, color: otColor }]}>{fmtCurrency(s.earningHeads.otNormalPay + s.earningHeads.otSaturdayPay, emp.country)}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 0.9, color: colors.violet }]}>{fmtCurrency(s.earningHeads.sundayPhPay, emp.country)}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 0.9, color: colors.teal }]}>{fmtCurrency(s.totalAllowances, emp.country)}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 0.7, color: colors.textMuted }]}>{fmtCurrency(s.earningHeads.sdl, emp.country)}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 1, color: colors.emerald, fontWeight: "700" }]}>{fmtCurrency(s.gross, emp.country)}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 1, color: colors.ruby }]}>-{fmtCurrency(s.totalDeductions, emp.country)}</Text>
                    <Text style={[styles.ledgerTableColRight, { flex: 1.1, color: netColor, fontWeight: "900", fontSize: 13 }]}>{fmtCurrency(s.net, emp.country)}</Text>
                    <View style={[styles.ledgerTableCol, { flex: 0.9 }]}>
                      <View style={{ paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, backgroundColor: accent.bg, borderWidth: 1, borderColor: accent.border, alignSelf: "flex-start" }}>
                        <Text style={{ fontSize: 8, fontWeight: "900", color: accent.fg, textTransform: "uppercase" }}>{s.status}</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
              {isLoadingMore && (
                <View style={{ paddingVertical: spacing.base, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}>
                  <ActivityIndicator size="small" color={colors.gold} />
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>Loading more records…</Text>
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </View>

      {/* ── ERP HEAD-WISE BREAKDOWN ── */}
      <View style={styles.card}>
        <View style={styles.cardTitleRow}>
          <Text style={styles.cardTitle}>ERP Monthly Breakdown — Head-wise</Text>
          <Text style={{ fontSize: 9, color: colors.textMuted }}>Tap row to expand</Text>
        </View>
        <View style={{ gap: 4 }}>
          {emp.salaryHistory.slice().reverse().map((s, i) => {
            const totalOT = s.otNormalHours + s.otSaturdayHours;
            const exOT = Math.max(0, totalOT - SG_OT_CAP);
            const isOpen = expandedIdx === i;
            const netColor = netPayColor(s.net, colors);
            const otColor = otHoursColor(totalOT, colors);
            const accent = salaryStatusAccent(s.status, colors);
            return (
              <View key={i} style={{ borderWidth: 1, borderColor: isOpen ? colors.borderBright : colors.border, borderRadius: radiusSm, overflow: "hidden" }}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => setExpandedIdx(isOpen ? null : i)}
                  style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.base, paddingVertical: spacing.tight, backgroundColor: isOpen ? `${colors.gold}08` : colors.bg2, borderLeftWidth: 3, borderLeftColor: isOpen ? colors.gold : accent.fg }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={{ fontSize: 13, fontWeight: "800", color: colors.textPrimary }}>{MONTHS[s.month]} {s.year}</Text>
                    {exOT > 0 && <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: colors.rubyGlow, borderWidth: 1, borderColor: `${colors.ruby}40` }}><Text style={{ fontSize: 8, fontWeight: "900", color: colors.ruby }}>⚠ OT EXCEEDED</Text></View>}
                    <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: accent.bg, borderWidth: 1, borderColor: accent.border }}>
                      <Text style={{ fontSize: 8, fontWeight: "900", color: accent.fg, textTransform: "uppercase" }}>{s.status}</Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    {!isMobile && (
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Text style={{ fontSize: 10, color: colors.textMuted }}>Gross: <Text style={{ color: colors.emerald, fontWeight: "700" }}>{fmtCurrency(s.gross, emp.country)}</Text></Text>
                        <Text style={{ fontSize: 10, color: colors.textMuted }}>Ded: <Text style={{ color: colors.ruby, fontWeight: "700" }}>-{fmtCurrency(s.totalDeductions, emp.country)}</Text></Text>
                      </View>
                    )}
                    <Text style={{ fontSize: 14, fontWeight: "900", color: netColor }}>{fmtCurrency(s.net, emp.country)}</Text>
                    <Text style={{ fontSize: 11, color: colors.textMuted, width: 14, textAlign: "center" }}>{isOpen ? "▲" : "▼"}</Text>
                  </View>
                </TouchableOpacity>
                {isOpen && (
                  <View style={{ backgroundColor: colors.bgCard }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.base, paddingVertical: spacing.tight, backgroundColor: `${netColor}10`, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                      <View style={{ flexDirection: "row", gap: spacing.loose, flexWrap: "wrap" }}>
                        {[["Work Days", `${s.workingDays}d / ${s.normalWorkingHours}h`, colors.textPrimary], ["OT Hours", `${totalOT}h${exOT > 0 ? ` (+${exOT}h)` : ""}`, otColor], ["1st Half", fmtCurrency(s.firstHalf, emp.country), colors.textPrimary], ["2nd Half", fmtCurrency(s.secondHalf, emp.country), colors.textPrimary]].map(([lbl, val, clr]) => (
                          <View key={lbl as string}>
                            <Text style={{ fontSize: 8, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 }}>{lbl}</Text>
                            <Text style={{ fontSize: 12, fontWeight: "800", color: clr as string }}>{val}</Text>
                          </View>
                        ))}
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Text style={{ fontSize: 8, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 }}>Net Payable</Text>
                        <Text style={{ fontSize: 18, fontWeight: "900", color: netColor }}>{fmtCurrency(s.net, emp.country)}</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: isMobile ? "column" : "row" }}>
                      <View style={{ flex: 1, paddingHorizontal: spacing.base, paddingVertical: spacing.tight, borderRightWidth: isMobile ? 0 : 1, borderRightColor: colors.border, borderBottomWidth: isMobile ? 1 : 0, borderBottomColor: colors.border }}>
                        <Text style={{ fontSize: 9, fontWeight: "900", color: colors.emerald, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>💹 Earning Heads</Text>
                        {([["Basic Pay", s.earningHeads.basicPay, colors.textPrimary], ["OT Normal", s.earningHeads.otNormalPay, otColor], ["OT Saturday", s.earningHeads.otSaturdayPay, otColor], ["OT Incentive (0.5×)", s.earningHeads.otIncentiveAllowance, colors.gold], ["Sun/PH Pay", s.earningHeads.sundayPhPay, colors.violet], ["Excess OT Pay", s.earningHeads.excessOTPay, colors.ruby], ["MC Pay", s.earningHeads.mcPay, colors.teal], ["Prorated Allowance", s.earningHeads.proratedAllowance, colors.teal]] as [string, number, string][]).map(([lbl, val, clr]) => val > 0 ? (
                          <View key={lbl} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                            <Text style={{ fontSize: 11, color: colors.textSecondary }}>{lbl}</Text>
                            <Text style={{ fontSize: 11, fontWeight: "700", color: clr }}>{fmtCurrency(val, emp.country)}</Text>
                          </View>
                        ) : null)}
                        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 6 }}>
                          <Text style={{ fontSize: 11, fontWeight: "800", color: colors.emerald }}>Gross Total</Text>
                          <Text style={{ fontSize: 12, fontWeight: "900", color: colors.emerald }}>{fmtCurrency(s.gross, emp.country)}</Text>
                        </View>
                      </View>
                      <View style={{ flex: 1, paddingHorizontal: spacing.base, paddingVertical: spacing.tight }}>
                        <Text style={{ fontSize: 9, fontWeight: "900", color: colors.ruby, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>📉 Deduction Heads</Text>
                        {([["Prorated Housing", s.deductionHeads.proratedHousingDeduction, colors.ruby], ["Prorated Other", s.deductionHeads.proratedOtherDeduction, colors.ruby], ["Loan Recovery", s.deductionHeads.loanDeduction, colors.amber], ["CPF Employee", s.deductionHeads.cpfEmployee, colors.sapphire], ["CPF Employer", s.deductionHeads.cpfEmployer, colors.sapphire], ["Advance Recovery", s.deductionHeads.advanceRecovery, colors.amber], ["Skills Dev Levy (SDL)", s.earningHeads.sdl, colors.violet]] as [string, number, string][]).map(([lbl, val, clr]) => val > 0 ? (
                          <View key={lbl} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                            <Text style={{ fontSize: 11, color: colors.textSecondary }}>{lbl}</Text>
                            <Text style={{ fontSize: 11, fontWeight: "700", color: clr }}>-{fmtCurrency(val, emp.country)}</Text>
                          </View>
                        ) : null)}
                        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 6 }}>
                          <Text style={{ fontSize: 11, fontWeight: "800", color: colors.ruby }}>Total Deductions</Text>
                          <Text style={{ fontSize: 12, fontWeight: "900", color: colors.ruby }}>-{fmtCurrency(s.totalDeductions, emp.country)}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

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

  // Dynamic Spacing & Responsive breakpoints hook
  const { colors, spacing, typography, shadows, radius, radiusSm, radiusXs, isDark } = usePortalTheme();
  const { isMobile } = usePortalResponsive();

  // Toast Notifier
  const notify = useCallback((msg: string, type: Toast["type"] = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Filtered employees (pre-indexed O(n) calculation)
  const filtered = useMemo(() => {
    return emps.filter(e => {
      const matchSearch = (e.firstName + ' ' + e.lastName + ' ' + e.id + ' ' + e.department + ' ' + e.designation)
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchFilter = filter === "all" || e.status === filter;
      return matchSearch && matchFilter;
    });
  }, [emps, search, filter]);

  // Sidebar Infinite Scroll (Cursor Paginated - High Performance motherboard/bus optimization)
  const {
    visibleItems: visibleEmps,
    handleScroll: handleListScroll,
    hasMore: hasMoreEmps,
    isLoadingMore: isLoadingMoreEmps
  } = useCursorPagination(filtered, 12, (item) => item.id);

  // Selected Employee (cached O(1) lookup wrapper)
  const selEmp = useMemo(() => {
    return emps.find(e => e.id === selId) || null;
  }, [emps, selId]);

  // General Statistics (Single pass O(n) accumulator to preserve CPU cycles)
  const stats = useMemo(() => {
    return emps.reduce(
      (acc, e) => {
        acc.total++;
        if (e.status === "active") acc.active++;
        else acc.inactive++;
        const latest = e.salaryHistory?.at(-1);
        if (latest?.status === "pending") acc.pending++;
        return acc;
      },
      { total: 0, active: 0, inactive: 0, pending: 0 }
    );
  }, [emps]);

  // Form Field Changer
  const fChange = useCallback((field: keyof Employee, val: any) => {
    setForm(p => ({ ...p, [field]: val }));
  }, []);

  // Live Payroll Projection calculations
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
  }, [
    form.workingHours, form.normalRate, form.monthlyAllowance, form.generalAllowance, 
    form.transportAllowance, form.backPayPlus, form.performanceAllowance, form.travelAllowance, 
    form.housingDeduction, form.otherDeduction, form.dormSiteDeduction, form.transportDeduction, 
    form.courseDeduction, form.foodDeduction, form.loanDeduction
  ]);

  // CRUD Operations
  const doCreate = () => {
    const ne: Employee = { 
      ...form, 
      id: genId(), 
      salaryHistory: genHistory({ ...form, id: "TEMP" }) 
    };
    setEmps(p => [...p, ne]); 
    setSelId(ne.id); 
    setTab("overview"); 
    setModal(null); 
    setWizardStep(1);
    notify(`${fullName(ne)} registered successfully`);
  };

  const doUpdate = () => {
    setEmps(p => p.map(e => (e.id === form.id ? { ...e, ...form } : e) as Employee));
    setModal(null); 
    setWizardStep(1); 
    notify("Employee record updated");
  };

  const doDelete = () => {
    const name = selEmp ? fullName(selEmp) : "Employee";
    setEmps(p => p.filter(e => e.id !== selId));
    setSelId(null); 
    setModal(null); 
    notify(`${name} removed`, "danger");
  };

  const processSalary = () => {
    if (!selEmp) return;
    const rec = calcSalary(
      selEmp,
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
    setModal(null); 
    notify(`Salary processed — Net ${fmtCurrency(rec.net, selEmp.country)}`);
  };

  const toggleStatus = (id: string) => {
    setEmps(p => p.map(e => e.id === id ? { ...e, status: e.status === "active" ? "inactive" : "active" } : e));
    notify("Status updated");
  };

  // ─── CROSS-PLATFORM PHOTO / FILE PICKER ──────────────────────────────────────
  // Web: uses hidden <input type="file"> via DOM — zero dependencies, instant
  // Native: shows action sheet modal (ready to wire expo-image-picker when installed)
  const [photoPickerModal, setPhotoPickerModal] = useState<"photo" | "emergencyContactPhoto" | null>(null);

  const pickPhoto = useCallback((field: "photo" | "emergencyContactPhoto") => {
    if (Platform.OS === "web") {
      // Web: create a hidden file input and trigger it
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*,.pdf,.doc,.docx";
      input.onchange = (e: any) => {
        const file = e.target?.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const dataUrl = ev.target?.result as string;
          fChange(field, dataUrl);
          notify(`${field === "photo" ? "Profile photo" : "Contact photo"} uploaded`);
        };
        reader.readAsDataURL(file);
      };
      input.click();
    } else {
      // Native: show action sheet modal
      setPhotoPickerModal(field);
    }
  }, [fChange, notify]);

  const clearPhoto = useCallback((field: "photo" | "emergencyContactPhoto") => {
    fChange(field, "");
    notify("Photo removed");
  }, [fChange, notify]);

  const openCreate = () => { setForm(EMPTY_FORM); setWizardStep(1); setModal("create"); };
  const openEdit = () => { setForm({ ...selEmp! }); setWizardStep(1); setModal("edit"); };

  // Stylesheet definition with theme tokens (O(1) theme cache responsive Style definitions)
  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
      borderRadius: radius,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      ...shadows.sm
    },
    topbar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: spacing.base,
      backgroundColor: colors.bg2,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexWrap: "wrap",
      gap: spacing.tight
    },
    brandContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.tight
    },
    brandBadge: {
      backgroundColor: colors.gold,
      paddingVertical: 3,
      paddingHorizontal: spacing.tight,
      borderRadius: radiusXs,
    },
    brandBadgeText: {
      color: colors.bgCard,
      fontSize: 10,
      fontWeight: "900",
      letterSpacing: 0.8
    },
    brandName: {
      fontSize: 14,
      fontWeight: "800",
      color: colors.textPrimary,
      fontFamily: typography.fontTitle
    },
    statsContainer: {
      flexDirection: "row",
      backgroundColor: colors.bgCard,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radiusSm,
      overflow: "hidden"
    },
    statItem: {
      paddingVertical: 4,
      paddingHorizontal: spacing.base,
      alignItems: "center",
      borderRightWidth: 1,
      borderRightColor: colors.border
    },
    statNumber: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.textPrimary,
      fontFamily: typography.fontMono
    },
    statLabel: {
      fontSize: 8,
      fontWeight: "700",
      color: colors.textMuted,
      textTransform: "uppercase",
      marginTop: 2
    },
    body: {
      flex: 1,
      flexDirection: "row"
    },
    sidebar: {
      width: 285,
      borderRightWidth: 1,
      borderRightColor: colors.border,
      backgroundColor: colors.bg2,
      height: "100%"
    },
    sidebarMobile: {
      flex: 1,
      backgroundColor: colors.bg2,
      height: "100%"
    },
    sidebarHeader: {
      padding: spacing.base,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.tight
    },
    searchContainer: {
      backgroundColor: colors.bgCard,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radiusSm,
      paddingHorizontal: spacing.base,
      paddingVertical: Platform.OS === "ios" ? 10 : 6,
      flexDirection: "row",
      alignItems: "center"
    },
    searchInput: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 13,
      padding: 0
    },
    filterContainer: {
      flexDirection: "row",
      gap: 6
    },
    filterChip: {
      paddingVertical: 5,
      paddingHorizontal: spacing.base,
      borderRadius: 20,
      borderWidth: 1,
      backgroundColor: colors.bgCard,
      borderColor: colors.border
    },
    filterChipActive: {
      backgroundColor: colors.gold,
      borderColor: colors.gold
    },
    filterChipText: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.textSecondary
    },
    filterChipTextActive: {
      color: colors.bgCard
    },
    sidebarToolbar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.tight,
      backgroundColor: colors.bgCard,
      borderBottomWidth: 1,
      borderBottomColor: colors.border
    },
    actionBtn: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.gold,
      paddingVertical: 6,
      paddingHorizontal: spacing.base,
      borderRadius: radiusSm,
      gap: 6
    },
    actionBtnText: {
      color: colors.bgCard,
      fontSize: 12,
      fontWeight: "800"
    },
    actionBtnSec: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.bg2,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 6,
      paddingHorizontal: spacing.base,
      borderRadius: radiusSm,
      gap: 6
    },
    actionBtnSecText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "800"
    },
    actionBtnRuby: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.ruby,
      paddingVertical: 6,
      paddingHorizontal: spacing.base,
      borderRadius: radiusSm,
      gap: 6
    },
    actionBtnRubyText: {
      color: colors.bgCard,
      fontSize: 12,
      fontWeight: "800"
    },
    empCountText: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.textMuted,
      fontFamily: typography.fontMono
    },
    employeeRow: {
      flexDirection: "row",
      alignItems: "center",
      padding: spacing.base,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.base,
      position: "relative"
    },
    employeeRowActive: {
      backgroundColor: colors.goldUltra
    },
    avatarInitialsCircle: {
      width: 36,
      height: 36,
      borderRadius: radiusSm,
      alignItems: "center",
      justifyContent: "center",
      ...shadows.sm
    },
    avatarInitialsText: {
      fontSize: 12,
      fontWeight: "800",
      fontFamily: typography.fontTitle
    },
    empStatusDot: {
      width: 6,
      height: 6,
      borderRadius: 3
    },
    detailPane: {
      flex: 1,
      backgroundColor: colors.bg,
      height: "100%"
    },
    emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.xl,
      gap: spacing.base
    },
    emptyStateIconBox: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.bg2,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.border,
      borderStyle: "dashed"
    },
    detailHeader: {
      paddingHorizontal: spacing.loose,
      paddingTop: spacing.loose,
      backgroundColor: colors.bg2,
      borderBottomWidth: 1,
      borderBottomColor: colors.border
    },
    detailHeaderMeta: {
      flexDirection: "row",
      gap: spacing.base,
      alignItems: "flex-start",
      marginBottom: spacing.base
    },
    detailBadgesRow: {
      flexDirection: "row",
      gap: 6,
      flexWrap: "wrap",
      marginTop: 6
    },
    pillBadge: {
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: 4,
      borderWidth: 1,
      fontSize: 9,
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: 0.5
    },
    detailTabContainer: {
      flexDirection: "row",
      marginTop: spacing.tight
    },
    detailTab: {
      paddingVertical: spacing.base,
      paddingHorizontal: spacing.loose,
      position: "relative"
    },
    detailTabActive: {
      backgroundColor: colors.goldSubtle
    },
    detailTabIndicator: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: 3,
      backgroundColor: colors.gold,
      borderTopLeftRadius: 2,
      borderTopRightRadius: 2
    },
    card: {
      backgroundColor: colors.bgCard,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius,
      padding: spacing.loose,
      marginBottom: spacing.base,
      ...shadows.sm
    },
    cardTitleRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: spacing.loose
    },
    cardTitle: {
      fontSize: 10,
      fontWeight: "800",
      color: colors.textSecondary,
      textTransform: "uppercase",
      letterSpacing: 1.2
    },
    gridCols: {
      flexDirection: "row",
      flexWrap: "wrap",
      margin: -6
    },
    gridItem: {
      padding: 6,
      minWidth: 140,
      flexGrow: 1
    },
    gridItem2x: {
      padding: 6,
      width: "100%"
    },
    fieldLabel: {
      fontSize: 9,
      fontWeight: "700",
      color: colors.textMuted,
      textTransform: "uppercase",
      letterSpacing: 0.7,
      marginBottom: 3
    },
    fieldValue: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textPrimary
    },
    fieldValueMuted: {
      fontSize: 13,
      color: colors.textMuted,
      fontStyle: "italic"
    },
    fieldValueMono: {
      fontSize: 12,
      fontWeight: "600",
      fontFamily: typography.fontMono,
      color: colors.textPrimary
    },
    ratePillGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.tight,
      marginTop: spacing.tight
    },
    ratePill: {
      paddingVertical: spacing.tight,
      paddingHorizontal: spacing.base,
      borderRadius: radiusSm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.bg2,
      alignItems: "center"
    },
    netBanner: {
      backgroundColor: colors.emerald,
      borderRadius: radiusSm,
      padding: spacing.loose,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: spacing.base,
      ...shadows.sm
    },
    netFormulaText: {
      fontSize: 11,
      color: "rgba(255,255,255,0.8)",
      fontFamily: typography.fontMono,
      marginTop: 2
    },
    netSplitText: {
      fontSize: 10,
      color: "rgba(255,255,255,0.7)",
      marginTop: 4
    },
    netAmountText: {
      fontSize: 22,
      fontWeight: "800",
      color: "#FFFFFF",
      fontFamily: typography.fontMono
    },
    ledgerTableHead: {
      flexDirection: "row",
      backgroundColor: colors.bg2,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingVertical: spacing.tight
    },
    ledgerTableRow: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingVertical: spacing.base,
      alignItems: "center"
    },
    ledgerTableCol: {
      flex: 1,
      paddingHorizontal: 4,
      fontSize: 11,
      color: colors.textSecondary
    },
    ledgerTableColRight: {
      flex: 1,
      paddingHorizontal: 4,
      fontSize: 11,
      textAlign: "right",
      fontFamily: typography.fontMono,
      color: colors.textPrimary
    },
    modalBackground: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      justifyContent: "center",
      alignItems: "center",
      padding: spacing.loose
    },
    modalCard: {
      width: "100%",
      maxWidth: 900,
      backgroundColor: colors.bgCard,
      borderRadius: radius,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.borderBright,
      ...shadows.xl
    },
    modalCardHeader: {
      paddingHorizontal: spacing.loose,
      paddingVertical: spacing.base,
      backgroundColor: colors.bg2,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center"
    },
    modalTitle: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.textPrimary
    },
    modalSub: {
      fontSize: 11,
      color: colors.textMuted,
      marginTop: 2
    },
    modalFooter: {
      padding: spacing.loose,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: spacing.base,
      backgroundColor: colors.bg2
    },
    inputFieldContainer: {
      marginBottom: spacing.base
    },
    inputFieldLabel: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.textSecondary,
      marginBottom: 4,
      textTransform: "uppercase",
      letterSpacing: 0.5
    },
    inputFieldBox: {
      paddingVertical: Platform.OS === "ios" ? 10 : 8,
      paddingHorizontal: spacing.base,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radiusSm,
      color: colors.textPrimary,
      backgroundColor: colors.bgCard,
      fontSize: 13
    },
    inputFieldBoxReadOnly: {
      backgroundColor: colors.bg2,
      color: colors.textMuted,
      borderColor: colors.border
    },
    wizardStepItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: spacing.base,
      paddingHorizontal: spacing.loose,
      borderRadius: radiusSm,
      marginBottom: 4,
      gap: spacing.base
    },
    wizardStepBadge: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.bg,
      borderWidth: 1.5,
      borderColor: colors.border
    },
    toastBox: {
      position: "absolute",
      top: spacing.loose,
      right: spacing.loose,
      paddingVertical: spacing.base,
      paddingHorizontal: spacing.loose,
      borderRadius: radiusSm,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.tight,
      zIndex: 9999,
      ...shadows.md
    }
  }), [colors, spacing, typography, shadows, radius, radiusSm, radiusXs, isDark]);

  // Dynamic colors matching status — uses data-driven color engine
  const badgeStyle = useCallback((status: string) => {
    const a = status === "active" || status === "paid"
      ? salaryStatusAccent("paid", colors)
      : status === "pending"
      ? salaryStatusAccent("pending", colors)
      : status === "processing"
      ? salaryStatusAccent("processing", colors)
      : salaryStatusAccent("inactive", colors);
    return { backgroundColor: a.bg, color: a.fg, borderColor: a.border };
  }, [colors]);

  // ─── FORM RENDER FIELD HELPERS ─────────────────────────────────────────────
  const renderTextInput = useCallback((label: string, field: keyof Employee, type: "text" | "number" | "email" | "date" = "text", required = false, placeholder = "") => {
    return (
      <View style={styles.inputFieldContainer}>
        <Text style={styles.inputFieldLabel}>
          {label}{required && <Text style={{ color: colors.ruby }}> *</Text>}
        </Text>
        <TextInput
          style={styles.inputFieldBox}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={type === "number" ? "numeric" : type === "email" ? "email-address" : "default"}
          value={form[field] ? String(form[field]) : ""}
          onChangeText={(txt) => {
            const val = type === "number" ? (parseFloat(txt) || 0) : txt;
            fChange(field, val);
          }}
        />
      </View>
    );
  }, [form, fChange, styles, colors]);

  const renderTextAreaInput = useCallback((label: string, field: keyof Employee, placeholder = "") => {
    return (
      <View style={styles.inputFieldContainer}>
        <Text style={styles.inputFieldLabel}>{label}</Text>
        <TextInput
          style={[styles.inputFieldBox, { height: 70, textAlignVertical: "top" }]}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={3}
          value={form[field] ? String(form[field]) : ""}
          onChangeText={(txt) => fChange(field, txt)}
        />
      </View>
    );
  }, [form, fChange, styles, colors]);

  // ─── OVERVIEW TAB RENDER ───────────────────────────────────────────────────
  const renderOverview = (emp: Employee) => {
    const latest = emp.salaryHistory?.at(-1);
    if (!latest) return null;
    const totalOT = latest.otNormalHours + latest.otSaturdayHours;
    const excessOT = Math.max(0, totalOT - SG_OT_CAP);
    return (
      <View style={{ gap: spacing.base }}>
        {/* Basic card */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle}>Employee Summary</Text>
            <View style={[styles.pillBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
              <Text style={[styles.fieldValueMono, { color: colors.textSecondary }]}>{emp.id}</Text>
            </View>
          </View>
          <View style={styles.gridCols}>
            {[
              ["Full name", fullName(emp)],
              ["Department", emp.department],
              ["Designation", emp.designation],
              ["Employment type", emp.employmentType],
              ["Company", emp.company],
              ["Branch", emp.branch],
              ["Reporting manager", emp.reportingManager || "—"],
              ["Joining date", emp.joiningDate || "—"],
              ["Confirmation date", emp.confirmationDate || "Pending"],
              ["FIN / NRIC", emp.finNumber || "—"],
              ["Work permit expiry", emp.workPermitExpiry || "—"],
              ["Dorm type", emp.dormType || "—"]
            ].map(([k, v]) => (
              <View style={styles.gridItem} key={k}>
                <Text style={styles.fieldLabel}>{k}</Text>
                <Text style={!v || v === "—" || v === "Pending" ? styles.fieldValueMuted : styles.fieldValue}>{v}</Text>
              </View>
            ))}
          </View>
          <View style={{ marginTop: spacing.base, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.base }}>
            <Text style={styles.fieldLabel}>Pay Rate Configuration</Text>
            <View style={styles.ratePillGrid}>
              <View style={styles.ratePill}>
                <Text style={styles.statLabel}>Working Hrs/Day</Text>
                <Text style={styles.fieldValueMono}>{emp.workingHours}h</Text>
              </View>
              <View style={styles.ratePill}>
                <Text style={styles.statLabel}>Normal Rate</Text>
                <Text style={styles.fieldValueMono}>${emp.normalRate.toFixed(2)}/hr</Text>
              </View>
              <View style={styles.ratePill}>
                <Text style={styles.statLabel}>OT Rate</Text>
                <Text style={styles.fieldValueMono}>${emp.otRate.toFixed(3)}/hr</Text>
              </View>
              <View style={styles.ratePill}>
                <Text style={styles.statLabel}>PH/Sunday Rate</Text>
                <Text style={styles.fieldValueMono}>${emp.phSundayRate.toFixed(2)}/hr</Text>
              </View>
              {emp.monthlyAllowance > 0 && (
                <View style={styles.ratePill}>
                  <Text style={styles.statLabel}>Monthly Allowance</Text>
                  <Text style={[styles.fieldValueMono, { color: colors.gold }]}>{fmtCurrency(emp.monthlyAllowance, emp.country)}</Text>
                </View>
              )}
              {emp.housingDeduction > 0 && (
                <View style={styles.ratePill}>
                  <Text style={styles.statLabel}>Housing Deduction</Text>
                  <Text style={[styles.fieldValueMono, { color: colors.ruby }]}>-{fmtCurrency(emp.housingDeduction, emp.country)}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Current Month card */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle}>Current Month — {MONTHS[latest.month]} {latest.year}</Text>
            <View style={[styles.pillBadge, badgeStyle(latest.status)]}>
              <Text style={{ fontSize: 9, fontWeight: "800", color: badgeStyle(latest.status).color }}>{latest.status}</Text>
            </View>
          </View>
          <View style={[styles.netBanner, { backgroundColor: netPayColor(latest.net, colors) }]}>
            <View>
              <Text style={{ fontSize: 10, fontWeight: "700", color: "#FFFFFF", opacity: 0.85, textTransform: "uppercase" }}>Net Payable This Month</Text>
              <Text style={{ fontSize: 10, color: "#FFFFFF", opacity: 0.7, marginTop: 2 }}>Bank: {emp.bankAccount || "—"}</Text>
              <Text style={styles.netFormulaText}>1st Half: {fmtCurrency(latest.firstHalf, emp.country)} · 2nd Half: {fmtCurrency(latest.secondHalf, emp.country)}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.netAmountText}>{fmtCurrency(latest.net, emp.country)}</Text>
              {latest.paymentDate && (
                <Text style={{ fontSize: 9, color: "#FFFFFF", opacity: 0.7, marginTop: 4 }}>Paid: {latest.paymentDate}</Text>
              )}
            </View>
          </View>
          <Text style={styles.fieldLabel}>Work Hours Summary</Text>
          <View style={[styles.ratePillGrid, { marginBottom: spacing.base }]}>
            <View style={styles.ratePill}>
              <Text style={styles.statLabel}>Working Days</Text>
              <Text style={styles.fieldValueMono}>{latest.workingDays}</Text>
              <Text style={{ fontSize: 8, color: colors.textMuted }}>Sat: {latest.totalSaturdays}</Text>
            </View>
            <View style={styles.ratePill}>
              <Text style={styles.statLabel}>Normal Hrs</Text>
              <Text style={styles.fieldValueMono}>{latest.normalWorkingHours}</Text>
              <Text style={{ fontSize: 8, color: colors.textMuted }}>{latest.workingDays}d × {emp.workingHours}h</Text>
            </View>
            <View style={styles.ratePill}>
              <Text style={styles.statLabel}>OT Normal</Text>
              <Text style={styles.fieldValueMono}>{latest.otNormalHours}</Text>
              <Text style={{ fontSize: 8, color: colors.textMuted }}>@ ${emp.otRate.toFixed(3)}/hr</Text>
            </View>
            <View style={styles.ratePill}>
              <Text style={styles.statLabel}>OT Saturday</Text>
              <Text style={styles.fieldValueMono}>{latest.otSaturdayHours}</Text>
              <Text style={{ fontSize: 8, color: colors.textMuted }}>@ ${emp.otRate.toFixed(3)}/hr</Text>
            </View>
            <View style={styles.ratePill}>
              <Text style={styles.statLabel}>Total OT Hrs</Text>
              <Text style={[styles.fieldValueMono, { color: otHoursColor(totalOT, colors) }]}>{totalOT}</Text>
              <Text style={{ fontSize: 8, color: colors.textMuted }}>Cap: {SG_OT_CAP}h (MOM)</Text>
            </View>
            <View style={styles.ratePill}>
              <Text style={styles.statLabel}>Sun/PH Hrs</Text>
              <Text style={styles.fieldValueMono}>{latest.sundayPhHours}</Text>
              <Text style={{ fontSize: 8, color: colors.textMuted }}>@ ${emp.phSundayRate.toFixed(2)}/hr</Text>
            </View>
          </View>

          {excessOT > 0 && (
            <View style={{ backgroundColor: colors.violetGlow, borderWidth: 1, borderColor: colors.borderActive, borderRadius: radiusXs, padding: spacing.base, marginBottom: spacing.base }}>
              <Text style={{ fontSize: 10, fontWeight: "800", color: colors.violet, textTransform: "uppercase" }}>⚠️ OT Cap Exceeded (MOM S.38 — 72hr/month limit)</Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}><Text style={{ fontSize: 11, color: colors.textSecondary }}>Capped OT Hours (paid)</Text><Text style={styles.fieldValueMono}>{SG_OT_CAP}h</Text></View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 2 }}><Text style={{ fontSize: 11, color: colors.textSecondary }}>Excess OT Hours</Text><Text style={[styles.fieldValueMono, { color: colors.amber }]}>{excessOT}h</Text></View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 2 }}><Text style={{ fontSize: 11, color: colors.textSecondary }}>Excess OT Pay</Text><Text style={[styles.fieldValueMono, { color: colors.amber }]}>{fmtCurrency(latest.earningHeads.excessOTPay, emp.country)}</Text></View>
            </View>
          )}

          <Text style={styles.fieldLabel}>Head-wise Breakdown</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.base, marginTop: spacing.tight }}>
            <View style={{ flex: 1, minWidth: 240, borderWidth: 1, borderColor: colors.border, borderRadius: radiusSm, padding: spacing.base, backgroundColor: colors.bg2 }}>
              <Text style={{ fontSize: 10, fontWeight: "800", color: colors.emerald, marginBottom: 8 }}>💹 Earnings</Text>
              {[
                ["Basic Pay", latest.earningHeads.basicPay],
                ["OT Normal Pay", latest.earningHeads.otNormalPay],
                ["OT Saturday Pay", latest.earningHeads.otSaturdayPay],
                ["OT Incentive (0.5x)", latest.earningHeads.otIncentiveAllowance],
                ["Sunday/PH Pay", latest.earningHeads.sundayPhPay],
                ["Excess OT Pay", latest.earningHeads.excessOTPay],
                ["MC Pay", latest.earningHeads.mcPay],
                ["Prorated Allowance", latest.earningHeads.proratedAllowance]
              ].map(([lbl, val]) => (val as number) > 0 ? (
                <View key={lbl as string} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>{lbl}</Text>
                  <Text style={[styles.fieldValueMono, { color: colors.emerald }]}>+{fmtCurrency(val as number, emp.country)}</Text>
                </View>
              ) : null)}
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTopWidth: 1.5, borderTopColor: colors.border }}>
                <Text style={{ fontSize: 12, fontWeight: "800", color: colors.emerald }}>Gross Total</Text>
                <Text style={[styles.fieldValueMono, { color: colors.emerald, fontWeight: "800" }]}>{fmtCurrency(latest.gross, emp.country)}</Text>
              </View>
            </View>

            <View style={{ flex: 1, minWidth: 240, borderWidth: 1, borderColor: colors.border, borderRadius: radiusSm, padding: spacing.base, backgroundColor: colors.bg2 }}>
              <Text style={{ fontSize: 10, fontWeight: "800", color: colors.ruby, marginBottom: 8 }}>📉 Deductions</Text>
              {[
                ["Prorated Housing", latest.deductionHeads.proratedHousingDeduction],
                ["Prorated Others", latest.deductionHeads.proratedOtherDeduction],
                ["Transport Deduction", latest.earningHeads.allowances.transportDeduction],
                ["Course Deduction", latest.earningHeads.allowances.courseDeduction],
                ["Dorm/Site Deduction", latest.earningHeads.allowances.dormSiteDeduction],
                ["Back Pay (-)", latest.earningHeads.allowances.backPayMinus],
                ["Food Deduction", latest.earningHeads.allowances.foodDeduction],
                ["Loan Deduction", latest.deductionHeads.loanDeduction],
                ["CPF Employee", latest.deductionHeads.cpfEmployee],
                ["CPF Employer", latest.deductionHeads.cpfEmployer],
                ["Advance Recovery", latest.deductionHeads.advanceRecovery]
              ].map(([lbl, val]) => (val as number) > 0 ? (
                <View key={lbl as string} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>{lbl}</Text>
                  <Text style={[styles.fieldValueMono, { color: colors.ruby }]}>-{fmtCurrency(val as number, emp.country)}</Text>
                </View>
              ) : null)}
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTopWidth: 1.5, borderTopColor: colors.border }}>
                <Text style={{ fontSize: 12, fontWeight: "800", color: colors.ruby }}>Total Deductions</Text>
                <Text style={[styles.fieldValueMono, { color: colors.ruby, fontWeight: "800" }]}>-{fmtCurrency(latest.totalDeductions, emp.country)}</Text>
              </View>
            </View>
          </View>

        </View>
      </View>
    );
  };

  // ─── PERSONAL TAB RENDER ───────────────────────────────────────────────────
  const renderPersonal = (emp: Employee) => (
    <View style={styles.card}>
      <Text style={[styles.cardTitle, { marginBottom: spacing.base }]}>Personal & Contact Info</Text>
      <View style={styles.gridCols}>
        {[
          ["Email Address", emp.email],
          ["Phone Number", emp.phone],
          ["Alt. Phone", emp.alternativePhone || "—"],
          ["Gender", emp.gender || "—"],
          ["Religion", emp.religion || "—"],
          ["Nationality", emp.nationality || "—"],
          ["Blood group", emp.bloodGroup || "—"],
          ["Marital status", emp.maritalStatus || "—"],
          ["Date of birth", emp.dateOfBirth || "—"],
          ["FIN / NRIC", emp.finNumber || "—"],
          ["Passport", emp.passportNumber || "—"],
          ["WP Expiry", emp.workPermitExpiry || "—"],
          ["Emergency contact", emp.emergencyContactName || "—"],
          ["Emergency phone", emp.emergencyContactPhone || "—"],
          ["Relation", emp.emergencyContactRelation || "—"],
          ["Bank Name", emp.bankName || "—"],
          ["Bank Account", emp.bankAccount || "—"],
          ["Bank branch", emp.bankBranch || "—"]
        ].map(([k, v]) => (
          <View style={styles.gridItem} key={k}>
            <Text style={styles.fieldLabel}>{k}</Text>
            <Text style={v === "—" ? styles.fieldValueMuted : styles.fieldValue}>{v}</Text>
          </View>
        ))}
        <View style={styles.gridItem2x}>
          <Text style={styles.fieldLabel}>Present address</Text>
          <Text style={!emp.presentAddress ? styles.fieldValueMuted : styles.fieldValue}>{emp.presentAddress || "—"}</Text>
        </View>
        <View style={styles.gridItem2x}>
          <Text style={styles.fieldLabel}>Permanent address</Text>
          <Text style={!emp.permanentAddress ? styles.fieldValueMuted : styles.fieldValue}>{emp.permanentAddress || "—"}</Text>
        </View>
      </View>
    </View>
  );

  // ─── EMPLOYMENT TAB RENDER ─────────────────────────────────────────────────
  const renderEmployment = (emp: Employee) => (
    <View style={styles.card}>
      <Text style={[styles.cardTitle, { marginBottom: spacing.base }]}>Employment & Rates</Text>
      <View style={styles.gridCols}>
        {[
          ["Company", emp.company],
          ["Branch", emp.branch],
          ["Department", emp.department],
          ["Designation", emp.designation],
          ["Employment type", emp.employmentType],
          ["Reporting manager", emp.reportingManager || "—"],
          ["Joining date", emp.joiningDate || "—"],
          ["Confirmation date", emp.confirmationDate || "Pending"],
          ["Dorm type (M/D)", emp.dormType || "—"],
          ["Night shift (N/S)", emp.nightShift || "—"]
        ].map(([k, v]) => (
          <View style={styles.gridItem} key={k}>
            <Text style={styles.fieldLabel}>{k}</Text>
            <Text style={styles.fieldValue}>{v}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: spacing.loose, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.base }}>
        <Text style={styles.fieldLabel}>Pay Rate & Allowance Configuration</Text>
        <View style={styles.ratePillGrid}>
          <View style={styles.ratePill}>
            <Text style={styles.statLabel}>Working Hrs/Day</Text>
            <Text style={styles.fieldValueMono}>{emp.workingHours}h</Text>
          </View>
          <View style={styles.ratePill}>
            <Text style={styles.statLabel}>Normal Rate</Text>
            <Text style={styles.fieldValueMono}>${emp.normalRate.toFixed(2)}/hr</Text>
          </View>
          <View style={styles.ratePill}>
            <Text style={styles.statLabel}>OT Rate</Text>
            <Text style={styles.fieldValueMono}>${emp.otRate.toFixed(3)}/hr</Text>
          </View>
          <View style={styles.ratePill}>
            <Text style={styles.statLabel}>PH/Sunday Rate</Text>
            <Text style={styles.fieldValueMono}>${emp.phSundayRate.toFixed(2)}/hr</Text>
          </View>
          <View style={styles.ratePill}>
            <Text style={styles.statLabel}>Monthly Allowance</Text>
            <Text style={[styles.fieldValueMono, { color: colors.teal }]}>{fmtCurrency(emp.monthlyAllowance, emp.country)}</Text>
          </View>
          <View style={styles.ratePill}>
            <Text style={styles.statLabel}>Housing Deduction</Text>
            <Text style={[styles.fieldValueMono, { color: colors.ruby }]}>-{fmtCurrency(emp.housingDeduction, emp.country)}</Text>
          </View>
          <View style={styles.ratePill}>
            <Text style={styles.statLabel}>Other Deduction</Text>
            <Text style={[styles.fieldValueMono, { color: colors.ruby }]}>-{fmtCurrency(emp.otherDeduction, emp.country)}</Text>
          </View>
        </View>
        <View style={{ marginTop: spacing.base, padding: spacing.base, borderRadius: radiusSm, backgroundColor: colors.sapphireGlow, borderWidth: 1, borderColor: "rgba(37,99,235,0.2)" }}>
          <Text style={{ fontSize: 11, color: colors.textSecondary, lineHeight: 1.5 }}>
            📌 <Text style={{ fontWeight: "700" }}>Singapore MOM Compliant</Text>: OT Cap of 72h/month (Employment Act S.38) · SDL contribution is 0.25% of gross · CPF is auto-calculated based on nationality and age bounds.
          </Text>
        </View>
      </View>
    </View>
  );

  // ─── SALARY TAB RENDER — delegated to SalaryTab component (fixes hooks-in-function violation) ────
  // renderSalary was a plain function calling useCursorPagination inside it, which caused
  // "Rendered more hooks than during the previous render" when the tab changed.
  // Solution: use <SalaryTab> (defined outside StaffEntry) so hooks are always called unconditionally.

  // ─── SALARY PROCESSING SHEET MODAL CONTENT ──────────────────────────────────
  const renderSalaryForm = () => {
    if (!selEmp) return null;
    const config = COUNTRIES[selEmp.country || "SG"] || COUNTRIES.SG;
    const statLabel = config.statLabel || "Stat.";
    const totalOT = salaryForm.otNormal + salaryForm.otSaturday;
    const otCapped = Math.min(totalOT, SG_OT_CAP);
    const excessOT = Math.max(0, totalOT - SG_OT_CAP);

    const calc = calcSalary(
      selEmp,
      salaryForm.workingDays, salaryForm.totalWorkdays, salaryForm.saturdays,
      salaryForm.otNormal, salaryForm.otSaturday, salaryForm.sundayPh, salaryForm.mcDays,
      salaryForm.generalAllowance, salaryForm.transportAllowance, salaryForm.backPayPlus,
      salaryForm.performanceAllowance, salaryForm.travelAllowance,
      salaryForm.transportDeduction, salaryForm.courseDeduction, salaryForm.dormSiteDeduction,
      salaryForm.backPayMinus, salaryForm.foodDeduction, salaryForm.loanDeduction,
      salaryForm.cpfEmployee, salaryForm.cpfEmployer, salaryForm.advanceRecovery
    );

    const isOTExceeded = excessOT > 0;

    return (
      <ScrollView style={{ maxHeight: 500, padding: spacing.loose }} contentContainerStyle={{ gap: spacing.base }}>
        <View style={{ backgroundColor: isDark ? "#121E34" : "#F4F7FB", padding: spacing.base, borderRadius: radiusSm, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ fontSize: 11, fontWeight: "800", color: colors.gold, marginBottom: 8 }}>⚡ Live Payroll Calculator Preview</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.base }}>
            <View style={{ flex: 1, minWidth: 100 }}><Text style={styles.fieldLabel}>Gross Pay</Text><Text style={[styles.fieldValueMono, { color: colors.emerald, fontSize: 15 }]}>{fmtCurrency(calc.gross, selEmp.country)}</Text></View>
            <View style={{ flex: 1, minWidth: 100 }}><Text style={styles.fieldLabel}>Deductions</Text><Text style={[styles.fieldValueMono, { color: colors.ruby, fontSize: 15 }]}>-{fmtCurrency(calc.totalDeductions, selEmp.country)}</Text></View>
            <View style={{ flex: 1, minWidth: 100 }}><Text style={styles.fieldLabel}>Net Payable</Text><Text style={[styles.fieldValueMono, { color: colors.gold, fontSize: 16 }]}>{fmtCurrency(calc.net, selEmp.country)}</Text></View>
          </View>
        </View>

        {isOTExceeded && (
          <View style={{ backgroundColor: colors.rubyGlow, borderWidth: 1, borderColor: colors.ruby, padding: spacing.base, borderRadius: radiusSm, flexDirection: "row", gap: spacing.tight, alignItems: "center" }}>
            <Text style={{ fontSize: 16 }}>⚠️</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "800", color: colors.ruby }}>OT Cap Limit Alert — MOM EA Section 38</Text>
              <Text style={{ fontSize: 10, color: colors.textSecondary }}>Capped: {otCapped}h | Excess: {excessOT}h | Excess OT Pay: {fmtCurrency(calc.earningHeads.excessOTPay, selEmp.country)}</Text>
            </View>
          </View>
        )}

        {/* Tab Switcher inside Processing panel */}
        <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: spacing.tight }}>
          <TouchableOpacity onPress={() => setSalaryTab("input")} style={{ paddingVertical: spacing.tight, paddingHorizontal: spacing.base, borderBottomWidth: salaryTab === "input" ? 2 : 0, borderBottomColor: colors.gold }}>
            <Text style={{ fontSize: 13, fontWeight: "800", color: salaryTab === "input" ? colors.gold : colors.textSecondary }}>📝 Input Work Details</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSalaryTab("preview")} style={{ paddingVertical: spacing.tight, paddingHorizontal: spacing.base, borderBottomWidth: salaryTab === "preview" ? 2 : 0, borderBottomColor: colors.gold }}>
            <Text style={{ fontSize: 13, fontWeight: "800", color: salaryTab === "preview" ? colors.gold : colors.textSecondary }}>📊 Head-wise Breakdowns</Text>
          </TouchableOpacity>
        </View>

        {salaryTab === "input" ? (
          <View style={{ gap: spacing.base }}>
            <Text style={{ fontSize: 11, fontWeight: "800", color: colors.textSecondary, textTransform: "uppercase" }}>📅 Attendance & Work Hours</Text>
            <View style={styles.gridCols}>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Working days</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.workingDays)} onChangeText={t => setSalaryForm(p => ({ ...p, workingDays: parseInt(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Total workdays of month</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.totalWorkdays)} onChangeText={t => setSalaryForm(p => ({ ...p, totalWorkdays: parseInt(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Total Saturdays</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.saturdays)} onChangeText={t => setSalaryForm(p => ({ ...p, saturdays: parseInt(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>OT Normal hours</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.otNormal)} onChangeText={t => setSalaryForm(p => ({ ...p, otNormal: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>OT Saturday hours</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.otSaturday)} onChangeText={t => setSalaryForm(p => ({ ...p, otSaturday: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Sunday/PH hours</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.sundayPh)} onChangeText={t => setSalaryForm(p => ({ ...p, sundayPh: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>MC days</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.mcDays)} onChangeText={t => setSalaryForm(p => ({ ...p, mcDays: parseInt(t) || 0 }))} />
              </View>
            </View>

            <Text style={{ fontSize: 11, fontWeight: "800", color: colors.textSecondary, textTransform: "uppercase", marginTop: spacing.base }}>➕ Allowances & Bonuses</Text>
            <View style={styles.gridCols}>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>General allowance</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.generalAllowance)} onChangeText={t => setSalaryForm(p => ({ ...p, generalAllowance: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Transport allowance</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.transportAllowance)} onChangeText={t => setSalaryForm(p => ({ ...p, transportAllowance: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Back pay (+)</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.backPayPlus)} onChangeText={t => setSalaryForm(p => ({ ...p, backPayPlus: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Performance allowance</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.performanceAllowance)} onChangeText={t => setSalaryForm(p => ({ ...p, performanceAllowance: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Travel allowance</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.travelAllowance)} onChangeText={t => setSalaryForm(p => ({ ...p, travelAllowance: parseFloat(t) || 0 }))} />
              </View>
            </View>

            <Text style={{ fontSize: 11, fontWeight: "800", color: colors.textSecondary, textTransform: "uppercase", marginTop: spacing.base }}>✂️ Deductions</Text>
            <View style={styles.gridCols}>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Transport deduction</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.transportDeduction)} onChangeText={t => setSalaryForm(p => ({ ...p, transportDeduction: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Course deduction</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.courseDeduction)} onChangeText={t => setSalaryForm(p => ({ ...p, courseDeduction: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Dorm/Site deduction</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.dormSiteDeduction)} onChangeText={t => setSalaryForm(p => ({ ...p, dormSiteDeduction: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Back pay (-)</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.backPayMinus)} onChangeText={t => setSalaryForm(p => ({ ...p, backPayMinus: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Food deduction</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.foodDeduction)} onChangeText={t => setSalaryForm(p => ({ ...p, foodDeduction: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Loan deduction</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.loanDeduction)} onChangeText={t => setSalaryForm(p => ({ ...p, loanDeduction: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>{statLabel} Employee contribution</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.cpfEmployee)} onChangeText={t => setSalaryForm(p => ({ ...p, cpfEmployee: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>{statLabel} Employer contribution</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.cpfEmployer)} onChangeText={t => setSalaryForm(p => ({ ...p, cpfEmployer: parseFloat(t) || 0 }))} />
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.inputFieldLabel}>Advance recovery</Text>
                <TextInput style={styles.inputFieldBox} keyboardType="numeric" value={String(salaryForm.advanceRecovery)} onChangeText={t => setSalaryForm(p => ({ ...p, advanceRecovery: parseFloat(t) || 0 }))} />
              </View>
            </View>
          </View>
        ) : (
          <View style={{ gap: spacing.base }}>
            <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radiusSm, padding: spacing.base, backgroundColor: colors.bg2 }}>
              <Text style={{ fontSize: 12, fontWeight: "800", color: colors.emerald, marginBottom: 8 }}>Earning Breakdown</Text>
              {[
                ["Basic Pay", calc.earningHeads.basicPay],
                ["OT Normal Pay", calc.earningHeads.otNormalPay],
                ["OT Saturday Pay", calc.earningHeads.otSaturdayPay],
                ["OT Incentive (0.5x)", calc.earningHeads.otIncentiveAllowance],
                ["Sunday/PH Pay", calc.earningHeads.sundayPhPay],
                ["Excess OT Pay", calc.earningHeads.excessOTPay],
                ["MC Pay", calc.earningHeads.mcPay],
                ["Prorated Allowance", calc.earningHeads.proratedAllowance]
              ].map(([lbl, val]) => (val as number) > 0 ? (
                <View key={lbl as string} style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 3 }}>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>{lbl}</Text>
                  <Text style={styles.fieldValueMono}>+{fmtCurrency(val as number, selEmp.country)}</Text>
                </View>
              ) : null)}
            </View>

            <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radiusSm, padding: spacing.base, backgroundColor: colors.bg2 }}>
              <Text style={{ fontSize: 12, fontWeight: "800", color: colors.ruby, marginBottom: 8 }}>Deduction Breakdown</Text>
              {[
                ["Prorated Housing", calc.deductionHeads.proratedHousingDeduction],
                ["Prorated Other", calc.deductionHeads.proratedOtherDeduction],
                ["General Deductions", calc.deductionHeads.generalDeductions],
                ["Loan Recovery", calc.deductionHeads.loanDeduction],
                ["CPF Employee", calc.deductionHeads.cpfEmployee],
                ["CPF Employer", calc.deductionHeads.cpfEmployer],
                ["Advance Recovery", calc.deductionHeads.advanceRecovery]
              ].map(([lbl, val]) => (val as number) > 0 ? (
                <View key={lbl as string} style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 3 }}>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>{lbl}</Text>
                  <Text style={styles.fieldValueMono}>-{fmtCurrency(val as number, selEmp.country)}</Text>
                </View>
              ) : null)}
            </View>
          </View>
        )}
      </ScrollView>
    );
  };

  // ─── WIZARD FORM RENDERER ──────────────────────────────────────────────────
  const renderWizardForm = () => {
    const idConfig = getCountryIdConfig(form.country);
    return (
      <View style={{ flex: 1, flexDirection: isMobile ? "column" : "row", minHeight: 400 }}>
        {/* Left wizard sidebar for desktop, horizontal bar for mobile */}
        {isMobile ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.bg2 }} contentContainerStyle={{ paddingHorizontal: spacing.base, paddingVertical: spacing.tight, gap: spacing.tight }}>
            {WIZARD_STEPS.map(s => {
              const isSelected = wizardStep === s.id;
              const isPast = wizardStep > s.id;
              return (
                <TouchableOpacity key={s.id} onPress={() => setWizardStep(s.id)} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 4, paddingHorizontal: spacing.base, borderRadius: 20, backgroundColor: isSelected ? s.accentBg : "transparent", borderWidth: 1, borderColor: isSelected ? s.accent : "transparent" }}>
                  <Text style={{ fontSize: 11, color: isSelected ? s.accent : colors.textSecondary, fontWeight: "700" }}>{s.icon} {s.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : (
          <View style={{ width: 220, borderRightWidth: 1, borderRightColor: colors.border, backgroundColor: colors.bg2, padding: spacing.base }}>
            {WIZARD_STEPS.map(s => {
              const isSelected = wizardStep === s.id;
              const isPast = wizardStep > s.id;
              return (
                <TouchableOpacity 
                  key={s.id} 
                  onPress={() => setWizardStep(s.id)}
                  style={[styles.wizardStepItem, isSelected ? { backgroundColor: s.accentBg } : null]}
                >
                  <View style={[styles.wizardStepBadge, isSelected ? { borderColor: s.accent } : isPast ? { backgroundColor: colors.emerald, borderColor: colors.emerald } : null]}>
                    <Text style={{ fontSize: 10, color: isPast ? colors.bgCard : isSelected ? s.accent : colors.textSecondary, fontWeight: "800" }}>
                      {isPast ? "✓" : s.id}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, fontWeight: "800", color: isSelected ? s.accent : colors.textPrimary }}>{s.label}</Text>
                    <Text style={{ fontSize: 9, color: colors.textMuted }} numberOfLines={1}>{s.desc}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Dynamic step fields pane */}
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView style={{ flex: 1, padding: spacing.loose }} contentContainerStyle={{ gap: spacing.base }}>
            {wizardStep === 1 && (
              <View style={{ gap: spacing.base }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.textPrimary }}>👤 Step 1 — Personal Information</Text>
                
                {/* Profile photo upload */}
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.base, marginBottom: spacing.tight }}>
                  {/* Avatar preview */}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => pickPhoto("photo")}
                    style={{ width: 72, height: 72, borderRadius: radiusSm, backgroundColor: colors.bg2, borderWidth: 2, borderColor: form.photo ? colors.gold : colors.border, borderStyle: form.photo ? "solid" : "dashed", overflow: "hidden", alignItems: "center", justifyContent: "center" }}
                  >
                    {form.photo ? (
                      <View style={{ width: "100%", height: "100%", backgroundColor: colors.goldUltra, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 28 }}>🖼️</Text>
                        <Text style={{ fontSize: 8, color: colors.gold, fontWeight: "700", marginTop: 2 }}>UPLOADED</Text>
                      </View>
                    ) : (
                      <View style={{ alignItems: "center", gap: 2 }}>
                        <Text style={{ fontSize: 22, color: colors.textMuted }}>👤</Text>
                        <Text style={{ fontSize: 8, color: colors.textMuted, fontWeight: "700" }}>TAP</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Upload controls */}
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={{ fontSize: 12, fontWeight: "800", color: colors.textPrimary }}>Profile Photo</Text>
                    <Text style={{ fontSize: 10, color: colors.textMuted }}>JPG, PNG, PDF · Max 5MB</Text>
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      <TouchableOpacity
                        onPress={() => pickPhoto("photo")}
                        style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 7, paddingHorizontal: spacing.base, borderRadius: radiusSm, backgroundColor: `${colors.gold}15`, borderWidth: 1, borderColor: `${colors.gold}40` }}
                      >
                        <Text style={{ fontSize: 12 }}>📁</Text>
                        <Text style={{ fontSize: 11, fontWeight: "800", color: colors.gold }}>
                          {Platform.OS === "web" ? "Browse File" : "Upload Photo"}
                        </Text>
                      </TouchableOpacity>
                      {form.photo ? (
                        <TouchableOpacity
                          onPress={() => clearPhoto("photo")}
                          style={{ paddingVertical: 7, paddingHorizontal: spacing.base, borderRadius: radiusSm, backgroundColor: colors.rubyGlow, borderWidth: 1, borderColor: `${colors.ruby}40` }}
                        >
                          <Text style={{ fontSize: 11, fontWeight: "800", color: colors.ruby }}>✕ Remove</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </View>

                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextInput("First Name", "firstName", "text", true)}</View>
                  <View style={styles.gridItem}>{renderTextInput("Middle Name", "middleName")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Last Name", "lastName", "text", true)}</View>
                </View>
                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextInput("Email Address", "email", "email", true)}</View>
                  <View style={styles.gridItem}>{renderTextInput("Phone Number", "phone", "text", true, "+65 9000 0000")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Alt. Phone", "alternativePhone", "text", false, "+65 9000 0001")}</View>
                </View>
                <View style={styles.gridCols}>
                  <SearchableSelectField label="Country" required value={form.country} options={COUNTRY_OPTIONS} onChange={(val) => fChange("country", val)} />
                  <SearchableSelectField label="Gender" required value={form.gender} options={GENDERS} onChange={(val) => fChange("gender", val)} />
                  <SearchableSelectField label="Nationality" required value={form.nationality} options={NATIONALITIES} onChange={(val) => fChange("nationality", val)} />
                </View>
                <View style={styles.gridCols}>
                  <SearchableSelectField label="Religion" value={form.religion} options={RELIGIONS} onChange={(val) => fChange("religion", val)} />
                  <SearchableSelectField label="Blood Group" value={form.bloodGroup} options={BLOOD_GROUPS} onChange={(val) => fChange("bloodGroup", val)} />
                  <SearchableSelectField label="Marital Status" value={form.maritalStatus} options={MARITAL} onChange={(val) => fChange("maritalStatus", val)} />
                </View>
                <View style={styles.gridItem}>{renderTextInput("Date of Birth", "dateOfBirth", "date", false, "YYYY-MM-DD")}</View>
              </View>
            )}

            {wizardStep === 2 && (
              <View style={{ gap: spacing.base }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.textPrimary }}>🪪 Step 2 — Identity Documents ({idConfig.badge})</Text>
                <View style={{ borderLeftWidth: 3, borderLeftColor: idConfig.color, paddingLeft: spacing.base, gap: spacing.base }}>
                  {idConfig.fields.map((field: any) => (
                    <View key={field.key}>
                      {renderTextInput(field.label, field.key as keyof Employee, "text", field.required, field.placeholder)}
                      {field.hint && (
                        <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>ℹ {field.hint}</Text>
                      )}
                    </View>
                  ))}
                </View>
              </View>
            )}

            {wizardStep === 3 && (
              <View style={{ gap: spacing.base }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.textPrimary }}>🏢 Step 3 — Organisational Placement</Text>
                <View style={styles.gridCols}>
                  <SearchableSelectField label="Company" required value={form.company} options={COMPANIES} onChange={(val) => fChange("company", val)} />
                  <SearchableSelectField label="Sister Company" value={form.sisterCompany} options={SISTER_COMPANIES} onChange={(val) => fChange("sisterCompany", val)} />
                  <SearchableSelectField label="Branch" required value={form.branch} options={BRANCHES} onChange={(val) => fChange("branch", val)} />
                </View>
                <View style={styles.gridCols}>
                  <SearchableSelectField label="Department" required value={form.department} options={DEPARTMENTS} onChange={(val) => fChange("department", val)} />
                  <SearchableSelectField label="Designation" required value={form.designation} options={DESIGNATIONS} onChange={(val) => fChange("designation", val)} />
                  <SearchableSelectField label="Employment Type" required value={form.employmentType} options={EMP_TYPES} onChange={(val) => fChange("employmentType", val)} />
                </View>
                <View style={styles.gridCols}>
                  <SearchableSelectField label="Reporting Manager" value={form.reportingManager} options={MANAGERS} onChange={(val) => fChange("reportingManager", val)} />
                  <SearchableSelectField label="Project Assignment" value={form.project} options={PROJECTS} onChange={(val) => fChange("project", val)} />
                </View>
                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextInput("Joining Date", "joiningDate", "date", false, "YYYY-MM-DD")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Confirmation Date", "confirmationDate", "date", false, "YYYY-MM-DD")}</View>
                  <SearchableSelectField label="Dorm Meal Type" value={form.dormType} options={[{ value: "D", label: "D — Dormitory" }, { value: "N", label: "N — No Dorm" }]} onChange={(val) => fChange("dormType", val)} />
                  <SearchableSelectField label="Night Shift" value={form.nightShift} options={[{ value: "N", label: "N — No" }, { value: "Y", label: "Y — Yes" }]} onChange={(val) => fChange("nightShift", val)} />
                </View>
              </View>
            )}

            {wizardStep === 4 && (
              <View style={{ gap: spacing.base }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.textPrimary }}>💰 Step 4 — Pay Rate Configuration</Text>
                
                {/* Live calculation banner inside wizard */}
                <View style={{ padding: spacing.base, backgroundColor: colors.goldGlow, borderWidth: 1, borderColor: colors.borderActive, borderRadius: radiusSm, gap: 4 }}>
                  <Text style={{ fontSize: 11, fontWeight: "800", color: colors.gold }}>⚡ Salary Configuration Live Estimator</Text>
                  <Text style={{ fontSize: 12, color: colors.textPrimary }}>Estimated Basic Pay: <Text style={{ fontWeight: "700", color: colors.emerald }}>SGD {fmtCurrency(payProj.basicPay, form.country)}</Text> (based on 26 normal days)</Text>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>Fixed Allowances: {fmtCurrency(payProj.totalAllow, form.country)} | Housing Deduct: -{fmtCurrency(payProj.totalDed, form.country)}</Text>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: colors.textPrimary, marginTop: 4 }}>Projected Monthly Net: <Text style={{ color: colors.gold }}>SGD {fmtCurrency(payProj.net, form.country)}</Text></Text>
                </View>

                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextInput("Working Hrs/Day", "workingHours", "number", true)}</View>
                  <View style={styles.gridItem}>{renderTextInput("Normal Rate ($/hr)", "normalRate", "number", true)}</View>
                  <View style={styles.gridItem}>{renderTextInput("OT Rate ($/hr)", "otRate", "number", true)}</View>
                  <View style={styles.gridItem}>{renderTextInput("PH/Sunday Rate ($/hr)", "phSundayRate", "number", true)}</View>
                </View>
                <Text style={{ fontSize: 11, fontWeight: "800", color: colors.textSecondary, textTransform: "uppercase", marginTop: spacing.tight }}>➕ Monthly Fixed Allowances</Text>
                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextInput("Monthly Allowance", "monthlyAllowance", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("General Allowance", "generalAllowance", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Transport Allowance", "transportAllowance", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Performance Allowance", "performanceAllowance", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Travel Allowance", "travelAllowance", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Back Pay (+)", "backPayPlus", "number")}</View>
                </View>
                <Text style={{ fontSize: 11, fontWeight: "800", color: colors.textSecondary, textTransform: "uppercase", marginTop: spacing.tight }}>✂️ Monthly Fixed Deductions</Text>
                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextInput("Housing Deduction", "housingDeduction", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Other Deduction", "otherDeduction", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Dorm Site Deduction", "dormSiteDeduction", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Transport Deduction", "transportDeduction", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Course Deduction", "courseDeduction", "number")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Food Deduction", "foodDeduction", "number")}</View>
                </View>
              </View>
            )}

            {wizardStep === 5 && (
              <View style={{ gap: spacing.base }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.textPrimary }}>🏦 Step 5 — Banking Details</Text>
                <View style={{ padding: spacing.base, backgroundColor: colors.sapphireGlow, borderWidth: 1, borderColor: "rgba(37,99,235,0.2)", borderRadius: radiusSm, flexDirection: "row", gap: spacing.tight, alignItems: "center" }}>
                  <Text style={{ fontSize: 16 }}>🔒</Text>
                  <Text style={{ fontSize: 11, color: colors.textSecondary, flex: 1 }}>
                    Salary accounts must match the employee's legal name for MAS banking clearance bounds.
                  </Text>
                </View>
                <View style={styles.gridCols}>
                  <SearchableSelectField label="Bank Name" value={form.bankName} options={BANKS} onChange={(val) => fChange("bankName", val)} />
                  <View style={styles.gridItem}>{renderTextInput("Account Number", "bankAccount")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Bank Branch", "bankBranch")}</View>
                </View>
              </View>
            )}

            {wizardStep === 6 && (
              <View style={{ gap: spacing.base }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.textPrimary }}>🆘 Step 6 — Emergency Contact</Text>
                {/* Emergency contact photo upload */}
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.base, marginBottom: spacing.tight }}>
                  {/* Avatar preview */}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => pickPhoto("emergencyContactPhoto")}
                    style={{ width: 72, height: 72, borderRadius: radiusSm, backgroundColor: colors.bg2, borderWidth: 2, borderColor: form.emergencyContactPhoto ? colors.ruby : colors.border, borderStyle: form.emergencyContactPhoto ? "solid" : "dashed", overflow: "hidden", alignItems: "center", justifyContent: "center" }}
                  >
                    {form.emergencyContactPhoto ? (
                      <View style={{ width: "100%", height: "100%", backgroundColor: colors.rubyGlow, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 28 }}>🖼️</Text>
                        <Text style={{ fontSize: 8, color: colors.ruby, fontWeight: "700", marginTop: 2 }}>UPLOADED</Text>
                      </View>
                    ) : (
                      <View style={{ alignItems: "center", gap: 2 }}>
                        <Text style={{ fontSize: 22, color: colors.textMuted }}>🆘</Text>
                        <Text style={{ fontSize: 8, color: colors.textMuted, fontWeight: "700" }}>TAP</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Upload controls */}
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={{ fontSize: 12, fontWeight: "800", color: colors.textPrimary }}>Contact Photo</Text>
                    <Text style={{ fontSize: 10, color: colors.textMuted }}>JPG, PNG, PDF · Max 5MB</Text>
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      <TouchableOpacity
                        onPress={() => pickPhoto("emergencyContactPhoto")}
                        style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 7, paddingHorizontal: spacing.base, borderRadius: radiusSm, backgroundColor: `${colors.ruby}12`, borderWidth: 1, borderColor: `${colors.ruby}35` }}
                      >
                        <Text style={{ fontSize: 12 }}>📁</Text>
                        <Text style={{ fontSize: 11, fontWeight: "800", color: colors.ruby }}>
                          {Platform.OS === "web" ? "Browse File" : "Upload Photo"}
                        </Text>
                      </TouchableOpacity>
                      {form.emergencyContactPhoto ? (
                        <TouchableOpacity
                          onPress={() => clearPhoto("emergencyContactPhoto")}
                          style={{ paddingVertical: 7, paddingHorizontal: spacing.base, borderRadius: radiusSm, backgroundColor: colors.rubyGlow, borderWidth: 1, borderColor: `${colors.ruby}40` }}
                        >
                          <Text style={{ fontSize: 11, fontWeight: "800", color: colors.ruby }}>✕ Remove</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </View>
                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextInput("Contact Name", "emergencyContactName")}</View>
                  <View style={styles.gridItem}>{renderTextInput("Contact Phone", "emergencyContactPhone", "text", false, "+880 1700 000000")}</View>
                  <SearchableSelectField label="Relationship" value={form.emergencyContactRelation} options={RELATIONS} onChange={(val) => fChange("emergencyContactRelation", val)} />
                </View>
              </View>
            )}

            {wizardStep === 7 && (
              <View style={{ gap: spacing.base }}>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.textPrimary }}>📍 Step 7 — Address & Final Verification</Text>
                <View style={styles.gridCols}>
                  <View style={styles.gridItem}>{renderTextAreaInput("Present Address", "presentAddress", "Unit, Block, Street Address, Country")}</View>
                  <View style={styles.gridItem}>{renderTextAreaInput("Permanent Address", "permanentAddress", "Unit, Block, Street Address, Country")}</View>
                </View>

                {/* Final summary review box */}
                <View style={{ padding: spacing.loose, borderLeftWidth: 4, borderLeftColor: colors.gold, backgroundColor: colors.bg2, borderRadius: radiusXs, gap: spacing.tight }}>
                  <Text style={{ fontSize: 12, fontWeight: "800", color: colors.gold, textTransform: "uppercase" }}>Registration Summary Review</Text>
                  <Text style={{ fontSize: 12, color: colors.textPrimary }}><Text style={{ fontWeight: "700" }}>Employee Name:</Text> {fullName(form) || "—"}</Text>
                  <Text style={{ fontSize: 12, color: colors.textPrimary }}><Text style={{ fontWeight: "700" }}>Regulatory ID:</Text> {form.finNumber || "FIN not entered"}</Text>
                  <Text style={{ fontSize: 12, color: colors.textPrimary }}><Text style={{ fontWeight: "700" }}>Structure:</Text> {form.company ? `${form.designation} · ${form.department} · ${form.branch}` : "—"}</Text>
                  <Text style={{ fontSize: 12, color: colors.textPrimary }}><Text style={{ fontWeight: "700" }}>Projected Salary Net:</Text> {fmtCurrency(payProj.net, form.country)}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 4 }}>✅ Please review all steps in the list. Tap 'Register' or 'Save' to commit records.</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* ─── TOAST NOTIFICATION ─── */}
      {toast && (
        <View style={[styles.toastBox, { backgroundColor: toast.type === "danger" ? colors.rubyGlow : colors.goldGlow, borderColor: toast.type === "danger" ? colors.ruby : colors.gold, borderWidth: 1 }]}>
          <Text style={{ fontSize: 13, color: toast.type === "danger" ? colors.ruby : colors.gold, fontWeight: "700" }}>
            {toast.type === "danger" ? "🚨 " : "✨ "} {toast.msg}
          </Text>
        </View>
      )}

      {/* ─── HEADER / TOPBAR ─── */}
      <View style={styles.topbar}>
        <View style={styles.brandContainer}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>ERP</Text>
          </View>
          <Text style={styles.brandName}>Staff Registry · MOM Compliant</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}><Text style={styles.statNumber}>{stats.total}</Text><Text style={styles.statLabel}>Total</Text></View>
          <View style={styles.statItem}><Text style={[styles.statNumber, { color: colors.emerald }]}>{stats.active}</Text><Text style={styles.statLabel}>Active</Text></View>
          <View style={styles.statItem}><Text style={[styles.statNumber, { color: colors.textMuted }]}>{stats.inactive}</Text><Text style={styles.statLabel}>Inactive</Text></View>
          <View style={[styles.statItem, { borderRightWidth: 0 }]}><Text style={[styles.statNumber, { color: colors.amber }]}>{stats.pending}</Text><Text style={styles.statLabel}>Pending</Text></View>
        </View>
      </View>

      {/* ─── BODY LAYOUT (Web split-pane vs Mobile vertical card stacks) ─── */}
      <View style={styles.body}>
        {/* Render Left Sidebar only when it's desktop OR when no employee is selected on mobile */}
        {(!isMobile || selId === null) && (
          <View style={isMobile ? styles.sidebarMobile : styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <View style={styles.searchContainer}>
                <TextInput
                  placeholder="Search name, ID, dept..."
                  placeholderTextColor={colors.textMuted}
                  value={search}
                  onChangeText={setSearch}
                  style={styles.searchInput}
                />
                {search.length > 0 && (
                  <TouchableOpacity onPress={() => setSearch("")} style={{ padding: 4 }}>
                    <Text style={{ fontSize: 11, color: colors.textMuted, fontWeight: "700" }}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.filterContainer}>
                {[
                  ["all", "All"],
                  ["active", "Active"],
                  ["inactive", "Inactive"]
                ].map(([f, label]) => {
                  const isActive = filter === f;
                  return (
                    <TouchableOpacity
                      key={f}
                      activeOpacity={0.7}
                      onPress={() => setFilter(f as FilterType)}
                      style={[styles.filterChip, isActive ? styles.filterChipActive : null]}
                    >
                      <Text style={[styles.filterChipText, isActive ? styles.filterChipTextActive : null]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.sidebarToolbar}>
              <TouchableOpacity onPress={openCreate} style={styles.actionBtn}>
                <Text style={styles.actionBtnText}>➕ Add Staff</Text>
              </TouchableOpacity>
              <Text style={styles.empCountText}>{filtered.length} records</Text>
            </View>

            <ScrollView 
              scrollEventThrottle={16}
              onScroll={handleListScroll}
              style={{ flex: 1 }}
            >
              {visibleEmps.length === 0 ? (
                <View style={{ padding: spacing.xl, alignItems: "center" }}>
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>No employees found</Text>
                </View>
              ) : (
                visibleEmps.map((emp) => {
                  const av = initialsColor(emp.id);
                  const isSelected = selId === emp.id;
                  const latest = emp.salaryHistory?.at(-1);
                  return (
                    <TouchableOpacity
                      key={emp.id}
                      activeOpacity={0.7}
                      onPress={() => {
                        setSelId(emp.id);
                        setTab("overview");
                        setExpandedIdx(null);
                      }}
                      style={[styles.employeeRow, isSelected ? styles.employeeRowActive : null]}
                    >
                      <View style={[styles.avatarInitialsCircle, { backgroundColor: av.bg }]}>
                        <Text style={[styles.avatarInitialsText, { color: av.color }]}>
                          {initials(emp)}
                        </Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[styles.fieldValue, { fontSize: 13 }]} numberOfLines={1}>
                          {fullName(emp)}
                        </Text>
                        <Text style={[styles.statLabel, { fontSize: 9, marginTop: 1 }]} numberOfLines={1}>
                          {emp.id} · {emp.designation}
                        </Text>
                        {latest && (
                          <Text style={{ fontSize: 9, color: netPayColor(latest.net, colors), fontWeight: "700", marginTop: 1 }}>
                            {fmtCurrency(latest.net, emp.country)}
                          </Text>
                        )}
                      </View>
                      {latest?.status === "pending" && (
                        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.amber, marginRight: 4 }} />
                      )}
                      <View style={[styles.empStatusDot, { backgroundColor: emp.status === "active" ? colors.emerald : colors.textMuted }]} />
                      {emp.country && COUNTRIES[emp.country] && (
                        <Text style={{ fontSize: 14, marginLeft: 2 }}>
                          {COUNTRIES[emp.country].flag}
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        )}

        {/* Render Right Details Panel (Desktop side-by-side or Mobile full-screen when selected) */}
        {(!isMobile || selId !== null) && (
          <View style={styles.detailPane}>
            {!selEmp ? (
              <View style={styles.emptyState}>
                {/* Marketing hero — eye-catching empty state */}
                <View style={{
                  width: "100%",
                  maxWidth: 480,
                  alignItems: "center",
                  gap: spacing.loose,
                }}>
                  {/* Icon cluster */}
                  <View style={{ position: "relative", width: 120, height: 120, alignItems: "center", justifyContent: "center" }}>
                    <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: `${colors.gold}10`, borderWidth: 1.5, borderColor: `${colors.gold}25`, alignItems: "center", justifyContent: "center" }}>
                      <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: `${colors.gold}18`, borderWidth: 1.5, borderColor: `${colors.gold}35`, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 40 }}>👥</Text>
                      </View>
                    </View>
                    {/* Floating accent dots */}
                    <View style={{ position: "absolute", top: 8, right: 4, width: 18, height: 18, borderRadius: 9, backgroundColor: colors.emerald, borderWidth: 2, borderColor: colors.bgCard, alignItems: "center", justifyContent: "center" }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" }} />
                    </View>
                    <View style={{ position: "absolute", bottom: 10, left: 6, width: 14, height: 14, borderRadius: 7, backgroundColor: colors.sapphire, borderWidth: 2, borderColor: colors.bgCard }} />
                    <View style={{ position: "absolute", top: 20, left: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.amber, borderWidth: 2, borderColor: colors.bgCard }} />
                  </View>

                  {/* Headline */}
                  <View style={{ alignItems: "center", gap: 8 }}>
                    <Text style={{ fontSize: 22, fontWeight: "900", color: colors.textPrimary, textAlign: "center", letterSpacing: -0.5 }}>
                      Select a Team Member
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textSecondary, textAlign: "center", lineHeight: 20, maxWidth: 340 }}>
                      View full salary ledger compliant with Singapore MOM employment caps, basic hours, pro-rated bonuses, and statutory deductions.
                    </Text>
                  </View>

                  {/* Feature pills */}
                  <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
                    {[
                      { icon: "💰", label: "Live Payroll Engine", color: colors.gold },
                      { icon: "📊", label: "ERP Head-wise Breakdown", color: colors.sapphire },
                      { icon: "🏛", label: "CPF / SDL Compliant", color: colors.emerald },
                      { icon: "⏱", label: "OT Cap Monitoring", color: colors.amber },
                      { icon: "🌍", label: "195+ Countries", color: colors.violet },
                      { icon: "📋", label: "6-Month Ledger", color: colors.teal },
                    ].map(({ icon, label, color }) => (
                      <View key={label} style={{ flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, backgroundColor: `${color}12`, borderWidth: 1, borderColor: `${color}30` }}>
                        <Text style={{ fontSize: 11 }}>{icon}</Text>
                        <Text style={{ fontSize: 10, fontWeight: "700", color }}>{label}</Text>
                      </View>
                    ))}
                  </View>

                  {/* CTA hint */}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: spacing.loose, paddingVertical: spacing.base, borderRadius: radiusSm, backgroundColor: colors.bg2, borderWidth: 1, borderColor: colors.border }}>
                    <Text style={{ fontSize: 14 }}>◀</Text>
                    <Text style={{ fontSize: 12, color: colors.textMuted }}>
                      Choose an employee from the list on the left to get started
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={{ flex: 1 }}>
                {/* Detail header banner */}
                <View style={styles.detailHeader}>
                  {isMobile && (
                    <TouchableOpacity onPress={() => setSelId(null)} style={[styles.actionBtnSec, { alignSelf: "flex-start", marginBottom: spacing.base }]}>
                      <Text style={styles.actionBtnSecText}>◀ Back to List</Text>
                    </TouchableOpacity>
                  )}

                  <View style={styles.detailHeaderMeta}>
                    <View style={[styles.avatarInitialsCircle, { width: 50, height: 50, borderRadius: radius, backgroundColor: initialsColor(selEmp.id).bg }]}>
                      <Text style={{ fontSize: 16, fontWeight: "900", color: initialsColor(selEmp.id).color }}>
                        {initials(selEmp)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 18, fontWeight: "800", color: colors.textPrimary }} numberOfLines={1}>{fullName(selEmp)}</Text>
                      <Text style={{ fontSize: 11, color: colors.textSecondary, marginTop: 1 }}>{selEmp.designation} · {selEmp.department} · {selEmp.company}</Text>
                      <View style={styles.detailBadgesRow}>
                        <View style={[styles.pillBadge, badgeStyle(selEmp.status)]}>
                          <Text style={{ fontSize: 8, color: badgeStyle(selEmp.status).color }}>{selEmp.status}</Text>
                        </View>
                        <View style={[styles.pillBadge, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
                          <Text style={{ fontSize: 8, color: colors.textSecondary }}>{selEmp.employmentType}</Text>
                        </View>
                        {selEmp.monthlyAllowance > 0 && (
                          <View style={[styles.pillBadge, badgeStyle("pending")]}>
                            <Text style={{ fontSize: 8, color: colors.gold }}>Allowance: {fmtCurrency(selEmp.monthlyAllowance, selEmp.country)}</Text>
                          </View>
                        )}
                        <View style={[styles.pillBadge, { backgroundColor: colors.bg2, borderColor: colors.border }]}>
                          <Text style={{ fontSize: 8, fontFamily: typography.fontMono, color: colors.textMuted }}>{selEmp.id}</Text>
                        </View>
                      </View>
                    </View>
                    {!isMobile && (
                      <View style={{ flexDirection: "row", gap: 6 }}>
                        <TouchableOpacity onPress={openEdit} style={styles.actionBtnSec}>
                          <Text style={styles.actionBtnSecText}>✏️ Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => toggleStatus(selEmp.id)} style={styles.actionBtnSec}>
                          <Text style={styles.actionBtnSecText}>{selEmp.status === "active" ? "Deactivate" : "Activate"}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setModal("delete")} style={styles.actionBtnRuby}>
                          <Text style={styles.actionBtnRubyText}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>

                  {/* Actions row for mobile stacked layout */}
                  {isMobile && (
                    <View style={{ flexDirection: "row", gap: 6, marginBottom: spacing.base }}>
                      <TouchableOpacity onPress={openEdit} style={[styles.actionBtnSec, { flex: 1 }]}>
                        <Text style={styles.actionBtnSecText}>✏️ Edit Profile</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => toggleStatus(selEmp.id)} style={[styles.actionBtnSec, { flex: 1.5 }]}>
                        <Text style={styles.actionBtnSecText}>{selEmp.status === "active" ? "Deactivate" : "Activate"}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setModal("delete")} style={[styles.actionBtnRuby, { flex: 0.5 }]}>
                        <Text style={styles.actionBtnRubyText}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Details view Tab navigation */}
                  <View style={styles.detailTabContainer}>
                    {[
                      ["overview", "Overview"],
                      ["personal", "Personal"],
                      ["employment", "Employment"],
                      ["salary", "Salary & ERP"]
                    ].map(([id, label]) => {
                      const isActive = tab === id;
                      return (
                        <TouchableOpacity
                          key={id}
                          activeOpacity={0.7}
                          onPress={() => setTab(id as TabType)}
                          style={[styles.detailTab, isActive ? styles.detailTabActive : null]}
                        >
                          <Text style={{ fontSize: 12, fontWeight: "800", color: isActive ? colors.gold : colors.textMuted }}>
                            {label}
                          </Text>
                          {isActive && <View style={styles.detailTabIndicator} />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Lazy rendered tab contents */}
                <ScrollView style={{ flex: 1, padding: spacing.loose }}>
                  {tab === "overview" && renderOverview(selEmp)}
                  {tab === "personal" && renderPersonal(selEmp)}
                  {tab === "employment" && renderEmployment(selEmp)}
                  {tab === "salary" && <SalaryTab
                    emp={selEmp}
                    styles={styles}
                    colors={colors}
                    spacing={spacing}
                    isMobile={isMobile}
                    badgeStyle={badgeStyle}
                    expandedIdx={expandedIdx}
                    setExpandedIdx={setExpandedIdx}
                    radiusSm={radiusSm}
                    radiusXs={radiusXs}
                  />}
                </ScrollView>
              </View>
            )}
          </View>
        )}
      </View>

      {/* ══════════════════════════════════════════════════════════
          CREATE / EDIT — WIZARD OVERLAY MODAL
      ══════════════════════════════════════════════════════════ */}
      {(modal === "create" || modal === "edit") && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setModal(null)}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalCard}>
              <View style={styles.modalCardHeader}>
                <View>
                  <Text style={styles.modalTitle}>{modal === "create" ? "👤 Register New Employee" : `✏️ Edit Profile`}</Text>
                  <Text style={styles.modalSub}>{modal === "create" ? "Complete all onboarding wizard steps" : `Modify record values`}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={{ fontSize: 11, fontWeight: "700", color: colors.gold }}>Step {wizardStep} of 7</Text>
                  <View style={{ width: 100, height: 4, backgroundColor: colors.bg2, borderRadius: 2, overflow: "hidden", marginTop: 4 }}>
                    <View style={{ width: `${Math.round((wizardStep / 7) * 100)}%`, height: "100%", backgroundColor: colors.gold }} />
                  </View>
                </View>
              </View>

              {/* Steps forms rendering */}
              {renderWizardForm()}

              <View style={styles.modalFooter}>
                <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
                  {Array.from({ length: 7 }, (_, idx) => (
                    <View key={idx} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: wizardStep === idx + 1 ? colors.gold : colors.border }} />
                  ))}
                </View>
                <TouchableOpacity onPress={() => setModal(null)} style={styles.actionBtnSec}>
                  <Text style={styles.actionBtnSecText}>Cancel</Text>
                </TouchableOpacity>
                {wizardStep > 1 && (
                  <TouchableOpacity onPress={() => setWizardStep(p => p - 1)} style={styles.actionBtnSec}>
                    <Text style={styles.actionBtnSecText}>◀ Back</Text>
                  </TouchableOpacity>
                )}
                {wizardStep < 7 ? (
                  <TouchableOpacity onPress={() => setWizardStep(p => p + 1)} style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>Next ▶</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={modal === "create" ? doCreate : doUpdate} style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>✓ Save & Commit</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ─── DELETE MODAL ─── */}
      {modal === "delete" && selEmp && (
        <Modal visible transparent animationType="fade" onRequestClose={() => setModal(null)}>
          <View style={styles.modalBackground}>
            <View style={[styles.modalCard, { maxWidth: 400 }]}>
              <View style={styles.modalCardHeader}>
                <Text style={styles.modalTitle}>Confirm Deletion</Text>
                <TouchableOpacity onPress={() => setModal(null)} style={{ padding: 4 }}><Text style={{ color: colors.textSecondary }}>✕</Text></TouchableOpacity>
              </View>
              <View style={{ padding: spacing.loose, gap: spacing.base }}>
                <Text style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.6 }}>
                  Are you absolutely sure you want to permanently delete <Text style={{ fontWeight: "700", color: colors.textPrimary }}>{fullName(selEmp)}</Text> ({selEmp.id}) from the registry?
                </Text>
                <Text style={{ fontSize: 11, color: colors.ruby, fontWeight: "700" }}>⚠️ This action is permanent and cannot be undone.</Text>
              </View>
              <View style={styles.modalFooter}>
                <TouchableOpacity onPress={() => setModal(null)} style={styles.actionBtnSec}>
                  <Text style={styles.actionBtnSecText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={doDelete} style={styles.actionBtnRuby}>
                  <Text style={styles.actionBtnRubyText}>🗑️ Yes, Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ─── PROCESS SALARY MODAL ─── */}
      {modal === "salary" && selEmp && (
        <Modal visible transparent animationType="slide" onRequestClose={() => setModal(null)}>
          <View style={styles.modalBackground}>
            <View style={[styles.modalCard, { maxWidth: 640 }]}>
              <View style={styles.modalCardHeader}>
                <View>
                  <Text style={styles.modalTitle}>💰 Process Monthly Salary</Text>
                  <Text style={styles.modalSub}>{fullName(selEmp)} · SG compliant formulas</Text>
                </View>
                <TouchableOpacity onPress={() => setModal(null)} style={{ padding: 4 }}><Text style={{ color: colors.textSecondary, fontSize: 16 }}>✕</Text></TouchableOpacity>
              </View>
              {renderSalaryForm()}
              <View style={styles.modalFooter}>
                <TouchableOpacity onPress={() => setModal(null)} style={styles.actionBtnSec}>
                  <Text style={styles.actionBtnSecText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={processSalary} style={styles.actionBtn}>
                  <Text style={styles.actionBtnText}>✓ Process & Pay</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ─── ALLOWANCE / DEDUCTION DETAILS MODAL ─── */}
      {modal === "allowance" && selEmp && (() => {
        const latest = selEmp.salaryHistory?.at(-1);
        if (!latest) return null;
        return (
          <Modal visible transparent animationType="fade" onRequestClose={() => setModal(null)}>
            <View style={styles.modalBackground}>
              <View style={[styles.modalCard, { maxWidth: 460 }]}>
                <View style={styles.modalCardHeader}>
                  <Text style={styles.modalTitle}>🎁 Allowance & Deduction Summary</Text>
                  <TouchableOpacity onPress={() => setModal(null)} style={{ padding: 4 }}><Text style={{ color: colors.textSecondary }}>✕</Text></TouchableOpacity>
                </View>
                <ScrollView style={{ maxHeight: 400, padding: spacing.loose }} contentContainerStyle={{ gap: spacing.base }}>
                  <Text style={{ fontSize: 11, fontWeight: "800", color: colors.teal, textTransform: "uppercase" }}>Fixed Allowances (Pro-rated)</Text>
                  <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radiusSm, backgroundColor: colors.bg2, padding: spacing.base, gap: 4 }}>
                    {[
                      ["Monthly Allowance (Base)", fmtCurrency(selEmp.monthlyAllowance, selEmp.country)],
                      ["Days Worked This Month", `${latest.workingDays} days`],
                      ["Prorated Factor", `${latest.workingDays}/${latest.totalWorkdaysOfMonth}`],
                      ["Pro-rated Allowance (Paid)", fmtCurrency(latest.earningHeads.proratedAllowance, selEmp.country)]
                    ].map(([k, v]) => (
                      <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 2 }}>
                        <Text style={{ fontSize: 12, color: colors.textSecondary }}>{k}</Text>
                        <Text style={[styles.fieldValueMono, { color: colors.teal }]}>{v}</Text>
                      </View>
                    ))}
                  </View>
                  
                  <Text style={{ fontSize: 11, fontWeight: "800", color: colors.ruby, textTransform: "uppercase", marginTop: spacing.tight }}>Fixed Deductions (Pro-rated)</Text>
                  <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radiusSm, backgroundColor: colors.bg2, padding: spacing.base, gap: 4 }}>
                    {[
                      ["Housing Deduction (Base)", fmtCurrency(selEmp.housingDeduction, selEmp.country)],
                      ["Pro-rated Housing (Deducted)", fmtCurrency(latest.deductionHeads.proratedHousingDeduction, selEmp.country)],
                      ["Other Deduction (Base)", fmtCurrency(selEmp.otherDeduction, selEmp.country)],
                      ["Pro-rated Other (Deducted)", fmtCurrency(latest.deductionHeads.proratedOtherDeduction, selEmp.country)]
                    ].map(([k, v]) => (
                      <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 2 }}>
                        <Text style={{ fontSize: 12, color: colors.textSecondary }}>{k}</Text>
                        <Text style={[styles.fieldValueMono, { color: colors.ruby }]}>{v}</Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
                <View style={styles.modalFooter}>
                  <TouchableOpacity onPress={() => setModal(null)} style={styles.actionBtnSec}>
                    <Text style={styles.actionBtnSecText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setModal("salary")} style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>💵 Adjust Payroll</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        );
      })()}
    </View>
  );
}