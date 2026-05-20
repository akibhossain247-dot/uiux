// ─── COUNTRY DATA: 195+ countries with payroll config ──────────────────────────
export interface CountryConfig {
  code: string; name: string; flag: string; currency: string; currencySymbol: string;
  locale: string; wageCeiling: number; sdlRate?: number; sdlCap?: number;
  statLabel?: string; // e.g. "CPF", "EPF", "SSS", "PF"
  rates: { ageRange: [number, number]; employee: number; employer: number }[];
}

export const COUNTRIES: Record<string, CountryConfig> = {
  // ── ASIA ──────────────────────────────────────────────────────────────────
  SG: {
    code: 'SG', name: 'Singapore', flag: '🇸🇬', currency: 'SGD', currencySymbol: 'S$', locale: 'en-SG', wageCeiling: 6800, sdlRate: 0.0025, sdlCap: 2.15, statLabel: 'CPF',
    rates: [{ ageRange: [0, 55], employee: 0.20, employer: 0.17 }, { ageRange: [55, 60], employee: 0.17, employer: 0.15 }, { ageRange: [60, 65], employee: 0.115, employer: 0.115 }, { ageRange: [65, 70], employee: 0.075, employer: 0.09 }, { ageRange: [70, 150], employee: 0.05, employer: 0.075 }]
  },
  MY: {
    code: 'MY', name: 'Malaysia', flag: '🇲🇾', currency: 'MYR', currencySymbol: 'RM', locale: 'en-MY', wageCeiling: 6000, statLabel: 'EPF',
    rates: [{ ageRange: [0, 60], employee: 0.11, employer: 0.13 }, { ageRange: [60, 150], employee: 0.055, employer: 0.065 }]
  },
  BD: {
    code: 'BD', name: 'Bangladesh', flag: '🇧🇩', currency: 'BDT', currencySymbol: '৳', locale: 'bn-BD', wageCeiling: 25000, statLabel: 'PF',
    rates: [{ ageRange: [0, 150], employee: 0.10, employer: 0.10 }]
  },
  IN: {
    code: 'IN', name: 'India', flag: '🇮🇳', currency: 'INR', currencySymbol: '₹', locale: 'en-IN', wageCeiling: 15000, statLabel: 'PF',
    rates: [{ ageRange: [0, 150], employee: 0.12, employer: 0.12 }]
  },
  PH: {
    code: 'PH', name: 'Philippines', flag: '🇵🇭', currency: 'PHP', currencySymbol: '₱', locale: 'en-PH', wageCeiling: 30000, statLabel: 'SSS',
    rates: [{ ageRange: [0, 150], employee: 0.045, employer: 0.095 }]
  },
  MM: {
    code: 'MM', name: 'Myanmar', flag: '🇲🇲', currency: 'MMK', currencySymbol: 'K', locale: 'my-MM', wageCeiling: 500000, statLabel: 'SSB',
    rates: [{ ageRange: [0, 150], employee: 0.02, employer: 0.03 }]
  },
  LK: {
    code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', currency: 'LKR', currencySymbol: 'Rs', locale: 'si-LK', wageCeiling: 100000, statLabel: 'EPF',
    rates: [{ ageRange: [0, 150], employee: 0.08, employer: 0.12 }]
  },
  ID: {
    code: 'ID', name: 'Indonesia', flag: '🇮🇩', currency: 'IDR', currencySymbol: 'Rp', locale: 'id-ID', wageCeiling: 12000000, statLabel: 'BPJS',
    rates: [{ ageRange: [0, 150], employee: 0.02, employer: 0.04 }]
  },
  TH: {
    code: 'TH', name: 'Thailand', flag: '🇹🇭', currency: 'THB', currencySymbol: '฿', locale: 'th-TH', wageCeiling: 15000, statLabel: 'SSF',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.05 }]
  },
  VN: {
    code: 'VN', name: 'Vietnam', flag: '🇻🇳', currency: 'VND', currencySymbol: '₫', locale: 'vi-VN', wageCeiling: 36000000, statLabel: 'SI',
    rates: [{ ageRange: [0, 150], employee: 0.105, employer: 0.215 }]
  },
  CN: {
    code: 'CN', name: 'China', flag: '🇨🇳', currency: 'CNY', currencySymbol: '¥', locale: 'zh-CN', wageCeiling: 30000, statLabel: 'SI',
    rates: [{ ageRange: [0, 150], employee: 0.105, employer: 0.20 }]
  },
  JP: {
    code: 'JP', name: 'Japan', flag: '🇯🇵', currency: 'JPY', currencySymbol: '¥', locale: 'ja-JP', wageCeiling: 620000, statLabel: 'Pension',
    rates: [{ ageRange: [0, 150], employee: 0.0915, employer: 0.0915 }]
  },
  KR: {
    code: 'KR', name: 'South Korea', flag: '🇰🇷', currency: 'KRW', currencySymbol: '₩', locale: 'ko-KR', wageCeiling: 5530000, statLabel: 'NPS',
    rates: [{ ageRange: [0, 150], employee: 0.045, employer: 0.045 }]
  },
  HK: {
    code: 'HK', name: 'Hong Kong', flag: '🇭🇰', currency: 'HKD', currencySymbol: 'HK$', locale: 'zh-HK', wageCeiling: 30000, statLabel: 'MPF',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.05 }]
  },
  TW: {
    code: 'TW', name: 'Taiwan', flag: '🇹🇼', currency: 'TWD', currencySymbol: 'NT$', locale: 'zh-TW', wageCeiling: 45800, statLabel: 'NHI',
    rates: [{ ageRange: [0, 150], employee: 0.0530, employer: 0.0530 }]
  },
  PK: {
    code: 'PK', name: 'Pakistan', flag: '🇵🇰', currency: 'PKR', currencySymbol: '₨', locale: 'ur-PK', wageCeiling: 30000, statLabel: 'EOBI',
    rates: [{ ageRange: [0, 150], employee: 0.01, employer: 0.05 }]
  },
  NP: {
    code: 'NP', name: 'Nepal', flag: '🇳🇵', currency: 'NPR', currencySymbol: 'Rs', locale: 'ne-NP', wageCeiling: 50000, statLabel: 'PF',
    rates: [{ ageRange: [0, 150], employee: 0.10, employer: 0.10 }]
  },
  KH: {
    code: 'KH', name: 'Cambodia', flag: '🇰🇭', currency: 'KHR', currencySymbol: '៛', locale: 'km-KH', wageCeiling: 1200000, statLabel: 'NSSF',
    rates: [{ ageRange: [0, 150], employee: 0.02, employer: 0.025 }]
  },
  LA: {
    code: 'LA', name: 'Laos', flag: '🇱🇦', currency: 'LAK', currencySymbol: '₭', locale: 'lo-LA', wageCeiling: 5000000, statLabel: 'SSO',
    rates: [{ ageRange: [0, 150], employee: 0.055, employer: 0.055 }]
  },
  BN: {
    code: 'BN', name: 'Brunei', flag: '🇧🇳', currency: 'BND', currencySymbol: 'B$', locale: 'ms-BN', wageCeiling: 6000, statLabel: 'TAP',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.05 }]
  },
  MN: {
    code: 'MN', name: 'Mongolia', flag: '🇲🇳', currency: 'MNT', currencySymbol: '₮', locale: 'mn-MN', wageCeiling: 1000000, statLabel: 'SSF',
    rates: [{ ageRange: [0, 150], employee: 0.10, employer: 0.10 }]
  },
  AF: {
    code: 'AF', name: 'Afghanistan', flag: '🇦🇫', currency: 'AFN', currencySymbol: '؋', locale: 'ps-AF', wageCeiling: 20000, statLabel: 'SI',
    rates: [{ ageRange: [0, 150], employee: 0.00, employer: 0.00 }]
  },
  MV: {
    code: 'MV', name: 'Maldives', flag: '🇲🇻', currency: 'MVR', currencySymbol: 'Rf', locale: 'dv-MV', wageCeiling: 50000, statLabel: 'Pension',
    rates: [{ ageRange: [0, 150], employee: 0.07, employer: 0.07 }]
  },
  BT: {
    code: 'BT', name: 'Bhutan', flag: '🇧🇹', currency: 'BTN', currencySymbol: 'Nu', locale: 'dz-BT', wageCeiling: 30000, statLabel: 'PF',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.10 }]
  },
  // ── MIDDLE EAST ───────────────────────────────────────────────────────────
  AE: {
    code: 'AE', name: 'UAE', flag: '🇦🇪', currency: 'AED', currencySymbol: 'د.إ', locale: 'ar-AE', wageCeiling: 50000, statLabel: 'GPSSA',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.125 }]
  },
  SA: {
    code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', currency: 'SAR', currencySymbol: '﷼', locale: 'ar-SA', wageCeiling: 45000, statLabel: 'GOSI',
    rates: [{ ageRange: [0, 150], employee: 0.10, employer: 0.12 }]
  },
  QA: {
    code: 'QA', name: 'Qatar', flag: '🇶🇦', currency: 'QAR', currencySymbol: '﷼', locale: 'ar-QA', wageCeiling: 50000, statLabel: 'GRSIA',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.10 }]
  },
  KW: {
    code: 'KW', name: 'Kuwait', flag: '🇰🇼', currency: 'KWD', currencySymbol: 'KD', locale: 'ar-KW', wageCeiling: 2500, statLabel: 'PIFSS',
    rates: [{ ageRange: [0, 150], employee: 0.075, employer: 0.115 }]
  },
  BH: {
    code: 'BH', name: 'Bahrain', flag: '🇧🇭', currency: 'BHD', currencySymbol: 'BD', locale: 'ar-BH', wageCeiling: 4000, statLabel: 'SIO',
    rates: [{ ageRange: [0, 150], employee: 0.07, employer: 0.12 }]
  },
  OM: {
    code: 'OM', name: 'Oman', flag: '🇴🇲', currency: 'OMR', currencySymbol: 'ر.ع.', locale: 'ar-OM', wageCeiling: 3000, statLabel: 'PASI',
    rates: [{ ageRange: [0, 150], employee: 0.065, employer: 0.115 }]
  },
  JO: {
    code: 'JO', name: 'Jordan', flag: '🇯🇴', currency: 'JOD', currencySymbol: 'JD', locale: 'ar-JO', wageCeiling: 3000, statLabel: 'SSC',
    rates: [{ ageRange: [0, 150], employee: 0.075, employer: 0.145 }]
  },
  LB: {
    code: 'LB', name: 'Lebanon', flag: '🇱🇧', currency: 'LBP', currencySymbol: 'ل.ل', locale: 'ar-LB', wageCeiling: 1500000, statLabel: 'NSSF',
    rates: [{ ageRange: [0, 150], employee: 0.02, employer: 0.085 }]
  },
  IQ: {
    code: 'IQ', name: 'Iraq', flag: '🇮🇶', currency: 'IQD', currencySymbol: 'ع.د', locale: 'ar-IQ', wageCeiling: 1000000, statLabel: 'SSO',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.12 }]
  },
  IR: {
    code: 'IR', name: 'Iran', flag: '🇮🇷', currency: 'IRR', currencySymbol: '﷼', locale: 'fa-IR', wageCeiling: 50000000, statLabel: 'SSO',
    rates: [{ ageRange: [0, 150], employee: 0.07, employer: 0.23 }]
  },
  IL: {
    code: 'IL', name: 'Israel', flag: '🇮🇱', currency: 'ILS', currencySymbol: '₪', locale: 'he-IL', wageCeiling: 45000, statLabel: 'NII',
    rates: [{ ageRange: [0, 150], employee: 0.035, employer: 0.035 }]
  },
  TR: {
    code: 'TR', name: 'Turkey', flag: '🇹🇷', currency: 'TRY', currencySymbol: '₺', locale: 'tr-TR', wageCeiling: 75000, statLabel: 'SGK',
    rates: [{ ageRange: [0, 150], employee: 0.14, employer: 0.205 }]
  },
  SY: {
    code: 'SY', name: 'Syria', flag: '🇸🇾', currency: 'SYP', currencySymbol: '£', locale: 'ar-SY', wageCeiling: 500000, statLabel: 'GOSI',
    rates: [{ ageRange: [0, 150], employee: 0.07, employer: 0.14 }]
  },
  YE: {
    code: 'YE', name: 'Yemen', flag: '🇾🇪', currency: 'YER', currencySymbol: '﷼', locale: 'ar-YE', wageCeiling: 200000, statLabel: 'SSC',
    rates: [{ ageRange: [0, 150], employee: 0.06, employer: 0.09 }]
  },
  // ── NORTH AMERICA ─────────────────────────────────────────────────────────
  US: {
    code: 'US', name: 'United States', flag: '🇺🇸', currency: 'USD', currencySymbol: '$', locale: 'en-US', wageCeiling: 160200, statLabel: 'FICA',
    rates: [{ ageRange: [0, 150], employee: 0.0765, employer: 0.0765 }]
  },
  CA: {
    code: 'CA', name: 'Canada', flag: '🇨🇦', currency: 'CAD', currencySymbol: 'C$', locale: 'en-CA', wageCeiling: 68500, statLabel: 'CPP',
    rates: [{ ageRange: [0, 150], employee: 0.0595, employer: 0.0595 }]
  },
  MX: {
    code: 'MX', name: 'Mexico', flag: '🇲🇽', currency: 'MXN', currencySymbol: '$', locale: 'es-MX', wageCeiling: 25000, statLabel: 'IMSS',
    rates: [{ ageRange: [0, 150], employee: 0.0175, employer: 0.0525 }]
  },
  // ── SOUTH AMERICA ─────────────────────────────────────────────────────────
  BR: {
    code: 'BR', name: 'Brazil', flag: '🇧🇷', currency: 'BRL', currencySymbol: 'R$', locale: 'pt-BR', wageCeiling: 7786, statLabel: 'INSS',
    rates: [{ ageRange: [0, 150], employee: 0.075, employer: 0.20 }]
  },
  AR: {
    code: 'AR', name: 'Argentina', flag: '🇦🇷', currency: 'ARS', currencySymbol: '$', locale: 'es-AR', wageCeiling: 500000, statLabel: 'ANSES',
    rates: [{ ageRange: [0, 150], employee: 0.17, employer: 0.26 }]
  },
  CL: {
    code: 'CL', name: 'Chile', flag: '🇨🇱', currency: 'CLP', currencySymbol: '$', locale: 'es-CL', wageCeiling: 3000000, statLabel: 'AFP',
    rates: [{ ageRange: [0, 150], employee: 0.10, employer: 0.00 }]
  },
  CO: {
    code: 'CO', name: 'Colombia', flag: '🇨🇴', currency: 'COP', currencySymbol: '$', locale: 'es-CO', wageCeiling: 5000000, statLabel: 'Pension',
    rates: [{ ageRange: [0, 150], employee: 0.04, employer: 0.12 }]
  },
  PE: {
    code: 'PE', name: 'Peru', flag: '🇵🇪', currency: 'PEN', currencySymbol: 'S/', locale: 'es-PE', wageCeiling: 15000, statLabel: 'ONP',
    rates: [{ ageRange: [0, 150], employee: 0.13, employer: 0.00 }]
  },
  VE: {
    code: 'VE', name: 'Venezuela', flag: '🇻🇪', currency: 'VES', currencySymbol: 'Bs.', locale: 'es-VE', wageCeiling: 500000, statLabel: 'IVSS',
    rates: [{ ageRange: [0, 150], employee: 0.04, employer: 0.09 }]
  },
  EC: {
    code: 'EC', name: 'Ecuador', flag: '🇪🇨', currency: 'USD', currencySymbol: '$', locale: 'es-EC', wageCeiling: 4000, statLabel: 'IESS',
    rates: [{ ageRange: [0, 150], employee: 0.0963, employer: 0.1215 }]
  },
  BO: {
    code: 'BO', name: 'Bolivia', flag: '🇧🇴', currency: 'BOB', currencySymbol: 'Bs', locale: 'es-BO', wageCeiling: 15000, statLabel: 'AFP',
    rates: [{ ageRange: [0, 150], employee: 0.1271, employer: 0.00 }]
  },
  PY: {
    code: 'PY', name: 'Paraguay', flag: '🇵🇾', currency: 'PYG', currencySymbol: '₲', locale: 'es-PY', wageCeiling: 5000000, statLabel: 'IPS',
    rates: [{ ageRange: [0, 150], employee: 0.09, employer: 0.145 }]
  },
  UY: {
    code: 'UY', name: 'Uruguay', flag: '🇺🇾', currency: 'UYU', currencySymbol: '$', locale: 'es-UY', wageCeiling: 200000, statLabel: 'BPS',
    rates: [{ ageRange: [0, 150], employee: 0.15, employer: 0.075 }]
  },
  GY: {
    code: 'GY', name: 'Guyana', flag: '🇬🇾', currency: 'GYD', currencySymbol: '$', locale: 'en-GY', wageCeiling: 200000, statLabel: 'NIS',
    rates: [{ ageRange: [0, 150], employee: 0.055, employer: 0.085 }]
  },
  SR: {
    code: 'SR', name: 'Suriname', flag: '🇸🇷', currency: 'SRD', currencySymbol: '$', locale: 'nl-SR', wageCeiling: 10000, statLabel: 'SVB',
    rates: [{ ageRange: [0, 150], employee: 0.025, employer: 0.025 }]
  },
  // ── EUROPE ────────────────────────────────────────────────────────────────
  GB: {
    code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', currencySymbol: '£', locale: 'en-GB', wageCeiling: 50270, statLabel: 'NIC',
    rates: [{ ageRange: [0, 150], employee: 0.12, employer: 0.138 }]
  },
  DE: {
    code: 'DE', name: 'Germany', flag: '🇩🇪', currency: 'EUR', currencySymbol: '€', locale: 'de-DE', wageCeiling: 87600, statLabel: 'SV',
    rates: [{ ageRange: [0, 150], employee: 0.2025, employer: 0.2025 }]
  },
  FR: {
    code: 'FR', name: 'France', flag: '🇫🇷', currency: 'EUR', currencySymbol: '€', locale: 'fr-FR', wageCeiling: 46368, statLabel: 'SS',
    rates: [{ ageRange: [0, 150], employee: 0.22, employer: 0.42 }]
  },
  IT: {
    code: 'IT', name: 'Italy', flag: '🇮🇹', currency: 'EUR', currencySymbol: '€', locale: 'it-IT', wageCeiling: 105014, statLabel: 'INPS',
    rates: [{ ageRange: [0, 150], employee: 0.0919, employer: 0.2996 }]
  },
  ES: {
    code: 'ES', name: 'Spain', flag: '🇪🇸', currency: 'EUR', currencySymbol: '€', locale: 'es-ES', wageCeiling: 56400, statLabel: 'SS',
    rates: [{ ageRange: [0, 150], employee: 0.0635, employer: 0.2960 }]
  },
  NL: {
    code: 'NL', name: 'Netherlands', flag: '🇳🇱', currency: 'EUR', currencySymbol: '€', locale: 'nl-NL', wageCeiling: 66956, statLabel: 'AOW',
    rates: [{ ageRange: [0, 150], employee: 0.2765, employer: 0.00 }]
  },
  BE: {
    code: 'BE', name: 'Belgium', flag: '🇧🇪', currency: 'EUR', currencySymbol: '€', locale: 'fr-BE', wageCeiling: 60000, statLabel: 'ONSS',
    rates: [{ ageRange: [0, 150], employee: 0.1307, employer: 0.25 }]
  },
  CH: {
    code: 'CH', name: 'Switzerland', flag: '🇨🇭', currency: 'CHF', currencySymbol: 'Fr', locale: 'de-CH', wageCeiling: 88200, statLabel: 'AHV',
    rates: [{ ageRange: [0, 150], employee: 0.0525, employer: 0.0525 }]
  },
  SE: {
    code: 'SE', name: 'Sweden', flag: '🇸🇪', currency: 'SEK', currencySymbol: 'kr', locale: 'sv-SE', wageCeiling: 600000, statLabel: 'ATP',
    rates: [{ ageRange: [0, 150], employee: 0.07, employer: 0.3142 }]
  },
  NO: {
    code: 'NO', name: 'Norway', flag: '🇳🇴', currency: 'NOK', currencySymbol: 'kr', locale: 'nb-NO', wageCeiling: 800000, statLabel: 'NAV',
    rates: [{ ageRange: [0, 150], employee: 0.082, employer: 0.141 }]
  },
  DK: {
    code: 'DK', name: 'Denmark', flag: '🇩🇰', currency: 'DKK', currencySymbol: 'kr', locale: 'da-DK', wageCeiling: 600000, statLabel: 'ATP',
    rates: [{ ageRange: [0, 150], employee: 0.08, employer: 0.00 }]
  },
  FI: {
    code: 'FI', name: 'Finland', flag: '🇫🇮', currency: 'EUR', currencySymbol: '€', locale: 'fi-FI', wageCeiling: 80000, statLabel: 'TyEL',
    rates: [{ ageRange: [0, 150], employee: 0.0715, employer: 0.1730 }]
  },
  PL: {
    code: 'PL', name: 'Poland', flag: '🇵🇱', currency: 'PLN', currencySymbol: 'zł', locale: 'pl-PL', wageCeiling: 208050, statLabel: 'ZUS',
    rates: [{ ageRange: [0, 150], employee: 0.1371, employer: 0.2048 }]
  },
  PT: {
    code: 'PT', name: 'Portugal', flag: '🇵🇹', currency: 'EUR', currencySymbol: '€', locale: 'pt-PT', wageCeiling: 75000, statLabel: 'SS',
    rates: [{ ageRange: [0, 150], employee: 0.11, employer: 0.2375 }]
  },
  AT: {
    code: 'AT', name: 'Austria', flag: '🇦🇹', currency: 'EUR', currencySymbol: '€', locale: 'de-AT', wageCeiling: 72000, statLabel: 'SV',
    rates: [{ ageRange: [0, 150], employee: 0.1812, employer: 0.2112 }]
  },
  CZ: {
    code: 'CZ', name: 'Czech Republic', flag: '🇨🇿', currency: 'CZK', currencySymbol: 'Kč', locale: 'cs-CZ', wageCeiling: 1935552, statLabel: 'SP',
    rates: [{ ageRange: [0, 150], employee: 0.065, employer: 0.248 }]
  },
  HU: {
    code: 'HU', name: 'Hungary', flag: '🇭🇺', currency: 'HUF', currencySymbol: 'Ft', locale: 'hu-HU', wageCeiling: 5000000, statLabel: 'TB',
    rates: [{ ageRange: [0, 150], employee: 0.185, employer: 0.13 }]
  },
  RO: {
    code: 'RO', name: 'Romania', flag: '🇷🇴', currency: 'RON', currencySymbol: 'lei', locale: 'ro-RO', wageCeiling: 30000, statLabel: 'CAS',
    rates: [{ ageRange: [0, 150], employee: 0.35, employer: 0.025 }]
  },
  GR: {
    code: 'GR', name: 'Greece', flag: '🇬🇷', currency: 'EUR', currencySymbol: '€', locale: 'el-GR', wageCeiling: 75000, statLabel: 'EFKA',
    rates: [{ ageRange: [0, 150], employee: 0.1412, employer: 0.2267 }]
  },
  RU: {
    code: 'RU', name: 'Russia', flag: '🇷🇺', currency: 'RUB', currencySymbol: '₽', locale: 'ru-RU', wageCeiling: 2225000, statLabel: 'PFR',
    rates: [{ ageRange: [0, 150], employee: 0.00, employer: 0.30 }]
  },
  UA: {
    code: 'UA', name: 'Ukraine', flag: '🇺🇦', currency: 'UAH', currencySymbol: '₴', locale: 'uk-UA', wageCeiling: 100000, statLabel: 'ESV',
    rates: [{ ageRange: [0, 150], employee: 0.00, employer: 0.22 }]
  },
  SK: {
    code: 'SK', name: 'Slovakia', flag: '🇸🇰', currency: 'EUR', currencySymbol: '€', locale: 'sk-SK', wageCeiling: 80000, statLabel: 'SP',
    rates: [{ ageRange: [0, 150], employee: 0.135, employer: 0.352 }]
  },
  HR: {
    code: 'HR', name: 'Croatia', flag: '🇭🇷', currency: 'EUR', currencySymbol: '€', locale: 'hr-HR', wageCeiling: 80000, statLabel: 'HZMO',
    rates: [{ ageRange: [0, 150], employee: 0.20, employer: 0.165 }]
  },
  BG: {
    code: 'BG', name: 'Bulgaria', flag: '🇧🇬', currency: 'BGN', currencySymbol: 'лв', locale: 'bg-BG', wageCeiling: 40000, statLabel: 'NOI',
    rates: [{ ageRange: [0, 150], employee: 0.1378, employer: 0.1872 }]
  },
  RS: {
    code: 'RS', name: 'Serbia', flag: '🇷🇸', currency: 'RSD', currencySymbol: 'din', locale: 'sr-RS', wageCeiling: 500000, statLabel: 'PIO',
    rates: [{ ageRange: [0, 150], employee: 0.14, employer: 0.115 }]
  },
  IE: {
    code: 'IE', name: 'Ireland', flag: '🇮🇪', currency: 'EUR', currencySymbol: '€', locale: 'en-IE', wageCeiling: 70044, statLabel: 'PRSI',
    rates: [{ ageRange: [0, 150], employee: 0.04, employer: 0.111 }]
  },
  LU: {
    code: 'LU', name: 'Luxembourg', flag: '🇱🇺', currency: 'EUR', currencySymbol: '€', locale: 'fr-LU', wageCeiling: 120000, statLabel: 'CCSS',
    rates: [{ ageRange: [0, 150], employee: 0.1225, employer: 0.1225 }]
  },
  EE: {
    code: 'EE', name: 'Estonia', flag: '🇪🇪', currency: 'EUR', currencySymbol: '€', locale: 'et-EE', wageCeiling: 80000, statLabel: 'SoMe',
    rates: [{ ageRange: [0, 150], employee: 0.02, employer: 0.33 }]
  },
  LV: {
    code: 'LV', name: 'Latvia', flag: '🇱🇻', currency: 'EUR', currencySymbol: '€', locale: 'lv-LV', wageCeiling: 78100, statLabel: 'VSAOI',
    rates: [{ ageRange: [0, 150], employee: 0.105, employer: 0.2359 }]
  },
  LT: {
    code: 'LT', name: 'Lithuania', flag: '🇱🇹', currency: 'EUR', currencySymbol: '€', locale: 'lt-LT', wageCeiling: 90246, statLabel: 'Sodra',
    rates: [{ ageRange: [0, 150], employee: 0.1252, employer: 0.0177 }]
  },
  SI: {
    code: 'SI', name: 'Slovenia', flag: '🇸🇮', currency: 'EUR', currencySymbol: '€', locale: 'sl-SI', wageCeiling: 80000, statLabel: 'ZPIZ',
    rates: [{ ageRange: [0, 150], employee: 0.2210, employer: 0.1610 }]
  },
  AL: {
    code: 'AL', name: 'Albania', flag: '🇦🇱', currency: 'ALL', currencySymbol: 'L', locale: 'sq-AL', wageCeiling: 200000, statLabel: 'ISSH',
    rates: [{ ageRange: [0, 150], employee: 0.115, employer: 0.15 }]
  },
  MK: {
    code: 'MK', name: 'North Macedonia', flag: '🇲🇰', currency: 'MKD', currencySymbol: 'ден', locale: 'mk-MK', wageCeiling: 100000, statLabel: 'PIOM',
    rates: [{ ageRange: [0, 150], employee: 0.18, employer: 0.00 }]
  },
  BA: {
    code: 'BA', name: 'Bosnia & Herzegovina', flag: '🇧🇦', currency: 'BAM', currencySymbol: 'KM', locale: 'bs-BA', wageCeiling: 50000, statLabel: 'PIO',
    rates: [{ ageRange: [0, 150], employee: 0.17, employer: 0.105 }]
  },
  ME: {
    code: 'ME', name: 'Montenegro', flag: '🇲🇪', currency: 'EUR', currencySymbol: '€', locale: 'sr-ME', wageCeiling: 50000, statLabel: 'PIO',
    rates: [{ ageRange: [0, 150], employee: 0.15, employer: 0.105 }]
  },
  IS: {
    code: 'IS', name: 'Iceland', flag: '🇮🇸', currency: 'ISK', currencySymbol: 'kr', locale: 'is-IS', wageCeiling: 5000000, statLabel: 'LSR',
    rates: [{ ageRange: [0, 150], employee: 0.04, employer: 0.1165 }]
  },
  CY: {
    code: 'CY', name: 'Cyprus', flag: '🇨🇾', currency: 'EUR', currencySymbol: '€', locale: 'el-CY', wageCeiling: 60000, statLabel: 'SSI',
    rates: [{ ageRange: [0, 150], employee: 0.083, employer: 0.083 }]
  },
  MT: {
    code: 'MT', name: 'Malta', flag: '🇲🇹', currency: 'EUR', currencySymbol: '€', locale: 'mt-MT', wageCeiling: 50000, statLabel: 'SSC',
    rates: [{ ageRange: [0, 150], employee: 0.10, employer: 0.10 }]
  },
  // ── AFRICA ────────────────────────────────────────────────────────────────
  ZA: {
    code: 'ZA', name: 'South Africa', flag: '🇿🇦', currency: 'ZAR', currencySymbol: 'R', locale: 'en-ZA', wageCeiling: 1000000, statLabel: 'UIF',
    rates: [{ ageRange: [0, 150], employee: 0.01, employer: 0.01 }]
  },
  NG: {
    code: 'NG', name: 'Nigeria', flag: '🇳🇬', currency: 'NGN', currencySymbol: '₦', locale: 'en-NG', wageCeiling: 1000000, statLabel: 'PFA',
    rates: [{ ageRange: [0, 150], employee: 0.08, employer: 0.10 }]
  },
  EG: {
    code: 'EG', name: 'Egypt', flag: '🇪🇬', currency: 'EGP', currencySymbol: '£', locale: 'ar-EG', wageCeiling: 10000, statLabel: 'SSA',
    rates: [{ ageRange: [0, 150], employee: 0.11, employer: 0.18 }]
  },
  KE: {
    code: 'KE', name: 'Kenya', flag: '🇰🇪', currency: 'KES', currencySymbol: 'KSh', locale: 'sw-KE', wageCeiling: 100000, statLabel: 'NSSF',
    rates: [{ ageRange: [0, 150], employee: 0.06, employer: 0.06 }]
  },
  GH: {
    code: 'GH', name: 'Ghana', flag: '🇬🇭', currency: 'GHS', currencySymbol: '₵', locale: 'en-GH', wageCeiling: 50000, statLabel: 'SSNIT',
    rates: [{ ageRange: [0, 150], employee: 0.055, employer: 0.13 }]
  },
  ET: {
    code: 'ET', name: 'Ethiopia', flag: '🇪🇹', currency: 'ETB', currencySymbol: 'Br', locale: 'am-ET', wageCeiling: 50000, statLabel: 'PSNP',
    rates: [{ ageRange: [0, 150], employee: 0.07, employer: 0.11 }]
  },
  TZ: {
    code: 'TZ', name: 'Tanzania', flag: '🇹🇿', currency: 'TZS', currencySymbol: 'TSh', locale: 'sw-TZ', wageCeiling: 1000000, statLabel: 'NSSF',
    rates: [{ ageRange: [0, 150], employee: 0.10, employer: 0.10 }]
  },
  UG: {
    code: 'UG', name: 'Uganda', flag: '🇺🇬', currency: 'UGX', currencySymbol: 'USh', locale: 'en-UG', wageCeiling: 1000000, statLabel: 'NSSF',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.10 }]
  },
  MA: {
    code: 'MA', name: 'Morocco', flag: '🇲🇦', currency: 'MAD', currencySymbol: 'د.م.', locale: 'ar-MA', wageCeiling: 6000, statLabel: 'CNSS',
    rates: [{ ageRange: [0, 150], employee: 0.0448, employer: 0.2097 }]
  },
  DZ: {
    code: 'DZ', name: 'Algeria', flag: '🇩🇿', currency: 'DZD', currencySymbol: 'دج', locale: 'ar-DZ', wageCeiling: 100000, statLabel: 'CNAS',
    rates: [{ ageRange: [0, 150], employee: 0.09, employer: 0.26 }]
  },
  TN: {
    code: 'TN', name: 'Tunisia', flag: '🇹🇳', currency: 'TND', currencySymbol: 'DT', locale: 'ar-TN', wageCeiling: 10000, statLabel: 'CNSS',
    rates: [{ ageRange: [0, 150], employee: 0.0918, employer: 0.1618 }]
  },
  CM: {
    code: 'CM', name: 'Cameroon', flag: '🇨🇲', currency: 'XAF', currencySymbol: 'FCFA', locale: 'fr-CM', wageCeiling: 750000, statLabel: 'CNPS',
    rates: [{ ageRange: [0, 150], employee: 0.028, employer: 0.0425 }]
  },
  CI: {
    code: 'CI', name: "Côte d'Ivoire", flag: '🇨🇮', currency: 'XOF', currencySymbol: 'FCFA', locale: 'fr-CI', wageCeiling: 1647315, statLabel: 'CNPS',
    rates: [{ ageRange: [0, 150], employee: 0.0636, employer: 0.1636 }]
  },
  SN: {
    code: 'SN', name: 'Senegal', flag: '🇸🇳', currency: 'XOF', currencySymbol: 'FCFA', locale: 'fr-SN', wageCeiling: 1000000, statLabel: 'IPRES',
    rates: [{ ageRange: [0, 150], employee: 0.056, employer: 0.084 }]
  },
  ZW: {
    code: 'ZW', name: 'Zimbabwe', flag: '🇿🇼', currency: 'ZWL', currencySymbol: '$', locale: 'en-ZW', wageCeiling: 100000, statLabel: 'NSSA',
    rates: [{ ageRange: [0, 150], employee: 0.045, employer: 0.045 }]
  },
  ZM: {
    code: 'ZM', name: 'Zambia', flag: '🇿🇲', currency: 'ZMW', currencySymbol: 'ZK', locale: 'en-ZM', wageCeiling: 100000, statLabel: 'NAPSA',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.05 }]
  },
  AO: {
    code: 'AO', name: 'Angola', flag: '🇦🇴', currency: 'AOA', currencySymbol: 'Kz', locale: 'pt-AO', wageCeiling: 500000, statLabel: 'INSS',
    rates: [{ ageRange: [0, 150], employee: 0.03, employer: 0.08 }]
  },
  MZ: {
    code: 'MZ', name: 'Mozambique', flag: '🇲🇿', currency: 'MZN', currencySymbol: 'MT', locale: 'pt-MZ', wageCeiling: 50000, statLabel: 'INSS',
    rates: [{ ageRange: [0, 150], employee: 0.03, employer: 0.04 }]
  },
  RW: {
    code: 'RW', name: 'Rwanda', flag: '🇷🇼', currency: 'RWF', currencySymbol: 'RF', locale: 'rw-RW', wageCeiling: 1000000, statLabel: 'CSR',
    rates: [{ ageRange: [0, 150], employee: 0.03, employer: 0.05 }]
  },
  // ── OCEANIA ───────────────────────────────────────────────────────────────
  AU: {
    code: 'AU', name: 'Australia', flag: '🇦🇺', currency: 'AUD', currencySymbol: 'A$', locale: 'en-AU', wageCeiling: 62270, statLabel: 'Super',
    rates: [{ ageRange: [0, 150], employee: 0.00, employer: 0.11 }]
  },
  NZ: {
    code: 'NZ', name: 'New Zealand', flag: '🇳🇿', currency: 'NZD', currencySymbol: 'NZ$', locale: 'en-NZ', wageCeiling: 139384, statLabel: 'KiwiSaver',
    rates: [{ ageRange: [0, 150], employee: 0.03, employer: 0.03 }]
  },
  FJ: {
    code: 'FJ', name: 'Fiji', flag: '🇫🇯', currency: 'FJD', currencySymbol: 'FJ$', locale: 'en-FJ', wageCeiling: 100000, statLabel: 'FNPF',
    rates: [{ ageRange: [0, 150], employee: 0.08, employer: 0.10 }]
  },
  PG: {
    code: 'PG', name: 'Papua New Guinea', flag: '🇵🇬', currency: 'PGK', currencySymbol: 'K', locale: 'en-PG', wageCeiling: 100000, statLabel: 'Nasfund',
    rates: [{ ageRange: [0, 150], employee: 0.06, employer: 0.08 }]
  },
  // ── CENTRAL AMERICA & CARIBBEAN ───────────────────────────────────────────
  GT: {
    code: 'GT', name: 'Guatemala', flag: '🇬🇹', currency: 'GTQ', currencySymbol: 'Q', locale: 'es-GT', wageCeiling: 20000, statLabel: 'IGSS',
    rates: [{ ageRange: [0, 150], employee: 0.0483, employer: 0.1267 }]
  },
  CR: {
    code: 'CR', name: 'Costa Rica', flag: '🇨🇷', currency: 'CRC', currencySymbol: '₡', locale: 'es-CR', wageCeiling: 1000000, statLabel: 'CCSS',
    rates: [{ ageRange: [0, 150], employee: 0.1067, employer: 0.2667 }]
  },
  PA: {
    code: 'PA', name: 'Panama', flag: '🇵🇦', currency: 'PAB', currencySymbol: 'B/.', locale: 'es-PA', wageCeiling: 5000, statLabel: 'CSS',
    rates: [{ ageRange: [0, 150], employee: 0.0975, employer: 0.1225 }]
  },
  DO: {
    code: 'DO', name: 'Dominican Republic', flag: '🇩🇴', currency: 'DOP', currencySymbol: 'RD$', locale: 'es-DO', wageCeiling: 100000, statLabel: 'TSS',
    rates: [{ ageRange: [0, 150], employee: 0.0287, employer: 0.0787 }]
  },
  CU: {
    code: 'CU', name: 'Cuba', flag: '🇨🇺', currency: 'CUP', currencySymbol: '$', locale: 'es-CU', wageCeiling: 50000, statLabel: 'SS',
    rates: [{ ageRange: [0, 150], employee: 0.05, employer: 0.14 }]
  },
  JM: {
    code: 'JM', name: 'Jamaica', flag: '🇯🇲', currency: 'JMD', currencySymbol: 'J$', locale: 'en-JM', wageCeiling: 1500000, statLabel: 'NIS',
    rates: [{ ageRange: [0, 150], employee: 0.025, employer: 0.025 }]
  },
  TT: {
    code: 'TT', name: 'Trinidad & Tobago', flag: '🇹🇹', currency: 'TTD', currencySymbol: 'TT$', locale: 'en-TT', wageCeiling: 12000, statLabel: 'NIS',
    rates: [{ ageRange: [0, 150], employee: 0.0333, employer: 0.0333 }]
  },
};

// ─── COUNTRY ID CONFIG ─────────────────────────────────────────────────────────
export interface CountryIdField { key: string; label: string; placeholder: string; required: boolean; hint: string; }
export interface CountryIdEntry { fields: CountryIdField[]; badge: string; color: string; }

export const COUNTRY_ID_CONFIG: Record<string, CountryIdEntry> = {
  SG: {
    color: '#EF4444', badge: '🇸🇬 Singapore · MOM / MAS', fields: [
      { key: 'finNumber', label: 'FIN / Work Permit No.', placeholder: 'G1234567P', required: true, hint: 'Foreign Identification Number (MOM)' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'BN1234567', required: true, hint: 'Travel document' },
      { key: 'workPermitExpiry', label: 'Work Permit Expiry', placeholder: 'DD/MM/YYYY', required: true, hint: 'MOM permit expiry date' },
    ]
  },
  MY: {
    color: '#3B82F6', badge: '🇲🇾 Malaysia · JPN', fields: [
      { key: 'nidNumber', label: 'MyKad / NRIC No.', placeholder: '880101-14-1234', required: true, hint: 'National Registration Identity Card' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'A12345678', required: false, hint: 'For foreign workers' },
    ]
  },
  BD: {
    color: '#10B981', badge: '🇧🇩 Bangladesh · NID', fields: [
      { key: 'nidNumber', label: 'NID Number', placeholder: '1234567890123', required: true, hint: 'National Identity Card (Bangladesh)' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'BN1234567', required: true, hint: 'Bangladesh passport' },
    ]
  },
  IN: {
    color: '#F59E0B', badge: '🇮🇳 India · UIDAI / IT Dept', fields: [
      { key: 'aadharNumber', label: 'Aadhaar Number', placeholder: '1234 5678 9012', required: true, hint: '12-digit UIDAI number' },
      { key: 'panNumber', label: 'PAN Number', placeholder: 'ABCDE1234F', required: true, hint: 'Permanent Account Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'A1234567', required: false, hint: 'For overseas workers' },
    ]
  },
  PH: {
    color: '#8B5CF6', badge: '🇵🇭 Philippines · SSS / PhilHealth', fields: [
      { key: 'sssNumber', label: 'SSS Number', placeholder: '12-3456789-0', required: true, hint: 'Social Security System' },
      { key: 'philhealthNo', label: 'PhilHealth No.', placeholder: '12-345678901-2', required: false, hint: 'Philippine Health Insurance' },
      { key: 'pagibigNo', label: 'Pag-IBIG No.', placeholder: '1234-5678-9012', required: false, hint: 'Home Development Mutual Fund' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'P1234567A', required: true, hint: 'Philippine passport' },
    ]
  },
  MM: {
    color: '#06B6D4', badge: '🇲🇲 Myanmar · NRC', fields: [
      { key: 'nidNumber', label: 'NRC Number', placeholder: '12/OKHANA(N)123456', required: true, hint: 'National Registration Card (Myanmar)' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'MY5555555', required: true, hint: 'Myanmar passport' },
    ]
  },
  LK: {
    color: '#F97316', badge: '🇱🇰 Sri Lanka · NIC', fields: [
      { key: 'nidNumber', label: 'NIC Number', placeholder: '881234567V', required: true, hint: 'National Identity Card (Sri Lanka)' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'N1234567', required: true, hint: 'Sri Lanka passport' },
    ]
  },
  ID: {
    color: '#DC2626', badge: '🇮🇩 Indonesia · Dukcapil', fields: [
      { key: 'nidNumber', label: 'NIK (KTP Number)', placeholder: '3201234567890001', required: true, hint: 'Nomor Induk Kependudukan (16 digits)' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'A1234567', required: false, hint: 'Indonesian passport' },
    ]
  },
  TH: {
    color: '#1D4ED8', badge: '🇹🇭 Thailand · DOPA', fields: [
      { key: 'nidNumber', label: 'Thai National ID', placeholder: '1234567890123', required: true, hint: '13-digit Thai ID card number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'AA1234567', required: false, hint: 'Thai passport' },
    ]
  },
  VN: {
    color: '#B91C1C', badge: '🇻🇳 Vietnam · CCCD', fields: [
      { key: 'nidNumber', label: 'CCCD / CMND Number', placeholder: '012345678901', required: true, hint: 'Căn cước công dân (12 digits)' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'B1234567', required: false, hint: 'Vietnamese passport' },
    ]
  },
  CN: {
    color: '#DC2626', badge: '🇨🇳 China · MPS', fields: [
      { key: 'nidNumber', label: 'Resident ID (身份证)', placeholder: '110101199001011234', required: true, hint: '18-digit Chinese Resident ID' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'E12345678', required: false, hint: 'Chinese passport' },
    ]
  },
  JP: {
    color: '#BE123C', badge: '🇯🇵 Japan · My Number', fields: [
      { key: 'nidNumber', label: 'My Number (マイナンバー)', placeholder: '123456789012', required: true, hint: '12-digit Individual Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'TK1234567', required: false, hint: 'Japanese passport' },
    ]
  },
  KR: {
    color: '#1E40AF', badge: '🇰🇷 South Korea · RRN', fields: [
      { key: 'nidNumber', label: 'Resident Reg. No. (주민등록번호)', placeholder: '900101-1234567', required: true, hint: '13-digit Korean RRN' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'M12345678', required: false, hint: 'Korean passport' },
    ]
  },
  US: {
    color: '#1D4ED8', badge: '🇺🇸 United States · SSA', fields: [
      { key: 'sssNumber', label: 'SSN (Social Security No.)', placeholder: '123-45-6789', required: true, hint: '9-digit Social Security Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: '123456789', required: false, hint: 'US passport' },
    ]
  },
  CA: {
    color: '#DC2626', badge: '🇨🇦 Canada · CRA', fields: [
      { key: 'sssNumber', label: 'SIN (Social Insurance No.)', placeholder: '123 456 789', required: true, hint: '9-digit Social Insurance Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'AB123456', required: false, hint: 'Canadian passport' },
    ]
  },
  GB: {
    color: '#1E3A8A', badge: '🇬🇧 United Kingdom · HMRC', fields: [
      { key: 'sssNumber', label: 'NI Number', placeholder: 'AB 12 34 56 C', required: true, hint: 'National Insurance Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: '123456789', required: false, hint: 'UK passport' },
    ]
  },
  AU: {
    color: '#1D4ED8', badge: '🇦🇺 Australia · ATO', fields: [
      { key: 'sssNumber', label: 'TFN (Tax File Number)', placeholder: '123 456 789', required: true, hint: '9-digit Tax File Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'PA1234567', required: false, hint: 'Australian passport' },
    ]
  },
  NZ: {
    color: '#047857', badge: '🇳🇿 New Zealand · IRD', fields: [
      { key: 'sssNumber', label: 'IRD Number', placeholder: '123-456-789', required: true, hint: '9-digit Inland Revenue Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'LB123456', required: false, hint: 'NZ passport' },
    ]
  },
  AE: {
    color: '#059669', badge: '🇦🇪 UAE · ICA', fields: [
      { key: 'nidNumber', label: 'Emirates ID', placeholder: '784-1234-1234567-1', required: true, hint: '15-digit Emirates ID number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'A1234567', required: true, hint: 'Passport for visa/work permit' },
    ]
  },
  SA: {
    color: '#15803D', badge: '🇸🇦 Saudi Arabia · MOI', fields: [
      { key: 'nidNumber', label: 'Iqama / National ID', placeholder: '1234567890', required: true, hint: '10-digit Iqama or Saudi ID' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'A1234567', required: true, hint: 'Passport for Iqama' },
    ]
  },
  ZA: {
    color: '#B45309', badge: '🇿🇦 South Africa · DHA', fields: [
      { key: 'nidNumber', label: 'SA ID Number', placeholder: '9001011234089', required: true, hint: '13-digit South African ID' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'A12345678', required: false, hint: 'SA passport' },
    ]
  },
  NG: {
    color: '#15803D', badge: '🇳🇬 Nigeria · NIMC', fields: [
      { key: 'nidNumber', label: 'NIN (National ID No.)', placeholder: '12345678901', required: true, hint: '11-digit National Identification Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'A12345678', required: false, hint: 'Nigerian passport' },
    ]
  },
  BR: {
    color: '#15803D', badge: '🇧🇷 Brazil · Receita Federal', fields: [
      { key: 'nidNumber', label: 'CPF Number', placeholder: '123.456.789-09', required: true, hint: 'Cadastro de Pessoas Físicas' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'AA123456', required: false, hint: 'Brazilian passport' },
    ]
  },
  DE: {
    color: '#1D4ED8', badge: '🇩🇪 Germany · Finanzamt', fields: [
      { key: 'sssNumber', label: 'Steuer-ID (Tax ID)', placeholder: '12345678901', required: true, hint: '11-digit German Tax Identification Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'C01X00T47', required: false, hint: 'German passport' },
    ]
  },
  FR: {
    color: '#1D4ED8', badge: '🇫🇷 France · INSEE', fields: [
      { key: 'sssNumber', label: 'NIR (Numéro de Sécu)', placeholder: '1 85 12 75 108 111 68', required: true, hint: '15-digit French Social Security Number' },
      { key: 'passportNumber', label: 'Passport Number', placeholder: '12AB34567', required: false, hint: 'French passport' },
    ]
  },
};

// Helper: get ID config for a country, fallback to generic passport
export function getCountryIdConfig(countryCode: string): CountryIdEntry {
  return COUNTRY_ID_CONFIG[countryCode] || {
    color: '#6B7280',
    badge: `🌍 ${countryCode} · International`,
    fields: [
      { key: 'passportNumber', label: 'Passport Number', placeholder: 'AB1234567', required: true, hint: 'International travel document' },
      { key: 'nidNumber', label: 'National ID / Tax ID', placeholder: 'ID Number', required: false, hint: 'Local government-issued ID' },
    ],
  };
}

// Helper: format currency amount
export function fmtCurrency(amount: number, countryCode: string): string {
  const c = COUNTRIES[countryCode] || COUNTRIES.SG;
  return `${c.currencySymbol} ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Sorted list for dropdown
export const COUNTRY_OPTIONS = Object.values(COUNTRIES)
  .sort((a, b) => a.name.localeCompare(b.name))
  .map(c => ({ value: c.code, label: `${c.flag} ${c.name} (${c.currency})` }));
