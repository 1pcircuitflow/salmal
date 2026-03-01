// Design tokens extracted from full_flow.jsx

export const colors = {
  // Background
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceSecondary: '#F9FAFB',
  surfaceTertiary: '#F3F4F6',

  // Text
  textPrimary: '#111827',
  textSecondary: '#374151',
  textTertiary: '#6B7280',
  textMuted: '#9CA3AF',
  textDisabled: '#D1D5DB',

  // Borders
  border: '#E5E7EB',
  borderLight: '#F3F4F6',

  // Brand / Primary (Purple)
  primary: '#8B5CF6',
  primaryDark: '#7C3AED',
  primaryLight: '#EDE9FE',
  primaryGhost: '#8B5CF620',

  // Success (Green)
  success: '#10B981',
  successDark: '#059669',
  successDarker: '#065F46',
  successLight: '#ECFDF5',
  successBorder: '#A7F3D0',
  successGradientStart: '#ECFDF5',
  successGradientEnd: '#D1FAE5',

  // Warning (Yellow/Amber)
  warning: '#F59E0B',
  warningDark: '#92400E',
  warningLight: '#FEF3C7',
  warningBorder: '#FDE68A',

  // Danger (Red)
  danger: '#EF4444',
  dangerDark: '#991B1B',
  dangerLight: '#FEE2E2',
  dangerBorder: '#FECACA',

  // Info (Blue)
  info: '#3B82F6',
  infoDark: '#2563EB',
  infoLight: '#DBEAFE',

  // Platform colors
  daangn: '#FF6F0F',

  // Terminal
  terminalBg: '#111827',
  terminalText: '#E5E7EB',
  terminalCheck: '#34D399',
  terminalMuted: '#6B7280',
} as const;

// Grade color maps
export const gradeColors = {
  great: {
    bg: colors.successLight,
    border: colors.successBorder,
    text: colors.successDarker,
    bar: colors.success,
  },
  ok: {
    bg: colors.warningLight,
    border: colors.warningBorder,
    text: colors.warningDark,
    bar: colors.warning,
  },
  bad: {
    bg: colors.dangerLight,
    border: colors.dangerBorder,
    text: colors.dangerDark,
    bar: colors.danger,
  },
} as const;

// Phase progress bar colors
export const phaseColors = {
  parsing: colors.primary,
  fitness: colors.warning,
  price: colors.success,
} as const;

export type Grade = keyof typeof gradeColors;
