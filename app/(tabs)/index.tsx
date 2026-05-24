import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeIn } from '../../components/FadeIn';
import { Glass } from '../../components/Glass';
import { KrishnaSilhouette } from '../../components/KrishnaSilhouette';
import { RoopPill } from '../../components/RoopPill';
import { Text } from '../../components/Text';
import { GITA_SAMPLE } from '../../data/gita_sample';
import { HOME_OPENINGS } from '../../data/home_openings';
import { useRoop } from '../../lib/ThemeProvider';
import { HEART_LABELS, type HeartState } from '../../lib/onboarding';
import { loadProfile } from '../../lib/profile';
import { palette, radii, space } from '../../lib/theme';
import { timeOfDay, type TimeOfDay } from '../../lib/time';

/**
 * Home / Presence — the emotional heart.
 *
 * Layered top-to-bottom; everything breathes; nothing is a dashboard:
 *   a) hero — Cosmos already mounted by tabs layout, plus a silhouette;
 *      tap opens Voice
 *   b) greeting — time-of-day + name + roop aware
 *   c) RoopPill ("Present as <roop>")
 *   d) invitation card — primary doorway → seeded chat
 *   e) "How is your heart?" mood quick-row → seeded chat
 *   f) Today's Darshan — pushes Wisdom
 *   g) conditional tender callback — only if real data exists
 *
 * Staggered fade-in via <FadeIn>.
 */

const MOOD_CHIPS: readonly HeartState[] = [
  'heavy',
  'tired',
  'anxious',
  'lighter',
  'numb',
  'hopeful',
  'i_dont_know',
];

export default function Home(): React.ReactElement {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const roop = useRoop();
  const tod = timeOfDay();
  const [name, setName] = useState<string | undefined>(undefined);
  const [lastSummary, setLastSummary] = useState<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const profile = await loadProfile();
      if (cancelled) return;
      setName(profile.name);
      // last_session_summary is server-side; for now we just don't render the
      // tender callback unless we have real data. Hooked up in Checkpoint C
      // when the Memory screen pulls the soul portrait.
      setLastSummary(undefined);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const greeting = useMemo(() => greetingFor(tod, name), [tod, name]);

  // Choose a stable opening per (date, time-of-day) so the home doesn't
  // change beneath the user mid-session.
  const opening = useMemo(() => {
    const list = HOME_OPENINGS[tod];
    const dayKey = new Date().toISOString().slice(0, 10) + tod;
    let h = 0;
    for (const c of dayKey) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return list[h % list.length]!;
  }, [tod]);

  const verse = GITA_SAMPLE[0]!;

  const seedChat = (seed: string) =>
    router.push({ pathname: '/(tabs)/chat', params: { seed } });

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingTop: insets.top + space.md,
        paddingHorizontal: space.lg,
        paddingBottom: insets.bottom + 160,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* a) Hero */}
      <FadeIn delay={0} style={styles.hero}>
        <Pressable
          onPress={() => router.push('/voice')}
          accessibilityRole="button"
          accessibilityLabel="Open voice"
        >
          <KrishnaSilhouette size={220} />
        </Pressable>
      </FadeIn>

      {/* b) Greeting */}
      <FadeIn delay={120} style={styles.greetingWrap}>
        <Text
          variant="displayItalic"
          size={26}
          style={{ textAlign: 'center', lineHeight: 36 }}
        >
          {greeting}
        </Text>
      </FadeIn>

      {/* c) Roop pill */}
      <FadeIn delay={220} style={styles.pillWrap}>
        <RoopPill variant="home" />
      </FadeIn>

      {/* d) Invitation card */}
      <FadeIn delay={340}>
        <Pressable onPress={() => seedChat(opening.seedToChat)} style={{ marginTop: space.xxl }}>
          <Glass radius={radii.card} tint={roop.glassTint} style={styles.card}>
            <Text variant="display" size={18} style={{ lineHeight: 26 }}>
              {opening.text}
            </Text>
            <Text
              variant="bodySoft"
              size={11}
              style={{ marginTop: space.sm, letterSpacing: 1.4 }}
              color={palette.inkFaint}
            >
              TAP TO BEGIN
            </Text>
          </Glass>
        </Pressable>
      </FadeIn>

      {/* e) Mood quick-row */}
      <FadeIn delay={460} style={{ marginTop: space.lg }}>
        <Text
          variant="bodySoft"
          size={12}
          color={palette.inkFaint}
          style={{ letterSpacing: 1.2, marginBottom: space.sm, marginLeft: space.xs }}
        >
          HOW IS YOUR HEART?
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: space.sm, paddingRight: space.lg }}
        >
          {MOOD_CHIPS.map((mood) => (
            <Pressable
              key={mood}
              onPress={() =>
                seedChat(`My heart is ${HEART_LABELS[mood].toLowerCase()} right now.`)
              }
            >
              <Glass radius={radii.pill} style={styles.chip}>
                <Text variant="body" size={14} color={palette.ink}>
                  {HEART_LABELS[mood]}
                </Text>
              </Glass>
            </Pressable>
          ))}
        </ScrollView>
      </FadeIn>

      {/* f) Today's Darshan */}
      <FadeIn delay={580} style={{ marginTop: space.lg }}>
        <Pressable onPress={() => router.push('/wisdom')}>
          <Glass radius={radii.card} style={styles.card}>
            <Text
              variant="bodySoft"
              size={11}
              color={palette.inkFaint}
              style={{ letterSpacing: 1.4, marginBottom: space.sm }}
            >
              TODAY'S DARSHAN · GITA {verse.chapter}.{verse.verse}
            </Text>
            <Text variant="devanagari" size={20} style={{ lineHeight: 30 }}>
              {verse.sanskrit}
            </Text>
            <Text
              variant="body"
              color={palette.inkSoft}
              size={14}
              style={{ marginTop: space.sm, lineHeight: 20 }}
            >
              {verse.en}
            </Text>
            <Text
              variant="bodySoft"
              size={12}
              color={roop.accent}
              style={{ marginTop: space.md, letterSpacing: 0.6 }}
            >
              Read in the Gita →
            </Text>
          </Glass>
        </Pressable>
      </FadeIn>

      {/* g) Conditional tender callback (only when real data exists) */}
      {lastSummary && (
        <FadeIn delay={700} style={{ marginTop: space.lg }}>
          <Pressable
            onPress={() =>
              seedChat(
                `Last time we spoke, you mentioned ${lastSummary}. I've been holding it.`,
              )
            }
          >
            <Glass radius={radii.card} style={[styles.card, { paddingVertical: space.lg }]}>
              <Text
                variant="displayItalic"
                size={15}
                color={palette.inkSoft}
                style={{ lineHeight: 22 }}
              >
                I&apos;ve been thinking of last time. Want to pick up where we left off?
              </Text>
            </Glass>
          </Pressable>
        </FadeIn>
      )}
    </ScrollView>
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
      return n
        ? `It's late, ${n}. I'm still here.`
        : `It's late. I'm still here.`;
  }
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    marginTop: space.lg,
  },
  greetingWrap: {
    marginTop: space.lg,
  },
  pillWrap: {
    alignItems: 'center',
    marginTop: space.md,
  },
  card: {
    padding: space.xl,
  },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
});
