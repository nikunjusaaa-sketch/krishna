/** Time-of-day helpers. Mirrors brain v3 §15. */

export type TimeOfDay = 'morning' | 'midday' | 'evening' | 'late_night';

export function timeOfDay(now: Date = new Date()): TimeOfDay {
  const h = now.getHours();
  if (h >= 5 && h < 10) return 'morning';
  if (h >= 10 && h < 17) return 'midday';
  if (h >= 17 && h < 22) return 'evening';
  return 'late_night';
}
