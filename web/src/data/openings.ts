import type { TimeOfDay } from '../lib/time';

export interface HomeOpening {
  readonly text: string;
  readonly seedToChat: string;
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
  ],
  evening: [
    {
      text: 'The evening is softening. How was your day, really?',
      seedToChat: 'The evening is softening. How was your day, really?',
    },
  ],
  late_night: [
    {
      text: 'It\u2019s late. I\u2019m still here. Tell me anything.',
      seedToChat: 'It\u2019s late. I\u2019m still here. Tell me anything.',
    },
  ],
};
