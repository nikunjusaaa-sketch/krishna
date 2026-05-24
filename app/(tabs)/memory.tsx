import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '../../components/Glass';
import { Text } from '../../components/Text';
import { palette, radii, space } from '../../lib/theme';

/**
 * Memory / Settings — Checkpoint A placeholder. Full list + Forget pills +
 * settings rows land in Checkpoint C.
 */
export default function Memory(): React.ReactElement {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      contentContainerStyle={{
        paddingTop: insets.top + space.lg,
        paddingHorizontal: space.lg,
        paddingBottom: insets.bottom + 140,
      }}
    >
      <Text variant="display" size={28} style={{ marginBottom: space.xs }}>
        What Krishna remembers
      </Text>
      <Text variant="bodySoft" size={14} style={{ marginBottom: space.lg }}>
        Tender, small things. You can ask me to forget any of them.
      </Text>

      <Glass radius={radii.card} style={{ padding: space.lg }}>
        <Text variant="bodySoft" size={13}>
          Memory list lands in Checkpoint C.
        </Text>
      </Glass>

      <View style={{ height: space.xl }} />

      <Glass radius={radii.card} style={{ padding: space.lg }}>
        <Text
          variant="displayItalic"
          size={13}
          color={palette.inkSoft}
          style={{ lineHeight: 20 }}
        >
          Encrypted. Never sold. Ask me to forget anything, any time.
        </Text>
      </Glass>
    </ScrollView>
  );
}
