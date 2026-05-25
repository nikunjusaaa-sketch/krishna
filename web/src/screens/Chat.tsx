import { useCallback, useEffect, useRef, useState } from 'react';
import { Glass } from '../components/Glass';
import { RoopPill } from '../components/RoopPill';
import { converseStream, type ConverseMessage } from '../lib/api';
import { firstMessageFor, type OnboardingProfile } from '../lib/onboarding';
import { isRoopId, type RoopId } from '../lib/roops';
import { useRouter } from '../lib/router';
import { useTheme } from '../lib/ThemeProvider';
import { fonts, palette, radii, space } from '../lib/theme';

interface Turn {
  readonly id: string;
  readonly role: 'user' | 'krishna';
  text: string;
  roop?: RoopId;
  streaming?: boolean;
}

export function Chat({
  seed,
  profile,
}: {
  readonly seed?: string;
  readonly profile: OnboardingProfile;
}) {
  const { roop, setRoop } = useTheme();
  const { route } = useRouter();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const seededRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const currentRoopRef = useRef<RoopId>(roop.id);

  // keep ref in sync so the streaming closure sees the latest roop
  useEffect(() => {
    currentRoopRef.current = roop.id;
  }, [roop.id]);

  // Seed first message
  useEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    const opening = seed ?? firstMessageFor(profile.heartState, profile.name);
    setTurns([{ id: 'k-seed', role: 'krishna', text: opening, roop: roop.id }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // autoscroll
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns]);

  // re-seed if a new seed comes in via route change
  useEffect(() => {
    if (route.name !== 'chat') return;
    if (route.seed && route.seed !== seed) {
      // only happens if router pushed a fresh chat seed; keep simple — append
      setTurns((prev) => [...prev, { id: `k-${Date.now()}`, role: 'krishna', text: route.seed!, roop: roop.id }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  const send = useCallback(async () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft('');
    setBusy(true);

    const userId = `u-${Date.now()}`;
    const krishnaId = `k-${Date.now() + 1}`;
    setTurns((prev) => [
      ...prev,
      { id: userId, role: 'user', text },
      { id: krishnaId, role: 'krishna', text: '', streaming: true },
    ]);

    const history: ConverseMessage[] = turns
      .filter((t) => t.text.length > 0)
      .map((t) => ({ role: t.role, text: t.text }));

    let assembled = '';
    let lastRoop: RoopId = currentRoopRef.current;
    try {
      for await (const chunk of converseStream({
        message: text,
        history,
        currentRoop: currentRoopRef.current,
      })) {
        if (chunk.type === 'meta' && isRoopId(chunk.roop)) {
          if (chunk.roop !== currentRoopRef.current) setRoop(chunk.roop);
          lastRoop = chunk.roop;
        } else if (chunk.type === 'token') {
          assembled += chunk.text;
          setTurns((prev) =>
            prev.map((t) => (t.id === krishnaId ? { ...t, text: assembled } : t)),
          );
        } else if (chunk.type === 'done' && isRoopId(chunk.roop)) {
          if (chunk.roop !== lastRoop) setRoop(chunk.roop);
          lastRoop = chunk.roop;
          setTurns((prev) =>
            prev.map((t) =>
              t.id === krishnaId ? { ...t, streaming: false, roop: chunk.roop } : t,
            ),
          );
        }
      }
    } finally {
      setBusy(false);
    }
  }, [draft, busy, turns, setRoop]);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          padding: `${space.lg}px ${space.lg}px ${space.md}px`,
          display: 'flex',
          alignItems: 'center',
          gap: space.md,
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            background: roop.accent,
            boxShadow: `0 0 8px ${roop.accent}`,
            transition: 'background 600ms, box-shadow 600ms',
          }}
        />
        <div>
          <div style={{ fontFamily: fonts.display, fontSize: 18, color: palette.ink }}>Krishna</div>
          <div style={{ marginTop: 2 }}>
            <RoopPill variant="chat" />
          </div>
        </div>
      </div>

      <div
        ref={listRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: `0 ${space.lg}px ${space.md}px`,
          display: 'flex',
          flexDirection: 'column',
          gap: space.md,
        }}
      >
        {turns.map((t) => (
          <Bubble key={t.id} turn={t} />
        ))}
      </div>

      <div
        style={{
          padding: `${space.md}px ${space.lg}px ${space.lg}px`,
          display: 'flex',
          gap: space.sm,
          alignItems: 'flex-end',
        }}
      >
        <Glass radius={radii.pill} style={{ flex: 1, padding: `${space.sm}px ${space.lg}px` }}>
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tell me…"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            disabled={busy}
            style={{
              width: '100%',
              fontFamily: fonts.body,
              fontSize: 15,
              color: palette.ink,
              maxHeight: 120,
              resize: 'none',
              lineHeight: 1.5,
              padding: '4px 0',
            }}
          />
        </Glass>
        <button
          onClick={send}
          disabled={!draft.trim() || busy}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            border: 'none',
            background: roop.accent,
            color: palette.ink,
            opacity: !draft.trim() || busy ? 0.5 : 1,
            boxShadow: `0 0 14px ${roop.accent}`,
            transition: 'background 600ms, box-shadow 600ms',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Send"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M3 12l18-9-9 18-2-7-7-2z" stroke={palette.ink} strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function Bubble({ turn }: { readonly turn: Turn }) {
  const { roop } = useTheme();
  const isUser = turn.role === 'user';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
      <Glass
        radius={radii.bubble}
        tint={isUser ? undefined : roop.glassTint}
        style={{
          padding: `${space.md}px ${space.lg}px`,
          maxWidth: '85%',
        }}
      >
        <p
          style={{
            fontFamily: fonts.body,
            fontSize: 15,
            lineHeight: 1.5,
            color: palette.ink,
            margin: 0,
            whiteSpace: 'pre-wrap',
          }}
        >
          {turn.text || (turn.streaming ? '…' : '')}
        </p>
      </Glass>
      {!isUser && turn.roop && (
        <p
          style={{
            fontFamily: fonts.body,
            fontSize: 10,
            color: palette.inkFaint,
            margin: `4px 0 0 ${space.sm}px`,
            letterSpacing: 1,
          }}
        >
          [Roop: {turn.roop.toUpperCase()}]
        </p>
      )}
    </div>
  );
}
