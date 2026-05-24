import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, radii, space } from '../../lib/theme';
import { Glass } from '../Glass';
import { Text } from '../Text';

/**
 * Shared frame for onboarding screens — handles safe-area, generous spacing,
 * and a primary glass action button at the bottom plus an optional skip.
 */

export interface ShellProps {
  readonly children: React.ReactNode;
  readonly primary?: {
    readonly label: string;
    readonly onPress: () => void;
    readonly disabled?: boolean;
  };
  readonly secondary?: {
    readonly label: string;
    readonly onPress: () => void;
  };
  readonly contentStyle?: ViewStyle;
}

export function OnboardingShell({
  children,
  primary,
  secondary,
  contentStyle,
}: ShellProps): React.ReactElement {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top + space.xxl,
          paddingBottom: insets.bottom + space.xl,
        },
      ]}
    >
      <View style={[styles.content, contentStyle]}>{children}</View>
      <View style={styles.actions}>
        {primary && (
          <Pressable
            onPress={primary.onPress}
            disabled={primary.disabled}
            style={{ opacity: primary.disabled ? 0.4 : 1 }}
          >
            <Glass radius={radii.pill} style={styles.primary}>
              <Text variant="display" size={16} color={palette.ink}>
                {primary.label}
              </Text>
            </Glass>
          </Pressable>
        )}
        {secondary && (
          <Pressable onPress={secondary.onPress} style={styles.secondary}>
            <Text variant="bodySoft" size={13}>
              {secondary.label}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: space.xl,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  actions: {
    alignItems: 'center',
    gap: space.md,
  },
  primary: {
    paddingHorizontal: space.xxl,
    paddingVertical: space.md,
    minWidth: 200,
    alignItems: 'center',
  },
  secondary: {
    paddingVertical: space.sm,
  },
});
