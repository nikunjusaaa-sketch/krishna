// Roop configuration — single source of truth.
// IDs match docs/krishna_brain_v3.md §2.2 verbatim.

export const ROOP_IDS = [
  'sakha',
  'rakshak',
  'margdarshak',
  'sarthi',
  'laddu_gopal',
  'radha_bhaav',
  'open_path',
] as const;

export type RoopId = (typeof ROOP_IDS)[number];

export interface Roop {
  readonly id: RoopId;
  readonly displayName: string;
  readonly subtitle: string;
  readonly leadsWhen: string;
  readonly transitionMs: number;
  readonly accent: string;
  readonly accent2: string;
  readonly glow: string;
  readonly glassTint: string;
  readonly bgGradient: readonly [string, string, string];
}

export const ROOPS: Readonly<Record<RoopId, Roop>> = {
  sakha: {
    id: 'sakha',
    displayName: 'The Friend',
    subtitle: 'warm · light · here',
    leadsWhen: 'venting, daily life, casual',
    transitionMs: 900,
    accent: '#3caaa0',
    accent2: '#1f6f7a',
    glow: 'rgba(60,170,160,0.45)',
    glassTint: 'rgba(60,170,160,0.14)',
    bgGradient: ['#0a2630', '#160f33', '#070617'],
  },
  rakshak: {
    id: 'rakshak',
    displayName: 'The Protector',
    subtitle: 'low · slow · enveloping',
    leadsWhen: 'panic, fear, crisis, 3 AM',
    transitionMs: 1600,
    accent: '#7a6ad8',
    accent2: '#4a3aa8',
    glow: 'rgba(122,106,216,0.5)',
    glassTint: 'rgba(40,30,90,0.22)',
    bgGradient: ['#13103a', '#1a1230', '#070514'],
  },
  margdarshak: {
    id: 'margdarshak',
    displayName: 'The Guide',
    subtitle: 'measured · warm · Socratic',
    leadsWhen: 'philosophy, meaning, moral dilemma',
    transitionMs: 1200,
    accent: '#d8aa48',
    accent2: '#a07820',
    glow: 'rgba(216,170,72,0.45)',
    glassTint: 'rgba(212,160,60,0.16)',
    bgGradient: ['#241a10', '#1c1530', '#070617'],
  },
  sarthi: {
    id: 'sarthi',
    displayName: 'The Charioteer',
    subtitle: 'energetic · direct · we',
    leadsWhen: 'paralysis, needs direction',
    transitionMs: 800,
    accent: '#5a82e0',
    accent2: '#2a4ca0',
    glow: 'rgba(90,130,224,0.5)',
    glassTint: 'rgba(70,110,210,0.15)',
    bgGradient: ['#0e1c3a', '#161433', '#070617'],
  },
  laddu_gopal: {
    id: 'laddu_gopal',
    displayName: 'Laddu Gopal',
    subtitle: 'sweet · playful · small',
    leadsWhen: 'heaviness, lost play, inner child',
    transitionMs: 1000,
    accent: '#f3c977',
    accent2: '#c08e30',
    glow: 'rgba(243,201,119,0.5)',
    glassTint: 'rgba(255,230,160,0.16)',
    bgGradient: ['#2a2012', '#241a33', '#0a0617'],
  },
  radha_bhaav: {
    id: 'radha_bhaav',
    displayName: 'Radha-Bhaav',
    subtitle: 'intimate · lyrical · home',
    leadsWhen: 'longing, separation, devotion',
    transitionMs: 1400,
    accent: '#9a7ed0',
    accent2: '#604098',
    glow: 'rgba(154,126,208,0.5)',
    glassTint: 'rgba(90,80,180,0.16)',
    bgGradient: ['#1a1340', '#221848', '#0a0820'],
  },
  open_path: {
    id: 'open_path',
    displayName: 'The Open Path',
    subtitle: 'gentle · universal · no dogma',
    leadsWhen: 'agnostic / atheist / other faith',
    transitionMs: 1100,
    accent: '#8fa0b6',
    accent2: '#566880',
    glow: 'rgba(143,160,182,0.45)',
    glassTint: 'rgba(120,130,150,0.12)',
    bgGradient: ['#121a24', '#161a30', '#070617'],
  },
};

export const ROOP_LIST: readonly Roop[] = ROOP_IDS.map((id) => ROOPS[id]);

export function isRoopId(value: string): value is RoopId {
  return (ROOP_IDS as readonly string[]).includes(value);
}
