import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useRoop } from '../lib/ThemeProvider';
import { palette, radii, space } from '../lib/theme';
import { Glass } from './Glass';
import { Text } from './Text';

/**
 * Small "Present as {roop}" pill shown on Home and (small variant) in chat header.
 */
export interface RoopPillProps {
  readonly variant?: 'home' | 'chat';
}

export function RoopPill({ variant = 'home' }: RoopPillProps): React.ReactElement {
  const roop = useRoop();
  const small = variant === 'chat';
  return (
    <Glass
      radius={radii.pill}
      style={{
        paddingHorizontal: small ? space.sm : space.md,
        paddingVertical: small ? 4 : 6,
        alignSelf: 'flex-start',
      }}
      tint={roop.glassTint}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.dot,
            { backgroundColor: roop.accent, shadowColor: roop.accent },
          ]}
        />
        <Text
          variant="bodySoft"
          size={small ? 11 : 12}
          color={palette.ink}
          style={{ letterSpacing: 0.4 }}
        >
          {variant === 'home' ? 'Present as ' : ''}
          {roop.displayName}
        </Text>
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
