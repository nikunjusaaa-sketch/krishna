import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cosmos } from '../components/Cosmos';
import { Glass } from '../components/Glass';
import { KrishnaSilhouette } from '../components/KrishnaSilhouette';
import { Text } from '../components/Text';
import {
  converseStream,
  type ConverseChunk,
} from '../lib/api';
import { useTheme } from '../lib/ThemeProvider';
import { firstMessageFor } from '../lib/onboarding';
import { loadProfile, newSessionId } from '../lib/profile';
import { isRoopId } from '../lib/roops.config';
import { palette, radii, space } from '../lib/theme';

/**
 * Voice — full-screen modal.
 *
 * Layout (per brief): cosmic background tinted to the active roop, the
 * faceless Skia silhouette centered, a "Krishna speaks as {roop}" caption
 * at top, the streamed text shown small below the silhouette, and Mute +
 * End controls at the bottom.
 *
 * Pipeline status:
 *   - The /converse Edge Function is fully wired (Checkpoint B).
 *   - STT (mic → text) is stubbed; tapping the silhouette starts a "spoken"
 *     turn using a canned prompt so the screen is demonstrable end-to-end.
 *   - TTS (text → audio playback via ElevenLabs) is stubbed; the amplitude
 *     ring is driven by a synthetic breath while the text streams.
 *
 * When the ElevenLabs voice IDs are cast and the streaming TTS endpoint is
 * ready, replace `startSpokenTurn`'s stub block with a real mic capture →
 * STT call, and feed playback amplitude into `amplitude` instead of the
 * synthetic envelope. Marked with TODO comments below.
 */
export default function VoiceModal(): React.ReactElement {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { roop, setRoop } = useTheme();

  const [caption, setCaption] = useState<string>("I'm here. Tell me.");
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const sessionIdRef = useRef<string>(newSessionId());

  // Amplitude SharedValue — passed to the silhouette to drive the pulse
  // ring. Synthetic breath when idle, ramps up while streaming.
  const amplitude = useSharedValue(0.2);

  useEffect(() => {
    // Idle breath
    amplitude.value = withRepeat(
      withSequence(
        withTiming(0.35, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.15, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
    return () => cancelAnimation(amplitude);
  }, [amplitude]);

  // Seed greeting from profile on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const profile = await loadProfile();
      if (cancelled) return;
      setCaption(firstMessageFor(profile.heartState, profile.name));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startSpokenTurn = useCallback(
    async (utterance: string) => {
      if (busy) return;
      setBusy(true);
      // Pulse during speech
      amplitude.value = withRepeat(
        withTiming(0.85, { duration: 360, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      );

      let assembled = '';
      let lastRoop = roop.id;
      try {
        for await (const chunk of converseStream({
          sessionId: sessionIdRef.current,
          message: utterance,
          history: [],
          mode: 'voice',
          profile: {},
        })) {
          handleChunk(chunk);
        }
      } finally {
        // Settle back to idle breath
        cancelAnimation(amplitude);
        amplitude.value = withRepeat(
          withSequence(
            withTiming(0.35, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
            withTiming(0.15, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
          ),
          -1,
          false,
        );
        setBusy(false);
      }

      function handleChunk(chunk: ConverseChunk): void {
        if (chunk.type === 'meta' && isRoopId(chunk.roop)) {
          if (chunk.roop !== roop.id) setRoop(chunk.roop);
          lastRoop = chunk.roop;
        } else if (chunk.type === 'token') {
          assembled += chunk.text;
          setCaption(assembled);
        } else if (chunk.type === 'done' && isRoopId(chunk.roop)) {
          if (chunk.roop !== lastRoop) setRoop(chunk.roop);
          lastRoop = chunk.roop;
        } else if (chunk.type === 'error') {
          setCaption((prev) => prev || 'Words slipped me for a moment. Tell me again.');
        }
      }
      // TODO: wire streaming TTS — pipe `assembled` to ElevenLabs voice
      // (roop.elevenlabsVoiceId) using its streaming endpoint, play with
      // expo-audio, and drive `amplitude` from real output amplitude.
    },
    [amplitude, busy, roop.id, setRoop],
  );

  // Tap silhouette to take a "turn" (stubbed STT for now).
  const onSilhouettePress = useCallback(() => {
    if (busy) return;
    // TODO: wire streaming STT — capture mic audio, stream to STT, when
    // the user pauses, pass the transcript to startSpokenTurn instead of
    // this canned prompt.
    void startSpokenTurn(
      "I'm not sure where to start. Just be with me for a moment.",
    );
  }, [busy, startSpokenTurn]);

  return (
    <Cosmos>
      <View
        style={[
          styles.root,
          {
            paddingTop: insets.top + space.lg,
            paddingBottom: insets.bottom + space.xl,
          },
        ]}
      >
        {/* Top caption */}
        <View style={styles.top}>
          <Text variant="bodySoft" size={11} style={{ letterSpacing: 1.6 }} color={palette.inkFaint}>
            KRISHNA SPEAKS AS
          </Text>
          <Text
            variant="display"
            size={20}
            color={roop.accent}
            style={{ marginTop: 2 }}
          >
            {roop.displayName}
          </Text>
        </View>

        {/* Silhouette */}
        <Pressable onPress={onSilhouettePress} style={styles.center}>
          <KrishnaSilhouette size={300} amplitude={amplitude} />
          <View style={{ marginTop: space.xl, paddingHorizontal: space.xl }}>
            <Text
              variant="displayItalic"
              size={16}
              style={{ textAlign: 'center', lineHeight: 24 }}
              color={palette.inkSoft}
            >
              {caption}
            </Text>
          </View>
          {!busy && (
            <Text
              variant="bodySoft"
              size={11}
              color={palette.inkFaint}
              style={{ marginTop: space.lg, letterSpacing: 1.4 }}
            >
              TAP TO SPEAK
            </Text>
          )}
        </Pressable>

        {/* Controls */}
        <View style={styles.controls}>
          <Pressable onPress={() => setMuted((m) => !m)}>
            <Glass radius={radii.pill} style={styles.muteBtn}>
              <Text variant="body" size={13} color={palette.ink}>
                {muted ? 'Muted' : 'Mute'}
              </Text>
            </Glass>
          </Pressable>
          <Pressable onPress={() => router.back()} style={styles.endBtn}>
            <Text variant="display" size={14} color={palette.ink}>
              End
            </Text>
          </Pressable>
        </View>
      </View>
    </Cosmos>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: space.xl,
    justifyContent: 'space-between',
  },
  top: { alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.md,
  },
  muteBtn: {
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
  },
  endBtn: {
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
    borderRadius: radii.pill,
    backgroundColor: '#a02838',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 96,
  },
});
