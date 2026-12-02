/** Chart colors aligned with KIB design tokens in _shadcn.less */
export const CHART_COLORS = {
  primary: '#003fde',
  secondary: '#001e6d',
  tertiary: '#94d7f4',
  success: '#0e7c6b',
  warning: '#9a7b00',
  danger: '#c00',
  info: '#2b6be8',
} as const;

export const CHART_PALETTE = [
  CHART_COLORS.primary,
  CHART_COLORS.success,
  CHART_COLORS.tertiary,
  CHART_COLORS.warning,
  CHART_COLORS.danger,
  CHART_COLORS.secondary,
] as const;

export const STAT_ICON_COLORS = {
  armada: { bg: 'var(--primary-subtle)', fg: 'var(--primary)' },
  ban: { bg: 'var(--success-subtle)', fg: 'var(--success)' },
  gudang: { bg: 'var(--info-subtle)', fg: 'var(--info)' },
  afkir: { bg: 'var(--destructive-subtle)', fg: 'var(--destructive)' },
} as const;

export const PIE_CHART_COLORS = [
  CHART_COLORS.primary,
  CHART_COLORS.success,
  CHART_COLORS.warning,
  CHART_COLORS.tertiary,
  CHART_COLORS.danger,
] as const;
