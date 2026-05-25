import { useState } from 'react';
import { Glass } from '../components/Glass';
import { GITA_SAMPLE } from '../data/gita';
import { useRouter } from '../lib/router';
import { fonts, palette, radii, space } from '../lib/theme';

type Lang = 'en' | 'hinglish' | 'hi';

export function Wisdom() {
  const { navigate } = useRouter();
  const [lang, setLang] = useState<Lang>('en');
  const v = GITA_SAMPLE[0]!;
  const translation = lang === 'en' ? v.en : lang === 'hinglish' ? v.hinglish : v.hi;

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: `${space.xl}px ${space.lg}px ${space.xxl}px` }}>
      <button
        onClick={() => navigate({ name: 'home' })}
        style={{
          background: 'transparent',
          border: 'none',
          color: palette.inkSoft,
          fontFamily: fonts.body,
          fontSize: 13,
          padding: `${space.sm}px 0`,
        }}
      >
        ← Back
      </button>

      <h1 style={{ fontFamily: fonts.display, fontSize: 28, color: palette.ink, margin: `${space.md}px 0 0` }}>
        The Gita
      </h1>
      <p
        style={{
          fontFamily: fonts.body,
          fontSize: 14,
          color: palette.inkSoft,
          margin: `4px 0 ${space.lg}px`,
        }}
      >
        Chapter {v.chapter} · Verse {v.verse}
      </p>

      <Glass radius={radii.card} style={{ padding: space.xl }}>
        <p
          style={{
            fontFamily: fonts.devanagari,
            fontSize: 22,
            lineHeight: 1.5,
            color: palette.ink,
            margin: 0,
          }}
        >
          {v.sanskrit}
        </p>

        <div
          style={{
            display: 'flex',
            gap: space.sm,
            marginTop: space.lg,
            marginBottom: space.lg,
          }}
        >
          {(
            [
              ['en', 'English'],
              ['hinglish', 'Hinglish'],
              ['hi', 'हिन्दी'],
            ] as const
          ).map(([id, label]) => {
            const active = lang === id;
            return (
              <button
                key={id}
                onClick={() => setLang(id)}
                style={{
                  background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                  border: `1px solid ${active ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.12)'}`,
                  borderRadius: radii.pill,
                  padding: `${space.sm}px ${space.md}px`,
                  color: active ? palette.ink : palette.inkSoft,
                  fontFamily: id === 'hi' ? fonts.devanagari : fonts.body,
                  fontSize: 13,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <p
          style={{
            fontFamily: lang === 'hi' ? fonts.devanagari : fonts.body,
            fontSize: 15,
            lineHeight: 1.6,
            color: palette.inkSoft,
            margin: 0,
          }}
        >
          {translation}
        </p>

        <p
          style={{
            fontFamily: fonts.display,
            fontStyle: 'italic',
            fontSize: 15,
            lineHeight: 1.6,
            color: palette.ink,
            marginTop: space.lg,
          }}
        >
          {v.explanation}
        </p>
      </Glass>
    </div>
  );
}
