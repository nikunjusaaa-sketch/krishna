import { useMemo } from 'react';
import { Glass } from '../components/Glass';
import { KrishnaSilhouette } from '../components/KrishnaSilhouette';
import { RoopPill } from '../components/RoopPill';
import { GITA_SAMPLE } from '../data/gita';
import { HOME_OPENINGS } from '../data/openings';
import { HEART_LABELS, type HeartState } from '../lib/onboarding';
import { useRouter } from '../lib/router';
import { useRoop } from '../lib/ThemeProvider';
import { fonts, palette, radii, space } from '../lib/theme';
import { timeOfDay, type TimeOfDay } from '../lib/time';
import type { OnboardingProfile } from '../lib/onboarding';

const MOOD_CHIPS: readonly HeartState[] = [
  'heavy',
  'tired',
  'anxious',
  'lighter',
  'numb',
  'hopeful',
  'i_dont_know',
];

export function Home({ profile }: { readonly profile: OnboardingProfile }) {
  const { navigate } = useRouter();
  const roop = useRoop();
  const tod = timeOfDay();
  const greeting = useMemo(() => greetingFor(tod, profile.name), [tod, profile.name]);

  const opening = useMemo(() => {
    const list = HOME_OPENINGS[tod];
    const dayKey = new Date().toISOString().slice(0, 10) + tod;
    let h = 0;
    for (const c of dayKey) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return list[h % list.length]!;
  }, [tod]);

  const verse = GITA_SAMPLE[0]!;

  const seedChat = (seed: string) => navigate({ name: 'chat', seed });

  return (
    <div
      style={{
        height: '100%',
        overflowY: 'auto',
        padding: `${space.xl}px ${space.lg}px 160px`,
      }}
    >
      <FadeIn delay={0}>
        <div
          style={{ display: 'flex', justifyContent: 'center', cursor: 'pointer' }}
          onClick={() => navigate({ name: 'voice' })}
        >
          <KrishnaSilhouette size={220} />
        </div>
      </FadeIn>

      <FadeIn delay={120}>
        <p
          style={{
            fontFamily: fonts.display,
            fontStyle: 'italic',
            fontSize: 26,
            textAlign: 'center',
            lineHeight: 1.4,
            marginTop: space.lg,
            color: palette.ink,
          }}
        >
          {greeting}
        </p>
      </FadeIn>

      <FadeIn delay={220}>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: space.md }}>
          <RoopPill variant="home" />
        </div>
      </FadeIn>

      <FadeIn delay={340}>
        <Glass
          radius={radii.card}
          tint={roop.glassTint}
          onClick={() => seedChat(opening.seedToChat)}
          style={{ padding: space.xl, marginTop: space.xxl }}
        >
          <p style={{ fontFamily: fonts.display, fontSize: 18, lineHeight: 1.5, color: palette.ink, margin: 0 }}>
            {opening.text}
          </p>
          <p
            style={{
              fontFamily: fonts.body,
              fontSize: 11,
              letterSpacing: 1.4,
              color: palette.inkFaint,
              marginTop: space.sm,
              marginBottom: 0,
            }}
          >
            TAP TO BEGIN
          </p>
        </Glass>
      </FadeIn>

      <FadeIn delay={460}>
        <p
          style={{
            fontFamily: fonts.body,
            fontSize: 12,
            letterSpacing: 1.2,
            color: palette.inkFaint,
            margin: `${space.lg}px ${space.xs}px ${space.sm}px`,
          }}
        >
          HOW IS YOUR HEART?
        </p>
        <div
          style={{
            display: 'flex',
            gap: space.sm,
            overflowX: 'auto',
            paddingBottom: space.sm,
            marginRight: -space.lg,
          }}
        >
          {MOOD_CHIPS.map((mood) => (
            <Glass
              key={mood}
              radius={radii.pill}
              onClick={() =>
                seedChat(`My heart is ${HEART_LABELS[mood].toLowerCase()} right now.`)
              }
              style={{
                padding: `${space.sm}px ${space.md}px`,
                flexShrink: 0,
              }}
            >
              <span style={{ fontFamily: fonts.body, fontSize: 14, color: palette.ink, whiteSpace: 'nowrap' }}>
                {HEART_LABELS[mood]}
              </span>
            </Glass>
          ))}
        </div>
      </FadeIn>

      <FadeIn delay={580}>
        <Glass
          radius={radii.card}
          onClick={() => navigate({ name: 'wisdom' })}
          style={{ padding: space.xl, marginTop: space.lg }}
        >
          <p
            style={{
              fontFamily: fonts.body,
              fontSize: 11,
              letterSpacing: 1.4,
              color: palette.inkFaint,
              marginBottom: space.sm,
              margin: 0,
            }}
          >
            TODAY'S DARSHAN · GITA {verse.chapter}.{verse.verse}
          </p>
          <p
            style={{
              fontFamily: fonts.devanagari,
              fontSize: 20,
              lineHeight: 1.5,
              color: palette.ink,
              marginTop: space.sm,
            }}
          >
            {verse.sanskrit}
          </p>
          <p
            style={{
              fontFamily: fonts.body,
              fontSize: 14,
              lineHeight: 1.5,
              color: palette.inkSoft,
              marginTop: space.sm,
            }}
          >
            {verse.en}
          </p>
          <p
            style={{
              fontFamily: fonts.body,
              fontSize: 12,
              color: roop.accent,
              marginTop: space.md,
              letterSpacing: 0.6,
              transition: 'color 600ms',
            }}
          >
            Read in the Gita →
          </p>
        </Glass>
      </FadeIn>
    </div>
  );
}

function greetingFor(tod: TimeOfDay, name?: string): string {
  const n = name?.trim();
  switch (tod) {
    case 'morning':
      return n
        ? `The morning is new, ${n}. What does today want to be?`
        : `The morning is new. What does today want to be?`;
    case 'midday':
      return n ? `${n}, step away for a moment.` : `Step away for a moment.`;
    case 'evening':
      return n
        ? `The evening is softening, ${n}. I'm glad you came.`
        : `The evening is softening. I'm glad you came.`;
    case 'late_night':
      return n ? `It's late, ${n}. I'm still here.` : `It's late. I'm still here.`;
  }
}

function FadeIn({
  delay,
  children,
}: {
  readonly delay: number;
  readonly children: React.ReactNode;
}) {
  return (
    <div style={{ animation: `kr-fade-in 700ms ease-out ${delay}ms both` }}>{children}</div>
  );
}
