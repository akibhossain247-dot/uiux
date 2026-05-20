// ═══════════════════════════════════════════════════════
// SP GROUP — DESIGN TOKENS
// Extracted from SP_Group_Landing.html + SP_Group_Portal.html
// ═══════════════════════════════════════════════════════

export const colors = {
  // ── Brand Gold (Primary) ──
  gold: '#C9A227',
  goldLt: '#E8BE4A',
  goldDk: '#A07A10',
  goldGlow: 'rgba(201,162,39,0.22)',
  goldUltra: 'rgba(201,162,39,0.09)',
  goldSubtle: 'rgba(201,162,39,0.06)',

  // ── Brand Accents ──
  emerald: '#059669',
  emeraldLt: '#34d399',
  emeraldGlow: 'rgba(5,150,105,0.15)',
  sapphire: '#2563EB',
  sapphireLt: '#60A5FA',
  sapphireGlow: 'rgba(37,99,235,0.15)',
  ruby: '#DC2626',
  rubyLt: '#F87171',
  rubyGlow: 'rgba(220,38,38,0.15)',
  violet: '#7C3AED',
  violetLt: '#C4B5FD',
  teal: '#0891B2',
  tealLt: '#67E8F9',
  amber: '#D97706',

  // ── Brand Navies ──
  navy: '#07101F',
  navy2: '#0C1A30',
  navy3: '#112040',

  // ── Portal Light Theme (Day) ──
  bg: '#F4F2EE',
  bg2: '#ECEAE4',
  bgCard: '#FFFFFF',
  bgCard2: '#FAFAF8',
  bgHover: '#F0EDE6',
  bgGlass: 'rgba(255,255,255,0.94)',
  bgStripe: '#FAFAF8',
  textPrimary: '#0E0C0A',
  textSecondary: '#44403A',
  textMuted: '#8B7D6B',
  textXMuted: '#B8AEA4',
  border: 'rgba(0,0,0,0.07)',
  borderBright: 'rgba(0,0,0,0.10)',
  borderActive: 'rgba(201,162,39,0.5)',
  borderGlow: 'rgba(201,162,39,0.3)',

  // ── Portal Dark Theme ──
  darkBg: '#070C16',
  darkBg2: '#0A1120',
  darkBgCard: '#0E1628',
  darkBgCard2: '#121E34',
  darkBgHover: '#162036',
  darkBgGlass: 'rgba(14,22,40,0.88)',
  darkTextPrimary: '#F0EDE6',
  darkTextSecondary: '#9BA8BF',
  darkTextMuted: '#4E6080',
  darkTextXMuted: '#2E4060',
  darkBorder: 'rgba(255,255,255,0.05)',
  darkBorderBright: 'rgba(255,255,255,0.08)',
  darkBorderActive: 'rgba(201,162,39,0.35)',

  // ── Utility ──
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const fonts = {
  // Landing fonts
  display: 'CormorantGaramond-Bold',
  displayItalic: 'CormorantGaramond-Italic',
  body: 'DMSans-Regular',
  bodyMedium: 'DMSans-Medium',
  bodySemiBold: 'DMSans-SemiBold',
  bodyBold: 'DMSans-Bold',
  mono: 'JetBrainsMono-Regular',
  monoMedium: 'JetBrainsMono-Medium',
  monoBold: 'JetBrainsMono-Bold',

  // Portal fonts
  displayPortal: 'DMSerifDisplay-Regular',
  displayPortalItalic: 'DMSerifDisplay-Italic',
  bodyPortal: 'Outfit-Regular',
  bodyPortalMedium: 'Outfit-Medium',
  bodyPortalSemiBold: 'Outfit-SemiBold',
  bodyPortalBold: 'Outfit-Bold',
};

export const fontSizes = {
  xs: 11,
  sm: 12,
  base: 13,
  md: 14,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 28,
  '5xl': 32,
  '6xl': 36,
  '7xl': 48,
  '8xl': 64,
};

export const fontWeights = {
  light: '300' as const,
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const lineHeights = {
  tight: 1.1,
  normal: 1.5,
  relaxed: 1.6,
  loose: 1.8,
};

export const letterSpacings = {
  tighter: -0.5,
  tight: -0.25,
  normal: 0,
  wide: 0.25,
  wider: 0.5,
  widest: 1,
};
// ─────────────────────────────────────────────────────────────
// SHARED DESIGN TOKENS  —  S&P Group Portal Auth Suite
// Import these into every auth component for visual consistency
// ─────────────────────────────────────────────────────────────

export const C = {
  navy: '#07101F',
  navyMid: '#0D1E35',
  navyLight: '#112540',
  gold: '#C9963A',
  goldLight: '#E8B55A',
  goldPale: 'rgba(201,150,58,0.10)',
  goldBorder: 'rgba(201,150,58,0.20)',
  goldBright: 'rgba(201,150,58,0.35)',
  white: '#FDFAF5',
  muted: 'rgba(253,250,245,0.55)',
  faint: 'rgba(253,250,245,0.12)',
  faintBright: 'rgba(253,250,245,0.07)',
  inputBg: 'rgba(255,255,255,0.03)',
  inputFocused: 'rgba(201,150,58,0.07)',
  errorRed: '#E26B6B',
  errorBg: 'rgba(226,107,107,0.08)',
  errorBorder: 'rgba(226,107,107,0.28)',
  success: '#4CAF7D',
  successBg: 'rgba(76,175,125,0.08)',
  successBorder: 'rgba(76,175,125,0.25)',
  ruby: '#E26B6B',
  amber: '#E8943A',
  emerald: '#4CAF7D',
} as const;

export const F = {
  serifLight: 'CormorantGaramond_300Light',
  serifItalic: 'CormorantGaramond_600SemiBold_Italic',
  sans: 'DMSans_400Regular',
  sansMed: 'DMSans_500Medium',
  sansBold: 'DMSans_600SemiBold',
  mono: 'SpaceMono_400Regular',
} as const;