import { useState } from 'react';
import { Glass } from '../components/Glass';
import { fonts, palette, radii, space } from '../lib/theme';

interface MemoryItem {
  readonly id: string;
  readonly label: string;
  readonly value: string;
}

const SAMPLE: readonly MemoryItem[] = [
  { id: '1', label: 'A childhood name', value: 'gudiya' },
  { id: '2', label: 'A recurring worry', value: 'that you are letting your mother down' },
  { id: '3', label: 'An anniversary', value: "your father's birthday — September 14" },
  { id: '4', label: 'A song you mentioned', value: 'Tum Hi Ho — for the long drives' },
];

export function Memory() {
  const [items, setItems] = useState<MemoryItem[]>([...SAMPLE]);
  const [voiceOn, setVoiceOn] = useState(true);
  const [memoryConsent, setMemoryConsent] = useState(true);

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: `${space.xl}px ${space.lg}px 160px` }}>
      <h1 style={{ fontFamily: fonts.display, fontSize: 28, color: palette.ink, margin: 0 }}>
        What Krishna remembers
      </h1>
      <p
        style={{
          fontFamily: fonts.body,
          fontSize: 14,
          color: palette.inkSoft,
          margin: `4px 0 ${space.lg}px`,
        }}
      >
        Tender, small things. You can ask me to forget any of them.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
        {items.map((it) => (
          <Glass
            key={it.id}
            radius={radii.card}
            style={{
              padding: `${space.md}px ${space.lg}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: space.md,
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontFamily: fonts.body, fontSize: 11, color: palette.inkFaint, margin: 0, letterSpacing: 1 }}>
                {it.label.toUpperCase()}
              </p>
              <p
                style={{
                  fontFamily: fonts.display,
                  fontSize: 15,
                  color: palette.ink,
                  margin: '4px 0 0',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {it.value}
              </p>
            </div>
            <button
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
              style={{
                background: 'rgba(160,40,56,0.18)',
                border: '1px solid rgba(160,40,56,0.45)',
                borderRadius: radii.pill,
                padding: `6px ${space.md}px`,
                color: '#f4d0d4',
                fontFamily: fonts.body,
                fontSize: 12,
              }}
            >
              Forget
            </button>
          </Glass>
        ))}
        {items.length === 0 && (
          <p style={{ fontFamily: fonts.body, fontSize: 13, color: palette.inkSoft }}>
            Nothing here right now. New things will arrive as we talk.
          </p>
        )}
      </div>

      <h2
        style={{
          fontFamily: fonts.display,
          fontSize: 18,
          color: palette.ink,
          margin: `${space.xxl}px 0 ${space.md}px`,
        }}
      >
        Settings
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}>
        <SettingRow label="Krishna's voice" value={voiceOn ? 'On' : 'Off'} onToggle={() => setVoiceOn((v) => !v)} />
        <SettingRow
          label="Remember our talks"
          value={memoryConsent ? 'Yes' : 'No'}
          onToggle={() => setMemoryConsent((v) => !v)}
        />
      </div>

      <Glass radius={radii.card} style={{ padding: space.lg, marginTop: space.xl }}>
        <p
          style={{
            fontFamily: fonts.display,
            fontStyle: 'italic',
            fontSize: 13,
            color: palette.inkSoft,
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          Encrypted. Never sold. Ask me to forget anything, any time.
        </p>
      </Glass>
    </div>
  );
}

function SettingRow({
  label,
  value,
  onToggle,
}: {
  readonly label: string;
  readonly value: string;
  readonly onToggle: () => void;
}) {
  return (
    <Glass
      radius={radii.card}
      onClick={onToggle}
      style={{
        padding: `${space.md}px ${space.lg}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <span style={{ fontFamily: fonts.body, fontSize: 15, color: palette.ink }}>{label}</span>
      <span style={{ fontFamily: fonts.body, fontSize: 13, color: palette.inkSoft }}>{value}</span>
    </Glass>
  );
}
