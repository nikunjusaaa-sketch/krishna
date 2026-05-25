# AI Krishna

A spiritual companion (chat + voice). Two builds in this repo:

| Path | Stack | Use it for |
|---|---|---|
| **[`web/`](./web)** | Vite + React + TypeScript | **Quickest preview — runs in Chrome with `npm run dev`.** No native build, no backend required. |
| `app/`, `lib/`, `components/` (on branches `feat/checkpoint-a`, `feat/checkpoint-b`) | Expo + React Native + Skia | The real mobile app for iOS / Android. Streams from a Supabase Edge Function. |

## Source of truth

- [`krishna_brain_v3.md`](./krishna_brain_v3.md) — full system prompt, the seven roops, voice/crisis/personalization rules
- [`krishna_onboarding_v2.md`](./krishna_onboarding_v2.md) — the onboarding flow

Both builds read the same roop IDs and copy from these docs.

## Quickest path: web preview

```bash
cd web
npm install
npm run dev
```

Then open the printed URL in Chrome. See [`web/README.md`](./web/README.md)
for everything you can click.

## Mobile app

On branches `feat/checkpoint-a` and `feat/checkpoint-b`. See those branches'
READMEs for setup. If web preview is enough for you right now, just stay on
this branch — the mobile work is independent.
