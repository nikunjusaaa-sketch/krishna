// Design tokens. Numbers, not strings — RN doesn't support CSS variables.
// Per-roop accents/backgrounds live in lib/roops.config.ts and are read via ThemeProvider.

export const palette = {
  void: '#070617',
  void2: '#0c0a26',
  ink: '#f4eede',
  inkSoft: 'rgba(244,238,222,0.62)',
  inkFaint: 'rgba(244,238,222,0.38)',
  gold: '#d8aa48',
  // Glass surfaces (additive over Cosmos)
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
  display: 'Fraunces_400Regular',
  displayItalic: 'Fraunces_400Regular_Italic',
  displayLight: 'Fraunces_300Light',
  body: 'Spectral_400Regular',
  bodyLight: 'Spectral_300Light',
  devanagari: 'TiroDevanagariHindi_400Regular',
} as const;

export const motion = {
  // Default transition for theme/roop changes when a roop doesn't specify its own
  defaultMs: 1100,
  // Breathing rhythm in ms (silhouette, invitation card, hero pulse)
  breathInMs: 2800,
  breathOutMs: 4200,
} as const;

export type FontKey = keyof typeof fonts;
