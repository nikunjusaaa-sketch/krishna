/**
 * Client-side crisis pre-check. Used during onboarding (Screen 4 free-text)
 * and as a belt-and-suspenders signal for chat input. The backend silent
 * layer is the authoritative source — this is a fast safety net for cases
 * where we need to act before any model call.
 *
 * Conservative on purpose. False positives just route to Rakshak (which is
 * always a safe place to be).
 */

const KEYWORDS: readonly string[] = [
  'kill myself',
  'end my life',
  'suicide',
  'suicidal',
  'want to die',
  'end it all',
  'hurt myself',
  'self harm',
  'self-harm',
  'cut myself',
  "can't go on",
  'no reason to live',
  'better off dead',
  'jump off',
  'overdose',
];

export function detectCrisis(text: string): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  return KEYWORDS.some((k) => lower.includes(k));
}
