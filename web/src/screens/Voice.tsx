import { useCallback, useEffect, useRef, useState } from 'react';
import { Cosmos } from '../components/Cosmos';
import { Glass } from '../components/Glass';
import { KrishnaSilhouette } from '../components/KrishnaSilhouette';
import { converseStream } from '../lib/api';
import { firstMessageFor, type OnboardingProfile } from '../lib/onboarding';
import { isRoopId } from '../lib/roops';
import { useRouter } from '../lib/router';
import { useTheme } from '../lib/ThemeProvider';
import { fonts, palette, radii, space } from '../lib/theme';

export function Voice({ profile }: { readonly profile: OnboardingProfile }) {
  const { navigate } = useRouter();
  const { roop, setRoop } = useTheme();
  const [caption, setCaption] = useState(firstMessageFor(profile.heartState, profile.name));
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const [amplitude, setAmplitude] = useState(0.2);
  const ampTimer = useRef<number | null>(null);

  // idle breath when not speaking
  useEffect(() => {
    if (busy) return;
    let phase = 0;
    const id = window.setInterval(() => {
      phase += 0.06;
      setAmplitude(0.25 + Math.sin(phase) * 0.15);
    }, 80);
    return () => window.clearInterval(id);
  }, [busy]);

  const startTurn = useCallback(
    async (utterance: string) => {
      if (busy) return;
      setBusy(true);
      // pulse amplitude rapidly while "speaking"
      let phase = 0;
      ampTimer.current = window.setInterval(() => {
        phase += 0.4;
        setAmplitude(0.55 + Math.abs(Math.sin(phase)) * 0.35);
      }, 60);

      let assembled = '';
      try {
        for await (const chunk of converseStream({
          message: utterance,
          history: [],
          currentRoop: roop.id,
        })) {
          if (chunk.type === 'meta' && isRoopId(chunk.roop)) {
            if (chunk.roop !== roop.id) setRoop(chunk.roop);
          } else if (chunk.type === 'token') {
            assembled += chunk.text;
            setCaption(assembled);
          } else if (chunk.type === 'done' && isRoopId(chunk.roop)) {
            if (chunk.roop !== roop.id) setRoop(chunk.roop);
          }
        }
      } finally {
        if (ampTimer.current !== null) {
          window.clearInterval(ampTimer.current);
          ampTimer.current = null;
        }
        setBusy(false);
      }
    },
    [busy, roop.id, setRoop],
  );

  const onSilhouettePress = () => {
    if (busy) return;
    void startTurn("I'm not sure where to start. Just be with me for a moment.");
  };

  return (
    <Cosmos>
      <div
        style={{
          height: '100%',
          padding: `${space.xl}px ${space.xl}px ${space.xl}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <p
            style={{
              fontFamily: fonts.body,
              fontSize: 11,
              letterSpacing: 1.6,
              color: palette.inkFaint,
              margin: 0,
            }}
          >
            KRISHNA SPEAKS AS
          </p>
          <p
            style={{
              fontFamily: fonts.display,
              fontSize: 20,
              color: roop.accent,
              marginTop: 2,
              transition: 'color 600ms',
            }}
          >
            {roop.displayName}
          </p>
        </div>

        <div
          onClick={onSilhouettePress}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: busy ? 'default' : 'pointer',
          }}
        >
          <KrishnaSilhouette size={300} amplitude={amplitude} />
          <p
            style={{
              fontFamily: fonts.display,
              fontStyle: 'italic',
              fontSize: 16,
              textAlign: 'center',
              lineHeight: 1.5,
              marginTop: space.xl,
              color: palette.inkSoft,
              maxWidth: 460,
              padding: `0 ${space.xl}px`,
            }}
          >
            {caption}
          </p>
          {!busy && (
            <p
              style={{
                fontFamily: fonts.body,
                fontSize: 11,
                letterSpacing: 1.4,
                color: palette.inkFaint,
                marginTop: space.lg,
              }}
            >
              CLICK SILHOUETTE TO SPEAK
            </p>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: `0 ${space.md}px`,
          }}
        >
          <Glass
            radius={radii.pill}
            onClick={() => setMuted((m) => !m)}
            style={{ padding: `${space.md}px ${space.xl}px` }}
          >
            <span style={{ fontFamily: fonts.body, fontSize: 13, color: palette.ink }}>
              {muted ? 'Muted' : 'Mute'}
            </span>
          </Glass>
          <button
            onClick={() => navigate({ name: 'home' })}
            style={{
              padding: `${space.md}px ${space.xl}px`,
              borderRadius: radii.pill,
              background: '#a02838',
              border: 'none',
              minWidth: 96,
              fontFamily: fonts.display,
              fontSize: 14,
              color: palette.ink,
            }}
          >
            End
          </button>
        </div>
      </div>
    </Cosmos>
  );
}
