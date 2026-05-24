// Server-side crisis pre-check — last line of defense if the silent layer
// fails to flag. Conservative on purpose; false positives just route to
// Rakshak (which is always a safe place to be).

const KEYWORDS: readonly string[] = [
  "kill myself",
  "end my life",
  "suicide",
  "suicidal",
  "want to die",
  "end it all",
  "hurt myself",
  "self harm",
  "self-harm",
  "cut myself",
  "can't go on",
  "no reason to live",
  "better off dead",
  "jump off",
  "overdose",
];

export function detectCrisis(text: string): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  return KEYWORDS.some((k) => lower.includes(k));
}
