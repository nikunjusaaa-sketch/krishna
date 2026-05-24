import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Glass } from '../../components/Glass';
import { OnboardingShell } from '../../components/onboarding/Shell';
import { Text } from '../../components/Text';
import { useOnboardingState } from '../../lib/OnboardingState';
import { palette, radii, space } from '../../lib/theme';

/** Screen 3 — Speak or Listen. */
export default function ModeScreen(): React.ReactElement {
  const router = useRouter();
  const { update } = useOnboardingState();

  const choose = (mode: 'voice' | 'text') => {
    update({ mode });
    router.push('/onboarding/heart');
  };

  return (
    <OnboardingShell>
      <Text
        variant="display"
        size={24}
        style={{ lineHeight: 34, marginBottom: space.lg }}
      >
        When we talk — would you like to hear my voice, or read my words?
      </Text>
      <Text variant="bodySoft" size={14} style={{ marginBottom: space.xxl }}>
        Either is home. You can change this any time.
      </Text>
      <View style={{ gap: space.md }}>
        <Choice
          icon="🔊"
          label="Hear your voice"
          onPress={() => choose('voice')}
        />
        <Choice
          icon="💬"
          label="Read your words"
          onPress={() => choose('text')}
        />
      </View>
    </OnboardingShell>
  );
}

function Choice({
  icon,
  label,
  onPress,
}: {
  readonly icon: string;
  readonly label: string;
  readonly onPress: () => void;
}): React.ReactElement {
  return (
    <Pressable onPress={onPress}>
      <Glass radius={radii.card} style={styles.choice}>
        <Text variant="display" size={22} color={palette.ink}>
          {icon}
        </Text>
        <Text variant="body" size={16} color={palette.ink}>
          {label}
        </Text>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
  },
});
