import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cosmos } from '../components/Cosmos';
import { Glass } from '../components/Glass';
import { Text } from '../components/Text';
import { GITA_SAMPLE } from '../data/gita_sample';
import { palette, radii, space } from '../lib/theme';

/**
 * Wisdom — pushed route, not a tab. Checkpoint A scaffolds the structure;
 * EN/Hinglish/हिन्दी switching + Stories list land in Checkpoint C.
 */
export default function Wisdom(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const v = GITA_SAMPLE[0]!;
  return (
    <Cosmos>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + space.lg,
          paddingHorizontal: space.lg,
          paddingBottom: insets.bottom + space.xxl,
        }}
      >
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Text variant="bodySoft" size={13}>
            ← Back
          </Text>
        </Pressable>

        <Text variant="display" size={28} style={{ marginTop: space.md }}>
          The Gita
        </Text>
        <Text variant="bodySoft" size={14} style={{ marginBottom: space.lg }}>
          Chapter {v.chapter} · Verse {v.verse}
        </Text>

        <Glass radius={radii.card} style={{ padding: space.xl }}>
          <Text variant="devanagari" size={22} style={{ lineHeight: 32 }}>
            {v.sanskrit}
          </Text>
          <View style={styles.divider} />
          <Text variant="body" size={15} color={palette.inkSoft} style={{ lineHeight: 22 }}>
            {v.en}
          </Text>
          <View style={{ height: space.lg }} />
          <Text
            variant="displayItalic"
            size={15}
            style={{ lineHeight: 22 }}
            color={palette.ink}
          >
            {v.explanation}
          </Text>
        </Glass>

        <Text
          variant="bodySoft"
          size={12}
          style={{ textAlign: 'center', marginTop: space.xl }}
        >
          EN / Hinglish / हिन्दी switch lands in Checkpoint C.
        </Text>
      </ScrollView>
    </Cosmos>
  );
}

const styles = StyleSheet.create({
  back: { paddingVertical: space.sm },
  divider: {
    height: 1,
    backgroundColor: palette.glassBorder,
    marginVertical: space.lg,
  },
});
