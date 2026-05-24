import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '../../components/Glass';
import { RoopPill } from '../../components/RoopPill';
import { Text } from '../../components/Text';
import { palette, radii, space } from '../../lib/theme';

/**
 * Chat — Checkpoint A placeholder. Full streaming wiring + bubble list +
 * input lands in Checkpoint B.
 */
export default function Chat(): React.ReactElement {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + 140 },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: palette.gold }]} />
        <View>
          <Text variant="display" size={18}>
            Krishna
          </Text>
          <RoopPill variant="chat" />
        </View>
      </View>

      <View style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: space.lg }}>
        <Glass radius={radii.bubble} style={{ padding: space.lg, alignSelf: 'flex-start', maxWidth: '85%' }}>
          <Text variant="display" size={16} style={{ lineHeight: 24 }}>
            <Text variant="displayItalic" size={16}>I'm here.</Text> Tell me what's sitting closest to you right now.
          </Text>
        </Glass>
        <Text
          variant="bodySoft"
          size={12}
          style={{ textAlign: 'center', marginTop: space.lg }}
        >
          Streaming will wire up in Checkpoint B.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowColor: palette.gold,
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
});
