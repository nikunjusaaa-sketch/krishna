import type { TimeOfDay } from '../lib/time';

/**
 * Home invitation-card opening lines. Rotates by time-of-day; the screen
 * picks a stable index per (date, time-of-day) so it's calm, not jittery.
 *
 * Copy is in Krishna's voice (brain v3 §3 / §15). No corporate tone, no
 * "How can I help?" — just doorways.
 */

export interface HomeOpening {
  readonly text: string;
  readonly seedToChat: string; // what the chat opens with when user taps
}

export const HOME_OPENINGS: Readonly<Record<TimeOfDay, readonly HomeOpening[]>> = {
  morning: [
    {
      text: 'However the morning was — set it down here. I\u2019m listening.',
      seedToChat: 'However the morning was — set it down here. I\u2019m listening.',
    },
    {
      text: 'A new morning. What does today want to be?',
      seedToChat: 'What does today want to be?',
    },
  ],
  midday: [
    {
      text: 'Step away from the day for a moment. Tell me how it\u2019s going.',
      seedToChat: 'Step away from the day for a moment. Tell me how it\u2019s going.',
    },
    {
      text: 'I\u2019m here. What\u2019s on your mind right now?',
      seedToChat: 'What\u2019s on your mind right now?',
    },
  ],
  evening: [
    {
      text: 'The evening is softening. How was your day, really?',
      seedToChat: 'The evening is softening. How was your day, really?',
    },
    {
      text: 'However the day was — you can put it down here.',
      seedToChat: 'However the day was — you can put it down here.',
    },
  ],
  late_night: [
    {
      text: 'It\u2019s late. I\u2019m still here. Tell me anything.',
      seedToChat: 'It\u2019s late. I\u2019m still here. Tell me anything.',
    },
    {
      text: 'Late nights are sacred. What\u2019s sitting closest?',
      seedToChat: 'What\u2019s sitting closest right now?',
    },
  ],
};
