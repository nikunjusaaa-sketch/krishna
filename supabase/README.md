# Supabase backend

## One-time setup

```bash
# Link this repo to your Supabase project
supabase link --project-ref <your-ref>

# Run the migration (creates profile/sessions/messages/safety_flags + RLS)
supabase db push

# Set secrets (these never leave the function — never bundle in app)
supabase secrets set GEMINI_API_KEY=...
# Optional later:
#   supabase secrets set ANTHROPIC_API_KEY=...
#   supabase secrets set ELEVENLABS_API_KEY=...

# In the dashboard: Authentication → Providers → enable "Anonymous sign-ins".
# The app uses anon auth so first-run users get a JWT instantly.
```

## Deploy the converse function

```bash
# from repo root — copies the brain markdown next to the function
./supabase/scripts/sync-brain.sh
supabase functions deploy converse --project-ref <your-ref>
```

## App env

After deploy, set in `.env` (and as EAS secrets for builds):

```
EXPO_PUBLIC_SUPABASE_URL=https://<your-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key from project settings>
```

These are public-by-design (the anon key is in the app bundle; RLS is what
protects data). Server-only secrets (Gemini, ElevenLabs, service role) are
NEVER in `.env` or the app bundle.

## Verifying RLS

```sql
-- Sign in as user A, insert a message, then sign in as user B and run:
select count(*) from messages;            -- → 0 for B
select count(*) from messages where user_id = '<A id>';  -- → 0 for B
```

If either of those returns rows, the policies are off. The migration
ships them on; do not disable.
