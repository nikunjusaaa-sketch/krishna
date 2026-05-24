import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Glass } from '../../components/Glass';
import { OnboardingShell } from '../../components/onboarding/Shell';
import { Text } from '../../components/Text';
import { useOnboardingState } from '../../lib/OnboardingState';
import { fonts, palette, radii, space } from '../../lib/theme';

/** Screen 2 — Name (required-ish). */
export default function NameScreen(): React.ReactElement {
  const router = useRouter();
  const { profile, update } = useOnboardingState();
  const [value, setValue] = useState(profile.name ?? '');

  const next = (commit: boolean) => {
    update({ name: commit ? value.trim() || undefined : undefined });
    router.push('/onboarding/mode');
  };

  return (
    <OnboardingShell
      primary={{ label: 'Continue', onPress: () => next(true) }}
      secondary={{ label: 'Skip', onPress: () => next(false) }}
    >
      <Text
        variant="display"
        size={26}
        style={{ lineHeight: 36, marginBottom: space.xl }}
      >
        What shall I call you?
      </Text>
      <Glass radius={radii.pill} style={{ paddingHorizontal: space.lg, paddingVertical: space.md }}>
        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder="Your name"
          placeholderTextColor={palette.inkFaint}
          autoCapitalize="words"
          autoCorrect={false}
          style={{
            color: palette.ink,
            fontFamily: fonts.body,
            fontSize: 16,
            paddingVertical: 4,
          }}
          returnKeyType="done"
          onSubmitEditing={() => next(true)}
        />
      </Glass>
      <View style={{ height: space.md }} />
      <Text variant="bodySoft" size={13}>
        Your full name, a nickname, or anything else.
      </Text>
    </OnboardingShell>
  );
}
