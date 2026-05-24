import { getItem, StorageKeys } from './storage';
import type { OnboardingProfile } from './onboarding';

/**
 * Loads the onboarding profile from SecureStore, returning {} on miss or
 * parse error. The full soul-portrait (childhood name, etc.) lives in the
 * Supabase `profile` table; this is the local snapshot Chat & Home use to
 * personalize the first turn before the network round-trip.
 */
export async function loadProfile(): Promise<OnboardingProfile> {
  const raw = await getItem(StorageKeys.profile);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as OnboardingProfile;
  } catch {
    return {};
  }
}

/** Generates a stable-ish session id. Real one is created server-side. */
export function newSessionId(): string {
  // RFC4122-ish v4 — collision-resistant enough for client-generated ids
  // since the server reconciles via the messages table on each turn.
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex: string[] = [];
  for (let i = 0; i < 16; i++) hex.push(bytes[i]!.toString(16).padStart(2, '0'));
  return (
    hex.slice(0, 4).join('') +
    '-' +
    hex.slice(4, 6).join('') +
    '-' +
    hex.slice(6, 8).join('') +
    '-' +
    hex.slice(8, 10).join('') +
    '-' +
    hex.slice(10, 16).join('')
  );
}
