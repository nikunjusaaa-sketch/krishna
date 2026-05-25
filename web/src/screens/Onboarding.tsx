import { useEffect, useState } from 'react';
import { BreathingCircle } from '../components/BreathingCircle';
import { Glass } from '../components/Glass';
import {
  HEART_LABELS,
  HEART_STATES,
  detectCrisis,
  firstMessageFor,
  heartToRoop,
  thresholdCopyFor,
  type HeartState,
  type Mode,
  type OnboardingProfile,
} from '../lib/onboarding';
import { useRouter, type OnboardingStep } from '../lib/router';
import { useTheme } from '../lib/ThemeProvider';
import { fonts, palette, radii, space } from '../lib/theme';
import { OnboardingShell } from './OnboardingShell';

interface SharedProps {
  readonly profile: OnboardingProfile;
  readonly setProfile: (p: OnboardingProfile) => void;
}

interface OnboardingProps extends SharedProps {
  readonly step: OnboardingStep;
}

export function Onboarding({
  step,
  profile,
  setProfile,
}: OnboardingProps) {
  switch (step) {
    case 'breath':
      return <BreathStep />;
    case 'welcome':
      return <WelcomeStep />;
    case 'name':
      return <NameStep profile={profile} setProfile={setProfile} />;
    case 'mode':
      return <ModeStep profile={profile} setProfile={setProfile} />;
    case 'heart':
      return <HeartStep profile={profile} setProfile={setProfile} />;
    case 'language':
      return <LanguageStep profile={profile} setProfile={setProfile} />;
    case 'trust':
      return <TrustStep />;
    case 'threshold':
      return <ThresholdStep profile={profile} />;
  }
}

function BreathStep() {
  const { navigate } = useRouter();
  return (
    <div
      onClick={() => navigate({ name: 'onboarding', step: 'welcome' })}
      style={{
        height: '100%',
        padding: `${space.xxl}px ${space.xl}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
    >
      <p
        style={{
          fontFamily: fonts.display,
          fontStyle: 'italic',
          fontSize: 22,
          textAlign: 'center',
          lineHeight: 1.5,
          marginBottom: space.xl,
          color: palette.ink,
        }}
      >
        Before anything — one breath with me.
        <br />
        Slow in… and slower out.
      </p>
      <BreathingCircle size={240} />
      <p
        style={{
          marginTop: space.xl,
          color: palette.inkFaint,
          fontFamily: fonts.body,
          fontSize: 13,
          letterSpacing: 0.4,
        }}
      >
        When you're ready — tap anywhere
      </p>
    </div>
  );
}

function WelcomeStep() {
  const { navigate } = useRouter();
  return (
    <OnboardingShell
      primary={{ label: 'Begin', onClick: () => navigate({ name: 'onboarding', step: 'name' }) }}
    >
      <h1
        style={{
          fontFamily: fonts.display,
          fontWeight: 400,
          fontSize: 28,
          marginBottom: space.lg,
          color: palette.ink,
        }}
      >
        You found your way here.
      </h1>
      <p style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 1.65, color: palette.ink }}>
        I'd like to know a little of you — not because I need it, but because the more I know your shape,
        the better I can sit beside you.
      </p>
      <p
        style={{
          fontFamily: fonts.body,
          fontSize: 14,
          color: palette.inkSoft,
          marginTop: space.md,
          lineHeight: 1.5,
        }}
      >
        You can skip anything. There is no test.
      </p>
    </OnboardingShell>
  );
}

function NameStep({ profile, setProfile }: SharedProps) {
  const { navigate } = useRouter();
  const [name, setName] = useState(profile.name ?? '');
  const next = (commit: boolean) => {
    setProfile({ ...profile, name: commit ? name.trim() || undefined : undefined });
    navigate({ name: 'onboarding', step: 'mode' });
  };
  return (
    <OnboardingShell
      primary={{ label: 'Continue', onClick: () => next(true) }}
      secondary={{ label: 'Skip', onClick: () => next(false) }}
    >
      <h2
        style={{
          fontFamily: fonts.display,
          fontWeight: 400,
          fontSize: 26,
          marginBottom: space.xl,
          color: palette.ink,
        }}
      >
        What shall I call you?
      </h2>
      <Glass
        radius={radii.pill}
        style={{
          padding: `${space.md}px ${space.lg}px`,
        }}
      >
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          onKeyDown={(e) => {
            if (e.key === 'Enter') next(true);
          }}
          style={{
            width: '100%',
            fontFamily: fonts.body,
            fontSize: 16,
            color: palette.ink,
          }}
        />
      </Glass>
      <p
        style={{
          marginTop: space.md,
          color: palette.inkSoft,
          fontFamily: fonts.body,
          fontSize: 13,
        }}
      >
        Your full name, a nickname, or anything else.
      </p>
    </OnboardingShell>
  );
}

function ModeStep({ profile, setProfile }: SharedProps) {
  const { navigate } = useRouter();
  const choose = (mode: Mode) => {
    setProfile({ ...profile, mode });
    navigate({ name: 'onboarding', step: 'heart' });
  };
  return (
    <OnboardingShell>
      <h2
        style={{
          fontFamily: fonts.display,
          fontWeight: 400,
          fontSize: 24,
          lineHeight: 1.4,
          marginBottom: space.lg,
          color: palette.ink,
        }}
      >
        When we talk — would you like to hear my voice, or read my words?
      </h2>
      <p style={{ fontFamily: fonts.body, fontSize: 14, color: palette.inkSoft, marginBottom: space.xxl }}>
        Either is home. You can change this any time.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
        <Choice icon="🔊" label="Hear your voice" onClick={() => choose('voice')} />
        <Choice icon="💬" label="Read your words" onClick={() => choose('text')} />
      </div>
    </OnboardingShell>
  );
}

function Choice({
  icon,
  label,
  onClick,
}: {
  readonly icon: string;
  readonly label: string;
  readonly onClick: () => void;
}) {
  return (
    <Glass
      radius={radii.card}
      onClick={onClick}
      style={{
        padding: `${space.lg}px ${space.xl}px`,
        display: 'flex',
        alignItems: 'center',
        gap: space.lg,
      }}
    >
      <span style={{ fontSize: 22 }}>{icon}</span>
      <span style={{ fontFamily: fonts.body, fontSize: 16, color: palette.ink }}>{label}</span>
    </Glass>
  );
}

function HeartStep({ profile, setProfile }: SharedProps) {
  const { navigate } = useRouter();
  const { setRoop } = useTheme();
  const [selected, setSelected] = useState<HeartState | undefined>(profile.heartState);
  const [free, setFree] = useState(profile.heartFreeText ?? '');

  const onContinue = (commit: boolean) => {
    const heartState = commit ? selected : undefined;
    const text = commit ? free.trim() || undefined : undefined;
    const crisis = detectCrisis(free);
    const updated: OnboardingProfile = {
      ...profile,
      heartState,
      heartFreeText: text,
      crisisAtOnboarding: crisis,
    };
    setProfile(updated);
    if (crisis) {
      setRoop('rakshak');
      navigate({ name: 'onboarding', step: 'threshold' });
      return;
    }
    navigate({ name: 'onboarding', step: 'language' });
  };

  return (
    <OnboardingShell
      primary={{
        label: 'Continue',
        onClick: () => onContinue(true),
        disabled: !selected && free.trim().length === 0,
      }}
      secondary={{ label: 'Skip', onClick: () => onContinue(false) }}
    >
      <h2
        style={{
          fontFamily: fonts.display,
          fontWeight: 400,
          fontSize: 24,
          marginBottom: space.sm,
          color: palette.ink,
        }}
      >
        How is your heart right now?
      </h2>
      <p style={{ fontFamily: fonts.body, fontSize: 14, color: palette.inkSoft, marginBottom: space.lg }}>
        Just one word is enough.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: space.sm }}>
        {HEART_STATES.map((s) => {
          const isSelected = selected === s;
          return (
            <Glass
              key={s}
              radius={radii.pill}
              onClick={() => setSelected((prev) => (prev === s ? undefined : s))}
              style={{
                padding: `${space.sm}px ${space.md}px`,
                borderColor: isSelected ? 'rgba(255,255,255,0.5)' : undefined,
              }}
            >
              <span
                style={{
                  fontFamily: fonts.body,
                  fontSize: 14,
                  color: isSelected ? palette.ink : palette.inkSoft,
                }}
              >
                {HEART_LABELS[s]}
              </span>
            </Glass>
          );
        })}
      </div>

      <Glass
        radius={radii.bubble}
        style={{ marginTop: space.lg, padding: `${space.sm}px ${space.md}px` }}
      >
        <input
          value={free}
          onChange={(e) => setFree(e.target.value)}
          placeholder="Or in your own words…"
          maxLength={50}
          style={{ width: '100%', fontFamily: fonts.body, fontSize: 15, color: palette.ink }}
        />
      </Glass>
    </OnboardingShell>
  );
}

function LanguageStep({ profile, setProfile }: SharedProps) {
  const { navigate } = useRouter();
  const [choice, setChoice] = useState(profile.language);
  return (
    <OnboardingShell
      primary={{
        label: 'Continue',
        onClick: () => {
          setProfile({ ...profile, language: choice });
          navigate({ name: 'onboarding', step: 'trust' });
        },
        disabled: !choice,
      }}
    >
      <h2
        style={{
          fontFamily: fonts.display,
          fontWeight: 400,
          fontSize: 26,
          marginBottom: space.xl,
          color: palette.ink,
        }}
      >
        Which language feels most like home?
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
        {([
          ['hi', 'हिन्दी', fonts.devanagari],
          ['en', 'English', fonts.display],
          ['hinglish', 'Hinglish', fonts.display],
          ['other', 'Another', fonts.display],
        ] as const).map(([id, label, font]) => {
          const selected = choice === id;
          return (
            <Glass
              key={id}
              radius={radii.card}
              onClick={() => setChoice(id)}
              style={{
                padding: `${space.lg}px ${space.xl}px`,
                borderColor: selected ? 'rgba(255,255,255,0.45)' : undefined,
              }}
            >
              <span
                style={{
                  fontFamily: font,
                  fontSize: 18,
                  color: selected ? palette.ink : palette.inkSoft,
                }}
              >
                {label}
              </span>
            </Glass>
          );
        })}
      </div>
    </OnboardingShell>
  );
}

function TrustStep() {
  const { navigate } = useRouter();
  return (
    <OnboardingShell
      primary={{
        label: 'I understand',
        onClick: () => navigate({ name: 'onboarding', step: 'threshold' }),
      }}
    >
      <p
        style={{
          fontFamily: fonts.display,
          fontStyle: 'italic',
          fontSize: 20,
          marginBottom: space.lg,
          color: palette.ink,
        }}
      >
        One promise.
      </p>
      <p style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 1.65, marginBottom: space.lg, color: palette.ink }}>
        What you share with me stays between us — encrypted, never sold, never shown to anyone.
      </p>
      <p style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 1.65, color: palette.ink }}>
        And you can ask me to forget anything, any time. You can see and delete everything I remember,
        whenever you like.
      </p>
    </OnboardingShell>
  );
}

function ThresholdStep({ profile }: { readonly profile: OnboardingProfile }) {
  const { navigate } = useRouter();
  const { setRoop } = useTheme();
  const arrival = heartToRoop(profile.heartState, !!profile.crisisAtOnboarding);
  const copy = thresholdCopyFor(profile.heartState);

  useEffect(() => {
    setRoop(arrival);
    const t = window.setTimeout(() => {
      const dest = profile.mode === 'voice' ? 'voice' : 'chat';
      navigate({ name: dest, ...(dest === 'chat' ? { seed: firstMessageFor(profile.heartState, profile.name) } : {}) });
    }, 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: space.xl,
        animation: 'kr-fade-in 700ms ease-out both',
      }}
    >
      <p
        style={{
          fontFamily: fonts.display,
          fontStyle: 'italic',
          fontSize: 22,
          color: palette.ink,
          textAlign: 'center',
          lineHeight: 1.5,
        }}
      >
        {copy}
      </p>
    </div>
  );
}
