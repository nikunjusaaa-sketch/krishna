# Fonts

Loaded via `expo-font` + `@expo-google-fonts/*` packages. Add these dev deps
when wiring the splash/font loader (Checkpoint B):

- `@expo-google-fonts/fraunces`
- `@expo-google-fonts/spectral`
- `@expo-google-fonts/tiro-devanagari-hindi`

Family names referenced by `lib/theme.ts > fonts`:
- `Fraunces_400Regular`, `Fraunces_400Regular_Italic`, `Fraunces_300Light`
- `Spectral_400Regular`, `Spectral_300Light`
- `TiroDevanagariHindi_400Regular`

Until fonts are loaded, RN falls back to system fonts; copy still reads.
