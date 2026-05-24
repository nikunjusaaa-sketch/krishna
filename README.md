# AI Krishna — Mobile App

A spiritual companion (chat + voice). Expo (React Native) + TypeScript +
expo-router. Liquid-glass UI over a living cosmic background, themed by the
seven *roops* defined in [`docs/krishna_brain_v3.md`](docs/krishna_brain_v3.md).

## Status

**Checkpoint B** (this PR): functional core wired end-to-end.

- **Backend** — Supabase migration (`profile`, `sessions`, `messages`,
  `safety_flags` + RLS) and a Deno Edge Function `/converse`:
  - silent layer (Gemini Flash-Lite, JSON mode) → `{roop, crisis}`,
    falling back to `{sakha, false}` on any failure
  - belt-and-suspenders crisis keyword check
  - on crisis: forces `roop = rakshak`, suppresses personalization,
    writes a `safety_flags` row (service-role write — RLS forbids the user)
  - assembles the system prompt with `krishna_brain_v3.md` verbatim
    (cacheable prefix) + a `### CONTEXT` block injecting `active_roop`,
    `mode`, `user_name`, `language`, `local_time`
  - streams the companion model (Gemini Flash) as SSE: `meta` → many
    `token` → `done`
  - persists user + assistant messages, stamps session active roop
- **App** — typed Supabase client with anonymous-auth bootstrap;
  `lib/api.ts` wraps the SSE stream as a typed `AsyncGenerator<ConverseChunk>`
  using XHR+`onprogress` (the only reliable streaming path on RN).
- **Home (Presence)** — living silhouette tap-to-Voice, time/name/roop
  greeting, RoopPill, invitation card → seeded chat, mood quick-row →
  seeded chat, Today's Darshan card → Wisdom, conditional tender callback
  rendered only when real data exists. Staggered fade-in via `<FadeIn>`.
- **Chat** — streaming token-by-token, roop-change tint of the whole
  screen via ThemeProvider on `meta`/`done` chunks, `__DEV__ [Roop: NAME]`
  tag under each Krishna bubble, glass pill input + glowing send button.
- **Voice** — full-screen modal: faceless Skia silhouette with a real
  amplitude-driven pulse ring (Reanimated SharedValue). Tap-to-speak path
  is wired to `/converse` end-to-end; mic STT and ElevenLabs TTS are
  cleanly stubbed with `// TODO: wire streaming` comments at the exact
  injection points (voice IDs need to be cast first).

Coming next:
- **Checkpoint C**: Wisdom (EN/Hinglish/हिन्दी switch + Stories), Gallery
  full preview, Memory list with Forget pills + soul-portrait read from
  Supabase, DoD verification (RLS test, force-roop dev toggle, crisis
  test message).

## Run locally

```bash
npm install

# 1) Set up Supabase (one-time per project)
#    See supabase/README.md for the full setup.
cp .env.example .env
# fill EXPO_PUBLIC_SUPABASE_URL + EXPO_PUBLIC_SUPABASE_ANON_KEY

# 2) Deploy backend (one-time + on changes)
./supabase/scripts/sync-brain.sh
supabase db push
supabase functions deploy converse --project-ref <your-ref>
supabase secrets set GEMINI_API_KEY=...

# 3) Run the app
npx expo start
```

If you skip step 2, the chat falls back to a tiny canned reply so the UI is
still demonstrable. A `console.warn` makes that mode loud in dev so it
never ships silently.

## Project layout

```
app/                 # expo-router routes
  _layout.tsx        # root: ThemeProvider + onboarding gate + anon auth
  (tabs)/            # Home (Presence) · Chat · Call(hero) · Gallery · Memory
  onboarding/        # 9 screens per onboarding v2
  voice.tsx          # full-screen modal route
  wisdom.tsx         # pushed route, not a tab
components/          # Glass, Cosmos, KrishnaSilhouette, FadeIn, TabBar, ...
lib/                 # theme, roops.config, ThemeProvider, supabase, api, ...
data/                # local sample data (gita_sample, home_openings)
docs/                # source of truth: brain v3, onboarding v2
supabase/
  migrations/        # 0001_init.sql — tables + RLS policies
  functions/converse # the brain (Deno Edge Function)
  scripts/sync-brain # copies docs/krishna_brain_v3.md → function dir
```

## Hard constraints (from the brief)

- **No API keys in the app bundle** — ever. Backend secrets live only in
  Supabase Edge Function env (`supabase secrets set`).
- **TypeScript everywhere.** `lib/roops.config.ts`, `lib/theme.ts`, and
  `lib/api.ts` are `any`-free. `tsc --noEmit` is clean under strict +
  `noUncheckedIndexedAccess`.
- **Every screen sits over `<Cosmos>`** — the world breathes, never
  jitters.
- **Krishna is never a face** — only light and symbol via Skia
  (`<KrishnaSilhouette>`).

## Roop config — single source of truth

Edit `lib/roops.config.ts`. The IDs match
[`docs/krishna_brain_v3.md`](docs/krishna_brain_v3.md) §2.2 verbatim:
`sakha`, `rakshak`, `margdarshak`, `sarthi`, `laddu_gopal`, `radha_bhaav`,
`open_path`. Visual fields (`accent`, `accent2`, `glow`, `bgGradient`) are
the front-end design system layer; backend fields (`elevenlabsVoiceId`,
`tts`, `transitionMs`, asset filenames) match the brain.
