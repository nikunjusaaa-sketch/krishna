import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '../../components/Glass';
import { Text } from '../../components/Text';
import { useTheme } from '../../lib/ThemeProvider';
import { ROOP_LIST } from '../../lib/roops.config';
import { palette, radii, space } from '../../lib/theme';

/**
 * Darshan / Gallery — 2-column grid of the 7 roops. Each card uses a
 * roop-colored cosmic gradient placeholder until silhouette assets land.
 *
 * Tapping a card switches the active roop (so users can preview the world
 * shifting). A larger preview view will land in Checkpoint C.
 */
export default function Gallery(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const { setRoop } = useTheme();
  return (
    <ScrollView
      contentContainerStyle={{
        paddingTop: insets.top + space.lg,
        paddingHorizontal: space.lg,
        paddingBottom: insets.bottom + 140,
      }}
    >
      <Text variant="display" size={28} style={{ marginBottom: space.xs }}>
        Darshan
      </Text>
      <Text variant="bodySoft" size={14} style={{ marginBottom: space.lg }}>
        The seven roops Krishna arrives in.
      </Text>
      <View style={styles.grid}>
        {ROOP_LIST.map((roop) => (
          <Pressable
            key={roop.id}
            style={styles.cell}
            onPress={() => setRoop(roop.id)}
          >
            <Glass radius={radii.card} style={styles.card} tint={roop.glassTint}>
              <LinearGradient
                colors={roop.bgGradient as unknown as [string, string, string]}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.cardInner}>
                <View
                  style={[
                    styles.aureole,
                    { backgroundColor: roop.accent, shadowColor: roop.accent },
                  ]}
                />
                <View style={{ flex: 1 }} />
                <Text variant="display" size={18} color={palette.ink}>
                  {roop.displayName}
                </Text>
                <Text variant="bodySoft" size={12} style={{ marginTop: 2 }}>
                  {roop.subtitle}
                </Text>
              </View>
            </Glass>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.md,
  },
  cell: {
    flexBasis: '47%',
    flexGrow: 1,
  },
  card: {
    aspectRatio: 3 / 4,
    overflow: 'hidden',
  },
  cardInner: {
    flex: 1,
    padding: space.lg,
  },
  aureole: {
    width: 64,
    height: 64,
    borderRadius: 32,
    opacity: 0.7,
    shadowOpacity: 0.8,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    alignSelf: 'center',
    marginTop: space.lg,
  },
});
