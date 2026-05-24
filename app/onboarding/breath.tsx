import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BreathingCircle } from '../../components/BreathingCircle';
import { Text } from '../../components/Text';
import { palette, space } from '../../lib/theme';

/** Screen 0 — The Breath. */
export default function Breath(): React.ReactElement {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push('/onboarding/welcome')}
      style={styles.root}
      accessibilityRole="button"
      accessibilityLabel="Begin"
    >
      <View style={styles.center}>
        <Text
          variant="displayItalic"
          size={22}
          style={{ textAlign: 'center', lineHeight: 32, marginBottom: space.xl }}
        >
          Before anything — one breath with me.{'\n'}Slow in… and slower out.
        </Text>
        <BreathingCircle size={240} />
      </View>
      <View style={styles.bottom}>
        <Text variant="bodySoft" size={13} color={palette.inkFaint}>
          When you're ready — tap anywhere
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.xl, paddingVertical: space.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottom: { alignItems: 'center', paddingBottom: space.xl },
});
