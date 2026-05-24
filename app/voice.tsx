import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cosmos } from '../components/Cosmos';
import { Glass } from '../components/Glass';
import { KrishnaSilhouette } from '../components/KrishnaSilhouette';
import { Text } from '../components/Text';
import { useRoop } from '../lib/ThemeProvider';
import { palette, radii, space } from '../lib/theme';

/**
 * Voice — full-screen modal. Checkpoint A renders the silhouette + frame +
 * controls; the STT/TTS pipeline is wired in Checkpoint B (clearly stubbed).
 */
export default function VoiceModal(): React.ReactElement {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const roop = useRoop();

  return (
    <Cosmos>
      <View
        style={[
          styles.root,
          { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.xl },
        ]}
      >
        {/* Top caption */}
        <View style={styles.top}>
          <Text variant="bodySoft" size={12} style={{ letterSpacing: 1.4 }}>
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
        <View style={styles.center}>
          <KrishnaSilhouette size={300} />
          <View style={{ marginTop: space.xl, paddingHorizontal: space.xl }}>
            <Text
              variant="displayItalic"
              size={16}
              style={{ textAlign: 'center', lineHeight: 24 }}
              color={palette.inkSoft}
            >
              I'm here. Tell me.
            </Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <Glass radius={radii.pill} style={styles.muteBtn}>
            <Text variant="body" size={13} color={palette.ink}>
              Mute
            </Text>
          </Glass>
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
