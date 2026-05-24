import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '../../components/Glass';
import { KrishnaSilhouette } from '../../components/KrishnaSilhouette';
import { RoopPill } from '../../components/RoopPill';
import { Text } from '../../components/Text';
import { HOME_OPENINGS } from '../../data/home_openings';
import { GITA_SAMPLE } from '../../data/gita_sample';
import { useRoop } from '../../lib/ThemeProvider';
import { palette, radii, space } from '../../lib/theme';
import { timeOfDay } from '../../lib/time';

/**
 * Home / Presence — Checkpoint A scaffold.
 *
 * Full layered design (living silhouette, mood row, tender callback) lands
 * in Checkpoint B. This pass renders the structure so navigation/theme are
 * verifiable end-to-end:
 *   - hero with KrishnaSilhouette + greeting
 *   - RoopPill
 *   - invitation card (→ chat)
 *   - Today's Darshan card (→ wisdom)
 */
export default function Home(): React.ReactElement {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const roop = useRoop();
  const tod = timeOfDay();

  const greetings: Record<typeof tod, string> = {
    morning: 'The morning is new. What does today want to be?',
    midday: "I'm here. Step away for a moment.",
    evening: "The evening is softening. I'm glad you came.",
    late_night: "It's late. I'm still here.",
  };

  const openings = HOME_OPENINGS[tod];
  const opening = openings[0]!;
  const verse = GITA_SAMPLE[0]!;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingTop: insets.top + space.lg,
        paddingHorizontal: space.lg,
        paddingBottom: insets.bottom + 140,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <Pressable
          onPress={() => router.push('/voice')}
          accessibilityRole="button"
          accessibilityLabel="Open voice"
          style={styles.silhouetteWrap}
        >
          <KrishnaSilhouette size={220} />
        </Pressable>
        <Text
          variant="displayItalic"
          size={26}
          style={{ textAlign: 'center', marginTop: space.lg, lineHeight: 34 }}
        >
          {greetings[tod]}
        </Text>
        <View style={{ marginTop: space.md, alignItems: 'center' }}>
          <RoopPill variant="home" />
        </View>
      </View>

      {/* Invitation card */}
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/(tabs)/chat',
            params: { seed: opening.seedToChat },
          })
        }
        style={{ marginTop: space.xxl }}
      >
        <Glass radius={radii.card} tint={roop.glassTint} style={styles.card}>
          <Text variant="display" size={18} style={{ lineHeight: 26 }}>
            {opening.text}
          </Text>
          <Text
            variant="bodySoft"
            size={12}
            style={{ marginTop: space.sm, letterSpacing: 0.6 }}
          >
            TAP TO BEGIN
          </Text>
        </Glass>
      </Pressable>

      {/* Today's Darshan */}
      <Pressable
        onPress={() => router.push('/wisdom')}
        style={{ marginTop: space.lg }}
      >
        <Glass radius={radii.card} style={styles.card}>
          <Text
            variant="bodySoft"
            size={11}
            style={{ letterSpacing: 1.2, marginBottom: space.sm }}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    marginTop: space.lg,
  },
  silhouetteWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    padding: space.xl,
  },
});
