# AI Krishna — Mobile App

A spiritual companion (chat + voice). Expo (React Native) + TypeScript +
expo-router. Liquid-glass UI over a living cosmic background, themed by the
seven *roops* defined in [`docs/krishna_brain_v3.md`](docs/krishna_brain_v3.md).

## Status

**Checkpoint A** (this PR): design system, navigation shell, full onboarding flow.

- Design tokens, typed roop config (all 7), `ThemeProvider` with Reanimated
  animated transitions on roop change.
- Reusable primitives: `<Glass>`, `<Cosmos>`, `<KrishnaSilhouette>` (Skia,
  faceless — light + symbol only), `<RoopPill>`, `<BreathingCircle>`.
- Navigation: root stack with onboarding gate (SecureStore), tab group with
  custom raised glowing **Call** hero that opens the `/voice` modal, pushed
  `/wisdom` route.
- Onboarding: 9 screens per
  [`docs/krishna_onboarding_v2.md`](docs/krishna_onboarding_v2.md). Heart
  state → arrival roop. Crisis language short-circuits to Rakshak.
- Placeholder Home / Chat / Gallery / Memory / Wisdom / Voice screens
  styled per the design system, ready to be filled in.

Coming next:
- **Checkpoint B**: rich Home (Presence), Chat with `/converse` streaming,
  Voice pipeline, Supabase migration + Edge Function.
- **Checkpoint C**: Wisdom (EN/Hinglish/हिन्दी), Gallery (full), Memory
  (Forget pills), DoD verification.

## Run locally

```bash
npm install
npx expo start
```

Then press `i` (iOS) or `a` (Android) on a device with Expo Go, or run a dev
client. Web is not a target (BlurView and Skia are partial there).

## Project layout

```
app/                 # expo-router routes
  _layout.tsx        # root: ThemeProvider + onboarding gate
  (tabs)/            # Home · Chat · Call(hero) · Gallery · Memory
  onboarding/        # breath → welcome → name → mode → heart → deepen → language → trust → threshold
  voice.tsx          # full-screen modal route
  wisdom.tsx         # pushed route, not a tab
components/          # Glass, Cosmos, KrishnaSilhouette, TabBar, ...
lib/                 # theme, roops.config, ThemeProvider, storage, api, ...
data/                # local sample data (gita_sample, home_openings)
assets/roops/        # placeholder slot for roop loops + silhouette art
docs/                # source of truth: brain v3, onboarding v2
```

## Roop config — single source of truth

Edit `lib/roops.config.ts`. The IDs match
[`docs/krishna_brain_v3.md`](docs/krishna_brain_v3.md) §2.2 verbatim:
`sakha`, `rakshak`, `margdarshak`, `sarthi`, `laddu_gopal`, `radha_bhaav`,
`open_path`. Visual fields (`accent`, `accent2`, `glow`, `bgGradient`) are
the front-end design system layer; backend fields (`elevenlabsVoiceId`,
`tts`, `transitionMs`, asset filenames) match the brain.

## Hard constraints (from the brief)

- No API keys in the app bundle — ever. Backend secrets live only in
  Supabase Edge Function env (configured in Checkpoint B).
- TypeScript everywhere. `lib/roops.config.ts`, `lib/theme.ts`, and
  `lib/api.ts` are `any`-free.
- Every screen sits over `<Cosmos>` — the world breathes, never jitters.
- Krishna is never a face — only light and symbol (`<KrishnaSilhouette>`).
