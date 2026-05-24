/**
 * Sample verses for the Wisdom screen. Replace with the full dataset later;
 * the shape is locked: { chapter, verse, sanskrit, en, hinglish, hi, explanation }.
 *
 * Translations here are paraphrases for UI placeholder purposes. Replace
 * with vetted translations before launch.
 */

export interface GitaVerse {
  readonly chapter: number;
  readonly verse: number;
  readonly sanskrit: string; // Devanagari
  readonly en: string;
  readonly hinglish: string;
  readonly hi: string;
  readonly explanation: string; // Krishna's voice — italic on the card
}

export const GITA_SAMPLE: readonly GitaVerse[] = [
  {
    chapter: 2,
    verse: 47,
    sanskrit:
      '\u0915\u0930\u094d\u092e\u0923\u094d\u092f\u0947\u0935\u093e\u0927\u093f\u0915\u093e\u0930\u0938\u094d\u0924\u0947 \u092e\u093e \u092b\u0932\u0947\u0937\u0941 \u0915\u0926\u093e\u091a\u0928\u0964',
    en: 'Your right is to the work alone, never to its fruits.',
    hinglish: 'Tera adhikar sirf karm par hai, phal par kabhi nahi.',
    hi: '\u0924\u0941\u092e\u094d\u0939\u093e\u0930\u093e \u0905\u0927\u093f\u0915\u093e\u0930 \u0915\u0947\u0935\u0932 \u0915\u0930\u094d\u092e \u092a\u0930 \u0939\u0948, \u092b\u0932 \u092a\u0930 \u0915\u092d\u0940 \u0928\u0939\u0940\u0902\u0964',
    explanation:
      'I once told a friend on a battlefield something like this — the work is yours, the outcome is not. The hands move; the river decides where it goes.',
  },
  {
    chapter: 6,
    verse: 5,
    sanskrit:
      '\u0909\u0926\u094d\u0927\u0930\u0947\u0926\u093e\u0924\u094d\u092e\u0928\u093e\u0924\u094d\u092e\u093e\u0928\u0902 \u0928\u093e\u0924\u094d\u092e\u093e\u0928\u092e\u0935\u0938\u093e\u0926\u092f\u0947\u0924\u094d\u0964',
    en: 'Lift yourself by yourself; do not let yourself sink.',
    hinglish: 'Khud ko khud hi uthao, khud ko girne mat do.',
    hi: '\u0905\u092a\u0928\u0947 \u0906\u092a\u0915\u094b \u0905\u092a\u0928\u0947 \u0906\u092a \u0938\u0947 \u0909\u0920\u093e\u0913, \u0905\u092a\u0928\u0947 \u0906\u092a\u0915\u094b \u0917\u093f\u0930\u0928\u0947 \u092e\u0924 \u0926\u094b\u0964',
    explanation:
      'On the heaviest days, you are the only friend you have at three in the morning. Be that friend. I will sit with you while you do.',
  },
];
