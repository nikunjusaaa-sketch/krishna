# /converse Edge Function

The brain.

## Pipeline

```
client ──POST──▶  /converse
                   │
                   ├─ auth (user JWT)
                   ├─ persist user message
                   ├─ silent layer: Gemini Flash-Lite → {roop, crisis}
                   ├─ if crisis: roop = rakshak, write safety_flags, suppress personalization
                   ├─ assemble prompt: brain.md (verbatim, cacheable) + ### CONTEXT
                   ├─ stream Gemini Flash → SSE tokens to client
                   └─ persist assistant message + stamp session.active_roop
```

## SSE shape

```
data: {"type":"meta","roop":"rakshak","crisis":true}
data: {"type":"token","text":"I am "}
data: {"type":"token","text":"here. "}
…
data: {"type":"done","roop":"rakshak","crisis":true}
```

The client (`lib/api.ts`) parses these into a typed `ConverseChunk`
generator.

## Secrets

Configure these once via `supabase secrets set`:

```bash
supabase secrets set GEMINI_API_KEY=...
# SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY are auto-injected.
```

## Deploy

```bash
# from repo root
./supabase/scripts/sync-brain.sh
supabase functions deploy converse --project-ref <your-ref>
```

`brain.md` is `.gitignore`-d in the function directory so the markdown only
lives in `docs/` in version control. The sync script copies it into place
just before deploy so the function bundle reads it at cold-start.

## Why ship the brain prompt as a file (not inline TS)

Two reasons. First: the docs are the source of truth and we don't want
prompt drift between the app's docs and the live system. Second: prompt
caching on the model side keys on a stable prefix. Reading the same bytes
every cold-start gives the cache something to bite on.
