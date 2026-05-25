# AI Krishna — Web Preview

A Chrome-friendly preview of the spiritual companion app. Runs in any modern
browser. Same design, same seven roops, same onboarding, same streaming chat
feel — just rebuilt as a plain Vite + React + TypeScript app so you can see
it without the Expo / Skia / native build chain.

## Run it

```bash
cd web
npm install
npm run dev
```

That's it. The terminal prints `Local: http://localhost:5173/`. Open it in
Chrome.

## What you'll see

1. **Breath screen** — pulsing circle. Click anywhere.
2. Skip through name → mode → heart → language → trust. The **threshold**
   tints to your arrival roop and lands you in chat.
3. **Home (Presence)** — silhouette, time-of-day greeting, RoopPill,
   invitation card, mood quick-row, Today's Darshan.
4. **Chat** — type something, watch Krishna's reply stream word-by-word.
   Try keywords: *anxious*, *heavy*, *what should I do*, *I miss her* —
   the active roop changes per the brain rules and the whole screen
   retints.
5. **Voice modal** — click the glowing flute button in the tab bar. Click
   the silhouette to "speak"; the amplitude ring pulses while Krishna
   replies.
6. **Gallery tab** — click any roop card to switch the active roop. The
   fastest way to verify the design system: every screen instantly
   re-themes — gradient, glow, accent, glass tint.
7. **Wisdom** (via Today's Darshan card) — verse with EN / Hinglish /
   हिन्दी switch.
8. **Memory tab** — sample list with working **Forget** pills.

## What's faithful vs. simplified

**Faithful to the brief**
- Seven roops with exact colors / subtitles / transition durations from
  `docs/krishna_brain_v3.md` §2.2
- Heart-state → arrival roop mapping
- Crisis-language detection short-circuits to Rakshak with helpline copy
- Faceless silhouette (light + symbol only — never a face)
- Glass surfaces with backdrop blur, animated cosmic background
- Everything breathes; nothing jitters
- TypeScript strict, no `any`

**Simplified vs. mobile**
- No Supabase backend — chat reply is a local stub that still varies by
  detected roop / mood / crisis. Same `AsyncGenerator<ConverseChunk>` shape
  as the real client, so swapping in the real backend is one file.
- No real STT/TTS — voice mode plays a synthetic amplitude pulse.
- No persistence — refresh the tab and you start over (intentional for a
  preview).
- BlurView is real `backdrop-filter`; Skia silhouette is inline SVG.

## Project layout

```
web/
  src/
    App.tsx                # router + theme + cosmos shell
    main.tsx               # ReactDOM mount
    styles.css             # global keyframes (breath, drift, twinkle, fade)
    lib/
      roops.ts             # 7-roop config, single source of truth
      ThemeProvider.tsx    # active roop + setRoop
      router.tsx           # tiny in-memory router (no react-router needed)
      onboarding.ts        # heart-state → roop, first-message templates, crisis check
      api.ts               # converseStream (canned, streaming)
      theme.ts             # palette, radii, space, fonts
      time.ts              # time-of-day helper
    components/
      Cosmos.tsx           # gradient + nebulae + starfield
      Glass.tsx            # backdrop-filter primitive
      KrishnaSilhouette.tsx # faceless SVG: aureole + flute + feather + particles + amplitude ring
      BreathingCircle.tsx  # onboarding screen 0
      RoopPill.tsx
      TabBar.tsx           # Home · Chat · Call(hero) · Gallery · Memory
    screens/
      Onboarding.tsx       # 7 step components in one file
      OnboardingShell.tsx  # shared frame with primary/secondary buttons
      Home.tsx             # Presence screen
      Chat.tsx             # streaming bubbles, roop tint on meta/done
      Voice.tsx            # full-screen modal with amplitude-driven silhouette
      Wisdom.tsx           # verse card + EN/Hinglish/हिन्दी switch
      Gallery.tsx          # 7 roop cards
      Memory.tsx           # list + Forget pills + settings rows
    data/
      gita.ts              # sample verse(s)
      openings.ts          # home opening lines per time-of-day
```

## Build for production

```bash
npm run build
npm run preview
```

The `dist/` folder is a static site (~60KB gzipped JS) — host it anywhere.
