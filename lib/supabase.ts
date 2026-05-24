import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createClient,
  type SupabaseClient,
  type User,
} from '@supabase/supabase-js';

/**
 * Typed Supabase client.
 *
 * - Persists the auth session in AsyncStorage so the JWT survives reloads.
 * - Disables URL detection (we're not a web app; no email magic-link flow).
 * - Bootstraps an anonymous sign-in on first launch — every device gets a
 *   stable `auth.uid()` instantly, which makes RLS work without forcing the
 *   user through a sign-up wall.
 *
 * The anon key here is PUBLIC by design: RLS is what protects data, not the
 * key. Server-only secrets (Gemini, ElevenLabs, service role) are NEVER in
 * the client and NEVER in this file.
 */

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

let client: SupabaseClient | null = null;

export function isConfigured(): boolean {
  return !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
}

export function getSupabase(): SupabaseClient {
  if (client) return client;
  if (!isConfigured()) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env.',
    );
  }
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
  return client;
}

/**
 * Ensures the user is signed in (anonymously if needed) and returns the User.
 * Safe to call on every cold start — idempotent after the first success.
 */
export async function ensureAnonUser(): Promise<User | null> {
  if (!isConfigured()) return null;
  const supabase = getSupabase();
  const { data } = await supabase.auth.getUser();
  if (data.user) return data.user;
  const { data: signedIn, error } = await supabase.auth.signInAnonymously();
  if (error) {
    console.warn('[supabase] anon sign-in failed:', error.message);
    return null;
  }
  return signedIn.user;
}

/** Functions endpoint for /converse. */
export function functionsUrl(name: string): string {
  return `${SUPABASE_URL}/functions/v1/${name}`;
}

export async function getAccessToken(): Promise<string | null> {
  if (!isConfigured()) return null;
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
