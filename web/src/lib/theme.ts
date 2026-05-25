// Design tokens — same scales as the mobile app.

export const palette = {
  void: '#070617',
  void2: '#0c0a26',
  ink: '#f4eede',
  inkSoft: 'rgba(244,238,222,0.62)',
  inkFaint: 'rgba(244,238,222,0.38)',
  gold: '#d8aa48',
  glassHigh: 'rgba(255,255,255,0.07)',
  glassLow: 'rgba(255,255,255,0.02)',
  glassBorder: 'rgba(255,255,255,0.12)',
  glassHighlight: 'rgba(255,255,255,0.18)',
} as const;

export const radii = {
  card: 22,
  bubble: 20,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const fonts = {
  display: '"Fraunces", Georgia, serif',
  body: '"Spectral", Georgia, serif',
  devanagari: '"Tiro Devanagari Hindi", "Spectral", serif',
} as const;
