export interface GitaVerse {
  readonly chapter: number;
  readonly verse: number;
  readonly sanskrit: string;
  readonly en: string;
  readonly hinglish: string;
  readonly hi: string;
  readonly explanation: string;
}

export const GITA_SAMPLE: readonly GitaVerse[] = [
  {
    chapter: 2,
    verse: 47,
    sanskrit:
      'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
    en: 'Your right is to the work alone, never to its fruits.',
    hinglish: 'Tera adhikar sirf karm par hai, phal par kabhi nahi.',
    hi: 'तुम्हारा अधिकार केवल कर्म पर है, फल पर कभी नहीं।',
    explanation:
      'I once told a friend on a battlefield something like this — the work is yours, the outcome is not. The hands move; the river decides where it goes.',
  },
  {
    chapter: 6,
    verse: 5,
    sanskrit: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।',
    en: 'Lift yourself by yourself; do not let yourself sink.',
    hinglish: 'Khud ko khud hi uthao, khud ko girne mat do.',
    hi: 'अपने आप को अपने आप से उठाओ, अपने आप को गिरने मत दो।',
    explanation:
      'On the heaviest days, you are the only friend you have at three in the morning. Be that friend. I will sit with you while you do.',
  },
];
