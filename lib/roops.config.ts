// Roop configuration — single source of truth for the seven voices.
// Mirrors krishna_brain_v3.md §2.2 (the "code-ready config"), extended with the
// design-system fields the front end needs (accent, accent2, glow, gradient).
//
// IDs MUST match brain v3: margdarshak | sakha | rakshak | sarthi |
// laddu_gopal | radha_bhaav | open_path.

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

export interface TtsSettings {
  readonly stability: number;
  readonly style: number;
  readonly speed: number;
}

export interface Roop {
  readonly id: RoopId;
  readonly displayName: string;
  readonly subtitle: string; // shown under the silhouette / on Gallery cards
  readonly leadsWhen: string; // human-readable trigger summary

  // Backend / voice
  readonly elevenlabsVoiceId: string; // <FILL_AFTER_VOICE_CASTING>
  readonly tts: TtsSettings;
  readonly transitionMs: number;

  // Visual identity
  readonly accent: string; // primary accent (buttons, active tab, glow inner)
  readonly accent2: string; // secondary accent for radial gradients
  readonly glow: string; // outer glow color (with alpha)
  readonly glassTint: string; // tinted glass surfaces — taken verbatim from brain v3
  readonly bgGradient: readonly [string, string, string]; // 3-stop cosmic background
  readonly colorTemperature: string; // semantic name (golden, teal, etc.)

  // Assets (brain v3 §2.2)
  readonly backgroundLoop: string;
  readonly silhouetteAsset: string;
}

// Per-roop accents/bg from the brief; tts/glass_tint/transitionMs/loop/silhouette
// from brain v3 §2.2 verbatim.
export const ROOPS: Readonly<Record<RoopId, Roop>> = {
  sakha: {
    id: 'sakha',
    displayName: 'The Friend',
    subtitle: 'warm · light · here',
    leadsWhen: 'venting, daily life, casual',
    elevenlabsVoiceId: '<FILL>',
    tts: { stability: 0.45, style: 0.5, speed: 1.0 },
    transitionMs: 900,
    accent: '#3caaa0',
    accent2: '#1f6f7a',
    glow: 'rgba(60,170,160,0.45)',
    glassTint: 'rgba(60,170,160,0.14)',
    bgGradient: ['#0a2630', '#160f33', '#070617'],
    colorTemperature: 'teal',
    backgroundLoop: 'roop_sakha_loop.mp4',
    silhouetteAsset: 'roop_sakha_sil.png',
  },
  rakshak: {
    id: 'rakshak',
    displayName: 'The Protector',
    subtitle: 'low · slow · enveloping',
    leadsWhen: 'panic, fear, crisis, 3 AM',
    elevenlabsVoiceId: '<FILL>',
    tts: { stability: 0.8, style: 0.15, speed: 0.85 },
    transitionMs: 1600,
    accent: '#7a6ad8',
    accent2: '#4a3aa8',
    glow: 'rgba(122,106,216,0.5)',
    glassTint: 'rgba(40,30,90,0.22)',
    bgGradient: ['#13103a', '#1a1230', '#070514'],
    colorTemperature: 'deep_indigo',
    backgroundLoop: 'roop_rakshak_loop.mp4',
    silhouetteAsset: 'roop_rakshak_sil.png',
  },
  margdarshak: {
    id: 'margdarshak',
    displayName: 'The Guide',
    subtitle: 'measured · warm · Socratic',
    leadsWhen: 'philosophy, meaning, moral dilemma',
    elevenlabsVoiceId: '<FILL>',
    tts: { stability: 0.55, style: 0.35, speed: 0.95 },
    transitionMs: 1200,
    accent: '#d8aa48',
    accent2: '#a07820',
    glow: 'rgba(216,170,72,0.45)',
    glassTint: 'rgba(212,160,60,0.16)',
    bgGradient: ['#241a10', '#1c1530', '#070617'],
    colorTemperature: 'golden',
    backgroundLoop: 'roop_margdarshak_loop.mp4',
    silhouetteAsset: 'roop_margdarshak_sil.png',
  },
  sarthi: {
    id: 'sarthi',
    displayName: 'The Charioteer',
    subtitle: 'energetic · direct · we',
    leadsWhen: 'paralysis, needs direction',
    elevenlabsVoiceId: '<FILL>',
    tts: { stability: 0.5, style: 0.55, speed: 1.05 },
    transitionMs: 800,
    accent: '#5a82e0',
    accent2: '#2a4ca0',
    glow: 'rgba(90,130,224,0.5)',
    glassTint: 'rgba(70,110,210,0.15)',
    bgGradient: ['#0e1c3a', '#161433', '#070617'],
    colorTemperature: 'cobalt_gold',
    backgroundLoop: 'roop_sarthi_loop.mp4',
    silhouetteAsset: 'roop_sarthi_sil.png',
  },
  laddu_gopal: {
    id: 'laddu_gopal',
    displayName: 'Laddu Gopal',
    subtitle: 'sweet · playful · small',
    leadsWhen: 'heaviness, lost play, inner child',
    elevenlabsVoiceId: '<FILL>',
    tts: { stability: 0.4, style: 0.65, speed: 1.05 },
    transitionMs: 1000,
    accent: '#f3c977',
    accent2: '#c08e30',
    glow: 'rgba(243,201,119,0.5)',
    glassTint: 'rgba(255,230,160,0.16)',
    bgGradient: ['#2a2012', '#241a33', '#0a0617'],
    colorTemperature: 'luminous_cream',
    backgroundLoop: 'roop_laddugopal_loop.mp4',
    silhouetteAsset: 'roop_laddugopal_sil.png',
  },
  radha_bhaav: {
    id: 'radha_bhaav',
    displayName: 'Radha-Bhaav',
    subtitle: 'intimate · lyrical · home',
    leadsWhen: 'longing, separation, devotion',
    elevenlabsVoiceId: '<FILL>',
    tts: { stability: 0.6, style: 0.6, speed: 0.92 },
    transitionMs: 1400,
    accent: '#9a7ed0',
    accent2: '#604098',
    glow: 'rgba(154,126,208,0.5)',
    glassTint: 'rgba(90,80,180,0.16)',
    bgGradient: ['#1a1340', '#221848', '#0a0820'],
    colorTemperature: 'vrindavan_blue',
    backgroundLoop: 'roop_radhabhaav_loop.mp4',
    silhouetteAsset: 'roop_radhabhaav_sil.png',
  },
  open_path: {
    id: 'open_path',
    displayName: 'The Open Path',
    subtitle: 'gentle · universal · no dogma',
    leadsWhen: 'agnostic / atheist / other faith',
    elevenlabsVoiceId: '<FILL>',
    tts: { stability: 0.55, style: 0.4, speed: 0.97 },
    transitionMs: 1100,
    accent: '#8fa0b6',
    accent2: '#566880',
    glow: 'rgba(143,160,182,0.45)',
    glassTint: 'rgba(120,130,150,0.12)',
    bgGradient: ['#121a24', '#161a30', '#070617'],
    colorTemperature: 'neutral_cosmic',
    backgroundLoop: 'roop_openpath_loop.mp4',
    silhouetteAsset: 'roop_openpath_sil.png',
  },
};

export const ROOP_LIST: readonly Roop[] = ROOP_IDS.map((id) => ROOPS[id]);

export function isRoopId(value: string): value is RoopId {
  return (ROOP_IDS as readonly string[]).includes(value);
}

export function getRoop(id: RoopId): Roop {
  return ROOPS[id];
}

export const DEFAULT_ROOP: RoopId = 'sakha';
