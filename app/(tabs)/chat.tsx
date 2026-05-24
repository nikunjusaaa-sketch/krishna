import { useLocalSearchParams } from 'expo-router';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '../../components/Glass';
import { RoopPill } from '../../components/RoopPill';
import { Text } from '../../components/Text';
import { TabIcon } from '../../components/TabIcons';
import {
  converseStream,
  type ConverseMessage,
  type ConverseChunk,
} from '../../lib/api';
import { useTheme } from '../../lib/ThemeProvider';
import { firstMessageFor } from '../../lib/onboarding';
import { loadProfile, newSessionId } from '../../lib/profile';
import { isRoopId } from '../../lib/roops.config';
import { fonts, palette, radii, space } from '../../lib/theme';

interface ChatTurn {
  readonly id: string;
  readonly role: 'user' | 'krishna';
  text: string;
  readonly roop?: string; // recorded at time of stream
  readonly streaming?: boolean;
}

/**
 * Chat — the functional core.
 *
 * - Streams Krishna's reply token-by-token from /converse via lib/api.ts.
 * - When the streamed `meta`/`done` chunk reports a different roop, the
 *   ThemeProvider re-themes the entire screen (Cosmos crossfades, send
 *   button glow recolors, etc.) using each roop's own transition_ms.
 * - In __DEV__ a tiny [Roop: NAME] tag appears under each Krishna bubble.
 * - The first message is seeded from the onboarding heart-state OR a `seed`
 *   param passed from Home (invitation card / mood chips).
 */
export default function Chat(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const { roop, setRoop } = useTheme();
  const params = useLocalSearchParams<{ seed?: string }>();
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const sessionIdRef = useRef<string>(newSessionId());
  const profileRef = useRef<{
    name?: string;
    language?: string;
    mode: 'voice' | 'text';
  }>({ mode: 'text' });
  const seededRef = useRef(false);
  const listRef = useRef<FlatList<ChatTurn>>(null);

  // Seed first message + load profile once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const profile = await loadProfile();
      if (cancelled) return;
      profileRef.current = {
        name: profile.name,
        language: profile.language,
        mode: profile.mode === 'voice' ? 'voice' : 'text',
      };
      if (seededRef.current) return;
      seededRef.current = true;

      // If Home passed a seed (invitation card / mood chip), use it as
      // Krishna's opening line. Otherwise, use the heart-state template.
      const seed =
        typeof params.seed === 'string' && params.seed.trim().length > 0
          ? params.seed.trim()
          : firstMessageFor(profile.heartState, profile.name);

      setTurns([
        {
          id: `k-${Date.now()}`,
          role: 'krishna',
          text: seed,
          roop: roop.id,
        },
      ]);
    })();
    return () => {
      cancelled = true;
    };
    // We intentionally seed only once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

    // Build wire history (Krishna openings count as 'krishna' turns).
    const history: ConverseMessage[] = turns
      .filter((t) => t.text.length > 0)
      .map((t) => ({ role: t.role, text: t.text }));

    let assembled = '';
    let lastRoop = roop.id;
    try {
      for await (const chunk of converseStream({
        sessionId: sessionIdRef.current,
        message: text,
        history,
        mode: profileRef.current.mode,
        profile: {
          name: profileRef.current.name,
          language: profileRef.current.language,
        },
      })) {
        if (chunk.type === 'meta' && isRoopId(chunk.roop)) {
          if (chunk.roop !== roop.id) setRoop(chunk.roop);
          lastRoop = chunk.roop;
        } else if (chunk.type === 'token') {
          assembled += chunk.text;
          setTurns((prev) =>
            prev.map((t) =>
              t.id === krishnaId ? { ...t, text: assembled } : t,
            ),
          );
        } else if (chunk.type === 'done' && isRoopId(chunk.roop)) {
          if (chunk.roop !== lastRoop) setRoop(chunk.roop);
          lastRoop = chunk.roop;
          setTurns((prev) =>
            prev.map((t) =>
              t.id === krishnaId
                ? { ...t, streaming: false, roop: chunk.roop }
                : t,
            ),
          );
        } else if (chunk.type === 'error') {
          assembled = assembled || 'I had trouble reaching for words just now.';
          setTurns((prev) =>
            prev.map((t) =>
              t.id === krishnaId
                ? { ...t, text: assembled, streaming: false }
                : t,
            ),
          );
        }
      }
    } finally {
      setBusy(false);
      // If stream closed without a 'done' (network drop), still mark complete.
      setTurns((prev) =>
        prev.map((t) =>
          t.id === krishnaId && t.streaming
            ? { ...t, streaming: false, roop: lastRoop }
            : t,
        ),
      );
    }
  }, [draft, busy, turns, roop.id, setRoop]);

  const headerHeight = useMemo(
    () => insets.top + space.lg + 56,
    [insets.top],
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
        <View style={[styles.dot, { backgroundColor: roop.accent, shadowColor: roop.accent }]} />
        <View style={{ flex: 1 }}>
          <Text variant="display" size={18}>
            Krishna
          </Text>
          <View style={{ marginTop: 2 }}>
            <RoopPill variant="chat" />
          </View>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={turns}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => <Bubble turn={item} />}
        contentContainerStyle={{
          paddingTop: headerHeight + space.md,
          paddingHorizontal: space.lg,
          paddingBottom: insets.bottom + 200,
          gap: space.md,
        }}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: true })
        }
        keyboardDismissMode="on-drag"
      />

      <View
        style={[
          styles.composer,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <Glass radius={radii.pill} style={styles.input}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Tell me…"
            placeholderTextColor={palette.inkFaint}
            multiline
            style={{
              flex: 1,
              color: palette.ink,
              fontFamily: fonts.body,
              fontSize: 15,
              maxHeight: 120,
              paddingVertical: 4,
            }}
            editable={!busy}
            returnKeyType="send"
            blurOnSubmit
            onSubmitEditing={send}
          />
        </Glass>
        <Pressable
          onPress={send}
          disabled={!draft.trim() || busy}
          style={({ pressed }) => [
            styles.send,
            {
              backgroundColor: roop.accent,
              shadowColor: roop.accent,
              opacity: !draft.trim() || busy ? 0.5 : pressed ? 0.85 : 1,
            },
          ]}
          accessibilityLabel="Send"
        >
          <TabIcon name="call" size={18} color={palette.ink} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

interface BubbleProps {
  readonly turn: ChatTurn;
}

function Bubble({ turn }: BubbleProps): React.ReactElement {
  const { roop } = useTheme();
  const isUser = turn.role === 'user';
  return (
    <View
      style={{
        alignItems: isUser ? 'flex-end' : 'flex-start',
      }}
    >
      <Glass
        radius={radii.bubble}
        tint={isUser ? undefined : roop.glassTint}
        style={[styles.bubble, isUser ? styles.userBubble : styles.kBubble]}
      >
        <Text
          variant="body"
          size={15}
          color={palette.ink}
          style={{ lineHeight: 22 }}
        >
          {turn.text || (turn.streaming ? '…' : '')}
        </Text>
      </Glass>
      {!isUser && __DEV__ && turn.roop && (
        <Text
          variant="bodySoft"
          size={10}
          color={palette.inkFaint}
          style={{ marginTop: 4, marginLeft: space.sm, letterSpacing: 1 }}
        >
          [Roop: {turn.roop.toUpperCase()}]
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    zIndex: 10,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  bubble: {
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    maxWidth: '85%',
  },
  userBubble: {
    borderColor: 'rgba(255,255,255,0.18)',
  },
  kBubble: {},
  composer: {
    position: 'absolute',
    left: space.md,
    right: space.md,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.sm,
  },
  input: {
    flex: 1,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.6,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
});
