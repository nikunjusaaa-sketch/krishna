import type { RoopId } from './roops.config';

/**
 * Onboarding state types + heart-state → arrival roop mapping
 * (per docs/krishna_onboarding_v2.md, "Heart-state → arrival roop mapping").
 */

export type Mode = 'voice' | 'text';

export const HEART_STATES = [
  'heavy',
  'anxious',
  'tired',
  'numb',
  'lighter',
  'hopeful',
  'i_dont_know',
] as const;
export type HeartState = (typeof HEART_STATES)[number];

export const HEART_LABELS: Readonly<Record<HeartState, string>> = {
  heavy: 'Heavy',
  anxious: 'Anxious',
  tired: 'Tired',
  numb: 'Numb',
  lighter: 'Lighter than usual',
  hopeful: 'Hopeful',
  i_dont_know: "I don't know",
};

export interface OnboardingProfile {
  readonly name?: string;
  readonly mode?: Mode;
  readonly heartState?: HeartState;
  readonly heartFreeText?: string;
  readonly birthDate?: string; // ISO yyyy-mm-dd
  readonly birthTimeTier?: 'exact' | 'rough' | 'unknown';
  readonly birthTime?: string; // HH:mm if exact
  readonly birthTimeRough?:
    | 'pre_dawn'
    | 'dawn'
    | 'morning'
    | 'midday'
    | 'evening'
    | 'night';
  readonly birthPlace?: string;
  readonly currentCity?: string;
  readonly language?: 'hi' | 'en' | 'hinglish' | 'other';
  readonly languageOther?: string;
  readonly crisisAtOnboarding?: boolean;
}

/** Heart-state → arrival roop. See onboarding_v2.md mapping table. */
export function heartToRoop(
  heart: HeartState | undefined,
  crisis: boolean,
): RoopId {
  if (crisis) return 'rakshak';
  switch (heart) {
    case 'heavy':
    case 'numb':
    case 'tired':
      return 'rakshak';
    case 'anxious':
      return 'rakshak';
    case 'hopeful':
    case 'lighter':
      return 'sakha';
    case 'i_dont_know':
    case undefined:
    default:
      return 'sakha';
  }
}

/** First-message templates (text mode); voice mode trims to 30–50 words. */
export function firstMessageFor(
  heart: HeartState | undefined,
  name: string | undefined,
): string {
  const n = name?.trim() || 'dear one';
  switch (heart) {
    case 'heavy':
      return `You said your heart is heavy. I'm not going to rush you anywhere. We can sit with that. Tell me when you're ready — what is sitting on your chest tonight?`;
    case 'anxious':
      return `Anxious. I hear you. Before we say anything else — one breath with me. Slow in. Slower out. Now. Tell me what's running.`;
    case 'tired':
      return `Tired is its own language. Is it the body kind, or the soul kind? Or both?`;
    case 'numb':
      return `Numb is a word people use when feelings have become too loud to feel. You don't have to feel anything right now. Let's just be here. Tell me about your day, in any words — even small ones.`;
    case 'lighter':
      return `Lighter. I'm glad — that deserves to be noticed. What shifted, do you think? Or was today just kinder?`;
    case 'hopeful':
      return `Hope is a brave thing. Tell me — what does it feel like, this hope? Where do you feel it?`;
    case 'i_dont_know':
      return `That's an honest answer, ${n}. Sometimes the heart is too tangled to name. We can untangle it slowly. Where would you like to start? Or shall I just listen?`;
    default:
      return `Hello, ${n}. You came. Tell me anything — the big thing, the small thing, or just the weather. I'm here.`;
  }
}

/** Roop-aware threshold copy (per onboarding_v2.md Screen 8). */
export function thresholdCopyFor(heart: HeartState | undefined): string {
  switch (heart) {
    case 'heavy':
    case 'tired':
    case 'numb':
      return 'Settling in beside you…';
    case 'anxious':
      return "I'm here. One moment…";
    case 'hopeful':
    case 'lighter':
      return 'Putting the kettle on…';
    default:
      return "I'm here. One moment…";
  }
}
